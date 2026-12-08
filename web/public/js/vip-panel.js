(function () {
  'use strict';
  const groups = [
    {id:'common', ko:'경험치 · 드롭 · 보석', en:'Experience, drops and jewels', fields:[
      ['AddExperienceRate','사냥 경험치 설정값','Monster EXP rate',0,100000],
      ['AddEventExperienceRate','이벤트 경험치 설정값','Event EXP rate',0,100000],
      ['ItemDropRate','아이템 드롭 설정값','Item drop rate',0,10000],
      ['MoneyAmountDropRate','젠 드롭량 설정값','Zen drop amount rate',0,10000],
      ['JewelOfSoulSuccessRate','영혼의 보석 성공률 (%)','Soul success (%)',0,100],
      ['JewelOfSoulAddLuckRate','영혼의 보석 행운 보너스 (%)','Soul luck bonus (%)',0,100],
      ['JewelOfLifeSuccessRate','생명의 보석 성공률 (%)','Life success (%)',0,100],
      ['MGCreateLevel','마검사 생성 레벨','Magic Gladiator creation level',0,400],
      ['MaxStatPoint','최대 스탯','Maximum stat',0,32767],
      ['GuildInsertMaxUser','길드 최대 인원','Guild capacity',1,40]]},
    {id:'command',ko:'환생 · 창고',en:'Reset and vault',fields:[
      ['CommandResetLevel','환생 레벨','Reset level',1,400],
      ['CommandResetMoney','환생 비용 (젠)','Reset cost (Zen)',0,2000000000],
      ['CommandResetCount','환생 증가 횟수','Reset increment',1,10000],
      ['CommandGrandResetLevel','그랜드 환생 레벨','Grand reset level',1,400],
      ['CommandGrandResetReset','그랜드 환생 필요 환생 횟수','Resets required for grand reset',0,10000],
      ['CommandGrandResetMoney','그랜드 환생 비용 (젠)','Grand reset cost (Zen)',0,2000000000],
      ['CommandWareNumber','창고 번호 설정값','Vault number setting',1,100]]},
    {id:'chaosmix',ko:'카오스 조합',en:'Chaos mixes',fields:[
      ['PlusItemLevelMixRate1','강화 조합 1 성공률 (%)','Upgrade mix 1 (%)',0,100],
      ['PlusItemLevelMixRate2','강화 조합 2 성공률 (%)','Upgrade mix 2 (%)',0,100],
      ['PlusItemLevelAddLuckRate','강화 행운 보너스 (%)','Upgrade luck bonus (%)',0,100],
      ['DinorantMixRate','디노란트 조합 성공률 (%)','Dinorant mix (%)',0,100],
      ['FruitMixRate','열매 조합 성공률 (%)','Fruit mix (%)',0,100],
      ['Wing2MixRate','2차 날개 조합 (-1 자동)','2nd wings mix (-1 auto)',-1,100],
      ...Array.from({length:4},(_,i)=>['DevilSquareMixRate'+(i+1),'데빌스퀘어 '+(i+1)+' 입장권 조합 (%)','Devil Square '+(i+1)+' ticket mix (%)',0,100]),
      ...Array.from({length:6},(_,i)=>['BloodCastleMixRate'+(i+1),'블러드캐슬 '+(i+1)+' 입장권 조합 (%)','Blood Castle '+(i+1)+' ticket mix (%)',0,100])]},
    {id:'event',ko:'스톤 교환 · VIP 기간',en:'Stone exchange and VIP duration',event:true,fields:[
      ['StoneExchangeRequiredVIP','필요 스톤 수량 (0 = 비활성화)','Required stones (0 = disabled)',0,1000000000],
      ['StoneExchangeVIPTime','유지 시간 (시간)','Duration (hours)',1,87600]]}
  ];
  function keyFor(g,f,i){return g.event ? f[0]+i : f[0]+'_AL'+i;}
  // Exact keys only; preserve BOM, line endings, comments and all unrelated values.
  function records(raw){
    const out=new Map();
    const re=/^([\t \uFEFF]*)([A-Za-z0-9_]+)([\t ]*=[\t ]*)(-?\d+)([\t ]*(?:(?:;|\/\/|#)[^\r\n]*)?)(?=\r?$)/gm;
    for(const m of raw.matchAll(re)){
      const key=m[2]; if(!out.has(key))out.set(key,[]);
      out.get(key).push({value:Number(m[4]),start:m.index+m[1].length+m[2].length+m[3].length,end:m.index+m[1].length+m[2].length+m[3].length+m[4].length});
    } return out;
  }
  function readOne(map,key){const list=map.get(key);if(!list||list.length!==1||!Number.isSafeInteger(list[0].value))throw Error('Missing, invalid or duplicate key: '+key);return list[0];}
  function apply(raw,changes){const map=records(raw);const edits=[];for(const [key,value] of Object.entries(changes)){if(!Number.isSafeInteger(value))throw Error('Invalid integer: '+key);const r=readOne(map,key);edits.push({...r,value});}edits.sort((a,b)=>b.start-a.start);for(const e of edits)raw=raw.slice(0,e.start)+e.value+raw.slice(e.end);return raw;}
  if(typeof module==='object'&&module.exports){module.exports={groups,keyFor,records,readOne,apply};return;}
  const root=document.getElementById('vip-panel-root'); if(!root)return;
  const ko=root.dataset.language==='ko'; const T=(k,e)=>ko?k:e;
  const api='/admin/server-editor/api/';
  const endpoint=g=>api+(g.id==='common'?'common':'config?kind='+g.id);
  async function request(url,body){const r=await fetch(url,{credentials:'same-origin',cache:'no-store',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});if(r.redirected)throw Error(T('관리자 로그인이 필요합니다.','Administrator login required.'));let data;try{data=await r.json();}catch{throw Error('HTTP '+r.status);}if(!r.ok)throw Error(data.error||'HTTP '+r.status);return data;}
  function el(tag,txt,cls){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n;}
  let initialized=false;
  function build(){if(initialized)return;initialized=true;for(const g of groups)buildGroup(g);}
  function buildGroup(g){
    const panel=el('section',null,'card-sub'); root.append(panel);panel.append(el('h3',ko?g.ko:g.en));
    if(g.event)panel.append(el('p',T('게임 내 스톤 교환 설정입니다. 기존 VIP 계정의 만료일은 변경하지 않습니다. 필요 수량을 0으로 설정하면 해당 교환 버튼이 비활성화됩니다. 24시간 = 1일, 720시간 = 30일.','In-game stone exchange settings. Existing VIP expiry dates are unchanged. Required stones = 0 disables the exchange button. 24 hours = 1 day; 720 hours = 30 days.'),'muted'));
    const scroll=el('div');scroll.style.overflowX='auto';panel.append(scroll);
    const table=el('table');table.style.minWidth='680px';table.style.width='100%';scroll.append(table);
    const head=el('thead'),hr=el('tr');head.append(hr);table.append(head);hr.append(el('th',T('설정 항목','Setting')));
    const levels=g.event?[1,2,3]:[0,1,2,3];for(const i of levels)hr.append(el('th',i===0?T('일반','Normal'):'VIP '+i));
    const tbody=el('tbody');table.append(tbody);const inputs=new Map();
    for(const f of g.fields){const tr=el('tr');tbody.append(tr);const label=el('td',ko?f[1]:f[2]);label.title=f[0];tr.append(label);for(const i of levels){const key=keyFor(g,f,i),td=el('td'),input=el('input');input.type='number';input.step='1';input.min=String(f[3]);input.max=String(f[4]);input.style.width='100%';input.style.minWidth='92px';input.disabled=true;input.setAttribute('aria-label',(ko?f[1]:f[2])+' '+(i?'VIP '+i:T('일반','Normal')));td.append(input);tr.append(td);const hint=el('small','', 'muted');if(g.event&&f[0]==='StoneExchangeVIPTime'){td.append(hint);input.addEventListener('input',()=>hint.textContent=input.value?Number((Number(input.value)/24).toFixed(2))+(ko?'일':' days'):'');}inputs.set(key,{input,hint,f});}}
    const actions=el('div',null,'actions'),load=el('button',T('다시 불러오기','Reload values')),save=el('button',T('이 항목 저장','Save this section')),status=el('p','','muted');load.type=save.type='button';save.disabled=true;actions.append(load,save);panel.append(actions,status);status.setAttribute('role','status');let original=null,oldValues={},busy=false;
    function message(txt,err){status.textContent=txt;status.style.color=err?'var(--danger, #dc2626)':'';}
    function dirty(){return [...inputs].some(([key,{input}])=>input.value!==String(oldValues[key]));}
    function lock(v){busy=v;load.disabled=v;save.disabled=v||original===null;for(const {input} of inputs.values())input.disabled=v||original===null;}
    function populate(raw){const map=records(raw),values={};for(const key of inputs.keys())values[key]=readOne(map,key).value;original=raw;oldValues=values;for(const [key,{input}] of inputs){input.value=String(values[key]);input.dispatchEvent(new Event('input'));}}
    async function refresh(){if(busy)return;if(original!==null&&dirty()&&!confirm(T('저장하지 않은 변경을 버릴까요?','Discard unsaved changes?')))return;lock(true);message(T('불러오는 중…','Loading…'));try{const data=await request(endpoint(g));if(typeof data.content!=='string')throw Error('Invalid editor response');populate(data.content);message(T('현재 서버 파일 설정값입니다.','Current server file values.'));}catch(e){original=null;message(e.message,true);}finally{lock(false);}}
    load.addEventListener('click',refresh);
    save.addEventListener('click',async()=>{if(busy||original===null)return;const changes={};for(const [key,{input}] of inputs){if(input.value===String(oldValues[key]))continue;if(!/^-?\d+$/.test(input.value)||!input.checkValidity()||!Number.isSafeInteger(Number(input.value))){message(T('허용 범위의 정수를 입력하세요: ','Enter an integer in range: ')+key,true);input.focus();return;}changes[key]=Number(input.value);}if(!Object.keys(changes).length){message(T('변경된 항목이 없습니다.','No changes.'));return;}if(!confirm(T('이 설정 파일을 저장할까요? 게임 서버 재시작 후 적용을 확인하세요.','Save this file? Verify changes after restarting GameServer.')))return;lock(true);try{const current=await request(endpoint(g));if(current.content!==original){throw Error(T('다른 곳에서 설정을 수정했습니다. 다시 불러온 후 저장하세요.','File changed elsewhere. Reload values before saving.'));}const next=apply(original,changes);const result=await request(endpoint(g),{content:next});if(result.ok!==true)throw Error('Save not confirmed');const verify=await request(endpoint(g));if(verify.content!==next){original=null;throw Error(T('저장 후 검증 실패. 다시 불러오세요.','Post-save verification failed. Reload values.'));}populate(verify.content);message(T('저장 완료. 서버 에디터 백업 정책 적용. 게임 서버 재시작 후 반영을 확인하세요.','Saved. Editor backup policy applies. Verify after restarting GameServer.'));}catch(e){message(e.message,true);}finally{lock(false);}});
    refresh();
  }
  const details=document.getElementById('vip-management');details.addEventListener('toggle',()=>{if(details.open)build();});function openHash(){if(location.hash==='#vip-management'){details.open=true;build();}}window.addEventListener('hashchange',openHash);document.getElementById('vip-management-link')?.addEventListener('click',()=>{details.open=true;build();});openHash();if(details.open)build();
})();
