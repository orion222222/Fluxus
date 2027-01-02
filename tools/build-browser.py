#!/usr/bin/env python3
"""Build browser.html (Fluxus Browser) from GUST's index.html.

    git clone https://github.com/nautilus-os/GUST
    python3 tools/build-browser.py GUST/index.html browser.html

GUST is (C) Nautilus Labs and contributors, AGPL-3.0. browser.html is a modified
version under the same licence (see LICENSE-AGPL-3.0.txt). What this script changes:
  * the AI assistant is taken out; it lives in ai.html as its own app
  * name, logo, links and the default look (classic.css) are ours; the credits stay
  * the self-updater is off, because it would put plain GUST back over this file
  * the nearby / watch party feature connects when its panel is opened, not at start
  * a page can be opened from the desktop (#open=<url> or window.fluxusOpen)
  * pages work when the browser runs inside a window of the desktop
Every edit must match, so a GUST update that moves something stops the build.
"""
import base64, re, sys
from pathlib import Path

SOURCE = 'https://github.com/orion222222/Fluxus'
src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()


def sub(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        sys.exit(f'expected {count} match(es), found {n}: {old[:90]!r}')
    s = s.replace(old, new)


def rsub(pat, new, count=1, flags=0):
    global s
    s, n = re.subn(pat, lambda m: m.expand(new) if '\\' in new else new, s, flags=flags)
    if n != count:
        sys.exit(f'expected {count} match(es), found {n}: /{pat[:90]}/')


def cut(start, end, keep_end=True):
    """Remove from start up to end. Both must be unique after start."""
    global s
    if s.count(start) != 1:
        sys.exit(f'cut start not unique ({s.count(start)}): {start[:90]!r}')
    a = s.index(start)
    b = s.index(end, a)
    s = s[:a] + s[b if keep_end else b + len(end):]


# ---------- 1. the assistant ----------
cut('        /* ── AI Sidebar ──', '        .adblock-modal {')
cut('        /* AI button active state', '        /* find — magnify pop */')
cut('            <button class="tool-btn" id="aiBtn"', '            <button class="tool-toggle on" id="blockToggle"')
cut('                                <button class="settings-nav-item" data-section="aiassistant">',
    '                                <button class="settings-nav-item" data-section="search">')
cut('                            <div class="settings-section" data-section="aiassistant"',
    '                            <div class="settings-section" data-section="search"')
cut('            <!-- ── AI Sidebar ──', '        </main>')
cut('            // ── GUST Assistant (Pollinations.ai', '            // ── Browser skins: mask GUST')
rsub(r'\n[^\n]*\.settings-nav-item\[data-section="aiassistant"\][^\n]*', '')
rsub(r', #codeBtn\.active, #aiBtn\.active', ', #codeBtn.active')
rsub(r', html\[data-skin="(firefox|chrome|brave)"\] #aiBtn', '', 3)
rsub(r'\n[^\n]*html\[data-skin="operagx"\] #aiBtn,', '')
sub(', #codeBtn, #aiBtn) i{', ', #codeBtn) i{')
sub("['aiSidebar', 'logs', 'elements']", "['logs', 'elements']")
rsub(r"\n[^\n]*const aiSb = document\.getElementById\('aiSidebar'\);[^\n]*", '', 2)
sub(", 'gust_ai_ctx', 'gust_ai_wisp', 'gust_ai_wisp_user_pref'", '')
sub(", 'find', 'ai'];", ", 'find'];")
rsub(r"(find: 'F'), ai: 'A' \}", r'\1 }')
rsub(r"\n                ai: \(\) => \{ const sb[^\n]*", '')
rsub(r"\n *\{\n *target: '#aiBtn',.*?\n *\},(?=\n)", '', flags=re.S)
rsub(r"\n[^\n]*'GUST Assistant', \(\) => \{ const b = \$\('aiBtn'\)[^\n]*", '', 4)
rsub(r"\n[^\n]*'Aria AI', 'aria'\],", '')
rsub(r"\n[^\n]*aria: \(\) => \{ const x = \$\('aiBtn'\)[^\n]*", '')
rsub(r"\n[^\n]*\['ai', 'AI assistant button'[^\n]*", '')
# the Alt+A row in Settings > Shortcuts
at = s.index('data-shortcut="ai"')
row = s.rfind('<div\n', 0, at)  # the row's own tag is split over two lines
ROW_OPEN = re.compile(r'<div\b|</div>')
if row < 0 or at - row > 1500:
    sys.exit('the assistant shortcut row moved')
depth = 0
for m in ROW_OPEN.finditer(s, row):
    depth += 1 if m.group() != '</div>' else -1
    if depth == 0:
        s = s[:row] + s[m.end():]
        break

# ---------- 2. updates, nearby, opening a page ----------
rsub(r"\n *setTimeout\(\(\) => \{\n *if \(typeof window\._checkGustUpdates.*?\}, 1500\);", '', flags=re.S)
cut('                                <div class="settings-card">\n                                    <div class="settings-card-head"><i class="fas fa-cloud-arrow-down"></i> Updates</div>',
    '                                <div class="settings-card">\n                                    <div class="settings-card-head"><i class="fas fa-info-circle"></i> About Gust')
cut('            // ── GUST Self-Updater', '            (function initGustLink() {')
cut('                <div class="gust-update-toast" id="gustUpdateToast"', '                <div class="newtab" id="settingsPage"')
cut('                // Background auto-discovery so incoming Drops', '            })();\n\n            init();')
sub('            init();\n        })();', '''            // Fluxus: the desktop can hand this window a page to open.
            window.fluxusOpen = url => { if (/^https?:\\/\\//i.test(String(url))) createTab(String(url)); };
            init().then(() => {
                const m = /[#&]open=([^&]+)/.exec(location.hash);
                if (!m) return;
                history.replaceState(null, '', location.pathname + location.search);
                try { window.fluxusOpen(decodeURIComponent(m[1])); } catch (e) {}
            });
        })();''')

# ---------- 2b. running inside a window of the desktop ----------
# GUST expects to be the top window and its page script answers only to window.top. Inside
# FluxusXP that is the desktop, so a page's own requests never got their replies (searches
# stayed empty). Find the browser by its depth; this also works across origins.
a = s.index('function makeProxyScript(')
b = s.index('if (window.top !== window.self) {', a)
code = s[a:b]
if code.count('window.top') != 11:
    sys.exit(f"expected 11 uses of window.top in the page script, found {code.count('window.top')}")
code = code.replace('const _gustTop = window.top;', '''const _gustTop = (() => {
  const up = [window];
  while (up.length < 64 && up[up.length - 1].parent !== up[up.length - 1]) up.push(up[up.length - 1].parent);
  return up[Math.max(0, up.length - 1 - ${(() => { let n = 0; for (let w = window; w.parent !== w && n < 64; w = w.parent) n++; return n; })()})];
})();''').replace('window.top', '_gustTop')
# the desktop above the browser is as private as the browser itself
real = 't === window.__gustRealHostTop || t === window.__gustRealHostParent'
if code.count(real) != 1:
    sys.exit('__gustTop$ getter moved')
code = code.replace(real, real + ' || t === window.top')
s = s[:a] + code + s[b:]

# A site that builds an address from the page's real one (a blob: address) showed that in the
# address bar, and Reload then failed. Keep the site's address and take only what was added.
sub('''    const nu = new URL(resolve(_s));
    fakeLoc.href = nu.href;''', '''    let nu = new URL(resolve(_s));
    const _blobId = (/^blob:.*\\\\/([\\\\w-]{20,})/.exec(location.href) || [])[1];
    if (_blobId && nu.href.includes(_blobId)) {
      const _kept = new URL(fakeLoc.href);
      nu.searchParams.forEach((v, k) => _kept.searchParams.set(k, v));
      if (nu.hash) _kept.hash = nu.hash;
      nu = _kept;
    }
    fakeLoc.href = nu.href;''')

# only the page itself may change the address bar, not a hidden frame in it (YouTube's sign-in)
sub("_syncFakeLoc(u); parent.postMessage({ t: 'uc'", "_syncFakeLoc(u); if (!(window._gustAncestors || []).length) parent.postMessage({ t: 'uc'", 2)

# Everyone who uses a relay looks like one visitor to a search engine, so an engine sometimes
# refuses for a while. Start with Startpage, which held up best, and offer the others then.
sub("return ls.getItem('gust:engine:v1') || 'ddg'; } catch { return 'ddg'; }",
    "return ls.getItem('gust:engine:v1') || 'startpage'; } catch { return 'startpage'; }")
sub('SEARCH_ENGINES[key] || SEARCH_ENGINES.ddg;', 'SEARCH_ENGINES[key] || SEARCH_ENGINES.startpage;')
sub('                brave: "https://search.brave.com/search?q=",', '                startpage: "https://www.startpage.com/sp/search?query=",\n'
    '                brave: "https://search.brave.com/search?q=",')
sub('<button data-engine="brave">Brave</button>', '<button data-engine="startpage">Startpage</button>\n'
    '                                    <button data-engine="brave">Brave</button>')
sub('<button data-engine="ddgHtml">DDG HTML</button>', '<button data-engine="ddgHtml">DuckDuckGo plain</button>')
sub("{ brave: 'Brave', ddg: 'DuckDuckGo', ddgHtml: 'DDG HTML'", "{ startpage: 'Startpage', brave: 'Brave', ddg: 'DuckDuckGo', ddgHtml: 'DuckDuckGo plain'")
sub("engineNames[selectedEngine] || 'DuckDuckGo'", "engineNames[selectedEngine] || 'Startpage'")
sub('                    { key: "brave", name: "Brave"', '                    { key: "startpage", name: "Startpage", url: SEARCH_ENGINES.startpage },\n'
    '                    { key: "brave", name: "Brave"')
sub('{ key: "ddgHtml", name: "DDG HTML"', '{ key: "ddgHtml", name: "DuckDuckGo plain"')
sub('            // Fluxus: the desktop can hand this window a page to open.', r'''            // Fluxus: when a search engine turns a search away, say so and offer the others.
            (() => {
                const ENGINES = {
                    startpage: ['Startpage', /(^|\.)startpage\.com$/, 'query'],
                    ddgHtml: ['DuckDuckGo', /(^|\.)duckduckgo\.com$/, 'q'],
                    brave: ['Brave', /^search\.brave\.com$/, 'q'],
                    bing: ['Bing', /(^|\.)bing\.com$/, 'q']
                };
                const REFUSED = /ran into an error displaying these results|if this persists, please email us|bots use duckduckgo|solve the challenge below|verification required|not a robot|unusual (traffic|activity)|captcha/i;
                const bar = document.createElement('div');
                bar.id = 'searchRefused';
                bar.setAttribute('role', 'status');
                let shownFor = '', closedFor = '';
                setInterval(() => {
                    if (document.hidden) return;
                    let key = '', query = '';
                    try {
                        const u = new URL(pageUrl);
                        key = Object.keys(ENGINES).find(k => ENGINES[k][1].test(u.hostname)) || '';
                        if (key) query = u.searchParams.get(ENGINES[key][2]) || '';
                    } catch { }
                    let refused = false;
                    if (query && pageUrl !== closedFor) {
                        for (const f of document.querySelectorAll('.view iframe')) {
                            if (!f.offsetParent) continue;
                            try {
                                const text = f.contentDocument.body.innerText;
                                if (text.length < 1500 && REFUSED.test(text)) refused = true;
                            } catch { }
                        }
                    }
                    if (!refused) { bar.remove(); shownFor = ''; return; }
                    if (shownFor === pageUrl) return;
                    shownFor = pageUrl;
                    bar.textContent = ENGINES[key][0] + ' is not taking searches right now. Search with: ';
                    for (const k of Object.keys(ENGINES)) {
                        if (k === key) continue;
                        const b = document.createElement('button');
                        b.textContent = ENGINES[k][0];
                        b.onclick = () => { bar.remove(); shownFor = ''; go(SEARCH_ENGINES[k] + encodeURIComponent(query)); };
                        bar.append(b);
                    }
                    const x = document.createElement('button');
                    x.textContent = '\u00d7';
                    x.title = 'Close';
                    x.onclick = () => { closedFor = pageUrl; bar.remove(); };
                    bar.append(x);
                    document.querySelector('.view').append(bar);
                }, 1500);
            })();
            // Fluxus: the desktop can hand this window a page to open.''')

# DuckDuckGo's results point at a page that only redirects, so Back bounced forward again
sub('''/^\\/lite\\/?/.test(url.pathname)) url.hostname = "lite.duckduckgo.com";
                }''', '''/^\\/lite\\/?/.test(url.pathname)) url.hostname = "lite.duckduckgo.com";
                }
                if (/(^|\\.)duckduckgo\\.com$/.test(url.hostname) && /^\\/l\\/?$/.test(url.pathname)) {
                    const to = url.searchParams.get('uddg');
                    if (/^https?:\\/\\//i.test(to || '')) return new URL(to);
                }''')

# ---------- 2c. page history ----------
# GUST knew nothing of pages that change their own address (pushState): Back left the whole
# site, and a page's own history.back() or an inline location.replace() gave a blank page.
# The page script now keeps its own list of addresses and tells the browser where it is.
sub('''try { History.prototype.pushState = _gustPushState; } catch (_) {}
''', '''const _spa = [fakeLoc.href], _spaKeys = new Map();
let _spaI = 0;
const _spaNested = () => !!(window._gustAncestors || []).length;
const _spaKey = () => { try { return window.navigation.currentEntry.key; } catch (_) { return null; } };
const _spaTell = added => { if (!_spaNested()) parent.postMessage({ t: 'spa', u: _spa[_spaI], i: _spaI, n: _spa.length, added, list: _spa.slice(Math.max(0, _spaI - 30), _spaI + 1).filter((u, i, a) => u !== a[i - 1]) }, '*'); };
const _spaPush = function(s, t, u) {
  _spaKeys.set(_spaKey(), _spaI);
  const r = _gustPushStateRaw.call(this, s, t, u);
  _spa.length = ++_spaI; _spa.push(fakeLoc.href); _spaKeys.set(_spaKey(), _spaI); _spaTell(1);
  return r;
};
const _spaReplace = function(s, t, u) { const r = _gustReplaceStateRaw.call(this, s, t, u); _spa[_spaI] = fakeLoc.href; _spaTell(); return r; };
const _spaGoRaw = History.prototype.go;
let _spaWant = null;
const _spaGo = function(n) {
  n = n | 0;
  if (!n) { parent.postMessage({ t: 'rl' }, '*'); return; }
  const to = _spaI + n;
  if (to >= 0 && to < _spa.length) { _spaWant = to; _spaGoRaw.call(history, n); return; }
  if (!_spaNested()) parent.postMessage({ t: 'hg', n }, '*');
};
window.addEventListener('popstate', () => {
  const key = _spaKey();
  const to = key && _spaKeys.has(key) ? _spaKeys.get(key) : _spaWant;
  _spaWant = null;
  if (to == null || to === _spaI || !_spa[to]) return;
  _spaI = to; _syncFakeLoc(_spa[to]);
  if (!_spaNested()) parent.postMessage({ t: 'uc', u: fakeLoc.href }, '*');
  _spaTell();
}, true);
window.addEventListener('message', e => {
  if (e.source !== _gustTop || !e.data) return;
  if (e.data.t === 'gust:spa-go') { e.stopImmediatePropagation(); _spaGo(e.data.n); }
  else if (e.data.t === 'gust:spa-sync') { e.stopImmediatePropagation(); _spa[_spaI] = fakeLoc.href; _spaTell(); }
}, true);
for (const [name, fn] of [['go', _spaGo], ['back', () => _spaGo(-1)], ['forward', () => _spaGo(1)]]) {
  try { History.prototype[name] = fn; } catch (_) {}
}
try { History.prototype.pushState = _gustPushState; } catch (_) {}
''')
sub('const _gustPushState = function(s, t, u) {', 'const _gustPushState = function(s, t, u) { return _spaPush.call(this, s, t, u); };\nconst _gustPushStateRaw = function(s, t, u) {')
sub('const _gustReplaceState = function(s, t, u) {', 'const _gustReplaceState = function(s, t, u) { return _spaReplace.call(this, s, t, u); };\nconst _gustReplaceStateRaw = function(s, t, u) {')
# location.replace: no extra step for Back (it would only bounce forward again)
sub("if (p === 'assign' || p === 'replace') return u => _locNavigate(u);",
    "if (p === 'assign') return u => _locNavigate(u); if (p === 'replace') return u => _locNavigate(u, 1);")
sub('const _locNavigate = (u) => {', 'const _locNavigate = (u, rp) => {')
sub('''      parent.postMessage({ t: 'n', u: _r }, '*');
      return;
    }
    parent.postMessage({ t: 'n', u: _r }, '*');
  } catch {
    parent.postMessage({ t: 'n', u: resolve(u) }, '*');''', '''      parent.postMessage({ t: 'n', u: _r, rp }, '*');
      return;
    }
    parent.postMessage({ t: 'n', u: _r, rp }, '*');
  } catch {
    parent.postMessage({ t: 'n', u: resolve(u), rp }, '*');''')
sub("if (navType === 'replace' || navType === 'reload' || navType === 'traverse') return;",
    "if (navType === 'reload' || navType === 'traverse') return;\n"
    "      if (navType === 'replace' && e.destination.sameDocument !== false) return;")
sub("parent.postMessage({ t: 'n', u: resolve(dest), nav: 1 }, '*');",
    "parent.postMessage({ t: 'n', u: resolve(dest), nav: 1, rp: navType === 'replace' ? 1 : 0 }, '*');")
# the browser's side
sub('''                    go(navTarget, true, d.m, d.b, false, fromURL, navTabId,''', '''                    let pushNav = true;
                    if (d.rp) {
                        const here = navTabId === activeTabId;
                        const list = here ? hist : navTab?.history, at = here ? histIdx : navTab?.historyIndex;
                        if (list && /^https?:/i.test(list[at] || '')) { list[at] = normUrl(navTarget) || navTarget; pushNav = false; }
                    }
                    go(navTarget, pushNav, d.m, d.b, false, fromURL, navTabId,''')
sub('''                if (d.t === "rl") {
''', '''                if (d.t === "hg") {
                    if (!fromPageFrame || !_msgMeta.isTopPageFrame || srcTabId !== activeTabId) return;
                    const to = histIdx + (d.n | 0);
                    if (to === histIdx || to < 0 || to >= hist.length) return;
                    histIdx = to;
                    updateNav();
                    go(hist[histIdx], false);
                    return;
                }
                if (d.t === "spa") {
                    const spaTab = tabs.find(t => t.id === srcTabId);
                    if (!spaTab || !fromPageFrame || !_msgMeta.isTopPageFrame || !spaTab._spaLive || !/^https?:/i.test(d.u || '')) return;
                    spaTab._spa = { i: d.i | 0, n: d.n | 0 };
                    if (srcTabId === activeTabId) {
                        if (/^https?:/i.test(hist[histIdx] || '')) hist[histIdx] = d.u;
                        if (d.added) hist.length = histIdx + 1;
                        updateNav();
                    } else if (spaTab.history && /^https?:/i.test(spaTab.history[spaTab.historyIndex] || '')) {
                        spaTab.history[spaTab.historyIndex] = d.u;
                    }
                    return;
                }
                if (d.t === "rl") {
''')
sub('''                    log("Page ready", "info");
''', '''                    log("Page ready", "info");
                    if (readyTab && fromPageFrame && _msgMeta.isTopPageFrame) {
                        readyTab._spaLive = true;
                        try { _sendToFrame(_replyTo, { t: 'gust:spa-sync' }, '*'); } catch { }
                    }
''')
sub('''                if (!_isRetry) resetBlockedRequestCount(initiatorTabId);
''', '''                if (!_isRetry) resetBlockedRequestCount(initiatorTabId);
                { const navigating = tabs.find(t => t.id === initiatorTabId); if (navigating) { navigating._spa = null; navigating._spaLive = false; } }
''')
sub('''            function updateNav() {
                $("back").disabled = histIdx <= 0;
                $("fwd").disabled = histIdx >= hist.length - 1;
''', '''            function spaStep(n) {
                const s = getActiveTab()?._spa;
                return !!s && /^https?:/i.test(pageUrl || '') && s.i + n >= 0 && s.i + n < s.n;
            }
            function updateNav() {
                $("back").disabled = histIdx <= 0 && !spaStep(-1);
                $("fwd").disabled = histIdx >= hist.length - 1 && !spaStep(1);
''')
for btn, n in (('back', '-1'), ('fwd', '1')):
    sub('            $("%s").onclick = () => {\n' % btn, '            $("%s").onclick = () => {\n'
        '                if (spaStep(%s)) { _sendToFrame(frame.contentWindow, { t: "gust:spa-go", n: %s }, "*"); return; }\n' % (btn, n, n))
# the page reports its own title; the host name only covered it up
sub('''                        try {
                            const host = parsed.hostname.replace(/^www\\./, "");
                            setTabTitle(host || "Loading...");
                        } catch { }
                        updateBookmarkButton();
                        if (typeof updatePauseSiteBtn''', '''                        updateBookmarkButton();
                        if (typeof updatePauseSiteBtn''')

# "#" links are steps too: they show in the address bar and Back undoes them
sub('const _locNavigate = (u, rp) => {', '''const _hashGo = h => {
  const before = fakeLoc.href;
  fakeLoc.hash = h;
  if (fakeLoc.href !== before) _spaPush.call(history, null, '', fakeLoc.href);
  window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL: before, newURL: fakeLoc.href }));
};
const _locNavigate = (u, rp) => {''')
sub('''        fakeLoc.hash = du.hash;
        window.dispatchEvent(new HashChangeEvent('hashchange'));''', '        _hashGo(du.hash);')
sub("fakeLoc.hash = v; window.dispatchEvent(new HashChangeEvent('hashchange'));", '_hashGo(v);', 2)
sub('''    fakeLoc.hash = href;
    window.dispatchEvent(new HashChangeEvent('hashchange'));''', '    _hashGo(href);')
sub('''  _spaI = to; _syncFakeLoc(_spa[to]);
''', '''  const before = fakeLoc.href;
  _spaI = to; _syncFakeLoc(_spa[to]);
  if (before !== fakeLoc.href && before.split('#')[0] === fakeLoc.href.split('#')[0])
    setTimeout(() => window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL: before, newURL: fakeLoc.href })));
''')
# leaving a page that changed its own address keeps the steps made inside it
t_old = '{ const navigating = tabs.find(t => t.id === initiatorTabId); if (navigating) { navigating._spa = null; navigating._spaLive = false; } }'
sub(t_old, '''const navToken = (_isRetry && tabs.find(t => t.id === initiatorTabId)?._navToken) || {};
                {
                    const navigating = tabs.find(t => t.id === initiatorTabId);
                    if (navigating) {
                        const steps = navigating._spa?.i > 0 && push && initiatorTabId === activeTabId && /^https?:/i.test(hist[histIdx] || '') ? navigating._spa.list : null;
                        if (steps?.length) { hist.splice(histIdx, 1, ...steps); histIdx += steps.length - 1; }
                        navigating._spa = null; navigating._spaLive = false; navigating._navToken = navToken;
                    }
                }''')
sub("spaTab._spa = { i: d.i | 0, n: d.n | 0 };", "spaTab._spa = { i: d.i | 0, n: d.n | 0, list: Array.isArray(d.list) ? d.list.filter(u => /^https?:/i.test(u)) : [] };")
# a page that forwards after a few seconds did so even when the visitor had moved on,
# and Back bounced forward again
sub('''                                    try { go(new URL(refreshUrl, url).href, true); }
                                    catch (e) { go(refreshUrl, true); }''', '''                                    const fwdTab = tabs.find(t => t.id === initiatorTabId);
                                    if (!fwdTab || fwdTab._navToken !== navToken) return;
                                    let to = refreshUrl;
                                    try { to = new URL(refreshUrl, url).href; } catch (e) { }
                                    const replaces = initiatorTabId === activeTabId && /^https?:/i.test(hist[histIdx] || '');
                                    if (replaces) hist[histIdx] = to;
                                    go(to, !replaces, "GET", null, false, null, initiatorTabId);''')
# tab titles: follow the page after it has loaded, and no "&amp;" in them
sub('if (tabEl) tabEl.textContent = escapeHtml(title);', 'if (tabEl) tabEl.textContent = title;')
sub('''parent.postMessage({ t: 'ready' }, '*');
})();''', '''if (!_spaNested()) {
  let _shownTitle = '';
  setInterval(() => {
    const title = document.title.trim();
    if (title && title !== _shownTitle) parent.postMessage({ t: 'ttl', v: _shownTitle = title }, '*');
  }, 1000);
}
parent.postMessage({ t: 'ready' }, '*');
})();''')
sub('''                if (d.t === "spa") {
''', '''                if (d.t === "ttl") {
                    const titled = tabs.find(t => t.id === srcTabId);
                    if (!titled || !fromPageFrame || !_msgMeta.isTopPageFrame || !titled._spaLive) return;
                    const title = String(d.v || '').slice(0, 300);
                    if (srcTabId === activeTabId) { if (titled.title !== title) setTabTitle(title); return; }
                    titled.title = title;
                    const label = document.querySelector(`.tab[data-tab-id="${titled.id}"] .tab-title`);
                    if (label) label.textContent = title;
                    return;
                }
                if (d.t === "spa") {
''')

# ---------- 2e. pages that fail ----------
# Retrying went on after the visitor had opened something else and pulled the tab back to the
# failed page, or put the error over another tab. A mistyped address took minutes to fail.
ABORTED = 'tabAbortControllers.get(initiatorTabId)?.signal?.aborted'
sub(ABORTED, 'navGone()', 7)
sub('await go(url, false, method, body, true);', 'await go(url, false, method, body, true, referrerURL, initiatorTabId, navOpts);', 2)
sub('''                    // ── Fallback retry logic ──────────────────────────────────
''', '''                    const navGone = () => {
                        const t = tabs.find(t => t.id === initiatorTabId);
                        return !t || t._navToken !== navToken || !!tabAbortControllers.get(initiatorTabId)?.signal?.aborted;
                    };
                    if (navGone()) return;
                    // ask, through the same relay, whether the site's name exists at all
                    let nameMissing = false;
                    try {
                        const name = new URL(url).hostname;
                        if (/[a-z]$/i.test(name) && name.includes('.')) {
                            const r = await queueFetchWithTimeout('https://cloudflare-dns.com/dns-query?type=A&name=' + encodeURIComponent(name), { headers: { accept: 'application/dns-json' } }, PRIORITY.js, 6000);
                            nameMissing = JSON.parse(new TextDecoder().decode(r.buf)).Status === 3;
                        }
                    } catch { }
                    if (navGone()) return;
                    if (nameMissing) e = new Error('DNS: there is no site with this name');
                    // ── Fallback retry logic ──────────────────────────────────
''')
sub("if (!_isRetry && _triggerMatches && !navGone())", "if (!_isRetry && !nameMissing && _triggerMatches && !navGone())")
sub('''                    log("Failed: " + e.message, "err");
                    pendingFrameLoads.delete(initiatorTabId);
''', '''                    log("Failed: " + e.message, "err");
                    pendingFrameLoads.delete(initiatorTabId);
                    if (navGone()) return;
                    if (initiatorTabId !== activeTabId) {
                        const failed = tabs.find(t => t.id === initiatorTabId);
                        failed.title = 'Error';
                        failed.hasError = true;
                        renderTabs();
                        return;
                    }
''')

# a page was given 12 s before other relays were tried for up to a minute: a slow but working site never showed
sub("useFastFailover ? 12000 : requestTimeoutMs", "isNavigationFetch ? 20000 : useFastFailover ? 12000 : requestTimeoutMs")

# ---------- 2f. tabs ----------
# a page that finished loading in the background put its title on the tab in front
sub('if (docTitle) setTabTitle(docTitle);', '''if (docTitle && initiatorTabId === activeTabId) setTabTitle(docTitle);
                    else if (docTitle) {
                        const loaded = tabs.find(t => t.id === initiatorTabId);
                        if (loaded) { loaded.title = docTitle; renderTabs(); }
                    }''')
# the cross on the only tab did nothing
sub("if (!tabs.some(t => t.id === tabId) || tabs.length === 1) return;", '''if (!tabs.some(t => t.id === tabId)) return;
                if (tabs.length === 1) { if (pageUrl !== HOME_INTERNAL) go(HOME_INTERNAL); return; }''')

# ---------- 2d. page content ----------
# scripts that only said parent.postMessage(...) were passed over, so embedded frames
# (players, sign-in boxes, widgets) talked to the browser instead of their page
BARE = "/(?:^|[^\\w$.'\"-])(?:top|parent)\\s*(?:\\??\\.|\\[|[!=]==?)|[!=]==?\\s*(?:top|parent)\\b/"
sub("text.indexOf('.top') !== -1 || text.indexOf('.parent') !== -1)", "text.indexOf('.top') !== -1 || text.indexOf('.parent') !== -1 || " + BARE + ".test(text))")
sub("code.indexOf('.parent') === -1 &&", "code.indexOf('.parent') === -1 && !" + BARE + ".test(code) &&")
# a web page whose address ends in .webm, .jpg or .pdf (Wikipedia's File: pages) is a page
sub('''                if (m === 'application/pdf' || ext === 'pdf') return 'pdf';''', '''                if ((m === 'text/html' || m === 'application/xhtml+xml') && !isRawSource(url)) return 'html';
                if (m === 'application/pdf' || ext === 'pdf') return 'pdf';''')

# ---------- 3. name, icon, colours ----------
ROOT = Path(__file__).resolve().parent.parent
ICON = 'data:image/png;base64,' + base64.b64encode((ROOT / 'fluxusxp-logo.png').read_bytes()).decode()
LOGO = '<span class="fluxus-logo"></span>'
rsub(r'<link rel="icon" type="image/svg\+xml" href="[^"]*"', f'<link rel="icon" type="image/png" href="{ICON}"')
sub('<meta name="description" content="GUST: A service worker -less web proxy" />',
    '<meta name="description" content="Fluxus Browser, the web browser of the FluxusXP desktop" />')
rsub(r'<span class="gust-letter-G">G</span>.*?<span class="gust-letter-T">T</span>',
     '<span class="gust-letter-G">F</span><span class="gust-letter-G">L</span><span class="gust-letter-U">U</span>'
     '<span class="gust-letter-U">X</span><span class="gust-letter-S">U</span><span class="gust-letter-T">S</span>')
rsub(r'(">)v4\.0(</span>)', r'\1xp\2')
# the logo on the start page, on new tabs and in the welcome tour
rsub(r'<i class="fas fa-wind gust-icon-anim"[^>]*></i>', '<span class="fluxus-logo gust-icon-anim"></span>')
sub('<i class="fas fa-earth-americas"></i>', LOGO, 2)
sub("icon: '<i class=\"fas fa-wind\"></i>',", "icon: '" + LOGO + "',")
rsub(r'Made with <i class="fas fa-heart"[^\n]*by Nautilus Labs', 'Based on GUST by Nautilus Labs')
sub('window.open("https://github.com/nautilus-os/GUST",', f'window.open("{SOURCE}",')
sub('A fast, private browser by Nautilus Labs.', 'The web browser of the FluxusXP desktop.')
rsub(r'''body: "That's the full tour![^\n]*''',
     '''body: "That's the full tour. Fluxus Browser is built on GUST by Nautilus Labs.",''')
# their community server is not ours to send people to
rsub(r"\n *\{\n *target: '#ntDiscordBtn',.*?\n *\},(?=\n)", '', flags=re.S)
cut('                    <button class="nt-wallpaper-btn" id="ntDiscordBtn"', '                    <button class="nt-wallpaper-btn" id="ntWallpaperBtn"')
rsub(r"createTab\('https://github\.com/nautilus-os'\)", f"createTab('{SOURCE}')", 4)
# sites cannot tell the name, so these stay as a mark in the UI only
s = s.replace('fas fa-wind"></i>', 'fas fa-globe"></i>').replace('"fas fa-wind"', '"fas fa-globe"') \
     .replace('fa-wind gust-icon-anim', 'fa-globe gust-icon-anim') \
     .replace('fa-wind" style="color:#9de5ff;"></i>GUST', 'fa-globe"></i>GUST') \
     .replace('fa-wind" style="color:#9de5ff;"></i><span>GUST', 'fa-globe"></i><span>GUST')
s = s.replace('gust://', 'fluxus://').replace(r'gust:\/\/', r'fluxus:\/\/')

CREDIT = 'The team behind GUST'
sub(CREDIT, '@@TEAM@@')
sub('Based on GUST by', '@@BASED@@')
sub('built on GUST by', '@@BUILT@@')
s = re.sub(r'\bG(?:UST|ust) Browser\b', 'Fluxus Browser', s)
# whole words outside links and identifiers; comment lines keep the original name
lines = s.split('\n')
WORD = re.compile(r"(?<![\w/\-:.@'])(?:GUST|Gust)(?![\w\-/])|(?<=')GUST(?= |')")
for i, line in enumerate(lines):
    if len(line) > 20000 or re.match(r'\s*(//|/\*|\*|<!--)', line):
        continue
    lines[i] = WORD.sub('Fluxus', line)
s = '\n'.join(lines)
sub('@@TEAM@@', 'The team behind GUST, which this browser is a modified version of')
sub('@@BASED@@', 'Based on GUST by')
sub('@@BUILT@@', 'built on GUST by')
sub('<div style="display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--tx2);">\n                                                    <div style="padding-bottom:8px;',
    '<div style="display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--tx2);">\n'
    '                                                    <div style="padding-bottom:8px;margin-bottom:4px;border-bottom:1px solid var(--bd);">Fluxus Browser is free software under the '
    '<a href="LICENSE-AGPL-3.0.txt" target="_blank" rel="noopener" style="color:var(--ac);">GNU AGPL 3.0</a>, with no warranty. '
    f'<a href="{SOURCE}" target="_blank" rel="noopener" style="color:var(--ac);">Source code</a> · '
    '<a href="https://github.com/nautilus-os/GUST" target="_blank" rel="noopener" style="color:var(--ac);">Original GUST</a></div>\n'
    '                                                    <div style="padding-bottom:8px;')

# GUST's light blue accent is written out in many places; follow the skin, or use a readable blue
s = re.sub(r'(?<!-)(color: ?)#9de5ff', r'\1var(--ac, #5b8fe0)', s)
s = re.sub(r'(?<!-)(color: ?)#facc15', r'\1var(--warn, #facc15)', s)
s = re.sub(r'(?<!-)(color: ?)#38bdf8', r'\1var(--ac, #38bdf8)', s)
rsub(r'(<div class="skin-tile-name">)<i class="fas fa-globe"[^>]*></i>', r'\1' + LOGO)
s = re.sub(r'rgba\(157, ?229, ?255', 'rgba(91,143,224', s)
rsub(r"(const WALLPAPER_GRADIENTS = \[\s*)", r"\1'radial-gradient(900px 500px at 15% 10%, #91b1ee, #5a7edc 70%)',\n                ")

err = Path(__file__).with_name('classic-error.css').read_text(encoding='utf-8')
start = s.index('<title>Error - ')
end = s.index('    </style>\n</head>', start) + len('    </style>\n')
s = s[:end] + "    ${document.documentElement.dataset.skin ? '' : `<style>\n" + err + "</style>`}\n" + s[end:]

css = ''.join(Path(__file__).with_name(n).read_text(encoding='utf-8') for n in ('classic-gray.css', 'classic.css')).replace('@@LOGO@@', ICON)
# after GUST's own style sheets, so it wins without !important
at = s.index('</head>\n\n<body>\n    <noscript>')
s = s[:at] + '<style id="fluxusTheme">\n' + css + '    </style>\n' + s[at:]

NOTICE = f'''<!doctype html>
<!--
  Fluxus Browser, a modified version of GUST (https://github.com/nautilus-os/GUST).
  GUST is copyright (C) Nautilus Labs and contributors. Modified for FluxusXP, first on 2027-01-01.
  Licensed under the GNU Affero General Public License v3.0, without any warranty:
  see LICENSE-AGPL-3.0.txt. Source and the list of changes: {SOURCE}
  (tools/build-browser.py).
-->'''
if not s.startswith('<!doctype html>'):
    sys.exit('unexpected start of file')
s = NOTICE + s[len('<!doctype html>'):]

left = re.findall(r'aiBtn|aiSidebar|aiassistant|settingsAi|pollinations', s)
if left:
    sys.exit(f'assistant code left behind: {sorted(set(left))}')
open(out, 'w', encoding='utf-8').write(s)
print(f'{out}: {len(s.encode()):,} bytes')
