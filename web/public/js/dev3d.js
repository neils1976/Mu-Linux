(function(){'use strict';
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 async function get(url,opts){const r=await fetch(url,{cache:'no-store',credentials:'same-origin',...opts});if(!r.ok||r.redirected){let x;try{x=await r.json();}catch(_){}throw Error(x?.error||'조회 또는 저장 실패 (HTTP '+r.status+')');}return r.json();}
 const badge=document.getElementById('players-online');
 if(badge){
  const root=el('span');root.style.cssText='display:inline-flex;position:relative;align-items:center;';badge.replaceWith(root);root.append(badge);badge.tabIndex=0;badge.setAttribute('role','button');badge.setAttribute('aria-label','현재 접속 캐릭터 목록');badge.setAttribute('aria-expanded','false');badge.style.cursor='pointer';
  const panel=el('div');panel.hidden=true;panel.style.cssText='position:fixed;z-index:3000;min-width:180px;max-width:calc(100vw - 20px);max-height:240px;overflow:auto;padding:12px;border:1px solid #777;border-radius:8px;background:#20252f;color:white;text-align:left;box-shadow:0 4px 18px #0008';document.body.append(panel);let data=null;
  function draw(){panel.replaceChildren(el('strong','현재 접속 캐릭터'));if(!data){panel.append(el('p','접속자 조회 중 또는 조회 불가'));return;}if(!data.names.length)panel.append(el('p','접속 중인 캐릭터 없음'));else{const list=el('ul');list.style.cssText='margin:8px 0;padding-left:20px';for(const name of data.names)list.append(el('li',name));panel.append(list);}panel.append(el('small','10초마다 갱신'));}
  function pos(){const r=badge.getBoundingClientRect();panel.style.top=Math.min(r.bottom+6,Math.max(8,innerHeight-panel.offsetHeight-8))+'px';panel.style.left=Math.max(8,Math.min(r.left,innerWidth-panel.offsetWidth-8))+'px';}
  function show(v){panel.hidden=!v;badge.setAttribute('aria-expanded',String(v));if(v){draw();pos();}}
  let closeTimer;const cancel=()=>clearTimeout(closeTimer), close=()=>{cancel();closeTimer=setTimeout(()=>show(false),180);};
  badge.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){cancel();show(true);}});badge.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')close();});panel.addEventListener('pointerenter',cancel);panel.addEventListener('pointerleave',close);badge.addEventListener('click',e=>{if(e.pointerType!=='mouse'||panel.hidden)show(panel.hidden);});badge.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();show(panel.hidden);}if(e.key==='Escape')show(false);});document.addEventListener('pointerdown',e=>{if(!root.contains(e.target)&&!panel.contains(e.target))show(false);});window.addEventListener('resize',()=>{if(!panel.hidden)pos();});window.addEventListener('scroll',()=>{if(!panel.hidden)pos();},{passive:true});
  let loading=false;async function refresh(){if(loading)return;loading=true;try{data=await get('/api/dev3d/online');badge.textContent=String(data.count);}catch(_){data=null;badge.textContent='—';}finally{loading=false;if(!panel.hidden){draw();pos();}}}refresh();setInterval(refresh,10000);
 }
 const zen=document.getElementById('dev3d-autozen');
 if(zen){const inputs={}, status=el('p'), reload=el('button','다시 불러오기'), save=el('button','자동 젠 설정 저장');reload.type=save.type='button';let current=null,busy=false;zen.append(el('h3','VIP 등급별 자동 젠 습득'));const table=el('table');const h=el('tr');for(const t of ['설정 항목','일반','VIP 1','VIP 2','VIP 3'])h.append(el('th',t));table.append(h);for(const [prefix,label,min,max] of [['AutoZenPickupEnable','자동 습득 (0=끄기, 1=켜기)',0,1],['AutoZenPickupRange','습득 범위 (칸)',0,3]]){const row=el('tr');row.append(el('td',label));for(let i=0;i<4;i++){const td=el('td'),input=el('input');input.type='number';input.min=min;input.max=max;input.step=1;input.required=true;input.style.width='75px';input.setAttribute('aria-label',label+' '+i);inputs[prefix+'_AL'+i]=input;td.append(input);row.append(td);}table.append(row);}zen.append(table);const label=el('label','공통 처리 주기 (100~1000ms) '), interval=el('input');interval.type='number';interval.min=100;interval.max=1000;interval.step=1;interval.required=true;label.append(interval);inputs.AutoZenPickupInterval=interval;zen.append(label,el('p','1회 최대 4개, 소유권 및 최대 젠 보호는 기존 엔진에서 유지됩니다. 저장 후 게임 서버 재시작 시 반영을 확인하세요.'),reload,save,status);
 function lock(v){busy=v;reload.disabled=v;save.disabled=v||!current;Object.values(inputs).forEach(n=>n.disabled=v||!current);}
 function fill(d){current={...current,...d};for(const [k,n] of Object.entries(inputs))n.value=String(d.values[k]);}
 async function load(){if(busy)return;lock(true);try{fill(await get('/admin/dev3d/autozen'));status.textContent='현재 파일 설정값 (키가 없는 경우 엔진 기본값)';}catch(e){current=null;status.textContent=e.message;}finally{lock(false);}}
 reload.addEventListener('click',load);save.addEventListener('click',async()=>{if(!current||busy)return;const values={};for(const [k,n] of Object.entries(inputs)){if(!n.checkValidity()||!Number.isInteger(Number(n.value))){status.textContent='설정 범위를 확인하세요.';return;}values[k]=Number(n.value);}if(!confirm('자동 젠 설정을 저장하시겠습니까? 서버는 자동 재시작하지 않습니다.'))return;lock(true);try{fill(await get('/admin/dev3d/autozen',{method:'POST',headers:{'Content-Type':'application/json','X-Dev3d-CSRF':current.csrf},body:JSON.stringify({hash:current.hash,values})}));status.textContent='저장 및 파일 검증 완료. 게임 서버 재시작 후 반영 확인 필요.';}catch(e){status.textContent=e.message;}finally{lock(false);}});lock(false);load();
 }
 const acc=document.getElementById('dev3d-account');if(acc){get('/admin/dev3d/account/'+encodeURIComponent(acc.dataset.id)).then(r=>{acc.append(el('h3','스톤 · 레나 보유량'),el('p','스톤: '+r.stones+' / 레나: '+r.renas),el('p','계정 접속 상태: '+(Number(r.online)===1?'접속중':'오프라인')),el('p','현재 DB에 저장된 보유량입니다.'));}).catch(e=>acc.append(el('p',e.message)));}
 const guild=document.getElementById('dev3d-guild');if(guild){get('/admin/dev3d/account/'+encodeURIComponent(guild.dataset.id)+'/character/'+encodeURIComponent(guild.dataset.name)).then(r=>{guild.append(el('h3','길드 정보'),el('p',r.guild?'길드: '+r.guild+' / 길드마스터: '+r.master:'소속 길드 없음'));
if(r.guild){
    const title=el('p','길드 마크');
    guild.append(title);

    const mark=window.MuGuildMark
        ? window.MuGuildMark.render(r.mark,64)
        : null;

    if(mark){
        const frame=el('div');
        frame.style.cssText=
            'display:inline-flex;padding:4px;'
            +'border:1px solid #777;'
            +'border-radius:4px;'
            +'background:#333;';

        frame.append(mark);
        guild.append(frame);
    }else{
        guild.append(el('p','등록된 길드 마크 없음 또는 조회 불가'));
    }
}
guild.append(el('p','현재 조회 전용입니다.'));}).catch(e=>guild.append(el('p',e.message)));}
}());

(function(){
    if(!document.getElementById('dev3d-account')) return;
    const script=document.createElement('script');
    script.src='/js/admin-coin-queue.js?v=a4';
    document.head.append(script);
})();

(function(){
    if(!document.getElementById('dev3d-guild')) return;
    const script=document.createElement('script');
    script.src='/js/admin-guild-queue.js?v=b3';
    document.head.append(script);
})();
