#include "stdafx.h"
#include "platform/Text.h"
#include "platform/IFileSystem.h"
#include "assets/text/ClientText.h"
#include "app/config/UserSettings.h"
#include "render/text/TextCore.h"
#include <string>

extern "C" void DbgLogPublic(const char* msg);

CClientText gClientText;
namespace {
// Cadenas UTF-8. Los literales se cortan después de los escapes hexadecimales
// para que la letra siguiente no se lea como parte del mismo byte.
const char* const English[] = {
    "%.10s || %s: %u || PING: %s || FPS: %.0f",
    "Success rate: pending",
    "Cost: pending",
    "Events",
    "Waiting for event information",
    "No scheduled events",
    "Disabled",
    "Open now",
    "In progress",
    "%lu days",
    "Teleport Window",
    "Map",
    "VIP",
    "Waiting for move information",
    "No destinations",
    "< Previous",
    "Next >",
    "Default",
    "Delete Weather",
    "Delete Glow",
    "World",
    "Effects",
    "Interface",
    "Windowed",
    "Full screen",
    "Borderless",
    "Bold",
    "Italic",
    "Smooth text", "Text shadow", "Text outline", "Color emoji",
    "FPS: %.0f",
    "Free render", "VSync", "FPS: %d", "FPS: unlimited", "VSync unavailable",
    "Gate to %s",
    "Zoom: %d",
    "Alpha: %d%%",
    "Reconnecting...",
    "Logging in...",
    "Waiting character list...",
    "Waiting character info...",
    "Could not initialize OpenGL 3.3 core. Check the graphics driver.",
    "Starts in %s",
    "Render: %s",
    "Applies on restart",
    "Textures: %s",
    "Sharpness: %s",
    "Antialiasing: %s",
    "Advanced",
    "Graphics",
    "HD textures",
    "Shadows: %s",
    "Depth fog",
    "Draw distance: %s",
    "Time left: %s", "Cast by: %s", "Damage +%d", "Defense +%d",
    "Damage taken -%d%%", "Max HP +%d%%",
    "%s: %d of %d alive",
    "Movement rejected by the server",
    "Attack too fast",
    "Skills cannot be used right now",
    "Skills cannot be used in a safe zone",
    "You do not have that skill",
    "The skill is not ready yet",
    "Your class cannot use that skill",
    "Skill rejected by the server",
    "Triple Shot needs a bow and arrows",
    "Too far to drop the item there",
    "No NPC is attending you",
    "The NPC is too far away",
    "That NPC does not repair",
    "Trade canceled: too far apart",
    "Open the shop to repair",
    "This server could not prove its identity. The connection was closed.",
    "Increase life gained when killing monsters +%d%% of max life",
    "Increase mana gained when killing monsters +%d%% of max mana",
    "Increase maximum AG +%d%%",
    "Attack power and magic power increased by %d%%",
    "Lighting",
    "Dynamic lights: %s",
    "Soft",
    "Contrasted",
    "Bloom: %s",
    "Sky (F10)",
    "Underwater: %s",
    "No wobble",
    "Improved water",
    "This server is played from the launcher, and it was not found in the game folder. Download it from the server website.",
    "MU-Guard protection is not active. Close the game and open it again.",
    "Mounts as pets in safe zones",
    "The server data did not arrive complete. Open the game and try again.",
    "Controls: %s",
    "Auto",
    "Classic",
    "Gamepad",
    "Touch",
    "Recipes",
    "No recipes",
    "Put the dyed item alone in the chaos box",
    "Set: def. rate +%d%%",
    "def. +%d%%",
    "Skins",
    "You unlocked the %s set +%d in skins",
    "You unlocked the %s color of the %s set in skins",
    "You unlocked the %s skin",
    "Code redeemed",
    "That code does not exist",
    "You already redeemed that code",
    "Try again in a moment",
    "None",
    "Sets",
    "Wings",
    "Redeem",
    "Skin code:",
    "No color",
    "Pets",
    "Weapons",
    "Excellent",
    "Normal"
};

const char* const Korean[] = {
    "%.10s || %s: %u || PING: %s || FPS: %.0f",
    "성공 확률: 확인 중",
    "비용: 확인 중",
    "이벤트",
    "이벤트 정보를 불러오는 중",
    "예정된 이벤트가 없습니다.",
    "비활성화",
    "입장 가능",
    "진행 중",
    "%lu일",
    "이동 창",
    "지역",
    "VIP",
    "이동 정보를 불러오는 중",
    "이동 가능한 지역이 없습니다.",
    "< 이전",
    "다음 >",
    "기본값",
    "날씨 효과 숨기기",
    "광원 효과 숨기기",
    "배경",
    "효과",
    "인터페이스",
    "창 모드",
    "전체 화면",
    "테두리 없는 창",
    "굵게",
    "기울임",
    "부드러운 글자",
    "글자 그림자",
    "글자 외곽선",
    "컬러 이모지",
    "FPS: %.0f",
    "독립 렌더링",
    "수직 동기화",
    "FPS: %d",
    "FPS: 제한 없음",
    "수직 동기화 사용 불가",
    "%s 이동문",
    "확대: %d",
    "불투명도: %d%%",
    "재접속 중...",
    "로그인 중...",
    "캐릭터 목록을 불러오는 중...",
    "캐릭터 정보를 불러오는 중...",
    "OpenGL 3.3 초기화에 실패했습니다. 그래픽 드라이버를 확인하세요.",
    "%s 후 시작",
    "렌더링: %s",
    "재시작 후 적용",
    "텍스처: %s",
    "선명도: %s",
    "안티앨리어싱: %s",
    "고급 설정",
    "그래픽",
    "고해상도 텍스처",
    "그림자: %s",
    "거리 안개 효과",
    "표시 거리: %s",
    "남은 시간: %s",
    "시전자: %s",
    "공격력 +%d",
    "방어력 +%d",
    "받는 피해 -%d%%",
    "최대 생명력 +%d%%",
    "%s: %d/%d 생존",
    "서버에서 이동을 거부했습니다.",
    "공격 속도가 너무 빠릅니다.",
    "현재 스킬을 사용할 수 없습니다.",
    "안전 지역에서는 스킬을 사용할 수 없습니다.",
    "습득하지 않은 스킬입니다.",
    "스킬 재사용 대기 중입니다.",
    "해당 클래스는 사용할 수 없는 스킬입니다.",
    "서버에서 스킬 사용을 거부했습니다.",
    "다중화살은 활과 화살이 필요합니다.",
    "아이템을 버리기에는 너무 멉니다.",
    "대화 중인 NPC가 없습니다.",
    "NPC와의 거리가 너무 멉니다.",
    "해당 NPC는 수리할 수 없습니다.",
    "거리가 멀어 거래가 취소되었습니다.",
    "상점을 열어 수리하세요.",
    "서버 인증에 실패하여 연결이 종료되었습니다.",
    "몬스터 처치 시 최대 생명력의 +%d%% 회복",
    "몬스터 처치 시 최대 마나의 +%d%% 회복",
    "최대 AG +%d%% 증가",
    "공격력 및 마력 %d%% 증가",
    "조명",
    "동적 조명: %s",
    "부드럽게",
    "고대비",
    "광원 효과: %s",
    "하늘 (F10)",
    "수중 효과: %s",
    "물결 효과 없음",
    "향상된 물 효과",
    "게임 폴더에 런처가 없습니다. 서버 홈페이지에서 다운로드하세요.",
    "MU-Guard 보호 기능이 활성화되지 않았습니다. 게임을 다시 실행하세요.",
    "안전 지역에서 탈것을 펫으로 표시",
    "서버 데이터를 모두 받지 못했습니다. 게임을 다시 실행하세요.",
    "조작 방식: %s",
    "자동",
    "기본 조작",
    "게임패드",
    "터치",
    "조합 목록",
    "등록된 조합이 없습니다",
    "색상이 적용된 아이템만 조합 창에 넣으세요",
    "세트: 방어율 +%d%%",
    "방어력 +%d%%",
    "스킨",
    "%s 세트 +%d 스킨을 해제했습니다",
    "%s 색상의 %s 세트 스킨을 해제했습니다",
    "%s 스킨을 해제했습니다",
    "코드 사용 완료",
    "존재하지 않는 코드입니다",
    "이미 사용한 코드입니다",
    "잠시 후 다시 시도하세요",
    "없음",
    "세트",
    "날개",
    "코드 사용",
    "스킨 코드:",
    "색상 없음",
    "펫",
    "무기",
    "엑설런트",
    "일반"
};

constexpr size_t Count = (size_t)ClientTextId::Count;
static_assert(sizeof(English) / sizeof(English[0]) == Count, "Faltan textos en inglés");

// Textos del server, por id.  Vacío = no hay: se usa el inglés.
static_assert(
    sizeof(Korean)/sizeof(Korean[0]) == Count,
    "Korean text count mismatch"
);

std::string s_ServerText[Count];

// Antes de conectar todavía no hay tabla del server. Las opciones deben
// respetar el idioma guardado también en esa pantalla.
const char* MenuFallback(ClientTextId id, int language)
{
    struct Entry { ClientTextId id; const char* spanish; const char* portuguese; };
    static const Entry entries[] = {
        { ClientTextId::LanguageDefault, "Predeterminado", "Padr\xC3\xA3" "o" },
        { ClientTextId::ScreenWindowed, "Ventana", "Janela" },
        { ClientTextId::ScreenFullscreen, "Pantalla completa", "Tela cheia" },
        { ClientTextId::ScreenBorderless, "Sin bordes", "Sem bordas" },
        { ClientTextId::RenderDecoupled, "Render libre", "Render livre" },
        { ClientTextId::RenderVSync, "VSync", "VSync" },
        { ClientTextId::RenderBackend, "Render: %s", "Render: %s" },
        { ClientTextId::TextureQuality, "Texturas: %s", "Texturas: %s" },
        { ClientTextId::Sharpness, "Nitidez: %s", "Nitidez: %s" },
        { ClientTextId::Antialiasing, "Antialiasing: %s", "Antialiasing: %s" },
        { ClientTextId::OptionsAdvanced, "Avanzado", "Avançado" },
        { ClientTextId::OptionsGraphics, "Gráficos", "Gráficos" },
        { ClientTextId::HDTextures, "Texturas HD", "Texturas HD" },
        { ClientTextId::Shadows, "Sombras: %s", "Sombras: %s" },
        { ClientTextId::DepthFog, "Niebla de profundidad", "N\xC3\xA9voa de profundidade" },
        { ClientTextId::DrawDistance, "Distancia: %s", "Dist\xC3\xA2ncia: %s" },
        { ClientTextId::OptionsLighting, "Iluminaci\xC3\xB3n", "Ilumina\xC3\xA7\xC3\xA3o" },
        { ClientTextId::DynamicLights, "Luces din\xC3\xA1micas: %s", "Luzes din\xC3\xA2micas: %s" },
        { ClientTextId::LightsConservative, "Suaves", "Suaves" },
        { ClientTextId::LightsContrast, "Contrastadas", "Contrastadas" },
        { ClientTextId::Bloom, "Resplandor: %s", "Brilho: %s" },
        { ClientTextId::Sky, "Cielo (F10)", "C\xC3\xA9u (F10)" },
        { ClientTextId::Underwater, "Bajo el agua: %s", "Debaixo d'\xC3\xA1gua: %s" },
        { ClientTextId::UnderwaterNoWobble, "Sin ondulaci\xC3\xB3n", "Sem ondula\xC3\xA7\xC3\xA3o" },
        { ClientTextId::WorldWater, "Agua mejorada", "\xC3\x81gua melhorada" },
        { ClientTextId::MountAsPet, "Monturas como pet en zona segura", "Montarias como pet na zona segura" },
        { ClientTextId::BuffTimeLeft, "Tiempo restante: %s", "Tempo restante: %s" },
        { ClientTextId::BuffCaster, "Lanzado por: %s", "Lan\xC3\xA7" "ado por: %s" },
        { ClientTextId::BuffDamage, "Da\xC3\xB1" "o +%d", "Dano +%d" },
        { ClientTextId::BuffDefense, "Defensa +%d", "Defesa +%d" },
        { ClientTextId::BuffDamageReduction, "Da\xC3\xB1" "o recibido -%d%%", "Dano recebido -%d%%" },
        { ClientTextId::BuffMaxLife, "Vida m\xC3\xA1" "xima +%d%%", "Vida m\xC3\xA1" "xima +%d%%" },
        { ClientTextId::InvasionAlive, "%s: %d de %d vivos", "%s: %d de %d vivos" },
        { ClientTextId::RenderBackendRestart, "Se aplica al reiniciar", "Aplica ao reiniciar" },
        { ClientTextId::RenderFps, "FPS: %d", "FPS: %d" },
        { ClientTextId::RenderUnlimited, "FPS: sin l\xC3\xAD" "mite", "FPS: sem limite" },
        { ClientTextId::RejectMove, "El server rechaz\xC3\xB3 el movimiento", "O servidor rejeitou o movimento" },
        { ClientTextId::RejectAttackSpeed, "Ataque demasiado r\xC3\xA1pido", "Ataque r\xC3\xA1pido demais" },
        { ClientTextId::RejectSkillState, "No se pueden usar skills ahora", "N\xC3\xA3o \xC3\xA9 poss\xC3\xADvel usar skills agora" },
        { ClientTextId::RejectSkillSafeZone, "No se pueden usar skills en zona segura", "N\xC3\xA3o \xC3\xA9 poss\xC3\xADvel usar skills na zona segura" },
        { ClientTextId::RejectSkillNotLearned, "No ten\xC3\xA9s ese skill", "Voc\xC3\xAA n\xC3\xA3o tem essa skill" },
        { ClientTextId::RejectSkillDelay, "El skill todav\xC3\xAD" "a no est\xC3\xA1 listo", "A skill ainda n\xC3\xA3o est\xC3\xA1 pronta" },
        { ClientTextId::RejectSkillClass, "Tu clase no puede usar ese skill", "Sua classe n\xC3\xA3o pode usar essa skill" },
        { ClientTextId::RejectSkillSequence, "El server rechaz\xC3\xB3 el skill", "O servidor rejeitou a skill" },
        { ClientTextId::RejectSkillNoArrows, "Triple Shot necesita arco y flechas", "Triple Shot precisa de arco e flechas" },
        { ClientTextId::RejectDropRange, "Demasiado lejos para tirar el item ah\xC3\xAD", "Longe demais para largar o item a\xC3\xAD" },
        { ClientTextId::RejectNpcMissing, "Ning\xC3\xBAn NPC te est\xC3\xA1 atendiendo", "Nenhum NPC est\xC3\xA1 te atendendo" },
        { ClientTextId::RejectNpcRange, "El NPC est\xC3\xA1 demasiado lejos", "O NPC est\xC3\xA1 longe demais" },
        { ClientTextId::RejectNpcNoRepair, "Ese NPC no repara", "Esse NPC n\xC3\xA3o conserta" },
        { ClientTextId::RejectTradeRange, "Trade cancelado: est\xC3\xA1n demasiado lejos", "Troca cancelada: longe demais" },
        { ClientTextId::RejectRepairNoShop, "Abr\xC3\xAD la tienda para reparar", "Abra a loja para consertar" },
        { ClientTextId::ServerKeyMismatch, "Este server no pudo demostrar su identidad. Se cerr\xC3\xB3 la conexi\xC3\xB3n.", "Este servidor n\xC3\xA3o conseguiu provar sua identidade. A conex\xC3\xA3o foi fechada." },
        { ClientTextId::ItemOptionHuntLife, "Incrementa la vida obtenida al matar monstruos +%d%% de la vida m\xC3\xA1" "xima", "Aumenta a vida obtida ao matar monstros +%d%% da vida m\xC3\xA1" "xima" },
        { ClientTextId::ItemOptionHuntMana, "Incrementa el mana obtenido al matar monstruos +%d%% del mana m\xC3\xA1" "ximo", "Aumenta a mana obtida ao matar monstros +%d%% da mana m\xC3\xA1" "xima" },
        { ClientTextId::ItemOptionMaxAG, "Incrementa el AG m\xC3\xA1" "ximo +%d%%", "Aumenta o AG m\xC3\xA1" "ximo +%d%%" },
        { ClientTextId::HelperDamageIncrease, "Poder de ataque y poder m\xC3\xA1" "gico incrementado en %d%%", "Poder de ataque e poder m\xC3\xA1" "gico aumentados em %d%%" },
        { ClientTextId::RenderVSyncUnavailable, "VSync no disponible", "VSync indispon\xC3\xAD" "vel" },
        { ClientTextId::LauncherRequired, "Este server se juega desde el launcher, y no se encontr\xC3\xB3 en la carpeta del juego. Bajalo del sitio del server.",
          "Este servidor \xC3\xA9 jogado pelo launcher, e ele n\xC3\xA3o foi encontrado na pasta do jogo. Baixe-o do site do servidor." },
        { ClientTextId::CatalogIncomplete, "Los datos del server no llegaron completos. Abr\xC3\xAD el juego y volv\xC3\xA9 a intentarlo.",
          "Os dados do servidor n\xC3\xA3o chegaram completos. Abra o jogo e tente novamente." },
        { ClientTextId::ControlMode, "Controles: %s", "Controles: %s" },
        { ClientTextId::ControlAuto, "Autom\xC3\xA1tico", "Autom\xC3\xA1tico" },
        { ClientTextId::ControlClassic, "Cl\xC3\xA1sico", "Cl\xC3\xA1ssico" },
        { ClientTextId::ControlGamepad, "Joystick", "Joystick" },
        { ClientTextId::ControlTouch, "T\xC3\xA1" "ctil", "Toque" },
        { ClientTextId::GuardRequired, "La protecci\xC3\xB3n MU-Guard no est\xC3\xA1 activa. Cerr\xC3\xA1 el juego y volv\xC3\xA9 a abrirlo.",
          "A prote\xC3\xA7\xC3\xA3o MU-Guard n\xC3\xA3o est\xC3\xA1 ativa. Feche o jogo e abra-o novamente." },
    };
    for (const Entry& entry : entries) {
        if (entry.id != id) continue;
        if (language == USER_LANG_SPANISH) return entry.spanish;
        if (language == USER_LANG_PORTUGUESE) return entry.portuguese;
        break;
    }
    return nullptr;
}
}

