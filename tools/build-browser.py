#!/usr/bin/env python3
"""Build browser.html (Fluxus Browser) from GUST's index.html.

    git clone https://github.com/nautilus-os/GUST
    python3 tools/build-browser.py GUST/index.html browser.html

GUST is (C) Nautilus Labs and contributors, AGPL-3.0. browser.html is a modified
version under the same licence (see LICENSE-AGPL-3.0.txt). What this script changes:
  * the AI assistant is taken out; it lives in ai.html as its own app
  * name, icon, colours and links are ours; the credits stay
  * the self-updater is off, because it would put plain GUST back over this file
  * the nearby / watch party feature connects when its panel is opened, not at start
  * a page can be opened from the desktop (#open=<url> or window.fluxusOpen)
Every edit must match, so a GUST update that moves something stops the build.
"""
import re, sys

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
ICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='10' "
        "fill='%23F4652A'/%3E%3Cpath d='M2 12h20M12 2c-7 6-7 14 0 20 7-6 7-14 0-20' fill='none' stroke='%23fff' stroke-width='1.6'/%3E%3C/svg%3E")
rsub(r'<link rel="icon" type="image/svg\+xml" href="[^"]*"', f'<link rel="icon" type="image/svg+xml" href="{ICON}"')
sub('<meta name="description" content="GUST: A service worker -less web proxy" />',
    '<meta name="description" content="Fluxus Browser, the web browser of the FluxusXP desktop" />')
rsub(r'<span class="gust-letter-G">G</span>.*?<span class="gust-letter-T">T</span>',
     '<span class="gust-letter-G">F</span><span class="gust-letter-G">L</span><span class="gust-letter-U">U</span>'
     '<span class="gust-letter-U">X</span><span class="gust-letter-S">U</span><span class="gust-letter-T">S</span>')
rsub(r'(">)v4\.0(</span>)', r'\1browser\2')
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

# GUST's light blue accent is written out in many places; ours is the desktop's orange
s = s.replace('#9de5ff', '#f4652a').replace('#70d4ff', '#ff9160')
s = re.sub(r'rgba\(157, ?229, ?255', 'rgba(244,101,42', s)

# the desktop's dark panels and orange accent, for the default skin only
THEME = '''
    <style id="fluxusTheme">
        html:not([data-skin]), html[data-skin=""] {
            --bg0: #08080b; --bg1: #111116; --bg2: #181820; --bg3: #252531; --bg-elevated: #14141b;
            --bd: #3a3a48; --bd2: #4a4a5a; --tx: #e4e4ec; --tx2: #b4b4c4; --tx3: #8a8a9e;
            --ac: #f4652a; --ac2: #ff9160;
            --radius-sm: 4px; --radius-md: 5px; --radius-lg: 8px;
            --ui: Tahoma, 'Segoe UI', Arial, sans-serif;
        }
    </style>'''
sub('    <style id="skinStyles">', THEME.lstrip('\n') + '\n    <style id="skinStyles">')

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
