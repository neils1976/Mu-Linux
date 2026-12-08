'use strict';

const crypto = require('node:crypto');

const MAX_AMOUNT = 32767;
const CURRENCIES = new Set(['stone', 'rena']);
const OPERATIONS = new Set(['add', 'sub', 'set']);

function validate(currency, operation, amount) {
    if (!CURRENCIES.has(currency))
        throw Error('변경 대상 오류');

    if (!OPERATIONS.has(operation))
        throw Error('변경 방식 오류');

    if (!Number.isInteger(amount) ||
        amount < 0 || amount > MAX_AMOUNT)
        throw Error('수량은 0~32767 범위여야 합니다.');

    if (operation !== 'set' && amount === 0)
        throw Error('변경 수량은 1개 이상이어야 합니다.');
}

function register(app, {
    pool, requireAdmin, requirePassword
}) {
    const auth = [requireAdmin, requirePassword];

    const base = '/admin/dev3d/account/:id/coin-queue';

    function accountId(req) {
        const id = req.params.id;

        if (typeof id !== 'string' ||
            id.length < 1 || id.length > 10)
            throw Error('계정 ID 오류');

        return id;
    }

    function csrf(req, res, next) {
        const token = req.session.coinQueueCsrf;

        if (!token ||
            req.get('X-Coin-CSRF') !== token ||
            !req.is('application/json')) {
            return res.status(403).json({
                error: '보안 인증 실패'
            });
        }

        next();
    }

    app.get(base, ...auth, async (req, res) => {
        res.set('Cache-Control', 'no-store');

        try {
            const id = accountId(req);

            const [accounts] = await pool.execute(
                'SELECT memb___id FROM MEMB_INFO ' +
                'WHERE memb___id = ? LIMIT 1',
                [id]
            );

            if (!accounts.length)
                return res.status(404).json({
                    error: '존재하지 않는 계정'
                });

            const [rows] = await pool.execute(`
                SELECT CAST(ID AS CHAR) AS ID, Currency, Operation, Amount,
                       Status, BeforeAmount, AfterAmount,
                       CreatedAt, AppliedAt, ErrorMessage
                FROM AdminCoinChangeQueue
                WHERE AccountID = ?
                ORDER BY ID DESC
                LIMIT 100
            `, [id]);

            if (!req.session.coinQueueCsrf)
                req.session.coinQueueCsrf =
                    crypto.randomBytes(32).toString('hex');

            res.json({
                rows,
                csrf: req.session.coinQueueCsrf,
                maxAmount: MAX_AMOUNT
            });

        } catch (e) {
            res.status(503).json({
                error: '변경 예약 기능이 준비되지 않았거나 조회에 실패했습니다.'
            });
        }
    });

    app.post(base, ...auth, csrf, async (req, res) => {
        res.set('Cache-Control', 'no-store');

        try {
            const id = accountId(req);
            const { currency, operation, amount, requestId } =
                req.body || {};

            validate(currency, operation, amount);

            const adminId = req.session.admin?.id;

            if (adminId === undefined ||
                adminId === null)
                throw Error('관리자 인증 확인 필요');

            if (typeof requestId !== 'string' ||
                !/^[a-f0-9]{32,64}$/.test(requestId))
                throw Error('Invalid request ID');

            const requestKey = crypto
                .createHash('sha256')
                .update(JSON.stringify([
                    String(adminId),
                    id.toLowerCase(),
                    requestId
                ]))
                .digest('hex');

            const [result] = await pool.execute(`
                INSERT INTO AdminCoinChangeQueue
                (AccountID, Currency, Operation, Amount, AdminID, RequestKey)
                SELECT memb___id, ?, ?, ?, ?, ?
                FROM MEMB_INFO
                WHERE memb___id = ?
                ON DUPLICATE KEY UPDATE
                    ID = LAST_INSERT_ID(ID)
            `, [
                currency,
                operation,
                amount,
                String(adminId),
                requestKey,
                id
            ]);

            const [existing] = await pool.execute(`
                SELECT CAST(ID AS CHAR) AS ID,
                       Currency, Operation, Amount, Status
                FROM AdminCoinChangeQueue
                WHERE RequestKey = ?
                  AND AccountID = ?
                LIMIT 1
            `, [requestKey,id]);

            if (!existing.length)
                throw Error('Account or request not found');

            const row = existing[0];

            if (row.Currency !== currency ||
                row.Operation !== operation ||
                Number(row.Amount) !== amount)
                return res.status(409).json({
                    error: '동일 요청 번호의 변경 내용이 다릅니다.'
                });

            res.json({
                ok: true,
                id: row.ID,
                status: row.Status
            });

        } catch (e) {
            res.status(400).json({
                error: '변경 예약 실패: 입력값 또는 설치 상태를 확인하세요.'
            });
        }
    });

    app.post(base + '/cancel',
        ...auth, csrf, async (req, res) => {

        res.set('Cache-Control', 'no-store');

        try {
            const id = accountId(req);
            const queueId = String(req.body?.id ?? '');

            if (!/^[1-9][0-9]{0,19}$/.test(queueId))
                throw Error('예약 번호 오류');

            const [result] = await pool.execute(`
                UPDATE AdminCoinChangeQueue
                SET Status = 'cancelled'
                WHERE ID = ?
                  AND AccountID = ?
                  AND Status = 'pending'
            `, [queueId, id]);

            if (result.affectedRows !== 1)
                return res.status(409).json({
                    error: '이미 처리되었거나 취소할 수 없는 요청입니다.'
                });

            res.json({ ok: true });

        } catch (e) {
            res.status(400).json({
                error: '예약 취소 실패'
            });
        }
    });
}

module.exports = { register, validate };
