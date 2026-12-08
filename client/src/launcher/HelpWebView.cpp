// Optional native WebView2 bridge. Built with MSVC; game loads its C ABI.
#define WIN32_LEAN_AND_MEAN
#define NOMINMAX
#include <windows.h>
#include <objbase.h>
#include <wrl.h>
#include <WebView2.h>
#include <string>
#include <cwchar>
#include <cwctype>
#include <climits>

using Microsoft::WRL::Callback;
using Microsoft::WRL::ComPtr;
namespace {
constexpr wchar_t kUrl[] = L"https://n2il.myds.me:8085/help";
constexpr wchar_t kOrigin[] = L"https://n2il.myds.me:8085";
// Keep callbacks and their state valid for the process lifetime. No unload
// while async WebView2 work is pending; Windows reclaims it at process exit.
struct State {
    HWND parent = nullptr;
    ComPtr<ICoreWebView2Controller> controller;
    ComPtr<ICoreWebView2> view;
    RECT bounds{}, applied{};
    POINT previousOrigin{LONG_MIN,LONG_MIN};
    bool shown = false;
    bool requested = false, started = false, permanentFailure = false;
    int state = 0; // 0 unavailable, 1 loading, 2 ready, -1 failed
    ULONGLONG start = 0;
    void Apply() {
        if (!controller) return;
        const HWND fg = GetForegroundWindow();
        const bool active = fg && GetAncestor(fg, GA_ROOT) == parent;
        const BOOL show = requested && state == 2 && active && IsWindowVisible(parent) && !IsIconic(parent);
        RECT client{}, clipped{};
        if (!GetClientRect(parent, &client) || !IntersectRect(&clipped, &bounds, &client)) {
            controller->put_IsVisible(FALSE); shown=false; return;
        }
        if (!EqualRect(&clipped,&applied) && SUCCEEDED(controller->put_Bounds(clipped))) applied=clipped;
        POINT origin{};
        if (ClientToScreen(parent,&origin) && (origin.x!=previousOrigin.x || origin.y!=previousOrigin.y)) {
            controller->NotifyParentWindowPositionChanged(); previousOrigin=origin;
        }
        if (shown != (show != FALSE)) {
            controller->put_IsVisible(show);
            shown = show != FALSE;
        }
    }
    void Fail(bool permanent = false) { permanentFailure = permanent; state = -1; Apply(); }
    bool Allowed(const wchar_t* uri) {
        if (!uri) return false;
        std::wstring u(uri);
        const size_t n = std::wcslen(kOrigin);
        if (u.size() < n || _wcsnicmp(u.c_str(), kOrigin, n) != 0) return false;
        return u.size() == n || u[n] == L'/' || u[n] == L'?' || u[n] == L'#';
    }
    void Go() {
        state = 1; start = GetTickCount64(); Apply();
        if (!view || FAILED(view->Navigate(kUrl))) Fail();
    }
    void Ready(ICoreWebView2Controller* c) {
        controller = c;
        controller->put_IsVisible(FALSE);
        if (FAILED(controller->get_CoreWebView2(&view)) || !view) { Fail(true); return; }
        ComPtr<ICoreWebView2Settings> settings;
        if (SUCCEEDED(view->get_Settings(&settings)) && settings) {
            settings->put_AreDefaultContextMenusEnabled(FALSE);
            settings->put_AreDevToolsEnabled(FALSE);
            settings->put_IsStatusBarEnabled(FALSE);
            settings->put_AreHostObjectsAllowed(FALSE);
            settings->put_IsWebMessageEnabled(FALSE);
            settings->put_IsZoomControlEnabled(TRUE);
        }
        EventRegistrationToken nav{}, done{}, popup{}, perm{};
        if (FAILED(view->add_NavigationStarting(Callback<ICoreWebView2NavigationStartingEventHandler>(
            [this](ICoreWebView2*, ICoreWebView2NavigationStartingEventArgs* a)->HRESULT {
                LPWSTR uri = nullptr;
                const bool ok = SUCCEEDED(a->get_Uri(&uri)) && Allowed(uri);
                CoTaskMemFree(uri);
                if (!ok) a->put_Cancel(TRUE);
                return S_OK;
            }).Get(), &nav))) { Fail(true); return; }
        if (FAILED(view->add_NewWindowRequested(Callback<ICoreWebView2NewWindowRequestedEventHandler>(
            [](ICoreWebView2*, ICoreWebView2NewWindowRequestedEventArgs* a)->HRESULT {
                a->put_Handled(TRUE); return S_OK;
            }).Get(), &popup))) { Fail(true); return; }
        if (FAILED(view->add_PermissionRequested(Callback<ICoreWebView2PermissionRequestedEventHandler>(
            [](ICoreWebView2*, ICoreWebView2PermissionRequestedEventArgs* a)->HRESULT {
                a->put_State(COREWEBVIEW2_PERMISSION_STATE_DENY); return S_OK;
            }).Get(), &perm))) { Fail(true); return; }
        if (FAILED(view->add_NavigationCompleted(Callback<ICoreWebView2NavigationCompletedEventHandler>(
            [this](ICoreWebView2*, ICoreWebView2NavigationCompletedEventArgs* a)->HRESULT {
                BOOL ok = FALSE; a->get_IsSuccess(&ok);
                ComPtr<ICoreWebView2NavigationCompletedEventArgs2> extra;
                int status=0;
                if (SUCCEEDED(a->QueryInterface(IID_PPV_ARGS(&extra)))) extra->get_HttpStatusCode(&status);
                if (ok && status<400) { state = 2; Apply(); } else Fail();
                return S_OK;
            }).Get(), &done))) { Fail(true); return; }
        Go();
    }
    void Start(const wchar_t* cache) {
        started = true; state = 1; start = GetTickCount64();
        const HRESULT co = CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED);
        if (FAILED(co)) { Fail(true); return; }
        const HRESULT hr = CreateCoreWebView2EnvironmentWithOptions(nullptr, cache, nullptr,
            Callback<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler>(
                [this](HRESULT r, ICoreWebView2Environment* env)->HRESULT {
                    if (FAILED(r) || !env || !IsWindow(parent)) { Fail(true); return S_OK; }
                    const HRESULT h = env->CreateCoreWebView2Controller(parent,
                        Callback<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler>(
                            [this](HRESULT result, ICoreWebView2Controller* c)->HRESULT {
                                if (FAILED(result) || !c || !IsWindow(parent)) Fail(true);
                                else Ready(c);
                                return S_OK;
                            }).Get());
                    if (FAILED(h)) Fail(true);
                    return S_OK;
                }).Get());
        if (FAILED(hr)) Fail(true);
    }
};
State& Get() { static State* s = new State; return *s; }
}
extern "C" __declspec(dllexport) int WINAPI MuHelpWebPlace(HWND parent, const wchar_t* cache, int x, int y, int w, int h, int show) {
    try {
        auto& s = Get();
        if (!parent || (s.parent && s.parent != parent)) { s.requested=false; s.Apply(); return 0; }
        s.parent = parent;
        const bool was = s.requested;
        s.requested = show != 0 && w > 0 && h > 0;
        s.bounds = RECT{x,y,x+w,y+h};
        if (s.requested && !s.started) s.Start(cache);
        else if (s.requested && !was && s.state == -1 && !s.permanentFailure && s.view) s.Go();
        if (s.state == 1 && GetTickCount64() - s.start > 15000) s.Fail();
        const HWND focus=GetFocus();
        s.Apply();
        if (was && !s.requested && focus && IsChild(parent,focus)) SetFocus(parent);
        return s.state;
    } catch (...) { return -1; }
}
