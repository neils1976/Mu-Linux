'use strict';

const crypto = require('node:crypto');
const guild = require('./admin-guild-queue');

const errors = {
    INVALID_OPERATION: '잘못된 변경 방식입니다.',
    INVALID_GUILD: '가입할 길드를 선택하세요.',
    CHARACTER_NOT_FOUND: '캐릭터가 존재하지 않습니다.',
    PENDING_REQUEST_EXISTS: '이미 대기 중인 예약이 있습니다.',
    ALREADY_IN_GUILD: '이미 소속 길드가 있습니다.',
    NOT_IN_GUILD: '소속 길드가 없습니다.',
    GUILD_MASTER_CANNOT_LEAVE: '길드마스터는 탈퇴할 수 없습니다.',
    GUILD_NOT_FOUND_OR_AMBIGUOUS: '길드 정보를 확인할 수 없습니다.',
    REQUEST_CONFLICT: '동일 요청 번호의 내용이 다릅니다.',
    INVALID_REQUEST_ID: '잘못된 요청 번호입니다.',
    ADMIN_REQUIRED: '관리자 인증이 필요합니다.'
};

function register(app, {
    pool, requireAdmin, requirePassword
}) {
    const auth = [
        requireAdmin,
        requirePassword
    ];

    const base =
        '/admin/dev3d/account/:id/character/:name/guild-queue';

    function identity(req) {
        const accountId = req.params.id;
        const characterName = req.params.name;

        if (!accountId ||
            accountId.length > 10 ||
            !characterName ||
            characterName.length > 40)
            throw Error('CHARACTER_NOT_FOUND');

        return { accountId, characterName };
    }

    function csrf(req,res,next) {
        const token = req.session.guildQueueCsrf;

        if (!token ||
            req.get('X-Guild-CSRF') !== token ||
            !req.is('application/json'))
            return res.status(403).json({
                error: '보안 인증 실패'
            });

        next();
    }

    function failure(res,e) {
        const message = errors[e.message];

        res.status(message ? 409 : 503).json({
            error: message ||
                '길드 관리 요청을 처리하지 못했습니다.'
        });
    }

    app.get(base,...auth,async(req,res)=>{
        res.set('Cache-Control','no-store');

        try {
            const {
                accountId,characterName
            } = identity(req);

            const current =
                await guild.getCharacterGuild(
                    pool,accountId,characterName
                );

            const guilds =
                await guild.listGuilds(pool);

            const rows =
                await guild.listRequests(
                    pool,accountId,characterName
                );

            if (!req.session.guildQueueCsrf)
                req.session.guildQueueCsrf =
                    crypto.randomBytes(32)
                        .toString('hex');

            res.json({
                current,
                guilds,
                rows,
                csrf:req.session.guildQueueCsrf
            });

        } catch(e) {
            failure(res,e);
        }
    });

    app.post(base,...auth,csrf,async(req,res)=>{
        res.set('Cache-Control','no-store');

        try {
            const who = identity(req);

            const {
                operation,
                targetGuild,
                requestId
            } = req.body || {};

            const row = await guild.enqueue(pool,{
                ...who,
                operation,
                targetGuild,
                requestId,
                adminId:req.session.admin?.id
            });

            res.json({
                ok:true,
                request:row
            });

        } catch(e) {
            failure(res,e);
        }
    });

    app.post(
        base+'/cancel',
        ...auth,csrf,
        async(req,res)=>{
            res.set('Cache-Control','no-store');

            try {
                const {
                    accountId,characterName
                } = identity(req);

                const ok = await guild.cancel(
                    pool,
                    accountId,
                    characterName,
                    req.body?.id
                );

                if (!ok)
                    return res.status(409).json({
                        error:'이미 처리되었거나 취소할 수 없습니다.'
                    });

                res.json({ok:true});

            } catch(e) {
                failure(res,e);
            }
        }
    );
}

module.exports = {register};