const char* CClientText::Get(ClientTextId id) const
{
    const size_t index = (size_t)id;
    if (index >= Count) return "";

    if (gUserSettings.GetLanguage()
        == USER_LANG_KOREAN)
    {
        return Korean[index];
    }

    if (!s_ServerText[index].empty()) return s_ServerText[index].c_str();
    const char* local = MenuFallback(id, gUserSettings.GetLanguage());
    return local ? local : English[index];
}

bool CClientText::SetServerText(size_t id, const char* utf8)
{
    if (id >= Count || !utf8 || !*utf8) return false;
    // Un formato distinto del inglés rompería el printf del que lo usa.
    if (!TextEngine::SameFormatSpecifiers(utf8, English[id])) {
        char line[160];
        Platform::TextFormat(line, "ClientText: el texto %u del server no tiene los mismos especificadores que el ingl\xC3\xA9s, se descarta", (unsigned)id);
        DbgLogPublic(line);
        return false;
    }
    s_ServerText[id] = utf8;
    return true;
}

void CClientText::ClearServerTexts()
{
    for (std::string& text : s_ServerText) text.clear();
}

// DESVIACION (DLL Language.cpp): con [Language] LangSelection el archivo pasa a
// ser `<base>_<Eng|Spn|Por><ext>`.  Sin selección, o si ese archivo no está, se
// usa el nombre del 0.97k (`<base><ext>`).
const char* LocalizedDataPath(const char* base, const char* ext, char* out, size_t capacity)
{
    const char* suffix = CUserSettings::GetLanguageSuffix(gUserSettings.GetLanguage());
    if (suffix) {
        Platform::TextFormatSecure(out, capacity, "%s_%s%s", base, suffix, ext);
        if (Platform::GetFileSystem().Exists(out)) return out;
        char line[160];
        Platform::TextFormat(line, "Idioma: falta %s, se usa %s%s", out, base, ext);
        DbgLogPublic(line);
    }
    if (gUserSettings.GetLanguage() == USER_LANG_KOREAN) {
        Platform::TextFormatSecure(out, capacity, "%s_Eng%s", base, ext);
        if (Platform::GetFileSystem().Exists(out)) return out;
    }
    Platform::TextFormatSecure(out, capacity, "%s%s", base, ext);
    return out;
}
