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
