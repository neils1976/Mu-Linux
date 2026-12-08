(function () {
    'use strict';

    const root = document.getElementById('dev3d-account');

    if (!root) return;

    const base = '/admin/dev3d/account/' +
        encodeURIComponent(root.dataset.id) +
        '/coin-queue';

    const el = (tag, text) => {
        const n = document.createElement(tag);
        if (text !== undefined) n.textContent = text;
        return n;
    };

    let csrf = '';
    let busy = false;
    let pendingRequest = null;

    function newRequestId() {
        const bytes = new Uint8Array(16);
        crypto.getRandomValues(bytes);
        return Array.from(bytes,b =>
            b.toString(16).padStart(2,'0')
        ).join('');
    }

    const panel = el('section');
    panel.style.cssText =
        'margin-top:16px;padding:12px;' +
        'border:1px solid #777;border-radius:8px;';

    root.append(panel);

    panel.append(
        el('h3', '스톤 · 레나 변경 예약'),
        el('p', '온라인 및 오프라인 계정 모두 다음 캐릭터 접속 시 반영됩니다.')
    );

    function select(options) {
        const node = el('select');

        for (const [value, label] of options) {
            const opt = el('option', label);
            opt.value = value;
            node.append(opt);
        }

        return node;
    }

    const currency = select([
        ['stone', '스톤'],
        ['rena', '레나']
    ]);

    const operation = select([
        ['add', '추가'],
        ['sub', '차감'],
        ['set', '직접 설정']
    ]);

    const amount = el('input');
    amount.type = 'number';
    amount.min = 0;
    amount.max = 32767;
    amount.step = 1;
    amount.value = 1;
    amount.style.width = '110px';
    amount.setAttribute('aria-label', '변경 수량');

    const save = el('button', '변경 예약');
    const reload = el('button', '다시 불러오기');

    save.type = reload.type = 'button';
    save.disabled = true;

    const message = el('p');
    message.setAttribute('role', 'status');

    const list = el('div');
    list.style.overflowX = 'auto';

    panel.append(
        currency, operation, amount,
        save, reload, message,
        el('h4', '변경 요청 내역'),
        list
    );

    async function request(url, body) {
        const options = {
            cache: 'no-store',
            credentials: 'same-origin'
        };

        if (body !== undefined) {
            options.method = 'POST';
            options.headers = {
                'Content-Type': 'application/json',
                'X-Coin-CSRF': csrf
            };
            options.body = JSON.stringify(body);
        }

        const res = await fetch(url, options);

        if (res.redirected)
            throw Error('관리자 로그인 확인 필요');

        const data = await res.json();

        if (!res.ok)
            throw Error(data.error || '요청 실패');

        return data;
    }

    function render(rows) {
        list.replaceChildren();

        if (!rows.length) {
            list.append(el('p', '등록된 변경 요청 없음'));
            return;
        }

        const table = el('table');
        const head = el('tr');

        for (const title of [
            '번호', '대상', '방식', '수량',
            '상태', '변경 전', '변경 후', '관리'
        ]) head.append(el('th', title));

        table.append(head);

        const labels = {
            pending: '대기 중',
            applied: '반영 완료',
            failed: '실패',
            cancelled: '취소됨'
        };

        const methods = {
            add: '추가',
            sub: '차감',
            set: '직접 설정'
        };

        for (const r of rows) {
            const row = el('tr');

            const fields = [
                r.ID,
                r.Currency === 'stone' ? '스톤' : '레나',
                methods[r.Operation] || r.Operation,
                r.Amount,
                labels[r.Status] || r.Status,
                r.BeforeAmount ?? '-',
                r.AfterAmount ?? '-'
            ];

            fields.forEach(v =>
                row.append(el('td', String(v)))
            );

            const action = el('td');

            if (r.Status === 'pending') {
                const btn = el('button', '취소');
                btn.type = 'button';

                btn.addEventListener('click', async () => {
                    if (busy ||
                        !confirm('이 변경 예약을 취소할까요?'))
                        return;

                    busy = true;
                    save.disabled = true;
                    btn.disabled = true;

                    try {
                        await request(base + '/cancel', {
                            id: String(r.ID)
                        });

                        await load();
                        message.textContent = '예약 취소 완료';

                    } catch (e) {
                        message.textContent = e.message;
                    } finally {
                        busy = false;
                        btn.disabled = false;
                        save.disabled = !csrf;
                    }
                });

                action.append(btn);
            }

            row.append(action);
            table.append(row);
        }

        list.append(table);
    }

    async function load() {
        save.disabled = true;
        csrf = '';

        try {
            const data = await request(base);
            csrf = data.csrf;
            render(data.rows);

            message.textContent =
                '현재 DB 잔액과 실제 게임 내 잔액은 다를 수 있습니다.';

        } catch (e) {
            message.textContent = e.message;
            list.replaceChildren();
        } finally {
            save.disabled = busy || !csrf;
        }
    }

    reload.addEventListener('click', () => {
        if (!busy) load();
    });

    save.addEventListener('click', async () => {
        if (busy || !csrf) return;

        const n = Number(amount.value);

        if (amount.value === '' ||
            !Number.isInteger(n) ||
            n < 0 || n > 32767 ||
            (operation.value !== 'set' && n === 0)) {

            message.textContent = '변경 수량을 확인하세요.';
            return;
        }

        if (!confirm('다음 캐릭터 접속 시 반영할까요?'))
            return;

        busy = true;
        save.disabled = true;

        try {
            const payload = {
                currency: currency.value,
                operation: operation.value,
                amount: n
            };

            const signature = JSON.stringify(payload);

            if (pendingRequest &&
                pendingRequest.signature !== signature) {
                throw Error(
                    '이전 요청 결과가 확인되지 않았습니다. ' +
                    '기존 입력값으로 다시 시도하세요.'
                );
            }

            if (!pendingRequest)
                pendingRequest = {
                    signature,
                    requestId: newRequestId()
                };

            await request(base, {
                ...payload,
                requestId: pendingRequest.requestId
            });

            pendingRequest = null;

            await load();

            message.textContent =
                '변경 예약 등록 완료. 다음 접속 시 반영됩니다.';

        } catch (e) {
            message.textContent = e.message;
        } finally {
            busy = false;
            save.disabled = !csrf;
        }
    });

    load();
})();
