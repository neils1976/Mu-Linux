(()=>{
 const root=document.getElementById('mu-server-control');if(!root)return;
 const ko=root.dataset.lang==='ko', t=(a,b)=>ko?a:b;
 const stateEl=root.querySelector('#mu-control-state'), count=root.querySelector('#mu-control-count'), msg=root.querySelector('#mu-control-message'), buttons=[...root.querySelectorAll('[data-control]')];
 let csrf='', running=false, busy=false, available=false, working=false, polling=false;
 function buttonsState(){buttons.forEach(b=>b.disabled=!available||working||busy||(b.dataset.control==='start'?running:!running));}
 async function request(url,opts){const r=await fetch(url,{cache:'no-store',...opts});if(!r.headers.get('content-type')?.includes('application/json'))throw new Error(t('관리자 로그인 또는 서버 설정을 확인하세요.','Check admin login or server settings.'));const d=await r.json();if(!r.ok||d.ok===false)throw new Error(d.error||r.statusText);return d;}
 async function refresh(){if(working||polling)return;polling=true;try{const d=await request('/admin/server-control/status');csrf=d.csrf;running=d.running;busy=d.busy;available=true;stateEl.textContent=busy?t('작업 중','BUSY'):running?'ONLINE':'OFFLINE';stateEl.style.color=busy?'#d97706':running?'#16a34a':'#dc2626';count.textContent=d.online===null?'—':String(d.online)+(ko?'명':'');}catch(e){available=false;stateEl.textContent=t('확인 불가','UNAVAILABLE');count.textContent='—';msg.textContent=e.message;}finally{polling=false;buttonsState();}}
 buttons.forEach(b=>b.addEventListener('click',async()=>{if(working||busy||!available)return;const action=b.dataset.control;if(action!=='start'&&!confirm(t('접속 중인 유저의 연결이 끊깁니다. 계속하시겠습니까?','Online players will be disconnected. Continue?')))return;working=true;buttonsState();msg.textContent=t('작업 중…','Working…');try{await request('/admin/server-control/action',{method:'POST',headers:{'Content-Type':'application/json','X-Mu-Control-CSRF':csrf},body:JSON.stringify({action})});msg.textContent=t('Docker 작업 완료. 게임 접속 가능 여부를 확인하세요.','Docker operation completed. Verify game readiness.');}catch(e){msg.textContent=e.message;}finally{working=false;await refresh();}}));
 refresh();setInterval(refresh,5000);
})();
