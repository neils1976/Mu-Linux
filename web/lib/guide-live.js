'use strict';
const specs = {
  "vip": [
    {
      "label": "경험치 배율 설정값",
      "file": "Common",
      "keys": [
        "AddExperienceRate_AL0",
        "AddExperienceRate_AL1",
        "AddExperienceRate_AL2",
        "AddExperienceRate_AL3"
      ],
      "kind": "number"
    },
    {
      "label": "아이템 드롭률 설정값",
      "file": "Common",
      "keys": [
        "ItemDropRate_AL0",
        "ItemDropRate_AL1",
        "ItemDropRate_AL2",
        "ItemDropRate_AL3"
      ],
      "kind": "number"
    },
    {
      "label": "젠 드롭량 배율 설정값",
      "file": "Common",
      "keys": [
        "MoneyAmountDropRate_AL0",
        "MoneyAmountDropRate_AL1",
        "MoneyAmountDropRate_AL2",
        "MoneyAmountDropRate_AL3"
      ],
      "kind": "number"
    },
    {
      "label": "자동 젠 활성화",
      "file": "Common",
      "keys": [
        "AutoZenPickupEnable_AL0",
        "AutoZenPickupEnable_AL1",
        "AutoZenPickupEnable_AL2",
        "AutoZenPickupEnable_AL3"
      ],
      "kind": "bool"
    },
    {
      "label": "자동 젠 범위 (칸)",
      "file": "Common",
      "keys": [
        "AutoZenPickupRange_AL0",
        "AutoZenPickupRange_AL1",
        "AutoZenPickupRange_AL2",
        "AutoZenPickupRange_AL3"
      ],
      "kind": "radius"
    }
  ],
  "reset": [
    {
      "label": "리셋 필요 레벨",
      "file": "Command",
      "keys": [
        "CommandResetLevel_AL0",
        "CommandResetLevel_AL1",
        "CommandResetLevel_AL2",
        "CommandResetLevel_AL3"
      ],
      "kind": "number"
    },
    {
      "label": "리셋 필요 젠",
      "file": "Command",
      "keys": [
        "CommandResetMoney_AL0",
        "CommandResetMoney_AL1",
        "CommandResetMoney_AL2",
        "CommandResetMoney_AL3"
      ],
      "kind": "number"
    },
    {
      "label": "그랜드 리셋 필요 레벨",
      "file": "Command",
      "keys": [
        "CommandGrandResetLevel_AL0",
        "CommandGrandResetLevel_AL1",
        "CommandGrandResetLevel_AL2",
        "CommandGrandResetLevel_AL3"
      ],
      "kind": "number"
    },
    {
      "label": "그랜드 리셋 필요 횟수",
      "file": "Command",
      "keys": [
        "CommandGrandResetReset_AL0",
        "CommandGrandResetReset_AL1",
        "CommandGrandResetReset_AL2",
        "CommandGrandResetReset_AL3"
      ],
      "kind": "number"
    }
  ],
  "exchange": [
    {
      "label": "VIP1 필요 스톤 / 이용 시간",
      "file": "Event",
      "keys": [
        "StoneExchangeRequiredVIP1",
        "StoneExchangeVIPTime1"
      ],
      "kind": "exchange"
    },
    {
      "label": "VIP2 필요 스톤 / 이용 시간",
      "file": "Event",
      "keys": [
        "StoneExchangeRequiredVIP2",
        "StoneExchangeVIPTime2"
      ],
      "kind": "exchange"
    },
    {
      "label": "VIP3 필요 스톤 / 이용 시간",
      "file": "Event",
      "keys": [
        "StoneExchangeRequiredVIP3",
        "StoneExchangeVIPTime3"
      ],
      "kind": "exchange"
    },
    {
      "label": "레나 교환 1단계",
      "file": "Event",
      "keys": [
        "RenaExchangeRequired1"
      ],
      "kind": "number"
    },
    {
      "label": "레나 교환 2단계",
      "file": "Event",
      "keys": [
        "RenaExchangeRequired2"
      ],
      "kind": "number"
    },
    {
      "label": "레나 교환 3단계",
      "file": "Event",
      "keys": [
        "RenaExchangeRequired3"
      ],
      "kind": "number"
    },
    {
      "label": "레나 교환 4단계",
      "file": "Event",
      "keys": [
        "RenaExchangeRequired4"
      ],
      "kind": "number"
    },
    {
      "label": "행운번호 필요 스톤",
      "file": "Event",
      "keys": [
        "StoneExchangeRequiredLuckyNumber"
      ],
      "kind": "number"
    },
    {
      "label": "빙고 이벤트",
      "file": "Event",
      "keys": [
        "GoldenArcherBingoEvent"
      ],
      "kind": "bool"
    }
  ],
  "mix": [
    {"label": "강화 행운 옵션 추가 성공률 (%p)", "file": "ChaosMix", "keys": ["PlusItemLevelAddLuckRate_AL0", "PlusItemLevelAddLuckRate_AL1", "PlusItemLevelAddLuckRate_AL2", "PlusItemLevelAddLuckRate_AL3"], "kind": "number"},
    {
      "label": "데빌스퀘어 입장권1",
      "file": "ChaosMix",
      "keys": [
        "DevilSquareMixRate1_AL0",
        "DevilSquareMixCost1_AL0",
        "DevilSquareMixRate1_AL1",
        "DevilSquareMixCost1_AL1",
        "DevilSquareMixRate1_AL2",
        "DevilSquareMixCost1_AL2",
        "DevilSquareMixRate1_AL3",
        "DevilSquareMixCost1_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "데빌스퀘어 입장권2",
      "file": "ChaosMix",
      "keys": [
        "DevilSquareMixRate2_AL0",
        "DevilSquareMixCost2_AL0",
        "DevilSquareMixRate2_AL1",
        "DevilSquareMixCost2_AL1",
        "DevilSquareMixRate2_AL2",
        "DevilSquareMixCost2_AL2",
        "DevilSquareMixRate2_AL3",
        "DevilSquareMixCost2_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "데빌스퀘어 입장권3",
      "file": "ChaosMix",
      "keys": [
        "DevilSquareMixRate3_AL0",
        "DevilSquareMixCost3_AL0",
        "DevilSquareMixRate3_AL1",
        "DevilSquareMixCost3_AL1",
        "DevilSquareMixRate3_AL2",
        "DevilSquareMixCost3_AL2",
        "DevilSquareMixRate3_AL3",
        "DevilSquareMixCost3_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "데빌스퀘어 입장권4",
      "file": "ChaosMix",
      "keys": [
        "DevilSquareMixRate4_AL0",
        "DevilSquareMixCost4_AL0",
        "DevilSquareMixRate4_AL1",
        "DevilSquareMixCost4_AL1",
        "DevilSquareMixRate4_AL2",
        "DevilSquareMixCost4_AL2",
        "DevilSquareMixRate4_AL3",
        "DevilSquareMixCost4_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "블러드캐슬 입장권1",
      "file": "ChaosMix",
      "keys": [
        "BloodCastleMixRate1_AL0",
        "BloodCastleMixCost1_AL0",
        "BloodCastleMixRate1_AL1",
        "BloodCastleMixCost1_AL1",
        "BloodCastleMixRate1_AL2",
        "BloodCastleMixCost1_AL2",
        "BloodCastleMixRate1_AL3",
        "BloodCastleMixCost1_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "블러드캐슬 입장권2",
      "file": "ChaosMix",
      "keys": [
        "BloodCastleMixRate2_AL0",
        "BloodCastleMixCost2_AL0",
        "BloodCastleMixRate2_AL1",
        "BloodCastleMixCost2_AL1",
        "BloodCastleMixRate2_AL2",
        "BloodCastleMixCost2_AL2",
        "BloodCastleMixRate2_AL3",
        "BloodCastleMixCost2_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "블러드캐슬 입장권3",
      "file": "ChaosMix",
      "keys": [
        "BloodCastleMixRate3_AL0",
        "BloodCastleMixCost3_AL0",
        "BloodCastleMixRate3_AL1",
        "BloodCastleMixCost3_AL1",
        "BloodCastleMixRate3_AL2",
        "BloodCastleMixCost3_AL2",
        "BloodCastleMixRate3_AL3",
        "BloodCastleMixCost3_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "블러드캐슬 입장권4",
      "file": "ChaosMix",
      "keys": [
        "BloodCastleMixRate4_AL0",
        "BloodCastleMixCost4_AL0",
        "BloodCastleMixRate4_AL1",
        "BloodCastleMixCost4_AL1",
        "BloodCastleMixRate4_AL2",
        "BloodCastleMixCost4_AL2",
        "BloodCastleMixRate4_AL3",
        "BloodCastleMixCost4_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "블러드캐슬 입장권5",
      "file": "ChaosMix",
      "keys": [
        "BloodCastleMixRate5_AL0",
        "BloodCastleMixCost5_AL0",
        "BloodCastleMixRate5_AL1",
        "BloodCastleMixCost5_AL1",
        "BloodCastleMixRate5_AL2",
        "BloodCastleMixCost5_AL2",
        "BloodCastleMixRate5_AL3",
        "BloodCastleMixCost5_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "블러드캐슬 입장권6",
      "file": "ChaosMix",
      "keys": [
        "BloodCastleMixRate6_AL0",
        "BloodCastleMixCost6_AL0",
        "BloodCastleMixRate6_AL1",
        "BloodCastleMixCost6_AL1",
        "BloodCastleMixRate6_AL2",
        "BloodCastleMixCost6_AL2",
        "BloodCastleMixRate6_AL3",
        "BloodCastleMixCost6_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "아이템 강화 +10",
      "file": "ChaosMix",
      "keys": [
        "PlusItemLevelMixRate1_AL0",
        "PlusItemLevelMixCost1_AL0",
        "PlusItemLevelMixRate1_AL1",
        "PlusItemLevelMixCost1_AL1",
        "PlusItemLevelMixRate1_AL2",
        "PlusItemLevelMixCost1_AL2",
        "PlusItemLevelMixRate1_AL3",
        "PlusItemLevelMixCost1_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "아이템 강화 +11",
      "file": "ChaosMix",
      "keys": [
        "PlusItemLevelMixRate2_AL0",
        "PlusItemLevelMixCost2_AL0",
        "PlusItemLevelMixRate2_AL1",
        "PlusItemLevelMixCost2_AL1",
        "PlusItemLevelMixRate2_AL2",
        "PlusItemLevelMixCost2_AL2",
        "PlusItemLevelMixRate2_AL3",
        "PlusItemLevelMixCost2_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "카오스 무기",
      "file": "ChaosMix",
      "keys": [
        "ChaosItemMixRate_AL0",
        "ChaosItemMixCost_AL0",
        "ChaosItemMixRate_AL1",
        "ChaosItemMixCost_AL1",
        "ChaosItemMixRate_AL2",
        "ChaosItemMixCost_AL2",
        "ChaosItemMixRate_AL3",
        "ChaosItemMixCost_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "1차 날개",
      "file": "ChaosMix",
      "keys": [
        "Wing1MixRate_AL0",
        "Wing1MixCost_AL0",
        "Wing1MixRate_AL1",
        "Wing1MixCost_AL1",
        "Wing1MixRate_AL2",
        "Wing1MixCost_AL2",
        "Wing1MixRate_AL3",
        "Wing1MixCost_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "2차 날개",
      "file": "ChaosMix",
      "keys": [
        "Wing2MixRate_AL0",
        "Wing2MixCost_AL0",
        "Wing2MixRate_AL1",
        "Wing2MixCost_AL1",
        "Wing2MixRate_AL2",
        "Wing2MixCost_AL2",
        "Wing2MixRate_AL3",
        "Wing2MixCost_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "디노란트",
      "file": "ChaosMix",
      "keys": [
        "DinorantMixRate_AL0",
        "DinorantMixCost_AL0",
        "DinorantMixRate_AL1",
        "DinorantMixCost_AL1",
        "DinorantMixRate_AL2",
        "DinorantMixCost_AL2",
        "DinorantMixRate_AL3",
        "DinorantMixCost_AL3"
      ],
      "kind": "mix"
    },
    {
      "label": "열매",
      "file": "ChaosMix",
      "keys": [
        "FruitMixRate_AL0",
        "FruitMixCost_AL0",
        "FruitMixRate_AL1",
        "FruitMixCost_AL1",
        "FruitMixRate_AL2",
        "FruitMixCost_AL2",
        "FruitMixRate_AL3",
        "FruitMixCost_AL3"
      ],
      "kind": "mix"
    }
  ],
  "bc": [
    {
      "label": "활성화",
      "file": "Event",
      "keys": [
        "BloodCastleEvent"
      ],
      "kind": "bool"
    },
    {
      "label": "구역별 최대 인원",
      "file": "Event",
      "keys": [
        "BloodCastleMaxUser"
      ],
      "kind": "number"
    },
    {
      "label": "PVP 허용",
      "file": "Event",
      "keys": [
        "BloodCastleAllowPK"
      ],
      "kind": "bool"
    }
  ],
  "ds": [
    {
      "label": "활성화",
      "file": "Event",
      "keys": [
        "DevilSquareEvent"
      ],
      "kind": "bool"
    },
    {
      "label": "구역별 최대 인원",
      "file": "Event",
      "keys": [
        "DevilSquareMaxUser"
      ],
      "kind": "number"
    },
    {
      "label": "PVP 허용",
      "file": "Event",
      "keys": [
        "DevilSquareAllowPK"
      ],
      "kind": "bool"
    }
  ],
  "guild": [
    {
      "label": "길드 생성 최소 레벨",
      "file": "Common",
      "keys": [
        "GuildCreateMinLevel"
      ],
      "kind": "number"
    }
  ],
  "interval": [
    {
      "label": "공통 처리 주기 (ms)",
      "file": "Common",
      "keys": [
        "AutoZenPickupInterval"
      ],
      "kind": "number"
    }
  ]
};
const files = ['Common','Command','Event','ChaosMix'];
function parse(raw) {
 const result=Object.create(null), seen=new Set(); let active=false, sections=0;
 for(const line of raw.replace(/^\uFEFF/,'').split(/\r?\n/)){
  const sec=line.match(/^\s*\[([^\]]+)\]\s*(?:[;#].*)?$/);
  if(sec){active=sec[1].trim().toLowerCase()==='gameserverinfo'; if(active)sections++;continue;}
  if(!active)continue;
  const m=line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(-?\d+)\s*(?:(?:;|#|\/\/).*)?$/);
  if(!m)continue;
  const k=m[1].toLowerCase(), n=Number(m[2]);
  if(seen.has(k))result[k]=null;else result[k]=Number.isSafeInteger(n)?n:null;
  seen.add(k);
 }
 return sections===1?result:Object.create(null);
}
const fmt=n=>n==null?'확인 불가':n.toLocaleString('ko-KR');
function display(kind,values){
 const v=values[0];
 if(kind==='mix'){const rate=v===-1?'재료에 따라 계산':v>=0&&v<=100&&v!=null?v+'%':'확인 불가';const c=values[1];return rate+' / '+(c===-1?'재료에 따라 계산':c==null||c<0?'확인 불가':fmt(c)+' 젠');}
 if(kind==='exchange')return fmt(v)+'개 / '+fmt(values[1])+'시간';
 if(kind==='bool')return v===1?'켜짐':v===0?'꺼짐':'확인 불가';
 if(kind==='radius')return v==null?'확인 불가':fmt(Math.max(0,Math.min(3,v)));
 return fmt(v);
}
function render(config){
 return Object.fromEntries(Object.entries(specs).map(([group,rs])=>[group,rs.map(r=>{
 const vals=r.keys.map(k=>config[r.file]?.[k.toLowerCase()]??null);
 const cells=r.kind==='mix'?Array.from({length:4},(_,i)=>display('mix',vals.slice(i*2,i*2+2))):r.kind==='exchange'?[display(r.kind,vals)]:vals.map(v=>display(r.kind,[v]));
 return {label:r.label,cells};
 })]));
}
function createLoader({enabled,url}){
 let cache=null,pending=null;
 return async function(){
  if(cache&&Date.now()-cache.time<10000)return cache;
  if(pending)return pending;
  pending=(async()=>{
   const config=Object.create(null);
   if(enabled)await Promise.all(files.map(async file=>{
    try{
     const path='GameServer/Data/GameServerInfo - '+file+'.dat';
     const response=await fetch(url+'/api/file?path='+encodeURIComponent(path),{signal:AbortSignal.timeout(3000)});
     if(!response.ok)return;
     const data=await response.json();
     if(typeof data.content==='string'&&data.content.length<2000000)config[file]=parse(data.content);
    }catch{}
   }));
   return cache={time:Date.now(),available:Object.keys(config).length,groups:render(config)};
  })().finally(()=>pending=null);
  return pending;
 };
}
module.exports={createLoader,parse,render};
