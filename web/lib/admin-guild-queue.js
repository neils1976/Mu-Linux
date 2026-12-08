'use strict';

const crypto = require('node:crypto');

function validate(operation, targetGuild) {
    if (operation !== 'join' &&
        operation !== 'leave')
        throw Error('INVALID_OPERATION');

    if (operation === 'join') {
        if (typeof targetGuild !== 'string' ||
            targetGuild.length < 1 ||
            targetGuild.length > 32)
            throw Error('INVALID_GUILD');
    }
}

async function getCharacterGuild(
    pool, accountId, characterName
) {
    const [rows] = await pool.execute(`
        SELECT
            C.AccountID,
            C.Name,
            C.Class,
            C.cLevel,
            GM.G_Name AS GuildName,
            GM.G_Status AS GuildStatus,
            G.G_Master AS GuildMaster
        FROM \`Character\` AS C
        LEFT JOIN GuildMember AS GM
            ON GM.Name = C.Name
        LEFT JOIN Guild AS G
            ON G.G_Name = GM.G_Name
        WHERE C.AccountID = ?
          AND C.Name = ?
        LIMIT 1
    `, [accountId, characterName]);

    if (!rows.length)
        throw Error('CHARACTER_NOT_FOUND');

    return rows[0];
}

async function listGuilds(pool) {
    const [rows] = await pool.execute(`
        SELECT
            G.Number,
            G.G_Name AS Name,
            G.G_Master AS Master,
            HEX(G.G_Mark) AS Mark,
            (
                SELECT COUNT(*)
                FROM GuildMember AS GM
                WHERE GM.G_Name = G.G_Name
            ) AS Members
        FROM Guild AS G
        ORDER BY G.G_Name
    `);

    return rows;
}

async function listRequests(
    pool, accountId, characterName
) {
    const [rows] = await pool.execute(`
        SELECT
            CAST(ID AS CHAR) AS ID,
            Operation,
            TargetGuild,
            BeforeGuild,
            AfterGuild,
            Status,
            CreatedAt,
            ProcessingAt,
            AppliedAt,
            ErrorMessage
        FROM AdminGuildChangeQueue
        WHERE AccountID = ?
          AND CharacterName = ?
        ORDER BY ID DESC
        LIMIT 100
    `, [accountId, characterName]);

    return rows;
}

async function enqueue(pool, input) {
    const {
        accountId,
        characterName,
        operation,
        targetGuild,
        adminId,
        requestId
    } = input;

    validate(operation, targetGuild);

    if (typeof requestId !== 'string' ||
        !/^[a-f0-9]{32,64}$/.test(requestId))
        throw Error('INVALID_REQUEST_ID');

    if (adminId === undefined ||
        adminId === null)
        throw Error('ADMIN_REQUIRED');

    const key = crypto
        .createHash('sha256')
        .update(JSON.stringify([
            String(adminId),
            accountId.toLowerCase(),
            characterName.toLowerCase(),
            requestId
        ]))
        .digest('hex');

    const target = operation === 'join'
        ? targetGuild : null;

    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const [characters] = await conn.execute(`
            SELECT Name
            FROM \`Character\`
            WHERE AccountID = ?
              AND Name = ?
            FOR UPDATE
        `, [accountId, characterName]);

        if (!characters.length)
            throw Error('CHARACTER_NOT_FOUND');

        const [existing] = await conn.execute(`
            SELECT
                CAST(ID AS CHAR) AS ID,
                Operation,
                TargetGuild,
                Status
            FROM AdminGuildChangeQueue
            WHERE RequestKey = ?
            LIMIT 1
        `, [key]);

        if (existing.length) {
            const row = existing[0];

            if (row.Operation !== operation ||
                row.TargetGuild !== target)
                throw Error('REQUEST_CONFLICT');

            await conn.commit();

            return row;
        }

        const [pending] = await conn.execute(`
            SELECT ID
            FROM AdminGuildChangeQueue
            WHERE CharacterName = ?
              AND Status IN (
                  'pending','processing'
              )
            LIMIT 1
        `, [characterName]);

        if (pending.length)
            throw Error('PENDING_REQUEST_EXISTS');

        const current = await getCharacterGuild(
            conn,
            accountId,
            characterName
        );

        if (operation === 'join') {
            if (current.GuildName)
                throw Error('ALREADY_IN_GUILD');

            const [guilds] = await conn.execute(`
                SELECT G_Name
                FROM Guild
                WHERE G_Name = ?
                LIMIT 2
            `, [targetGuild]);

            if (guilds.length !== 1)
                throw Error('GUILD_NOT_FOUND_OR_AMBIGUOUS');
        }

        if (operation === 'leave') {
            if (!current.GuildName)
                throw Error('NOT_IN_GUILD');

            if (
                String(current.GuildMaster || '')
                .toLowerCase() ===
                characterName.toLowerCase()
            )
                throw Error('GUILD_MASTER_CANNOT_LEAVE');
        }

        await conn.execute(`
            INSERT INTO AdminGuildChangeQueue
            (
                AccountID,
                CharacterName,
                Operation,
                TargetGuild,
                BeforeGuild,
                AdminID,
                RequestKey
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [
            accountId,
            characterName,
            operation,
            target,
            current.GuildName || null,
            String(adminId),
            key
        ]);

        const [created] = await conn.execute(`
            SELECT
                CAST(ID AS CHAR) AS ID,
                Status
            FROM AdminGuildChangeQueue
            WHERE RequestKey = ?
        `, [key]);

        await conn.commit();

        return created[0];

    } catch (e) {
        await conn.rollback();
        throw e;
    } finally {
        conn.release();
    }
}

async function cancel(
    pool, accountId, characterName, requestId
) {
    if (!/^[1-9][0-9]{0,19}$/.test(
        String(requestId)
    ))
        throw Error('INVALID_REQUEST_ID');

    const [result] = await pool.execute(`
        UPDATE AdminGuildChangeQueue
        SET Status = 'cancelled'
        WHERE ID = ?
          AND AccountID = ?
          AND CharacterName = ?
          AND Status = 'pending'
    `, [
        String(requestId),
        accountId,
        characterName
    ]);

    return result.affectedRows === 1;
}

module.exports = {
    validate,
    getCharacterGuild,
    listGuilds,
    listRequests,
    enqueue,
    cancel
};
