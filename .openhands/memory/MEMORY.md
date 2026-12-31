# Project memory

## Artifacts in the repo (both present again, as of 2026-12-24)
- `exported (5).html` — Fluxus app, ~1.17 MB single file (inline CSS + two inline `<script>` blocks, `CONFIG.version`/`changelog`, hash router). Edit directly, no build step.
- `exported (17).html` — 121 KB ByteSchool site with an appended overlay: `#vw`/`#vwf` + `window.__ZL` (base64, 82 KB fake "new tab" desktop) + obfuscated loader that blob-loads the desktop over the whole page. Details: `2026-12-24.md`.

## Fluxus app facts
- Serve `python3 -m http.server 12000`, open `http://localhost:12000/exported%20(5).html#/<route>?detached=1`. `?detached=1` must sit inside the hash or the launch chooser covers the page. `#view` runs a transform animation, so a `position:fixed` child of `#view` is sized to `#view` — overlays belong under `<body>`.
- Sections: home, games, browser, youtube, movies, music, tools, fmhy, settings, credits. `NAV` ~line 3110, switch inside `render()` ~line 6300.
- Icons are `<symbol id="i-*">` in one sprite (`i-film` added). Poster cards: `.jk-*` (Jikan) and `.mv-*` (Movies) share rules. Storage = `store` (`st4.` prefix).
- YouTube tab: modes `embeds` / `server` / `build`; needs a TypeType `/api` server, static hosting can't boot the cdn build.

## Community ports shelf (gameports)
- Shelf lives in the `gameports` loader: 52 entries `{ id, name, author, desc, url, cover, size }` sourced from `gays-studio/web-port-list` (raw `webports.json`/`data.json`); `url` is always the build's own `index.html` on jsDelivr, never a repo page.
- Covers: `covers/gameports/<slug>.jpg` (640×360 JPEG), referenced as `https://cdn.jsdelivr.net/gh/orion222222/Fluxus@main/covers/gameports/<slug>.jpg`, so a new cover only renders after it is pushed to `main`.
- Counts to keep in sync when the shelf changes: `desc:` on the shelf entry, `STASH_COUNTS.gameports`, and the changelog line.
- Release history: 0.13.4 shipped 26 ports, 0.13.5 shipped 52 (commit bf4a3f9).

## Player/frame constraints (learned 2026-12-30)
- Blob frames inherit the app's `<meta>` CSP. `base-uri 'none'` blocked the `<base>` the player injects, so every relative asset path resolved to the app origin and 404ed. The meta now reads `base-uri 'self' https:` — do not tighten it back.
- jsDelivr refuses files over 20 MB, so Unity/GameMaker ports that ship a fat `.wasm`/`.data` never boot from the CDN; `raw.githubusercontent.com` is no fallback (serves `text/plain` + nosniff, so JS/CSS are blocked).
- Ports that need COOP/COEP (`SharedArrayBuffer`, .NET/Blazor) cannot run from a static host. Test every card in the player before shipping: open `#/play/gameports/<slug>?detached=1`, wait ~20 s, screenshot.

## Movies page (added to Fluxus 2026-12-24)
- `renderMovies` + `MV` state; TMDB for films/shows, AniList for anime, grid/detail painted locally; playback frames `<host>/m.html` via `mvShell()` under `<body>`, closed by its own back button, Escape, or a `{zk:'m-close'}` postMessage.
- Host contract (one address for everything): `/tmdb/3/*`, `/timg/t/p/w342/*`, `/anilist` (GraphQL), `/acover*`, `/m.html`, `/movies.html`. `MV_HOSTS` = zaka.xx.kg, itcode.vip, itcode.fyi — requests walk the list until one answers; a custom host lives in `st4.mv.src` behind the Source button.
- The remote "m0vies" app is the source of those routes: `/m.html?type=movie&id=`, `type=tv&s=&e=`, `type=anime&ep=`. Its Movies tab in `exported (17).html` is only `LOCAL.movies='/movies.html'`; APPBASE comes from the `zaka13alt/assets2026` host list.

