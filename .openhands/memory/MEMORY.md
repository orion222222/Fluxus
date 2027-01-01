## Artifacts in the repo (2026-12-31)
- `index.html` — the app, v1.0.0 "Obsidian XP": a Windows XP desktop in an obsidian palette, ~830 KB, single file, unminified, no build step. Edit directly; there is no source tree in the repo (the modular build parts lived in `/tmp/xp` and are gone).
- `site.html`, `typetype.html`, `covers/` — untouched extras from earlier work.

## Obsidian XP shell (v1.0.0, PR #2, branch `obsidian-xp`)
- Shell: `WM` window manager over `.win[data-id]`; `openApp(id, arg)` (arg = Control Panel section or media tab), `openGame(src, title, entry)`. Desktop icons `.ico[data-id="app:steam"|"g:<key>"]`. Taskbar mirrors `WM.wins`; `paintMini()` draws the media mini player. Balloons via `balloon(title, msg)`.
- Catalogue: `CAT.list`/`CAT.map`/`CAT.byStash`, `CAT.total` = 6,360 folded titles from 13,145 raw entries over 11 stashes; `normKey`, `stashName(id)`, `plural(n,w)`. App ids: `steam`, `files`, `store`, `bin`, `cp`, `browsers`, `media`.
- Frame shell: jsDelivr serves `.html` as `text/plain` + nosniff, so a plain `iframe src` shows source. Games/tools are fetched, re-based with an injected `<base>` and rendered as blob/srcdoc. Never revert to plain iframe.
- Accent default is Fluxus vermilion (`<html data-accent="fluxus">`, `--acc:#F4652A`); violet/steel/emerald/crimson are `[data-accent=…]` overrides. Control Panel: appearance, desktop, system, whatsnew, credits, about — the 67-entry `CONFIG.changelog` and the shelf credits stay in the build through these.
- QA rig: `python3 -m http.server 12000` in the repo root; playwright with `/usr/bin/chromium --no-sandbox --enable-unsafe-swiftshader`; wait ~6 s for shelves to fold; `file://` works too (jsDelivr sends `*` CORS). The 2.5 s library interval must not repaint the body (resets scroll + search focus).

## Fluxus app facts
- Serve `python3 -m http.server 12000`, open `http://localhost:12000/index.html#/<route>?detached=1`. `?detached=1` must sit inside the hash or the launch chooser covers the page. `#view` runs a transform animation, so a `position:fixed` child of `#view` is sized to `#view` — overlays belong under `<body>`.
- Sections: home, games, browser, youtube, movies, music, tools, fmhy, settings, credits. `NAV` ~line 3110, switch inside `render()` ~line 6300.
- Icons are `<symbol id="i-*">` in one sprite (`i-film` added). Poster cards: `.jk-*` (Jikan) and `.mv-*` (Movies) share rules. Storage = `store` (`st4.` prefix).
- YouTube tab: modes `embeds` / `server` / `build`; needs a TypeType `/api` server, static hosting can't boot the cdn build.

