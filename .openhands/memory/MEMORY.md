# Project memory

## Repo (2026-12-31)
- `index.html` — the app: **v1.1.0 "FluxusXP"**, a Windows XP desktop in an obsidian palette. ~875 KB, single file, unminified, no build step; edit it directly.
- The modular sources live only in `/tmp/xp` and are ephemeral: `b.css`, `c1_icons.html`, `c2_body.html`, `config.js`, `e_core.js`, `f_shell.js`, `k_prefs.js`, `g_apps.js`, `h_store.js`, `i_media.js`, `j_boot.js`, `fmhy.b64`, `build.py` (`python3 build.py` writes the repo file). If the dir is gone, edit the HTML.
- `build.py` injects the version and prepends the changelog entry by string replacement, so `config.js` still says `0.14.0` on disk — change both when releasing.

## FluxusXP shell (v1.1.0, PR #2, branch `obsidian-xp`)
- `WM` over `.win[data-id]`; `openApp(id, arg)` (arg = CP section or media tab), `openGame(src,title,entry)`, `openGameEntry`. `balloon()`, `ctxMenu()`, `askBox()` (`dialog:true` hides min/max/grip). Apps: `steam`, `files`, `store`, `bin`, `cp`, `media`, `fmhy`.
- Taskbar mirrors `WM.wins`; grouping key is `appKeyOf` — `app:steam`→`steam`, `play:…`→`play`, `bw:…`→`bw`. `play` groups label themselves "Games (n)".
- Catalogue: `CAT.list/map/byStash`, 6,360 folded titles from 13,145 raw entries over 11 stashes; `entry.idx` is the ingest order and drives the "recently added" sort.
- Frame shell: jsDelivr serves `.html` as `text/plain` + nosniff, so a plain `iframe src` shows source. Fetch → inject `<base>` → srcdoc. Never revert to a plain iframe; a failed fetch calls `markDead(url)`.
- Preferences: one `PREF` object under `oxp.pref`; `setPref(k, v)` → `applyPrefs()` → repaints every window through its `win.repaint` hook (Steam, Files, CP define one). Window geometry lives in `oxp.geo`, keyed by app key, skipped for `noGeo` dialogs.
- `buildCP` needs `win.reopen(section)`; without it `openApp('cp','storage')` just refocuses the old window. The same trap bit `buildSteam` (it ignored its `'lib'` arg) — both honour it now.
- Keys: one document `keydown` handler in `e_core.js` (launcher, boss key, Alt+Tab, F5). CP sections: appearance, desktop, windows, search, keys, taskbar, apps, system, storage, whatsnew, credits, about.
- QA rig: `python3 -m http.server 12000` in the repo root, playwright with `/usr/bin/chromium --no-sandbox --enable-unsafe-swiftshader`, wait ~6 s for the shelves to fold; `file://` also works (jsDelivr sends `*` CORS). The 2.5 s library interval must not repaint the body (it resets scroll and search focus). Check 390×844, 1024×768, 1440×900, 1920×1080.
- External noise: some ports throw inside their own frame (slope's `UnityLoader is not defined`, a Unity game's `e is not defined`). Frame errors surface as page errors — read the stack before blaming the app.

## Gameports shelf
- 87 entries sourced from `gays-studio/web-port-list`; `url` is always the build's own `index.html` on jsDelivr. Covers `covers/gameports/<id>.jpg` (640×360) are the game's own key art, never an in-game frame — best source is the Steam capsule `.../steam/apps/<appid>/capsule_616x353.jpg`.
- jsDelivr serves a **stale** copy for a cover path that already existed; new files are fine. Purge per file: `curl https://purge.jsdelivr.net/gh/orion222222/Fluxus@main/covers/gameports/<id>.jpg`.
- Keep three counts in sync when the shelf changes: the shelf `desc:`, `STASH_COUNTS.gameports`, the changelog line.
- Playability bar: a port counts only when the player shows a menu, title screen or first-run prompt. Splashes, download bars and black canvases do not count. Unity/Godot ports that stream their own payload work; single files over 20 MB do not.

## Player/frame constraints
- Blob frames inherit the app `<meta>` CSP: `base-uri 'self' https:` is required — `'none'` breaks the injected `<base>` and every relative asset 404s.
- jsDelivr refuses files over 20 MB, so fat `.wasm`/`.data` builds never boot; `raw.githubusercontent.com` is no fallback (`text/plain` + nosniff blocks JS/CSS).
- Ports needing COOP/COEP (`SharedArrayBuffer`, .NET/Blazor) cannot run from a static host.

