(function(){
    'use strict';

    const root =
        document.getElementById('dev3d-guild');

    if (!root) return;

    const base =
        '/admin/dev3d/account/' +
        encodeURIComponent(root.dataset.id) +
        '/character/' +
        encodeURIComponent(root.dataset.name) +
        '/guild-queue';

    let csrf = '';
    let busy = false;
    let pendingRequest = null;

    const errors = {
        ALREADY_IN_GUILD:'이미 소속 길드가 있습니다.',
        GUILD_NOT_FOUND:'길드가 존재하지 않습니다.',
        GUILD_FULL:'길드 가입 가능 인원을 초과했습니다.',
        GUILD_MASTER_CANNOT_LEAVE:'길드마스터는 탈퇴할 수 없습니다.',
        GUILD_CHANGED:'예약 이후 길드가 변경됐습니다.',
        NOT_IN_GUILD:'소속 길드가 없습니다.',
        GUILD_JOIN_FAILED:'길드 가입에 실패했습니다.',
        GUILD_LEAVE_FAILED:'길드 탈퇴에 실패했습니다.',
        INVALID_MASTER_ACCOUNT_LEVEL:'길드마스터 계정 등급 오류',
        INVALID_GUILD_NAME:'길드명 오류',
        GUILD_WAR_ACTIVE:'길드 전쟁 중에는 변경할 수 없습니다.'
    };

    const statusLabels = {
        pending:'대기 중',
        processing:'처리 중',
        applied:'반영 완료',
        failed:'실패',
        cancelled:'취소됨'
    };

    function el(tag,text){
        const n = document.createElement(tag);

        if (text !== undefined)
            n.textContent = text;

        return n;
    }

    function button(text){
        const b = el('button',text);
        b.type = 'button';
        return b;
    }

    function newId(){
        const bytes = new Uint8Array(16);
        crypto.getRandomValues(bytes);

        return Array.from(bytes,b=>
            b.toString(16).padStart(2,'0')
        ).join('');
    }

    const panel = el('section');

    panel.style.cssText =
        'margin-top:16px;padding:12px;' +
        'border:1px solid #777;border-radius:8px';

    root.append(panel);

    panel.append(
        el('h3','길드 가입 · 탈퇴 관리'),
        el('p','변경 예약은 다음 캐릭터 접속 시 처리됩니다.')
    );

    const current = el('p');

    const guilds = el('select');

    guilds.setAttribute(
        'aria-label','가입할 길드'
    );

    const join = button('길드 가입 예약');
    const leave = button('길드 탈퇴 예약');
    const reload = button('다시 불러오기');

    join.disabled = leave.disabled = true;

    const message = el('p');
    message.setAttribute('role','status');

    const history = el('div');
    history.style.overflowX = 'auto';

    panel.append(
        current,guilds,join,leave,reload,
        message,
        el('h4','길드 변경 예약 내역'),
        history
    );

    async function request(url,body){
        const options = {
            cache:'no-store',
            credentials:'same-origin'
        };

        if (body !== undefined) {
            options.method = 'POST';

            options.headers = {
                'Content-Type':'application/json',
                'X-Guild-CSRF':csrf
            };

            options.body = JSON.stringify(body);
        }

        const res = await fetch(url,options);

        if (res.redirected)
            throw Error('관리자 로그인 확인 필요');

        const data = await res.json();

        if (!res.ok)
            throw Error(data.error || '요청 실패');

        return data;
    }

    let allowJoin = false;
    let allowLeave = false;

    function sync(){
        join.disabled =
            busy || !csrf || !allowJoin;

        leave.disabled =
            busy || !csrf || !allowLeave;
    }

    function render(data){
        const c = data.current;

        current.textContent =
            '현재 길드: ' +
            (c.GuildName || '없음') +
            (c.GuildMaster ?
                ' / 길드마스터: '+c.GuildMaster : '');

        guilds.replaceChildren();

        const empty = el('option','가입할 길드 선택');
        empty.value = '';
        guilds.append(empty);

        for (const g of data.guilds){
            const item = el(
                'option',
                g.Name + ' / '+g.Members+'명'
            );

            item.value = g.Name;
            guilds.append(item);
        }

        const active = data.rows.some(r=>
            r.Status === 'pending' ||
            r.Status === 'processing'
        );

        const master =
            String(c.GuildMaster || '').toLowerCase()
            === String(c.Name).toLowerCase();

        allowJoin =
            !c.GuildName && !active;

        allowLeave =
            !!c.GuildName && !master && !active;

        history.replaceChildren();

        if (!data.rows.length){
            history.append(
                el('p','등록된 변경 예약 없음')
            );
        }

        for (const r of data.rows){
            const line = el('div');

            line.style.cssText =
                'padding:8px 0;border-bottom:1px solid #777';

            const label =
                r.Operation === 'join'
                ? (r.TargetGuild || '')+' 가입'
                : (r.BeforeGuild || '')+' 탈퇴';

            line.append(
                el('strong',label),
                el('p',
                    '예약 #'+r.ID+
                    ' / '+(statusLabels[r.Status] || r.Status)
                )
            );

            if (r.ErrorMessage){
                line.append(
                    el('p',
                        errors[r.ErrorMessage] ||
                        r.ErrorMessage
                    )
                );
            }

            if (r.Status === 'pending'){
                const cancel = button('예약 취소');

                cancel.onclick = async()=>{
                    if (busy ||
                        !confirm('예약을 취소할까요?'))
                        return;

                    busy = true;
                    sync();
                    cancel.disabled = true;

                    try {
                        await request(
                            base+'/cancel',
                            {id:String(r.ID)}
                        );

                        await load();

                        message.textContent =
                            '길드 변경 예약 취소 완료';

                    } catch(e){
                        message.textContent = e.message;

                    } finally {
                        busy = false;
                        cancel.disabled = false;
                        sync();
                    }
                };

                line.append(cancel);
            }

            history.append(line);
        }

        sync();
    }

    async function load(){
        csrf = '';
        sync();

        try {
            const data = await request(base);

            csrf = data.csrf;

            render(data);

            message.textContent =
                '길드 정보 조회 완료';

        } catch(e){
            allowJoin = allowLeave = false;
            history.replaceChildren();
            message.textContent = e.message;

        } finally {
            sync();
        }
    }

    async function enqueue(operation){
        if (busy || !csrf) return;

        const targetGuild =
            operation === 'join'
            ? guilds.value : null;

        if (operation === 'join' &&
            !targetGuild){
            message.textContent =
                '가입할 길드를 선택하세요.';
            return;
        }

        if (!confirm(
            '다음 캐릭터 접속 시 변경할까요?'
        )) return;

        busy = true;
        sync();

        try {
            const payload = {
                operation,targetGuild
            };

            const signature =
                JSON.stringify(payload);

            if (pendingRequest &&
                pendingRequest.signature !== signature)
                throw Error(
                    '이전 요청 결과를 먼저 확인하세요.'
                );

            if (!pendingRequest)
                pendingRequest = {
                    signature,
                    requestId:newId()
                };

            await request(base,{
                ...payload,
                requestId:pendingRequest.requestId
            });

            pendingRequest = null;

            await load();

            message.textContent =
                '길드 변경 예약 등록 완료';

        } catch(e){
            message.textContent = e.message;

        } finally {
            busy = false;
            sync();
        }
    }

    join.onclick = ()=>enqueue('join');
    leave.onclick = ()=>enqueue('leave');

    reload.onclick = ()=>{
        if (!busy) load();
    };

    load();
})();
