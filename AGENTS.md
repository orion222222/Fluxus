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

### Giving the YouTube tab a TypeType server

Set `TT_API` to a TypeType server. With or without the trailing `/api` — a bare
origin gets `/api` appended, because that is the form people paste:

```
docker run -p 8080:8080 -e TT_API=https://watch.example.com/api fluxus
```

`docker/entrypoint.sh` then renders the config: `/api/` proxied to that upstream,
`/tt.html` serving the vendored bundle, the unknown-path fallback pointed at the
bundle so its own routes (`/search`, `/watch`) resolve, and its artwork
(`/reactions/*.webp`) fetched from the same upstream. Paths carrying a file
extension never reach the page fallback — they used to answer with the 15 MB bundle,
which the browser then reported as a broken image. The app asks the host once per load and only mounts the bundle when both answers are
yes: `/api` (health, or instance on servers that skip health) answers json, and
`/tt.html` answers html. Anything less and it shows a card saying what the host
replied. Do not relax that into "mount it and see": a bundle with no server behind it
runs its own session bootstrap and retries `/api` around a hundred times a second,
which is both a hammering problem and a tab that never settles.

The bundle is served from this origin rather than injected as `srcdoc` because a
srcdoc frame has no URL, and TypeType's router throws `Invalid URL` on the first
path route. Never go back to injecting it.

`/tt.html` is verified to be the build and not the app: a host that answers every
unknown path with `index.html` will serve this app at `/tt.html`, and framing that
puts Fluxus inside Fluxus. The test looks for markers in the first 64 KB that only
the bundle carries (`/typetype[A]ssets|__FLUXUS_API_[B]ASE__/` — the character classes
matter, because this test ships inside `index.html` and a plain literal would make the
app pass its own test), and a HEAD length under 8 MB sends it to look.

Every deploy also publishes `/tt-config.json` (written by the entrypoint to `/tmp`
and aliased, since the html directory is root-owned): `{"api": …}` or nulls. The tab
reads it to tell "nothing configured here" from "configured, but the server did not
answer". The second case used to be invisible — the tab simply sat on embeds — so it
now carries a strip naming the target and what it replied. Keep that: silence is what
made a misaimed deploy look identical to no deploy at all.

`vendor/typetype.html` is that bundle, 15.8 MB, MIT licensed — `typetype.LICENSE`
sits beside it and has to stay with it. It is vendored rather than fetched at run
time so a deploy cannot change shape because a CDN moved.

It is one hand edit away from the build the owner uploaded as `typetype (2).html`
(main, `ddd3254`): the router's `parseLocation` is given two lines that normalise
the pathname before parsing, so a document served at `/tt.html` resolves to the
home route instead of rendering the not-found screen. The stock router treats the
filename as a route, which is why an unpatched copy only works when it owns `/`.
Anything served from `/tt.html` needs that edit — the previous copy carried the same
one plus an api-base override this build gets from `window.__FLUXUS_API_BASE__`.

To refresh it: replace the file, re-apply the normalisation, check `/tt.html` renders
home and that `/search` still works (the patch must leave real paths alone).

Playback is the part an upstream owns: the build streams through that server's
`/api/sabr/playback`, so a shared or public instance will refuse a foreign origin
(403) even when search works. Search, metadata, thumbnails and comments need only
the proxy.