## Media hosts (m0vies)
- Host contract for the Movies tab: `/tmdb/3/*`, `/timg/t/p/w342/*`, `/anilist` (GraphQL), `/acover*`, `/m.html`, `/movies.html`. `MV_HOSTS` = zaka.xx.kg, itcode.vip, itcode.fyi; requests walk the list until one answers. Player routes: `/m.html?type=movie&id=`, `type=tv&s=&e=`, `type=anime&ep=`.

## FluxusXP (branch `obsidian-xp`, PR #2)
- `index.html` (~6.5k lines) is a Windows XP shell in an obsidian palette: boot splash, desktop icons, `WM` window manager, taskbar + Start + tray, and apps `steam`/`files`/`store`/`bin`/`cp`/`notepad`, plus `openMedia`, `openWiki`, `openBrowserWin`, `openGameEntry`.
- Version + changelog live in `CONFIG.version` / `CONFIG.changelog` at the top of the file; every release adds an entry there and the Control Panel *What's new* section renders the array.
- Shell contract that must not regress: `html,body{height:100dvh}`, body flex column, `#desk` grows, `#taskbar` fixed size. Window max stops above the taskbar.
- Data: `CONFIG.stashes` (11), `CAT` (folded catalogue: 13,151 listings -> 6,365 titles), `PREF` (prefs, `savePref`), `ST` (device state), `NOTES`, `ST.collections`.
- Catalogue folding is keyed on `normKey(name)`; `PREF.dupMode==='raw'` gives each listing its own key. Stash entries carry `.name`, folded entries `.title` — always use both when sorting.
- Themes are live, not bundled: `THEME_CDN` = `cdn.jsdelivr.net/gh/orion222222/Themes4Fluxus@main`, listing from `data.jsdelivr.com/v1/packages/gh/...@main?structure=flat` (CORS ok, gives name+hash+size). `THEMES` holds `{walls, logos}`; `ST.wall` is `0..2` or `'theme:/backgrounds/x.png'`, `ST.logo` a `favicons-logos/` path, both with a `*Url` twin holding the hash-signed URL. Lore: `2026-12-31.md`.
- Photo walls need `body[data-wall="theme"]` to hide `#desk::before`/`::after` (the glows and the horizon SVG) and show `<div id="scrim">`; the Start menu rebuilds on open, so the logo avatar lives in `renderStart()`'s markup, not only `paintLogo()`.
- QA: serve on port 12000, drive with `/tmp/qa/*.py` (playwright + `/usr/bin/chromium --no-sandbox --enable-unsafe-swiftshader`).

## FluxusXP (this repo, `index.html`, branch `obsidian-xp`, PR #2)
- One file, no build. Storage prefix `oxp.` via `store` (get/set/del/wipe). Serve `python3 -m http.server 12000`; QA with `/usr/bin/chromium --no-sandbox --enable-unsafe-swiftshader`.
- Deep links: `#/app:<id>|<arg>` and `#/play:<key>`. `syncHash()` uses `replaceState` (no history entries), so routing needs an explicit `hashchange` listener — added in 1.3.1 along with a `play:` retry while `CAT.list` is empty.
- `?safe=1` must wipe `oxp.*` **before** `const ST` reads storage, otherwise boot restores the old settings. It now sits at the top of the script.
- `ST.wall` is `0..2` or `'theme:/backgrounds/x.png'`; anything that does arithmetic on it must go through `Number()` (a string wall made `(ST.wall+1)%3` NaN and blanked the desk).
- Backups (`backupDump`/`restoreBackup`) must round-trip `wall` (string or number) and `logo`, not just numbers.
- `gameCtx(g)` is the one card menu — bind it to every card surface (`[data-azg]`, `[data-tile]`, `[data-card]`), not just My Files.
- Version + changelog live in `CONFIG` (`version`, `changelog[]` with `['new'|'fix', text]`); About and `cmd ver` must read `CONFIG.version`.
- CP markup: sections render into `#wins .cp-main`; nav is a `nowrap` scroll row. Files toolbar sort is `#exSort`. Pins are `ST.pinned`.
- GIF writer (`wpLzw` in `index.html`): the code width must follow the *decoder's* table — `width = min s with (clear+1+emitted) < 1<<s`, reset `emitted` on every clear. Growing it from the encoder's own dict count shifts every later code. GCE is 9 bytes (`21 F9 04 04 dlo dhi 00 00`).
- Wallpapers: `WP.items` metadata in localStorage, blobs in IndexedDB `oxp-wallpapers` store `files` (keyPath id, record {id, blob}); `ST.wall = 'wp:<id>'`, layer `#wp` under `#desk`. `wpWipeAll()` must be called from every wipe path.
- Cover art for a port = official store art: fetch `cdn.akamai.steamstatic.com/steam/apps/<appid>/{library_hero.jpg,logo.png,capsule_616x353.jpg}` and composite the transparent logo over the blurred hero (960×540 JPEG q88). App ids come from `store.steampowered.com/api/storesearch?term=` — no key. Wikipedia `pageimages` returns nothing for non-free box art, SteamGridDB needs a key, and most port repos ship no `<img>` at all, so Steam is the only dependable source.
- Threaded ports (`threads: true`) hand off to a popup because shared memory needs a top-level page. That only helps hosts that send `text/html` (truffled.lol yes; jsDelivr sends `text/plain`, so a popup there shows raw source — threaded jsDelivr ports are unfixable).
- Catalog is in `index.html` → gameports stash `games: [{id,name,author,desc,url,cover,size}]`; counts to keep in step: the `desc:` word ("Ninety-four ports…"), `STASH_COUNTS`, and the changelog. Covers live at `covers/gameports/<id>.jpg` and only resolve once pushed to `main`.
- Push needs the token in the URL: `GIT_TERMINAL_PROMPT=0 git push https://x:$GITHUB_TOKEN@github.com/orion222222/Fluxus.git obsidian-xp` (no credential helper is configured).

