# Fluxus

One artifact: **`index.html`**, a single self-contained HTML file. Source lives in
`src/`, and `npm run build` regenerates the artifact from it.

## The rule

`index.html` at the repo root is generated. Change `src/**`, then `npm run build`.
Never hand-edit `index.html` — the next build overwrites it. If a fix has to go
straight into the artifact, port it back into `src/` in the same session.

## Commands

- `npm install` — once
- `npm run dev` — Vite dev server on :5173, HMR, native ES modules
- `npm run build` — writes `dist/index.html`, then copies it to `./index.html`

## What the build guarantees

The artifact has to stay one file with nothing external, so the build fails rather
than shipping a broken shape. `scripts/build.mjs` checks that the payload is in the
DOM, that CSS and JS were inlined, that no `/assets/` reference survived, that the
artifact is not suspiciously small, and that the app script did not end up in
`<head>`.

Three details are load-bearing and easy to undo by accident:

- **Inlining is done by hand, not by a plugin.** CSS and JS are read from `dist/`
  and spliced in, so the artifact's shape stays predictable.
- **The app script goes last in `<body>`.** Vite hoists the entry script into
  `<head>`; a module there would still be deferred, but the artifact ships a
  classic `<script>`, which would run before the body exists and render nothing.
- **`</script` inside the bundle is escaped to `<\/script`.** Otherwise the HTML
  parser ends the inline block early and the rest of the code becomes page text.

The wiki payload is 550 KB of base64 that must be in the DOM at load, because the
launch copy clones the document. It is therefore injected as
`<script type="text/plain" id="fmhy-payload">` at build time, not bundled into the
JS and not imported at runtime.

## Layout

| path | what |
| --- | --- |
| `src/index.html` | shell: head, static body markup, `<!--FMHY_PAYLOAD-->`, entry script |
| `src/styles.css` | all CSS, imported by `main.js` |
| `src/main.js` | all JS — one module today, to be split by feature |
| `src/data/fmhy-payload.txt` | the wiki payload |
| `scripts/build.mjs` | build, inline, verify |

## Constraints that come from the product

- The site must run from `file://`, `about:blank` and `blob:`, so nothing may be
  fetched at runtime to boot — no module imports, no code splitting, no assets.
- Vite is pinned to 6.x on purpose: Vite 8 bundles with rolldown, which strips
  ordinary `//` and `/* */` comments, and the single file is meant to stay
  readable and diffable.
- Changes ship only if behaviour matches: compare the artifact against the previous
  single file with a DOM probe (dock count, home title, node count, route renders,
  payload length), not by eyeballing the page.

## Deploying

`Dockerfile` builds `src/` into the artifact and hands it to unprivileged nginx;
nothing runs in the container but the web server. On Northflank: build type
**Dockerfile**, port **8080**, health check path **`/`**. The container listens on
`$PORT` (default 8080), so a different port only needs the env var.

`docker build -t fluxus . && docker run -p 8080:8080 fluxus`

Two things that bit us here, so keep them: the template's mode (`COPY --chmod`)
because the context is not always world-readable while the server runs as uid 101,
and the IPv4-only `listen` because a namespace without an IPv6 stack refuses to
bind `[::]` and the container exits.

### Pointing the YouTube tab at TypeType

TypeType is a whole app, not a widget: a web client plus a server that resolves the
streams, history and playlists. The server is not optional and cannot be faked by a
static file, which is why this project only ever frames a real instance.

Set `TT_URL` to one:

```
docker run -p 8080:8080 -e TT_URL=https://watch.example.com/api fluxus
```

With or without the trailing `/api` — nothing is proxied, so only the front door
matters. The entrypoint writes it to `/tmp/tt-config.json` (served by an exact-match
location, because the html directory is root-owned and the server runs as uid 101),
and the tab reads it at start so a deploy opens on its own instance without anyone
typing anything.

The tab frames the instance (`TT_DEFAULT` in `src/main.js` is a live one), and "New
tab" creates a window at about:blank and sends it there afterwards — no referrer,
its own storage origin, and `opener` severed before the jump.

The public instance, `watch.typetype.video`, answers `x-frame-options: DENY` and
cannot be framed at all; a self-hosted stack (like `code.run` deployments) sets no
such header. If a future default refuses framing, the frame will stay blank — check
the header before blaming the tab.

There is also a self-hosted copy of the client. `src/assets/typetype.svg` carries it
packed (gzip in base64) and is served as `/typetype.svg`; the build unpacks the same
payload to `dist/typetype.html`, and the tab's `Client` button frames that, not the
svg.

Frame the page, not a blob. A blob document cannot navigate: the client builds link
hrefs from `location.pathname`, which inside a blob is the object URL's UUID, so
every click left the app and came back as a request for `/3f9c...` that nothing
serves. Served as a real path with its router in hash mode, its links are
`/typetype.html#/watch?...` — same path, hash only, nothing reloads.

The router mode is one token in the client: `a_=!i_`, where `i_` means "the protocol
is http(s)". The build rewrites it to `a_=!0` and fails loudly if the token is gone,
so a new client cannot silently ship a tab whose links escape. If the client ever
regrows a link that is a bare path (`/login?redirect=...` is one), nginx answers it
with a 302 to `/typetype.html#<path>`; that list is the client's router table.

The client still needs the server for search and playback. Two things make that work:
`/api` proxied from this origin (see `docker/entrypoint.sh`), and inside a blob frame
an absolute `<base>` — a blob has no path, so `fetch('/api/x')` fails with "Failed to
parse URL" and no request is ever sent.

Games follow the same rule from the other side: `blankWindow()` opens about:blank and
`openGameWindow()` writes the game into it. Nothing may build a new-tab address from
`location.href` — this build is often previewed inside an editor, and there that
address is the editor, which is exactly how "open in new tab" used to reopen it.

To run one: the project's own stack, `scripts/install-stack.sh` in
`github.com/TypeType-Video/TypeType`. Do not vendor its web client here; a previous
attempt did exactly that, spent 16 MB on a copy that needed a hand patch to route
from a subpath, and still could not search without the server.
