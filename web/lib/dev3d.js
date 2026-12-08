'use strict';
const crypto=require('node:crypto');
const keys=Object.fromEntries([0,1,2,3].flatMap(i=>[[`AutoZenPickupEnable_AL${i}`,[0,1,1]],[`AutoZenPickupRange_AL${i}`,[0,3,1]]]).concat([['AutoZenPickupInterval',[100,1000,200]]]));
function parse(raw){
 const sections=[...raw.matchAll(/^[\t \uFEFF]*\[([^\]\r\n]+)\][ \t]*(?:[;#].*)?\r?$/gm)];
 const targets=sections.filter(x=>x[1].trim().toLowerCase()==='gameserverinfo');
 if(targets.length!==1)throw Error('GameServerInfo 설정 구역을 확인할 수 없습니다.');
 const start=targets[0].index+targets[0][0].length, end=sections.find(x=>x.index>targets[0].index)?.index??raw.length;
 const body=raw.slice(start,end), records={}, values={};
 for(const [key,[min,max,def]] of Object.entries(keys)){
  const lines=[...body.matchAll(new RegExp('^[ \\t]*'+key+'[ \\t]*=[^\\r\\n]*','gmi'))];
  if(lines.length>1)throw Error('중복 설정: '+key);
  if(!lines.length){values[key]=def;continue;}
  const m=/^([ \t]*[^=]+=[ \t]*)(-?\d+)([ \t]*(?:(?:;|#|\/\/).*)?)$/.exec(lines[0][0]);
  if(!m||!Number.isSafeInteger(Number(m[2])))throw Error('설정값 확인 필요: '+key);
  values[key]=key.startsWith('AutoZenPickupEnable_')
   ? (Number(m[2])===1?1:0)
   : Math.max(min,Math.min(max,Number(m[2]))); records[key]={start:start+lines[0].index+m[1].length,end:start+lines[0].index+m[1].length+m[2].length};
 }
 return {values,records,start,end};
}
function update(raw,values){
 const p=parse(raw);if(!values||Object.keys(values).length!==Object.keys(keys).length)throw Error('설정 항목 오류');
 const changes=[], missing=[];
 for(const [key,[min,max]] of Object.entries(keys)){
  const n=values[key];if(!Number.isInteger(n)||n<min||n>max)throw Error('허용 범위 오류: '+key);
  if(p.records[key])changes.push({...p.records[key],value:String(n)});else missing.push(`${key} = ${n}`);
 }
 if(missing.length){const nl=raw.includes('\r\n')?'\r\n':'\n';changes.push({start:p.end,end:p.end,value:(raw.slice(0,p.end).endsWith('\n')?'' :nl)+missing.join(nl)+nl});}
 for(const c of changes.sort((a,b)=>b.start-a.start))raw=raw.slice(0,c.start)+c.value+raw.slice(c.end);
 return raw;
}
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
function register(app,{pool,requireAdmin,requirePassword,editorEnabled,editorRequest}){
 const auth=[requireAdmin,requirePassword];
 require('./admin-guild-routes').register(app,{
     pool,requireAdmin,requirePassword
 });

 require('./admin-coin-queue').register(app,{
     pool,requireAdmin,requirePassword
 });

 const path='GameServer/Data/GameServerInfo - Common.dat';
 let saving=false, cache=null, pending=null;
 async function roster(){
  if(cache&&Date.now()-cache.at<5000)return cache.data;
  if(!pending)pending=(async()=>{
   const [rows]=await pool.query('SELECT DISTINCT C.Name FROM MEMB_STAT S JOIN AccountCharacter A ON A.Id=S.memb___id JOIN `Character` C ON C.AccountID=A.Id AND C.Name=A.GameIDC WHERE S.ConnectStat=1 ORDER BY C.Name');
   const names=rows.map(r=>String(r.Name));const data={count:names.length,names};cache={at:Date.now(),data};return data;
  })().finally(()=>{pending=null;});
  return pending;
 }
 app.get('/api/dev3d/online',async(req,res)=>{res.set('Cache-Control','no-store');try{res.json(await roster());}catch(e){res.status(503).json({error:'접속자 조회 실패'});}});
 async function read(){const data=await editorRequest('GET','/api/file?path='+encodeURIComponent(path));if(typeof data.content!=='string')throw Error('설정 파일 조회 실패');return data.content;}
 app.get('/admin/dev3d/autozen',...auth,async(req,res)=>{res.set('Cache-Control','no-store');if(!editorEnabled)return res.status(503).json({error:'에디터 비활성화'});try{const raw=await read();if(!req.session.dev3dCsrf)req.session.dev3dCsrf=crypto.randomBytes(32).toString('hex');res.json({values:parse(raw).values,hash:digest(raw),csrf:req.session.dev3dCsrf});}catch(e){res.status(503).json({error:e.message});}});
 app.post('/admin/dev3d/autozen',...auth,async(req,res)=>{res.set('Cache-Control','no-store');if(!editorEnabled)return res.status(503).json({error:'에디터 비활성화'});if(!req.session.dev3dCsrf||req.get('X-Dev3d-CSRF')!==req.session.dev3dCsrf||!req.is('application/json'))return res.sendStatus(403);if(saving)return res.status(409).json({error:'저장 진행 중'});saving=true;try{const raw=await read();if(digest(raw)!==req.body?.hash)return res.status(409).json({error:'설정이 변경되었습니다. 다시 불러오세요.'});const next=update(raw,req.body.values);await editorRequest('POST','/api/file',{path,content:next});const check=await read();if(check!==next)throw Error('저장 후 검증 실패');res.json({ok:true,hash:digest(check),values:parse(check).values});}catch(e){res.status(400).json({error:e.message});}finally{saving=false;}});
 app.get('/admin/dev3d/account/:id',...auth,async(req,res)=>{res.set('Cache-Control','no-store');try{const [[r]]=await pool.query('SELECT M.memb___id AS id, COALESCE(G.Stones,0) AS stones, COALESCE(G.Renas,0) AS renas, COALESCE(S.ConnectStat,0) AS online FROM MEMB_INFO M LEFT JOIN GoldenArcherCoin G ON G.AccountID=M.memb___id LEFT JOIN MEMB_STAT S ON S.memb___id=M.memb___id WHERE M.memb___id=? LIMIT 1',[req.params.id]);if(!r)return res.sendStatus(404);res.json(r);}catch(e){res.status(503).json({error:'잔액 조회 실패'});}});
 app.get('/admin/dev3d/account/:id/character/:name',...auth,async(req,res)=>{res.set('Cache-Control','no-store');try{const [[r]]=await pool.query('SELECT C.Name AS name, M.G_Name AS guild, M.G_Status AS status, G.G_Master AS master, HEX(G.G_Mark) AS mark FROM `Character` C LEFT JOIN GuildMember M ON M.Name=C.Name LEFT JOIN Guild G ON G.G_Name=M.G_Name WHERE C.AccountID=? AND C.Name=? LIMIT 1',[req.params.id,req.params.name]);if(!r)return res.sendStatus(404);res.json(r);}catch(e){res.status(503).json({error:'길드 조회 실패'});}});
}
module.exports={register,parse,update};
