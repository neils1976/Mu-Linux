(function () {
  const root = document.getElementById('cfg-editor');
  if (!root) return;

  const apiGet = root.dataset.apiGet || '/admin/server-editor/api/common';
  const apiPost = root.dataset.apiPost || '/admin/server-editor/api/common';
  const reloadTarget = root.dataset.reload || 'common';

  const KEY_HELP = {
    CheckSpeedHack: '공격 및 마법 속도를 검사합니다. 0=끄기, 1=켜기.',
    CheckSpeedHackTolerance: '속도 검사 허용 오차.',
    CheckLatencyHack: '비정상 지연시간을 검사합니다.',
    CheckLatencyHackTolerance: '지연시간 검사 허용 오차.',
    CheckAutoPotionHack: '비정상 물약 사용을 검사합니다.',
    CheckAutoPotionHackTolerance: '물약 사용 검사 허용 오차.',
    AutoZenPickupInterval: '자동 젠 처리 주기: 100~1000ms.',
    AutoZenPickupRange: '습득 반경: 0~3칸.',
    AutoZenPickupEnable: '0=끄기, 1=켜기.'
  };

  const state = {
    raw: '',
    lineEnding: '\n',
    entries: [],
    sections: [],
    originalRaw: '',
    visibleSections: []
  };

  function setMessage(text, type) {
    const box = root.querySelector('.editor-message');
    if (!box) return;
    if (!text) {
      box.textContent = '';
      box.classList.add('hidden');
      return;
    }
    box.textContent = text;
    box.classList.remove('hidden');
    box.classList.toggle('success', type === 'success');
    box.classList.toggle('error', type === 'error');
  }

  const KEY_LABEL = {
  "AutoZenPickupEnable": "자동 젠 습득 활성화",
  "AutoZenPickupRange": "자동 젠 습득 범위",
  "AutoZenPickupInterval": "자동 젠 처리 주기",
  "CheckSpeedHack": "공격·마법 속도 검사",
  "CheckSpeedHackTolerance": "속도 검사 허용 오차",
  "CheckLatencyHack": "지연시간 검사",
  "CheckLatencyHackTolerance": "지연시간 검사 허용 오차",
  "CheckAutoPotionHack": "자동 물약 사용 검사",
  "CheckAutoPotionHackTolerance": "물약 사용 검사 허용 오차",
  "MoveCheck": "이동 검사",
  "MoveCheckTolerance": "이동 검사 허용 오차",
  "MoveCheckBudget": "이동 검사 허용량",
  "MoveCheckTileTime": "이동 타일 시간 설정",
  "SkillLineCheck": "스킬 경로 검사",
  "AttackCheck": "공격 검사",
  "AttackCheckScale": "공격 검사 배율",
  "PacketRateCheck": "패킷 빈도 검사",
  "PacketRateMax": "최대 패킷 빈도",
  "MaxItemOption": "최대 아이템 추가 옵션",
  "MaxIpConnection": "IP당 최대 접속 수",
  "DisconnectOnlineAccount": "중복 계정 접속 시 기존 접속 종료",
  "PersonalCodeCheck": "개인 코드 확인",
  "MonsterLifeRate": "몬스터 체력 배율",
  "MonsterHealthBarSwitch": "몬스터 체력바 표시",
  "NonPK": "PVP 비활성화",
  "PKLimitFree": "PK 상태 이동 및 NPC 제한 해제",
  "PKDownTime1": "영웅 상태 감소 시간",
  "PKDownTime2": "PK 상태 감소 시간",
  "GuildCreateSwitch": "길드 생성 허용",
  "GuildDeleteSwitch": "길드 해체 허용",
  "GuildCreateMinLevel": "길드 생성 최소 레벨",
  "GuildCreateMinReset": "길드 생성 최소 리셋 횟수",
  "GuildInsertMaxUser": "길드 최대 인원",
  "GuildWarWinScore": "길드전 승리 점수",
  "GuildWarSoccerWinScore": "배틀사커 승리 점수",
  "GuildWarWinPointsGain_Max": "상대 점수 0일 때 획득 점수",
  "GuildWarWinPointsGain_Half": "상대 점수가 절반 미만일 때 획득 점수",
  "GuildWarWinPointsGain_Normal": "일반 승리 획득 점수",
  "AddExperienceRate": "사냥 경험치 배율",
  "AddEventExperienceRate": "이벤트 보상 경험치 배율",
  "ItemDropTime": "아이템 바닥 유지 시간",
  "ItemDropRate": "아이템 드롭률",
  "MoneyDropTime": "젠 바닥 유지 시간",
  "MoneyAmountDropRate": "젠 드롭량 배율",
  "ArrowsInfiniteDurability": "화살 무한 내구도",
  "WeaponDurabilityRate": "무기 내구도 배율",
  "ArmorDurabilityRate": "방어구 내구도 배율",
  "WingDurabilityRate": "날개 내구도 배율",
  "GuardianDurabilityRate": "수호 아이템 내구도 배율",
  "PendantDurabilityRate": "목걸이 내구도 배율",
  "RingDurabilityRate": "반지 내구도 배율",
  "TradeSwitch": "거래 허용",
  "TradeItemBlockExc": "엑설런트 아이템 거래 제한",
  "ShopItemBlockSellOnMaxMoney": "최대 젠 초과 판매 제한",
  "ShopItemBlockExc": "엑설런트 아이템 상점 판매 제한",
  "MaxCharacterLevel": "캐릭터 최대 레벨",
  "ExperienceExponent": "경험치 계산 지수",
  "MaxLevelUp": "일반 레벨업 최대 증가량 설정",
  "MaxLevelUpEvent": "이벤트 레벨업 최대 증가량 설정",
  "MaxStatPoint": "최대 스탯 포인트",
  "PlusStatPoint": "추가 스탯 포인트",
  "CharacterCreateSwitch": "캐릭터 생성 허용",
  "MGCreateLevel": "마검사 생성 필요 레벨",
  "CharacterDeleteSwitch": "캐릭터 삭제 허용",
  "CharacterDeleteMaxLevel": "캐릭터 삭제 최대 레벨",
  "PartyLevelDifference": "파티 레벨 차이 제한",
  "PartyReconnectTime": "파티 재접속 허용 시간",
  "ApplePotionRate": "사과 회복률",
  "SmallLifePotionRate": "소형 생명 물약 회복률",
  "MidleLifePotionRate": "중형 생명 물약 회복률",
  "LargeLifePotionRate": "대형 생명 물약 회복률",
  "SmallManaPotionRate": "소형 마나 물약 회복률",
  "MidleManaPotionRate": "중형 마나 물약 회복률",
  "LargeManaPotionRate": "대형 마나 물약 회복률",
  "JewelOfSoulSuccessRate": "영혼의 보석 성공률",
  "JewelOfSoulAddLuckRate": "영혼의 보석 행운 추가 성공률",
  "JewelOfLifeSuccessRate": "생명의 보석 성공률",
  "FruitAddPointMin": "열매 최소 스탯 증가량",
  "FruitAddPointMax": "열매 최대 스탯 증가량",
  "FruitAddPointSuccessRate": "열매 스탯 증가 성공률",
  "BloodCastleEvent": "블러드캐슬 활성화",
  "BloodCastleMaxUser": "블러드캐슬 최대 인원",
  "BloodCastleAllowPK": "블러드캐슬 PVP 허용",
  "BonusManagerSwitch": "보너스 이벤트 활성화",
  "DevilSquareEvent": "데빌스퀘어 활성화",
  "DevilSquareMaxUser": "데빌스퀘어 최대 인원",
  "DevilSquareAllowPK": "데빌스퀘어 PVP 허용",
  "InvasionManagerSwitch": "침공 이벤트 활성화",
  "InvasionKillNotice": "침공 몬스터 처치 알림",
  "InvasionEndWhenCleared": "침공 몬스터 전멸 시 종료",
  "FlyingDragonsSwitch": "비행 드래곤 이벤트 활성화",
  "FlyingDragonsOnlyBossMapSpawn": "보스 맵 한정 출현",
  "FlyingDragonsKillBossDisappear": "보스 처치 시 드래곤 제거",
  "StoneExchangeRequiredLuckyNumber": "행운번호 교환 필요 스톤",
  "GoldenArcherBingoEvent": "황금 궁수 빙고 이벤트",
  "GoldenArcherWinnersAmount": "황금 궁수 당첨 인원",
  "GoldenArcherDeleteRegistered": "등록된 행운번호 삭제 설정",
  "CommandPostType": "전체 채팅 명령어 유형",
  "CommandAddPointAutoEnable": "자동 스탯 분배 허용",
  "CommandResetAutoEnable": "자동 리셋 허용",
  "CommandWareNumber": "창고 번호 설정",
  "GeneralDamageRatePvP": "전체 PVP 피해 배율",
  "GeneralDamageRatePvM": "전체 PVM 피해 배율",
  "ReflectDamageRatePvP": "PVP 반사 피해 배율",
  "ReflectDamageRatePvM": "PVM 반사 피해 배율",
  "PetUniriaEnableStuck": "유니리아 경직 설정",
  "PetDinorantEnableStuck": "디노란트 경직 설정",
  "SatanIncDamageConstA": "사탄 피해 증가 계산 상수 A",
  "DinorantIncDamageConstA": "디노란트 피해 증가 계산 상수 A",
  "AngelDecDamageConstA": "천사 피해 감소 계산 상수 A",
  "DinorantDecDamageConstA": "디노란트 피해 감소 계산 상수 A",
  "DinorantDecDamageConstB": "디노란트 피해 감소 계산 상수 B",
  "PlusItemLevelAddLuckRate": "강화 행운 옵션 추가 성공률",
  "Wing2CustomMixRate": "커스텀 2차 날개 생성 비율",
  "TransformationRing1": "변신 반지 1 설정",
  "TransformationRing2": "변신 반지 2 설정",
  "TransformationRing3": "변신 반지 3 설정",
  "TransformationRing4": "변신 반지 4 설정",
  "TransformationRing5": "변신 반지 5 설정",
  "TransformationRing6": "변신 반지 6 설정",
  "PartyGeneralExperience1": "일반 파티 1인 경험치 설정",
  "PartySpecialExperience1": "특수 파티 1인 경험치 설정",
  "PartyGeneralExperience2": "일반 파티 2인 경험치 설정",
  "PartySpecialExperience2": "특수 파티 2인 경험치 설정",
  "PartyGeneralExperience3": "일반 파티 3인 경험치 설정",
  "PartySpecialExperience3": "특수 파티 3인 경험치 설정",
  "PartyGeneralExperience4": "일반 파티 4인 경험치 설정",
  "PartySpecialExperience4": "특수 파티 4인 경험치 설정",
  "PartyGeneralExperience5": "일반 파티 5인 경험치 설정",
  "PartySpecialExperience5": "특수 파티 5인 경험치 설정",
  "RenaExchangeRequired1": "레나 교환 1단계 필요 수량",
  "RenaExchangeRequired2": "레나 교환 2단계 필요 수량",
  "RenaExchangeRequired3": "레나 교환 3단계 필요 수량",
  "RenaExchangeRequired4": "레나 교환 4단계 필요 수량",
  "StoneExchangeRequiredVIP1": "VIP1 교환 필요 스톤",
  "StoneExchangeVIPTime1": "VIP1 유지 시간",
  "StoneExchangeRequiredVIP2": "VIP2 교환 필요 스톤",
  "StoneExchangeVIPTime2": "VIP2 유지 시간",
  "StoneExchangeRequiredVIP3": "VIP3 교환 필요 스톤",
  "StoneExchangeVIPTime3": "VIP3 유지 시간",
  "DWLevelUpPoint": "흑마법사 레벨업 지급 포인트",
  "DWDamageRatePvP": "흑마법사 PVP 피해 배율",
  "DWDamageRatePvM": "흑마법사 PVM 피해 배율",
  "DWDamageStuckRate": "흑마법사 피해 경직 확률",
  "DWDamageMultiplierConstA": "흑마법사 피해 배율 계산 상수 A",
  "DWDamageMultiplierMaxRate": "흑마법사 최대 피해 배율",
  "DWHPRecoveryRate": "흑마법사 생명력 회복률",
  "DWMPRecoveryRate": "흑마법사 마나 회복률",
  "DWBPRecoveryRate": "흑마법사 AG 회복률",
  "DWDamageRateToDW": "흑마법사 → 흑마법사 피해 배율",
  "DWDamageRateToDK": "흑마법사 → 흑기사 피해 배율",
  "DWDamageRateToFE": "흑마법사 → 요정 피해 배율",
  "DWDamageRateToMG": "흑마법사 → 마검사 피해 배율",
  "DWPhysiDamageMinConstA": "흑마법사 물리 최소 피해 계산 상수 A",
  "DWPhysiDamageMaxConstA": "흑마법사 물리 최대 피해 계산 상수 A",
  "DWMagicDamageMinConstA": "흑마법사 마법 최소 피해 계산 상수 A",
  "DWMagicDamageMaxConstA": "흑마법사 마법 최대 피해 계산 상수 A",
  "DWAttackSuccessRateConstA": "흑마법사 공격 성공률 계산 상수 A",
  "DWAttackSuccessRateConstB": "흑마법사 공격 성공률 계산 상수 B",
  "DWAttackSuccessRateConstC": "흑마법사 공격 성공률 계산 상수 C",
  "DWAttackSuccessRateConstD": "흑마법사 공격 성공률 계산 상수 D",
  "DWPhysiSpeedConstA": "흑마법사 물리 공격 속도 계산 상수 A",
  "DWMagicSpeedConstA": "흑마법사 마법 공격 속도 계산 상수 A",
  "DWDefenseSuccessRateConstA": "흑마법사 방어 성공률 계산 상수 A",
  "DWDefenseConstA": "흑마법사 방어력 계산 상수 A",
  "ManaShieldRateDW": "마나 실드 흑마법사 적용 배율",
  "GreaterDefenseRateDW": "방어력 증가 흑마법사 적용 배율",
  "GreaterDamageRateDW": "공격력 증가 흑마법사 적용 배율",
  "GreaterLifeRateDW": "생명력 증가 흑마법사 적용 배율",
  "DKLevelUpPoint": "흑기사 레벨업 지급 포인트",
  "DKDamageRatePvP": "흑기사 PVP 피해 배율",
  "DKDamageRatePvM": "흑기사 PVM 피해 배율",
  "DKDamageStuckRate": "흑기사 피해 경직 확률",
  "DKDamageMultiplierConstA": "흑기사 피해 배율 계산 상수 A",
  "DKDamageMultiplierMaxRate": "흑기사 최대 피해 배율",
  "DKHPRecoveryRate": "흑기사 생명력 회복률",
  "DKMPRecoveryRate": "흑기사 마나 회복률",
  "DKBPRecoveryRate": "흑기사 AG 회복률",
  "DKDamageRateToDW": "흑기사 → 흑마법사 피해 배율",
  "DKDamageRateToDK": "흑기사 → 흑기사 피해 배율",
  "DKDamageRateToFE": "흑기사 → 요정 피해 배율",
  "DKDamageRateToMG": "흑기사 → 마검사 피해 배율",
  "DKPhysiDamageMinConstA": "흑기사 물리 최소 피해 계산 상수 A",
  "DKPhysiDamageMaxConstA": "흑기사 물리 최대 피해 계산 상수 A",
  "DKMagicDamageMinConstA": "흑기사 마법 최소 피해 계산 상수 A",
  "DKMagicDamageMaxConstA": "흑기사 마법 최대 피해 계산 상수 A",
  "DKAttackSuccessRateConstA": "흑기사 공격 성공률 계산 상수 A",
  "DKAttackSuccessRateConstB": "흑기사 공격 성공률 계산 상수 B",
  "DKAttackSuccessRateConstC": "흑기사 공격 성공률 계산 상수 C",
  "DKAttackSuccessRateConstD": "흑기사 공격 성공률 계산 상수 D",
  "DKPhysiSpeedConstA": "흑기사 물리 공격 속도 계산 상수 A",
  "DKMagicSpeedConstA": "흑기사 마법 공격 속도 계산 상수 A",
  "DKDefenseSuccessRateConstA": "흑기사 방어 성공률 계산 상수 A",
  "DKDefenseConstA": "흑기사 방어력 계산 상수 A",
  "ManaShieldRateDK": "마나 실드 흑기사 적용 배율",
  "GreaterDefenseRateDK": "방어력 증가 흑기사 적용 배율",
  "GreaterDamageRateDK": "공격력 증가 흑기사 적용 배율",
  "GreaterLifeRateDK": "생명력 증가 흑기사 적용 배율",
  "FELevelUpPoint": "요정 레벨업 지급 포인트",
  "FEDamageRatePvP": "요정 PVP 피해 배율",
  "FEDamageRatePvM": "요정 PVM 피해 배율",
  "FEDamageStuckRate": "요정 피해 경직 확률",
  "FEDamageMultiplierConstA": "요정 피해 배율 계산 상수 A",
  "FEDamageMultiplierMaxRate": "요정 최대 피해 배율",
  "FEHPRecoveryRate": "요정 생명력 회복률",
  "FEMPRecoveryRate": "요정 마나 회복률",
  "FEBPRecoveryRate": "요정 AG 회복률",
  "FEDamageRateToDW": "요정 → 흑마법사 피해 배율",
  "FEDamageRateToDK": "요정 → 흑기사 피해 배율",
  "FEDamageRateToFE": "요정 → 요정 피해 배율",
  "FEDamageRateToMG": "요정 → 마검사 피해 배율",
  "FEPhysiDamageMinConstA": "요정 물리 최소 피해 계산 상수 A",
  "FEPhysiDamageMaxConstA": "요정 물리 최대 피해 계산 상수 A",
  "FEMagicDamageMinConstA": "요정 마법 최소 피해 계산 상수 A",
  "FEMagicDamageMaxConstA": "요정 마법 최대 피해 계산 상수 A",
  "FEPhysiDamageMinBowConstA": "요정 활 최소 물리 피해 계산 상수 A",
  "FEPhysiDamageMinBowConstB": "요정 활 최소 물리 피해 계산 상수 B",
  "FEPhysiDamageMaxBowConstA": "요정 활 최대 물리 피해 계산 상수 A",
  "FEPhysiDamageMaxBowConstB": "요정 활 최대 물리 피해 계산 상수 B",
  "FEAttackSuccessRateConstA": "요정 공격 성공률 계산 상수 A",
  "FEAttackSuccessRateConstB": "요정 공격 성공률 계산 상수 B",
  "FEAttackSuccessRateConstC": "요정 공격 성공률 계산 상수 C",
  "FEAttackSuccessRateConstD": "요정 공격 성공률 계산 상수 D",
  "FEPhysiSpeedConstA": "요정 물리 공격 속도 계산 상수 A",
  "FEMagicSpeedConstA": "요정 마법 공격 속도 계산 상수 A",
  "FEDefenseSuccessRateConstA": "요정 방어 성공률 계산 상수 A",
  "FEDefenseConstA": "요정 방어력 계산 상수 A",
  "ManaShieldRateFE": "마나 실드 요정 적용 배율",
  "GreaterDefenseRateFE": "방어력 증가 요정 적용 배율",
  "GreaterDamageRateFE": "공격력 증가 요정 적용 배율",
  "GreaterLifeRateFE": "생명력 증가 요정 적용 배율",
  "MGLevelUpPoint": "마검사 레벨업 지급 포인트",
  "MGDamageRatePvP": "마검사 PVP 피해 배율",
  "MGDamageRatePvM": "마검사 PVM 피해 배율",
  "MGDamageStuckRate": "마검사 피해 경직 확률",
  "MGDamageMultiplierConstA": "마검사 피해 배율 계산 상수 A",
  "MGDamageMultiplierMaxRate": "마검사 최대 피해 배율",
  "MGHPRecoveryRate": "마검사 생명력 회복률",
  "MGMPRecoveryRate": "마검사 마나 회복률",
  "MGBPRecoveryRate": "마검사 AG 회복률",
  "MGDamageRateToDW": "마검사 → 흑마법사 피해 배율",
  "MGDamageRateToDK": "마검사 → 흑기사 피해 배율",
  "MGDamageRateToFE": "마검사 → 요정 피해 배율",
  "MGDamageRateToMG": "마검사 → 마검사 피해 배율",
  "MGPhysiDamageMinConstA": "마검사 물리 최소 피해 계산 상수 A",
  "MGPhysiDamageMinConstB": "마검사 물리 최소 피해 계산 상수 B",
  "MGPhysiDamageMaxConstA": "마검사 물리 최대 피해 계산 상수 A",
  "MGPhysiDamageMaxConstB": "마검사 물리 최대 피해 계산 상수 B",
  "MGMagicDamageMinConstA": "마검사 마법 최소 피해 계산 상수 A",
  "MGMagicDamageMaxConstA": "마검사 마법 최대 피해 계산 상수 A",
  "MGAttackSuccessRateConstA": "마검사 공격 성공률 계산 상수 A",
  "MGAttackSuccessRateConstB": "마검사 공격 성공률 계산 상수 B",
  "MGAttackSuccessRateConstC": "마검사 공격 성공률 계산 상수 C",
  "MGAttackSuccessRateConstD": "마검사 공격 성공률 계산 상수 D",
  "MGPhysiSpeedConstA": "마검사 물리 공격 속도 계산 상수 A",
  "MGMagicSpeedConstA": "마검사 마법 공격 속도 계산 상수 A",
  "MGDefenseSuccessRateConstA": "마검사 방어 성공률 계산 상수 A",
  "MGDefenseConstA": "마검사 방어력 계산 상수 A",
  "ManaShieldRateMG": "마나 실드 마검사 적용 배율",
  "GreaterDefenseRateMG": "방어력 증가 마검사 적용 배율",
  "GreaterDamageRateMG": "공격력 증가 마검사 적용 배율",
  "GreaterLifeRateMG": "생명력 증가 마검사 적용 배율",
  "ManaShieldTime": "마나 실드 지속 시간",
  "ManaShieldMaxRate": "마나 실드 최대 배율",
  "ManaShieldConstA": "마나 실드 계산 상수 A",
  "ManaShieldConstB": "마나 실드 계산 상수 B",
  "ManaShieldConstC": "마나 실드 계산 상수 C",
  "DefenseTime": "방어 스킬 지속 시간",
  "DefenseConstA": "방어 스킬 계산 상수 A",
  "HealConstA": "치유 계산 상수 A",
  "HealConstB": "치유 계산 상수 B",
  "GreaterDefenseTime": "방어력 증가 지속 시간",
  "GreaterDefenseConstA": "방어력 증가 계산 상수 A",
  "GreaterDefenseConstB": "방어력 증가 계산 상수 B",
  "GreaterDamageTime": "공격력 증가 지속 시간",
  "GreaterDamageConstA": "공격력 증가 계산 상수 A",
  "GreaterDamageConstB": "공격력 증가 계산 상수 B",
  "SummonMaxRate": "소환 최대 배율",
  "SummonResetRate": "소환 리셋 배율",
  "SummonConstA": "소환 계산 상수 A",
  "SummonConstB": "소환 계산 상수 B",
  "SummonConstC": "소환 계산 상수 C",
  "GreaterLifeTime": "생명력 증가 지속 시간",
  "GreaterLifeMaxRate": "생명력 증가 최대 배율",
  "GreaterLifeConstA": "생명력 증가 계산 상수 A",
  "GreaterLifeConstB": "생명력 증가 계산 상수 B",
  "GreaterLifeConstC": "생명력 증가 계산 상수 C",
  "FireSlashTime": "파이어 슬래시 지속 시간",
  "FireSlashMaxRate": "파이어 슬래시 최대 배율",
  "FireSlashConstA": "파이어 슬래시 계산 상수 A",
  "FireSlashConstB": "파이어 슬래시 계산 상수 B",
  "SummonMonster1": "소환 몬스터 1 번호",
  "SummonMonster2": "소환 몬스터 2 번호",
  "SummonMonster3": "소환 몬스터 3 번호",
  "SummonMonster4": "소환 몬스터 4 번호",
  "SummonMonster5": "소환 몬스터 5 번호",
  "SummonMonster6": "소환 몬스터 6 번호",
  "SummonMonster7": "소환 몬스터 7 번호",
  "SummonMonster8": "소환 몬스터 8 번호",
  "SummonMonster9": "소환 몬스터 9 번호",
  "SummonMonster10": "소환 몬스터 10 번호",
  "SummonMonster11": "소환 몬스터 11 번호",
  "CommandResetLevel": "리셋 필요 레벨",
  "CommandResetStartLevel": "리셋 완료 후 시작 레벨",
  "CommandResetMoney": "리셋 필요 젠",
  "CommandResetPoint": "리셋 포인트 설정",
  "CommandResetCount": "리셋 증가 횟수",
  "CommandResetCheckItem": "리셋 아이템 확인 설정",
  "CommandResetStat": "리셋 스탯 초기화 설정",
  "CommandResetQuest": "리셋 퀘스트 초기화 설정",
  "CommandResetSkill": "리셋 스킬 초기화 설정",
  "CommandResetMove": "리셋 이동 설정",
  "CommandResetLimit": "리셋 횟수 제한",
  "CommandResetLimitDay": "리셋 일일 횟수 제한",
  "CommandResetLimitWek": "리셋 주간 횟수 제한",
  "CommandResetLimitMon": "리셋 월간 횟수 제한",
  "CommandResetPointRateDW": "리셋 흑마법사 포인트 배율",
  "CommandResetPointRateDK": "리셋 흑기사 포인트 배율",
  "CommandResetPointRateFE": "리셋 요정 포인트 배율",
  "CommandResetPointRateMG": "리셋 마검사 포인트 배율",
  "CommandGrandResetLevel": "그랜드 리셋 필요 레벨",
  "CommandGrandResetStartLevel": "그랜드 리셋 완료 후 시작 레벨",
  "CommandGrandResetReset": "그랜드 리셋 필요 리셋 횟수",
  "CommandGrandResetStartReset": "그랜드 리셋 완료 후 리셋 횟수",
  "CommandGrandResetMoney": "그랜드 리셋 필요 젠",
  "CommandGrandResetPoint": "그랜드 리셋 포인트 설정",
  "CommandGrandResetCount": "그랜드 리셋 증가 횟수",
  "CommandGrandResetCheckItem": "그랜드 리셋 아이템 확인 설정",
  "CommandGrandResetStat": "그랜드 리셋 스탯 초기화 설정",
  "CommandGrandResetQuest": "그랜드 리셋 퀘스트 초기화 설정",
  "CommandGrandResetSkill": "그랜드 리셋 스킬 초기화 설정",
  "CommandGrandResetMove": "그랜드 리셋 이동 설정",
  "CommandGrandResetLimit": "그랜드 리셋 횟수 제한",
  "CommandGrandResetLimitDay": "그랜드 리셋 일일 횟수 제한",
  "CommandGrandResetLimitWek": "그랜드 리셋 주간 횟수 제한",
  "CommandGrandResetLimitMon": "그랜드 리셋 월간 횟수 제한",
  "CommandGrandResetPointRateDW": "그랜드 리셋 흑마법사 포인트 배율",
  "CommandGrandResetPointRateDK": "그랜드 리셋 흑기사 포인트 배율",
  "CommandGrandResetPointRateFE": "그랜드 리셋 요정 포인트 배율",
  "CommandGrandResetPointRateMG": "그랜드 리셋 마검사 포인트 배율",
  "ChaosItemMixRate": "카오스 무기 조합 기본 성공률",
  "ChaosItemMixCost": "카오스 무기 조합 비용",
  "ChaosItemMixAddItemRate": "카오스 무기 조합 추가 장비 확률",
  "ChaosItemMixAddJewelRate": "카오스 무기 조합 추가 보석 확률",
  "Wing1MixRate": "1차 날개 조합 기본 성공률",
  "Wing1MixCost": "1차 날개 조합 비용",
  "Wing1MixAddItemRate": "1차 날개 조합 추가 장비 확률",
  "Wing1MixAddJewelRate": "1차 날개 조합 추가 보석 확률",
  "Wing2MixRate": "2차 날개 조합 기본 성공률",
  "Wing2MixCost": "2차 날개 조합 비용",
  "Wing2MixAddItemRate": "2차 날개 조합 추가 장비 확률",
  "DinorantMixRate": "디노란트 조합 기본 성공률",
  "DinorantMixCost": "디노란트 조합 비용",
  "FruitMixRate": "열매 조합 기본 성공률",
  "FruitMixCost": "열매 조합 비용",
  "DevilSquareMixRate1": "데빌스퀘어 입장권 1단계 기본 성공률",
  "DevilSquareMixCost1": "데빌스퀘어 입장권 1단계 비용",
  "DevilSquareMixRate2": "데빌스퀘어 입장권 2단계 기본 성공률",
  "DevilSquareMixCost2": "데빌스퀘어 입장권 2단계 비용",
  "DevilSquareMixRate3": "데빌스퀘어 입장권 3단계 기본 성공률",
  "DevilSquareMixCost3": "데빌스퀘어 입장권 3단계 비용",
  "DevilSquareMixRate4": "데빌스퀘어 입장권 4단계 기본 성공률",
  "DevilSquareMixCost4": "데빌스퀘어 입장권 4단계 비용",
  "BloodCastleMixRate1": "블러드캐슬 입장권 1단계 기본 성공률",
  "BloodCastleMixCost1": "블러드캐슬 입장권 1단계 비용",
  "BloodCastleMixRate2": "블러드캐슬 입장권 2단계 기본 성공률",
  "BloodCastleMixCost2": "블러드캐슬 입장권 2단계 비용",
  "BloodCastleMixRate3": "블러드캐슬 입장권 3단계 기본 성공률",
  "BloodCastleMixCost3": "블러드캐슬 입장권 3단계 비용",
  "BloodCastleMixRate4": "블러드캐슬 입장권 4단계 기본 성공률",
  "BloodCastleMixCost4": "블러드캐슬 입장권 4단계 비용",
  "BloodCastleMixRate5": "블러드캐슬 입장권 5단계 기본 성공률",
  "BloodCastleMixCost5": "블러드캐슬 입장권 5단계 비용",
  "BloodCastleMixRate6": "블러드캐슬 입장권 6단계 기본 성공률",
  "BloodCastleMixCost6": "블러드캐슬 입장권 6단계 비용",
  "PlusItemLevelMixRate1": "+10 강화 기본 성공률",
  "PlusItemLevelMixCost1": "+10 강화 비용",
  "PlusItemLevelMixRate2": "+11 강화 기본 성공률",
  "PlusItemLevelMixCost2": "+11 강화 비용"
};
  function keyLabel(key) { return KEY_LABEL[key.replace(/_AL[0-3]$/, "")] || key; }
  const SECTION_LABEL = {
  "GameServerInfo": "일반 설정",
  "Hack Settings": "비정상 플레이 방지",
  "Common Settings": "일반 설정",
  "Monster Settings": "몬스터 설정",
  "PK Settings": "PK 설정",
  "Guild Settings": "길드 설정",
  "Guild War/Soccer Settings": "길드전 / 배틀사커",
  "Experience Settings": "경험치 설정",
  "Item Drop Settings": "아이템 드롭",
  "Money Drop Settings": "젠 드롭",
  "Shop Settings": "상점 설정",
  "Event Settings": "이벤트 설정",
  "Character Settings": "캐릭터 설정",
  "Inventory Settings": "인벤토리 설정",
  "Connection Settings": "접속 설정",
  "Chaos Item Mix Settings": "카오스 무기 조합",
  "Devil Square Mix Settings": "데빌스퀘어 입장권",
  "+10/+11 Plus Item Mix Settings": "+10/+11 장비 강화",
  "Dinorant Mix Settings": "디노란트 조합",
  "Fruit Mix Settings": "열매 조합",
  "Wing1 Mix Settings": "1차 날개 조합",
  "Blood Castle Mix Settings": "블러드캐슬 입장권",
  "Wing2 Mix Settings": "2차 날개 조합",
  "Party Settings": "파티 설정",
  "Greater Life Skill Settings": "생명력 증가 스킬 설정",
  "Defense Skill Settings": "방어 스킬 설정",
  "Golden Archer Settings": "황금 궁수 설정",
  "Jewel Settings": "보석 설정",
  "Mana Shield Skill Settings": "마나 실드 스킬 설정",
  "Heal Skill Settings": "치유 스킬 설정",
  "Transformation Ring Settings": "변신 반지 설정",
  "Reset Command Settings": "리셋 명령어 설정",
  "Bonus Manager Settings": "보너스 관리 설정",
  "Potion Settings": "물약 설정",
  "Invasion Manager Settings": "침공 관리 설정",
  "Fire Slash Skill Settings": "파이어 슬래시 스킬 설정",
  "Fruit Settings": "열매 설정",
  "Add Point Command Settings": "스탯 분배 명령어 설정",
  "Character Attack Success Rate Settings": "캐릭터 공격 성공률 설정",
  "Character BP Recovery Settings": "캐릭터 AG 회복 설정",
  "Character Class Damage Rate Settings": "직업별 피해 배율 설정",
  "Character Class x Class Damage Rate Settings": "직업 간 피해 배율 설정",
  "Character Damage Multiplier Settings": "캐릭터 피해 배율 계산 설정",
  "Character Damage Rate Settings": "캐릭터 피해 배율 설정",
  "Character Damage Settings": "캐릭터 피해 설정",
  "Character Defense Settings": "캐릭터 방어력 설정",
  "Character Defense Success Rate Settings": "캐릭터 방어 성공률 설정",
  "Character Guardian Dec Damage Settings": "수호 아이템 피해 감소 설정",
  "Character Guardian Inc Damage Settings": "수호 아이템 피해 증가 설정",
  "Character HP Recovery Settings": "캐릭터 생명력 회복 설정",
  "Character MP Recovery Settings": "캐릭터 마나 회복 설정",
  "Character Speed Settings": "캐릭터 공격 속도 설정",
  "Character Stuck Settings": "캐릭터 경직 설정",
  "Create Character Settings": "캐릭터 생성 설정",
  "Delete Character Settings": "캐릭터 삭제 설정",
  "Golden Archer Bingo Settings": "황금 궁수 빙고 설정",
  "Item Durability Settings": "아이템 내구도 설정",
  "Level Up Settings": "레벨업 설정",
  "Post Command Settings": "전체 채팅 명령어 설정",
  "Shop Item Block Settings": "상점 아이템 판매 제한",
  "Summon Monster Skill Settings": "몬스터 소환 스킬 설정",
  "Trade Item Block Settings": "아이템 거래 제한",
  "Ware Command Settings": "창고 명령어 설정"
};
  function translateSectionName(name) { return SECTION_LABEL[name] || name; }

  function getSectionTitle(text) {
    const trimmed = text.replace(/^;+/, '').trim();
    if (!trimmed) return null;
    const compact = trimmed.replace(/\s+/g, '');
    if (/^=+$/.test(compact) || /^-+$/.test(compact)) return null;
    if (/[=]/.test(trimmed) || /->/.test(trimmed)) return null;
    const lower = trimmed.toLowerCase();
    if (lower.includes('settings') || lower.includes('manager') || lower.includes('config')) {
      return trimmed;
    }
    return null;
  }

  const COMMENT_LABEL = {
  "Check Physic and Magic Speed (0 = No / 1 = Yes)": "물리·마법 공격 속도를 검사합니다 (0=끄기, 1=켜기).",
  "The tolerance for the SpeedHack when CheckSpeedHack=1": "속도 검사 활성화 시 허용 오차.",
  "Check Latency (0 = No / 1 = Yes)": "지연시간을 검사합니다 (0=끄기, 1=켜기).",
  "The tolerance for the Latency when CheckLatencyHack=1": "지연시간 검사 허용 오차.",
  "Check Potions consumption (0 = No / 1 = Yes)": "물약 사용을 검사합니다 (0=끄기, 1=켜기).",
  "The tolerance for consuming potions when CheckAutoPotionHack=1": "물약 사용 검사 허용 오차.",
  "0 ~ 100": "허용 범위: 0~100.",
  "0 ~ MAXMONEY": "허용 범위: 0~최대 젠.",
  "-1 = Rate * 10000": "-1이면 성공률 × 10,000 젠으로 계산합니다.",
  "-1 = (Total SellPrice of every item inside ChaosBox) / 20000": "-1이면 기본 재료 가격을 기준으로 계산합니다 (가격 / 20,000).",
  "-1 = (Total SellPrice of every additional item inside ChaosBox) / 20000": "-1이면 추가 장비 가격 합계 / 20,000으로 계산합니다.",
  "-1 = (Total SellPrice of every jewel inside ChaosBox) / 20000": "-1이면 추가 보석 가격 합계 / 20,000으로 계산합니다.",
  "-1 = (Total SellPrice of every additional item inside ChaosBox) / 40000": "-1이면 추가 장비 가격 합계 / 40,000으로 계산합니다.",
  "-1 = (Wing SellPrice) / 4000000": "-1이면 날개 가격 / 4,000,000으로 계산합니다.",
  "Additional Mix Rate when Item is added": "장비를 추가했을 때 증가하는 조합 성공률.",
  "Additional Mix Rate when Jewel is added": "보석을 추가했을 때 증가하는 조합 성공률.",
  "Additional Mix Rate when item has Luck": "장비에 행운 옵션이 있을 때 추가되는 성공률.",
  "0 = Never generate Custom Wings (Always generate S2 Only)": "0: 커스텀 날개 생성 안 함 (기본 S2 날개만 생성).",
  "100 = Never generate S2 Wings (Always generate Custom Wings Only)": "100: 기본 S2 날개 생성 안 함 (커스텀 날개만 생성).",
  "Rate": "성공률 또는 배율",
  "Cost": "비용",
  "AddItemRate": "추가 장비 적용률",
  "AddJewelRate": "추가 보석 적용률",
  "Maximum Jewel of Life additional option": "생명의 보석으로 강화하는 최대 추가 옵션.",
  "Maximum IPs per computer": "IP당 최대 접속 수 설정.",
  "Disconnect the account when trying to connect to the same account (0 = No / 1 = Yes)": "동일 계정 재접속 시 기존 접속 종료 (0=아니요, 1=예).",
  "Check the personal code (0 = No / 1 = Yes)": "개인 코드 확인 (0=끄기, 1=켜기).",
  "Rate of life of all Monsters": "전체 몬스터 체력 배율.",
  "Send the monster's HP for the client's Health Bar (0 = No / 1 = Yes)": "클라이언트 체력바에 몬스터 HP 정보 전송 (0=끄기, 1=켜기).",
  "Disable player vs player? (0 = No / 1 = Yes)": "PVP 비활성화 (0=아니요, 1=예).",
  "Enable PKs to Move and Talk to NPCs (0 = No / 1 = Yes)": "PK 상태에서 이동 및 NPC 대화 허용 (0=끄기, 1=켜기).",
  "Time to decrease the Hero status (In Seconds)": "영웅 상태 감소 시간(초).",
  "Time to decrease the PK status (In Seconds)": "PK 상태 감소 시간(초).",
  "Enable Guild Creation (0 = No / 1 = Yes)": "길드 생성 허용 (0=끄기, 1=켜기).",
  "Enable Guild Delete (0 = No / 1 = Yes)": "길드 해체 허용 (0=끄기, 1=켜기).",
  "Min Level required to create guild": "길드 생성 최소 레벨.",
  "Min Reset required to create guild": "길드 생성 최소 리셋 횟수.",
  "Maximum users to insert in the guild (MAX: 40)": "길드 최대 인원 (최대 40명).",
  "Score needed to win the guild war": "길드전 승리 필요 점수.",
  "Score needed to win the battle soccer": "배틀사커 승리 필요 점수.",
  "Points gained when enemy guild score is 0": "상대 길드 점수가 0일 때 지급하는 점수.",
  "Points gained when enemy guild score is less than half": "상대 길드 점수가 절반 미만일 때 지급하는 점수.",
  "Points gained in normal win": "일반 승리 시 지급하는 점수.",
  "Experience rate gained in the server when killing monsters": "몬스터 사냥 경험치 배율.",
  "Experience rate gained in events reward (Devil Square, Blood Castle)": "데빌스퀘어·블러드캐슬 보상 경험치 배율.",
  "Time of the item on the ground (In Seconds)": "바닥 아이템 유지 시간(초).",
  "Rate of the drop of the items": "아이템 드롭률.",
  "Time of the money on the ground (In Seconds)": "바닥 젠 유지 시간(초).",
  "Rate of the amount of droped zen": "드롭되는 젠 수량 배율.",
  "Enable infinity arrows (0 = No / 1 = Yes)": "화살 무한 내구도 (0=끄기, 1=켜기).",
  "Rate of durability decrease for Weapons and Shields": "무기 및 방패 내구도 감소율.",
  "Rate of durability decrease for Sets": "방어구 내구도 감소율.",
  "Rate of durability decrease for Wings": "날개 내구도 감소율.",
  "Rate of durability decrease for Angel, Satan, Uniria and Dinorant": "천사·사탄·유니리아·디노란트 내구도 감소율.",
  "Rate of durability decrease for Pendants": "목걸이 내구도 감소율.",
  "Rate of durability decrease for Rings": "반지 내구도 감소율.",
  "Enable Trade (0 = No / 1 = Yes)": "거래 허용 (0=끄기, 1=켜기).",
  "Enable block trading Excellent Items (0 = No / 1 = Yes)": "엑설런트 아이템 거래 제한 (0=끄기, 1=켜기).",
  "Enable block selling items at maximum Zen (0 = No / 1 = Yes)": "최대 젠 초과 판매 제한 (0=끄기, 1=켜기).",
  "Enable block selling Excellent Items (0 = No / 1 = Yes)": "엑설런트 아이템 상점 판매 제한 (0=끄기, 1=켜기).",
  "Maximum Character Level (MAX: 1000)": "캐릭터 최대 레벨 (최대 1000).",
  "Experience table curve exponent (range: 1.0 - 3.0, decimals allowed)": "경험치 곡선 지수 (1.0~3.0, 소수 허용).",
  "Maximum simultaneous levels increase per experience gained": "경험치 1회 획득 시 최대 레벨 증가량.",
  "Maximum simultaneous levels increase per experience gained in events reward (Devil Square, Blood Castle)": "이벤트 보상 1회당 최대 레벨 증가량.",
  "Maximum Character Stats": "캐릭터 최대 스탯.",
  "Points gained per level per class": "직업별 레벨업 지급 포인트.",
  "Additional points gained per reset if character is 2nd class (SM, BK, ME, MG)": "전직 캐릭터(SM/BK/ME/MG)의 리셋당 추가 포인트.",
  "Enable Character Creation (0 = No / 1 = Yes)": "캐릭터 생성 허용 (0=끄기, 1=켜기).",
  "Minimum Level required to create MG": "마검사 생성 필요 최소 레벨.",
  "Enable Character Delete (0 = No / 1 = Yes)": "캐릭터 삭제 허용 (0=끄기, 1=켜기).",
  "Maximum Level to delete the character": "캐릭터 삭제 가능 최대 레벨.",
  "Maximum Level difference to make a party": "파티 구성 시 최대 레벨 차이.",
  "Time to leave the party after disconnect (In Seconds)": "접속 종료 후 파티 탈퇴까지의 시간(초).",
  "Experience rate gained in the server when in party with the same class": "같은 직업 파티 경험치 배율.",
  "Experience rate gained in the server when in party with different class": "다른 직업 파티 경험치 배율.",
  "Jewel of Soul (+7/+8/+9) upgrade success rate": "영혼의 보석 +7/+8/+9 강화 성공률.",
  "Additional Jewel of Soul rate when item has Luck": "행운 옵션이 있을 때 영혼의 보석 추가 성공률.",
  "Jewel of Life upgrade success rate": "생명의 보석 강화 성공률.",
  "Minimum fruit additional points": "열매 최소 증가 포인트.",
  "Maximum fruit additional points": "열매 최대 증가 포인트.",
  "Fruit upgrade success rate": "열매 적용 성공률.",
  "Enable Blood Castle Event (0 = No / 1 = Yes)": "블러드캐슬 활성화 (0=끄기, 1=켜기).",
  "Blood Castle Maximum Users per Castle": "블러드캐슬 구역별 최대 인원.",
  "Blood Castle enable PVP? (0 = No / 1 = Yes)": "블러드캐슬 PVP 허용 (0=끄기, 1=켜기).",
  "Enable Devil Square Event (0 = No / 1 = Yes)": "데빌스퀘어 활성화 (0=끄기, 1=켜기).",
  "Devil Square Maximum Users per Square": "데빌스퀘어 구역별 최대 인원.",
  "Devil Square enable PVP? (0 = No / 1 = Yes)": "데빌스퀘어 PVP 허용 (0=끄기, 1=켜기).",
  "Enable Bonus Manager Event (0 = No / 1 = Yes)": "보너스 이벤트 활성화 (0=끄기, 1=켜기).",
  "Enable Invasions (0 = No / 1 = Yes)": "침공 이벤트 활성화 (0=끄기, 1=켜기).",
  "Enable Invasion Flying Dragons Effect (0 = No / 1 = Yes)": "침공 비행 드래곤 효과 활성화 (0=끄기, 1=켜기).",
  "Dragons will only spawn in the map of the boss (0 = No / 1 = Yes)": "보스가 있는 맵에만 드래곤 생성 (0=끄기, 1=켜기).",
  "Dragons will disappear when the boss dies (0 = No / 1 = Yes)": "보스 처치 시 드래곤 제거 (0=끄기, 1=켜기).",
  "Required Renas to exchange for ItemBag": "보상 교환에 필요한 레나 수량.",
  "Use 0 to disable the button": "0이면 교환 버튼 비활성화.",
  "Required Stones to exchange for VIP": "VIP 교환에 필요한 스톤 수량.",
  "VipTime is in hours": "VIP 기간 단위는 시간.",
  "Required Stones to exchange for Lucky Number": "행운번호 교환에 필요한 스톤 수량.",
  "Enable Golden Archer Bingo Event (0 = No / 1 = Yes)": "황금 궁수 빙고 이벤트 활성화 (0=끄기, 1=켜기).",
  "Define the amount of winners": "당첨자 수.",
  "Delete all registered at the end of the event": "이벤트 종료 시 모든 등록 내역 삭제.",
  "CustomMixRate: Rate of generating a random Custom Wing": "커스텀 날개 무작위 생성 비율.",
  "Time -> In Seconds": "시간 단위: 초.",
  "Devil Square Entrance 1 Mix Rate": "데빌스퀘어 1단계 입장권 기본 조합 성공률.",
  "Devil Square Entrance 1 Mix Cost": "데빌스퀘어 1단계 입장권 조합 비용.",
  "Blood Castle Entrance 1 Mix Rate": "블러드캐슬 1단계 입장권 기본 조합 성공률.",
  "Blood Castle Entrance 1 Mix Cost": "블러드캐슬 1단계 입장권 조합 비용.",
  "Transformation ring 1 monster class (Monster index from Monster.txt)": "변신 반지 1 몬스터 번호(Monster.txt의 번호).",
  "Devil Square Entrance 2 Mix Rate": "데빌스퀘어 2단계 입장권 기본 조합 성공률.",
  "Devil Square Entrance 2 Mix Cost": "데빌스퀘어 2단계 입장권 조합 비용.",
  "Blood Castle Entrance 2 Mix Rate": "블러드캐슬 2단계 입장권 기본 조합 성공률.",
  "Blood Castle Entrance 2 Mix Cost": "블러드캐슬 2단계 입장권 조합 비용.",
  "Transformation ring 2 monster class (Monster index from Monster.txt)": "변신 반지 2 몬스터 번호(Monster.txt의 번호).",
  "Devil Square Entrance 3 Mix Rate": "데빌스퀘어 3단계 입장권 기본 조합 성공률.",
  "Devil Square Entrance 3 Mix Cost": "데빌스퀘어 3단계 입장권 조합 비용.",
  "Blood Castle Entrance 3 Mix Rate": "블러드캐슬 3단계 입장권 기본 조합 성공률.",
  "Blood Castle Entrance 3 Mix Cost": "블러드캐슬 3단계 입장권 조합 비용.",
  "Transformation ring 3 monster class (Monster index from Monster.txt)": "변신 반지 3 몬스터 번호(Monster.txt의 번호).",
  "Devil Square Entrance 4 Mix Rate": "데빌스퀘어 4단계 입장권 기본 조합 성공률.",
  "Devil Square Entrance 4 Mix Cost": "데빌스퀘어 4단계 입장권 조합 비용.",
  "Blood Castle Entrance 4 Mix Rate": "블러드캐슬 4단계 입장권 기본 조합 성공률.",
  "Blood Castle Entrance 4 Mix Cost": "블러드캐슬 4단계 입장권 조합 비용.",
  "Transformation ring 4 monster class (Monster index from Monster.txt)": "변신 반지 4 몬스터 번호(Monster.txt의 번호).",
  "Devil Square Entrance 5 Mix Rate": "데빌스퀘어 5단계 입장권 기본 조합 성공률.",
  "Devil Square Entrance 5 Mix Cost": "데빌스퀘어 5단계 입장권 조합 비용.",
  "Blood Castle Entrance 5 Mix Rate": "블러드캐슬 5단계 입장권 기본 조합 성공률.",
  "Blood Castle Entrance 5 Mix Cost": "블러드캐슬 5단계 입장권 조합 비용.",
  "Transformation ring 5 monster class (Monster index from Monster.txt)": "변신 반지 5 몬스터 번호(Monster.txt의 번호).",
  "Devil Square Entrance 6 Mix Rate": "데빌스퀘어 6단계 입장권 기본 조합 성공률.",
  "Devil Square Entrance 6 Mix Cost": "데빌스퀘어 6단계 입장권 조합 비용.",
  "Blood Castle Entrance 6 Mix Rate": "블러드캐슬 6단계 입장권 기본 조합 성공률.",
  "Blood Castle Entrance 6 Mix Cost": "블러드캐슬 6단계 입장권 조합 비용.",
  "Transformation ring 6 monster class (Monster index from Monster.txt)": "변신 반지 6 몬스터 번호(Monster.txt의 번호).",
  "Chaos Item Mix Rate": "카오스 무기 기본 성공률.",
  "Chaos Item Mix Cost": "카오스 무기 비용.",
  "Dinorant Mix Rate": "디노란트 기본 성공률.",
  "Dinorant Mix Cost": "디노란트 비용.",
  "Fruit Mix Rate": "열매 기본 성공률.",
  "Fruit Mix Cost": "열매 비용.",
  "Wing 1 Mix Rate": "1차 날개 기본 성공률.",
  "Wing 1 Mix Cost": "1차 날개 비용.",
  "Wing 2 Mix Rate": "2차 날개 기본 성공률.",
  "Wing 2 Mix Cost": "2차 날개 비용.",
  "+10 Level Upgrade Mix Rate": "+10 강화 기본 성공률.",
  "+10 Level Upgrade Mix Cost": "+10 강화 비용.",
  "+11 Level Upgrade Mix Rate": "+11 강화 기본 성공률.",
  "+11 Level Upgrade Mix Cost": "+11 강화 비용.",
  "Required level to use \"/reset\"": "리셋 필요 레벨.",
  "Character level after utilizing \"/reset\"": "리셋 완료 후 시작 레벨.",
  "Required money to use \"/reset\"": "리셋 필요 젠.",
  "Amount of points gain after utilizing \"/reset\"": "리셋 지급 포인트.",
  "Percentage of points gain after utilizing \"/reset\"": "리셋 지급 포인트 비율.",
  "Amount of resets gain after utilizing \"/reset\"": "리셋 증가 리셋 횟수.",
  "Amount of grandresets gain after utilizing \"/reset\"": "리셋 증가 그랜드 리셋 횟수.",
  "Required level to use \"/grandreset\"": "그랜드 리셋 필요 레벨.",
  "Character level after utilizing \"/grandreset\"": "그랜드 리셋 완료 후 시작 레벨.",
  "Required money to use \"/grandreset\"": "그랜드 리셋 필요 젠.",
  "Amount of points gain after utilizing \"/grandreset\"": "그랜드 리셋 지급 포인트.",
  "Percentage of points gain after utilizing \"/grandreset\"": "그랜드 리셋 지급 포인트 비율.",
  "Amount of resets gain after utilizing \"/grandreset\"": "그랜드 리셋 증가 리셋 횟수.",
  "Amount of grandresets gain after utilizing \"/grandreset\"": "그랜드 리셋 증가 그랜드 리셋 횟수.",
  "Enable Add Points Auto (0 = No / 1 = Yes)": "자동 스탯 분배 활성화 (0=끄기, 1=켜기).",
  "Enable Reset Auto (0 = No / 1 = Yes)": "자동 리셋 활성화 (0=끄기, 1=켜기).",
  "Check equipped items (0 = No / 1 = Yes)": "착용 아이템 확인 (0=끄기, 1=켜기).",
  "Clear character stats (0 = No / 1 = Yes)": "캐릭터 스탯 초기화 (0=끄기, 1=켜기).",
  "Clear character quests (0 = No / 1 = Yes)": "캐릭터 퀘스트 초기화 (0=끄기, 1=켜기).",
  "Clear character skills (0 = No / 1 = Yes)": "캐릭터 스킬 초기화 (0=끄기, 1=켜기).",
  "Move character (0 = No / 1 = Safe Zone / 2 = Select Character)": "캐릭터 이동 (0=이동 안 함, 1=안전 지역, 2=캐릭터 선택 화면).",
  "Maximum resets": "최대 리셋 횟수.",
  "Maximum resets per day": "일일 최대 리셋 횟수.",
  "Maximum resets per week": "주간 최대 리셋 횟수.",
  "Maximum resets per month": "월간 최대 리셋 횟수.",
  "Number of available wares to change": "전환 가능한 창고 수."
};
  function translateComment(text) {
    const cleaned = text.trim().replace(/^=+\s*/, "").trim();
    if (!cleaned || /^=+$/.test(cleaned.replace(/\s+/g, ""))) return "";
    return COMMENT_LABEL[cleaned] || "원본 설명: " + cleaned;
  }

  function isBooleanEntry(entry) {
    const val = String(entry.value || '').trim();
    if (val !== '0' && val !== '1') return false;
    if (/^(Check|Enable|Disable|Use|Allow|Switch|Personal|NonPK)/i.test(entry.key)) return true;
    if (/Switch$|Enable$|Disable$/i.test(entry.key)) return true;
    return false;
  }

  function isNumberEntry(entry) {
    return /^-?\d+(\.\d+)?$/.test(String(entry.value || '').trim());
  }

  function getUnit(key) {
    const k=key.replace(/_AL[0-3]$/, '');
    if (k==='AutoZenPickupInterval') return 'ms';
    if (k==='AutoZenPickupRange') return '칸';
    if (/^StoneExchangeVIPTime[123]$/.test(k)) return '시간';
    if (/MixCost\d*$|^Command(?:Grand)?ResetMoney$/.test(k)) return '젠';
    if (/Mix(?:AddItem|AddJewel)?Rate\d*$|^PlusItemLevelAddLuckRate$|^JewelOf(?:Soul|Life)(?:Success|AddLuck)Rate$/.test(k)) return '%';
    if (/^(ItemDropTime|MoneyDropTime|PKDownTime[12])$/.test(k)) return '초';
    return '';
  }

  function getVipTag(key) {
    if (/_AL0$/.test(key)) return '일반';
    if (/_AL1$/.test(key)) return 'VIP 1';
    if (/_AL2$/.test(key)) return 'VIP 2';
    if (/_AL3$/.test(key)) return 'VIP 3';
    return null;
  }

  function parseCommon(content) {
    const entries = [];
    const sections = [];
    const lines = String(content || '').split(/\r?\n/);
    const lineEnding = content.includes('\r\n') ? '\r\n' : '\n';
    let pendingComments = [];
    let currentSection = 'GameServerInfo';

    for (let i = 0; i < lines.length; i += 1) {
      const rawLine = lines[i];
      const trimmed = rawLine.trim();
      if (!trimmed) {
        pendingComments = [];
        continue;
      }
      if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
        currentSection = trimmed.replace(/[\[\]]/g, '').trim() || 'GameServerInfo';
        if (!sections.includes(currentSection)) sections.push(currentSection);
        pendingComments = [];
        continue;
      }
      if (trimmed.startsWith(';')) {
        const text = trimmed.replace(/^;+\s?/, '').trim();
        const sectionTitle = getSectionTitle(text);
        if (sectionTitle) {
          currentSection = sectionTitle;
          if (!sections.includes(currentSection)) sections.push(currentSection);
          pendingComments = [];
        } else if (text) {
          const translated = translateComment(text);
          if (translated) pendingComments.push(translated);
        }
        continue;
      }

      const match = trimmed.match(/^([A-Za-z0-9_]+)\s*=\s*(.+)$/);
      if (!match) {
        pendingComments = [];
        continue;
      }
      const key = match[1];
      const rawValue = match[2].trim();
      let value = rawValue;
      let inlineComment = '';
      const semiIndex = rawValue.indexOf(';');
      const slashIndex = rawValue.indexOf('//');
      let commentIndex = -1;
      let commentToken = '';
      if (semiIndex >= 0) {
        commentIndex = semiIndex;
        commentToken = ';';
      }
      if (slashIndex >= 0 && (commentIndex === -1 || slashIndex < commentIndex)) {
        commentIndex = slashIndex;
        commentToken = '//';
      }
      if (commentIndex >= 0) {
        inlineComment = rawValue.slice(commentIndex + commentToken.length).trim();
        value = rawValue.slice(0, commentIndex).trim();
      }
      const helpParts = [];
      if (pendingComments.length) helpParts.push(pendingComments.join(' '));
      if (inlineComment) {
        const translatedInline = translateComment(inlineComment);
        if (translatedInline) helpParts.push(translatedInline);
      }
      let help = helpParts.join(' ');
      if (KEY_HELP[key.replace(/_AL[0-3]$/, '')]) help = KEY_HELP[key.replace(/_AL[0-3]$/, '')];
      if (!help && isBooleanEntry({ key, value })) {
        help = '0 = 끄기 / 1 = 켜기';
      }
      entries.push({
        key,
        value,
        originalValue: value,
        inlineComment,
        lineIndex: i,
        section: currentSection,
        help,
        vipTag: getVipTag(key)
      });
      if (!sections.includes(currentSection)) sections.push(currentSection);
      pendingComments = [];
    }

    state.lineEnding = lineEnding;
    state.entries = entries;
    state.sections = sections;
  }

  function buildLayout() {
    root.innerHTML = window.MuText.html`
      <div class="editor-message alert hidden"></div>
      <div class="spawn-toolbar">
        <div class="spawn-toolbar-group">
          <label>검색</label>
          <input type="text" id="cfg-search" placeholder="설정 검색..." />
          <span class="cfg-dirty" id="cfg-dirty">변경사항 없음</span>
        </div>
        <div class="spawn-toolbar-group">
          <button type="button" id="reset-cfg" class="btn-danger">원래 값 복원</button>
          <button type="button" id="save-cfg">저장</button>
        </div>
      </div>
      <div class="cfg-layout">
        <aside class="cfg-sidebar">
          <div class="cfg-sidebar-title">설정 구역</div>
          <input type="text" id="cfg-nav-search" placeholder="설정 구역 검색..." />
          <ul id="cfg-nav"></ul>
        </aside>
        <div class="cfg-sections" id="cfg-sections"></div>
      </div>
    `;
  }

  function renderSection(sectionName, entries, sectionId) {
    const section = document.createElement('div');
    section.className = 'cfg-section-card';
    section.id = sectionId;
    const header = document.createElement('div');
    header.className = 'cfg-section-title';
    const title = document.createElement('span');
    title.textContent = translateSectionName(sectionName);
    const actions = document.createElement('div');
    actions.className = 'cfg-section-actions';
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'cfg-reset';
    resetBtn.textContent = window.MuText.t('구역 복원');
    resetBtn.addEventListener('click', () => {
      state.entries
        .filter((entry) => entry.section === sectionName)
        .forEach((entry) => {
          entry.value = entry.originalValue;
        });
      renderList(root.querySelector('#cfg-search').value || '');
      updateDirtyBadge();
      setMessage('구역의 원래 값을 복원했습니다.', 'success');
    });
    actions.appendChild(resetBtn);
    header.appendChild(title);
    header.appendChild(actions);
    section.appendChild(header);

    entries.forEach((entry) => {
      const item = document.createElement('div');
      item.className = 'cfg-item-row';
      if (entry.value !== entry.originalValue) {
        item.classList.add('dirty');
      }

      const meta = document.createElement('div');
      meta.className = 'cfg-meta';
      const key = document.createElement('div');
      key.className = 'cfg-key';
      key.textContent = keyLabel(entry.key);
      meta.appendChild(key);
      if (keyLabel(entry.key) !== entry.key) {
        const original = document.createElement('div');
        original.className = 'cfg-help';
        original.textContent = entry.key;
        meta.appendChild(original);
      }

      if (entry.help) {
        const help = document.createElement('div');
        help.className = 'cfg-help';
        help.textContent = window.MuText.t(entry.help);
        meta.appendChild(help);
      }

      if (entry.vipTag) {
        const tag = document.createElement('span');
        tag.className = 'cfg-tag';
        tag.textContent = entry.vipTag;
        meta.appendChild(tag);
      }

      item.appendChild(meta);

      const inputWrap = document.createElement('div');
      inputWrap.className = 'cfg-input';
      let input;
      if (isBooleanEntry(entry)) {
        const toggle = document.createElement('label');
        toggle.className = 'cfg-switch';
        input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = String(entry.value) === '1';
        input.dataset.key = entry.key;
        const slider = document.createElement('span');
        slider.className = 'cfg-slider';
        toggle.appendChild(input);
        toggle.appendChild(slider);
        inputWrap.appendChild(toggle);
      } else {
        input = document.createElement('input');
        input.type = isNumberEntry(entry) ? 'number' : 'text';
        input.value = entry.value;
        input.dataset.key = entry.key;
        inputWrap.appendChild(input);
        const unit = getUnit(entry.key);
        if (unit) {
          const unitEl = document.createElement('span');
          unitEl.className = 'cfg-unit';
          unitEl.textContent = unit;
          inputWrap.appendChild(unitEl);
        }
      }
      input.addEventListener('input', () => {
        entry.value = isBooleanEntry(entry) ? (input.checked ? '1' : '0') : input.value;
        item.classList.toggle('dirty', entry.value !== entry.originalValue);
        updateDirtyBadge();
      });
      const reset = document.createElement('button');
      reset.type = 'button';
      reset.className = 'cfg-reset';
      reset.textContent = window.MuText.t('복원');
      reset.addEventListener('click', () => {
        entry.value = entry.originalValue;
        if (isBooleanEntry(entry)) {
          input.checked = String(entry.value) === '1';
        } else {
          input.value = entry.value;
        }
        item.classList.remove('dirty');
        updateDirtyBadge();
      });
      inputWrap.appendChild(reset);
      item.appendChild(inputWrap);
      section.appendChild(item);
    });

    return section;
  }

  function renderList(filterText) {
    const container = root.querySelector('#cfg-sections');
    if (!container) return;
    container.innerHTML = '';
    const filter = (filterText || '').toLowerCase();
    const bySection = new Map();

    state.entries.forEach((entry) => {
      const matchesFilter =
        !filter ||
        entry.key.toLowerCase().includes(filter) ||
        keyLabel(entry.key).toLowerCase().includes(filter) ||
        translateSectionName(entry.section).toLowerCase().includes(filter) ||
        entry.value.toLowerCase().includes(filter) ||
        (entry.help || '').toLowerCase().includes(filter) ||
        (entry.section || '').toLowerCase().includes(filter);
      if (!matchesFilter) return;
      if (!bySection.has(entry.section)) bySection.set(entry.section, []);
      bySection.get(entry.section).push(entry);
    });

    const frag = document.createDocumentFragment();
    const sectionNames = filter ? Array.from(bySection.keys()) : state.sections.slice();
    state.visibleSections = sectionNames.slice();
    sectionNames.forEach((sectionName, index) => {
      const entries = bySection.get(sectionName) || [];
      if (!entries.length) return;
      const sectionId = `cfg-section-${sectionName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${index}`;
      frag.appendChild(renderSection(sectionName, entries, sectionId));
    });
    container.appendChild(frag);
    renderSidebar(sectionNames);
  }

  function renderSidebar(sectionNames) {
    const nav = root.querySelector('#cfg-nav');
    if (!nav) return;
    nav.innerHTML = '';
    const frag = document.createDocumentFragment();
    const filterValue = String(root.querySelector('#cfg-nav-search')?.value || '').toLowerCase();
    sectionNames.forEach((name, index) => {
      if (filterValue && !translateSectionName(name).toLowerCase().includes(filterValue)) {
        return;
      }
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = translateSectionName(name);
      button.addEventListener('click', () => {
        const el = document.getElementById(`cfg-section-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${index}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      li.appendChild(button);
      frag.appendChild(li);
    });
    nav.appendChild(frag);
  }

  function updateDirtyBadge() {
    const badge = root.querySelector('#cfg-dirty');
    if (!badge) return;
    const dirtyCount = state.entries.filter((entry) => entry.value !== entry.originalValue).length;
    badge.textContent = dirtyCount ? window.MuText.t('변경 {count}개', {count:dirtyCount}) : window.MuText.t('변경사항 없음');
  }

  function buildContent() {
    const lines = state.raw.split(/\r?\n/);
    state.entries.forEach((entry) => {
      const suffix = entry.inlineComment ? ` ; ${entry.inlineComment}` : '';
      lines[entry.lineIndex] = `${entry.key}=${String(entry.value).trim()}${suffix}`;
    });
    return lines.join(state.lineEnding);
  }

  function bindEvents() {
    root.querySelector('#cfg-search').addEventListener('input', (event) => {
      renderList(event.target.value || '');
    });

    root.querySelector('#cfg-nav-search').addEventListener('input', () => {
      renderSidebar(state.visibleSections.length ? state.visibleSections : state.sections.slice());
    });

    root.querySelector('#reset-cfg').addEventListener('click', () => {
      if (!state.originalRaw) return;
      const ok = confirm(window.MuText.t('파일의 원래 값으로 복원할까요? 저장하지 않은 변경사항은 사라집니다.'));
      if (!ok) return;
      state.raw = state.originalRaw;
      parseCommon(state.raw);
      root.querySelector('#cfg-search').value = '';
      renderList('');
      updateDirtyBadge();
      setMessage(window.MuText.t('파일의 원래 값을 복원했습니다.'), 'success');
    });

    root.querySelector('#save-cfg').addEventListener('click', async () => {
      try {
        const content = buildContent();
        const res = await fetch(apiPost, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || window.MuText.t('저장하지 못했습니다.'));
        state.raw = content;
        state.originalRaw = content;
        state.entries.forEach((entry) => {
          entry.originalValue = entry.value;
        });
        updateDirtyBadge();
        const reload = await fetch('/admin/server-editor/api/reload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ target: reloadTarget })
        });
        if (!reload.ok) {
          setMessage(window.MuText.t('저장했지만 서버에 다시 불러오지 못했습니다.'), 'error');
        } else {
          setMessage(window.MuText.t('저장 및 서버 설정 다시 불러오기 완료.'), 'success');
        }
      } catch (err) {
        setMessage(err.message, 'error');
      }
    });
  }

  async function loadInitialData() {
    const res = await fetch(apiGet);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || window.MuText.t('불러오지 못했습니다.'));
    state.raw = data.content || '';
    state.originalRaw = state.raw;
    parseCommon(state.raw);
  }

  async function init() {
    buildLayout();
    bindEvents();
    try {
      await loadInitialData();
      renderList('');
      updateDirtyBadge();
    } catch (err) {
      setMessage(err.message, 'error');
    }
  }

  init();
})();