## YouTube window and game tabs (v1.5.0)
- `app:youtube` (`buildYouTube`, shown to people as FluxTube) frames a TypeType server: `TT_DEFAULT`, or the person's own address in `PREF.ttUrl`. Check `x-frame-options` on a new server before blaming the window; the public `watch.typetype.video` refuses framing.
- Game "Open in tab" goes through `openGameTab()`: a blank tab plus `mountFrame`. Never point a tab straight at a jsDelivr `.html`, it shows as text. Threaded ports are the exception and open at top level.

## Port repairs (v1.8.1)
- `portShim()` in `index.html` is injected as source text into every port by `injectBase()`. It fixes the `about:srcdoc` address, retries files jsDelivr refuses (over 20 MB) on `raw.githack.com`, and wraps cross-origin workers.
- Catalogue entries can carry `big: [files over 20 MB]`, `lfs: [files in Git LFS]`, `patch: [[from, to]]` and `threads: true, isolate: true`. This replaces the older notes that fat files and threaded jsDelivr ports cannot run.
- `isolate` ports open in `port.html`; `_headers` gives it COOP/COEP on Cloudflare. A plain `python3 -m http.server` does not send those headers.

## Installed games and the desktop (v1.10.0)
- A game counts as installed while a `kind:'game'` shortcut for it is in `ST.pinned` (`installedGame(key)`). `openGame()` is the gate: installed goes to `playGame()`, anything else to `getGame()` (where to, download, finish). Never call `playGame()` from a list; only the desktop icon and the finish screen do.
- The person asked on 2027-01-01 for no checkout, prices or "buy" wording, because people could think they are paying. The button says "Add to desktop". The download size and speed are for show.
- `ST.pinned` is flat. `it.in` names the folder (`fold:…`), `it.c`/`it.r` the grid cell, used only when `PREF.iconSort` is `free`. A shortcut whose folder is missing shows on the desktop.
- Icon size in the stylesheet and `GRID.w`/`GRID.h` in `layoutDesktop()` must agree.
- Keep `pointer-events:none` on `.ico .g`: a picture that takes the press starts the browser's image drag and cancels ours.

## Fluxcraft (v1.11.0)
- `fluxcraft/` is a build output: `python3 tools/build-fluxcraft.py "<single-file client>.html"` moves the built-in asset pack to `assets.epk` and renames the client. Never commit the single file; over 25 MB breaks the Cloudflare deploy, over 20 MB is refused by jsDelivr.
- The catalogue entry loads it from jsDelivr (`@main`), so it also works when `index.html` is pasted alone. It answers only once the files are on `main`.
- Fluxcraft's own storage keys keep the old `fluxusxp_` prefix on purpose, so saved settings survive an update.
- From a saved file or a sandboxed editor, `navigator.getGamepads()` throws and Eaglercraft exits to a black screen. `portShim()` answers with an empty list instead. Always test ports from `file://` too, not only over http.
- Steam's home page shows only the six biggest stashes, so Fluxcraft has its own `From Fluxus` row in `lcHome()`.