## Community ports shelf (gameports)
- Shelf lives in the `gameports` loader, entries `{ id, name, author, desc, url, cover, size }` sorted by id, sourced from `gays-studio/web-port-list` (`readme.md`, one markdown table line per game); `url` is always the build's own `index.html` on jsDelivr, never a repo page. 87 entries as of 0.13.9.
- Covers: `covers/gameports/<id>.jpg` (640x360 JPEG) referenced as `https://cdn.jsdelivr.net/gh/orion222222/Fluxus@main/covers/gameports/<id>.jpg`.
- Covers are the game's own key art / logo, never an in-game frame. Best source is the Steam capsule: `https://cdn.akamai.steamstatic.com/steam/apps/<appid>/capsule_616x353.jpg`; appid lookup via `https://store.steampowered.com/api/storesearch/?cc=us&l=en&term=<name>`. Key out the flat background and paste onto a dark card for logos on white.
- **jsDelivr serves a stale copy for any cover path that already existed** (new files are fine). After pushing changed images, purge each one: `curl -s -o /dev/null https://purge.jsdelivr.net/gh/orion222222/Fluxus@main/covers/gameports/<id>.jpg`, then md5-compare local vs CDN.
- Counts to keep in sync: `desc:` on the shelf entry ("Seventy-nine ports ..."), `STASH_COUNTS.gameports`, and the changelog line. The "N GAMES" chip reads the array length, so it is right once the blurb matches.
- Port survival check: open `#/play/gameports/<id>?detached=1`, wait 60-150 s, screenshot. Known dead patterns: Worker CORS (jsDelivr), 403 on asset fetch, "no longer maintained", COOP/COEP/SharedArrayBuffer (Godot, .NET), Unity build over 20 MB per file, "Cannot open resource pack 'index.pck'".
- Unity/Godot ports that stream their own payload (Inscryption ~1.5 GB, Peaks of Yore ~1.7 GB) *do* work from jsDelivr because the bytes come from the repo's own fetcher, not from a single >20 MB CDN file. A "Download options" / "PRESS TO START" / "LOADING .. MB" screen counts as alive; click it once during the test to prove it advances.
- Release history: 0.13.4 shipped 26 ports, 0.13.5 shipped 52, 0.13.6 shipped 65, 0.13.7 reworked covers and settled at 79 (dropped 9 dead builds, added 6 live ones), 0.13.8 added 6 heavies for 85, 0.13.9 cut the three that never left a loader and added 5 that reach a menu (Hotline Miami, Papers Please, Granny, Plague Inc, Getting Over It) for 87.
- Playability bar (learned the hard way at 0.13.9): a port counts only when the player shows a menu, title screen or first-run prompt. Splashes, download bars and black canvases do not count.
- Tried and rejected at 0.13.9, do not re-add without retesting: Inscryption (black canvas), Silksong (launcher frame-blocked), Stardew Valley (stuck caching), Mindustry (landing page), Post Void (SW cannot register), OMORI (canvas never draws), Human Fall Flat (stuck at 0%), Gang Beasts (Unity logo forever), Nidhogg (black canvas).
- Tried and rejected at 0.13.8, do not re-add without retesting: Half-Life (`Pixelsuft/hl` — the Xash launcher's Start reloads and the frame then displays the index.html *source*), Half-Life 2 (`AlexBoops/half-life-2-port` — "ENGINE INTERCEPT FAULT / Script error"), Terraria (`MercuryWorkshop/terraria-wasm` — page shows the raw `<?if (process.env...` template), Celeste 64 (`MercuryWorkshop/Celeste64` — blank white), ULTRAKILL (`monoxide.dev` now serves a Cedarwood school district site).

## Player/frame constraints (learned 2026-12-30)
- Blob frames inherit the app's `<meta>` CSP. `base-uri 'none'` blocked the `<base>` the player injects, so every relative asset path resolved to the app origin and 404ed. The meta now reads `base-uri 'self' https:` — do not tighten it back.
- jsDelivr refuses files over 20 MB, so Unity/GameMaker ports that ship a fat `.wasm`/`.data` never boot from the CDN; `raw.githubusercontent.com` is no fallback (serves `text/plain` + nosniff, so JS/CSS are blocked).
- Ports that need COOP/COEP (`SharedArrayBuffer`, .NET/Blazor) cannot run from a static host. Test every card in the player before shipping: open `#/play/gameports/<slug>?detached=1`, wait ~20 s, screenshot.

## Movies page (added to Fluxus 2026-12-24)
- `renderMovies` + `MV` state; TMDB for films/shows, AniList for anime, grid/detail painted locally; playback frames `<host>/m.html` via `mvShell()` under `<body>`, closed by its own back button, Escape, or a `{zk:'m-close'}` postMessage.
- Host contract (one address for everything): `/tmdb/3/*`, `/timg/t/p/w342/*`, `/anilist` (GraphQL), `/acover*`, `/m.html`, `/movies.html`. `MV_HOSTS` = zaka.xx.kg, itcode.vip, itcode.fyi — requests walk the list until one answers; a custom host lives in `st4.mv.src` behind the Source button.
- The remote "m0vies" app is the source of those routes: `/m.html?type=movie&id=`, `type=tv&s=&e=`, `type=anime&ep=`. Its Movies tab in `exported (17).html` is only `LOCAL.movies='/movies.html'`; APPBASE comes from the `zaka13alt/assets2026` host list.

