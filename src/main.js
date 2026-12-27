/* Fluxus — the app. Split out of the single-file build; see AGENTS.md. */
import './styles.css';

/* ============================================================
   Fluxus — single-file app
   Edit CONFIG to add tabs, stashes, browsers or forms.
   ============================================================ */

// Snapshot before anything mutates the DOM: the launch screen writes this exact
// document into a new tab, so the copy has to be the source, not the painted page.
// The launched tab is a copy of this page that boots itself, so it only needs the
// shell. Built on the first launch instead of on every load: 1.2 MB of serialising
// that most visits never ask for. Session leftovers are cleared first, so a modal
// or a half-rendered page cannot flash in the new tab before boot replaces it.
const LAUNCH_CLEAR = ['#view', '#stage', '#toasts', '#rail', '#musBar', '#musMini', '#panic'];
let LAUNCH_SRC = '';
function launchShell() {
  if (LAUNCH_SRC) return LAUNCH_SRC;
  const clone = document.documentElement.cloneNode(true);
  LAUNCH_CLEAR.forEach((sel) => {
    const el = clone.querySelector(sel);
    if (el) el.innerHTML = '';
  });
  const box = clone.querySelector('#launch');
  if (box) box.remove();
  const body = clone.querySelector('body');
  if (body) body.classList.remove('launching', 'immersive', 'rail-open');
  LAUNCH_SRC = '<!doctype html>\n' + clone.outerHTML;
  return LAUNCH_SRC;
}

const CONFIG = {
  version: '0.12.5',
  links: {
    // TODO: swap in your permanent invite
    discord: 'https://discord.gg/',
    yappin: 'https://yappin.gg',
    doc: 'https://docs.google.com/document/d/1Phy3yXJga_sseVZSqFjUtFWwfiJ-JigqXANz4k2mjf8/edit?usp=sharing'
  },
  // Paste the "embed" URLs from Google Forms here (or link them live in Settings).
  forms: {
    suggestions: 'https://docs.google.com/forms/d/e/1FAIpQLSfbDQAueds8hStGloOt2b_y0slBdwcYOEJM3rOJo8hqZazXRQ/viewform?embedded=true',
    help: 'https://docs.google.com/forms/d/e/1FAIpQLSfBHmjuj9wXPTVkeiEWSakB_IBMs3GUJaIoE-RXTDcS31t9Nw/viewform?embedded=true'
  },
  changelog: [
    {
      version: 'v0.12.5 \u2014 TypeType wins when it can',
      date: '2026 \u00b7 fix',
      items: [
        ['fix', 'The tab only frames the build itself. A host that answers every unknown path with index.html was happily serving this app at /tt.html, which put Fluxus inside Fluxus; /tt.html now has to look like the 16 MB bundle, and when it does not, the tab says which file it got instead.'],
        ['fix', 'TypeType wins whenever the server answers. A remembered \u201cembeds\u201d choice, made back when there was no server to choose against, could keep the tab off TypeType forever. The choice is now stored with the state it was made in, so an old one no longer overrides a working server.']
      ]
    },
    {
      version: 'v0.12.4 \u2014 when TypeType does not appear, say why',
      date: '2026 \u00b7 fix',
      items: [
        ['fix', 'A deploy that points at a server which does not answer used to fall back to embeds in silence, which looks exactly like nothing being set up at all. The YouTube tab now carries a strip saying it is aimed at a server that did not answer, with what the host replied and a button to re-ask.'],
        ['fix', 'TT_API accepts a bare server address as well as one with /api. Pasting https://watch.example.com used to send /api/health to the server\u2019s /health and quietly fail.'],
        ['new', 'The deploy publishes what it was configured with at /tt-config.json, so the tab can tell \u201cnothing set up here\u201d apart from \u201cset up, but the server is not answering\u201d.']
      ]
    },
    {
      version: 'v0.12.3 \u2014 the tab stops guessing',
      date: '2026 \u00b7 fix',
      items: [
        ['fix', 'A host with no server behind /api no longer downloads 16 MB to discover that. The build boots its own session screen and retries /api about a hundred times a second, so the tab now asks the host first and shows its card instead of mounting anything.'],
        ['fix', 'The card reports what the host actually answered, such as /api 404 \u00b7 /tt.html 404, and its button re-asks rather than replaying a cached answer. A server that came up after the page loaded is picked up without a reload.'],
        ['fix', 'It also tells the two failures apart: no server at all, or a server that this deploy has no build to talk to.']
      ]
    },
    {
      version: 'v0.12.2 \u2014 your own watch build',
      date: '2026 \u00b7 update',
      items: [
        ['fix', 'The TypeType build that ships is now the newer copy, with the first-run storage shim that keeps it booting where storage is unavailable, and an asset map so its own artwork can be served from elsewhere.'],
        ['fix', 'It loads from /tt.html like the one before it: the router is normalised so a document served under a filename resolves to the home route instead of the not-found screen.']
      ]
    },
    {
      version: 'v0.12.1 \u2014 the watch build ships with the app',
      date: '2026 \u00b7 fix',
      items: [
        ['fix', 'The TypeType build is now part of the deployment instead of being fetched from a CDN when the tab opens. Same interface, but it arrives in milliseconds from your own origin, it cannot change under you when upstream pushes a commit, and the tab no longer needs a third party to be reachable for its own build to load.'],
        ['fix', 'Missing artwork no longer answers with 15 MB of page: anything with a file extension is served from the app or the server, never from the catch-all that exists for routes.']
      ]
    },
    {
      version: 'v0.12.0 \u2014 youtube can carry its own server',
      date: '2026 \u00b7 feature',
      items: [
        ['new', 'The YouTube tab now asks the host one question \u2014 does /api answer? \u2014 and picks its flavour from that. A deploy that proxies /api to a TypeType server opens straight into the real TypeType interface, search and streams included; anything else stays on embeds, which needs nothing behind it. The question is asked once per load and costs one small same-origin request.'],
        ['new', 'Docker: set TT_API to a TypeType server and the image proxies /api to it, same origin as the app, so the injected build has no CORS wall and needs no patched copy. Left unset, the route is not created at all.']
      ]
    },
    {
      version: 'v0.11.1 \u2014 youtube opens on the thing that works',
      date: '2026 \u00b7 fix',
      items: [
        ['fix', 'The YouTube tab opened on the hosted build, which on a host without the matching server can only park on its session screen \u2014 after downloading 15 MB to find that out. It now opens on embeds, which needs nothing behind it, and the build is still one click away for anyone who points the tab at their own instance.'],
        ['fix', 'Setting a source now selects the build again on its own, so pasting an instance address no longer lands on the embed player with nothing to say for itself.']
      ]
    },
    {
      version: 'v0.11.0 \u2014 settings, sorted',
      date: '2026 \u00b7 housekeeping',
      items: [
        ['new', 'Settings is five pages now, one job each: General for where it opens and how games launch, Appearance for what you look at, Performance for what runs, Privacy for the cloak and the data, Community for the forms. Nothing appears on two pages any more \u2014 motion used to live in three places and the default browser hid under Appearance.'],
        ['new', 'A Performance page with three power profiles (Full, Balanced, Battery saver), a cover-wall budget of thirty, twelve or none, and a Detect button that reads this device\u2019s cores, memory and data-saver flag before suggesting one. A profile only flips the switches below it, so the page can never claim something is on when it is not.'],
        ['new', 'The pixel field is a switch, and the theme pack is no longer fetched on start unless you want it: that was one API call and up to forty downloads on every load.'],
        ['new', 'A live readout of this session \u2014 DOM nodes, JS heap where the browser reports it, boot time, the last route\u2019s render time, how many covers are painted \u2014 plus a Find box that filters the page you are on and names the page a setting lives on when it is elsewhere.'],
        ['polish', 'The long "what this cannot hide" paragraph folds away behind its own heading instead of sitting in the middle of the privacy page, and the read-only "opaque links now" row is gone: the switch above it already says so.'],
        ['polish', 'Reset settings and Wipe everything now sit together under one "on this device" heading instead of being split between General and Privacy.']
      ]
    },
    {
      version: 'v0.10.1 — edges filed down',
      date: '2026 \u00b7 housekeeping',
      items: [
        ['fix', '#/privacy, #/appearance and #/general used to fall straight through to the home page. They now open the settings panel they name, and #/wiki opens the wiki.'],
        ['fix', 'Opening the arcade in a new tab serialised the whole page on every load — 1.2 MB of work for a button most visits never press. The copy is now built the moment it is asked for.'],
        ['fix', 'Wipe everything left a key behind: the wallpaper cache rebuilt itself as soon as the wall repainted. Caches now stay out of storage until the next load.'],
        ['polish', 'The two entries above spoke a vocabulary the rest of the file does not use. They now say polish, like every other release.']
      ]
    },
    {
      version: 'v0.10.0 — lighter to open',
      date: '2026 · housekeeping',
      items: [
        ['perf', 'The Christmas scene is 200 KB of base64 that only ever shows under that theme. It now decodes when you pick the theme and is released when you leave it, instead of on every load.'],
        ['perf', 'The wiki payload is stored as inert text rather than a 550 KB JavaScript string, so the browser no longer hands half a megabyte to the parser before anything runs.'],
        ['polish', 'Settings was one 316-line function; it is now one builder per section behind a small dispatcher, so adding a panel means adding a function.'],
        ['polish', 'One helper now wipes the local keys where three copies of the same loop used to sit, and it no longer builds an array of every key first. The last unused function is gone.']
      ]
    },
    {
      version: 'v0.9.0 — a fence around the outside world',
      date: '2026 \u00b7 trust',
      items: [
        ['fix', 'Frames could open popups that escaped the sandbox, and a blob build started out same-origin with this page. Popups now inherit the sandbox, and the new Strict frame isolation switch denies frames this page\'s storage outright.'],
        ['new', 'Game lists, theme packs, form links and wallpaper URLs are treated as untrusted: only http, https and (for images) data URLs survive, and a frame may only point at the web, a blob this page made, or nowhere.'],
        ['fix', 'Theme CSS lost the rules that reach out: @import, behavior, expression and javascript urls are stripped before a pack is applied. A pack still runs its own CSS, so the trust note is now in the privacy panel.'],
        ['new', 'A sweep runs after every render and strips script-bearing attributes (href, src and inline handlers) that slipped through, so one bad manifest cannot turn the page into someone else\'s script host.'],
        ['fix', 'Restoring a profile now refuses anything over 8 MB before it touches storage.']
      ]
    },
    {
      version: 'v0.8.0 — the quick way round',
      date: '2026 · flow',
      items: [
        ['new', 'Ctrl+K — or the new Search button in the taskbar — opens a command palette: every page, every game stash, every theme, each settings section, plus actions like toggling lettering or saving a backup. Type a few letters, arrows to move, Enter to go.'],
        ['new', 'Settings → Privacy → Backup writes one .json holding every setting, game save, playlist, saved track and theme choice. Restoring it replaces the lot, after asking, then reloads.'],
        ['new', 'Music searches while you type: pause for a moment and the results refresh without pressing Enter.'],
        ['fix', 'Genre and time chips on Music now survive a reload — they were read from storage on boot but never written back.']
      ]
    },
    {
      version: 'v0.7.0 — easier to read, calmer to watch',
      date: '2026 · access',
      items: [
        ['new', 'A Plain type pairing: Inter for everything, no decorative display face, for when the quirky letters are hard to read.'],
        ['new', 'Appearance gained Reading and motion. Boost contrast lifts the dim grey text toward the ink colour, and says what this theme measures — it turns itself on for any theme under the 4.5:1 floor.'],
        ['new', 'Reduce motion stops the page fades, the card tilt, the wall parallax and the drifting title. It already followed your system setting; now it can be forced here too.'],
        ['new', 'House lettering can be switched off. That is the effect that swaps every a for ₳ and rings every u — charming in the wordmark, rough on a paragraph, and it broke search and copy-paste. Off puts the original characters back everywhere.'],
        ['a11y', 'Every icon-only button takes an accessible name from its tooltip, and the taskbar keeps its names when labels are hidden or the rail collapses to icons.'],
        ['a11y', 'The seek bars are sliders now: focusable, arrow keys move five seconds either way, and a screen reader hears "1:20 of 2:44" as it plays.']
      ]
    },
    {
      version: 'v0.6.1 — the player keeps clear of the taskbar',
      date: '2026 · music',
      items: [
        ['fix', 'The player bar was centred on the window, so on anything narrower than about 1600px it slid under the left taskbar and the seek bar, volume and buttons were cut off. It now measures from the taskbar edge and stops at the page margin, whatever width the window is.'],
        ['fix', 'The floating mini player had the same problem from the other side: it sat in the bottom-left corner, on top of the taskbar. It lives at the bottom-right of the page now, and both players lift above the dock when the taskbar runs along the bottom.'],
        ['polish', 'The Music page keeps a little more room under the last panel so the bar never covers the export buttons.']
      ]
    },
    {
      version: 'v0.6.0 — now playing, everywhere',
      date: '2026 · music',
      items: [
        ['new', 'Home has a Now playing card. Cover, title, artist, a seek bar you can click, previous / play / next, and a jump to Music — the same player as the bar on Music, so a track started there keeps ticking here.'],
        ['new', 'The card reads the state out loud: "now playing" with a pulse dot, "paused", "up next" when a queue is loaded but nothing has started, and "last played" when the queue is empty — one press puts that track back on.'],
        ['new', 'Results gained a Queue all button next to Trending, so a whole search or genre lands in the queue in one click.'],
        ['polish', 'Space toggles playback on Home as well as on Music, and the floating mini player steps aside on Home because the card already carries the track.']
      ]
    },
    {
      version: 'v0.5.3 — pictures and marks, paired',
      date: '2026 · themes',
      items: [
        ['new', 'A mark in favicons-logos/ now joins the wallpaper with the same name \u2014 Caseoh.png plus "caseoh Logo & favicon.png" are one theme, not two: the picture is the backdrop and the logo is the badge above the wordmark and on the taskbar. Names are matched ignoring the "Logo & favicon" tail, case and punctuation, so Minecraft.png finds "Minecraft Logo & favicon.png".'],
        ['new', 'Every remote theme now samples its own palette: the mark first since it is the cleaner colour, the wallpaper second. The sampled hue drives the panes\u2019 tint, the glow and the blooms, so a picture theme feels like one piece rather than a photo behind neutral glass.'],
        ['polish', 'Marks that match nothing stay their own tile, and the status line reads how many pictures wear a mark ("8 pictures (5 with a mark)").']
      ]
    },
    {
      version: 'v0.5.2 — a signature for every picture',
      date: '2026 · themes',
      items: [
        ['new', 'Every image in favicons-logos/ is a skin too. The picture becomes the mark above the wordmark and on the taskbar badge, and the palette is read out of the picture itself \u2014 the hoodie avatar brings its blue, the pencil F its amber \u2014 so each one tints the app differently.'],
        ['new', 'A theme JSON can do the same with <b>"logo": "favicons-logos/x.png"</b>. Give it tokens and it keeps your palette and just wears the mark; leave the tokens out and the palette is sampled from the logo.'],
        ['polish', 'Marks are previewed uncropped in the picker, and a logo that will not load leaves the badge and the wordmark untouched instead of showing a hole.']
      ]
    },
    {
      version: 'v0.5.1 — pictures are themes',
      date: '2026 · themes',
      items: [
        ['new', 'Every image in the repo\u2019s backgrounds/ folder is now a theme of its own: the picture becomes the wallpaper and the art wall, grid and bloom layers step aside so it reads. New uploads show up as tiles at the next check.'],
        ['new', 'Default is the plain theme \u2014 no wallpaper, no scene, just the palette \u2014 and it is what the app falls back to when a saved theme disappears. Christmas is still baked in.'],
        ['polish', 'Wallpaper tiles preview the picture instead of two colour blocks, and the separate background strip in Settings is gone: one list, one place to pick a look.'],
        ['polish', 'Christmas no longer switches itself on in December \u2014 Default is the resting state, and the festive skin is a pick like any other. The Backdrop dim slider now dims a picture theme too, so a pale wallpaper cannot swallow the type.']
      ]
    },
    {
      version: 'v0.5.0 — themes live in a repo',
      date: '2026 · themes',
      items: [
        ['new', 'Only Christmas is baked into the file now. Every other skin is read from github.com/orion222222/Themes4Fluxus at boot: drop a JSON into themes/, hit Check now (or wait ten minutes), and it is in the picker with no rebuild.'],
        ['new', 'A theme file is { name, swatch, tokens, background, css }. tokens become CSS variables scoped to the theme, background paints the wallpaper from the repo, and css is appended as-is with {{id}} standing in for the theme id.'],
        ['new', 'The backgrounds folder shows up in Settings as a strip of thumbnails — click one and it becomes the wallpaper, so new uploads appear without editing anything.'],
        ['polish', 'Themes are cached for ten minutes so the app still opens instantly offline, and a saved theme that no longer exists falls back to Xmas instead of leaving a blank page.']
      ]
    },
    {
      version: 'v0.4.5 — the config room',
      date: '2026 · settings',
      items: [
        ['new', 'Settings is a room now: sections sit in a glass rail on the left — Appearance, General, Privacy, Suggestions, Need help — with the current one as a white pill, and every group opens as its own pane on the right.'],
        ['polish', 'Rows are label and one-line explanation on the left, control parked right, hairline between each. Theme tiles are preview cards with the active one ringed; swatches and colour dots got edges so mono is visible on white.'],
        ['polish', 'The same markup still drives the in-app settings modal, so it keeps its tab row while picking up the new rows and spacing.']
      ]
    },
    {
      version: 'v0.4.4 — the shelf, rebuilt',
      date: '2026 · games',
      items: [
        ['new', 'Shelves open in a Details view, laid out like Glassnite\u2019s library: a rail of games down the left, the picked one opens up in place and shows its own art, and the billboard on the right puts the title, the author and a white Play pill over a blurred wash of the cover, with the cover itself as a card.'],
        ['new', 'Under the billboard: Details (author, shelf, entry), Source (host, file, full link) and Shelf (counts, kind, filter in force) as three glass panes, then a strip of neighbouring covers to walk sideways instead of hunting the grid.'],
        ['new', 'Grid is still there \u2014 the Details / Grid switch sits in the header and the choice sticks. Search, counts, ctrl-click for a new tab and the back-to-shelf restore all work in both.'],
        ['polish', 'The rail renders 140 rows at a time and grows as you scroll, so a 6,000-game catalogue opens as fast as a 3-game one. Arrow keys walk the rail, Enter plays.']
      ]
    },
    {
      version: 'v0.4.3 — the glass pass',
      date: '2026 · look',
      items: [
        ['new', 'A Glass theme: the whole interface is frosted panes over artwork — 1px white hairlines, 14-20px corners, deep blur, and a wallpaper built from three soft blooms plus the cover wall pushed back until it is colour, not posters.'],
        ['new', 'Selection is a solid white pill with dark ink (taskbar, tabs, chips, filters) and primary buttons are white pills.'],
        ['polish', 'Surfaces are shared tokens now, so every theme wears the same panes: cards dim their artwork until you reach for it, panels blur what sits behind them, modals and the play bar are smoked glass.'],
        ['polish', 'Embedded app frames (YouTube, Movies) are wells in the glass instead of black rectangles.']
      ]
    },
    {
      version: 'v0.4.2 — the watch shelf',
      date: '2026 · movies',
      items: [
        ['new', 'A Movies page: films, shows and anime in the m0vies app, framed inside Fluxus with its own search, seasons and player.'],
        ['new', 'The host is resolved per visit from the published host list — the same way the ByteSchool export opens it — so the tab follows the network when it moves.'],
        ['new', 'Reload re-probes the list and swaps in a host that answers; New tab opens the same app outside Fluxus.']
      ]
    },
    {
      version: 'v0.4.1 — st4tue’s shelf',
      date: '2026 · games',
      items: [
        ['new', 'St4tue’s Collection is live — three single-file ports from orion222222/ports: Boil Noodles at Night, Rocket League and Beach Buggy Racing.'],
        ['new', 'Each port keeps its own CDN base, so the builds stream from the repos that hold their wasm instead of asking for a download.'],
        ['new', 'The library is thirteen shelves wide; the home copy and the credits follow it.']
      ]
    },
    {
      version: 'v0.4.0 — credits + publish pass',
      date: '2026 \u00b7 about',
      items: [
        ['new', 'A credits page. Every game shelf, proxy, mirror and font this build leans on, named next to the handle that runs it, with St4tue at the top as owner and builder.'],
        ['new', 'Reachable from the Credits button on the homepage, the line under the title, and the URL \u2014 #/credits.'],
        ['new', 'The Discord and yappin.gg logos open a coming soon card instead of pointing at an invite that does not exist yet.'],
        ['fix', 'Publishing pass: author and og tags in the head, and the last of the beta wording is gone from the homepage and the settings chip.']
      ]
    },
    {
      version: 'v0.3.9 — seraph takes the shelf',
      date: '2026 \u00b7 games',
      items: [
        ['gone', 'The Lumin shelf is pulled. Its SDK minted a new play link every session and the shelf was never worth the moving parts.'],
        ['new', 'Seraph now sits last in the stash grid, the slot Lumin left behind. 501 games, each one a folder under games/ with its cover from images/thumbnails.'],
        ['fix', 'Seraph\u2019s count reads 501 now instead of a rounded 500.'],
        ['fix', 'A stash frame that fails to build still falls back to a blank stage with the reason instead of hanging on "loading frame".']
      ]
    },
    {
      version: 'v0.3.7 — bring your own proxy',
      date: '2026 \u00b7 browser',
      items: [
        ['new', 'Add your own browsers: a name and a link, saved in this browser only. They sit beside the built-in four on the browser page, in the change-browser rail and in the default-browser picker.'],
        ['new', 'Rename or remove your own entries from their card \u2014 removing one that was your default hands the default back to Refract.'],
        ['fix', 'Links are tidied up on save: a bare domain gets https://, and anything that is not http or https is refused.']
      ]
    },
    {
      version: 'v0.3.6 — two doors',
      date: '2026 \u00b7 launch',
      items: [
        ['new', 'The site opens on a chooser: About:blank or Blob:. Both run the arcade in a new tab that carries that URL, so the address bar never shows where it came from.'],
        ['new', 'A launched copy keeps its route in memory instead of the address bar \u2014 the tab stays exactly the URL you picked while you move around inside.'],
        ['fix', 'If the popup is blocked the chooser offers to stay in the current tab instead, and Escape does the same.']
      ]
    },
    {
      version: 'v0.3.5 — 4games',
      date: '2026 \u00b7 library',
      items: [
        ['new', 'New stash: 4games. 263 single-file games with covers, read straight from its math.json manifest.'],
        ['new', 'Every 4games entry carries a second source \u2014 the mirror repo, or the project\u2019s own CDN when a file is too big for jsDelivr \u2014 and the player walks the list before giving up.'],
        ['fix', 'The frame sniffer no longer rejects single-file games that open straight into a script tag.']
      ]
    },
    {
      version: 'v0.3.4 — shorts',
      date: '2026 · youtube',
      items: [
        ['new', 'Shorts is the three-slot stack from Hexorod/youtubeshorts: one slot per screen, scroll or press up / down and the frames rotate.'],
        ['new', 'Every slot carries the original controls — up, heart, down, favorites, YouTube — rebuilt in the arcade skin.'],
        ['new', 'The heart saves to the same list the Saved tab reads, and saved tiles gained a Play button next to Remove.'],
        ['fix', 'Embeds stopped dying with error 153. The player now sends the site origin instead of no referrer at all.'],
        ['fix', 'Shorts that refuse to embed are retired quietly and skipped, with a counter in the bar.']
      ]
    },
    {
      version: 'v0.3.3 — no badge',
      date: '2026 · home',
      items: [
        ['fix', 'The beta pill above the wordmark is gone. The homepage now opens straight onto the title.']
      ]
    },
    {
      version: 'v0.3.2 — trimmed',
      date: '2026 · library',
      items: [
        ['fix', 'The Minecraft section is gone. The Eaglercraft stash and its sixteen builds and clients were removed from the games page, along with its count entry.'],
        ['fix', 'Nine stashes left: GN-Math, Darknux, UGS, ProjectScratch, Noah\u2019s Hub, Seraph, Maybe Truffled, Chicken Kings Vault and StrongDog.']
      ]
    },
    {
      version: 'v0.3.1 — quiet rooms',
      date: '2026 · settings',
      items: [
        ['new', 'Game pages wear a school name. The tab reads something like "Lab Report Draft - Google Docs" while the player header still shows the real game. Each game keeps the same name, so it does not shuffle under you.'],
        ['new', 'Hide game names in the address bar. Game links turn into short codes (the map from code to game stays in this browser), so history and sync never spell out what you played. Switched on by itself while the tab cloak is on.'],
        ['new', 'Shape settings: corners (sharp, soft, round), density, taskbar labels on or off, and the title glow.'],
        ['new', 'Two more skins — Ink and Sepia — for seven in total.'],
        ['new', 'A General tab: choose the landing page, keep the screen awake while a game is open, open games straight into a new tab, and reset every setting without touching saves or playlists.'],
        ['fix', 'The tab title now follows the route instead of waiting for the next settings change.']
      ]
    },
    {
      version: 'v0.3.0 — music',
      date: '2026 · audio',
      items: [
        ['new', 'A Music tab. Search YouTube, hit play, and it plays as audio — no video, no second window.'],
        ['new', 'A queue you build as you go: play now, add to queue, remove, clear, shuffle and repeat (off, all, one).'],
        ['new', 'Playlists. Name the queue and it is saved on this device; load one back with a click.'],
        ['new', 'The player bar floats above the taskbar and the queue keeps playing when you leave the page. On every other tab a small card in the corner shows what is on, with prev, play and next.'],
        ['new', 'Search uses the same stack as YouTube: piped mirrors first, then the worker, so pasting a link or an id works too.'],
        ['new', 'Queue, playlists, shuffle and repeat survive a reload — and it remembers which track you were on.']
      ]
    },
    {
      version: 'v0.2.3 — quiet hovers',
      date: '2026 · cloak',
      items: [
        ['new', 'Hovering no longer names anything. Tooltips are stripped and the status-bar link preview is blanked, so the browser cannot tell on you.'],
        ['new', 'Links still work: the real address is put back the instant you press the mouse, so ctrl-click, middle-click and keyboard open all behave.'],
        ['new', 'New switch in Privacy → Cloak tab: "Hide hover details", on by default and forced on whenever the cloak is on.'],
        ['fix', 'The cloak now covers the whole tab, not just its title — including what a hover would have said.']
      ]
    },
    {
      version: 'v0.2.2 — lettered search',
      date: '2026 · type',
      items: [
        ['new', 'Search bars now speak the house lettering: the placeholder on the FMHY search, the stash library and YouTube reads with ₳ and the ringed ⓤ.'],
        ['new', 'An input can only paint one flat run of text, so the placeholder is a cloned overlay sitting over the field. It disappears the moment you type.'],
        ['new', 'The accessible name is preserved — the field keeps the original wording as its label.']
      ]
    },
    {
      version: 'v0.2.1 — full wiki',
      date: '2026 · mirror',
      items: [
        ['new', 'The FMHY tab now holds the wiki itself, not just its index: all 18 pages and 11,237 links, rendered inside the arcade.'],
        ['new', 'Page tabs across the top switch between Adblocking, AI, Movies, Music, Gaming, Reading, Downloading, Torrenting, Educational, Android, Linux, Non-English, Misc, Storage, Grading, Backups and Discord.'],
        ['new', 'The search box scans every link in every page at once and lists the matches with the page they came from.'],
        ['new', 'Deep links work too — #/fmhy/gaming opens straight to a section.'],
        ['new', 'The wiki is packed into the file gzipped, so 1.4 MB of markdown costs about 550 KB on disk.']
      ]
    },
    {
      version: 'v0.3.2 — embeds',
      date: '2026 · fallback',
      items: [
        ['new', 'When the hosted build cannot reach its server, the tab now says so and offers both ways forward: paste the address of a host that runs the server, or watch with plain embeds.'],
        ['new', 'The embed view searches through public piped mirrors and plays through youtube\'s own embed, so it needs no backend at all. Paste a link and it opens straight away.'],
        ['fix', 'The build, the embed view and whichever one you picked survive a reload.']
      ]
    },
    {
      version: 'v0.3.1 — source',
      date: '2026 · own host',
      items: [
        ['new', 'The cdn build is frontend only: it boots against /api on its own origin and never leaves its session screen on a static host. Source, on the tab bar, now takes the address of a host that runs that server and frames it directly.'],
        ['new', 'Empty source falls back to the cdn build, and Use the cdn build clears the field again. Reload and New tab follow whichever one is active.'],
        ['fix', 'The session-screen note is no longer a dead end: it says what is missing and the source field is one click away.']
      ]
    },
    {
      version: 'v0.3.0 — youtube, hosted',
      date: '2026 · one frame',
      items: [
        ['new', 'The YouTube tab no longer carries its own search, shorts and saved pages. It hosts the single-file watch build from github.com/orion222222/typer1 instead.'],
        ['new', 'jsDelivr serves .html as text/plain with nosniff, so an <iframe src> would paint source code. The file is fetched once and injected as a document, which keeps it on this origin so its own storage works.'],
        ['new', 'The build is about 15 MB, cached by the browser after the first visit, and the bar shows the size and the fetch progress.'],
        ['new', 'Reload restarts the build, New tab opens a copy on its own, and a live frame is kept across re-renders so switching tabs does not restart it.'],
        ['new', 'If the build parks on its session screen the bar says so: it expects an /api backend on its own origin, which a static host does not have.'],
        ['fix', 'Removed the watch transport, resume points, shorts ranking and saved grid that used to live here.']
      ]
    },
    {
      version: 'v0.2.1 — watch and listen',
      date: '2026 · youtube + music',
      items: [
        ['new', 'YouTube watch now has a real transport under the player: play/pause, back and forward 10s, a scrubber with running time, and a mute that sticks.'],
        ['new', 'Videos pick up where you stopped. Continue watching keeps the last six unfinished videos on the watch tab, and Start over drops the bookmark.'],
        ['new', 'Up next lists the rest of the search under the player, and Play all runs the whole result list.'],
        ['new', 'Saved videos got a filter box, newest/A-Z sorting, a resume bar on each card, JSON export and a clear-all.'],
        ['new', 'Shareable watch links: #/youtube?v=ID opens a video, #/youtube?tab=saved opens a tab.'],
        ['new', 'Music has volume and mute in the player bar, a queue total time, move up/down, and Play next on every result.'],
        ['new', 'Recently played keeps the last 30 tracks, and playlists can be renamed, shuffle-played, and exported or imported as fluxus-music-library.json.'],
        ['new', 'Trending chips filter Audius by genre and by week, month or all time.'],
        ['new', 'Keyboard: space, left and right, n, p and m work on both watch and music.']
      ]
    },
    {
      version: 'v0.2.0 — fmhy',
      date: '2026 · index',
      items: [
        ['new', 'FMHY is live. The tab carries the full section index from github.com/fmhy/FMHY: 19 sections, each opening its wiki page in a new tab.'],
        ['new', 'Search FMHY, Edit FMHY, Selfhost FMHY and the Site Hunting Guide sit at the top as quick links.'],
        ['new', 'A filter box narrows the cards as you type — try "torrent" or "android".'],
        ['new', 'Every link opens in a new tab with noopener, and the footer credits the source repo.']
      ]
    },
    {
      version: 'v0.1.9 — art wall',
      date: '2026 · backdrop',
      items: [
        ['new', 'The background is now a wall of game covers pulled from the stashes, grayscale and dimmed so it never fights the page.'],
        ['new', 'It is decoration only: the layer is pointer-events:none, aria-hidden and unlinked, so nothing behind the page can be clicked, focused or dragged.'],
        ['new', 'Sharp on the home page, blurred into texture on the pages that carry cards and text.'],
        ['new', 'Appearance → Custom background now has "Game art" first, and you can still switch back to pixel drift, grid, an image or none.']
      ]
    },
    {
      version: 'v0.1.8 — grandstander',
      date: '2026 · type change',
      items: [
        ['new', 'The wordmark and page headings now use Grandstander, a rounded display face, instead of the pixel font.'],
        ['new', 'The title sits still: the side-to-side and up-down wobble is parked. Appearance still has the toggle if you want it back.'],
        ['new', 'Dropped two font requests (Press Start 2P and VT323 were no longer doing any work), so the page loads lighter.']
      ]
    },
    {
      version: 'v0.1.8 \u2014 legoshi\u2019s shelf',
      date: '2026 \u00b7 collection drop',
      items: [
        ['new', 'Legoshi\u2019s Collection joins the library \u2014 five single-file builds from orion222222/games, covers pulled from its images folder.'],
        ['new', 'Suzy Says and Lucky Strike Casino stream and play like any other stash game.'],
        ['new', 'Casualties Unknown, ScritchyScratchy and TCG Card Shop Simulator are release downloads, so the player hands you the file instead of faking a frame.'],
        ['new', 'Cards show the build size, and release-only builds say GET instead of PLAY.'],
        ['new', 'Game cards are real links now: middle-click and open-in-new-tab work, and coverless games get a monogram tile instead of a random blob.'],
        ['fix', 'A game opened in a new tab opens that game, not whatever page the tab was last on.']
      ]
    },
    {
      version: 'v0.1.7 — lettering',
      date: '2026 · house type',
      items: [
        ['new', 'Every A in the interface is now ₳ and every U is ⓤ — titles, labels, buttons, game names, all of it.'],
        ['new', 'The circled u is drawn in CSS, so it renders on systems whose fonts have never heard of U+24E4.'],
        ['new', 'Typed text and input fields are untouched: searching for "aurora" still works normally.'],
        ['new', 'The taskbar is anchored dead centre, measured equal left and right margins at 1280, 1440 and 1512 px.']
      ]
    },
    {
      version: 'v0.1.6 — fluxus',
      date: '2026 · rebrand build',
      items: [
        ['new', 'The arcade is now Fluxus: new name, new pixel F icon, and the same black-and-white shell.'],
        ['new', 'The taskbar is one centred cluster again — every tab plus settings sits in the middle of the screen.'],
        ['new', 'yappin.gg and Discord logos are drawn inline, so the page no longer fetches a logo from anyone else.'],
        ['new', 'The homepage is down to the title, changelogs, our doc and one random game button. No stash wall.'],
        ['new', 'Random game rolls a stash and drops you straight into a game, skipping the library.'],
        ['new', 'Privacy pass: no referrer leaves the page, game and browser frames are sandboxed with no route back into this tab, and quiet history stops the back button from keeping a trail.'],
        ['new', 'Settings now says plainly what a page cannot hide — DNS, TLS names, device agents and screen recording.']
      ]
    },
    {
      version: 'v0.1.6 — 3kh0 shelf',
      date: '2026 · library drop',
      items: [
        ['new', '3kh0 is live \u2014 143 games and their artwork, mapped from the shelf\u2019s own config/games.json.'],
        ['new', 'Release-only builds (ScritchyScratchy, Casualties Unknown, TCG Card Shop Simulator) now stream in place through a mirror instead of handing over a download.'],
        ['fix', 'Large builds no longer fail on Unity\u2019s relative URL lookups \u2014 the framed copy carries a real base URL.'],
        ['fix', 'Stash art keeps its hard pixel edges instead of soft upscaling.']
      ]
    },
    {
      version: 'v0.1.5 — youtube pass',
      date: '2026 · watch build',
      items: [
        ['new', 'YouTube search: type a title and it lists matches with art, channel and a save button; paste a link or an 11-char ID and it plays straight away.'],
        ['new', 'The shorts feed now ranks itself. Saves, watch time, re-watches and quick skips all feed a local profile, and topics bleed into the score.'],
        ['new', 'Recently seen shorts drop to the back of the queue, so the feed stops repeating itself.'],
        ['new', 'The shorts rail shows the live signal score for each short, plus a re-rank button.'],
        ['new', 'Saved videos keep their title, channel and art, and the saved tab can play the whole list back to back.'],
        ['new', 'Videos advance on their own when they end, and j / k / f / m work on the shorts stage.']
      ]
    },
    {
      version: 'v0.1.4 — settings pass',
      date: '2026 · config build',
      items: [
        ['new', 'Appearance grew up: five themes, accent colors with a custom picker, and four background modes.'],
        ['new', 'Custom background takes an image URL or an upload, with a dim control so the UI stays readable.'],
        ['new', 'Title speed, pixel cursor and a solid dock joined the appearance panel.'],
        ['new', 'Privacy gained a panic button with three hotkeys and three decoy pages, plus a cloak tab with its own title and favicon.'],
        ['new', 'Clear on exit wipes saves, cache and settings when the tab closes.'],
        ['new', 'Two browsers added: InvsiBrowser and Aether, which cycles three study-portal mirrors from the rail.']
      ]
    },
    {
      version: 'v0.1.3 — art, totals, youtube',
      date: '2026 · library pass',
      items: [
        ['new', 'Every stash card now carries artwork pulled from its own CDN.'],
        ['new', 'The homepage counts the library: a running total plus a per-stash tally you can click straight into.'],
        ['new', 'YouTube is live: paste a link, or scroll the shorts feed ported from Hexorod/youtubeshorts.'],
        ['new', 'Shorts navigate by wheel, arrow keys or the side rail, and favorite anything to a saved grid.'],
        ['fix', 'UGS ships no artwork, so its card falls back to a generated pixel tile instead of a blank panel.']
      ]
    },
    {
      version: 'v0.1.2 — four more stashes',
      date: '2026 · library drop',
      items: [
        ['new', 'Seraph is live — 500 games read straight from its catalog, covers and genres included.'],
        ['new', 'Maybe Truffled is live — the whole 6,000-entry library, icons and off-site hosts included.'],
        ['new', 'Chicken Kings Vault joins — 820 single-file games mapped from one manifest.'],
        ['new', 'StrongD0g joins — 250+ games with covers, scraped from its own index page.'],
        ['new', 'Tools is live: emulators, a Flash player, a Windows 11 sandbox and more from the Seraph app shelf.'],
        ['fix', 'Back from a game returns to the stash you were in, search and scroll position intact.']
      ]
    },
    {
      version: 'v0.1.1 — modern shell',
      date: '2026 · ui pass',
      items: [
        ['new', 'Every surface rebuilt on a modern monochrome system: rounded panels, hairline borders, glass fills and soft shadows.'],
        ['new', 'The pixel title stays — now with a soft glow and a 60fps drift loop that moves it side to side and up and down at once.'],
        ['new', 'Taskbars became a floating glass dock and a collapsible rail with pill buttons and an active-state glow.'],
        ['new', 'Cards, switches, tabs, modals and toasts all animate on smooth eased transitions instead of hard steps.'],
        ['new', 'Game covers ease in on hover and the play affordance fades up; the grid backdrop is gone, replaced by faint pixels drifting up from the bottom.'],
        ['fix', 'Switches, tabs and theme cards no longer snap between states.']
      ]
    },
    {
      version: 'v0.1.0 — public beta',
      date: '2026 · beta build',
      items: [
        ['new', 'Monochrome pixel shell with a bottom taskbar and a collapsible left rail.'],
        ['new', 'Home screen with drifting pixel title, changelogs modal and our doc button.'],
        ['new', 'Games page with landscape stash cards — hover a card for the game count and description.'],
        ['new', 'Six live stashes wired to their CDNs: GN-Math, Darknux, UGS, ProjectScratch, Noah\u2019s Hub, Eaglercraft.'],
        ['new', 'Game player with save / export / import of progress as .json plus detached tabs.'],
        ['new', 'Hidden browser with hidden URLs, browser switcher and open-in-about:blank.'],
        ['new', 'Pixel settings for appearance, privacy, suggestions and help.'],
        ['soon', 'YouTube and FMHY are queued for the next build.'],
        ['soon', 'Coming soon stashes: Now.gg, dahub, emulated, 3hk0.']
      ]
    },
    {
      version: 'v0.0.x — private tests',
      date: 'before beta',
      items: [
        ['new', 'Layout experiments, dock prototypes and stash CDN research.'],
        ['fix', 'Dropped the old rounded UI — everything is now square and pixel-crisp.']
      ]
    }
  ],
  stashes: [
    {
      id: 'gnmath',
      name: 'GN-Math',
      art: 'https://cdn.jsdelivr.net/gh/freebuisness/covers@main/33.png',
      tag: 'jsdelivr · zones',
      desc: 'The classic GN-Math stash. Hundreds of browser games, cover art included, all served straight from the CDN.',
      loader: 'zones',
      zones: [
        'https://cdn.jsdelivr.net/gh/freebuisness/assets@main/zones.json',
        'https://cdn.jsdelivr.net/gh/freebuisness/assets@latest/zones.json',
        'https://cdn.jsdelivr.net/gh/freebuisness/assets@master/zones.json'
      ],
      covers: 'https://cdn.jsdelivr.net/gh/freebuisness/covers@main',
      html: 'https://cdn.jsdelivr.net/gh/freebuisness/html@main'
    },    {
      id: 'darknux',
      name: 'Darknux',
      art: 'https://cdn.jsdelivr.net/gh/daknux/covers@main/1.png',
      tag: 'jsdelivr · zones',
      desc: 'Sonic hacks, ports and emulator zones. Big library, crisp covers, one click to play.',
      loader: 'zones',
      zones: [
        'https://cdn.jsdelivr.net/gh/daknux/assets@latest/zones.json',
        'https://cdn.jsdelivr.net/gh/daknux/assets@master/zones.json',
        'https://cdn.jsdelivr.net/gh/daknux/assets/zones.json'
      ],
      covers: 'https://cdn.jsdelivr.net/gh/daknux/covers@main',
      html: 'https://cdn.jsdelivr.net/gh/daknux/html@main'
    },    {
      id: 'ugs',
      name: 'UGS',
      art: '',
      tag: 'jsdelivr · singlefile',
      desc: 'The UGS single-file collection. Thousands of HTML games with no cover art — just raw playable files.',
      loader: 'ugs',
      manifest: 'https://cdn.jsdelivr.net/gh/bubbls/ugs-singlefile@main/games.js',
      base: 'https://cdn.jsdelivr.net/gh/bubbls/ugs-singlefile@main/UGS-Files'
    },    {
      id: 'scratch',
      name: 'ProjectScratch',
      art: 'https://uploads.scratch.mit.edu/get_image/project/10128407_480x360.png',
      tag: 'scratch · ids',
      desc: 'Scratch projects played through the official embed player. Project IDs land in the next drop.',
      loader: 'scratch',
      ids: [
        { id: '10128407', name: 'Paper Minecraft' }
      ]
    },    {
      id: 'noah',
      name: 'Noah\u2019s Hub',
      art: 'https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/images/1.jpg',
      tag: 'jsdelivr · manifest',
      desc: 'Noah\u2019s tutoring hub stash — 400+ games with covers, authors and descriptions baked in.',
      loader: 'noah',
      manifest: 'https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/js/games.js',
      base: 'https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/',
      covers: 'https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/images/'
    },    {
      id: 'truffled',
      name: 'Maybe Truffled',
      art: 'https://cdn.jsdelivr.net/gh/lauraevan/greatestgreatest-revive@main/icons/hollow-knight.webp',
      tag: 'jsdelivr · catalog',
      desc: 'The Truffled library, 6,000 entries deep. Icons included, some titles hosted off-site.',
      loader: 'truffled',
      catalog: 'https://cdn.jsdelivr.net/gh/lauraevan/greatestgreatest-revive@main/games-data.js',
      base: 'https://cdn.jsdelivr.net/gh/lauraevan/greatestgreatest-revive@main/'
    },    {
      id: 'chickenkings',
      name: 'Chicken Kings Vault',
      art: 'https://cdn.jsdelivr.net/gh/carbonicality/ChickenKingsVault@main/gameimages/2048.png',
      tag: 'jsdelivr · manifest',
      desc: 'The Chicken Kings Vault. 820 single-file games with cover art, all mapped from one manifest.',
      loader: 'ckv',
      manifest: 'https://cdn.jsdelivr.net/gh/carbonicality/ChickenKingsVault@main/games.json',
      base: 'https://cdn.jsdelivr.net/gh/carbonicality/ChickenKingsVault@main/gamefiles/',
      covers: 'https://cdn.jsdelivr.net/gh/carbonicality/ChickenKingsVault@main/gameimages/'
    },    {
      id: 'strongdog',
      name: 'StrongD0g',
      art: 'https://cdn.jsdelivr.net/gh/strongdoggames/strongdog.github.io@master/img/drivemad.jpg',
      tag: 'jsdelivr · catalog',
      desc: 'StrongD0g\u2019s page, 250+ games with covers, scraped from its own index.',
      loader: 'strongdog',
      catalog: 'https://cdn.jsdelivr.net/gh/strongdoggames/strongdog.github.io@master/index.html',
      base: 'https://cdn.jsdelivr.net/gh/strongdoggames/strongdog.github.io@master/'
    },    {
      id: 'fourgames',
      name: '4games',
      art: 'https://ik.imagekit.io/nowebfilternovember/images2048.png',
      tag: 'jsdelivr \u00b7 math.json',
      desc: '4games \u2014 260 single-file browser games with covers, mapped from one math.json manifest. Two repo mirrors behind it.',
      loader: 'fourgames',
      manifest: 'https://cdn.jsdelivr.net/gh/learningapi/mathassignments@main/math.json',
      base: 'https://cdn.jsdelivr.net/gh/learningapi/mathassignments@main/',
      mirror: 'https://cdn.jsdelivr.net/gh/electricxmaxx/mathassignments@main/'
    },    {
      id: 'seraph',
      name: 'Seraph',
      art: 'https://cdn.jsdelivr.net/gh/a456pur/seraph@main/images/thumbnails/supermariobros.jpg',
      tag: 'jsdelivr \u00b7 games folder',
      desc: 'The Seraph shelf \u2014 501 games, each one a folder in the repo, every cover pulled from images/thumbnails. Read straight from its own catalog page.',
      loader: 'seraph',
      catalog: 'https://cdn.jsdelivr.net/gh/a456pur/seraph@main/games/index.html',
      base: 'https://cdn.jsdelivr.net/gh/a456pur/seraph@main/games/',
      covers: 'https://cdn.jsdelivr.net/gh/a456pur/seraph@main/images/thumbnails/'
    },    {
      id: 'legoshi',
      name: 'Legoshi\u2019s Collection',
      tag: 'github \u00b7 singlefile',
      desc: 'Legoshi\u2019s own shelf \u2014 five single-file builds from orion222222/games. Two stream from the repo; three are 200 MB+ release builds pulled through a mirror and framed locally.',
      loader: 'list',
      games: [
        {
          id: 'suzy-says',
          name: 'Suzy Says',
          desc: '25 MB single-file build, stored in the repo.',
          size: '25 MB',
          // Construct export: its renderer detection needs a real document URL,
          // so it is framed from the mirror that serves it as text/html rather
          // than through the blob save bridge. #webgl skips a dead WebGPU start.
          url: 'https://raw.githack.com/orion222222/games/main/games/suzy-says/suzy-says.html',
          alt: 'https://raw.githubusercontent.com/orion222222/games/main/games/suzy-says/suzy-says.html',
          raw: true,
          hash: 'webgl',
        },
        {
          id: 'lucky-strike-casino',
          name: 'Lucky Strike Casino',
          desc: '8 MB single-file port. Plays in-frame once its itch.io guard is dropped.',
          size: '8 MB',
          url: 'https://cdn.jsdelivr.net/gh/orion222222/games@main/games/lucky-strike-casino/lucky-strike-casino.html',
          // the port's only itch hook is one tag that bounces any frame not on
          // *.itch.io to embed-hotlink; cutting it leaves the game itself intact
          strip: ['<script[^>]*static\\.itch\\.io\\/htmlgame\\.js[^>]*>\\s*<\\/script>'],
        },
        {
          id: 'casualties-unknown',
          name: 'Casualties Unknown',
          desc: '306 MB standalone build, served from the v1 release.',
          note: 'Lighting is broken in this build.',
          size: '306 MB',
          asset: 'https://github.com/orion222222/games/releases/download/v1/CasualtiesUnknown-Standalone.html',
          file: 'CasualtiesUnknown-Standalone.html',
          download: 'https://github.com/orion222222/games/releases/tag/v1',
        },
        {
          id: 'scritchy-scratchy',
          name: 'ScritchyScratchy',
          desc: '211 MB single-file build from the scritchy-v1 release.',
          size: '211 MB',
          asset: 'https://github.com/orion222222/games/releases/download/scritchy-v1/scritchy-scratchy.html',
          file: 'scritchy-scratchy.html',
          download: 'https://github.com/orion222222/games/releases/tag/scritchy-v1',
        },
        {
          id: 'tcg-card-shop-simulator',
          name: 'TCG Card Shop Simulator',
          desc: 'MILKDUD\u2019s 1.6 GB port, from the tcg-v1 release.',
          note: 'Largest build here \u2014 give the mirror a minute.',
          size: '1.6 GB',
          asset: 'https://github.com/orion222222/games/releases/download/tcg-v1/tcg-card-shop-simulator.html',
          file: 'tcg-card-shop-simulator.html',
          download: 'https://github.com/orion222222/games/releases/tag/tcg-v1',
        }
      ]
    },    {
      id: '3kh0',
      name: '3kh0',
      art: 'https://cdn.jsdelivr.net/gh/3kh0/3kh0-lite@main/projects/slope/slope4.jpeg',
      tag: 'jsdelivr \u00b7 games.json',
      desc: 'The 3kh0 shelf \u2014 143 games with their own artwork, read from the site\u2019s config/games.json. Folder-per-game builds, played straight off the CDN.',
      loader: 'threekh0',
      manifest: 'https://cdn.jsdelivr.net/gh/3kh0/3kh0-lite@main/config/games.json',
      base: 'https://cdn.jsdelivr.net/gh/3kh0/3kh0-lite@main/'
    },    {
      id: 'st4tue',
      name: 'St4tue\u2019s Collection',
      tag: 'github \u00b7 singlefile',
      desc: 'St4tue\u2019s own shelf \u2014 three single-file ports from orion222222/ports. Each build carries its own CDN base, so the games stream from the repos holding their assets.',
      loader: 'list',
      games: [
        {
          id: 'boil-noodles',
          name: 'Boil Noodles at Night',
          desc: 'Unity WebGL build, five Build parts totalling 31 MB, based at SomeRandomFella/portsandrips.',
          url: 'https://cdn.jsdelivr.net/gh/orion222222/ports@add-game-2/games/1'
        },
        {
          id: 'rocket-league',
          name: 'Rocket League',
          desc: 'Unofficial web port \u2014 60 MB of gzipped wasm chunks from Ale7208/Rocket-Leage-Webport.',
          url: 'https://cdn.jsdelivr.net/gh/orion222222/ports@add-game-2/games/2'
        },
        {
          id: 'beach-buggy-racing',
          name: 'Beach Buggy Racing',
          desc: 'Unity web port \u2014 twelve 16 MB wasm chunks from Ale7208/Beach-Buggy-Racing-Webport.',
          url: 'https://cdn.jsdelivr.net/gh/orion222222/ports@add-game-2/games/3',
          // the build loads assets/game.js relatively, and the file lives two
          // folders away from the repo that holds it
          base: 'https://cdn.jsdelivr.net/gh/Ale7208/Beach-Buggy-Racing-Webport/'
        }
      ]
    }
  ],
  fmhy: {
    name: 'FMHY',
    desc: 'Free Media Heck Yeah — the entire wiki, mirrored inside the arcade and searchable.',
    source: 'https://github.com/fmhy/FMHY',
    pages: [
      { i: 'home', t: 'Wiki Index', e: '\u{1F3E0}' },
      { i: 'adblock', t: 'Adblocking / Privacy', e: '\u{1F4DB}' },
      { i: 'artificialintelligence', t: 'Artificial Intelligence', e: '\u{1F916}' },
      { i: 'streaming', t: 'Movies / TV / Anime', e: '\u{1F4FA}' },
      { i: 'music', t: 'Music / Podcasts / Radio', e: '\u{1F3B5}' },
      { i: 'gaming', t: 'Gaming / Emulation', e: '\u{1F3AE}' },
      { i: 'reading', t: 'Books / Comics / Manga', e: '\u{1F4D7}' },
      { i: 'downloading', t: 'Downloading', e: '\u{1F4BE}' },
      { i: 'torrenting', t: 'Torrenting', e: '\u{1F300}' },
      { i: 'educational', t: 'Educational', e: '\u{1F9E0}' },
      { i: 'mobile', t: 'Android / iOS', e: '\u{1F4F1}' },
      { i: 'linux', t: 'Linux / macOS', e: '\u{1F427}' },
      { i: 'noneng', t: 'Non-English', e: '\u{1F30F}' },
      { i: 'misc', t: 'Miscellaneous', e: '\u{1F4C2}' },
      { i: 'storage', t: 'Storage', e: '\u{1F5C4}\u{FE0F}' },
      { i: 'streamsitegrading', t: 'Stream Site Grading', e: '\u{1F4CA}' },
      { i: 'backups', t: 'Backups', e: '\u{1F512}' },
      { i: 'fmhydiscord', t: 'FMHY Discord', e: '\u{1F4AC}' }
    ],
    quick: [
      { n: 'Search FMHY', d: 'Search the entire wiki', u: 'https://redd.it/105xraz' },
      { n: 'Edit FMHY', d: 'Make changes to the wiki', u: 'https://fmhy.net/other/contributing' },
      { n: 'Selfhost FMHY', d: 'FMHY selfhosting guide', u: 'https://fmhy.net/other/selfhosting' },
      { n: 'Site Hunting Guide', d: 'Help find new sites', u: 'https://www.reddit.com/r/FREEMEDIAHECKYEAH/wiki/find-new-sites' }
    ],
    legend: [
      ['\u{1F310}', '3rd party indexes'],
      ['\u{21AA}\u{FE0F}', 'Section links'],
      ['\u{2B50}', 'Community recommendations']
    ]
  },
  tools: {
    id: 'tools',
    name: 'Tools',
    kind: 'tool',
    route: '#/tools',
    tag: 'jsdelivr · apps',
    desc: 'Emulators, a Flash player, a Windows 11 sandbox and other utilities from the Seraph app shelf.',
    loader: 'seraph',
    catalog: 'https://cdn.jsdelivr.net/gh/a456pur/seraph@main/apps/index.html',
    base: 'https://cdn.jsdelivr.net/gh/a456pur/seraph@main/apps/',
    covers: 'https://cdn.jsdelivr.net/gh/a456pur/seraph@main/images/thumbnails/'
  },
  comingSoon: [
    { id: 'nowgg', name: 'Now.gg', desc: 'Cloud Android games. Needs a launcher bridge before it ships.' },
    { id: 'dahub', name: 'Dahub', desc: 'Stash requested by the community. Waiting on a CDN map.' },
    { id: 'emulated', name: 'Emulated', desc: 'Emulator-first stash with ROM hand-off.' }
  ],
  browsers: [
    { id: 'refract', name: 'Refract', desc: 'Fast tabbed proxy. Two mirrors on hand.', urls: ['https://d2psxljgjvhk1.cloudfront.net', 'https://dolx69675hbws.cloudfront.net'] },
    { id: 'solara', name: 'Solara', desc: 'Lightweight proxy served as a single document.', urls: ['https://quizharbor.s3.amazonaws.com/index.svg'] },
    { id: 'invsi', name: 'InvsiBrowser', desc: 'Cloaked proxy that dresses itself up as a shoe store.', urls: ['https://mkmshoes.com/'] },
    { id: 'aether', name: 'Aether', desc: 'Three study-portal mirrors on Google Storage. Cycle mirrors from the rail.', urls: [
      'https://storage.googleapis.com/ti84calc/study.html',
      'https://storage.googleapis.com/aetherinstitution/study.html',
      'https://storage.googleapis.com/apushistory/study.html'
    ] }
  ]
};

/* ---------------- your own browsers ---------------- */
// Custom browsers live beside the built-ins but only in this device's storage.
const BROWSER_KEY = 'browsers';

function customBrowsers() {
  const list = store.get(BROWSER_KEY, []);
  if (!Array.isArray(list)) return [];
  return list.filter((b) => b && b.id && b.name && Array.isArray(b.urls) && b.urls.length);
}
function saveCustomBrowsers(list) { store.set(BROWSER_KEY, list); }
function allBrowsers() { return CONFIG.browsers.concat(customBrowsers()); }
function findBrowser(id) { return allBrowsers().find((b) => b.id === id) || null; }

function cleanUrl(raw) {
  const text = String(raw || '').trim();
  if (!text) return '';
  const full = /^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : 'https://' + text;
  try {
    const url = new URL(full);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    return url.href;
  } catch (e) { return ''; }
}

function removeBrowser(id) {
  const gone = customBrowsers().find((b) => b.id === id);
  if (!gone) return;
  saveCustomBrowsers(customBrowsers().filter((b) => b.id !== id));
  if (SETTINGS.browser === id) { SETTINGS.browser = CONFIG.browsers[0].id; saveSettings(); }
  toast('REMOVED ' + gone.name.toUpperCase());
  if (currentHash().indexOf('/browse/' + id) !== -1) goHash('#/browser');
  else render();
}

function openBrowserEditor(id, onDone) {
  const list = customBrowsers();
  const editing = id ? list.find((b) => b.id === id) : null;
  openModal({
    title: editing ? 'Edit browser' : 'Add a browser',
    body: `
      <p class="hint" style="margin-top:0">Your own proxy links. They are saved in this browser only and show up wherever a browser can be picked.</p>
      <label class="edit-label" for="bw-name">Name</label>
      <div class="search-wrap" style="max-width:none">
        ${icon('globe')}
        <input id="bw-name" type="text" maxlength="40" autocomplete="off" placeholder="My proxy" value="${esc(editing ? editing.name : '')}">
      </div>
      <label class="edit-label" for="bw-url">Link</label>
      <div class="search-wrap" style="max-width:none">
        ${icon('ext')}
        <input id="bw-url" type="url" autocomplete="off" placeholder="https://my-proxy.example" value="${esc(editing ? editing.urls[0] : '')}">
      </div>
      <label class="edit-label" for="bw-desc">Note <span class="lbl-opt">optional</span></label>
      <div class="search-wrap" style="max-width:none">
        ${icon('doc')}
        <input id="bw-desc" type="text" maxlength="90" autocomplete="off" placeholder="What it is good for" value="${esc(editing ? (editing.desc || '') : '')}">
      </div>
      <p class="hint" id="bw-err" style="min-height:16px"></p>`,
    footer: `<button class="btn ghost" data-close>Cancel</button>
      <button class="btn primary" data-bw-save>${editing ? 'Save changes' : 'Add browser'}</button>`,
    onMount: (wrap) => {
      const err = $('#bw-err', wrap);
      const nameEl = $('#bw-name', wrap);
      const urlEl = $('#bw-url', wrap);
      nameEl.focus();
      const commit = () => {
        const name = nameEl.value.trim();
        const url = cleanUrl(urlEl.value);
        const desc = $('#bw-desc', wrap).value.trim();
        if (!name) { err.textContent = 'Give it a name first.'; nameEl.focus(); return; }
        if (!url) { err.textContent = 'That link does not look like a working http or https address.'; urlEl.focus(); return; }
        const clash = customBrowsers().some((b) => b.id !== (editing && editing.id) && b.name.toLowerCase() === name.toLowerCase());
        if (clash) { err.textContent = 'You already have a browser called ' + name + '.'; nameEl.focus(); return; }
        const next = customBrowsers();
        const id = editing ? editing.id : 'own-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const entry = { id, name, desc, urls: [url], custom: true };
        const at = next.findIndex((b) => b.id === id);
        if (at >= 0) next[at] = entry; else next.push(entry);
        saveCustomBrowsers(next);
        closeModal();
        toast((editing ? 'SAVED ' : 'ADDED ') + name.toUpperCase());
        if (onDone) onDone(entry.id); else render();
      };
      $('[data-bw-save]', wrap).onclick = commit;
      [nameEl, urlEl].forEach((el) => {
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } });
      });
    }
  });
}

/* ---------------- storage ---------------- */
const PREFIX = 'st4.';
// Set when local data is wiped: derived caches stay out of storage until the next
// load, so "wipe everything" does not immediately refill itself.
let cachesFrozen = false;
const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(PREFIX + key); return v === null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  },
  del(key) { try { localStorage.removeItem(PREFIX + key); } catch (e) {} },
  // Walking backwards avoids both a temporary array and the index shift that
  // removeItem causes while iterating forwards.
  wipe() {
    cachesFrozen = true;
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && k.startsWith(PREFIX)) localStorage.removeItem(k);
      }
    } catch (e) {}
  },
  keys() {
    const out = [];
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(PREFIX)) out.push(k); } } catch (e) {}
    return out;
  }
};

/* Clear on exit: a reload keeps sessionStorage, a closed tab does not, so the
   wipe runs on the next open instead of firing on every refresh. */
try {
  if (sessionStorage.getItem(PREFIX + 'exiting')) {
    sessionStorage.removeItem(PREFIX + 'exiting');
    localStorage.removeItem(PREFIX + 'pendingWipe');
  } else if (localStorage.getItem(PREFIX + 'pendingWipe')) {
    store.wipe();
  }
} catch (e) {}

const DEFAULT_SETTINGS = {
  theme: 'default', themePicked: false, motion: 'off', scanlines: 'off', titlespeed: 'normal',
  cache: true, remember: true, browser: 'refract',
  accent: 'mono', accentCustom: '#9ad4ff',
  bg: 'art', bgImage: '', bgDim: 55,
  cursor: 'default', solid: false,
  cloak: false, hoverCloak: true, cloakPreset: 'docs', cloakCustom: '',
  gameCloak: true, hideRoute: false,
  panic: false, panicKey: 'esc2', panicDecoy: 'docs',
  clearExit: false, quiet: true,
  radius: 'soft', density: 'comfy', docklabels: 'on', glow: 'on',
  navpos: 'left', typepair: 'arcade', bg3d: 'on',
  contrast: 'auto', reduce: 'off', lettering: 'on', frameStrict: false,
  landing: 'home', newTabGames: false, awake: false,
  fx: 'on', artTiles: 'full', packOnStart: 'on',
  forms: { suggestions: CONFIG.forms.suggestions, help: CONFIG.forms.help }
};

const TYPEPAIRS = [
  { id: 'arcade', name: 'Arcade', note: 'Grandstander + Inter' },
  { id: 'editorial', name: 'Editorial', note: 'Instrument Serif + Inter' },
  { id: 'grotesk', name: 'Grotesk', note: 'Space Grotesk + Inter' },
  { id: 'terminal', name: 'Terminal', note: 'JetBrains Mono + Inter' },
  { id: 'plain', name: 'Plain', note: 'Inter only — the most readable' }
];

let SETTINGS = Object.assign({}, DEFAULT_SETTINGS, store.get('settings', {}));

// v0.1.8 parked the title wobble: existing profiles get it switched off once,
// then the Appearance toggle still works normally.
const SETTINGS_REV = 5;
if ((store.get('settingsRev', 0) || 0) < SETTINGS_REV) {
  SETTINGS.motion = 'off';
  SETTINGS.bg = 'art';
  SETTINGS.forms = Object.assign({}, SETTINGS.forms);
  ['suggestions', 'help'].forEach((k) => {
    if (!SETTINGS.forms[k]) SETTINGS.forms[k] = CONFIG.forms[k];
  });
  store.set('settingsRev', SETTINGS_REV);
  saveSettings();
}
SETTINGS.forms = Object.assign({}, DEFAULT_SETTINGS.forms, SETTINGS.forms || {});

function saveSettings() { store.set('settings', SETTINGS); }

/* ---------------- appearance helpers ---------------- */
const ACCENTS = [
  { id: 'mono', name: 'Mono', color: '' },
  { id: 'ice', name: 'Ice', color: '#9ad4ff' },
  { id: 'mint', name: 'Mint', color: '#9df0c4' },
  { id: 'amber', name: 'Amber', color: '#ffd08a' },
  { id: 'rose', name: 'Rose', color: '#ffb0c8' },
  { id: 'violet', name: 'Violet', color: '#c6b3ff' },
  { id: 'lime', name: 'Lime', color: '#cdf58a' }
];
const BG_MODES = [
  { id: 'art', name: 'Game art' },
  { id: 'drift', name: 'Pixel drift' },
  { id: 'grid', name: 'Grid' },
  { id: 'image', name: 'Image' },
  { id: 'none', name: 'None' }
];
const hexToRgba = (hex, a) => {
  const h = String(hex || '').replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(v, 16);
  if (!Number.isFinite(n)) return 'rgba(255,255,255,' + a + ')';
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
};
const accentValue = () => {
  if (SETTINGS.accent === 'custom') return SETTINGS.accentCustom || '';
  const found = ACCENTS.find((a) => a.id === SETTINGS.accent);
  return found ? found.color : '';
};

/* ---------------- school titles & opaque game links ---------------- */
// A game page wears a school-ish name: the tab strip and the address bar stay
// plausible, the game's own name never leaves the page.
const SCHOOL_TITLES = [
  'Chapter 4 Review', 'Cell Division — Notes', 'Lab Report Draft', 'Reading Response #2',
  'Unit 5 Vocabulary', 'Algebra II — Practice Set', 'Essay Outline', 'Chemistry Worksheet',
  'History Timeline', 'Study Guide — Midterm', 'Physics Problem Set', 'Poetry Analysis',
  'Biology Flashcards', 'Grammar Exercises', 'Map Skills Worksheet', 'Book Notes Ch. 3',
  'Independent Reading Log', 'Geometry Warm-Up'
];
const hashStr = (str) => {
  let h = 2166136261;
  const t = String(str);
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};
const schoolName = (seed) => SCHOOL_TITLES[hashStr(seed) % SCHOOL_TITLES.length];
const schoolTabTitle = (seed) => schoolName(seed) + ' - Google Docs';
const onGameRoute = () => {
  const root = currentHash().replace(/^#\/?/, '').split('?')[0].split('/')[0];
  return root === 'play' || root === 'p';
};
const hideRoutes = () => !!(SETTINGS.cloak || SETTINGS.hideRoute);
const routeMap = () => {
  const m = store.get('route.map', {});
  return m && typeof m === 'object' && !Array.isArray(m) ? m : {};
};
function gameToken(stashId, gid) {
  const key = stashId + '/' + gid;
  const map = routeMap();
  for (const tok of Object.keys(map)) if (map[tok] === key) return tok;
  let tok = hashStr(key).toString(36);
  let n = 1;
  while (map[tok] && map[tok] !== key) tok = hashStr(key).toString(36) + (n++).toString(36);
  map[tok] = key;
  const keys = Object.keys(map);
  if (keys.length > 500) keys.slice(0, keys.length - 500).forEach((k) => delete map[k]);
  store.set('route.map', map);
  return tok;
}
function gameHref(stashId, gid, extra) {
  const tail = extra ? '?' + extra : '';
  if (!hideRoutes()) return '#/play/' + encodeURIComponent(stashId) + '/' + encodeURIComponent(gid) + tail;
  return '#/p/' + gameToken(stashId, gid) + tail;
}

/* ---------------- cloak ---------------- */
// Real tab icons, not look-alikes: each one is the artwork the site actually
// serves as its favicon, inlined at 32px so the disguise needs no network.
const CLOAKS = [
  { id: 'docs', name: 'Google Docs', title: 'Untitled document - Google Docs' },
  { id: 'classroom', name: 'Classroom', title: 'Home - Classroom' },
  { id: 'drive', name: 'Google Drive', title: 'My Drive - Google Drive' },
  { id: 'khan', name: 'Khan Academy', title: 'Khan Academy | Free Online Courses, Lessons & Practice' },
  { id: 'google', name: 'Google', title: 'Google' },
  { id: 'newtab', name: 'New Tab', title: 'New Tab' },
  { id: 'custom', name: 'Custom', title: '' }
];
const ARCADE_ICON_EL = document.querySelector('link[rel="icon"]');
const ARCADE_ICON = (ARCADE_ICON_EL || {}).href || '';
const ARCADE_ICON_SIZES = ARCADE_ICON_EL ? ARCADE_ICON_EL.getAttribute('sizes') : null;
const CLOAK_ICONS = {
  docs: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAB6klEQVR42u2XO27bQBCG/392+RLzgu/gKrfwHVyoS5VTyJV1iDgI4M4pdIYwZeoYSOUqN0iRmDK5u5OCEmDEFG3xISCApyOI2fnn8ZGzBICT5a9Tk+QLX929BWAwrXkTJz/83Z9lsXiz4sny9pTWfCbFBLdWgJw2vqrYlKrBq/NzIcM5KcbXpZ8+OACQvi49KYYM51ahx1qvlRSDAxkpJtRrBXFsAQp25D1WObRdBQHQdjm6MI4AI7vf7RRAAC9TDi+DAmWl7VVoE8BN5i8y4vJ9illMaI92bH1uK8W7j2v8LhVWHrajswJZTGTJMAGP+e4WQCBP2HsYtz55wk64batyAlWt+PS1QmSHjUDtmrPIdhpajxcClQMuigqqQ5lvhlnYowWvM073HXjqED5j+Izhf4fhg5ITeHUoDMlG/H0RCsCHqTHcRKydonL77VWjYOgUsASuvtW4+FLhKOeTd4lRMHQBsAJEBnvPzCgYRpuNJ4lGENAHw6DN8H3/6ZHGzfOgCmwx/FBU3X+SfyyJiCzmcAHbFhzl3AcCBN0v+04BeITfsUwADdCha0evG5oCGoTgjUTNXe1wsYOXKCXBG1GVM9XgTZT1oLhfeBNlRjV4VTmTYjFbqSvnFFwDPEDXGSi4VlfOi8Vs9ReacvaIREikpwAAAABJRU5ErkJggg==',
  classroom: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAFMklEQVR42s2X26tVVRTGf2Ouyz5nX87NczqiaVRqpgZCUkoGBiHac1k9dnso/4P+BiEIe4gKeujJlwhMTocwg6zoahRWgpqokR5Pnts+++x1maOHtfZel7M39iDoggV7zDH3GmN+8xvfmBPu8COdH3oMhwnkFLDvNgY4VbL3AcygcoiYu+ERVQSU5S+2v2ZM+HRsVTO37eCT2bZk5/3aGdPcF1I7neoaKzaS6fozs++rVXFF0KWTm1+pjQbv0orBWOjmoMlbtrsBtRhQS/7uf3N2DDTMc62poUhk/kMXgLi5n8DES00bzEeem8Tr/RFdlUAPW0tzVVEEI5YRpx01nNiP49YBIEnAqlqsdZbVdV+c2+fOWR8XxXaCqubS0Z72rXyhCqMSMDU+RUPbjlVRADfbb0UVFvFYwMPt7J7m15ILlA+yyi76AEIEJ+frPG5GJgEURxWH5JVuwF6r7ZWQ5liSH0nG3C5pVyWQoWBza1ItBs/TUBCMSBfyzvwCVXMFpYXa6JlAbrJqicsZF0iDBzakGbVRVQbdCr5xC/CXn37jSQJWU7Jq3+CZdAorNmR9dYw3th0EhaNnT3ClOdtNohxY+obvwYE8aJpDJLIxRgxGwIjw1u6X2XvvDgA2Da3l0MkjaFJRxBrjiMkh2guPpAuYskO7PEhTU4sgTFZHqboV2jZi2K+ybWQDrVaL5dYy20Y3MOxXCWxE1fVZWx1FRPpsSHHM9HSk24EmK9oyuo7HJjezc+J+al6F68vzHLt4msHKINVKlWPnT3O9tUDNrfDoxIM8PrmFrSPriQtLL6WjNr8FuR1XLZWXUPcGMGKouhU8cfEchze//4hPLn2HqvLt9XNUXA/fcal6FRwx1L1BhKRKJAd5fw6opJJZLhnl19lLLAQtZlcWudqcZcivsmviPuruAAC7JjZxdu4yV5qz/DRzgTUDDS4uXENRDKYEe0eqpZcOUJCTSC0igiOG6615muEKLzzwJIe3HWTz0DoG/SSBVtDi3MLfHD17gs+v/kKsFs+4CO2UkJLKmt5KBzL4Y7VU3QrbxzYyVmkQ2Ig9Ew/x+tYDxDamFQfMrywC4Ihhx8hG3tt7mHd+P8HXM3/iicONlUV++/cvlsM2iJag1TwJcwKaki+yls3D61hfG8eIIbQxT9yzFTyDYwx1v8bwQIPhgQZ1v4ZjDHiGvZMPE9oII4YN9XG2jKwn0hjR3proZmNa4ICIcDNowsI1rFraNmT66hkuLd2gHQeISKIcuU7oOz5/zF3m2vIcc6aJiDDXbiZk7CFqfTlg1eIjXJj/B9uVX/hx5jyRjUGyLkmnXwhYq7jGUDFedzNNyqGwTMQiCW2hDDtTHDE4It0VNhy30C/KnzNiULXZOQKw1hJrvKpLlhDI3LJKtYqqqFqWriR8EIc0o5VU0DvzFd+41Dy/c/hEstR6V0GIEKbTbOG8WRST7NQmBDbivtoEu9dsIYgjRLLgl5ozfHPjHDg+IVEfBNJzpaAMSxuLxev0d1mt4PmPOCLcjJZ4auwR3t7zElG4hCuGSC1upc6nF77i55kfqJshGtrOlmA1S8CIFUTiKmF0fGwavWUX1wIMiuIGXzJz/AhxoGnSSfY7NeLMeBvHT9halyACDEkRpQhEfIbL840qgw3T/h/HCV0lKGChtog2BY0ynAwgRmBQwVGweDhgLFPdi4kIevPj6que0f2hoqbv8cH2zMmiSaC0PG2YTVVsirbi+BbPKDZmeuhZPlDt06Hu+OX0tt9IczfTu+5y+h/HDzMK5tyc8wAAAABJRU5ErkJggg==',
  drive: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAADyElEQVR42u2XXWhcRRTH/2dmdu/N7mY/4m53Exs3haBBI4S2kUQDZgPiB6UWTb8M0pJHpWqgn9KHFi2JvqQvSguKWIINjVXEQq2NbKDVPjQWwRSLruDDtl1I0CSuzWZ37h0fyq6Jezf3JvFB0PM2M2fO/M7MOWdmgP+60HInRI882kwww1ZjhqL05NErqeXYE04VN3z0fNNc9s47v976rauSDieFbz4JnG8PzfRSAhkndpkTpc4PduvE8LnH73lcuCszdwRm0er/42lpiBGnjjkC+F3PvgqgEQAPxYIFy60khbfv/yVXZJGjvOcfAWg9szVGpA4X25pHc+levUyvJzaFei1fGlCgAZWEvmoA0zT7AfgW9gWjAdCC8PULif3xm3+fulaa4sCqANYPP9dGwO6y7XYL+ELVpfbr8bTpF7LcgMLBuaTesGIADhqsNOaPVM9zwfGAZw47Y1OV1HRuGP0rAmgd7u5RQFvFAkKk1dQGJ95/MPUjo8p2CGpH4aLoWBbAQ2e2+hSpAbvz07x6Kq7Pzzood4MqaV1zLAE8hjoAhbU2ZnMmY/ug0Ocg2zYWDNcuRwBtp7c0KFJ7HdTw49e2jaRcT8jLCjRsr6/eVEkEbQEksX7ANn8zdxg7Vmy4eGEfgJzNnJhVWi4C2Hi6uxOgHXbeKMLB69tGsiXvEkiDYBszUNibS2qNlgCdyU4BUoMOznP82+1nPyyrDUy+BSBtd/lxwxi0BMhmanYBaLGtjFB7LM84gRzBPnYAbCpcFE8ueg+0fLolKObZTwCFbbZwaHzn2ReXUimMiksAOmwi8oZg8mFKQDIA4Hn+rO3iQI4b6pDtMZvU5yAWmqS8W5wEAMz88Mw6MJpSpssagudv11RFrnjnu97oOnZqSdtPXQV6jYFzm2eHNijJai28L5DLSBtKNAA/3wXI3nrkKpGquAMu4aqtrqvfBMDt5I4fQt/MY99/HfDKrKU5AOtMrsZLQZipm7oA4EYlg2uCNXmniwNAnmuBz+IvmEsUsdHYl+MTf2XBkYQEma9ZKXs1HX6P1/HiRTl/XzcynnuthqTBVV9ZGt4+0XIBwBeLSQnRUBgrkQK52KnGly1uUfVe0fuySsg52wOg9LII+HzQ3G6sVK6F2zERWr+wa1pIeahiKU6/25wiqOMAwBjDmtA9+dV+PE427Z8ziBfz73Bo7LvpJS+jAhdHAbocDYZvcmLu1QJMVkWrzsW3pwH6OGL4Tjr6GUVeuu5rrqt/hcDaFVv8IF3210up6Uhu8qvhS70naGxM4n/5t8mfPpojYNWO/NEAAAAASUVORK5CYII=',
  khan: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAADsUlEQVR42s2XX0zbVRTHP7ctLaSF0g4osAegjkE2BScZyoIPe5hUBwMXpw9LTHzQxC2BZTPBzETj4pYwswVINrMnEzN8UBPpWBSyTHhAxroskRkXZHOMTElXO9rKH2nX9vowaej6/2dNdt5+59x7zveee+75na9AiYyOaliaOoCUXQAI0Yeh/iw7dwYzdSUyDm7v3QX0gtzymKubwCHaD136fwBcPGslHDiFlB3JPYpBVNojtB64kx0AI1/o8S8cBY4gpS69Ywk/cAqd+QQtby4rBzDUvx8Z6kGyUVGtCP5AqLtp6xzIDMDFvgZCsh/kDrIiYgK16KS163pyACOfleD3n0DKtwAV2ZUwQnyOTneUlnddsQDsvbtAfg0YU3kq1Og4ubWZVov10U0579B9cxxv0J8OEB+IfWuvRbMuF+eQqYOrEQw3ddBYWBrRvV3xNHUFRTSPf0UImcqFEcE5wEpUmqWsSge+raQiKviaPG8qxVZSkd5lrIuV8T3X5psV2RJJxgCmFxcU2bIGYNg1h8PrjNE7vE6GXXMZA9DEUw5ub6OuoIhby17szt/4Zv4WrsDfAISQ2K4Mxn0F6wuwWJvHa+XVtJda2aw3ceMvNx3XhtIDkKfWUKU3UqU38lJJBSe3vEjP7Wt8evs6q+EQ3qCfd6YuA5dj9uaq1Lz3VAPvV29Hr8mJ6GeWPelnwP3vaddEr8nhWO0OWi1W2q7aI9l4XIq1eVxo3MML5rIY24PAavo18Mvig7iLG02l/Nj8BqYcXdzmNN78etzgyXzGBfCD+17CotlkKOTL516O+Ymcb7Cx2WBKuC+Rz7gAJj1OJhbmEzcjSyX7yqsj33vLNrHbkriPTSzMM+lxZvYMP5lxJH0+H9c0RbJwrKYp6drjSXwlBPC96y6jSa6iNt/MNmMx9QVFbC3YkHDdmPse37nuKmtErzqG+MnnSmjfbanilSSpn/L9SYdjSHkn9AUD2CYH+XUpfoutMZip0ccvvJklDy2T3+ILBtIEIMRsvAX3/StsGxvgw+kJloMPo2xlOj1lufoo3UrwIR9NX+HZsfPc968kmhlnFQ0kG3P1HKysx2ap5Jn8IvzhEAA6lZqfF92MuOY4MzvF76tLaQ8kikcyAWzQ5ka6XMoxJOVI9kQMpdFTi+BC336gB2S5wsDzQDd7ugYQQionJgHPB0h5OCNiIsRptKbj/42YxFAz/2kk7SnIiB2V7nD2qNkTQ05j6PmNg8hw5yMvqn4MdWeU0PN/APllXSonTc5cAAAAAElFTkSuQmCC',
  google: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAE0klEQVR42r1XWWzUZRD/zfyXbrvb7aachYLiWijlsBxGDompNCiCGowPaDQRYx9QjDZBE9CQgAEUCQ+NxihKiAYPEmOMhoYjeJEiUAwUQiOBLiChdCmUlnaPdne+8YFt9yzdheo8fZnv+M3MNychQzLGFAB4UlUXACgH4AHgim7fBHAeQAMRHQCwm5lvYjDIGFMqIjtEJKgZkogERGS7MWbCHQOrqkNEtopIRO+QRCQsIluMMXnZaj1RRE7rIJGInDTGlKTDojTgM1V1LzMPT96TK5fR/es+hI8fQ+SiF6ajHVAFF7hh3etBTvlM2CsXwSoel06pVmZ+jIhO9CuAMWaiqtYlg0tLM/zbPkL3wV8A1dubjwj2hyvgXPEmrKIxKUIQ0TxmPpcigDHGqapHmXly/KXQ/lp01WyGhoJZfSPlOeBa9S7sFQuThThFRLOZOQgAHOd07yWDB777Ep2b12UNDgAaDKCn/s8UPjNPU9X1CRYwxpSq6mlmtuI179y8Lu3jNk8Jch6aB2t0MUAEab6MnvpDiDSd7TuTu+QZuKpXA0Tp/CFCRGXMfI4AQER2MPPyeGe7UfU8tDuUcNEaXYz86tXImTU7rWA9xw6jc+tG2OdXIH/lqoEibbtlWVWkqm5jTAsz5/Zu+mveQODnwwkXhpRNhXtTDcjlur3pA36Qw5lJqAeIqIhVdUk8uAa9sJdtg/3B1ti/DR2Ggg1bBwQHkBF41BccABZzNLfHNPDtAiwDx8LLcC69AMpROF9ZCXYXYrBJVRfYooUlxmz7rW+dU9YOW3E+cioX4T+iclu0qsUE8DcmOt6EOYDN1u8LlZv8GaOtXWpHxeSEtzwcV1JvUbg1KaGUDJq6ze0pWdTN+B+pJ5KaxjnaTMTF24iksDo7aAI47SlJqcMW7WSG9Zk8fwq0zdd3oqW9ESNNBEM4vR8ceCd92J1vNaj6PDGFj3KnCOBlAA0Jf174aN96T/dYPNfsQe2F37PW9miTpPAmjraSWQ0c7eFiAoxahjBs2NL1ANZ3zkQIFj459Q2uh9ozBu8KKb4/Ek7g3TOcUZRkASI6wAB2G2OCMa8fj8+ca/BDaHzfwbZQB6r/2ISOns4BwcMCbPixG23+RId7otyWLhXXcrR7/TZ+c9m0FXDYchMu/H3Dixf3vo2DzX/1C362/SJe3b0L9d6eBP5QJ+GpGSk+9DURdfWW4wmq2sgc87Q9Fw9i7eGatEDjC4oxt2gGxuUXgYhwNXgdx682ouHaGSgUVqgEDt/roMit9L3+2VzML7XitQ9Hy3FT36eIyBZmfiseaOeZn1Bz4qs7CjkSF/J8r+HlWeVY/khOsvk/sCxrTUJLpqoOY8wRZp4af3jfP3XYWP8pApHsuiKLLFSVvYCqaU8ngzcw8xwiCqVrSktU9RAzJ2SjlsA1fNywE/sv1cEM1JQCmDVyCqqnv4RJhZ5kcB8zzyMib79tuapON8bsSxYCAK74W7H/Uh3qfafQ1HEJN7o7oAq47S7c6xqD6SMmoXLsXJQW3peuAfER0ePM3JBJt1IiIicHcTA5oaqebKejPBH5UETCdwHcIyLvq2ru3QynJSLyhYj4swD2i8g2Y8z9A0ZLFoK4ACxOGs/dvVUNgLd3PCeiWiLqyuTdfwHdyH6Xk0c2BQAAAABJRU5ErkJggg==',
  // a tab with no favicon of its own falls back to the browser's grey page glyph
  newtab: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='8' r='6.1' fill='none' stroke='%239aa0a6' stroke-width='1.3'/%3E%3Cellipse cx='8' cy='8' rx='2.6' ry='6.1' fill='none' stroke='%239aa0a6' stroke-width='1.3'/%3E%3Cpath d='M1.9 8h12.2M3.1 4.7h9.8M3.1 11.3h9.8' stroke='%239aa0a6' stroke-width='1.3'/%3E%3C/svg%3E"
};
function setFavicon(href) {
  let link = ARCADE_ICON_EL || document.querySelector('link[rel="icon"]');
  if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
  if (!href || link.href === href) return;
  link.href = href;
  // the declared type and size have to follow the href, or the browser scales badly
  const mime = /^data:([^;,]+)/.exec(href);
  if (mime) link.type = mime[1];
  else link.removeAttribute('type');
  const sizes = href === ARCADE_ICON ? ARCADE_ICON_SIZES : '32x32';
  if (sizes) link.setAttribute('sizes', sizes);
  else link.removeAttribute('sizes');
}
function cloakTitle() {
  if (SETTINGS.gameCloak && onGameRoute()) {
    const seg = currentHash().replace(/^#\/?/, '').split('?')[0].split('/');
    return schoolTabTitle(seg.slice(1).join('/') || 'game');
  }
  if (!SETTINGS.cloak) return 'Fluxus';
  if (SETTINGS.cloakPreset === 'custom') return (SETTINGS.cloakCustom || '').trim() || 'Untitled document - Google Docs';
  const found = CLOAKS.find((c) => c.id === SETTINGS.cloakPreset);
  return found ? found.title : 'Untitled document - Google Docs';
}
// Tabs get the real characters: the browser's own UI font has them even when the
// page fonts do not.
const tabTitle = (t) => String(t).replace(/[aA]/g, '\u20B3').replace(/[uU]/g, '\u24E4');

function applyCloak() {
  if (panicOn) return;
  const disguised = !!(SETTINGS.cloak || (SETTINGS.gameCloak && onGameRoute()));
  document.title = disguised ? cloakTitle() : tabTitle('Fluxus');
  // a disguised tab wears the matching icon, not just the matching name
  const icon = SETTINGS.cloak ? (CLOAK_ICONS[SETTINGS.cloakPreset] || CLOAK_ICONS.docs)
    : (disguised ? CLOAK_ICONS.docs : '');
  setFavicon(icon || ARCADE_ICON);
  cloakTitles();
  watchTitles(hideHover());
  if (!hideHover()) $$('[data-cloak-href]').forEach((a) => uncloakLink(a));
}

/* ---------------- cloak: what a hover gives away ---------------- */
// Tooltips and the status-bar preview are the two places the browser paints a
// name the page did not choose, so both get dressed while the cloak is on.
const NO_TOOLTIP = new Set(['IFRAME', 'EMBED', 'OBJECT']);
const hideHover = () => !!(SETTINGS.cloak || SETTINGS.hoverCloak);

function cloakTitles() {
  if (hideHover()) {
    $$('[title]').forEach((el) => {
      if (NO_TOOLTIP.has(el.nodeName)) return;
      el.dataset.realTitle = el.getAttribute('title');
      el.removeAttribute('title');
    });
    return;
  }
  $$('[data-real-title]').forEach((el) => {
    el.setAttribute('title', el.dataset.realTitle);
    delete el.dataset.realTitle;
  });
}

// Renders hand out fresh tooltips long after the cloak went on, so watch the
// attribute instead of trusting a single sweep.
const titleWatcher = new MutationObserver((records) => {
  if (!hideHover()) return;
  records.forEach((rec) => {
    const el = rec.target;
    if (!el || el.nodeType !== 1 || !el.hasAttribute('title')) return;
    if (NO_TOOLTIP.has(el.nodeName)) return;
    el.dataset.realTitle = el.getAttribute('title');
    el.removeAttribute('title');
  });
});
function watchTitles(on) {
  titleWatcher.disconnect();
  if (on) titleWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ['title'], subtree: true });
}

function cloakLink(node) {
  const a = node && node.closest ? node.closest('a[href]') : null;
  if (!a || !hideHover() || a.dataset.cloakHref) return;
  const href = a.getAttribute('href') || '';
  if (!href || href === '#') return;
  a.dataset.cloakHref = href;
  a.setAttribute('href', '#');
}

function uncloakLink(node) {
  const a = node && node.closest ? node.closest('a[data-cloak-href]') : null;
  if (!a) return;
  a.setAttribute('href', a.dataset.cloakHref);
  delete a.dataset.cloakHref;
}

// The href comes back on mousedown / focus, before the browser acts on the
// click, so ctrl-click, middle-click and Enter all still work.
document.addEventListener('mouseover', (e) => cloakLink(e.target), true);
document.addEventListener('mouseout', (e) => {
  const a = e.target.closest ? e.target.closest('a[data-cloak-href]') : null;
  if (!a || (e.relatedTarget && a.contains(e.relatedTarget))) return;
  uncloakLink(a);
}, true);
document.addEventListener('mousedown', (e) => uncloakLink(e.target), true);
document.addEventListener('focusin', (e) => uncloakLink(e.target), true);
document.addEventListener('click', (e) => uncloakLink(e.target), true);

/* ---------------- panic ---------------- */
const PANIC_KEYS = [
  { id: 'esc2', name: 'Esc Esc' },
  { id: 'shift2', name: 'Shift Shift' },
  { id: 'ctrlshiftx', name: 'Ctrl+Shift+X' }
];
const PANIC_DECOYS = [
  { id: 'docs', name: 'Blank doc' },
  { id: 'classroom', name: 'Classroom' },
  { id: 'blank', name: 'Blank page' }
];
let panicOn = false;
let lastEsc = 0;
let lastShift = 0;
const PANIC_HTML = {
  docs: `
    <div class="pn-bar">
      <div class="pn-logo">&#9636; <span>Docs</span></div>
      <div class="pn-menu"><span>File</span><span>Edit</span><span>View</span><span>Insert</span><span>Format</span><span>Tools</span><span>Help</span></div>
    </div>
    <div class="pn-doc">
      <h1 class="pn-title">Untitled document</h1>
      <p class="pn-line" style="width:92%"></p>
      <p class="pn-line" style="width:78%"></p>
      <p class="pn-line" style="width:86%"></p>
      <p class="pn-line" style="width:64%"></p>
      <p class="pn-line" style="width:88%"></p>
      <p class="pn-line" style="width:41%"></p>
      <span class="pn-caret"></span>
    </div>`,
  classroom: `
    <div class="pn-bar">
      <div class="pn-logo">&#9633; <span>Classroom</span></div>
      <div class="pn-menu"><span>Classes</span><span>Calendar</span><span>To review</span></div>
    </div>
    <div class="pn-class">
      <h1>Classes</h1>
      <div class="pn-cards">
        <div class="pn-card"><div class="top"></div><div class="body">English 11<div class="sub">Period 2</div></div></div>
        <div class="pn-card"><div class="top" style="background:#fce8e6"></div><div class="body">Algebra II<div class="sub">Period 4</div></div></div>
        <div class="pn-card"><div class="top" style="background:#e6f4ea"></div><div class="body">US History<div class="sub">Period 6</div></div></div>
      </div>
    </div>`,
  blank: `<div class="pn-blank"></div>`
};
function panicHotkey(e) {
  if (e.repeat) return false;
  const key = SETTINGS.panicKey || 'esc2';
  const now = Date.now();
  if (key === 'ctrlshiftx') return !!(e.ctrlKey && e.shiftKey && String(e.key).toLowerCase() === 'x');
  if (key === 'shift2') {
    if (e.key !== 'Shift') return false;
    const hit = now - lastShift < 700;
    lastShift = now;
    return hit;
  }
  if (e.key !== 'Escape') return false;
  const hit = now - lastEsc < 700;
  lastEsc = now;
  return hit;
}
function setPanic(on) {
  const el = $('#panic');
  if (!el) return;
  panicOn = !!on;
  if (panicOn) {
    const kind = PANIC_HTML[SETTINGS.panicDecoy] ? SETTINGS.panicDecoy : 'docs';
    el.innerHTML = PANIC_HTML[kind];
    el.hidden = false;
    document.title = kind === 'classroom' ? 'Home - Classroom' : kind === 'blank' ? 'New Tab' : 'Untitled document - Google Docs';
    setFavicon(kind === 'classroom' ? CLOAK_ICONS.classroom : kind === 'blank' ? CLOAK_ICONS.newtab : CLOAK_ICONS.docs);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  } else {
    el.hidden = true;
    el.innerHTML = '';
    applyCloak();
  }
}

// --dim is the grey everything secondary is painted in, and themes sample it
// from artwork, so it can land under the 4.5:1 readable floor. When that
// happens (or when the reader asks for it) push it 45% of the way to --ink as
// an inline custom property, which no theme stylesheet can outrank.
const _probe = document.createElement('canvas');
_probe.width = _probe.height = 1;
const _probeCtx = _probe.getContext('2d', { willReadFrequently: true });

function colourToRgb(value, fallback) {
  const raw = String(value || '').trim();
  if (!raw) return fallback;
  _probeCtx.fillStyle = '#000000';
  _probeCtx.fillStyle = raw;        // an unparseable colour keeps the previous fill
  _probeCtx.fillRect(0, 0, 1, 1);
  const d = _probeCtx.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2]];
}

function relativeLum(rgb) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
}

function contrastRatio(a, b) {
  const x = relativeLum(a), y = relativeLum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

let DIM_RATIO = 0;

function applyContrast() {
  const root = document.documentElement;
  root.style.removeProperty('--dim');
  const cs = getComputedStyle(root);
  const dim = colourToRgb(cs.getPropertyValue('--dim'), [143, 143, 143]);
  const ink = colourToRgb(cs.getPropertyValue('--ink'), [255, 255, 255]);
  const paper = colourToRgb(cs.getPropertyValue('--paper'), [0, 0, 0]);
  DIM_RATIO = contrastRatio(dim, paper);
  const boost = SETTINGS.contrast === 'on' || (SETTINGS.contrast !== 'off' && DIM_RATIO < 4.5);
  if (boost) {
    const mixed = dim.map((v, i) => Math.round(v + (ink[i] - v) * 0.45));
    root.style.setProperty('--dim', `rgb(${mixed[0]}, ${mixed[1]}, ${mixed[2]})`);
  }
  root.dataset.contrast = boost ? 'boost' : 'normal';
  return boost;
}

const contrastBoost = () => document.documentElement.dataset.contrast === 'boost';

function contrastNote() {
  const ratio = DIM_RATIO ? DIM_RATIO.toFixed(1) : '?';
  const base = `The dim grey measures ${ratio}:1 against the page; 4.5:1 is the readable floor.`;
  if (SETTINGS.contrast === 'off') return `${base} Boost is off, so it stays as the theme set it.`;
  if (!contrastBoost()) return base;
  return DIM_RATIO < 4.5 ? `${base} Boosted to clear it.` : `${base} Boosted anyway.`;
}

const reduceMotionOn = () => SETTINGS.reduce === 'on' ||
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function applySettings() {
  const root = document.documentElement;
  root.dataset.theme = themeExists(SETTINGS.theme) ? SETTINGS.theme : 'default';
  const badge = document.querySelector('.dock-brand .mark');
  if (badge) badge.innerHTML = dockMarkHTML();
  root.dataset.motion = SETTINGS.motion;
  root.dataset.scanlines = SETTINGS.scanlines;
  root.dataset.cursor = SETTINGS.cursor === 'pixel' ? 'pixel' : 'default';
  root.dataset.solid = SETTINGS.solid ? 'on' : 'off';
  root.dataset.bg = BG_MODES.some((m) => m.id === SETTINGS.bg) ? SETTINGS.bg : 'art';
  root.dataset.radius = SETTINGS.radius || 'soft';
  root.dataset.density = SETTINGS.density || 'comfy';
  root.dataset.docklabels = SETTINGS.docklabels || 'on';
  root.dataset.glow = SETTINGS.glow || 'on';
  root.dataset.navpos = SETTINGS.navpos === 'bottom' ? 'bottom' : 'left';
  root.dataset.bg3d = SETTINGS.bg3d === 'off' ? 'off' : 'on';
  root.dataset.type = TYPEPAIRS.some((t) => t.id === SETTINGS.typepair) ? SETTINGS.typepair : 'arcade';
  root.dataset.reduce = reduceMotionOn() ? 'on' : 'off';
  root.dataset.fx = SETTINGS.fx === 'off' ? 'off' : 'on';
  renderXmasScene();
  setLettering(SETTINGS.lettering !== 'off');
  applyContrast();
  renderBgArt();

  const accent = accentValue();
  if (accent) {
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--accent-glow', hexToRgba(accent, 0.42));
  } else {
    root.style.removeProperty('--accent');
    root.style.removeProperty('--accent-glow');
  }

  const layer = $('#bgImage');
  if (layer) {
    const on = SETTINGS.bg === 'image' && SETTINGS.bgImage;
    const wall = on ? safeUrl(SETTINGS.bgImage, { images: true }) : '';
    layer.style.backgroundImage = wall ? 'url("' + wall + '")' : 'none';
    const dim = Math.min(95, Math.max(0, Number(SETTINGS.bgDim) || 0));
    layer.style.setProperty('--bgdim', String(dim / 100));
    root.style.setProperty('--bgdim-raw', String(dim));
  }

  if (SETTINGS.motion === 'off') {
    const t = $('.title');
    if (t) { if (t._raf) cancelAnimationFrame(t._raf); t._raf = 0; t.style.transform = ''; }
  } else if ($('.title')) startTitleDrift();
  applyCloak();
  syncWake();
  syncSnow();
  syncBg();
}

/* ---------------- keep the screen awake while playing ---------------- */
let wakeLock = null;
async function syncWake() {
  const want = !!SETTINGS.awake && onGameRoute();
  try {
    if (want && !wakeLock && navigator.wakeLock && document.visibilityState === 'visible') {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!want && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch (e) { wakeLock = null; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncWake(); });

/* dead covers walk the mirror list before falling back to the identicon, since
   a cover 403s for the same reason its game does */
document.addEventListener('error', (e) => {
  const img = e.target;
  if (!img || img.tagName !== 'IMG' || img.dataset.ph) return;
  if (img.dataset.alt) {
    let alts = [];
    try { alts = JSON.parse(img.dataset.alt) || []; } catch (e) { alts = []; }
    if (alts.length) {
      img.dataset.alt = JSON.stringify(alts.slice(1));
      img.src = alts[0];
      return;
    }
  }
  const orig = img.dataset.mirrorOf || img.getAttribute('src') || '';
  const mirrors = cdnMirrors(orig);
  if (!img.dataset.mirrorOf && mirrors.length > 1) img.dataset.mirrorOf = orig;
  const step = Number(img.dataset.mirrorStep || 0) + 1;
  if (step < mirrors.length) {
    img.dataset.mirrorStep = String(step);
    img.src = mirrors[step];
    return;
  }
  img.dataset.ph = '1';
  if (img.parentElement && img.parentElement.classList.contains('thumb')) { img.classList.add('is-dead'); return; }
  if (img.parentElement && img.parentElement.classList.contains('sc-art-plate')) {
    img.parentElement.classList.replace('sc-art-plate', 'sc-art-ph');
    img.remove();
    return;
  }
  const host = img.closest('[title]');
  img.src = identicon((host && host.getAttribute('title')) || 'arcade');
}, true);

/* ---------------- tiny helpers ---------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => Number(n).toLocaleString('en-US');
const icon = (name, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
const decodeEntities = (s) => String(s)
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&apos;/g, "'");
const findStash = (id) => CONFIG.stashes.find((s) => s.id === id) ||
  (CONFIG.tools && CONFIG.tools.id === id ? CONFIG.tools : null);
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'game';

/* ---------- trust boundary ----------
   Game manifests, theme packs and anything the reader pastes come from servers
   this page does not control. Everything below is the fence around that data:
   URLs are trimmed to schemes that cannot run script, theme CSS loses the rules
   that fetch or bind, and a sweep after each render strips whatever still got
   through. It is defence in depth, not a guarantee - the renderers escape what
   they print, and this is the second line. */
const SAFE_HREF = /^(?:https?:|mailto:|tel:|#|\/|\.\/|\.\.\/)/i;
const BAD_VALUE = /^\s*(?:javascript|vbscript|data:text\/html|file:)/i;

function safeUrl(raw, opts = {}) {
  const value = String(raw == null ? '' : raw).trim();
  if (!value) return '';
  if (SAFE_HREF.test(value)) return value;
  if (opts.images && /^data:image\/(?:png|jpe?g|webp|gif|avif|svg\+xml)[;,]/.test(value)) return value;
  if (opts.blob && /^blob:/i.test(value)) return value;
  return '';
}

// A frame may point at the web, at a blob this page made, or nowhere useful.
function safeFrameUrl(raw) {
  const value = String(raw == null ? '' : raw).trim();
  if (!value || /^about:blank$/i.test(value)) return 'about:blank';
  return /^(?:https?:|blob:)/i.test(value) ? value : 'about:blank';
}

// Theme packs are CSS, and CSS can still phone home. Drop the rules that load
// other stylesheets or reach into old engine hooks.
function safeCss(raw) {
  return String(raw || '')
    .replace(/@import[^;]*;?/gi, '')
    .replace(/expression\s*\(/gi, '(')
    .replace(/behavior\s*:/gi, 'x:')
    .replace(/-moz-binding\s*:/gi, 'x:')
    .replace(/url\(\s*['"]?\s*(?:javascript|vbscript|data:text\/html)/gi, 'url(about:blank#');
}

function toast(msg, kind) {
  const el = document.createElement('div');
  el.className = 'toast' + (kind === 'err' ? ' err' : '');
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .2s steps(2)'; }, 3200);
  setTimeout(() => el.remove(), 3600);
}

let closeModalFn = null;
function openModal({ title, body, footer, onMount, wide }) {
  closeModal();
  const wrap = document.createElement('div');
  wrap.className = 'modal-backdrop';
  wrap.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}" style="${wide ? 'max-width:940px' : ''}">
      <div class="modal-head">
        <h3>${esc(title)}</h3>
        <button class="x" data-close aria-label="Close">X</button>
      </div>
      <div class="modal-body">${body}</div>
      ${footer ? `<div class="modal-foot">${footer}</div>` : ''}
    </div>`;
  document.body.appendChild(wrap);
  wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close]')) closeModal(); });
  const onKey = (e) => { if (e.key === 'Escape') closeModal(); };
  document.addEventListener('keydown', onKey);
  closeModalFn = () => { document.removeEventListener('keydown', onKey); wrap.remove(); closeModalFn = null; };
  if (onMount) onMount(wrap);
  return closeModalFn;
}
function closeModal() { if (closeModalFn) closeModalFn(); }

/* One file with every st4.* key: settings, saves, playlists, theme choice. */
function profileExport() {
  const data = {};
  store.keys().forEach((k) => { data[k] = localStorage.getItem(k); });
  const payload = { app: 'fluxus', version: CONFIG.version, at: new Date().toISOString(), data };
  download('fluxus-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(payload, null, 2));
}

function profileRestore(parsed) {
  const data = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : null;
  const keys = data ? Object.keys(data).filter((k) => k.startsWith(PREFIX) && typeof data[k] === 'string') : [];
  if (!keys.length) { toast('THAT FILE IS NOT A FLUXUS PROFILE', 'err'); return; }
  const bytes = keys.reduce((n, k) => n + k.length + String(data[k]).length, 0);
  if (bytes > 8 * 1024 * 1024) { toast('THAT PROFILE IS TOO LARGE', 'err'); return; }
  const when = String(parsed.at || '').slice(0, 10);
  openModal({
    title: 'Restore this profile?',
    body: `<p class="hint">${keys.length} item${keys.length === 1 ? '' : 's'} written by ${esc(parsed.app || 'fluxus')} ${esc(parsed.version || '')}${when ? ' on ' + esc(when) : ''}.</p>
      <p class="hint">Restoring replaces every setting, game save, playlist and theme choice on this device. There is no undo.</p>`,
    footer: '<button class="btn" data-close>Keep what I have</button><button class="btn primary" data-do-restore>Restore and reload</button>',
    onMount: (wrap) => {
      const go = wrap.querySelector('[data-do-restore]');
      if (go) go.onclick = () => {
        store.wipe();
        keys.forEach((k) => { try { localStorage.setItem(k, data[k]); } catch (e) {} });
        closeModal();
        toast('PROFILE RESTORED — RELOADING');
        setTimeout(() => location.reload(), 700);
      };
    }
  });
}

function profileImport(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    let parsed = null;
    try { parsed = JSON.parse(String(reader.result || '')); } catch (e) { parsed = null; }
    if (!parsed || typeof parsed !== 'object') { toast('THAT FILE IS NOT JSON', 'err'); return; }
    profileRestore(parsed);
  };
  reader.onerror = () => toast('COULD NOT READ THAT FILE', 'err');
  reader.readAsText(file);
}

function download(filename, text, type = 'application/json') {
  const blob = new Blob([text], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
/* ================= credits ================= */
const CREDITS = {
  owner: 'St4tue',
  shelves: [
    ['GN-Math', 'freebuisness'],
    ['Darknux', 'daknux'],
    ['uGS', 'bubbls'],
    ['ProjectScratch', 'scratch \u00b7 game authors'],
    ['Noah\u2019s Hub', 'NoahsAmazingTutoringHelp'],
    ['Maybe Truffled', 'lauraevan'],
    ['Chicken Kings Vault', 'carbonicality'],
    ['StrongD0g', 'strongdoggames'],
    ['4games', 'learningapi'],
    ['Seraph', 'a456pur'],
    ['3kh0', '3kh0'],
    ['Legoshi\u2019s Collection', 'orion222222'],
    ['St4tue\u2019s Collection', 'orion222222 \u00b7 ports']
  ],
  proxies: [
    ['Refract', 'two cloudfront mirrors'],
    ['Solara', 'single-document proxy'],
    ['InvsiBrowser', 'mkmshoes.com'],
    ['Aether', 'three study portals']
  ],
  media: [
    ['Movies', 'm0vies · framed app'],
    ['YouTube', 'hosted watch build'],
    ['Build', 'orion222222/typer1'],
    ['FMHY', 'the wiki, mirrored in']
  ],
  built: [
    ['Everything', 'one html file'],
    ['Framework', 'none \u2014 vanilla js'],
    ['Saves + settings', 'localStorage, this device'],
    ['Delivery', 'jsDelivr'],
    ['Type', 'Grandstander + Inter']
  ]
};

const YAPPIN_SVG = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="12" fill="#F4652A"/><circle cx="17.5" cy="24" r="6.6" fill="#fff"/><circle cx="46.5" cy="24" r="6.6" fill="#fff"/><path d="M32 14.5c12.6 0 19.7 8.6 19.7 17.9S43.7 48.5 32 48.5s-19.7-6.9-19.7-16.1S19.4 14.5 32 14.5z" fill="#fff"/><rect x="21.2" y="28" width="6.6" height="10.4" rx="3.3" fill="#F4652A"/><rect x="36.2" y="28" width="6.6" height="10.4" rx="3.3" fill="#F4652A"/><path d="M25.6 40.4h12.8a6.4 6.4 0 0 1-12.8 0z" fill="#F4652A"/></svg>';

function creditRows(list) {
  return list.map(([name, who]) => `
        <div class="cred-row"><span>${esc(name)}</span><em>${esc(who)}</em></div>`).join('');
}

function renderCredits() {
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <div class="eyebrow">credits</div>
        <h1 class="page-title">Credits</h1>
        <p class="page-sub">Fluxus is one HTML file with no build step and no dependencies. It stands on other people\u2019s shelves, and this is where they get named.</p>
      </div>
      <span class="chip">v${esc(CONFIG.version)}</span>
    </div>

    <section class="cred-hero">
      <div class="cred-mark">S4</div>
      <div class="cred-who">
        <h2>${esc(CREDITS.owner)}</h2>
        <p>Owner, builder, maintainer. Every shelf, rail, save bridge and pixel in here was wired by hand.</p>
      </div>
      <div class="cred-actions">
        <button class="btn" data-act="social-discord">${icon('discord')} Discord</button>
        <button class="btn" data-act="social-yappin"><svg class="ico" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="12" fill="#F4652A"/><circle cx="17.5" cy="24" r="6.6" fill="#fff"/><circle cx="46.5" cy="24" r="6.6" fill="#fff"/><path d="M32 14.5c12.6 0 19.7 8.6 19.7 17.9S43.7 48.5 32 48.5s-19.7-6.9-19.7-16.1S19.4 14.5 32 14.5z" fill="#fff"/><rect x="21.2" y="28" width="6.6" height="10.4" rx="3.3" fill="#F4652A"/><rect x="36.2" y="28" width="6.6" height="10.4" rx="3.3" fill="#F4652A"/><path d="M25.6 40.4h12.8a6.4 6.4 0 0 1-12.8 0z" fill="#F4652A"/></svg> yappin.gg</button>
        <a class="btn" href="${esc(CONFIG.links.doc)}" target="_blank" rel="noopener noreferrer">${icon('book')} Our doc</a>
      </div>
    </section>

    <div class="cred-grid">
      <div class="cred-card">
        <h3>Game shelves</h3>${creditRows(CREDITS.shelves)}
      </div>
      <div class="cred-card">
        <h3>Proxies</h3>${creditRows(CREDITS.proxies)}
        <p class="cred-note" style="margin:12px 0 10px">Browsers are embedded, never modified. Your own entries stay on this device.</p>
      </div>
      <div class="cred-card">
        <h3>Search + media</h3>${creditRows(CREDITS.media)}
      </div>
      <div class="cred-card">
        <h3>Built with</h3>${creditRows(CREDITS.built)}
        <div class="cred-tags">
          <span class="cred-tag">no tracker</span>
          <span class="cred-tag">no account</span>
          <span class="cred-tag">no build</span>
        </div>
      </div>
    </div>

    <p class="cred-note cred-fine">Every game, cover, proxy and wiki page here belongs to whoever made it — Fluxus only points at it. Nothing is hosted, copied or modified by this page.</p>

    <footer class="legal"><span>thanks to everyone who reported a broken game</span><span>fluxus v${esc(CONFIG.version)}</span></footer>`;

  $('[data-act="social-discord"]', $('#view')).onclick = () => openSocialSoon('discord');
  $('[data-act="social-yappin"]', $('#view')).onclick = () => openSocialSoon('yappin');
}

// Both servers are invite-only for now, so the logos open this instead of a dead link.
function openSocialSoon(kind) {
  const discord = kind === 'discord';
  const name = discord ? 'Discord' : 'yappin.gg';
  openModal({
    title: name,
    body: `
      <div class="soon-body">
        <div class="soon-head">
          <span class="soon-ico${discord ? '' : ' brand-yappin'}">${discord ? '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-discord"></use></svg>' : YAPPIN_SVG}</span>
          <div>
            <div class="eyebrow">coming soon</div>
            <h3 style="margin:2px 0 0">${discord ? 'invite not live yet' : 'link not live yet'}</h3>
          </div>
        </div>
        <p>The ${discord ? 'server invite' : 'server link'} isn\u2019t live yet. Once it opens, this logo takes you straight in \u2014 nothing else to remember.</p>
        <p>Until then, the changelog and the doc are the places to keep up.</p>
      </div>`,
    footer: '<button class="btn primary" data-close>Got it</button>'
  });
}

document.addEventListener('click', (e) => {
  const btn = e.target && e.target.closest ? e.target.closest('[data-social]') : null;
  if (btn) openSocialSoon(btn.dataset.social);
});


/* ================= christmas ================= */
const xmasOn = () => SETTINGS.theme === 'xmas';

// The real artwork slots in here as data: URIs. Empty means the drawn SVG below
// stands in, so the theme never renders a hole.
const XMAS_ASSETS = {
  scene: 'data:image/webp;base64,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',
  mark: 'data:image/webp;base64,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'
};

const XMAS_MARK = `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
  <g fill="none" stroke="#C9A46B" stroke-width="5.5" stroke-linecap="round">
    <path d="M83 60 C76 46 62 32 42 20"/>
    <path d="M72 46 L50 45"/>
    <path d="M61 34 L41 32"/>
    <path d="M50 24 L32 20"/>
    <path d="M117 58 C124 44 138 30 158 20"/>
    <path d="M128 45 L150 44"/>
    <path d="M139 34 L159 32"/>
    <path d="M150 24 L168 20"/>
  </g>
  <g fill="#ffffff">
    <rect x="56" y="47" width="40" height="117" rx="11"/>
    <rect x="56" y="47" width="94" height="34" rx="11"/>
    <rect x="56" y="94" width="74" height="30" rx="11"/>
  </g>
  <path d="M116 45 h32 a11 11 0 0 1 11 11 v3 a7 7 0 0 1 -9 5 a8 8 0 0 1 -12 3 a9 9 0 0 1 -14 0 a7 7 0 0 1 -9 -6 a8 8 0 0 1 -3 -8 a10 10 0 0 1 4 -8 z" fill="#E8F4FF"/>
  <circle cx="128" cy="109" r="13.5" fill="#E5242B"/>
  <ellipse cx="122.5" cy="104" rx="4.2" ry="2.6" fill="#ffffff" opacity=".8" transform="rotate(-28 122.5 104)"/>
</svg>`;

// The scene is built once at boot and swapped in only while the theme is live.
function xmasSceneSVG() {
  const pine = (x, base, h, w, fill) => {
    let out = '';
    for (let i = 0; i < 3; i++) {
      const bh = h * (0.58 - i * 0.14);
      const bw = w * (1 - i * 0.22);
      const by = base - i * h * 0.19;
      out += `<path d="M${x.toFixed(0)} ${(by - bh).toFixed(0)} L${(x + bw / 2).toFixed(0)} ${by.toFixed(0)} L${(x - bw / 2).toFixed(0)} ${by.toFixed(0)} Z" fill="${fill}"/>`;
    }
    return out;
  };
  const drifting = (i) => (i % 3 === 0 ? 1.18 : i % 3 === 1 ? 0.92 : 0.7);

  let far = '';
  for (let i = 0; i < 26; i++) {
    const x = 20 + i * 78;
    const h = (140 + ((i * 53) % 110)) * drifting(i);
    far += pine(x, 872, h, h * 0.46, '#1b3161');
  }
  let near = '';
  [[24, 906, 300, 150], [96, 918, 236, 120], [1660, 900, 330, 165], [1750, 918, 250, 128],
    [1832, 900, 300, 150], [1908, 916, 210, 110], [1596, 916, 180, 92]].forEach(([x, b, h, w]) => {
    near += pine(x, b, h, w, '#16274c');
  });
  const blue = [[470, 966, 470, 220], [596, 1000, 380, 180], [352, 998, 300, 146], [700, 1010, 300, 148]]
    .map(([x, b, h, w]) => pine(x, b, h, w, 'url(#xmPine2)')).join('');

  return `<svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false" data-flux-off>
  <defs>
    <linearGradient id="xmSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000004"/><stop offset=".55" stop-color="#02040b"/><stop offset="1" stop-color="#081325"/>
    </linearGradient>
    <linearGradient id="xmMount" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5c86d8"/><stop offset="1" stop-color="#24406e"/>
    </linearGradient>
    <linearGradient id="xmMount2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3d63ad"/><stop offset="1" stop-color="#1c3055"/>
    </linearGradient>
    <linearGradient id="xmSnowBack" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#b9d1ec"/><stop offset=".55" stop-color="#d9e8f8"/><stop offset="1" stop-color="#eef6ff"/>
    </linearGradient>
    <linearGradient id="xmSnowFront" x1="0" y1="0" x2=".8" y2="1">
      <stop offset="0" stop-color="#f4faff"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#e6f1ff"/>
    </linearGradient>
    <linearGradient id="xmPine2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8fb4e6"/><stop offset="1" stop-color="#43649c"/>
    </linearGradient>
    <linearGradient id="xmBoard" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFBB78"/><stop offset="1" stop-color="#EC9245"/>
    </linearGradient>
    <radialGradient id="xmGlow">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".3"/>
      <stop offset=".55" stop-color="#cfe4ff" stop-opacity=".1"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="1920" height="1080" fill="url(#xmSky)"/>
  <ellipse cx="955" cy="470" rx="520" ry="380" fill="url(#xmGlow)"/>

  <path d="M300 760 L516 404 L716 760 Z" fill="url(#xmMount)" opacity=".85"/>
  <path d="M430 760 L614 490 L812 760 Z" fill="url(#xmMount2)" opacity=".9"/>

  <path d="M-40 806 C 240 690 520 716 780 752 C 1040 790 1250 706 1500 700 C 1706 696 1846 736 1960 776 L1960 1090 L-40 1090 Z" fill="url(#xmSnowBack)"/>

  <g>${far}</g>
  <g>${blue}</g>
  <g>${near}</g>

  <path d="M-40 900 C 300 792 620 838 900 886 C 1210 940 1430 828 1960 862 L1960 1090 L-40 1090 Z" fill="url(#xmSnowFront)"/>
  <ellipse cx="660" cy="898" rx="720" ry="34" fill="#bcd3ec" opacity=".3"/>
  <ellipse cx="1520" cy="884" rx="540" ry="28" fill="#c6dcf2" opacity=".24"/>
  <ellipse cx="300" cy="1010" rx="420" ry="26" fill="#ffffff" opacity=".55"/>

  <g class="xmas-prop">
    <path d="M236 782 V664 h140 v118 Z" fill="#3b2340"/>
    <path d="M216 668 L306 598 L398 668 Z" fill="#5a3a63"/>
    <path d="M210 670 L306 594 L404 670 L396 684 L306 612 L218 684 Z" fill="#f2f9ff"/>
    <rect x="252" y="684" width="36" height="32" rx="4" fill="#7ba9e4"/>
    <rect x="318" y="684" width="36" height="32" rx="4" fill="#7ba9e4"/>
    <rect x="292" y="740" width="32" height="42" rx="4" fill="#241627"/>
    <path d="M410 790 V722 h98 v68 Z" fill="#42284a"/>
    <path d="M394 726 L459 682 L525 726 Z" fill="#6a4570"/>
    <path d="M388 728 L459 678 L531 728 L523 740 L459 694 L396 740 Z" fill="#f2f9ff"/>
    <rect x="438" y="742" width="42" height="26" rx="4" fill="#7ba9e4" opacity=".8"/>
  </g>

  <g class="xmas-prop">
    <ellipse cx="1652" cy="908" rx="180" ry="32" fill="#fdf3f8" opacity=".7"/>
    <rect x="1640" y="356" width="26" height="548" rx="10" fill="#f4f8ff"/>
    <g fill="#E04A55">
      <rect x="1640" y="392" width="26" height="32" rx="8"/>
      <rect x="1640" y="460" width="26" height="32" rx="8"/>
      <rect x="1640" y="528" width="26" height="32" rx="8"/>
      <rect x="1640" y="596" width="26" height="32" rx="8"/>
      <rect x="1640" y="664" width="26" height="32" rx="8"/>
      <rect x="1640" y="732" width="26" height="32" rx="8"/>
      <rect x="1640" y="800" width="26" height="32" rx="8"/>
      <rect x="1640" y="868" width="26" height="28" rx="8"/>
    </g>
    <g transform="rotate(-3 1630 436)">
      <path d="M1386 446 L1462 396 L1656 406 L1656 478 L1462 488 Z" fill="url(#xmBoard)"/>
      <text x="1544" y="460" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="52" font-weight="700" fill="#3a2415" letter-spacing="1">Fluxus</text>
    </g>
    <circle cx="1653" cy="342" r="27" fill="#ffffff"/>
    <path d="M1628 346 a25 25 0 0 0 50 0 z" fill="#F3D07A"/>
    <circle cx="1653" cy="342" r="27" fill="none" stroke="#e6eef8" stroke-width="2"/>
  </g>

  <ellipse cx="520" cy="958" rx="300" ry="30" fill="#ffffff" opacity=".28"/>
  <ellipse cx="1240" cy="948" rx="360" ry="26" fill="#ffffff" opacity=".2"/>
</svg>`;
}

function renderXmasScene() {
  const host = $('#xmasScene');
  if (!host) return;
  // The scene is 200 KB of base64 that only shows under the xmas theme, so it is
  // decoded when that theme is picked and released when it is left.
  if (!xmasOn()) {
    if (host.dataset.built) {
      host.style.backgroundImage = 'none';
      host.innerHTML = '';
      host.classList.remove('has-art');
      delete host.dataset.built;
    }
    return;
  }
  if (host.dataset.built) return;
  if (XMAS_ASSETS.scene) {
    host.style.backgroundImage = 'url("' + XMAS_ASSETS.scene + '")';
    host.classList.add('has-art');
  } else {
    host.innerHTML = xmasSceneSVG();
  }
  host.dataset.built = '1';
}

/* ---------------- snowfall (home only, over the scene, under modals) ---------------- */
const SNOW = { raf: 0, flakes: [], dpr: 1, canvas: null, ctx: null, last: 0, still: false };

function snowSeed() {
  const area = (window.innerWidth * window.innerHeight) / 1000;
  const count = Math.max(48, Math.min(150, Math.round(area / 12)));
  SNOW.flakes = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: 0.9 + Math.random() * 1.9,
    v: 10 + Math.random() * 32,
    sway: 6 + Math.random() * 22,
    phase: Math.random() * Math.PI * 2,
    rate: 0.5 + Math.random() * 1.2,
    a: 0.3 + Math.random() * 0.6
  }));
}

function snowPaint(now) {
  const c = SNOW.canvas, ctx = SNOW.ctx;
  if (!c || !ctx) return;
  const w = window.innerWidth, h = window.innerHeight;
  const dt = Math.min(0.05, (now - (SNOW.last || now)) / 1000);
  SNOW.last = now;
  ctx.setTransform(SNOW.dpr, 0, 0, SNOW.dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#ffffff';
  const t = now / 1000;
  for (const f of SNOW.flakes) {
    if (!SNOW.still) {
      f.y += f.v * dt;
      f.x += Math.sin(t * f.rate + f.phase) * f.sway * dt;
    }
    if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
    if (f.x < -8) f.x = w + 8;
    else if (f.x > w + 8) f.x = -8;
    ctx.globalAlpha = f.a;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, 6.2832);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function startSnow() {
  const c = $('#snowfall');
  if (!c || SNOW.raf) return;
  SNOW.canvas = c;
  SNOW.ctx = c.getContext('2d');
  if (!SNOW.ctx) return;
  SNOW.dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = Math.floor(window.innerWidth * SNOW.dpr);
  c.height = Math.floor(window.innerHeight * SNOW.dpr);
  // The motion toggle covers UI wobble; falling snow is the point of the season,
  // so only the OS-level reduced-motion preference freezes it.
  SNOW.still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  SNOW.last = 0;
  if (!SNOW.flakes.length || SNOW.resized !== window.innerWidth) {
    snowSeed();
    SNOW.resized = window.innerWidth;
  }
  document.body.classList.add('snowing');
  const loop = (now) => {
    if (!SNOW.canvas || !SNOW.canvas.isConnected) { SNOW.raf = 0; return; }
    snowPaint(now);
    if (SNOW.still) { SNOW.raf = 0; return; }
    SNOW.raf = requestAnimationFrame(loop);
  };
  snowPaint(performance.now());
  if (!SNOW.still) SNOW.raf = requestAnimationFrame(loop);
}

function stopSnow() {
  if (SNOW.raf) cancelAnimationFrame(SNOW.raf);
  SNOW.raf = 0;
  SNOW.flakes = [];
  SNOW.canvas = null;
  SNOW.ctx = null;
  document.body.classList.remove('snowing');
  const c = $('#snowfall');
  if (c && c.getContext) {
    const ctx = c.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, c.width, c.height);
  }
}

function syncSnow() {
  const { seg } = parseRoute();
  const root = seg[0] || 'home';
  const want = root === 'home' && xmasOn() && !document.body.classList.contains('immersive');
  if (want && !SNOW.raf && !document.body.classList.contains('snowing')) startSnow();
  else if (!want && document.body.classList.contains('snowing')) stopSnow();
}

window.addEventListener('resize', () => {
  if (document.body.classList.contains('snowing')) { stopSnow(); startSnow(); }
});

/* ================= navigation ================= */
const NAV = [
  { id: 'home', label: 'Home', icon: 'home', hash: '#/home' },
  { id: 'games', label: 'Games', icon: 'pad', hash: '#/games' },
  { id: 'browser', label: 'Browser', icon: 'globe', hash: '#/browser' },
  { id: 'youtube', label: 'YouTube', icon: 'play', hash: '#/youtube' },
  { id: 'movies', label: 'Movies', icon: 'film', hash: '#/movies' },
  { id: 'music', label: 'Music', icon: 'music', hash: '#/music' },
  { id: 'tools', label: 'Tools', icon: 'wrench', hash: '#/tools' },
  { id: 'fmhy', label: 'FMHY', icon: 'book', hash: '#/fmhy' }
];

const STASH_COUNTS = { gnmath: '850+', darknux: '630', ugs: '2,800+', scratch: '1', noah: '440+',
  seraph: '501', truffled: '6,000+', chickenkings: '820', strongdog: '250+', fourgames: '260',
  legoshi: '5', '3kh0': '143', st4tue: '3' };
const stashCount = (st) => {
  if (st.id === 'scratch') return String((st.ids || []).length);
  return STASH_COUNTS[st.id] || '?';
};
const gamesWord = (n) => (String(n) === '1' ? 'game' : 'games');

function renderDock() {
  const socials = $('#brandLinks');
  $('#dock').innerHTML = `
    <button class="dock-brand" data-nav="#/" title="Fluxus — home" aria-label="Fluxus — home">
      <span class="mark" aria-hidden="true">${dockMarkHTML()}</span>
      <span class="txt"><b>Fluxus</b><small>st4tues arcade</small></span>
    </button>
    <div class="dock-group">
      ${NAV.map((n) => `
        <button class="dock-btn" data-nav="${n.hash || ''}" ${n.soon ? 'disabled aria-disabled="true"' : ''} title="${esc(n.label)}${n.soon ? ' — coming soon' : ''}" aria-label="${esc(n.label)}${n.soon ? ' — coming soon' : ''}">
          ${icon(n.icon)}<span>${esc(n.label)}</span>
          ${n.soon ? '<span class="soon">soon</span>' : ''}
        </button>`).join('')}
    </div>
    <div class="dock-right">
      <span class="dock-sep" aria-hidden="true"></span>
      <button class="dock-btn" data-pal-open title="Search everything (Ctrl+K)" aria-label="Search everything">${icon('search')}<span>Search</span></button>
      <button class="dock-btn" data-nav="#/settings" title="Settings" aria-label="Settings">${icon('gear')}<span>Settings</span></button>
    </div>`;
  if (socials) {
    if (SETTINGS.navpos === 'bottom') document.body.appendChild(socials);
    else $('#dock').insertBefore(socials, $('#dock').querySelector('.dock-group'));
  }
  $('#dock').onclick = (e) => {
    const btn = e.target.closest('[data-nav]');
    if (btn && !btn.disabled) goHash(btn.dataset.nav);
  };
  // the markup is fresh, so the active marker has to be painted again
  const route = parseRoute();
  setDockActive(route.seg[0] || 'home', route.seg);
}

function setDockActive(root, seg) {
  const map = { stash: 'games', play: 'games', p: 'games', browse: 'browser', jikan: 'tools' };
  let active = map[root] || root;
  if (seg && seg[1] === CONFIG.tools.id && (root === 'play' || root === 'stash')) active = 'tools';
  $$('#dock .dock-btn').forEach((b) => {
    const target = (b.dataset.nav || '').replace('#/', '');
    if (target === active) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
}

/* ================= cdn loaders ================= */
/* jsDelivr refuses every file in a repo snapshot over 50 MB ("Package size
   exceeded the configured limit of 50 MB"), and whether a given edge has an
   oversized snapshot for a ref is a coin flip. So a jsDelivr URL is never one
   URL: it is a short list of the same file on refs and hosts that may answer. */
function cdnMirrors(url) {
  const list = [url];
  const m = /^https:\/\/cdn\.jsdelivr\.net\/gh\/([^/]+)\/([^/@]+)@([^/]+)(\/.*)?$/.exec(url);
  if (!m) return list;
  const user = m[1], repo = m[2], ref = m[3], tail = m[4] || '';
  for (const alt of ['latest', 'main', 'master']) {
    if (alt !== ref) list.push('https://cdn.jsdelivr.net/gh/' + user + '/' + repo + '@' + alt + tail);
  }
  list.push('https://raw.githack.com/' + user + '/' + repo + '/' + ref + tail);
  list.push('https://raw.githubusercontent.com/' + user + '/' + repo + '/' + ref + tail);
  return list;
}

function mirrorHost(url) {
  const m = /^https:\/\/cdn\.jsdelivr\.net\/gh\/([^/]+)\/([^/@]+)@([^/]+)(\/.*)?$/.exec(url);
  if (!m) return url;
  return 'https://raw.githack.com/' + m[1] + '/' + m[2] + '/' + m[3] + (m[4] || '/');
}

async function fetchOne(url, ms) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctl.signal, mode: 'cors', cache: 'force-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.text();
  } finally { clearTimeout(timer); }
}

// Returns the text plus the URL that answered, so a document's relative assets
// can be based on the host that actually served it.
async function fetchTextAt(url, ms) {
  const deadline = Date.now() + (ms || 20000);
  let lastErr;
  for (const candidate of cdnMirrors(url)) {
    const left = deadline - Date.now();
    if (left < 1500) break;
    try {
      return { text: await fetchOne(candidate, Math.min(left, Math.max(8000, Math.round(left / 2)))), url: candidate };
    } catch (err) { lastErr = err; }
  }
  throw lastErr || new Error('no mirror answered');
}

async function fetchText(url, ms) {
  return (await fetchTextAt(url, ms)).text;
}
async function firstOk(urls, parse) {
  let lastErr;
  for (const u of urls) {
    try { return parse(await fetchText(u)); }
    catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('unreachable');
}
function jsField(body, key) {
  const m = body.match(new RegExp(key + '\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"'));
  if (!m) return '';
  try { return JSON.parse('"' + m[1] + '"'); } catch (e) { return m[1]; }
}
function prettyName(raw) {
  return raw.replace(/^cl/, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([0-9])([A-Za-z])/g, '$1 $2')
    .replace(/([A-Za-z])([0-9])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b[a-z]/g, (c) => c.toUpperCase());
}

// Two Unity ports ship a single file over jsDelivr's 20 MB cap and only boot
// when their assets are same-origin, so they stay off the shelf instead of
// showing up as dead cards.
const THREEKH0_SKIP = { superhot: 1, 'papery-planes': 1 };

const LOADERS = {
  async zones(st) {
    const raw = await firstOk(st.zones, (t) => JSON.parse(t));
    return raw
      .filter((g) => g && g.name && g.url && !/^\[!\]/.test(g.name))
      .map((g) => ({
        id: String(g.id),
        name: g.name,
        url: String(g.url).replace('{HTML_URL}', st.html).replace('{COVER_URL}', st.covers),
        cover: String(g.cover || '').replace('{COVER_URL}', st.covers).replace('{HTML_URL}', st.html),
        author: g.author || ''
      }));
  },
  async noah(st) {
    const text = await fetchText(st.manifest);
    const objs = text.match(/\{[\s\S]*?\}(?=,|\s*\])/g) || [];
    return objs.map((body) => {
      const name = jsField(body, 'title');
      return {
        id: slug(name) || String(Math.random()).slice(2),
        name: name,
        url: jsField(body, 'url'),
        cover: jsField(body, 'image'),
        author: ''
      };
    }).filter((g) => g.name && g.url);
  },
  async ugs(st) {
    const text = await fetchText(st.manifest, 30000);
    const m = text.match(/files\s*=\s*\[([\s\S]*?)\]/);
    if (!m) throw new Error('manifest parse failed');
    const files = JSON.parse('[' + m[1] + ']');
    return files.map((f) => ({ id: f, name: prettyName(f), url: st.base + '/' + f + '.html', cover: '' }));
  },
  async scratch(st) {
    return (st.ids || []).map((g) => ({
      id: String(g.id),
      name: g.name || 'Scratch project ' + g.id,
      url: 'https://scratch.mit.edu/projects/' + g.id + '/embed',
      cover: 'https://uploads.scratch.mit.edu/get_image/project/' + g.id + '_480x360.png',
      raw: true
    }));
  },
  async list(st) { return (st.games || []).slice(); },
  // Seraph ships no json manifest: its catalog page is the manifest.
  async seraph(st) {
    const html = await fetchText(st.catalog, 30000);
    const re = /<a[^>]*href="([^"]+)"[^>]*>\s*<div class="button"[^>]*style="background-image:\s*url\('([^']*)'\);"[^>]*>\s*<h2>([\s\S]*?)<\/h2>([\s\S]*?)<\/div>\s*<\/a>/g;
    const out = [];
    let m;
    while ((m = re.exec(html))) {
      const name = decodeEntities(m[3].replace(/<[^>]*>/g, '')).trim();
      if (!name || !m[1]) continue;
      const blurb = (m[4].match(/<p>([\s\S]*?)<\/p>/) || [])[1];
      out.push({
        id: slug(m[1].replace(/\/index\.html$/, '')),
        name,
        url: /^https?:/i.test(m[1]) ? m[1] : st.base + m[1].replace(/^\.?\//, ''),
        cover: m[2] ? st.covers + m[2].split('/').pop() : '',
        desc: blurb ? decodeEntities(blurb.replace(/<[^>]*>/g, '')).trim() : ''
      });
    }
    if (!out.length) throw new Error('catalog parse failed');
    return out;
  },
  // GAME_DATA rows: [source, launch path, icon path, display name, direct?]
  async truffled(st) {
    const text = await fetchText(st.catalog, 30000);
    const re = /\[\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"\s*(?:,\s*(?:true|false)\s*)?\]/g;
    const out = [];
    let m;
    while ((m = re.exec(text))) {
      const name = m[4].trim();
      if (!name || !m[2] || /^\[\[/.test(name)) continue;
      out.push({
        id: String(out.length),
        name,
        url: /^https?:/i.test(m[2]) ? m[2] : st.base + m[2],
        cover: !m[3] ? '' : /^https?:/i.test(m[3]) ? m[3] : st.base + m[3]
      });
    }
    if (!out.length) throw new Error('catalog parse failed');
    return out;
  },
  // games.json: [{ name, html, img }]
  async ckv(st) {
    const raw = JSON.parse(await fetchText(st.manifest, 30000));
    if (!Array.isArray(raw)) throw new Error('manifest parse failed');
    return raw.filter((g) => g && g.name && g.html).map((g, i) => ({
      id: String(i),
      name: String(g.name),
      url: st.base + encodeURIComponent(g.html),
      cover: g.img ? st.covers + encodeURIComponent(g.img) : ''
    }));
  },
  // math.json: [{ title, url, image }]. Paths are either relative to the repo
  // root or absolute links to the repo's own CDN, which refuses to be framed.
  async fourgames(st) {
    const raw = JSON.parse(await fetchText(st.manifest, 30000));
    if (!Array.isArray(raw)) throw new Error('manifest parse failed');
    const abs = (u) => /^https?:\/\//i.test(u);
    const join = (base, u) => base + u.replace(/^\.?\//, '');
    return raw.filter((g) => g && (g.title || g.name) && g.url).map((g, i) => {
      const name = String(g.title || g.name).trim();
      const raw = String(g.url).trim();
      let href, alt;
      if (abs(raw)) {
        href = raw.replace(/^https?:\/\/cdn\.gitdelivr\.in\/gh\/([^/]+)\/([^/]+)\/([^/]+)\//i, 'https://cdn.jsdelivr.net/gh/$1/$2@$3/');
        // jsdelivr refuses files over 20 MB; the repo's own CDN still serves them.
        alt = /^https?:\/\/cdn\.gitdelivr\.in\//i.test(raw) ? raw : '';
      } else {
        href = join(st.base, raw);
        alt = st.mirror ? join(st.mirror, raw) : '';
      }
      const img = String(g.image || '').trim();
      return {
        id: slug(name) || 'g' + i,
        name,
        url: href,
        alt: alt && alt !== href ? alt : '',
        cover: img ? (abs(img) ? img : join(st.base, img)) : ''
      };
    });
  },
  // index.html cards: <a href class="card"><img><figcaption>
  async strongdog(st) {
    const html = await fetchText(st.catalog, 30000);
    const re = /<a href="([^"]+)" class="card">\s*<img src="([^"]*)"[^>]*>\s*<\/img>\s*<figcaption[^>]*>([\s\S]*?)<\/figcaption>/g;
    const out = [];
    let m;
    while ((m = re.exec(html))) {
      const name = decodeEntities(m[3].replace(/<[^>]*>/g, '')).trim();
      if (!name || !m[1]) continue;
      out.push({
        id: String(out.length),
        name,
        url: st.base + encodeURI(m[1].replace(/^\.?\//, '')),
        cover: m[2] ? st.base + encodeURI(m[2].replace(/^\.?\//, '')) : ''
      });
    }
    if (!out.length) throw new Error('catalog parse failed');
    return out;
  },
  // config/games.json: [{ link, imgSrc, title }], all paths relative to the repo root
  async threekh0(st) {
    const raw = JSON.parse(await fetchText(st.manifest, 30000));
    if (!Array.isArray(raw)) throw new Error('manifest parse failed');
    const join = (u) => st.base + String(u).replace(/^\.?\//, '');
    const out = raw.filter((g) => g && g.title && g.link).map((g, i) => {
      const link = String(g.link);
      // the site's own root-absolute paths (/js/..., /assets/...) 404 once a game
      // is framed from a CDN subpath, so point them back at the repo root
      const up = '../'.repeat(link.split('/').length - 1);
      return {
        id: slug(g.title) || 'g' + i,
        name: String(g.title).trim(),
        url: join(link),
        cover: g.imgSrc ? join(g.imgSrc) : '',
        fix: [[/((?:src|href)=["'])\/(?!\/)/gi, '$1' + up + '/']]
      };
    });
    return out.filter((g) => !THREEKH0_SKIP[g.id]);
  }
};

const STASH_MEM = new Map();
// bump when a stash's shape changes, or a cached list shadows the new config
const CACHE_TAG = 'cache.v4.';

async function getStashGames(stash) {
  if (STASH_MEM.has(stash.id)) return STASH_MEM.get(stash.id);
  if (SETTINGS.cache) {
    const hit = store.get(CACHE_TAG + stash.id, null);
    if (hit && hit.d && Date.now() - hit.t < 6 * 60 * 60 * 1000) {
      STASH_MEM.set(stash.id, hit.d);
      return hit.d;
    }
  }
  const games = await LOADERS[stash.loader](stash);
  STASH_MEM.set(stash.id, games);
  if (SETTINGS.cache && games.length <= 4000) store.set(CACHE_TAG + stash.id, { t: Date.now(), d: games });
  return games;
}

/* ================= background art wall ================= */
const BGART_KEY = 'bgArt.v1';
const BGART_TILES = 30;
let bgArtSeq = 0;

function bgArtPicks() {
  const want = artTileCount();
  if (!want) return Promise.resolve([]);
  const hit = store.get(BGART_KEY, null);
  if (hit && Array.isArray(hit.u) && hit.u.length >= 8 && Date.now() - hit.t < 24 * 3600 * 1000) return Promise.resolve(hit.u.slice(0, want));
  const sources = CONFIG.stashes.filter((st) => st.covers && st.loader).slice(0, 2);
  return Promise.all(sources.map((st) => getStashGames(st).catch(() => []))).then((lists) => {
    const pool = [];
    lists.forEach((games) => games.forEach((g) => { if (g.cover && /^https?:/.test(g.cover)) pool.push(g.cover); }));
    const step = Math.max(1, Math.floor(pool.length / BGART_TILES));
    const picks = [];
    for (let i = 0; i < pool.length && picks.length < BGART_TILES; i += step) picks.push(pool[i]);
    if (picks.length && !cachesFrozen) store.set(BGART_KEY, { t: Date.now(), u: picks });
    return picks;
  });
}

// Decorative only: the layer and every tile are pointer-events:none, aria-hidden
// and unlinked, so nothing here can be clicked, focused or dragged.
function renderBgArt() {
  const layer = $('#bgArt');
  if (!layer) return;
  if (SETTINGS.bg !== 'art') {
    bgArtSeq++;
    if (layer.dataset.built) { layer.innerHTML = ''; delete layer.dataset.built; }
    return;
  }
  const want = artTileCount();
  if (!want) {
    bgArtSeq++;
    if (layer.dataset.built) { layer.innerHTML = ''; delete layer.dataset.built; }
    return;
  }
  if (layer.dataset.built && layer.dataset.built === String(want)) return;
  layer.dataset.built = String(want);
  const seq = ++bgArtSeq;
  bgArtPicks().then((urls) => {
    if (seq !== bgArtSeq || SETTINGS.bg !== 'art' || !urls.length) return;
    // depth and tilt are seeded per index so the wall looks hand-pinned, not generated
    const tiles = urls.map((u, i) => {
      const z = (((i * 37) % 11) - 5) * 13 + (i % 3) * 9;
      const rot = (((i * 53) % 9) - 4) * 0.45;
      return `<div class="tile" style="--z:${z}px;--rot:${rot.toFixed(2)}deg"><img src="${esc(u)}" alt="" loading="lazy" decoding="async" fetchpriority="low" draggable="false" referrerpolicy="no-referrer"></div>`;
    }).join('');
    layer.innerHTML = `<div class="scene"><div class="wall">${tiles}</div></div>`;
    layer.querySelectorAll('img').forEach((img) => { img.onerror = () => img.parentNode.remove(); });
  }).catch(() => {});
}

// Cards lean toward the cursor: a shallow tilt plus a sheen that follows it.
function initCardTilt() {
  if (reduceMotionOn()) return;
  let card = null;
  const reset = (el) => {
    if (!el) return;
    el.classList.remove('tilting');
    ['--tx', '--ty', '--mx', '--my'].forEach((k) => el.style.removeProperty(k));
  };
  document.addEventListener('pointermove', (e) => {
    if (reduceMotionOn()) { reset(card); card = null; return; }
    const hit = e.target instanceof Element ? e.target.closest('.stash-card') : null;
    if (hit !== card) {
      reset(card);
      card = hit;
      if (card) card.classList.add('tilting');
    }
    if (!card) return;
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    card.style.setProperty('--ty', (px * 9).toFixed(2) + 'deg');
    card.style.setProperty('--tx', (-py * 6).toFixed(2) + 'deg');
    card.style.setProperty('--mx', ((px + 0.5) * 100).toFixed(1) + '%');
    card.style.setProperty('--my', ((py + 0.5) * 100).toFixed(1) + '%');
  }, { passive: true });
  document.addEventListener('pointerleave', () => { reset(card); card = null; });
}

// Pointer lean for the wall: eased toward the cursor so the plane feels heavy.
function initBgParallax() {
  const layer = $('#bgArt');
  if (!layer) return;
  const still = () => reduceMotionOn();
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  const tick = () => {
    cx += (tx - cx) * 0.055;
    cy += (ty - cy) * 0.055;
    layer.style.setProperty('--px', cx.toFixed(4));
    layer.style.setProperty('--py', cy.toFixed(4));
    if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) raf = requestAnimationFrame(tick);
    else raf = 0;
  };
  addEventListener('pointermove', (e) => {
    if (still() || SETTINGS.bg3d === 'off' || SETTINGS.bg !== 'art' || document.body.classList.contains('immersive')) return;
    tx = (e.clientX / innerWidth - 0.5) * 2;
    ty = (e.clientY / innerHeight - 0.5) * 2;
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
}

/* ================= home ================= */
function changelogHTML() {
  return CONFIG.changelog.map((rel) => `
    <div class="changelog-item">
      <h4>${esc(rel.version)}</h4>
      <div class="date">${esc(rel.date)}</div>
      <ul>${rel.items.map((pair) => `<li><b>[${esc(pair[0])}]</b>${esc(pair[1])}</li>`).join('')}</ul>
    </div>`).join('');
}
function openChangelog() {
  openModal({
    title: 'Changelogs',
    body: changelogHTML(),
    footer: '<button class="btn primary" data-close>Close</button>'
  });
}

function activeTheme() {
  return themesAll().find((t) => t.id === SETTINGS.theme) || null;
}

function homeMarkHTML() {
  const t = activeTheme();
  if (t && t.logo) {
    return `<div class="theme-mark"><img src="${esc(t.logo)}" alt="" onerror="this.parentNode.remove()"></div>`;
  }
  if (!xmasOn()) return '';
  return `<div class="xmas-mark">${XMAS_ASSETS.mark ? `<img src="${esc(XMAS_ASSETS.mark)}" alt="">` : XMAS_MARK}</div>`;
}

function dockMarkHTML() {
  const t = activeTheme();
  return t && t.logo ? `<img src="${esc(t.logo)}" alt="" onerror="this.remove()">` : 'F';
}

function renderHome() {
  $('#view').innerHTML = `
    <section class="home">
      <div class="home-inner">
        <div class="title-wrap">
          ${homeMarkHTML()}
          <h1 class="title">Fluxus</h1>
          <div class="marquee-rule" aria-hidden="true"></div>
        </div>
        <div class="home-actions">
          <button class="btn primary" data-act="changelog">${icon('doc')} Changelogs</button>
          <a class="btn" href="${esc(CONFIG.links.doc)}" target="_blank" rel="noopener noreferrer">${icon('book')} Our Doc</a>
          <button class="btn" data-act="random">${icon('shuffle')} Random game</button>
          <button class="btn" data-act="credits">${icon('heart')} Credits</button>
        </div>
        <section class="now" id="nowCard" data-state="empty" aria-live="polite"></section>
        <p class="home-foot">Use the taskbar on the left. Thirteen shelves, four proxies and a wiki — <button class="linkish" data-act="credits">built by ${esc(CREDITS.owner)}</button></p>
      </div>
    </section>`;
  $('[data-act="changelog"]', $('#view')).onclick = openChangelog;
  $$('[data-act="credits"]', $('#view')).forEach((b) => { b.onclick = () => goHash('#/credits'); });
  const roll = $('[data-act="random"]', $('#view'));
  roll.onclick = () => randomGame(roll);
  musPaintHome();
}

// One stash manifest is enough: shuffle the stashes, open the first that answers.
async function randomGame(btn) {
  const pool = CONFIG.stashes.filter((st) => st.id !== CONFIG.tools.id);
  if (!pool.length || btn.disabled) return;
  const label = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = icon('shuffle') + ' Rolling…';
  for (const stash of pool.sort(() => Math.random() - 0.5)) {
    try {
      const games = (await getStashGames(stash) || []).filter((g) => !g.download);
      if (!games.length) continue;
      const pick = games[Math.floor(Math.random() * games.length)];
      goHash(gameHref(stash.id, pick.id));
      return;
    } catch (err) { /* try the next stash */ }
  }
  btn.disabled = false;
  btn.innerHTML = label;
  toast('No stash answered — try again', 'err');
}

/* ================= tools ================= */
/* ================= music (audius) ================= */
const AUDIUS = {
  app: 'Fluxus',
  hosts: [
    'https://api.audius.co',
    'https://discoveryprovider.audius.co',
    'https://discoveryprovider2.audius.co',
    'https://discoveryprovider3.audius.co'
  ],
  host: ''
};

const MUSIC = {
  queue: [], index: -1, currentId: '', playing: false,
  shuffle: false, repeat: 0, fails: 0,
  vol: 1, muted: false, recent: [],
  genre: '', time: 'week',
  query: '', results: null, busy: false, error: '',
  playlists: {}
};

/* Audius rotates discovery nodes; remember whichever one answered last. */
function audiusHost() {
  if (AUDIUS.host) return AUDIUS.host;
  const saved = store.get('aud.host', '');
  return (AUDIUS.host = AUDIUS.hosts.indexOf(saved) >= 0 ? saved : AUDIUS.hosts[0]);
}

async function audiusGet(path, params) {
  const qs = new URLSearchParams(Object.assign({ app_name: AUDIUS.app }, params || {})).toString();
  const first = audiusHost();
  const order = [first].concat(AUDIUS.hosts.filter((h) => h !== first));
  let last = null;
  for (const host of order) {
    try {
      const res = await fetch(host + path + '?' + qs, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('http ' + res.status);
      const body = await res.json();
      if (AUDIUS.host !== host) { AUDIUS.host = host; store.set('aud.host', host); }
      return body.data;
    } catch (err) { last = err; }
  }
  throw last || new Error('audius unreachable');
}

const audiusStream = (id) => audiusHost() + '/v1/tracks/' + encodeURIComponent(id) + '/stream?app_name=' + encodeURIComponent(AUDIUS.app);

function audiusTrack(raw) {
  if (!raw || !raw.id) return null;
  const art = raw.artwork || {};
  const user = raw.user || {};
  const pic = user.profile_picture || {};
  return {
    id: raw.id,
    title: raw.title || 'untitled',
    channel: user.name || user.handle || 'audius',
    thumb: art['480x480'] || art['150x150'] || pic['480x480'] || pic['150x150'] || '',
    dur: Number(raw.duration) || 0,
    link: raw.permalink ? 'https://audius.co' + raw.permalink : ''
  };
}

const audiusOk = (t) => !!t && t.is_streamable !== false && !t.is_delete && !t.is_stream_gated;

const audiusList = (data) => (Array.isArray(data) ? data : []).filter(audiusOk).map(audiusTrack).filter(Boolean);

const audiusSearch = async (q) => audiusList(await audiusGet('/v1/tracks/search', { query: q, limit: '40' }));
const audiusTrending = async () => {
  const params = { limit: '40', time: MUSIC.time || 'week' };
  if (MUSIC.genre) params.genre = MUSIC.genre;
  return audiusList(await audiusGet('/v1/tracks/trending', params));
};

const musClock = (s) => {
  s = Math.max(0, Math.round(Number(s) || 0));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};

function musBoot() {
  const q = store.get('aud.queue', []);
  MUSIC.queue = Array.isArray(q) ? q.filter((x) => x && x.id) : [];
  const p = store.get('aud.playlists', {});
  MUSIC.playlists = p && typeof p === 'object' && !Array.isArray(p) ? p : {};
  MUSIC.shuffle = !!store.get('aud.shuffle', false);
  MUSIC.repeat = Number(store.get('aud.repeat', 0)) || 0;
  MUSIC.vol = Math.max(0, Math.min(1, Number(store.get('aud.vol', 1)) || 0));
  MUSIC.muted = !!store.get('aud.muted', false);
  MUSIC.genre = String(store.get('aud.genre', '') || '');
  MUSIC.time = String(store.get('aud.time', 'week') || 'week');
  const rec = store.get('aud.recent', []);
  MUSIC.recent = Array.isArray(rec) ? rec.filter((x) => x && x.id) : [];
  const last = Number(store.get('aud.index', -1));
  MUSIC.index = last >= 0 && last < MUSIC.queue.length ? last : (MUSIC.queue.length ? 0 : -1);
  musAudio();
  musMiniMount();
}

function musSave() {
  store.set('aud.queue', MUSIC.queue.map((t) => ({ id: t.id, title: t.title || '', channel: t.channel || '', thumb: t.thumb || '', dur: t.dur || 0, link: t.link || '' })));
  store.set('aud.playlists', MUSIC.playlists);
  store.set('aud.shuffle', MUSIC.shuffle);
  store.set('aud.repeat', MUSIC.repeat);
  store.set('aud.index', MUSIC.index);
  store.set('aud.vol', MUSIC.vol);
  store.set('aud.muted', MUSIC.muted);
  store.set('aud.recent', MUSIC.recent.slice(0, 30));
  store.set('aud.genre', MUSIC.genre);
  store.set('aud.time', MUSIC.time);
}

/* --- engine: one <audio>, kept outside #view so sound survives routing --- */
function musAudio() {
  let a = document.getElementById('musAudio');
  if (a) return a;
  a = document.createElement('audio');
  a.id = 'musAudio';
  a.preload = 'metadata';
  a.volume = MUSIC.vol;
  a.muted = MUSIC.muted;
  document.body.appendChild(a);
  a.addEventListener('loadedmetadata', musPaintSeek);
  a.addEventListener('durationchange', musPaintSeek);
  a.addEventListener('timeupdate', musPaintSeek);
  a.addEventListener('play', () => { MUSIC.fails = 0; MUSIC.playing = true; musPaintAll(); });
  a.addEventListener('pause', () => { if (!a.ended) { MUSIC.playing = false; musPaintAll(); } });
  a.addEventListener('ended', () => musNext(true));
  a.addEventListener('error', musFail);
  musSessionKeys();
  return a;
}

const musOnPage = () => currentHash().replace(/^#/, '').split('?')[0] === '/music';
const musOnHome = () => ['', '/', '/home'].includes(currentHash().replace(/^#/, '').split('?')[0]);

function musFail() {
  if (!MUSIC.currentId) return;
  MUSIC.fails += 1;
  if (MUSIC.fails >= Math.max(1, MUSIC.queue.length)) {
    MUSIC.fails = 0;
    MUSIC.playing = false;
    musPaintAll();
    return toast('Audius would not stream this queue', 'err');
  }
  toast('Skipped a track that would not stream', 'err');
  musNext(true);
}

function musSessionKeys() {
  if (musSessionKeys.done || !('mediaSession' in navigator)) return;
  musSessionKeys.done = true;
  const act = navigator.mediaSession;
  const bind = (name, fn) => { try { act.setActionHandler(name, fn); } catch (e) {} };
  bind('play', () => musToggle());
  bind('pause', () => musToggle());
  bind('previoustrack', () => musPrev());
  bind('nexttrack', () => musNext(false));
}

function musSession(t) {
  if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: t.title,
      artist: t.channel,
      album: 'Audius',
      artwork: t.thumb ? [{ src: t.thumb, sizes: '480x480', type: 'image/jpeg' }] : []
    });
  } catch (e) {}
}

function musStart(t) {
  const a = musAudio();
  MUSIC.currentId = t.id;
  MUSIC.playing = true;
  a.src = audiusStream(t.id);
  a.load();
  const p = a.play();
  if (p && p.catch) p.catch(() => { MUSIC.playing = false; musPaintAll(); });
  musSession(t);
  musRecentPut(t);
}

function musPlay(i) {
  const n = MUSIC.queue.length;
  if (!n) return;
  MUSIC.index = ((i % n) + n) % n;
  const t = MUSIC.queue[MUSIC.index];
  if (MUSIC.currentId === t.id) {
    const a = musAudio();
    try { a.currentTime = 0; } catch (e) {}
    const p = a.play();
    if (p && p.catch) p.catch(() => {});
    MUSIC.playing = true;
  } else {
    musStart(t);
  }
  musSave();
  musPaintAll();
}

function musToggle() {
  if (!MUSIC.queue.length) return;
  if (MUSIC.index < 0) return musPlay(0);
  if (!MUSIC.currentId) return musPlay(MUSIC.index);
  const a = musAudio();
  if (a.paused) {
    const p = a.play();
    if (p && p.catch) p.catch(() => {});
  } else {
    a.pause();
  }
}

function musNext(auto) {
  const n = MUSIC.queue.length;
  if (!n) return;
  if (auto && MUSIC.repeat === 2) return musPlay(MUSIC.index);
  if (MUSIC.shuffle && n > 1) {
    let r = MUSIC.index;
    while (r === MUSIC.index) r = Math.floor(Math.random() * n);
    return musPlay(r);
  }
  if (MUSIC.index + 1 < n) return musPlay(MUSIC.index + 1);
  if (auto && MUSIC.repeat === 0) { MUSIC.playing = false; musPaintAll(); return; }
  musPlay(0);
}

function musPrev() {
  const n = MUSIC.queue.length;
  if (!n) return;
  if (MUSIC.index > 0) return musPlay(MUSIC.index - 1);
  musPlay(MUSIC.repeat === 1 ? n - 1 : 0);
}

function musStop() {
  const a = musAudio();
  a.pause();
  a.removeAttribute('src');
  a.load();
  MUSIC.currentId = '';
  MUSIC.playing = false;
}

function musSeekTo(frac) {
  const a = musAudio();
  const d = a.duration;
  if (!d || !isFinite(d)) return;
  a.currentTime = Math.max(0, Math.min(0.995, frac)) * d;
  musPaintSeek();
}

function musRecentPut(t) {
  if (!t || !t.id) return;
  MUSIC.recent = [{
    id: t.id, title: t.title || '', channel: t.channel || '',
    thumb: t.thumb || '', dur: t.dur || 0, link: t.link || ''
  }].concat(MUSIC.recent.filter((x) => x.id !== t.id)).slice(0, 30);
  store.set('aud.recent', MUSIC.recent);
}

function musPlayNext(track) {
  const at = musEnqueue(track);
  if (MUSIC.index < 0) return musPlay(at);
  if (at === MUSIC.index) return;
  const [moved] = MUSIC.queue.splice(at, 1);
  if (at < MUSIC.index) MUSIC.index -= 1;
  MUSIC.queue.splice(MUSIC.index + 1, 0, moved);
  musSave();
}

function musMove(i, dir) {
  const j = i + dir;
  if (i < 0 || j < 0 || i >= MUSIC.queue.length || j >= MUSIC.queue.length) return;
  const [t] = MUSIC.queue.splice(i, 1);
  MUSIC.queue.splice(j, 0, t);
  if (MUSIC.index === i) MUSIC.index = j;
  else if (MUSIC.index === j) MUSIC.index = i;
  musSave();
  musPaintAll();
}

function musSeekBy(delta) {
  const a = musAudio();
  const d = a.duration;
  if (!d || !isFinite(d)) return;
  a.currentTime = Math.max(0, Math.min(d - 0.5, (a.currentTime || 0) + delta));
  musPaintSeek();
}

function musPaintVolIcon() {
  const btn = document.querySelector('#musBar [data-mus="mute"]');
  if (!btn) return;
  const off = MUSIC.muted || MUSIC.vol === 0;
  btn.innerHTML = icon(off ? 'mute' : 'sound');
  btn.setAttribute('aria-pressed', String(off));
  btn.title = off ? 'Unmute' : 'Mute';
}

function musSetVolume(v) {
  MUSIC.vol = Math.max(0, Math.min(1, v));
  const a = musAudio();
  a.volume = MUSIC.vol;
  if (MUSIC.vol > 0 && MUSIC.muted) { MUSIC.muted = false; a.muted = false; }
  store.set('aud.vol', MUSIC.vol);
  store.set('aud.muted', MUSIC.muted);
  musPaintVolIcon();
}

function musSetMuted(on) {
  MUSIC.muted = !!on;
  musAudio().muted = MUSIC.muted;
  store.set('aud.muted', MUSIC.muted);
  musPaintVolIcon();
}

function musEnqueueAll(list) {
  const items = Array.isArray(list) ? list : [];
  if (!items.length) return toast('Nothing to queue yet', 'err');
  let added = 0;
  items.forEach((t) => {
    const before = MUSIC.queue.length;
    musEnqueue(t);
    if (MUSIC.queue.length > before) added += 1;
  });
  musPaintAll();
  toast(added ? 'Queued ' + added + ' track' + (added === 1 ? '' : 's') : 'Already in the queue');
}

function musTotal(list) {
  return (list || MUSIC.queue).reduce((n, t) => n + (Number(t.dur) || 0), 0);
}

function musEnqueue(track) {
  const at = MUSIC.queue.findIndex((x) => x.id === track.id);
  if (at >= 0) return at;
  MUSIC.queue.push({
    id: track.id, title: track.title || '', channel: track.channel || '',
    thumb: track.thumb || '', dur: track.dur || 0, link: track.link || ''
  });
  musSave();
  return MUSIC.queue.length - 1;
}

/* --- page ------------------------------------------------------------- */
function renderMusic() {
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <div class="eyebrow">listen</div>
        <h1 class="page-title">Music</h1>
        <p class="page-sub">Search Audius and stream the whole track — no previews, no clips. The queue keeps playing while you browse.</p>
      </div>
      <span class="chip" id="musChip"></span>
    </div>
    <form class="search-form" id="musForm">
      ${icon('search')}
      <input id="musQuery" value="${esc(MUSIC.query)}" placeholder="Search Audius — track, artist, or genre…" autocomplete="off" spellcheck="false">
      <button class="btn sm" type="submit" id="musSearchBtn">Search</button>
    </form>
    <div class="mus-chips" id="musChips"></div>
    <div class="mus-grid">
      <section class="panel">
        <div class="mus-head">
          <div class="mus-label">Results<small id="musResSub">trending on audius</small></div>
          <div class="mus-acts">
        <button class="btn sm ghost" id="musTrend" type="button">Trending</button>
        <button class="btn sm ghost" id="musQueueAll" type="button" title="Add every result to the queue">${icon('plus')} Queue all</button>
      </div>
        </div>
        <div class="mus-list" id="musResults"></div>
      </section>
      <section class="panel">
        <div class="mus-head">
          <div class="mus-label">Queue<small id="musQSub">nothing queued</small></div>
          <div class="mus-acts">
            <button class="btn sm ghost" data-mus="shuffle" title="Shuffle">${icon('shuffle')}</button>
            <button class="btn sm ghost" id="musClear" title="Clear queue">${icon('trash')}</button>
          </div>
        </div>
        <div class="mus-list" id="musQueue"></div>
      </section>
    </div>
    <div class="mus-grid">
      <section class="panel">
        <div class="mus-head">
          <div class="mus-label">Playlists<small>saved on this device</small></div>
          <div class="mus-pl-save">
            <input id="musPlName" placeholder="Name this queue" maxlength="32" autocomplete="off">
            <button class="btn sm" id="musPlSave">${icon('save')} Save</button>
          </div>
        </div>
        <div class="mus-list" id="musPls"></div>
        <div class="mus-pl-foot">
          <button class="btn sm ghost" id="musPlExport">${icon('download')} Export library</button>
          <button class="btn sm ghost" id="musPlImport">${icon('upload')} Import</button>
          <input type="file" id="musPlFile" accept="application/json,.json" hidden>
        </div>
      </section>
      <section class="panel">
        <div class="mus-head">
          <div class="mus-label">Recently played<small>this device</small></div>
          <div class="mus-acts"><button class="btn sm ghost" id="musRecClear" title="Clear history">${icon('trash')}</button></div>
        </div>
        <div class="mus-list" id="musRecent"></div>
      </section>
    </div>
    <div class="mus-spacer"></div>
    <footer class="legal"><span>audio via audius</span><span>queue, playlists and history stay on this device</span></footer>`;

  $('#musForm').onsubmit = (e) => { e.preventDefault(); clearTimeout(musTypeTimer); musSearch($('#musQuery').value); };
  // Typing searches on its own once you pause; the button and Enter still work
  // for people who want to commit.
  $('#musQuery').oninput = (e) => {
    const value = e.target.value;
    clearTimeout(musTypeTimer);
    musTypeTimer = setTimeout(() => {
      if (value.trim().length === 1) return;
      if (value === (MUSIC.query || '') && MUSIC.results) return;
      musSearch(value);
    }, 420);
  };
  $('#musTrend').onclick = () => { $('#musQuery').value = ''; MUSIC.query = ''; musSearch(''); };
  $('#musQueueAll').onclick = () => musEnqueueAll(MUSIC.results);
  $('#musClear').onclick = () => {
    if (!MUSIC.queue.length) return;
    MUSIC.queue = [];
    MUSIC.index = -1;
    musStop();
    musSave();
    musPaintAll();
    toast('Queue cleared');
  };
  $('#musPlSave').onclick = () => {
    const name = $('#musPlName').value.trim();
    if (!name) return toast('Give it a name first', 'err');
    if (!MUSIC.queue.length) return toast('Queue is empty', 'err');
    MUSIC.playlists[name] = MUSIC.queue.map((t) => Object.assign({}, t));
    musSave();
    $('#musPlName').value = '';
    musPaintPlaylists();
    toast('Saved “' + name + '”');
  };
  $('#musPlExport').onclick = () => musExportLibrary();
  $('#musPlImport').onclick = () => { const f = $('#musPlFile'); if (f) f.click(); };
  $('#musPlFile').onchange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) musImportLibrary(file);
    e.target.value = '';
  };
  $('#musRecClear').onclick = () => {
    if (!MUSIC.recent.length) return toast('Nothing played yet', 'err');
    MUSIC.recent = [];
    musSave();
    musPaintRecent();
    toast('History cleared');
  };
  musPaintChips();
  musPaintResults();
  musPaintAll();
  if (!MUSIC.results && !MUSIC.busy) musSearch(MUSIC.query || '');
}

/* --- delegated row actions -------------------------------------------- */
document.addEventListener('click', (e) => {
  const el = e.target && e.target.closest ? e.target : null;
  if (!el) return;
  const mr = el.closest('[data-mract]');
  if (mr) {
    const item = MUSIC.results && MUSIC.results[Number(mr.dataset.mr)];
    if (!item) return;
    const act = mr.dataset.mract;
    if (act === 'queue') { musEnqueue(item); musPaintAll(); toast('Queued'); }
    else if (act === 'next') { musPlayNext(item); musPaintAll(); toast('Playing next'); }
    else musPlay(musEnqueue(item));
    return;
  }
  const rec = el.closest('[data-mrec]');
  if (rec) {
    const t = MUSIC.recent[Number(rec.dataset.mrec)];
    if (!t) return;
    musPlay(musEnqueue(t));
    return;
  }
  const del = el.closest('[data-mqdel]');
  if (del) {
    const i = Number(del.dataset.mqdel);
    const wasCurrent = i === MUSIC.index;
    MUSIC.queue.splice(i, 1);
    if (wasCurrent) { MUSIC.index = -1; musStop(); }
    else if (i < MUSIC.index) MUSIC.index -= 1;
    musSave();
    musPaintAll();
    return;
  }
  const mv = el.closest('[data-mqmove]');
  if (mv) { musMove(Number(mv.dataset.mqmove), Number(mv.dataset.mqdir)); return; }
  const mq = el.closest('[data-mq]');
  if (mq) { musPlay(Number(mq.dataset.mq)); return; }
  const pl = el.closest('[data-mplact]');
  if (pl) {
    const name = pl.dataset.mpl;
    const list = MUSIC.playlists[name] || [];
    const act = pl.dataset.mplact;
    if (act === 'play') {
      if (!list.length) return toast('That playlist is empty', 'err');
      MUSIC.queue = list.map((t) => Object.assign({}, t));
      MUSIC.index = -1;
      musSave();
      musPlay(0);
    } else if (act === 'shuffle') {
      if (!list.length) return toast('That playlist is empty', 'err');
      MUSIC.queue = ytShuffle(list).map((t) => Object.assign({}, t));
      MUSIC.index = -1;
      MUSIC.shuffle = true;
      musSave();
      musPlay(0);
    } else if (act === 'rename') {
      musRenamePlaylist(name);
    } else if (act === 'del') {
      delete MUSIC.playlists[name];
      musSave();
      musPaintPlaylists();
      toast('Deleted “' + name + '”');
    }
    return;
  }
  const chip = el.closest('[data-mgenre],[data-mtime]');
  if (chip) {
    if (chip.dataset.mgenre != null) MUSIC.genre = chip.dataset.mgenre;
    if (chip.dataset.mtime != null) MUSIC.time = chip.dataset.mtime;
    MUSIC.query = '';
    const q = $('#musQuery');
    if (q) q.value = '';
    musSave();
    musPaintChips();
    musSearch('');
    return;
  }
  const nowAct = el.closest('[data-now]');
  if (nowAct) {
    if (nowAct.dataset.now === 'resume') musResumeLast();
    return;
  }
  const mus = el.closest('[data-mus]');
  if (!mus) return;
  const act = mus.dataset.mus;
  if (act === 'prev') musPrev();
  else if (act === 'next') musNext(false);
  else if (act === 'play') musToggle();
  else if (act === 'mute') musSetMuted(!MUSIC.muted);
  else if (act === 'shuffle') { MUSIC.shuffle = !MUSIC.shuffle; musSave(); musPaintAll(); }
  else if (act === 'repeat') { MUSIC.repeat = (MUSIC.repeat + 1) % 3; musSave(); musPaintAll(); }
  else if (act === 'open') goHash('#/music');
});

/* --- library ---------------------------------------------------------- */
const MUSIC_GENRES = ['', 'Electronic', 'Hip-Hop/R&B', 'Lo-Fi', 'Rock', 'Pop', 'House', 'Ambient', 'Jazz', 'Soundtrack'];
const MUSIC_TIMES = [['week', 'Week'], ['month', 'Month'], ['allTime', 'All time']];

function musPaintChips() {
  const box = $('#musChips');
  if (!box) return;
  box.innerHTML = `
    <div class="mus-chip-row">
      ${MUSIC_GENRES.map((g) => `<button class="mus-chip" data-mgenre="${esc(g)}" aria-pressed="${MUSIC.genre === g}">${g ? esc(g) : 'All genres'}</button>`).join('')}
    </div>
    <div class="mus-chip-row">
      ${MUSIC_TIMES.map(([id, label]) => `<button class="mus-chip" data-mtime="${id}" aria-pressed="${MUSIC.time === id}">${esc(label)}</button>`).join('')}
    </div>`;
}

function musExportLibrary() {
  const payload = {
    app: 'fluxus',
    kind: 'music-library',
    savedAt: new Date().toISOString(),
    queue: MUSIC.queue,
    playlists: MUSIC.playlists,
    recent: MUSIC.recent
  };
  download('fluxus-music-library.json', JSON.stringify(payload, null, 2));
  toast('Exported fluxus-music-library.json');
}

function musImportLibrary(file) {
  const reader = new FileReader();
  reader.onload = () => {
    let data;
    try { data = JSON.parse(String(reader.result)); }
    catch (e) { return toast('That file is not JSON', 'err'); }
    const clean = (t) => t && t.id && (t.title || t.channel);
    const queue = Array.isArray(data.queue) ? data.queue.filter(clean) : [];
    const recent = Array.isArray(data.recent) ? data.recent.filter(clean) : [];
    const lists = data.playlists && typeof data.playlists === 'object' ? data.playlists : {};
    const added = Object.keys(lists).filter((k) => {
      if (!Array.isArray(lists[k])) return false;
      MUSIC.playlists[k] = lists[k].filter(clean);
      return true;
    });
    if (queue.length) {
      musStop();
      MUSIC.queue = queue;
      MUSIC.index = 0;
    }
    if (recent.length) MUSIC.recent = recent.slice(0, 30);
    if (!queue.length && !added.length) return toast('Nothing to import in that file', 'err');
    musSave();
    renderMusic();
    toast('Imported ' + added.length + ' playlist' + (added.length === 1 ? '' : 's') + (queue.length ? ' and ' + queue.length + ' queued' : ''));
  };
  reader.readAsText(file);
}

function musRenamePlaylist(name) {
  openModal({
    title: 'Rename playlist',
    body: `<label class="hint" for="musPlNew">New name for “${esc(name)}”</label>
      <input id="musPlNew" class="mus-rename" value="${esc(name)}" maxlength="32" autocomplete="off">`,
    footer: `<button class="btn sm ghost" data-close>Cancel</button><button class="btn sm" id="musPlGo">Rename</button>`,
    onMount: (wrap) => {
      const input = wrap.querySelector('#musPlNew');
      const go = () => {
        const next = input.value.trim();
        if (!next) return toast('Give it a name first', 'err');
        if (next === name) { closeModal(); return; }
        MUSIC.playlists[next] = MUSIC.playlists[name];
        delete MUSIC.playlists[name];
        musSave();
        closeModal();
        musPaintPlaylists();
        toast('Renamed to “' + next + '”');
      };
      wrap.querySelector('#musPlGo').onclick = go;
      input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); go(); } });
      setTimeout(() => { input.focus(); input.select(); }, 30);
    }
  });
}

/* --- now playing (home) ----------------------------------------------- */
// The card follows one player: whichever route is open, the queue entry, the
// audio element and this markup all describe the same track.
function nowTrackInfo() {
  const cur = MUSIC.queue[MUSIC.index];
  if (cur) {
    const loaded = MUSIC.currentId === cur.id;
    return { t: cur, inQueue: true, state: loaded ? (MUSIC.playing ? 'on' : 'paused') : 'ready' };
  }
  const last = MUSIC.recent[0];
  return { t: last || null, inQueue: false, state: last ? 'last' : 'empty' };
}

const NOW_LABEL = { on: 'now playing', paused: 'paused', ready: 'up next', last: 'last played', empty: 'music' };

function musPaintHome() {
  const card = $('#nowCard');
  if (!card) return;
  const { t, inQueue, state } = nowTrackInfo();
  card.dataset.state = state;
  const ctrl = !t
    ? `<button class="btn sm" data-mus="open">${icon('play')} Open music</button>`
    : inQueue
      ? `<button class="mus-ico" data-mus="prev" title="Previous">${icon('prev')}</button>
         <button class="mus-ico big" data-mus="play" title="${MUSIC.playing ? 'Pause' : 'Play'}">${icon(MUSIC.playing ? 'pause' : 'play')}</button>
         <button class="mus-ico" data-mus="next" title="Next">${icon('next')}</button>`
      : `<button class="mus-ico big" data-now="resume" title="Play again">${icon('play')}</button>
         <button class="mus-ico" data-mus="open" title="Open music">${icon('music')}</button>`;
  card.innerHTML = `
    <div class="now-art">${t && t.thumb
      ? `<img src="${esc(t.thumb)}" alt="" onerror="this.remove()">`
      : icon('music')}</div>
    <div class="now-id">
      <span class="now-eyebrow">${NOW_LABEL[state]}</span>
      <b>${esc(t ? t.title || 'untitled' : 'Nothing playing')}</b>
      <span class="now-sub">${esc(t ? t.channel || 'audius' : 'search audius and it plays here')}</span>
    </div>
    ${t && inQueue ? `<div class="now-seek">
      <span class="mus-time" id="nowPos">0:00</span>
      <div class="mus-track" id="nowTrack" role="slider" tabindex="0" data-seek aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="nowFill"></i></div>
      <span class="mus-time" id="nowLen">${musClock(t.dur || 0)}</span>
    </div>` : ''}
    <div class="now-ctrl">${ctrl}</div>`;
  const track = $('#nowTrack');
  if (track) {
    const seek = (e) => {
      const r = track.getBoundingClientRect();
      if (r.width) musSeekTo((e.clientX - r.left) / r.width);
    };
    track.addEventListener('pointerdown', seek);
    track.addEventListener('click', seek);
  }
  musPaintNowSeek();
}

/* timeupdate lands here four times a second, so only the bar and the clock move */
function musPaintNowSeek() {
  const fill = $('#nowFill');
  if (!fill) return;
  const a = document.getElementById('musAudio');
  const info = nowTrackInfo();
  const live = a && isFinite(a.duration) && a.duration > 0 ? a.duration : 0;
  const total = live || (info.t && info.t.dur) || 0;
  const pos = info.inQueue && MUSIC.currentId && a ? a.currentTime || 0 : 0;
  const pct = total ? Math.min(1, pos / total) * 100 : 0;
  fill.style.width = pct.toFixed(2) + '%';
  const now = $('#nowPos');
  if (now) now.textContent = musClock(pos);
  const len = $('#nowLen');
  if (len) len.textContent = musClock(total);
  const track = $('#nowTrack');
  if (track) {
    track.setAttribute('aria-valuenow', String(Math.round(pct)));
    track.setAttribute('aria-valuetext', `${musClock(pos)} of ${musClock(total)}`);
  }
}

/* the last track is still one press away when the queue has been cleared */
function musResumeLast() {
  const t = MUSIC.recent[0];
  if (!t) return toast('Nothing to play yet', 'err');
  musPlay(musEnqueue(t));
}

/* --- painting --------------------------------------------------------- */
function musPaintAll() {
  musPaintQueue();
  musPaintBar();
  musPaintPlaylists();
  musPaintRecent();
  musPaintMini();
  musPaintHome();
}

const musArt = (t, cls) => (t && t.thumb
  ? '<img class="mus-art ' + cls + '" loading="lazy" src="' + esc(t.thumb) + '" alt="">'
  : '<span class="mus-art ' + cls + '"></span>');

function musPaintResults() {
  const box = $('#musResults');
  const sub = $('#musResSub');
  const btn = $('#musSearchBtn');
  const chip = $('#musChip');
  if (btn) btn.textContent = MUSIC.busy ? 'Searching…' : 'Search';
  if (sub) {
    sub.textContent = MUSIC.busy ? 'searching…'
      : MUSIC.results ? MUSIC.results.length + ' track' + (MUSIC.results.length === 1 ? '' : 's')
      : (MUSIC.query ? 'search' : 'trending \u00b7 ' + (MUSIC.genre || 'all genres') + ' \u00b7 ' + MUSIC.time);
  }
  if (chip && !MUSIC.queue.length) chip.textContent = MUSIC.results ? MUSIC.results.length + ' found' : 'audius';
  if (!box) return;
  if (MUSIC.busy) { box.innerHTML = '<div class="mus-empty">searching audius…</div>'; return; }
  if (MUSIC.error) { box.innerHTML = '<div class="mus-empty">' + esc(MUSIC.error) + '</div>'; return; }
  if (!MUSIC.results) { box.innerHTML = '<div class="mus-empty">search a track, an artist, or hit trending</div>'; return; }
  if (!MUSIC.results.length) { box.innerHTML = '<div class="mus-empty">nothing matched that</div>'; return; }
  box.innerHTML = MUSIC.results.map((t, i) => `
    <div class="mus-row" data-mr="${i}" data-mract="play" role="button" tabindex="0" title="Play now">
      ${musArt(t, '')}
      <div class="mus-meta"><b>${esc(t.title)}</b><span>${esc(t.channel)}${t.dur ? ' · ' + musClock(t.dur) : ''}</span></div>
      <div class="mus-acts">
        <button class="mus-ico" data-mract="play" data-mr="${i}" title="Play now">${icon('play')}</button>
        <button class="mus-ico" data-mract="next" data-mr="${i}" title="Play next">${icon('next')}</button>
        <button class="mus-ico" data-mract="queue" data-mr="${i}" title="Add to queue">${icon('plus')}</button>
      </div>
    </div>`).join('');
}

function musPaintQueue() {
  const box = $('#musQueue');
  const sub = $('#musQSub');
  const chip = $('#musChip');
  if (sub) {
    const total = musTotal();
    sub.textContent = MUSIC.queue.length
      ? MUSIC.queue.length + ' track' + (MUSIC.queue.length === 1 ? '' : 's') + (total ? ' \u00b7 ' + musClock(total) : '')
      : 'nothing queued';
  }
  if (chip && MUSIC.queue.length) chip.textContent = MUSIC.queue.length + ' queued';
  if (!box) return;
  if (!MUSIC.queue.length) { box.innerHTML = '<div class="mus-empty">empty — add something from the results</div>'; return; }
  box.innerHTML = MUSIC.queue.map((t, i) => {
    const on = i === MUSIC.index;
    return `<div class="mus-row${on ? ' on' : ''}" data-mq="${i}">
      <span class="mus-idx">${on ? (MUSIC.playing ? '&#9654;' : '&#10073;&#10073;') : i + 1}</span>
      ${musArt(t, '')}
      <div class="mus-meta"><b>${esc(t.title)}</b><span>${esc(t.channel)}${t.dur ? ' · ' + musClock(t.dur) : ''}</span></div>
      <div class="mus-acts">
        <button class="mus-ico" data-mqmove="${i}" data-mqdir="-1" title="Move up"${i === 0 ? ' disabled' : ''}>${icon('up')}</button>
        <button class="mus-ico" data-mqmove="${i}" data-mqdir="1" title="Move down"${i === MUSIC.queue.length - 1 ? ' disabled' : ''}>${icon('down')}</button>
        <button class="mus-ico" data-mqdel="${i}" title="Remove">${icon('close')}</button>
      </div>
    </div>`;
  }).join('');
}

function musPaintBar() {
  const bar = $('#musBar');
  if (!bar) return;
  bar.hidden = !musOnPage();
  if (bar.hidden) return;
  const t = MUSIC.queue[MUSIC.index];
  bar.innerHTML = `
    ${musArt(t, 'lg')}
    <div class="mus-meta"><b>${esc(t ? t.title : 'Nothing playing')}</b><span>${esc(t ? t.channel : 'search to start')}</span></div>
    <div class="mus-seek">
      <span class="mus-time" id="musNow">0:00</span>
      <div class="mus-track" id="musTrack" role="slider" tabindex="0" data-seek aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="musFill"></i></div>
      <span class="mus-time" id="musLen">${musClock(t ? t.dur : 0)}</span>
    </div>
    <div class="mus-ctrl">
      <button class="mus-ico" data-mus="shuffle" aria-pressed="${MUSIC.shuffle}" title="Shuffle">${icon('shuffle')}</button>
      <button class="mus-ico" data-mus="prev" title="Previous">${icon('prev')}</button>
      <button class="mus-ico big" data-mus="play" title="${MUSIC.playing ? 'Pause' : 'Play'}">${icon(MUSIC.playing ? 'pause' : 'play')}</button>
      <button class="mus-ico" data-mus="next" title="Next">${icon('next')}</button>
      <button class="mus-ico" data-mus="repeat" aria-pressed="${MUSIC.repeat > 0}" title="Repeat: ${['off', 'all', 'one'][MUSIC.repeat]}">${icon('repeat')}${MUSIC.repeat === 2 ? '<i class="mus-one">1</i>' : ''}</button>
    </div>
    <div class="mus-vol">
      <button class="mus-ico" data-mus="mute" aria-pressed="${MUSIC.muted || MUSIC.vol === 0}" title="${MUSIC.muted || MUSIC.vol === 0 ? 'Unmute' : 'Mute'}">${icon(MUSIC.muted || MUSIC.vol === 0 ? 'mute' : 'sound')}</button>
      <input id="musVol" type="range" min="0" max="100" step="1" value="${Math.round(MUSIC.vol * 100)}" aria-label="Volume" title="Volume">
    </div>`;
  const track = $('#musTrack');
  if (track) {
    const seek = (e) => {
      const r = track.getBoundingClientRect();
      if (!r.width) return;
      musSeekTo((e.clientX - r.left) / r.width);
    };
    track.addEventListener('pointerdown', seek);
    track.addEventListener('click', seek);
  }
  const vol = $('#musVol');
  if (vol) vol.oninput = () => musSetVolume(Number(vol.value) / 100);
  musPaintSeek();
}

function musPaintSeek() {
  musPaintNowSeek();
  const fill = $('#musFill');
  if (!fill) return;
  const a = document.getElementById('musAudio');
  const now = $('#musNow');
  const len = $('#musLen');
  const live = a && isFinite(a.duration) && a.duration > 0 ? a.duration : 0;
  const total = live || (MUSIC.queue[MUSIC.index] || {}).dur || 0;
  const pos = a ? a.currentTime || 0 : 0;
  const pct = total ? Math.min(1, pos / total) * 100 : 0;
  fill.style.width = pct.toFixed(2) + '%';
  if (now) now.textContent = musClock(pos);
  if (len) len.textContent = musClock(total);
  const track = $('#musTrack');
  if (track) {
    track.setAttribute('aria-valuenow', String(Math.round(pct)));
    track.setAttribute('aria-valuetext', `${musClock(pos)} of ${musClock(total)}`);
  }
}

function musPaintPlaylists() {
  const box = $('#musPls');
  if (!box) return;
  const names = Object.keys(MUSIC.playlists);
  if (!names.length) { box.innerHTML = '<div class="mus-empty">no playlists yet — save the queue to make one</div>'; return; }
  box.innerHTML = names.map((n) => {
    const list = MUSIC.playlists[n] || [];
    const total = musTotal(list);
    const key = esc(n);
    return `<div class="mus-row">
      <div class="mus-meta"><b>${key}</b><span>${list.length} track${list.length === 1 ? '' : 's'}${total ? ' \u00b7 ' + musClock(total) : ''}</span></div>
      <div class="mus-acts">
        <button class="mus-ico" data-mplact="play" data-mpl="${key}" title="Load and play">${icon('play')}</button>
        <button class="mus-ico" data-mplact="shuffle" data-mpl="${key}" title="Shuffle play">${icon('shuffle')}</button>
        <button class="btn sm ghost" data-mplact="rename" data-mpl="${key}" title="Rename">Rename</button>
        <button class="mus-ico" data-mplact="del" data-mpl="${key}" title="Delete">${icon('trash')}</button>
      </div>
    </div>`;
  }).join('');
}

function musPaintRecent() {
  const box = $('#musRecent');
  if (!box) return;
  if (!MUSIC.recent.length) {
    box.innerHTML = '<div class="mus-empty">nothing played yet \u2014 the last 30 tracks land here</div>';
    return;
  }
  box.innerHTML = MUSIC.recent.slice(0, 12).map((t, i) => `
    <div class="mus-row" data-mrec="${i}" role="button" tabindex="0">
      ${musArt(t, '')}
      <div class="mus-meta"><b>${esc(t.title || 'untitled')}</b><span>${esc(t.channel || 'audius')}${t.dur ? ' \u00b7 ' + musClock(t.dur) : ''}</span></div>
      <div class="mus-acts"><button class="mus-ico" title="Play again">${icon('play')}</button></div>
    </div>`).join('');
}

/* --- mini player ------------------------------------------------------ */
function musMiniMount() {
  if (!$('#musBar')) {
    const bar = document.createElement('div');
    bar.id = 'musBar';
    bar.hidden = true;
    document.body.appendChild(bar);
  }
  if ($('#musMini')) return;
  const el = document.createElement('div');
  el.id = 'musMini';
  el.hidden = true;
  el.innerHTML = `
    <img id="musMiniArt" class="mus-art" alt="">
    <div class="mus-mini-meta"><b id="musMiniTitle">—</b><span id="musMiniSub">—</span></div>
    <div class="mus-mini-ctrl">
      <button class="mus-ico" data-mus="prev" title="Previous">${icon('prev')}</button>
      <button class="mus-ico" data-mus="play" title="Play or pause">${icon('play')}</button>
      <button class="mus-ico" data-mus="next" title="Next">${icon('next')}</button>
    </div>`;
  el.addEventListener('click', (e) => {
    if (e.target.closest('.mus-mini-ctrl')) return;
    goHash('#/music');
  });
  document.body.appendChild(el);
}

function musPaintMini() {
  const el = $('#musMini');
  if (!el) return;
  const t = MUSIC.queue[MUSIC.index];
  const show = !!t && !musOnPage() && !musOnHome();
  el.hidden = !show;
  if (!show) return;
  const art = $('#musMiniArt');
  if (t.thumb) { art.src = t.thumb; art.hidden = false; } else { art.removeAttribute('src'); art.hidden = true; }
  $('#musMiniTitle').textContent = t.title || 'untitled';
  $('#musMiniSub').textContent = (t.channel || 'audius') + ' · ' + (MUSIC.playing ? 'playing' : 'paused');
  const play = el.querySelector('[data-mus="play"]');
  if (play) play.innerHTML = icon(MUSIC.playing ? 'pause' : 'play');
}

/* --- search ----------------------------------------------------------- */
let musTypeTimer = 0;

async function musSearch(raw) {
  const q = String(raw || '').trim();
  MUSIC.query = q;
  MUSIC.busy = true;
  MUSIC.error = '';
  MUSIC.results = null;
  musPaintResults();
  const token = state.token;
  let list = null;
  try { list = q ? await audiusSearch(q) : await audiusTrending(); }
  catch (err) { list = null; }
  if (token !== state.token) return;
  MUSIC.busy = false;
  if (!list) MUSIC.error = 'audius is not answering — check the connection and try again';
  else MUSIC.results = list;
  musPaintResults();
}

/* ================= fmhy ================= */
let FMHY_DOC = null;
let FMHY_ITEMS = null;

async function fmhyLoad() {
  if (FMHY_DOC) return FMHY_DOC;
  const node = document.getElementById('fmhy-payload');
  const b64 = node ? node.textContent.trim() : '';
  if (!b64) throw new Error('the wiki payload is missing from this build');
  if (typeof DecompressionStream === 'undefined') throw new Error('this browser cannot unpack the wiki payload');
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  FMHY_DOC = JSON.parse(await new Response(stream).text());
  return FMHY_DOC;
}

// The wiki is written in a small markdown subset: ***, headings, "* " bullets,
// **bold**, `code` and [text](url). Anything else is passed through as text.
function fmhyInline(src) {
  const stash = [];
  const keep = (html) => { stash.push(html); return '\u0001' + (stash.length - 1) + '\u0001'; };
  let out = esc(src);
  out = out.replace(/\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g, (m, t, u) =>
    keep('<a href="' + u.replace(/"/g, '%22') + '" target="_blank" rel="noopener noreferrer">' + t + '</a>'));
  out = out.replace(/`([^`]+)`/g, (m, c) => keep('<code>' + c + '</code>'));
  out = out.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  out = out.replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<i>$2</i>');
  out = out.replace(/~~([^~]+)~~/g, '<s>$1</s>');
  return out.replace(/\u0001(\d+)\u0001/g, (m, i) => stash[+i]);
}

function fmhyMd(md) {
  const out = [];
  let open = false;
  const closeList = () => { if (open) { out.push('</ul>'); open = false; } };
  for (const raw of md.split('\n')) {
    const line = raw.trim();
    if (!line) { closeList(); continue; }
    if (/^\*{3,}$/.test(line)) { closeList(); out.push('<hr>'); continue; }
    const head = line.match(/^(#{1,4})\s+(.*)$/);
    if (head) {
      closeList();
      const lvl = Math.min(5, head[1].length + 1);
      out.push('<h' + lvl + '>' + fmhyInline(head[2]) + '</h' + lvl + '>');
      continue;
    }
    if (/^[*-]\s+/.test(line)) {
      if (!open) { out.push('<ul>'); open = true; }
      out.push('<li>' + fmhyInline(line.replace(/^[*-]\s+/, '')) + '</li>');
      continue;
    }
    closeList();
    out.push('<p>' + fmhyInline(line) + '</p>');
  }
  closeList();
  return out.join('');
}

function fmhyItems(doc) {
  if (FMHY_ITEMS) return FMHY_ITEMS;
  const out = [];
  doc.forEach((page) => {
    page.md.split('\n').forEach((line) => {
      const l = line.trim();
      if (l.slice(0, 2) !== '* ') return;
      const m = l.match(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/);
      if (!m) return;
      const name = m[1].replace(/\*\*/g, '');
      out.push({ n: name, u: m[2], p: page.t, s: (name + ' ' + m[2]).toLowerCase() });
    });
  });
  FMHY_ITEMS = out;
  return out;
}

async function renderFmhy(want) {
  const f = CONFIG.fmhy;
  const token = state.token;
  const sel = f.pages.some((x) => x.i === want) ? want : f.pages[0].i;
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <div class="eyebrow">index</div>
        <h1 class="page-title">FMHY</h1>
        <p class="page-sub">${esc(f.desc)}</p>
      </div>
      <span class="chip" id="fmhyCount">unpacking…</span>
    </div>
    <div class="fmhy-quick">
      ${f.quick.map((q) => `<a class="btn sm" href="${esc(q.u)}" target="_blank" rel="noopener noreferrer" title="${esc(q.d)}">${esc(q.n)}</a>`).join('')}
    </div>
    <div class="search-wrap" style="margin:0 0 14px">
      ${icon('search')}
      <input id="fmhyFilter" type="search" placeholder="Search every link in the wiki…" autocomplete="off" spellcheck="false">
    </div>
    <div class="fmhy-tabs" id="fmhyTabs">
      ${f.pages.map((x) => `<button class="fmhy-tab" data-page="${esc(x.i)}" aria-selected="false"><span aria-hidden="true">${x.e}</span>${esc(x.t)}</button>`).join('')}
    </div>
    <div id="fmhyResults" hidden></div>
    <article class="fmhy-doc" id="fmhyDoc" data-flux-off><p class="fmhy-load">unpacking the wiki…</p></article>
    <div class="fmhy-legend">
      ${f.legend.map(([e, t]) => `<span><b>${e}</b>${esc(t)}</span>`).join('')}
    </div>
    <footer class="legal">
      <span>mirrored from the <a href="${esc(f.source)}" target="_blank" rel="noopener noreferrer">fmhy wiki</a></span>
      <span>links open in a new tab</span>
    </footer>`;

  let doc;
  try { doc = await fmhyLoad(); }
  catch (err) {
    const box = $('#fmhyDoc');
    if (box) box.innerHTML = `<div class="empty">WIKI DID NOT UNPACK<br><br>${esc(err.message || 'unknown error')}<br><br>
      <a class="btn sm" href="${esc(f.source)}" target="_blank" rel="noopener noreferrer">open it on github</a></div>`;
    return;
  }
  if (token !== state.token) return;

  const tabs = $('#fmhyTabs');
  const docEl = $('#fmhyDoc');
  const results = $('#fmhyResults');
  const input = $('#fmhyFilter');
  const count = $('#fmhyCount');
  const items = fmhyItems(doc);
  if (count) count.textContent = items.length.toLocaleString() + ' links · ' + doc.length + ' pages';

  const showPage = (id, scroll) => {
    const page = doc.find((x) => x.i === id) || doc[0];
    results.hidden = true;
    docEl.hidden = false;
    docEl.innerHTML = fmhyMd(page.md);
    tabs.querySelectorAll('[data-page]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.page === page.i)));
    if (scroll) {
      const y = tabs.getBoundingClientRect().top + window.scrollY - 14;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  };
  showPage(sel, false);

  tabs.onclick = (e) => {
    const btn = e.target.closest('[data-page]');
    if (!btn) return;
    if (input) input.value = '';
    showPage(btn.dataset.page, true);
  };

  if (input) input.oninput = () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) {
      results.hidden = true;
      docEl.hidden = false;
      return;
    }
    const hits = [];
    for (const it of items) {
      if (it.s.indexOf(q) === -1) continue;
      hits.push(it);
      if (hits.length >= 120) break;
    }
    docEl.hidden = true;
    results.hidden = false;
    results.innerHTML = hits.length
      ? `<div class="fmhy-hits">${hits.map((it) => `<a class="fmhy-hit" href="${esc(it.u)}" target="_blank" rel="noopener noreferrer"><b>${esc(it.n)}</b><span>${esc(it.p)}</span></a>`).join('')}</div>`
      : '<div class="empty">NO LINK MATCHES THAT<br><br>try a shorter word</div>';
  };
}

const FUN_TOOLS = [
  {
    id: 'jikan',
    name: 'Jikan',
    hash: '#/jikan',
    desc: 'Unofficial MyAnimeList data — top anime, top manga and character rankings. Click extra for the API.'
  }
];

async function renderTools() {
  const token = state.token;
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <div class="eyebrow">utilities</div>
        <h1 class="page-title">Tools</h1>
        <p class="page-sub">${esc(CONFIG.tools.desc)}</p>
      </div>
      <span class="chip" id="toolCount">loading…</span>
    </div>
    <div class="section-label">fun tools <span class="n">click extra to open</span></div>
    <div class="tool-grid">${FUN_TOOLS.map((t) => `
      <button class="tool-card fun" data-fun="${esc(t.id)}" title="${esc(t.name)}">
        <span class="tc-art tc-art-pix"><b>${esc(t.name.slice(0, 3).toUpperCase())}</b></span>
        <span class="tc-body">
          <span class="tc-name">${esc(t.name)}</span>
          <span class="tc-desc">${esc(t.desc)}</span>
          <span class="tc-open">extra &#8594;</span>
        </span>
      </button>`).join('')}</div>
    <div class="section-label">cdn tools <span class="n" id="toolLabel">loading…</span></div>
    <div id="toolGrid">${skeletonGrid(6)}</div>
    <footer class="legal"><span>${esc(CONFIG.tools.name)}</span><span>fun tools run in the page &middot; cdn tools stream from cdn</span></footer>`;

  $$('#view [data-fun]').forEach((el) => {
    const t = FUN_TOOLS.find((x) => x.id === el.dataset.fun);
    if (t) el.onclick = () => goHash(t.hash);
  });

  const grid = $('#toolGrid');
  const label = $('#toolLabel');
  const chip = $('#toolCount');
  let tools = [];
  try {
    tools = await getStashGames(CONFIG.tools);
  } catch (err) {
    if (token !== state.token || !grid || !document.body.contains(grid)) return;
    if (label) label.textContent = 'cdn offline';
    if (chip) chip.textContent = FUN_TOOLS.length + ' fun';
    grid.innerHTML = `<div class="empty">CDN DID NOT ANSWER<br><br>${esc(err.message || 'network error')}<br><br>
      <button class="btn sm" data-retry>Retry</button></div>`;
    const retry = $('[data-retry]', grid);
    if (retry) retry.onclick = () => { STASH_MEM.delete(CONFIG.tools.id); store.del(CACHE_TAG + CONFIG.tools.id); renderTools(); };
    return;
  }
  if (token !== state.token || !grid || !document.body.contains(grid)) return;
  if (label) label.textContent = tools.length + ' tools';
  if (chip) chip.textContent = tools.length + ' cdn · ' + FUN_TOOLS.length + ' fun';
  grid.innerHTML = `<div class="tool-grid">${tools.map((t) => `
    <button class="tool-card" data-tool="${esc(t.id)}" title="${esc(t.name)}">
      <span class="tc-art">${t.cover ? `<img loading="lazy" src="${esc(t.cover)}" alt="">` : ''}</span>
      <span class="tc-body">
        <span class="tc-name">${esc(t.name)}</span>
        <span class="tc-desc">${esc(t.desc || 'opens in the arcade shell')}</span>
        <span class="tc-open">open &#8594;</span>
      </span>
    </button>`).join('')}</div>`;
  $$('#toolGrid [data-tool]').forEach((el) => {
    el.onclick = () => { goHash(gameHref(CONFIG.tools.id, el.dataset.tool)); };
  });
}

/* ================= jikan (myanimelist) ================= */
const JIKAN = {
  mode: 'anime', query: '', path: '', items: null, busy: false, error: '', cache: {}
};

const JIKAN_MODES = [['anime', 'Anime'], ['manga', 'Manga'], ['character', 'Characters']];

/* Jikan allows 3 requests a second: chain them and keep a 10 minute cache. */
let jikanChain = Promise.resolve();
let jikanAt = 0;

function jikanFetch(path) {
  const url = 'https://api.jikan.moe/v4' + path;
  const hit = JIKAN.cache[url];
  if (hit && Date.now() - hit.t < 600000) return Promise.resolve(hit.data);
  const run = async () => {
    const gap = 420 - (Date.now() - jikanAt);
    if (gap > 0) await new Promise((r) => setTimeout(r, gap));
    jikanAt = Date.now();
    let res;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try { res = await fetch(url, { headers: { Accept: 'application/json' }, signal: ctl.signal }); }
    catch (err) {
      throw new Error(err && err.name === 'AbortError'
        ? 'jikan took too long to answer'
        : 'jikan did not answer — network blocked or offline');
    }
    finally { clearTimeout(timer); }
    if (res.status === 429) throw new Error('jikan rate limit — wait a few seconds');
    if (!res.ok) throw new Error('jikan answered ' + res.status);
    let json = null;
    try { json = await res.json(); } catch (err) { json = null; }
    if (!json || !Array.isArray(json.data)) throw new Error('jikan sent something odd');
    JIKAN.cache[url] = { t: Date.now(), data: json.data };
    return json.data;
  };
  const next = jikanChain.then(run, run);
  jikanChain = next.catch(() => {});
  return next;
}

function jikanPath() {
  const q = JIKAN.query.trim();
  if (!q) {
    if (JIKAN.mode === 'manga') return '/top/manga?limit=24';
    if (JIKAN.mode === 'character') return '/top/characters?limit=24';
    return '/top/anime?limit=24';
  }
  const kind = JIKAN.mode === 'character' ? 'characters' : JIKAN.mode;
  return '/' + kind + '?q=' + encodeURIComponent(q) + '&limit=24' + (kind === 'characters' ? '' : '&sfw');
}

function jikanItem(raw, mode) {
  if (!raw || !raw.mal_id) return null;
  const shots = raw.images || {};
  const best = shots.webp || shots.jpg || {};
  const jpg = shots.jpg || {};
  const aired = raw.aired && raw.aired.prop && raw.aired.prop.from;
  const published = raw.published && raw.published.prop && raw.published.prop.from;
  const title = raw.title || raw.title_english || raw.name || 'untitled';
  return {
    id: raw.mal_id,
    title,
    img: best.large_image_url || best.image_url || jpg.large_image_url || jpg.image_url || '',
    score: Number(raw.score) || 0,
    rank: Number(raw.rank) || 0,
    members: Number(raw.members) || 0,
    favorites: Number(raw.favorites) || 0,
    kind: raw.type || (mode === 'character' ? 'character' : ''),
    eps: Number(raw.episodes) || 0,
    chaps: Number(raw.chapters) || 0,
    year: (aired && aired.year) || raw.year || (published && published.year) || 0,
    status: raw.status || '',
    synopsis: String(raw.synopsis || raw.about || '').replace(/\s+/g, ' ').trim(),
    genres: (Array.isArray(raw.genres) ? raw.genres : []).map((g) => g && g.name).filter(Boolean).slice(0, 5),
    url: raw.url || ('https://myanimelist.net/' + (mode === 'character' ? 'character' : mode) + '/' + raw.mal_id)
  };
}

function jikanMeta(it) {
  const bits = [];
  if (it.score) bits.push('★ ' + it.score.toFixed(2));
  if (it.rank) bits.push('#' + it.rank);
  if (it.eps) bits.push(it.eps + ' ep');
  if (it.chaps) bits.push(it.chaps + ' ch');
  if (it.year) bits.push(String(it.year));
  if (it.kind) bits.push(it.kind);
  if (!it.score && it.favorites) bits.push(fmt(it.favorites) + ' favs');
  return bits.join(' · ');
}

function jikanLabel() {
  const q = JIKAN.query.trim();
  if (q) return 'results for “' + q + '”';
  if (JIKAN.mode === 'manga') return 'top manga';
  if (JIKAN.mode === 'character') return 'top characters';
  return 'top anime';
}

function renderJikan() {
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <div class="eyebrow">fun tools</div>
        <h1 class="page-title">Jikan</h1>
        <p class="page-sub">Unofficial MyAnimeList data from api.jikan.moe — top anime, top manga and character rankings. No key, no sign-in.</p>
      </div>
      <span class="chip" id="jkChip">mal &middot; unofficial</span>
    </div>
    <form class="search-form" id="jkForm">
      ${icon('search')}
      <input id="jkQuery" value="${esc(JIKAN.query)}" placeholder="Search anime, manga or characters — leave it empty for the top list…" autocomplete="off" spellcheck="false">
      <button class="btn sm" type="submit">Search</button>
    </form>
    <div class="tabs" id="jkTabs" role="tablist">
      ${JIKAN_MODES.map(([k, l]) => `<button class="tab" role="tab" data-jkmode="${k}" aria-selected="${JIKAN.mode === k}">${l}</button>`).join('')}
    </div>
    <div id="jkBody"></div>
    <footer class="legal"><span>data via jikan.moe</span><span>unofficial myanimelist api</span></footer>`;

  $('#jkForm').onsubmit = (e) => {
    e.preventDefault();
    JIKAN.query = $('#jkQuery').value.trim();
    jikanLoad();
  };
  $$('#jkTabs [data-jkmode]').forEach((b) => {
    b.onclick = () => {
      if (JIKAN.mode === b.dataset.jkmode) return;
      JIKAN.mode = b.dataset.jkmode;
      jikanLoad();
    };
  });
  jikanLoad();
}

async function jikanLoad() {
  const path = jikanPath();
  if (JIKAN.path === path && JIKAN.items && !JIKAN.error) { jikanPaint(); return; }
  const token = state.token;
  JIKAN.path = path;
  JIKAN.busy = true;
  JIKAN.error = '';
  JIKAN.items = null;
  jikanPaint();
  let data = null;
  try { data = await jikanFetch(path); }
  catch (err) { JIKAN.error = (err && err.message) || 'request failed'; }
  if (token !== state.token) return;
  JIKAN.busy = false;
  if (data) JIKAN.items = data.map((x) => jikanItem(x, JIKAN.mode)).filter(Boolean);
  jikanPaint();
}

function jikanPaint() {
  const body = $('#jkBody');
  if (!body) return;
  $$('#jkTabs [data-jkmode]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.jkmode === JIKAN.mode)));
  const chip = $('#jkChip');
  if (chip) chip.textContent = JIKAN.items ? JIKAN.items.length + ' entries' : 'mal · unofficial';
  if (JIKAN.busy) { body.innerHTML = '<div class="empty">asking jikan…</div>'; return; }
  if (JIKAN.error) {
    body.innerHTML = `<div class="empty">${esc(JIKAN.error)}<br><br><button class="btn sm" data-jkretry>Try again</button></div>`;
    const retry = $('[data-jkretry]', body);
    if (retry) retry.onclick = () => { JIKAN.path = ''; jikanLoad(); };
    return;
  }
  if (!JIKAN.items) { body.innerHTML = '<div class="empty">nothing loaded yet</div>'; return; }
  if (!JIKAN.items.length) { body.innerHTML = '<div class="empty">nothing matched that</div>'; return; }
  body.innerHTML = `
    <div class="jk-head"><b>${esc(jikanLabel())}</b><span>${JIKAN.items.length} entries</span></div>
    <div class="jk-grid">${JIKAN.items.map((it, i) => `
      <button class="jk-card" data-jk="${i}">
        <span class="jk-poster">${it.img
          ? `<img loading="lazy" src="${esc(it.img)}" alt="">`
          : `<span>${esc(String(it.title).slice(0, 2).toUpperCase())}</span>`}</span>
        <span class="jk-info">
          <b>${esc(it.title)}</b>
          <span class="jk-meta">${esc(jikanMeta(it))}</span>
          ${it.synopsis ? `<span class="jk-syn">${esc(it.synopsis)}</span>` : ''}
        </span>
      </button>`).join('')}</div>`;
  $$('#jkBody [data-jk]').forEach((el) => {
    el.onclick = () => {
      const it = JIKAN.items[Number(el.dataset.jk)];
      if (it) jikanOpen(it);
    };
  });
}

function jikanOpen(it) {
  const facts = [];
  if (it.score) facts.push('score ' + it.score.toFixed(2));
  if (it.rank) facts.push('rank #' + it.rank);
  if (it.eps) facts.push(it.eps + ' episodes');
  if (it.chaps) facts.push(it.chaps + ' chapters');
  if (it.year) facts.push(String(it.year));
  if (it.kind) facts.push(it.kind);
  if (it.favorites) facts.push(fmt(it.favorites) + ' favourites');
  if (it.members) facts.push(fmt(it.members) + ' members');
  if (it.status) facts.push(it.status);
  openModal({
    title: it.title,
    wide: true,
    body: `<div class="jk-detail">
      ${it.img ? `<img src="${esc(it.img)}" alt="">` : '<span></span>'}
      <div>
        <p class="jk-meta">${esc(facts.join(' · '))}</p>
        ${it.genres.length ? `<p class="jk-meta">${esc(it.genres.join(' · '))}</p>` : ''}
        <p class="jk-syn">${esc(it.synopsis || 'no synopsis on file.')}</p>
      </div>
    </div>`,
    footer: `<a class="btn sm" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">Open on MyAnimeList</a>
      <button class="btn sm ghost" data-close>Close</button>`
  });
}

/* ================= games ================= */
const stashArt = (st, cls) => {
  const mono = `<b>${esc(String(st.id).slice(0, 3).toUpperCase())}</b>`;
  return st.art
    ? `<span class="${cls} sc-art-plate">${mono}<img loading="lazy" src="${esc(st.art)}" alt=""${altAttr(st.artAlt || coverAlts(st.art))}></span>`
    : `<span class="${cls} sc-art-plate">${mono}<img loading="lazy" class="is-poster" src="${esc(pixelPoster(st.id, posterMark(st.name)))}" alt=""></span>`;
};

function stashCard(st, i) {
  return `
    <button class="stash-card" data-stash="${esc(st.id)}">
      ${stashArt(st, 'sc-art')}
      <span class="sc-index">${String((i || 0) + 1).padStart(2, '0')}</span>
      <div>
        <div class="sc-name">${esc(st.name)}</div>
        <div class="sc-tag">${esc(st.tag || 'stash')}</div>
      </div>
      <p class="sc-desc-inline">${esc(st.desc || '')}</p>
      <div class="sc-count"><b>${stashCount(st)}</b> ${gamesWord(stashCount(st))}</div>
      <div class="sc-arrow">&#8594;</div>
      <div class="sc-info">
        <h4>${esc(st.name)}</h4>
        <p>${esc(st.desc || 'No description yet.')}</p>
        <div class="sc-info-count">${stashCount(st)} ${gamesWord(stashCount(st))} &middot; click to open the stash</div>
      </div>
    </button>`;
}
function soonCard(st) {
  return `
    <div class="stash-card soon">
      <span class="badge-soon">soon</span>
      <div>
        <div class="sc-name">${esc(st.name)}</div>
        <div class="sc-tag">not wired yet</div>
      </div>
      <p class="sc-soon-desc">${esc(st.desc)}</p>
      <div class="sc-count"><b>--</b> games &middot; future build</div>
    </div>`;
}
function renderGames() {
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <div class="eyebrow">library</div>
        <h1 class="page-title">Game stashes</h1>
        <p class="page-sub">Hover a card for the stash description and its game count. Click to open the hidden library.</p>
      </div>
      <span class="chip">${CONFIG.stashes.length} live &middot; ${CONFIG.comingSoon.length} soon</span>
    </div>
    <div class="section-label">live now <span class="n">${CONFIG.stashes.length} stashes</span></div>
    <div class="stash-grid">${CONFIG.stashes.map(stashCard).join('')}</div>
    <div class="section-label">coming soon <span class="n">${CONFIG.comingSoon.length} stashes</span></div>
    <div class="stash-grid">${CONFIG.comingSoon.map(soonCard).join('')}</div>
    <footer class="legal"><span>fluxus</span><span>games run from their own cdn</span></footer>`;
  $$('#view [data-stash]').forEach((el) => {
    el.onclick = () => { goHash('#/stash/' + el.dataset.stash); };
  });
}

/* cover art may land as .png, .jpg or .webp, so every cover carries the rest of
   the list and the error handler walks it before giving up on the artwork */
function coverAlts(url) {
  const m = /\.(png|jpe?g|webp|gif|avif)$/i.exec(String(url || ''));
  if (!m) return [];
  const stem = url.slice(0, -m[0].length);
  const have = m[0].toLowerCase();
  return ['.png', '.jpg', '.jpeg', '.webp', '.gif'].filter((e) => e !== have).map((e) => stem + e);
}
const altAttr = (list) => (list && list.length ? ` data-alt="${esc(JSON.stringify(list))}"` : '');

/* ================= stash library ================= */
const PAGE = 60;
const lib = {
  stash: null, games: [], filtered: [], shown: 0, observer: null,
  mode: 'details', sel: null, listShown: 0, search: ''
};
const stashMemo = { id: null, search: '', scroll: 0, restore: false, sel: null, mode: null };

function identicon(name) {
  let h = 2166136261;
  for (let i = 0; i < name.length; i++) { h ^= name.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  let cells = '';
  for (let y = 0; y < 6; y++) {
    for (let x = 0; x < 3; x++) {
      if ((h >>> ((y * 3 + x) % 30)) & 1) {
        cells += "<rect x='" + x + "' y='" + y + "' width='1' height='1'/>" +
          "<rect x='" + (5 - x) + "' y='" + y + "' width='1' height='1'/>";
      }
    }
  }
  const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 6 6' shape-rendering='crispEdges'><g fill='%237d7d7d'>" + cells + '</g></svg>';
  return 'data:image/svg+xml,' + svg;
}
/* Some shelves ship no artwork (orion222222/games has no images/ folder), so a
   coverless entry gets a poster drawn from its own initials: a 3x5 pixel font on
   a dark plate, seeded so every game's grain differs. No external assets. */
const PIXEL_GLYPHS = {
  A: '111,101,111,101,101', B: '110,101,110,101,110', C: '111,100,100,100,111',
  D: '110,101,101,101,110', E: '111,100,111,100,111', F: '111,100,111,100,100',
  G: '111,100,101,101,111', H: '101,101,111,101,101', I: '111,010,010,010,111',
  J: '001,001,001,101,111', K: '101,101,110,101,101', L: '100,100,100,100,111',
  M: '101,111,111,101,101', N: '110,101,101,101,101', O: '111,101,101,101,111',
  P: '111,101,111,100,100', Q: '111,101,101,111,001', R: '111,101,110,101,101',
  S: '111,100,111,001,111', T: '111,010,010,010,010', U: '101,101,101,101,111',
  V: '101,101,101,101,010', W: '101,101,111,111,101', X: '101,101,010,101,101',
  Y: '101,101,010,010,010', Z: '111,001,010,100,111',
  0: '111,101,101,101,111', 1: '010,110,010,010,111', 2: '111,001,111,100,111',
  3: '111,001,111,001,111', 4: '101,101,111,001,001', 5: '111,100,111,001,111',
  6: '111,100,111,101,111', 7: '111,001,001,001,001', 8: '111,101,111,101,111',
  9: '111,101,111,001,111', '?': '111,001,010,000,010'
};

function pixelPoster(seed, mark) {
  const key = String(seed);
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  const rnd = () => {
    h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0;
    return h / 4294967296;
  };
  const W = 32, cells = [];
  const put = (x, y, w, hh, fill) =>
    cells.push("<rect x='" + x + "' y='" + y + "' width='" + w + "' height='" + hh + "' fill='" + fill + "'/>");

  // grain band across the top, thinning downward: reads as a dithered sky
  for (let y = 3; y < 9; y++) {
    for (let x = 3; x < W - 3; x++) {
      if (rnd() < 0.42 - (y - 3) * 0.06) put(x, y, 1, 1, (x + y) % 4 ? '#1c1c20' : '#34343b');
    }
  }
  // barcode rules anchor the bottom of the tile
  for (let i = 0; i < 5; i++) {
    const bw = 2 + Math.floor(rnd() * 5);
    put(4 + i * 5, 26 + (i % 2), bw, 1, i % 2 ? '#4a4a52' : '#6a6a73');
  }
  // frame
  put(1, 1, W - 2, 1, '#2a2a30');
  put(1, W - 2, W - 2, 1, '#2a2a30');
  put(1, 1, 1, W - 2, '#2a2a30');
  put(W - 2, 1, 1, W - 2, '#2a2a30');

  // initials in the 3x5 pixel face, centred between the sky and the barcode
  const letters = (String(mark || '?').toUpperCase().replace(/[^A-Z0-9?]/g, '') || '?').slice(0, 2).split('');
  const scale = 3;
  const glyphW = 3 * scale, gap = scale, totalW = letters.length * glyphW + (letters.length - 1) * gap;
  let x0 = Math.round((W - totalW) / 2), y0 = 9;
  letters.forEach((ch) => {
    const rows = (PIXEL_GLYPHS[ch] || PIXEL_GLYPHS['?']).split(',');
    rows.forEach((row, ry) => {
      for (let rx = 0; rx < 3; rx++) {
        if (row[rx] === '1') put(x0 + rx * scale, y0 + ry * scale, scale, scale, '#f2f2f2');
      }
    });
    x0 += glyphW + gap;
  });

  // explicit width/height: without an intrinsic size the browser assumes 300x150,
  // and object-fit:cover then zooms the poster and crops the initials
  const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='" + W + "' height='" + W +
    "' viewBox='0 0 " + W + " " + W + "' shape-rendering='crispEdges'>" +
    "<rect width='" + W + "' height='" + W + "' fill='#0b0b0c'/>" + cells.join('') + '</svg>';
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

/* two letters for the poster face: word initials, else the first two letters */
function posterMark(name) {
  const words = String(name).replace(/[^A-Za-z0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase();
  return (words[0] || '?').slice(0, 2).toUpperCase();
}

function monogram(name) {
  const words = String(name).replace(/[^a-z0-9 ]/gi, ' ').trim().split(/\s+/).filter(Boolean);
  const mark = words.slice(0, 2).map((w) => w[0]).join('') || String(name).slice(0, 2);
  return mark.toUpperCase();
}

// A link, not a button: ctrl/middle click and the context menu open a real tab.
function gameCardHTML(g) {
  return `
    <a class="game-card" data-gid="${esc(g.id)}"${g.download ? ' data-dl="1"' : ''} href="${esc(gameHref(lib.stash.id, g.id, 'detached=1'))}" title="${esc(g.name)}">
      <div class="thumb">
        <span class="g-mono" aria-hidden="true">${esc(monogram(g.name))}</span>
        <img loading="lazy"${g.cover ? '' : ' class="is-poster"'} src="${esc(g.cover || pixelPoster(g.id || g.name, posterMark(g.name)))}" alt=""${g.cover ? altAttr(g.coverAlt || coverAlts(g.cover)) : ''}>
        ${g.size ? `<span class="g-tag">${g.download ? '&darr; ' : ''}${esc(g.size)}</span>` : ''}
        <div class="g-play"><span>${g.download ? 'Get' : 'Play'}</span></div>
      </div>
      <div class="g-name">${esc(g.name)}</div>
    </a>`;
}
function skeletonGrid(n) {
  return `<div class="game-grid">${Array.from({ length: n }).map(() => '<div class="skeleton"></div>').join('')}</div>`;
}
function appendPage() {
  const grid = $('#gameGrid');
  if (!grid) return;
  const chunk = lib.filtered.slice(lib.shown, lib.shown + PAGE);
  grid.insertAdjacentHTML('beforeend', chunk.map(gameCardHTML).join(''));
  lib.shown += chunk.length;
  const counter = $('#gameCount');
  if (counter) counter.textContent = fmt(lib.filtered.length) + ' ' + gamesWord(lib.filtered.length);
  const more = $('#loadMore');
  if (more) more.classList.toggle('hide', lib.shown >= lib.filtered.length);
}
/* ---------------- the shelf: details pane or poster grid ---------------- */
// Glassnite's library has two faces: a Details view (game rail + billboard +
// info cards) and a Grid of covers. Both are offered here over the same data.
function viewMode() { return lib.mode === 'grid' ? 'grid' : 'details'; }
function syncModeTabs() {
  document.querySelectorAll('#view [data-mode]').forEach((b) => {
    b.setAttribute('aria-selected', String(b.dataset.mode === viewMode()));
  });
}
function setMode(mode) {
  lib.mode = mode === 'grid' ? 'grid' : 'details';
  store.set('games.view', lib.mode);
  if (lib.stash) { stashMemo.id = lib.stash.id; stashMemo.mode = lib.mode; }
  syncModeTabs();
  renderGameArea();
}
function countGames() {
  const counter = $('#gameCount');
  if (counter) counter.textContent = fmt(lib.filtered.length) + ' ' + gamesWord(lib.filtered.length);
}
function renderGridArea() {
  const area = $('#gameArea');
  if (!area) return;
  lib.shown = 0;
  area.innerHTML = `<div class="game-grid" id="gameGrid"></div>
    <div class="load-more" id="loadMore"><button class="btn" data-more>Load more</button></div>
    <div class="sentinel" id="sentinel"></div>`;
  appendPage();
  const more = $('#loadMore [data-more]');
  if (more) more.onclick = appendPage;
  if (lib.observer) lib.observer.disconnect();
  lib.observer = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) appendPage();
  }, { rootMargin: '600px' });
  const sentinel = $('#sentinel');
  if (sentinel) lib.observer.observe(sentinel);
}

const GD_CHUNK = 140;

function gdRowHTML(g) {
  const art = g.cover || pixelPoster(g.id || g.name, posterMark(g.name));
  return `<button class="gd-row" data-gid="${esc(g.id)}" aria-current="${g.id === lib.sel}">
      ${g.cover ? `<img class="gd-row-bg" src="${esc(g.cover)}" alt="" aria-hidden="true" loading="lazy">` : ''}
      <img class="gd-row-art" src="${esc(art)}" alt="" loading="lazy">
      <span class="gd-row-txt"><b>${esc(g.name)}</b><small>${esc(g.author || lib.stash.tag || lib.stash.name)}</small></span>
    </button>`;
}
function paintGdList() {
  const list = $('#gdList');
  if (!list) return;
  const slice = lib.filtered.slice(0, lib.listShown || GD_CHUNK);
  list.innerHTML = slice.map(gdRowHTML).join('');
}
function growGdList() {
  if (lib.listShown >= lib.filtered.length) return;
  const list = $('#gdList');
  if (!list) return;
  const chunk = lib.filtered.slice(lib.listShown, lib.listShown + GD_CHUNK);
  lib.listShown += chunk.length;
  list.insertAdjacentHTML('beforeend', chunk.map(gdRowHTML).join(''));
}
function markGdRows() {
  document.querySelectorAll('#gdList [data-gid]').forEach((row) => {
    row.setAttribute('aria-current', String(row.dataset.gid === lib.sel));
  });
}
function selGame() {
  return lib.filtered.find((g) => g.id === lib.sel) || lib.filtered[0] || null;
}
function gdKeyValue(label, value) {
  return `<div class="gd-kv"><span>${esc(label)}</span><b>${esc(value)}</b></div>`;
}
function gdShelfTiles(index, count) {
  const out = [];
  const total = lib.filtered.length;
  for (let i = 1; out.length < count && i < total; i++) {
    const g = lib.filtered[(index + i) % total];
    if (g && g.id !== lib.sel && !out.some((t) => t.id === g.id)) out.push(g);
  }
  return out;
}
function paintGdMain() {
  const main = $('#gdMain');
  if (!main) return;
  const g = selGame();
  if (!g) { main.innerHTML = ''; return; }
  const index = lib.filtered.indexOf(g);
  const art = g.cover || lib.stash.art || pixelPoster(g.id || g.name, posterMark(g.name));
  let host = lib.stash.name;
  let file = '—';
  try {
    const u = new URL(g.url);
    host = u.host.replace(/^www\./, '');
    file = u.pathname.split('/').filter(Boolean).pop() || 'index';
  } catch (e) {}
  const tiles = gdShelfTiles(index, 10);
  main.innerHTML = `
    <div class="gd-hero"${g.cover ? '' : ' data-noart'}>
      <img class="gd-hero-art" src="${esc(art)}" alt="">
      <div class="gd-hero-shade"></div>
      <span class="chip gd-hero-chip">${esc(String(index + 1))} / ${fmt(lib.filtered.length)}</span>
      ${g.cover ? `<div class="gd-hero-poster"><img src="${esc(g.cover)}" alt=""${altAttr(g.coverAlt || coverAlts(g.cover))}></div>` : ''}
      <div class="gd-hero-body">
        <div class="eyebrow">${esc(g.author || lib.stash.name)}</div>
        <h2 class="gd-hero-name">${esc(g.name)}</h2>
        <p class="gd-hero-sub">${esc(lib.stash.name)}${g.size ? ' · ' + esc(g.size) : ''}</p>
        <div class="gd-hero-acts">
          <button class="btn primary" data-play>${g.download ? 'Get' : 'Play'}</button>
          <button class="icon-btn" data-tab title="Open in a new tab" aria-label="Open in a new tab">${icon('ext')}</button>
          <button class="icon-btn" data-copy title="Copy the link" aria-label="Copy the link">${icon('save')}</button>
          <button class="icon-btn" data-rand title="Pick another" aria-label="Pick another">${icon('shuffle')}</button>
        </div>
      </div>
    </div>
    <div class="gd-cards">
      <div class="panel gd-card">
        <h3>Details</h3>
        ${gdKeyValue('Author', g.author || '—')}
        ${gdKeyValue('Shelf', lib.stash.name)}
        ${gdKeyValue('Entry', '#' + fmt(index + 1))}
        ${g.size ? gdKeyValue(g.download ? 'Size' : 'Build', g.size) : ''}
      </div>
      <div class="panel gd-card">
        <h3>Source</h3>
        ${gdKeyValue('Host', host)}
        ${gdKeyValue('File', file)}
        <div class="gd-url">${esc(g.url)}</div>
      </div>
      <div class="panel gd-card">
        <h3>Shelf</h3>
        ${gdKeyValue('Games', fmt(lib.games.length))}
        ${gdKeyValue('Matching', fmt(lib.filtered.length))}
        ${gdKeyValue('Kind', g.download ? 'download' : 'in-browser')}
        <p class="hint" style="margin:10px 0 0">${lib.search ? 'Filtered by “' + esc(lib.search) + '”' : 'Arrow keys walk the rail, Enter opens the game.'}</p>
      </div>
    </div>
    ${tiles.length ? `<div class="gd-shelf">
      <div class="gd-shelf-head">
        <span class="eyebrow">more from this shelf</span>
        <button class="btn sm" data-rand>Shuffle</button>
      </div>
      <div class="gd-strip">
        ${tiles.map((t) => `<button class="gd-tile" data-pick="${esc(t.id)}" title="${esc(t.name)}">
          <img src="${esc(t.cover || pixelPoster(t.id || t.name, posterMark(t.name)))}" alt="" loading="lazy">
          <span>${esc(t.name)}</span></button>`).join('')}
      </div>
    </div>` : ''}`;
  const strip = main.querySelector('.gd-strip');
  if (strip && strip.scrollWidth > strip.clientWidth + 4) strip.classList.add('is-scroll');
}
function selectGame(id, opts) {
  if (!id || id === lib.sel) return;
  lib.sel = id;
  stashMemo.id = lib.stash.id;
  stashMemo.sel = id;
  markGdRows();
  paintGdMain();
  if (opts && opts.scroll) {
    const row = document.querySelector(`#gdList [data-gid="${CSS.escape(String(id))}"]`);
    if (row) row.scrollIntoView({ block: 'nearest' });
  }
}
function stepGame(delta) {
  const index = lib.filtered.indexOf(selGame());
  const next = lib.filtered[index + delta];
  if (!next) return;
  if (lib.filtered.indexOf(next) >= lib.listShown) {
    lib.listShown = Math.min(lib.filtered.length, lib.filtered.indexOf(next) + GD_CHUNK);
    paintGdList();
  }
  selectGame(next.id, { scroll: true });
}
function openSel() {
  const g = selGame();
  if (!g) return;
  stashMemo.id = lib.stash.id;
  stashMemo.search = lib.search || '';
  stashMemo.sel = g.id;
  stashMemo.scroll = window.scrollY;
  stashMemo.restore = true;
  openGame(lib.stash, g.id);
}
async function copySel() {
  const g = selGame();
  if (!g) return;
  const url = location.origin + location.pathname + gameHref(lib.stash.id, g.id);
  try { await navigator.clipboard.writeText(url); toast('Link copied'); }
  catch (e) { toast('Could not copy', 'err'); }
}
function renderDetailsArea() {
  const area = $('#gameArea');
  if (!area) return;
  if (!lib.filtered.some((g) => g.id === lib.sel)) lib.sel = lib.filtered[0].id;
  lib.listShown = Math.min(lib.filtered.length, GD_CHUNK);
  area.innerHTML = `<div class="gd-shell">
      <aside class="gd-list" id="gdList" tabindex="0" aria-label="Games in ${esc(lib.stash.name)}"></aside>
      <section class="gd-main" id="gdMain"></section>
    </div>`;
  paintGdList();
  paintGdMain();
  stashMemo.id = lib.stash.id;
  stashMemo.sel = lib.sel;

  const list = $('#gdList');
  list.addEventListener('scroll', () => {
    if (list.scrollTop + list.clientHeight > list.scrollHeight - 320) growGdList();
  });
  list.addEventListener('click', (e) => {
    const row = e.target.closest('[data-gid]');
    if (row) selectGame(row.dataset.gid);
  });
  list.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); stepGame(e.key === 'ArrowDown' ? 1 : -1); }
    else if (e.key === 'Enter') { e.preventDefault(); openSel(); }
  });

  $('#gdMain').addEventListener('click', (e) => {
    const pick = e.target.closest('[data-pick]');
    if (pick) {
      const id = pick.dataset.pick;
      if (lib.filtered.indexOf(lib.filtered.find((g) => g.id === id)) >= lib.listShown) {
        lib.listShown = Math.min(lib.filtered.length, lib.listShown + GD_CHUNK);
        paintGdList();
      }
      selectGame(id, { scroll: true });
      return;
    }
    if (e.target.closest('[data-play]')) { openSel(); return; }
    if (e.target.closest('[data-rand]')) {
      const g = lib.filtered[Math.floor(Math.random() * lib.filtered.length)];
      if (g) { if (lib.filtered.indexOf(g) >= lib.listShown) { lib.listShown = Math.min(lib.filtered.length, lib.filtered.indexOf(g) + GD_CHUNK); paintGdList(); } selectGame(g.id, { scroll: true }); }
      return;
    }
    if (e.target.closest('[data-tab]')) {
      const g = selGame();
      if (g) window.open(gameHref(lib.stash.id, g.id, 'detached=1'), '_blank', 'noopener');
      return;
    }
    if (e.target.closest('[data-copy]')) copySel();
  });
}

function renderGameArea() {
  const area = $('#gameArea');
  if (!area) return;
  if (!lib.filtered.length) {
    area.innerHTML = `<div class="empty">NO GAMES MATCH &ldquo;${esc(lib.search || '')}&rdquo;<br><br>Try a shorter search.</div>`;
    countGames();
    return;
  }
  if (viewMode() === 'grid') renderGridArea(); else renderDetailsArea();
  countGames();
}
function applyFilter(q) {
  lib.search = q.trim();
  const needle = lib.search.toLowerCase();
  lib.filtered = needle ? lib.games.filter((g) => g.name.toLowerCase().includes(needle)) : lib.games.slice();
  lib.shown = 0;
  renderGameArea();
}
async function renderStash(id) {
  const stash = findStash(id);
  const view = $('#view');
  if (!stash) {
    view.innerHTML = `<div class="empty">UNKNOWN STASH<br><br><a class="btn sm" href="#/games">Back to games</a></div>`;
    return;
  }
  lib.stash = stash; lib.games = []; lib.filtered = []; lib.shown = 0; lib.search = '';
  lib.mode = store.get('games.view', 'details') === 'grid' ? 'grid' : 'details';
  lib.sel = stashMemo.id === stash.id ? stashMemo.sel : null;
  if (lib.observer) { lib.observer.disconnect(); lib.observer = null; }
  view.innerHTML = `
    <div class="stash-head">
      <button class="icon-btn" data-back aria-label="Back to games">${icon('back')}</button>
      <div style="min-width:0">
        <div class="eyebrow">${esc(stash.tag || 'stash')}</div>
        <h1 class="page-title" style="font-size:clamp(13px,2vw,20px)">${esc(stash.name)}</h1>
      </div>
      <div class="search-wrap">${icon('search')}<input id="gameSearch" type="search" placeholder="Search ${esc(stash.name)}…" autocomplete="off" spellcheck="false"></div>
      <span class="chip" id="gameCount">loading…</span>
      <div class="tabs gd-modes" role="tablist" aria-label="Game layout">
        <button class="tab" role="tab" data-mode="details">Details</button>
        <button class="tab" role="tab" data-mode="grid">Grid</button>
      </div>
    </div>
    <div id="gameArea">${skeletonGrid(12)}</div>
    ${stash.id === 'scratch' ? `<div class="panel" style="margin-top:18px"><h3>ProjectScratch ids</h3><p class="hint">Drop more project ids into <b>CONFIG.stashes &rarr; scratch.ids</b> — each entry takes <b>{ id, name }</b>.</p></div>` : ''}
    <footer class="legal"><span>${esc(stash.name)}</span><span>served from cdn</span></footer>`;
  $('[data-back]', view).onclick = () => { goHash('#/games'); };
  document.querySelectorAll('#view [data-mode]').forEach((b) => {
    b.onclick = () => setMode(b.dataset.mode);
  });
  syncModeTabs();
  const memo = stashMemo.id === stash.id ? stashMemo : null;
  const input = $('#gameSearch');
  if (memo && memo.search) input.value = memo.search;
  let debounce;
  input.oninput = () => {
    stashMemo.id = stash.id;
    stashMemo.search = input.value;
    clearTimeout(debounce);
    debounce = setTimeout(() => applyFilter(input.value), 120);
  };
  try {
    lib.games = await getStashGames(stash);
    if (!lib.stash || lib.stash.id !== stash.id) return;
    lib.filtered = lib.games.slice();
    applyFilter(memo ? memo.search || '' : '');
    if (memo && memo.restore) {
      memo.restore = false;
      requestAnimationFrame(() => window.scrollTo(0, memo.scroll));
    }
  } catch (err) {
    $('#gameArea').innerHTML = `
      <div class="empty">
        CDN DID NOT ANSWER<br><br>
        ${esc(err.message || 'network error')}<br><br>
        <button class="btn sm" data-retry>Retry</button>
        <a class="btn sm" href="${esc((stash.zones || [stash.manifest || '#'])[0] || '#')}" target="_blank" rel="noopener">Open source</a>
      </div>`;
    const retry = $('[data-retry]', $('#gameArea'));
    if (retry) retry.onclick = () => { STASH_MEM.delete(stash.id); store.del(CACHE_TAG + stash.id); renderStash(stash.id); };
    const counter = $('#gameCount');
    if (counter) counter.textContent = 'offline';
  }
}

/* ================= browser ================= */
function renderBrowserPage() {
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <div class="eyebrow">proxy</div>
        <h1 class="page-title">Browser</h1>
        <p class="page-sub">URLs stay hidden here. Pick a browser and it opens fullscreen with its own collapsible rail.</p>
      </div>
      <span class="chip">${allBrowsers().length} browsers</span>
    </div>
    <div class="browser-grid">
      ${allBrowsers().map((b) => `
        <div class="browser-card" data-browse="${esc(b.id)}" role="button" tabindex="0">
          <div class="b-head">
            <div class="b-name">${esc(b.name)}</div>
            ${b.custom ? '<span class="b-tag">yours</span>' : ''}
          </div>
          <div class="b-desc">${esc(b.desc || (b.custom ? b.urls[0] : ''))}</div>
          <div class="b-launch">${icon('globe')} Launch browser &#8594;</div>
          ${b.custom ? `<div class="b-tools">
            <button data-edit-browser="${esc(b.id)}">Rename</button>
            <button class="b-danger" data-del-browser="${esc(b.id)}">Remove</button>
          </div>` : ''}
        </div>`).join('')}
      <button class="browser-card add-card" data-add-browser>
        <div class="plus">+</div>
        <div class="b-name">Add your own</div>
        <div class="b-desc">Name a proxy link and it is saved here for next time.</div>
        <div class="b-launch">${icon('globe')} Add browser &#8594;</div>
      </button>
    </div>
    <div class="panel" style="margin-top:22px">
      <h3>How it works</h3>
      <p class="hint">The address bar is gone on purpose. Inside the browser, the left rail lets you change browser, go back or pop the page into an about:blank tab.</p>
      <div class="row"><div class="r-label">Default browser<small>Change it here or from the in-session rail.</small></div>
        <div class="tabs" style="margin:0">${allBrowsers().map((b) => `<button class="tab" data-default-browser="${esc(b.id)}" aria-selected="${SETTINGS.browser === b.id}">${esc(b.name)}</button>`).join('')}</div>
      </div>
    </div>
    <footer class="legal"><span>hidden urls</span><span>about:blank supported</span></footer>`;
  $$('#view [data-browse]').forEach((el) => {
    const open = () => goHash('#/browse/' + el.dataset.browse);
    el.onclick = open;
    el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
  });
  const add = $('#view [data-add-browser]');
  if (add) add.onclick = () => openBrowserEditor(null, (id) => { renderBrowserPage(); toast('LAUNCH IT FROM ITS CARD'); });
  $$('#view [data-edit-browser]').forEach((el) => {
    el.onclick = (e) => { e.stopPropagation(); openBrowserEditor(el.dataset.editBrowser); };
  });
  $$('#view [data-del-browser]').forEach((el) => {
    el.onclick = (e) => { e.stopPropagation(); confirmRemoveBrowser(el.dataset.delBrowser); };
  });
  $$('#view [data-default-browser]').forEach((el) => {
    el.onclick = () => {
      SETTINGS.browser = el.dataset.defaultBrowser;
      saveSettings();
      $$('#view [data-default-browser]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.defaultBrowser === SETTINGS.browser)));
      toast('DEFAULT BROWSER SET: ' + el.textContent);
    };
  });
}

/* ================= youtube ================= */
/* The tab hosts a single-file build of the Fluxus watch client. jsDelivr serves
   .html as text/plain with nosniff, so a plain <iframe src> would paint source
   text; the file is fetched once and injected as srcdoc instead, which keeps it
   on this origin so its own storage behaves normally.

   That build is the client half of a two-part app: it resolves YouTube streams
   through /api on its own origin and parks on its session screen without the
   server. A host that runs the server answers there, so a source can be pointed
   at one. Until then the tab can fall back to plain YouTube embeds. */
const TT_URL = 'https://cdn.jsdelivr.net/gh/orion222222/typer1@main/typetype.html';
/* An about:srcdoc document has no URL of its own, so the router's first
   replaceState throws and takes the boot down with it. Rewriting history with
   no URL keeps the entry and leaves the address bar alone, which is all this
   frame can offer anyway. */
const TT_SHIM = `<script>(function(){
  var wrap = function (fn) {
    return function (state, title, url) {
      try { return fn.call(history, state, title, url); }
      catch (err) { try { return fn.call(history, state, title); } catch (err2) { return undefined; } }
    };
  };
  history.pushState = wrap(history.pushState);
  history.replaceState = wrap(history.replaceState);
})();<\/script>`;
const TT_PIPED = [
  'https://api.piped.private.coffee',
  'https://pipedapi.adminforge.de',
  'https://pipedapi.kavin.rocks'
];

const ttSource = () => {
  const raw = store.get('tt.src', '');
  return /^https?:\/\//i.test(String(raw || '')) ? String(raw) : '';
};
/* Where a host runs a TypeType server it proxies /api on this origin, so the
   build works and is the better tab. Where it does not, the build can only park
   on its session screen after a 15 MB download, so embeds is the honest default.
   Which one is true is a question for the host, asked once per page load. */
const TT = { html: '', busy: false, error: '', size: 0, results: [], query: '', video: null, api: null, local: false, host: null, diag: '', target: null };

/* Choosing embeds is only a choice when there was something to choose from: a
   remembered embeds from before a server existed must not keep the tab off
   TypeType once one answers. Which is why the mode is stored with the state it
   was chosen in. */
const ttMode = () => {
  const saved = store.get('tt.mode', '');
  const chosenWithApi = store.get('tt.mode.api', '') === '1';
  if (saved === 'embeds') return TT.api === true && !chosenWithApi ? 'build' : 'embeds';
  if (saved === 'build') return 'build';
  if (ttSource()) return 'build';
  return TT.api === true ? 'build' : 'embeds';
};

/* Two questions for the host. /api says whether a TypeType server is proxied
   here — two paths because servers differ on whether they answer /api/health;
   /tt.html says whether this deploy serves the build itself, which matters
   because a frame with a real same-origin URL can route (search, watch) while a
   srcdoc frame cannot, since `new URL` throws there. Both answers come with a
   reason, so the card can say what the host actually replied instead of asking
   the reader to guess. */
const ttProbeApi = async (t) => {
  let note = 'no server answered';
  const codes = [];
  for (const path of ['/api/health', '/api/instance']) {
    try {
      const res = await fetch(path, { signal: t, cache: 'no-store', headers: { Accept: 'application/json' } });
      if (!res.ok) { codes.push(res.status); note = path + ' ' + res.status; continue; }
      const body = await res.text();
      try { JSON.parse(body); return { ok: true, note: path + ' ok' }; }
      catch (e) { note = path + ' answered, but not json'; }
    } catch (e) { note = path + ' did not answer'; }
  }
  if (codes.length === 2 && codes[0] === codes[1]) note = '/api ' + codes[0];
  return { ok: false, note: note };
};

/* The build marks itself in its first bytes; the app does not. A host that answers
   every unknown path with index.html will happily serve the app at /tt.html, and
   framing that puts Fluxus inside Fluxus. */
/* The character class keeps each marker from matching itself: this very function
   ships inside index.html, so a plain literal here would make the app pass its own
   test and we would frame Fluxus inside Fluxus. */
const ttLooksLikeBuild = (text) => /typetype[A]ssets|__FLUXUS_API_[B]ASE__/.test(text);

/* Read at most the head of a response: a host that ignores Range would otherwise
   hand over the whole 16 MB bundle to answer a yes-or-no question. */
const ttPreview = async (res, limit = 65536) => {
  if (!res.body || !res.body.getReader) return (await res.text()).slice(0, limit);
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let seen = '';
  let total = 0;
  try {
    for (;;) {
      const step = await reader.read();
      if (step.done) break;
      seen += decoder.decode(step.value, { stream: true });
      total += step.value.byteLength;
      if (total >= limit) break;
    }
  } catch (e) { /* keep what arrived */ }
  try { reader.cancel(); } catch (e) {}
  return seen;
};

const ttProbeBuild = async (t) => {
  const look = async () => {
    const res = await fetch('/tt.html', { headers: { Range: 'bytes=0-65535' }, signal: t, cache: 'no-store' });
    const type = res.headers.get('content-type') || 'no type';
    if (!res.ok) return { ok: false, note: '/tt.html ' + res.status };
    if (!/text\/html/i.test(type)) return { ok: false, note: '/tt.html is ' + type };
    if (ttLooksLikeBuild(await ttPreview(res))) return { ok: true, note: '/tt.html ok' };
    return { ok: false, note: '/tt.html answered with the app, not the build' };
  };
  try {
    const res = await fetch('/tt.html', { method: 'HEAD', signal: t, cache: 'no-store' });
    if (res.ok) {
      const type = res.headers.get('content-type') || 'no type';
      if (!/text\/html/i.test(type)) return { ok: false, note: '/tt.html is ' + type };
      // A real bundle is ~16 MB; anything at app size needs looking into, and so
      // does a response with no length at all.
      if (Number(res.headers.get('content-length') || 0) >= 8 * 1048576) return { ok: true, note: '/tt.html ok' };
      return await look();
    }
    if (res.status !== 405 && res.status !== 501) return { ok: false, note: '/tt.html ' + res.status };
  } catch (e) { /* an ingress that refuses HEAD still answers a range */ }
  try { return await look(); } catch (e) { return { ok: false, note: '/tt.html did not answer' }; }
};

function ttProbeHost(forced) {
  if (TT.host && !forced) return TT.host;
  TT.api = null;
  TT.local = false;
  TT.diag = '';
  const t = AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined;
  // The deploy writes what it was configured with, since the tab cannot read env.
  const config = fetch('/tt-config.json', { signal: t, cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : null))
    .catch(() => null);
  TT.host = Promise.all([ttProbeApi(t), ttProbeBuild(t), config]).then(([api, local, cfg]) => {
    TT.api = api.ok;
    TT.local = local.ok;
    TT.target = cfg && cfg.api ? String(cfg.api) : null;
    const aimed = TT.target ? 'proxying /api to ' + TT.target + ' \u2014 ' : '';
    TT.diag = 'this host answered: ' + aimed + api.note + ' \u00b7 ' + local.note;
    return TT.api;
  });
  return TT.host;
}
const ttSetMode = (mode) => { store.set('tt.mode', mode); store.set('tt.mode.api', TT.api === true ? '1' : '0'); };
const ttHost = (url) => { try { return new URL(url).host; } catch (e) { return 'source'; } };

function ttNote(text) {
  const el = $('#ttNote');
  if (el) el.textContent = text;
}

function ttFrame() {
  const shell = $('#ttShell');
  if (!shell) return null;
  const old = $('#ttFrame');
  if (old) old.remove();
  const frame = document.createElement('iframe');
  frame.id = 'ttFrame';
  frame.title = 'YouTube';
  frame.setAttribute('allow', 'autoplay; fullscreen; encrypted-media; picture-in-picture; clipboard-write; camera; microphone');
  frame.referrerPolicy = 'no-referrer';
  shell.appendChild(frame);
  const load = $('#ttLoad');
  if (load) load.remove();
  return frame;
}

function ttMount() {
  const frame = ttFrame();
  if (!frame) return;
  // A real URL, so the build's router can resolve paths; srcdoc has no URL and
  // its `new URL(...)` throws the moment it leaves the home screen.
  if (TT.local) {
    frame.src = '/tt.html';
    ttNote('hosted build');
    ttWatchBoot(frame);
    return;
  }
  if (!TT.html) return;
  frame.srcdoc = TT.html;
  ttNote((TT.size / 1048576).toFixed(1) + ' MB build');
  ttWatchBoot(frame);
}

function ttMountSource() {
  const src = ttSource();
  if (!src) return;
  const frame = ttFrame();
  if (!frame) return;
  // onload also fires for a frame the host refused (X-Frame-Options), and the
  // error page is cross-origin, so all this can honestly say is that it framed.
  frame.onload = () => ttNote(ttHost(src) + ' · framed');
  frame.src = src;
  ttNote(ttHost(src) + ' · connecting');
}

/* The cdn build talks to an /api backend on its own origin. On a static host
   that backend is missing, so it parks on its session screen; say what is
   missing and put the two ways forward right there. */
function ttWatchBoot(frame) {
  let ticks = 0;
  const timer = setInterval(() => {
    ticks += 1;
    if (ticks > 24 || !document.body.contains(frame)) { clearInterval(timer); return; }
    let text = '';
    try { text = frame.contentDocument && frame.contentDocument.body ? frame.contentDocument.body.innerText : ''; } catch (err) { clearInterval(timer); return; }
    if (text.length < 8) return;
    if (!/loading session/i.test(text)) { clearInterval(timer); return; }
    if (ticks < 6) return;
    clearInterval(timer);
    ttNeedServer(TT.api ? 'no-bundle' : 'no-api');
  }, 1000);
}

function ttNeedServer(kind) {
  const shell = $('#ttShell');
  if (!shell) return;
  // Two ways to be unprovisioned, and they need different sentences: no server at
  // all, or a server this deploy never got a build to talk to.
  const stale = kind === 'no-bundle';
  ttNote(stale ? 'no build served' : 'needs its server');
  shell.innerHTML = `
    <div class="tt-need">
      <b>${stale ? 'this deploy serves no build' : 'this build needs its server'}</b>
      <p>${stale
        ? 'The host answers <code>/api</code>, so a server is there, but <code>/tt.html</code> is not the watch build: either nothing is served there, or the host answers it with this app\u2019s own index.html. That deploy predates the bundled build. Redeploy from a current image, or watch with embeds.'
        : 'It is the client half of a two-part app: search, streams and comments all come from <code>/api</code>, and no page can supply that by itself. Either run a TypeType server and set <code>TT_API</code> on the deploy that serves this app, or paste the address of one below. Embeds need neither.'}</p>
      <div class="tt-need-row">
        <input id="tt-inline-src" type="url" autocomplete="off" placeholder="https://watch.example.com" aria-label="Instance url">
        <button class="btn primary" data-tt-usesrc>Use it</button>
      </div>
      ${TT.diag ? `<p class="tt-diag">${TT.diag}</p>` : ''}
      <div class="tt-need-acts">
        <button class="btn" data-tt-embeds>${icon('play')} Watch with embeds</button>
        <button class="btn" data-tt-openbuild>Open the build</button>
        <button class="btn" data-tt-retry>Check again</button>
      </div>
    </div>`;
  const input = $('#tt-inline-src', shell);
  const use = () => {
    const value = input.value.trim();
    if (!/^https?:\/\//i.test(value)) { toast('USE AN HTTP OR HTTPS LINK', 'err'); return; }
    store.set('tt.src', value);
    ttSetMode('build');
    renderYouTube(true);
    toast('SOURCE SET: ' + ttHost(value).toUpperCase());
  };
  $('[data-tt-usesrc]', shell).onclick = use;
  input.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); use(); } };
  $('[data-tt-embeds]', shell).onclick = () => { ttSetMode('embeds'); renderYouTube(true); };
  $('[data-tt-retry]', shell).onclick = () => {
    ttNote('asking the host…');
    ttProbeHost(true).then(() => renderYouTube(true));
  };
  $('[data-tt-openbuild]', shell).onclick = () => {
    const url = ttSource() || TT_URL;
    if (!window.open(url, '_blank')) toast('POPUP BLOCKED', 'err');
  };
}

async function ttFetch() {
  if (TT.local) { ttMount(); return; }
  if (TT.busy) return;
  TT.busy = true;
  TT.error = '';
  ttNote('fetching the build…');
  try {
    const res = await fetch(TT_URL, { cache: 'force-cache' });
    if (!res.ok) throw new Error('the cdn answered ' + res.status);
    let text;
    if (res.body && res.body.getReader) {
      const reader = res.body.getReader();
      const parts = [];
      let total = 0;
      for (;;) {
        const step = await reader.read();
        if (step.done) break;
        parts.push(step.value);
        total += step.value.length;
        ttNote('fetching · ' + (total / 1048576).toFixed(1) + ' MB');
      }
      const bytes = new Uint8Array(total);
      let at = 0;
      parts.forEach((part) => { bytes.set(part, at); at += part.length; });
      text = new TextDecoder().decode(bytes);
    } else {
      text = await res.text();
    }
    TT.html = text.indexOf('<head>') !== -1 ? text.replace('<head>', '<head>' + TT_SHIM) : text;
    TT.size = text.length;
  } catch (err) {
    TT.error = (err && err.message) || 'the fetch failed';
  }
  TT.busy = false;
  if (!document.body.contains($('#ttShell'))) return;
  if (ttMode() === 'embeds') { ttRenderEmbeds(); return; }
  if (ttSource()) { ttMountSource(); return; }
  if (TT.error) { ttFail(); return; }
  ttMount();
}

function ttFail() {
  const shell = $('#ttShell');
  if (!shell) return;
  shell.innerHTML = fallbackPanel('the build did not load',
    TT.error + '. The app is pulled from jsDelivr, so a blocker or an offline connection stops it here.',
    `<button class="btn primary" data-tt-retry>Try again</button>
     <button class="btn" data-tt-embeds>Watch with embeds</button>
     <a class="btn" href="${esc(TT_URL)}" target="_blank" rel="noopener">Open the file</a>`);
  const retry = $('[data-tt-retry]', shell);
  if (retry) retry.onclick = () => renderYouTube(true);
  const embeds = $('[data-tt-embeds]', shell);
  if (embeds) embeds.onclick = () => { ttSetMode('embeds'); renderYouTube(true); };
  ttNote('offline');
}

function ttSourceModal() {
  const current = ttSource();
  openModal({
    title: 'YouTube source',
    body: `
      <p class="hint">The cdn build is frontend only: it boots against /api on its own origin, so a static host leaves it on its session screen. A host that runs the server answers there — paste that address and this tab frames it directly.</p>
      <label class="edit-label" for="tt-src">Instance url</label>
      <input id="tt-src" type="url" autocomplete="off" placeholder="https://watch.example.com" value="${esc(current)}">
      <p class="hint">Empty falls back to the cdn build. If the host sends X-Frame-Options or a frame-ancestors rule that refuses embedding, use New tab instead.</p>`,
    footer: `<button class="btn" data-tt-reset>Use the cdn build</button>
             <button class="btn primary" data-tt-save>Save</button>`,
    onMount: (wrap) => {
      const input = $('#tt-src', wrap);
      const save = (value) => {
        if (value) store.set('tt.src', value); else store.del('tt.src');
        ttSetMode('build');
        closeModal();
        renderYouTube(true);
        toast(value ? 'SOURCE SET: ' + ttHost(value).toUpperCase() : 'CDN BUILD RESTORED');
      };
      input.focus();
      input.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); save(input.value.trim()); } };
      $('[data-tt-save]', wrap).onclick = () => {
        const value = input.value.trim();
        if (value && !/^https?:\/\//i.test(value)) { toast('USE AN HTTP OR HTTPS LINK', 'err'); return; }
        save(value);
      };
      $('[data-tt-reset]', wrap).onclick = () => save('');
    }
  });
}

/* ---- embed fallback ---- */
const ttClock = (secs) => {
  const n = Number(secs);
  if (!Number.isFinite(n) || n <= 0) return '';
  const h = Math.floor(n / 3600);
  const m = Math.floor((n % 3600) / 60);
  const s = Math.floor(n % 60);
  return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(s).padStart(2, '0');
};
const ttVideoId = (raw) => {
  const t = String(raw || '').trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(t)) return t;
  const m = t.match(/(?:v=|youtu\.be\/|\/shorts\/|\/embed\/|\/live\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : '';
};
const ttViews = (n) => {
  const v = Number(n);
  if (!Number.isFinite(v) || v <= 0) return '';
  if (v >= 1e9) return (v / 1e9).toFixed(1).replace(/\.0$/, '') + 'b views';
  if (v >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'm views';
  if (v >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, '') + 'k views';
  return v + ' views';
};

async function ttPiped(path) {
  let last = '';
  for (const host of TT_PIPED) {
    try {
      const res = await fetch(host + path, { signal: AbortSignal.timeout ? AbortSignal.timeout(9000) : undefined });
      if (!res.ok) { last = host + ' answered ' + res.status; continue; }
      return await res.json();
    } catch (err) {
      last = host + ' did not answer';
    }
  }
  throw new Error(last || 'no mirror answered');
}

async function ttSearch(term) {
  const direct = ttVideoId(term);
  if (direct) { ttPlay(direct, ''); return; }
  TT.query = term;
  ttNote('searching…');
  try {
    const data = await ttPiped('/search?q=' + encodeURIComponent(term) + '&filter=videos');
    TT.results = (Array.isArray(data.items) ? data.items : [])
      .filter((it) => it && it.type === 'stream')
      .map((it) => ({
        id: ttVideoId(it.url),
        title: it.title || 'untitled',
        channel: it.uploaderName || '',
        thumb: it.thumbnail || '',
        dur: ttClock(it.duration),
        views: ttViews(it.views)
      }))
      .filter((it) => it.id);
    ttNote(TT.results.length + ' results');
    ttPaintResults();
  } catch (err) {
    ttNote('search is down');
    const grid = $('#ttResults');
    if (grid) {
      grid.innerHTML = fallbackPanel('the mirrors did not answer',
        'Search runs on public piped instances, so it stops when they do. Paste a youtube link in the box above and it plays anyway.',
        '<button class="btn" data-tt-retry-search>Try again</button>');
      const retry = $('[data-tt-retry-search]', grid);
      if (retry) retry.onclick = () => ttSearch(term);
    }
  }
}

function ttPaintResults() {
  const grid = $('#ttResults');
  if (!grid) return;
  if (!TT.results.length) {
    grid.innerHTML = fallbackPanel('nothing came back', 'Try another word, or paste a link to a video.', '');
    return;
  }
  grid.innerHTML = TT.results.map((v) => `
    <button class="tt-card" data-tt-video="${esc(v.id)}" data-tt-title="${esc(v.title)}">
      <img src="${esc(v.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer">
      <b>${esc(v.title)}</b>
      <small>${esc([v.channel, v.views, v.dur].filter(Boolean).join(' · '))}</small>
    </button>`).join('');
  $$('#ttResults [data-tt-video]').forEach((el) => {
    el.onclick = () => ttPlay(el.dataset.ttVideo, el.dataset.ttTitle);
  });
}

function ttPlay(id, title) {
  const shell = $('#ttShell');
  if (!shell || !id) return;
  TT.video = { id, title: title || '' };
  ttNote('watching');
  shell.innerHTML = `
    <div class="tt-play">
      <iframe src="https://www.youtube.com/embed/${esc(id)}?autoplay=1&rel=0&modestbranding=1"
        title="${esc(title || 'YouTube video')}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      <div class="tt-play-bar">
        <b>${esc(title || id)}</b>
        <div class="tt-acts">
          <button class="tt-btn" data-tt-backresults>${icon('back')} Results</button>
          <a class="tt-btn" href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener">${icon('ext')} YouTube</a>
        </div>
      </div>
    </div>`;
  const back = $('[data-tt-backresults]', shell);
  if (back) back.onclick = () => {
    TT.video = null;
    ttRenderEmbeds();
    ttPaintResults();
    ttNote(TT.results.length ? TT.results.length + ' results' : 'embeds');
  };
}

function ttRenderEmbeds() {
  const shell = $('#ttShell');
  if (!shell) return;
  // A deploy that points at a server which does not answer used to end here, on
  // embeds, with nothing saying why. Say why, and offer the re-ask.
  const misaimed = TT.target && TT.api === false;
  shell.innerHTML = `
    <div class="tt-embeds">
      ${misaimed ? `<div class="tt-warn">
        <b>this deploy points TypeType at a server that did not answer</b>
        <small>${esc(TT.diag)}</small>
        <button class="btn" data-tt-recheck>Check again</button>
      </div>` : ''}
      <form class="search-form" id="ttForm">
        ${icon('search')}
        <input id="ttQuery" type="search" autocomplete="off" placeholder="Search youtube, or paste a link" value="${esc(TT.query)}" aria-label="Search">
      </form>
      <div class="tt-results" id="ttResults"></div>
      <div class="tt-hintline">search runs on public piped mirrors · playback is youtube's own embed</div>
    </div>`;
  const recheck = $('[data-tt-recheck]', shell);
  if (recheck) recheck.onclick = () => {
    ttNote('asking the host…');
    ttProbeHost(true).then(() => renderYouTube(true));
  };
  const form = $('#ttForm', shell);
  const input = $('#ttQuery', shell);
  form.onsubmit = (e) => {
    e.preventDefault();
    const term = input.value.trim();
    if (!term) return;
    ttSearch(term);
  };
  if (TT.video) { ttPlay(TT.video.id, TT.video.title); return; }
  if (TT.results.length) ttPaintResults();
  else {
    const grid = $('#ttResults', shell);
    grid.innerHTML = fallbackPanel('paste a link or search',
      'Type a video name, or drop a youtube link in the box and it opens straight away.', '');
    ttNote('embeds');
  }
}

function renderYouTube(force) {
  // A live frame is left alone so a re-render does not restart the app.
  if (!force && $('#ttFrame')) return;
  // No saved choice: ask the host whether /api answers. The probe is same-origin
  // and cheap, and the tab re-renders into the build if it does, so an API-backed
  // deploy lands on TypeType without anyone clicking Build first.
  if (!store.get('tt.mode', '') && !ttSource() && TT.api === null) {
    // Repaint whatever the answer: a deploy whose server did not answer needs the
    // banner, which is only knowable once the probe has come back.
    ttProbeHost().then(() => {
      if (TT.video || TT.query || store.get('tt.mode', '') || !$('#ttShell')) return;
      renderYouTube(true);
    }, () => {});
  }
  const mode = ttMode();
  const src = ttSource();
  const sub = mode === 'embeds' ? 'embed player' : (src ? 'own host' : 'hosted build');
  const note = mode === 'embeds' ? 'embeds' : (src ? esc(ttHost(src)) : (TT.local ? 'hosted build' : (TT.html ? 'ready' : 'starting…')));
  $('#view').innerHTML = `
    <div class="tt-page">
      <div class="tt-bar">
        <span class="tt-dot"></span>
        <b>YouTube</b>
        <span class="tt-sub">${sub}</span>
        <span class="tt-note" id="ttNote">${note}</span>
        <div class="tt-acts">
          <button class="tt-btn" data-tt-source>${icon('globe')} Source</button>
          ${mode === 'embeds'
            ? `<button class="tt-btn" data-tt-build>${icon('play')} Build</button>`
            : `<button class="tt-btn" data-tt-embeds>${icon('play')} Embeds</button>`}
          <button class="tt-btn" data-tt-reload>${icon('reload')} Reload</button>
          <button class="tt-btn" data-tt-newtab>${icon('ext')} New tab</button>
        </div>
      </div>
      <div class="tt-shell" id="ttShell">
        <div class="tt-load" id="ttLoad">
          <span class="tt-spin"></span>
          <b>${mode === 'embeds' ? 'opening the player' : (src ? 'opening the source' : 'loading the watch build')}</b>
          <small>${mode === 'embeds' ? 'search, then press play' : (src ? esc(ttHost(src)) : 'one file, about 16 MB, cached after the first visit')}</small>
        </div>
      </div>
    </div>`;
  const source = $('#view [data-tt-source]');
  if (source) source.onclick = () => ttSourceModal();
  const toBuild = $('#view [data-tt-build]');
  if (toBuild) toBuild.onclick = () => { ttSetMode('build'); renderYouTube(true); };
  const toEmbeds = $('#view [data-tt-embeds]');
  if (toEmbeds) toEmbeds.onclick = () => { ttSetMode('embeds'); renderYouTube(true); };
  const reload = $('#view [data-tt-reload]');
  if (reload) reload.onclick = () => {
    if (mode === 'embeds') {
      TT.video = null;
      ttRenderEmbeds();
      if (TT.query) ttSearch(TT.query); else ttNote('embeds');
      return;
    }
    if (ttSource()) { ttMountSource(); toast('SOURCE RELOADED'); return; }
    if (TT.local) { ttMount(); toast('BUILD RELOADED'); return; }
    if (!TT.html) { ttFetch(); return; }
    ttMount();
    toast('BUILD RELOADED');
  };
  const newTab = $('#view [data-tt-newtab]');
  if (newTab) newTab.onclick = () => {
    if (mode === 'embeds') {
      const url = TT.video ? 'https://www.youtube.com/watch?v=' + TT.video.id : 'https://www.youtube.com';
      if (!window.open(url, '_blank')) toast('POPUP BLOCKED', 'err');
      return;
    }
    const src = ttSource();
    if (src) { if (!window.open(src, '_blank')) toast('POPUP BLOCKED', 'err'); return; }
    if (TT.local) { if (!window.open('/tt.html', '_blank')) toast('POPUP BLOCKED', 'err'); return; }
    if (!TT.html) { toast('STILL LOADING', 'err'); return; }
    const url = URL.createObjectURL(new Blob([TT.html], { type: 'text/html' }));
    if (!window.open(url, '_blank')) toast('POPUP BLOCKED', 'err');
  };
  if (mode === 'embeds') { ttRenderEmbeds(); return; }
  if (src) { ttMountSource(); return; }
  // Ask before mounting anything. A build with no server behind it boots its own
  // session screen and retries /api about a hundred times a second, so the honest
  // answer is the card, not a 16 MB download that leads to a broken frame.
  if (TT.api === null) {
    ttNote('asking the host…');
    ttProbeHost().then(() => renderYouTube(true), () => { TT.api = false; renderYouTube(true); });
    return;
  }
  if (!TT.api) { ttNeedServer('no-api'); return; }
  if (!TT.local) { ttNeedServer('no-bundle'); return; }
  ttMount();
}

/* ================= movies ================= */
/* Movies is the m0vies app from the same network, and it is opened exactly the
   way the ByteSchool export opens it: an iframe on <APPBASE>/movies.html.
   APPBASE is resolved per visit — the host list is published in
   zaka13alt/assets2026 and the hosts rotate, so nothing is pinned. */
const MV_CDN = [
  'https://static-assets-2026.s3.us-east-lz-dal-a.cloud.ovh.us/',
  'https://cdn.jsdelivr.net/gh/zaka13alt/assets2026@main/',
  'https://cdn.statically.io/gh/zaka13alt/assets2026/main/',
  'https://rawcdn.githack.com/zaka13alt/assets2026/main/',
  'https://raw.githack.com/zaka13alt/assets2026/main/',
  'https://fastly.jsdelivr.net/gh/zaka13alt/assets2026@main/',
  'https://gcore.jsdelivr.net/gh/zaka13alt/assets2026@main/'
];
const MV_FALLBACK = ['iloveivy.online', 'zaka.xx.kg', 'itcode.vip', 'itcode.fyi'];
let mvRelayP = null;
let mvBaseP = null;

const mvHostOf = (url) => {
  try { return new URL(url).host; } catch (e) { return String(url).replace(/^https?:\/\//, ''); }
};

/* Host entries are published reversed, with _ standing in for a dot. */
const mvDecodeHosts = (raw) => (raw ? String(raw).split('~')
  .map((t) => t.split('').reverse().join('').split('_').join('.'))
  .filter((h) => h && h.indexOf('.') > 0) : []);

/* The list is mirrored on several CDNs; the first one with a readable w.json wins. */
function mvRelay() {
  if (mvRelayP) return mvRelayP;
  mvRelayP = new Promise((resolve) => {
    let left = MV_CDN.length, won = false;
    MV_CDN.forEach((base) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000);
      fetch(base + 'w.json', { cache: 'no-store', signal: ctrl.signal }).then((res) => {
        clearTimeout(timer);
        if (!won && res && res.ok) { won = true; resolve(base); }
        else if (!won && !--left) { won = true; resolve(MV_CDN[0]); }
      }).catch(() => {
        clearTimeout(timer);
        if (!won && !--left) { won = true; resolve(MV_CDN[0]); }
      });
    });
  });
  return mvRelayP;
}

/* The host list is a list of addresses, not a list of working apps: some answer
   and still 404 on /movies.html (iloveivy.online does). Liveness is therefore
   read off the route the app itself calls — /tmdb answers only where the movie
   backend is actually installed, and it is the one route readable cross-origin.
   The socket probe the original export used no longer gets a reply, so it is
   skipped rather than waited on. */
async function mvLive(base) {
  try {
    const res = await fetch(base + '/tmdb/3/movie/popular?language=en-US&page=1', {
      cache: 'no-store',
      signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined
    });
    return res.ok;
  } catch (e) { return false; }
}

function mvAppBase() {
  if (mvBaseP) return mvBaseP;
  mvBaseP = (async () => {
    let hosts = [];
    try {
      const relay = await mvRelay();
      const list = await (await fetch(relay + 'base.json', { cache: 'no-store' })).json();
      hosts = mvDecodeHosts(list.use || list.d || '');
    } catch (e) {}
    if (!hosts.length) hosts = MV_FALLBACK.slice();
    const bases = hosts.slice(0, 24).map((host) => 'https://' + host);
    return new Promise((resolve) => {
      let left = bases.length, won = false;
      bases.forEach((base) => {
        mvLive(base).then((ok) => {
          if (!won && ok) { won = true; resolve(base); }
          else if (!won && !--left) { won = true; resolve(bases[0]); }
        });
      });
    });
  })();
  return mvBaseP;
}

function renderMovies() {
  $('#view').innerHTML = `
    <div class="page-head">
      <div>
        <div class="eyebrow">watch</div>
        <h1 class="page-title">Movies</h1>
        <p class="page-sub">Films, shows and anime. The frame below is the m0vies app itself, opened from whichever of its hosts answers.</p>
      </div>
      <div class="mv-acts">
        <span class="chip" id="mvChip">resolving…</span>
        <button class="btn sm" data-mv-reload>Reload</button>
        <button class="btn sm ghost" data-mv-newtab>${icon('ext')} New tab</button>
      </div>
    </div>
    <div class="mv-stage">
      <iframe id="mvFrame" class="mv-frame" allow="autoplay; fullscreen; clipboard-read; clipboard-write; encrypted-media; picture-in-picture" referrerpolicy="no-referrer"></iframe>
      <div class="mv-load" id="mvLoad"><span class="mv-ring"></span><span id="mvNote">resolving a host…</span></div>
    </div>`;

  const token = state.token;
  const frame = $('#mvFrame');
  const load = $('#mvLoad');
  const note = $('#mvNote');
  const chip = $('#mvChip');
  let opened = '';
  let watchdog = 0;

  frame.addEventListener('load', () => {
    if (!opened) return;
    clearTimeout(watchdog);
    load.hidden = true;
  });

  const open = async () => {
    load.hidden = false;
    chip.textContent = 'resolving…';
    note.textContent = 'asking the host list…';
    let base = '';
    try { base = await mvAppBase(); } catch (e) { base = ''; }
    if (token !== state.token) return;
    if (!base) {
      chip.textContent = 'no host';
      note.textContent = 'no host answered — Reload asks again';
      return;
    }
    opened = base + '/movies.html';
    chip.textContent = mvHostOf(base);
    note.textContent = 'opening ' + chip.textContent + '…';
    frame.src = opened;
    clearTimeout(watchdog);
    watchdog = setTimeout(() => {
      if (load.hidden) return;
      note.textContent = 'still waiting on ' + chip.textContent + ' — Reload swaps hosts';
    }, 25000);
  };

  $('#view [data-mv-reload]').onclick = () => {
    mvBaseP = null; mvRelayP = null;
    opened = '';
    frame.src = 'about:blank';
    open();
  };
  $('#view [data-mv-newtab]').onclick = async () => {
    const base = await mvAppBase().catch(() => '');
    if (!base) { toast('NO HOST ANSWERED', 'err'); return; }
    if (!window.open(base + '/movies.html', '_blank')) toast('POPUP BLOCKED', 'err');
  };
  open();
}


/* ================= settings ================= */
// Christmas is the only skin baked into the file. Everything else lives in
// github.com/orion222222/Themes4Fluxus and is fetched at boot, so adding or
// editing a theme there shows up here without touching this HTML.
const THEMES = [
  { id: 'default', name: 'Default', colors: ['#000000', '#ffffff'] },
  { id: 'xmas', name: 'Xmas', colors: ['#03060e', '#eef6ff'] }
];

const THEME_REPO = 'orion222222/Themes4Fluxus';
const THEME_REF = 'main';
const THEME_RAW = `https://raw.githubusercontent.com/${THEME_REPO}/${THEME_REF}/`;
const THEME_TREE = `https://api.github.com/repos/${THEME_REPO}/git/trees/${THEME_REF}?recursive=1`;
const THEME_LIST_FALLBACK = `https://data.jsdelivr.com/v1/packages/gh/${THEME_REPO}@${THEME_REF}?structure=flat`;
const THEME_DIR = 'themes/';
const BG_DIR = 'backgrounds/';
const LOGO_DIR = 'favicons-logos/';
const THEME_TTL = 10 * 60 * 1000;

let REMOTE_THEMES = [];
const packState = { at: 0, status: 'idle' };
const BG_IMAGE = /\.(png|jpe?g|webp|gif|avif)$/i;

const themesAll = () => THEMES.concat(REMOTE_THEMES);
const themeExists = (id) => themesAll().some((t) => t.id === id);

function themeSlug(v) {
  return String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32);
}

// A theme file is JSON: { id?, name?, swatch?, tokens?, background?, css? }.
// tokens become CSS custom properties scoped to html[data-theme="<id>"], css is
// appended verbatim with {{id}} replaced, background paints the wallpaper layer.
function themeFromFile(path, doc) {
  if (!doc || typeof doc !== 'object') return null;
  const file = path.split('/').pop().replace(/\.json$/i, '');
  const id = themeSlug(doc.id || file);
  if (!id || id === 'xmas') return null;
  const name = String(doc.name || file).slice(0, 40);
  const tokens = doc.tokens && typeof doc.tokens === 'object' ? doc.tokens : {};
  const swatch = Array.isArray(doc.swatch) ? doc.swatch : [];
  const colors = [swatch[0] || tokens['--paper'] || '#0b0b0f', swatch[1] || tokens['--ink'] || '#ffffff'];
  let css = '';
  const decl = Object.entries(tokens)
    .filter(([k, v]) => /^--[a-zA-Z0-9-]+$/.test(k) && /^[^;{}<>]+$/.test(String(v)))
    .map(([k, v]) => `${k}:${String(v).trim()}`)
    .join(';');
  if (decl) css += `html[data-theme="${id}"]{${decl}}`;
  const bg = String(doc.background || '').replace(/^\/+/, '');
  if (bg && /^[\w./ -]+$/.test(bg)) css += wallRules(id, THEME_RAW + encodeURI(bg));
  if (doc.css) {
    css += String(doc.css)
      .replace(/\{\{id\}\}/g, id)
      .replace(/<\/style/gi, '<\\/style')
      .replace(/@import[^;]+;/gi, '');
  }
  const logoPath = String(doc.logo || doc.mark || '').replace(/^\/+/, '');
  const logo = logoPath && /^[\w./ ()-]+$/.test(logoPath) ? THEME_RAW + encodeURI(logoPath) : '';
  return {
    id, name, css,
    colors: colors.map(String),
    ...(logo ? { logo, image: logo, kind: 'mark', palette: !decl } : {})
  };
}

// A picture theme needs the dim slider's scrim or white type vanishes on a pale
// wallpaper, so the wallpaper rule always brings #wall::after with it.
function wallRules(id, url) {
  return `html[data-theme="${id}"] #wall{opacity:1;background-image:url("${url}");background-size:cover;background-position:center;background-repeat:no-repeat}`
    + `html[data-theme="${id}"] #wall::after{background:rgba(4,5,8,calc((var(--bgdim-raw,55) + 12) / 100));`
    + 'box-shadow:inset 0 0 220px rgba(0,0,0,.5)}';
}

// "DoodleBob Logo & favicon.png" and "doodlebob.png" are the same theme, so keys
// drop the logo/favicon suffix, the case and the punctuation before comparing.
function assetKey(stem) {
  return String(stem)
    .replace(/\s*(?:logo\s*(?:&|and)?\s*favicon|favicon|logo|icon)\s*$/i, '')
    .replace(/[^a-z0-9]+/gi, '')
    .toLowerCase();
}

function assetURL(path) {
  return THEME_RAW + path.split('/').map(encodeURIComponent).join('/');
}

// backgrounds/<name>.png becomes a theme of its own: the picture is the
// wallpaper, everything else on the backdrop layer steps out of the way.
function bgThemeFromFile(path, logoPath) {
  const file = path.split('/').pop();
  if (!BG_IMAGE.test(file)) return null;
  const id = 'bg-' + themeSlug(file.replace(BG_IMAGE, ''));
  if (!id || id === 'bg-') return null;
  const url = assetURL(path);
  const logo = logoPath ? assetURL(logoPath) : '';
  const name = file.replace(BG_IMAGE, '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/\b[a-z]/g, (c) => c.toUpperCase()).slice(0, 40) || 'Background';
  const css = wallRules(id, url)
    + `html[data-theme="${id}"] #bgArt,html[data-theme="${id}"] #bgGrid,`
    + `html[data-theme="${id}"] #bgImage,html[data-theme="${id}"] #bg,`
    + `html[data-theme="${id}"] #wash{opacity:0 !important}`;
  return {
    id, name, colors: ['#0b0b0f', '#ffffff'], image: url, css, kind: 'image',
    palette: true, ...(logo ? { logo } : {})
  };
}

// favicons-logos/<name>.png is a skin too: the picture becomes the mark above
// the wordmark and on the dock badge, and its own colours tint the palette.
function logoThemeFromFile(path) {
  const file = path.split('/').pop();
  if (!BG_IMAGE.test(file)) return null;
  const stem = file.replace(BG_IMAGE, '');
  const id = 'logo-' + themeSlug(stem);
  if (!id || id === 'logo-') return null;
  const url = assetURL(path);
  const name = stem.replace(/\s*logo\s*(?:&|and)?\s*favicon/i, '')
    .replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/\b[a-z]/g, (c) => c.toUpperCase()).slice(0, 40) || 'Mark';
  return { id, name, kind: 'mark', palette: true, logo: url, image: url, colors: ['#0b0b0f', '#ffffff'] };
}

const NEUTRAL_PAL = {
  paper: '#07070a', ink: '#f6f6f8', dim: '#9b9ba4', glow: 'rgba(255,255,255,.3)',
  b1: 'rgba(122,134,166,.42)', b2: 'rgba(150,124,160,.3)', b3: 'rgba(96,124,156,.28)'
};

function hslOf(r, g, b) {
  const R = r / 255, G = g / 255, B = b / 255;
  const mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn;
  const l = (mx + mn) / 2;
  if (!d) return { h: 220, s: 0, l };
  let h = mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4;
  h = Math.round(h * 60); if (h < 0) h += 360;
  return { h, s: d / (1 - Math.abs(2 * l - 1) || 1), l };
}

// A palette that keeps the app's dark-glass shape: paper is a near-black of the
// logo's hue, ink its opposite, blooms pick the same colour up behind the panes.
function paletteFrom(rgb) {
  const { h, s } = hslOf(rgb[0], rgb[1], rgb[2]);
  const sat = Math.max(.3, Math.min(.9, s));
  const pct = (k) => Math.round(sat * k);
  return {
    paper: `hsl(${h} ${pct(36)}% 5%)`,
    ink: `hsl(${h} ${pct(18)}% 97%)`,
    dim: `hsl(${h} ${pct(16)}% 64%)`,
    glow: `hsl(${h} ${pct(78)}% 62% / .34)`,
    b1: `hsl(${h} ${pct(72)}% 56% / .46)`,
    b2: `hsl(${(h + 42) % 360} ${pct(62)}% 58% / .34)`,
    b3: `hsl(${(h + 318) % 360} ${pct(66)}% 58% / .32)`
  };
}

function paletteTokensCSS(id, pal) {
  const p = pal || NEUTRAL_PAL;
  return `html[data-theme="${id}"]{--paper:${p.paper};--ink:${p.ink};--dim:${p.dim};`
    + '--surface:rgba(255,255,255,.05);--surface-2:rgba(255,255,255,.09);'
    + '--hair:rgba(255,255,255,.13);--hair-2:rgba(255,255,255,.26);'
    + `--glow:${p.glow};--bloom-1:${p.b1};--bloom-2:${p.b2};--bloom-3:${p.b3}}`;
}

// Read the picture in a canvas and keep the most vivid mid-tone. Transparent and
// near-black/near-white pixels are ignored so a logo on a white card still
// yields its own colour instead of white.
function sampleColour(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => resolve(null);
    img.onload = () => {
      try {
        const size = 40;
        const canvas = document.createElement('canvas');
        canvas.width = size; canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);
        const px = ctx.getImageData(0, 0, size, size).data;
        const buckets = new Map();
        for (let i = 0; i < px.length; i += 4) {
          if (px[i + 3] < 130) continue;
          const r = px[i], g = px[i + 1], b = px[i + 2];
          const { s, l } = hslOf(r, g, b);
          if (l < 0.12 || l > 0.94 || s < 0.16) continue;
          const w = s * s * (0.4 + l);
          const key = (r >> 5) + '-' + (g >> 5) + '-' + (b >> 5);
          const cell = buckets.get(key) || [0, 0, 0, 0];
          cell[0] += r * w; cell[1] += g * w; cell[2] += b * w; cell[3] += w;
          buckets.set(key, cell);
        }
        let top = null;
        for (const cell of buckets.values()) if (!top || cell[3] > top[3]) top = cell;
        resolve(top && top[3] > 0.4
          ? [Math.round(top[0] / top[3]), Math.round(top[1] / top[3]), Math.round(top[2] / top[3])]
          : null);
      } catch (e) { resolve(null); }
    };
    img.src = url;
  });
}

async function paletteLogoThemes(list) {
  const waiting = list.filter((t) => t.palette && !t.pal);
  if (!waiting.length) return;
  await Promise.all(waiting.map(async (t) => {
    const rgb = (t.logo && await sampleColour(t.logo)) || (t.image && await sampleColour(t.image));
    t.pal = rgb ? paletteFrom(rgb) : NEUTRAL_PAL;
    t.colors = [t.pal.paper, t.pal.ink];
  }));
  applyThemePack(list);
  if (packState.at) store.set('themes.cache', { at: packState.at, themes: list, v: 4 });
}

function applyThemePack(list) {
  REMOTE_THEMES = list;
  let style = document.getElementById('themePack');
  if (!style) {
    style = document.createElement('style');
    style.id = 'themePack';
    document.head.appendChild(style);
  }
  style.textContent = REMOTE_THEMES
    .map((t) => {
      if (!t.palette) return safeCss(t.css || '');
      const tokens = paletteTokensCSS(t.id, t.pal);
      // a mark with no wallpaper needs the tinted backdrop; a picture already has one
      return t.kind === 'mark'
        ? `${safeCss(t.css || '')}${tokens}html[data-theme="${t.id}"] #wall{opacity:.72}`
        : `${safeCss(t.css || '')}${tokens}`;
    })
    .filter(Boolean).join('\n');
}

function useThemeCache() {
  const cached = store.get('themes.cache', null);
  if (!cached || cached.v !== 4) return false;
  packState.at = Number(cached.at) || 0;
  packState.status = 'cached';
  applyThemePack(Array.isArray(cached.themes) ? cached.themes : []);
  return true;
}

async function listRepoFiles() {
  try {
    const res = await fetch(THEME_TREE, { cache: 'no-store', headers: { accept: 'application/vnd.github+json' } });
    if (res.ok) {
      const data = await res.json();
      return (data.tree || []).filter((f) => f.type === 'blob').map((f) => f.path);
    }
  } catch (e) {}
  const res = await fetch(THEME_LIST_FALLBACK, { cache: 'no-store' });
  if (!res.ok) throw new Error('index ' + res.status);
  const data = await res.json();
  return (data.files || []).map((f) => String(f.name || '').replace(/^\//, ''));
}

async function refreshThemePack(force) {
  if (!force && Date.now() - packState.at < THEME_TTL) return;
  packState.status = 'syncing';
  paintPackUI();
  try {
    const files = await listRepoFiles();
    const themeFiles = files.filter((p) => p.startsWith(THEME_DIR) && /\.json$/i.test(p)).slice(0, 40);
    const imageFiles = files.filter((p) => p.startsWith(BG_DIR) && BG_IMAGE.test(p)).slice(0, 60);
    const markFiles = files.filter((p) => p.startsWith(LOGO_DIR) && BG_IMAGE.test(p)).slice(0, 40);
    const marksByKey = new Map();
    markFiles.forEach((path) => {
      const key = assetKey(path.split('/').pop().replace(BG_IMAGE, ''));
      if (key && !marksByKey.has(key)) marksByKey.set(key, path);
    });
    const pairedKeys = new Set();
    const themes = (await Promise.all(themeFiles.map(async (path) => {
      try {
        const res = await fetch(THEME_RAW + path, { cache: 'no-store' });
        if (!res.ok) return null;
        return themeFromFile(path, await res.json());
      } catch (e) { return null; }
    }))).filter(Boolean);
    const taken = new Set(THEMES.concat(themes).map((t) => t.name.toLowerCase()));
    imageFiles.map((path) => {
      const key = assetKey(path.split('/').pop().replace(BG_IMAGE, ''));
      const logoPath = key ? marksByKey.get(key) : null;
      if (logoPath) pairedKeys.add(key);
      return bgThemeFromFile(path, logoPath);
    }).filter(Boolean).forEach((t) => {
      if (taken.has(t.name.toLowerCase())) t.name = t.name + ' (image)';
      taken.add(t.name.toLowerCase());
      themes.push(t);
    });
    markFiles.filter((path) => !pairedKeys.has(assetKey(path.split('/').pop().replace(BG_IMAGE, ''))))
      .map(logoThemeFromFile).filter(Boolean).forEach((t) => {
        if (taken.has(t.name.toLowerCase())) t.name = t.name + ' mark';
        taken.add(t.name.toLowerCase());
        themes.push(t);
      });
    applyThemePack(themes);
    packState.at = Date.now();
    packState.status = themes.length ? 'ok' : 'empty';
    store.set('themes.cache', { at: packState.at, themes, v: 4 });
    if (!themeExists(SETTINGS.theme)) {
      SETTINGS.theme = 'default';
      SETTINGS.themePicked = true;
      saveSettings();
    }
    paletteLogoThemes(themes);
    applySettings();
    paintPackUI();
  } catch (e) {
    packState.status = packState.at ? 'offline' : 'failed';
    paintPackUI();
  }
}

function themeTilesHTML() {
  return themesAll().map((t) => {
    const markOnly = t.kind === 'mark';
    const hero = markOnly ? t.logo : t.image;
    const badge = !markOnly && t.logo
      ? `<span class="swatch-mark"><img src="${esc(t.logo)}" alt="" loading="lazy" onerror="this.remove()"></span>`
      : '';
    return `
    <button class="theme-opt" data-theme-opt="${esc(t.id)}" aria-pressed="${SETTINGS.theme === t.id}" title="${esc(t.name)}">
      <span class="swatch${hero ? ' has-img' : ''}${markOnly ? ' has-logo' : ''}">${hero
        ? `<img src="${esc(hero)}" alt="" loading="lazy" onerror="this.remove()">`
        : `<span style="background:${esc(t.colors[0])}"></span><span style="background:${esc(t.colors[1])}"></span>`}${badge}</span>
      ${esc(t.name)}
    </button>`;
  }).join('');
}

function packStatusLine() {
  const imgs = REMOTE_THEMES.filter((t) => t.kind === 'image');
  const paired = imgs.filter((t) => t.logo).length;
  const marks = REMOTE_THEMES.filter((t) => t.kind === 'mark').length;
  const files = REMOTE_THEMES.length - imgs.length - marks;
  const parts = [];
  if (files) parts.push(`${files} theme${files === 1 ? '' : 's'}`);
  if (imgs.length) {
    parts.push(`${imgs.length} picture${imgs.length === 1 ? '' : 's'}`
      + (paired ? ` (${paired} with a mark)` : ''));
  }
  if (marks) parts.push(`${marks} mark${marks === 1 ? '' : 's'}`);
  const count = parts.join(' + ');
  const text = {
    ok: count ? `${count} from github` : 'nothing in themes/, backgrounds/ or favicons-logos/ yet',
    empty: 'nothing in themes/, backgrounds/ or favicons-logos/ yet',
    syncing: 'checking github…',
    cached: count ? `saved copy · ${count}` : 'saved copy · empty',
    offline: count ? `github unreachable · ${count} saved` : 'github unreachable',
    failed: 'github unreachable · built-in only',
    idle: 'not checked yet'
  }[packState.status] || '';
  return esc(text);
}

function themeStatusHTML() {
  return `<span class="pack-note" id="packNote">${packStatusLine()}</span>
    <a class="btn sm ghost" href="https://github.com/${THEME_REPO}" target="_blank" rel="noopener noreferrer">${icon('ext')} Repo</a>
    <button class="btn sm ghost" data-pack-refresh>${icon('reload')} Check now</button>`;
}


// Repaint only the two places that show the pack, so a background refresh never
// yanks the settings page out from under the pointer.
function paintPackUI() {
  const grid = document.getElementById('themeGrid');
  if (grid) grid.innerHTML = themeTilesHTML();
  const note = document.getElementById('packNote');
  if (note) note.textContent = packStatusLine();
}

/* Google Forms only embeds when the URL carries embedded=true, so a plain
   share link pasted in Settings is rewritten instead of rejected. */
function formEmbedUrl(raw) {
  const url = String(raw || '').trim();
  if (!/^https?:\/\/docs\.google\.com\/forms\//.test(url)) return url;
  if (/[?&]embedded=true/.test(url)) return url;
  const [base, query = ''] = url.split('?');
  const keep = query.split('&').filter((p) => p && !/^(usp|fbzx|hl|pli)=/.test(p));
  keep.push('embedded=true');
  return base + '?' + keep.join('&');
}

function formShareUrl(url) {
  const u = String(url || '');
  if (!/[?&]embedded=true/.test(u)) return u;
  const [base, query = ''] = u.split('?');
  const keep = query.split('&').filter((p) => p && p !== 'embedded=true');
  return keep.length ? base + '?' + keep.join('&') : base;
}

function formPanel(kind, title, hint) {
  const url = safeUrl(SETTINGS.forms[kind] || '');
  return `
    <div class="panel">
      <h3>${esc(title)}</h3>
      <p class="hint">${esc(hint)}</p>
      ${url
        ? `<iframe class="form-embed" src="${esc(url)}" title="${esc(title)}" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-forms allow-popups">Loading form…</iframe>
           <div class="row">
             <div class="r-label">Linked form<small>${esc(url)}</small></div>
             <div class="form-acts">
               <a class="btn sm" href="${esc(formShareUrl(url))}" target="_blank" rel="noopener noreferrer">Open in a new tab</a>
               <button class="btn sm ghost" data-unlink-form="${kind}">Unlink</button>
             </div>
           </div>
           <p class="settings-note">Forms that ask for a Google sign-in cannot render inside a frame — the button above opens the same form in a tab where it always works.</p>`
        : `<div class="empty">NO FORM LINKED YET<br><br>Paste the Google Form link below and it sticks.</div>
           <div class="search-wrap" style="margin-top:14px;max-width:none">
             ${icon('doc')}
             <input id="formInput-${kind}" type="url" placeholder="https://docs.google.com/forms/d/e/…/viewform">
             <button class="btn sm" data-link-form="${kind}">Link</button>
           </div>`}
    </div>`;
}

const SET_SECTIONS = [
  ['general', 'General', 'Start page, browser, sessions'],
  ['appearance', 'Appearance', 'Theme, type, layout, wallpaper'],
  ['performance', 'Performance', 'What runs, what stops, what it costs'],
  ['privacy', 'Privacy', 'Panic, cloak, frames, local data'],
  ['community', 'Community', 'Suggest a game, report a break']
];

/* ---------------- performance ---------------- */

// A profile only ever sets the switches listed here, so the toggles below always
// tell the truth about what is actually running.
// Canonical booleans here, so comparing a profile against the live switches is
// a plain === on both sides. applyProfile translates them back to 'on'/'off'.
const PERF_SETS = {
  full: { fx: true, artTiles: 'full', bg3d: true, glow: true, solid: false },
  balanced: { fx: true, artTiles: 'light', bg3d: false, glow: true, solid: true },
  saver: { fx: false, artTiles: 'off', bg3d: false, glow: false, solid: true, reduce: true }
};
const PERF_PROFILES = [
  { id: 'full', name: 'Full', note: 'Thirty covers, the drifting wall, glow and frosted glass.' },
  { id: 'balanced', name: 'Balanced', note: 'Twelve covers, no drifting wall, flat panels.' },
  { id: 'saver', name: 'Battery saver', note: 'No covers, no pixel field, no glow. Stops the page animations too.' }
];
const PERF_FLAGS = {
  fx: () => SETTINGS.fx !== 'off',
  artTiles: () => SETTINGS.artTiles || 'full',
  bg3d: () => SETTINGS.bg3d !== 'off',
  glow: () => SETTINGS.glow !== 'off',
  solid: () => !!SETTINGS.solid,
  reduce: () => SETTINGS.reduce === 'on'
};

function currentProfile() {
  const ids = Object.keys(PERF_SETS);
  for (let i = 0; i < ids.length; i++) {
    const set = PERF_SETS[ids[i]];
    if (Object.keys(set).every((k) => PERF_FLAGS[k]() === set[k])) return ids[i];
  }
  return 'custom';
}

function applyProfile(id) {
  const set = PERF_SETS[id];
  if (!set) return;
  Object.keys(set).forEach((k) => {
    const v = set[k];
    if (k === 'artTiles') SETTINGS.artTiles = v;
    else if (k === 'solid') SETTINGS.solid = !!v;
    else SETTINGS[k] = v ? 'on' : 'off';
  });
  saveSettings();
  applySettings();
  toast('POWER: ' + id.toUpperCase());
}

const ART_TILE_COUNTS = { full: 30, light: 12, off: 0 };
const artTileCount = () => {
  const n = ART_TILE_COUNTS[SETTINGS.artTiles];
  return typeof n === 'number' ? n : ART_TILE_COUNTS.full;
};

// Measured in boot() and render(), so the readout is this session rather than a guess.
let bootMs = 0;
let lastRenderMs = 0;

function diagStats() {
  let heap = 'n/a';
  try {
    const mem = performance.memory;
    if (mem && mem.usedJSHeapSize) heap = (mem.usedJSHeapSize / 1048576).toFixed(1) + ' MB';
  } catch (e) {}
  return {
    nodes: document.getElementsByTagName('*').length,
    heap,
    ready: bootMs ? bootMs + ' ms' : '—',
    last: lastRenderMs ? Math.round(lastRenderMs) + ' ms' : '—',
    covers: document.querySelectorAll('#bgArt .tile').length,
    frames: document.querySelectorAll('iframe').length
  };
}

function diagCellsHTML() {
  const s = diagStats();
  return [
    ['DOM nodes', s.nodes], ['JS heap', s.heap], ['boot', s.ready],
    ['last render', s.last], ['covers', s.covers], ['frames', s.frames]
  ].map(([k, v]) => `<div class="stat-cell"><b>${esc(String(v))}</b><span>${esc(k)}</span></div>`).join('');
}

function deviceNote() {
  const bits = [];
  if (navigator.hardwareConcurrency) bits.push(navigator.hardwareConcurrency + ' cores');
  if (navigator.deviceMemory) bits.push(navigator.deviceMemory + ' GB RAM');
  let save = false;
  try { save = !!(navigator.connection && navigator.connection.saveData); } catch (e) {}
  bits.push(save ? 'data saver on' : 'data saver off');
  return 'This device reports ' + bits.join(', ') + '. Detection suggests a profile; nothing is measured or sent anywhere.';
}

/* ---------------- panels ---------------- */

// Appearance is only what you look at. Everything that exists to save work lives
// under Performance, so no switch appears in two places.
function appearancePanelHTML() {
  return `
    <div class="panel">
      <h3>Theme</h3>
      <p class="hint">Default and Christmas live in the file. Every other tile comes from the Themes4Fluxus repo — a <b>.json</b> in <b>themes/</b> is a skin, an image in <b>backgrounds/</b> is a wallpaper on its own.</p>
      <div class="theme-grid" id="themeGrid">${themeTilesHTML()}</div>
      <div class="pack-row">${themeStatusHTML()}</div>
    </div>
    <div class="panel">
      <h3>Type &amp; colour</h3>
      <p class="hint">The display face, and the tint used by pills, switches and the title glow.</p>
      <div class="row">
        <div class="r-label">Type pairing<small>Display face on top, Inter underneath.</small></div>
        <div class="tabs" style="margin:0">
          ${TYPEPAIRS.map((t) => `<button class="tab" data-type-opt="${t.id}" aria-selected="${(SETTINGS.typepair || 'arcade') === t.id}" title="${esc(t.note)}">${esc(t.name)}</button>`).join('')}
        </div>
      </div>
      <div class="row">
        <div class="r-label">Accent<small>Mono keeps it pure black and white.</small></div>
        <div class="opt-grid">
          ${ACCENTS.map((a) => `
            <button class="opt" data-accent="${a.id}" aria-pressed="${SETTINGS.accent === a.id}">
              <span class="dot" style="background:${a.color || 'var(--ink)'}"></span>${esc(a.name)}
            </button>`).join('')}
          <button class="opt" data-accent="custom" aria-pressed="${SETTINGS.accent === 'custom'}">
            <span class="dot" style="background:${esc(SETTINGS.accentCustom)}"></span>Custom
          </button>
        </div>
      </div>
      <div class="row">
        <div class="r-label">Custom tint<small>Used when Custom is the accent.</small></div>
        <input class="color-input" type="color" id="accentPick" value="${esc(SETTINGS.accentCustom)}" aria-label="Custom accent color">
      </div>
    </div>
    <div class="panel">
      <h3>Layout</h3>
      <div class="row">
        <div class="r-label">Corners<small>Square pixel blocks or soft pills.</small></div>
        <div class="tabs" style="margin:0">
          ${[['sharp', 'Sharp'], ['soft', 'Soft'], ['round', 'Round']].map(([id, name]) => `<button class="tab" data-radius-opt="${id}" aria-selected="${SETTINGS.radius === id}">${name}</button>`).join('')}
        </div>
      </div>
      <div class="row">
        <div class="r-label">Density<small>Compact pulls the page closer together.</small></div>
        <div class="tabs" style="margin:0">
          ${[['comfy', 'Comfortable'], ['compact', 'Compact']].map(([id, name]) => `<button class="tab" data-density-opt="${id}" aria-selected="${SETTINGS.density === id}">${name}</button>`).join('')}
        </div>
      </div>
      <div class="row">
        <div class="r-label">Taskbar<small>Left is a transparent rail, bottom is the floating dock.</small></div>
        <div class="tabs" style="margin:0">
          ${[['left', 'Left rail'], ['bottom', 'Bottom']].map(([id, name]) => `<button class="tab" data-nav-opt="${id}" aria-selected="${(SETTINGS.navpos || 'left') === id}">${name}</button>`).join('')}
        </div>
      </div>
      <div class="row">
        <div class="r-label">Taskbar labels<small>Icons only when this is off.</small></div>
        <button class="switch" role="switch" data-toggle="docklabels" aria-checked="${SETTINGS.docklabels === 'on'}" aria-label="Taskbar labels"><i></i></button>
      </div>
    </div>
    <div class="panel">
      <h3>Wallpaper</h3>
      <div class="opt-grid" style="margin-bottom:12px">
        ${BG_MODES.map((m) => `<button class="opt" data-bgmode="${m.id}" aria-pressed="${SETTINGS.bg === m.id}">${esc(m.name)}</button>`).join('')}
      </div>
      <div class="bg-preview" id="bgPreview" style="${SETTINGS.bgImage ? `background-image:url('${esc(SETTINGS.bgImage)}')` : ''}">${SETTINGS.bgImage ? '' : 'no custom image'}</div>
      <div class="field-row">
        <div class="search-wrap">
          ${icon('globe')}
          <input id="bgUrl" type="url" placeholder="https://example.com/background.jpg" value="${esc(String(SETTINGS.bgImage || '').startsWith('data:') ? '' : SETTINGS.bgImage || '')}">
          <button class="btn sm" data-bgurl>Use image</button>
        </div>
        <label class="btn sm ghost file-btn">Upload file<input type="file" id="bgFile" accept="image/*"></label>
        <button class="btn sm ghost" data-bgclear>${icon('trash')} Clear</button>
      </div>
      <div class="row" style="margin-top:14px">
        <div class="r-label">Backdrop dim<small>How far the wallpaper or art wall fades behind the UI.</small></div>
        <div class="tabs" style="margin:0">
          ${[35, 55, 75, 90].map((d) => `<button class="tab" data-bgdim="${d}" aria-selected="${Number(SETTINGS.bgDim) === d}">${d}%</button>`).join('')}
        </div>
      </div>
    </div>
    <div class="panel">
      <h3>Effects</h3>
      <div class="row">
        <div class="r-label">CRT scanlines<small>A faint scanline pass over the whole arcade.</small></div>
        <button class="switch" role="switch" data-toggle="scanlines" aria-checked="${SETTINGS.scanlines === 'on'}" aria-label="Scanlines"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">Pixel cursor<small>Swaps the pointer for a chunky pixel arrow.</small></div>
        <button class="switch" role="switch" data-toggle="cursor" aria-checked="${SETTINGS.cursor === 'pixel'}" aria-label="Pixel cursor"><i></i></button>
      </div>
    </div>
    <div class="panel">
      <h3>Reading &amp; motion</h3>
      <p class="hint">These two follow your system settings as well, so they can be forced here but never ignored.</p>
      <div class="row">
        <div class="r-label">Boost contrast<small>${esc(contrastNote())}</small></div>
        <button class="switch" role="switch" data-toggle="contrast" aria-checked="${contrastBoost()}" aria-label="Boost contrast"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">House lettering<small>Reshapes letters in the house style. Charming in a wordmark, rough in a paragraph, and it breaks search and copy-paste.</small></div>
        <button class="switch" role="switch" data-toggle="lettering" aria-checked="${SETTINGS.lettering !== 'off'}" aria-label="House lettering"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">Reduce motion<small>Stops the page fades, the card tilt, the drifting title and the pulsing dot.</small></div>
        <button class="switch" role="switch" data-toggle="reduce" aria-checked="${reduceMotionOn()}" aria-label="Reduce motion"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">Drifting title<small>The home wordmark slides side to side and up and down at once.</small></div>
        <button class="switch" role="switch" data-toggle="motion" aria-checked="${SETTINGS.motion === 'on'}" aria-label="Title motion"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">Title speed<small>How fast that drift runs.</small></div>
        <div class="tabs" style="margin:0">
          ${[['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast']].map(([id, name]) => `<button class="tab" data-speed="${id}" aria-selected="${SETTINGS.titlespeed === id}">${name}</button>`).join('')}
        </div>
      </div>
    </div>`;
}

function generalPanelHTML() {
  return `
    <div class="panel">
      <h3>Start</h3>
      <p class="hint">Where Fluxus lands when there is nothing to restore.</p>
      <div class="row">
        <div class="r-label">Landing page<small>Also the fallback when "Remember last session" is off.</small></div>
        <div class="tabs" style="margin:0">
          ${[['home', 'Home'], ['games', 'Games'], ['youtube', 'YouTube'], ['music', 'Music'], ['fmhy', 'FMHY']].map(([id, name]) => `<button class="tab" data-landing="${id}" aria-selected="${SETTINGS.landing === id}">${name}</button>`).join('')}
        </div>
      </div>
      <div class="row">
        <div class="r-label">Remember last session<small>Reopens the page you were on when you come back.</small></div>
        <button class="switch" role="switch" data-toggle="remember" aria-checked="${SETTINGS.remember}" aria-label="Remember session"><i></i></button>
      </div>
    </div>
    <div class="panel">
      <h3>Playing</h3>
      <div class="row">
        <div class="r-label">Keep the screen awake<small>Holds a screen wake lock while a game is open, so the display does not sleep mid-run.</small></div>
        <button class="switch" role="switch" data-toggle="awake" aria-checked="${SETTINGS.awake}" aria-label="Keep screen awake"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">Open games in a new tab<small>Game cards launch into their own tab instead of the in-page player.</small></div>
        <button class="switch" role="switch" data-toggle="newTabGames" aria-checked="${SETTINGS.newTabGames}" aria-label="Open games in a new tab"><i></i></button>
      </div>
    </div>
    <div class="panel">
      <h3>Browser</h3>
      <div class="row">
        <div class="r-label">Default browser<small>Used every time you launch the hidden browser.</small></div>
        <div class="tabs" style="margin:0">
          ${allBrowsers().map((b) => `<button class="tab" data-default-browser="${esc(b.id)}" aria-selected="${SETTINGS.browser === b.id}">${esc(b.name)}</button>`).join('')}
        </div>
      </div>
    </div>`;
}
function performancePanelHTML() {
  const profile = currentProfile();
  const named = PERF_PROFILES.find((p) => p.id === profile);
  return `
    <div class="panel">
      <h3>Power</h3>
      <p class="hint">One click for the expensive parts. A profile only flips the switches below, so nothing here can drift out of step with what is actually running.</p>
      <div class="perf-profiles">
        ${PERF_PROFILES.map((p) => `<button class="perf-card" data-power="${p.id}" aria-pressed="${profile === p.id}"><b>${esc(p.name)}</b><small>${esc(p.note)}</small></button>`).join('')}
      </div>
      <p class="perf-current">${named ? 'Running the ' + esc(named.name) + ' profile. Change any switch below and it becomes Custom.' : 'Custom — some switches below are set by hand.'}</p>
      <div class="row">
        <div class="r-label">Match this device<small>${esc(deviceNote())}</small></div>
        <button class="btn sm" data-sact="auto-perf">${icon('reload')} Detect</button>
      </div>
    </div>
    <div class="panel">
      <h3>What costs what</h3>
      <p class="hint">In order: cover images, then frosted glass, then anything that moves.</p>
      <div class="row">
        <div class="r-label">Cover wall<small>Thumbnails on the wall behind the pages. Twelve is a quarter of the requests.</small></div>
        <div class="tabs" style="margin:0">
          ${[['full', 'Full · 30'], ['light', 'Light · 12'], ['off', 'Off']].map(([id, name]) => `<button class="tab" data-art-tiles="${id}" aria-selected="${(SETTINGS.artTiles || 'full') === id}">${name}</button>`).join('')}
        </div>
      </div>
      <div class="row">
        <div class="r-label">Living art wall<small>The covers lean with the cursor and drift in 3D — the largest per-frame cost on the page.</small></div>
        <button class="switch" role="switch" data-toggle="bg3d" aria-checked="${SETTINGS.bg3d !== 'off'}" aria-label="Living art wall"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">Frosted glass<small>Blur behind the dock, the rail and panels. Off paints flat surfaces instead.</small></div>
        <button class="switch" role="switch" data-toggle="solid" aria-checked="${SETTINGS.solid}" aria-label="Frosted glass"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">Title glow<small>A blurred halo behind the wordmark and page titles.</small></div>
        <button class="switch" role="switch" data-toggle="glow" aria-checked="${SETTINGS.glow === 'on'}" aria-label="Title glow"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">Pixel field<small>The drifting canvas behind everything. Off clears it and stops the loop.</small></div>
        <button class="switch" role="switch" data-toggle="fx" aria-checked="${SETTINGS.fx !== 'off'}" aria-label="Pixel field"><i></i></button>
      </div>
    </div>
    <div class="panel">
      <h3>Speed</h3>
      <div class="row">
        <div class="r-label">Cache stash lists<small>Keeps game lists for six hours so stashes open instantly instead of refetching.</small></div>
        <button class="switch" role="switch" data-toggle="cache" aria-checked="${SETTINGS.cache}" aria-label="Cache stashes"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">Check for themes on start<small>One API call and up to forty downloads each time the page opens. Off means the pack is read only when you press Check now.</small></div>
        <button class="switch" role="switch" data-toggle="packOnStart" aria-checked="${SETTINGS.packOnStart !== 'off'}" aria-label="Check for themes on start"><i></i></button>
      </div>
    </div>
    <div class="panel">
      <h3>This session</h3>
      <p class="hint">Read from the page itself. Nothing leaves the device.</p>
      <div class="perf-stats" id="diagGrid">${diagCellsHTML()}</div>
      <div class="row">
        <div class="r-label">Measure again<small>Heap is Chromium only. The rest reads in any browser.</small></div>
        <button class="btn sm" data-sact="diag">${icon('reload')} Measure</button>
      </div>
    </div>`;
}

function privacyPanelHTML() {
  let bytes = 0;
  store.keys().forEach((k) => { bytes += k.length + String(localStorage.getItem(k) || '').length; });
  const saves = store.keys().filter((k) => k.startsWith('st4.save.')).length;
  return `
    <div class="panel">
      <h3>Panic button</h3>
      <p class="hint">Slams a decoy page over the arcade and rewrites the tab title. The same combo brings you back.</p>
      <div class="row">
        <div class="r-label">Enable panic<small>Works from any page, modals included.</small></div>
        <button class="switch" role="switch" data-toggle="panic" aria-checked="${SETTINGS.panic}" aria-label="Panic button"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">Panic key<small>The combo that fires it.</small></div>
        <div class="tabs" style="margin:0">
          ${PANIC_KEYS.map((k) => `<button class="tab" data-panic-key="${k.id}" aria-selected="${SETTINGS.panicKey === k.id}">${esc(k.name)}</button>`).join('')}
        </div>
      </div>
      <div class="row">
        <div class="r-label">Decoy page<small>What the screen turns into.</small></div>
        <div class="tabs" style="margin:0">
          ${PANIC_DECOYS.map((d) => `<button class="tab" data-panic-decoy="${d.id}" aria-selected="${SETTINGS.panicDecoy === d.id}">${esc(d.name)}</button>`).join('')}
        </div>
      </div>
      <div class="row">
        <div class="r-label">Test it<small>Drops the decoy now. Same key brings you back.</small></div>
        <button class="btn sm" data-sact="panic-now">${icon('shield')} Panic now</button>
      </div>
    </div>
    <div class="panel">
      <h3>Cloak tab</h3>
      <p class="hint">Wears another site's favicon and the tab title that goes with it. Tooltips stay hidden and the status bar never names a link.</p>
      <div class="row">
        <div class="r-label">Enable cloak<small>Applies instantly and sticks between visits.</small></div>
        <button class="switch" role="switch" data-toggle="cloak" aria-checked="${SETTINGS.cloak}" aria-label="Cloak tab"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">Hide hover details<small>Drops tooltips and blanks the link preview. Always on while the cloak is on.</small></div>
        <button class="switch" role="switch" data-toggle="hoverCloak" aria-checked="${SETTINGS.cloak || SETTINGS.hoverCloak}" ${SETTINGS.cloak ? 'disabled' : ''} aria-label="Hide hover details"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">Disguise<small>Pick the tab you want to look like.</small></div>
        <div class="tabs" style="margin:0">
          ${CLOAKS.map((c) => `<button class="tab" data-cloak-preset="${c.id}" aria-selected="${SETTINGS.cloakPreset === c.id}">${CLOAK_ICONS[c.id] ? `<img class="tab-ico" src="${CLOAK_ICONS[c.id]}" alt="" width="14" height="14">` : ''}${esc(c.name)}</button>`).join('')}
        </div>
      </div>
      ${SETTINGS.cloakPreset === 'custom' ? `
      <div class="field-row">
        <div class="search-wrap">
          ${icon('doc')}
          <input id="cloakInput" type="text" maxlength="60" placeholder="Custom tab title" value="${esc(SETTINGS.cloakCustom)}">
          <button class="btn sm" data-cloak-custom>Set</button>
        </div>
      </div>` : ''}
    </div>
    <div class="panel">
      <h3>Game pages</h3>
      <p class="hint">A game page can wear a school name in the tab strip while still showing the real one inside the page.</p>
      <div class="row">
        <div class="r-label">School titles on game pages<small>The tab reads a random document — "Lab Report Draft - Google Docs" — while the player header shows the game. Each game keeps the same name between visits.</small></div>
        <button class="switch" role="switch" data-toggle="gameCloak" aria-checked="${SETTINGS.gameCloak}" aria-label="School titles on game pages"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">Hide game names in the address bar<small>Game links become short opaque codes and the map stays in this browser. On automatically while the tab cloak is on.</small></div>
        <button class="switch" role="switch" data-toggle="hideRoute" aria-checked="${SETTINGS.hideRoute}" aria-label="Hide game names in the address bar"><i></i></button>
      </div>
    </div>
    <div class="panel">
      <h3>Frames &amp; history</h3>
      <div class="row">
        <div class="r-label">Quiet history<small>Each jump replaces the last, so the back button keeps no trail of what was opened.</small></div>
        <button class="switch" role="switch" data-toggle="quiet" aria-checked="${SETTINGS.quiet}" aria-label="Quiet history"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">Strict frame isolation<small>Frames are always sandboxed with no referrer and no opener. Strict also denies them this page's storage, which a few games need to keep their saves.</small></div>
        <button class="switch" role="switch" data-toggle="frameStrict" aria-checked="${!!SETTINGS.frameStrict}" aria-label="Strict frame isolation"><i></i></button>
      </div>
      <div class="row">
        <div class="r-label">Clear on exit<small>Wipes saves, cache and settings the next time Fluxus opens after this tab closes. A refresh is not a close.</small></div>
        <button class="switch" role="switch" data-toggle="clearExit" aria-checked="${SETTINGS.clearExit}" aria-label="Clear on exit"><i></i></button>
      </div>
    </div>
    <div class="panel">
      <h3>On this device</h3>
      <p class="hint">${fmt(Math.round(bytes / 1024))} KB stored &middot; ${saves} game save${saves === 1 ? '' : 's'}. Everything stays local: no analytics, no accounts, no remote logging.</p>
      <div class="row">
        <div class="r-label">Game saves<small>Progress written by the game pages themselves.</small></div>
        <button class="btn sm" data-sact="clear-saves">Clear saves</button>
      </div>
      <div class="row">
        <div class="r-label">Stash cache<small>Game lists kept for six hours. Clearing only costs one refetch.</small></div>
        <button class="btn sm" data-sact="clear-cache">Clear cache</button>
      </div>
      <div class="row">
        <div class="r-label">Reset settings<small>Back to factory. Saves, playlists and the cache are left alone.</small></div>
        <button class="btn sm" data-sact="reset-settings">${icon('reload')} Reset</button>
      </div>
      <div class="row">
        <div class="r-label">Wipe everything<small>Settings, saves, playlists and cache. The one that cannot be undone.</small></div>
        <button class="btn sm" data-sact="wipe">${icon('trash')} Wipe</button>
      </div>
    </div>
    <div class="panel">
      <h3>Backup</h3>
      <p class="hint">One file with everything this device remembers: settings, game saves, playlists, saved tracks and your theme choice.</p>
      <div class="row">
        <div class="r-label">Save a copy<small>Writes a .json to your downloads.</small></div>
        <button class="btn sm" data-sact="export-profile">${icon('doc')} Download</button>
      </div>
      <div class="row">
        <div class="r-label">Restore a copy<small>Replaces what is here now, after asking. The page reloads when it is done.</small></div>
        <button class="btn sm" data-sact="import-profile">${icon('reload')} Choose file</button>
      </div>
    </div>
    <details class="disclosure">
      <summary>What this cannot hide</summary>
      <p>A page can only control itself. DNS lookups, TLS names, device management agents and screen recording sit below the browser, and no script can mask them. What Fluxus does control: no referrer is sent to the CDNs, no third-party logos or analytics are fetched, frames are sandboxed with no route back into this tab, and quiet history keeps the back button clean. Game lists, theme packs and form links are treated as untrusted input — URLs are held to http and https, theme CSS loses its import rules, and a sweep after every render strips script-bearing attributes. A theme pack still runs its own CSS, so only load packs from a repository you trust.</p>
    </details>`;
}

// Section dispatch. Each panel builds its own markup, so a new tab is one
// function plus a row in SET_SECTIONS.
function settingsPanelHTML(tab) {
  if (tab === 'general') return generalPanelHTML();
  if (tab === 'performance') return performancePanelHTML();
  if (tab === 'privacy') return privacyPanelHTML();
  if (tab === 'community') return formPanel('suggestions', 'Suggestions', 'Games, stashes, features — drop it in the form and it goes on the board.')
    + formPanel('help', 'Need help?', 'Broken game, dead mirror or a save that will not load? File it in the bug form and it gets looked at.');
  return appearancePanelHTML();
}

// Sections people linked to before the split. They still land somewhere sensible.
const SECTION_ALIASES = { suggestions: 'community', help: 'community', sounds: 'appearance', color: 'appearance', motion: 'appearance', data: 'performance' };
const normaliseSection = (id) => {
  const key = SECTION_ALIASES[id] || id;
  return SET_SECTIONS.some(([s]) => s === key) ? key : 'general';
};

function settingsHTML(tab, mode) {
  const body = settingsPanelHTML(tab);
  if (mode === 'modal') {
    return `<div class="settings-scope">
      <div class="tabs" role="tablist">
        ${SET_SECTIONS.map(([id, name]) => `<button class="tab" role="tab" data-stab="${id}" aria-selected="${tab === id}">${esc(name)}</button>`).join('')}
      </div>
      ${body}
    </div>`;
  }
  return `
    <div class="set-shell settings-scope">
      <nav class="set-rail" aria-label="Settings sections">
        <div class="set-rail-head">
          <span class="eyebrow">sections</span>
          <label class="set-find">
            ${icon('search')}
            <input id="setFind" type="search" placeholder="Find a setting" autocomplete="off" spellcheck="false" aria-label="Find a setting" value="${esc(state.settingsFind || '')}">
          </label>
        </div>
        ${SET_SECTIONS.map(([id, name, desc]) => `<button class="set-tab" data-stab="${id}" aria-current="${tab === id}"><b>${esc(name)}</b><small>${esc(desc)}</small></button>`).join('')}
        <div class="set-rail-foot"><span>saves on flip</span><span>v${esc(CONFIG.version)}</span></div>
      </nav>
      <div class="set-pane">${body}<p class="set-nohits" id="setNoHits" hidden></p></div>
    </div>`;
}

// Filters the pane in place: a row survives on its own text, a panel survives
// whole when its heading or hint matches. Nothing is re-rendered, so focus and
// scroll stay put while typing.
// The house lettering rewrites a to ₳ in the DOM, so both sides of the
// comparison are folded back before matching.
const unletter = (text) => String(text || '').toLowerCase().replace(/₳/g, 'a');

function filterSettings(container, raw) {
  const pane = container.querySelector('.set-pane');
  if (!pane) return;
  const q = unletter(String(raw || '').trim());
  const note = container.querySelector('#setNoHits');
  const panels = Array.prototype.slice.call(pane.querySelectorAll('.panel'));
  let hits = 0;
  panels.forEach((panel) => {
    const head = unletter(((panel.querySelector('h3') || {}).textContent || '') + ' ' + ((panel.querySelector('p.hint') || {}).textContent || ''));
    const whole = q && head.indexOf(q) >= 0;
    let shown = 0;
    Array.prototype.slice.call(panel.children).forEach((child) => {
      if (child.tagName === 'H3' || (child.tagName === 'P' && child.classList.contains('hint'))) return;
      const hit = !q || whole || unletter(child.textContent).indexOf(q) >= 0;
      if (child.classList.contains('row') || child.classList.contains('field-row') || child.classList.contains('opt-grid') || child.classList.contains('theme-grid') || child.classList.contains('perf-profiles') || child.classList.contains('bg-preview')) {
        child.hidden = !!q && !hit;
        if (!child.hidden && q) shown++;
      }
    });
    const visible = !q || whole || shown > 0;
    panel.hidden = !visible;
    if (visible) hits++;
  });
  if (note) {
    if (!q || hits) {
      note.hidden = true;
    } else {
      const elsewhere = SET_SECTIONS.filter(([id]) => id !== state.settingsTab)
        .filter(([id, name, desc]) => unletter(name + ' ' + desc + ' ' + settingsPanelHTML(id)).indexOf(q) >= 0)
        .map(([, name]) => name);
      note.hidden = false;
      note.textContent = elsewhere.length
        ? 'Nothing here. That setting lives under ' + elsewhere.join(', ') + '.'
        : 'No setting matches "' + String(raw).trim() + '".';
    }
  }
}

function wireSettings(container, rerender) {
  container.onclick = (e) => {
    const theme = e.target.closest('[data-theme-opt]');
    if (theme) { SETTINGS.theme = theme.dataset.themeOpt; SETTINGS.themePicked = true; saveSettings(); applySettings(); rerender(); return; }
    const tab = e.target.closest('[data-stab]');
    if (tab) {
      state.settingsTab = tab.dataset.stab;
      state.settingsFind = '';
      if (!window.__FLUX_LAUNCHED) {
        const next = '#/settings?tab=' + state.settingsTab;
        if (location.hash !== next) history.replaceState(null, '', next);
      }
      rerender();
      if ($('#settingsBody')) window.scrollTo(0, 0);
      return;
    }
    const power = e.target.closest('[data-power]');
    if (power) { applyProfile(power.dataset.power); rerender(); return; }
    const artTiles = e.target.closest('[data-art-tiles]');
    if (artTiles) {
      SETTINGS.artTiles = artTiles.dataset.artTiles;
      saveSettings(); applySettings(); rerender();
      toast('COVER WALL: ' + artTiles.textContent.toUpperCase());
      return;
    }
    const toggle = e.target.closest('[data-toggle]');
    if (toggle) {
      const key = toggle.dataset.toggle;
      if (key === 'motion') SETTINGS.motion = SETTINGS.motion === 'on' ? 'off' : 'on';
      if (key === 'scanlines') SETTINGS.scanlines = SETTINGS.scanlines === 'on' ? 'off' : 'on';
      if (key === 'cache') SETTINGS.cache = !SETTINGS.cache;
      if (key === 'remember') SETTINGS.remember = !SETTINGS.remember;
      if (key === 'clearExit') SETTINGS.clearExit = !SETTINGS.clearExit;
      if (key === 'quiet') SETTINGS.quiet = !SETTINGS.quiet;
      if (key === 'cursor') SETTINGS.cursor = SETTINGS.cursor === 'pixel' ? 'default' : 'pixel';
      if (key === 'solid') SETTINGS.solid = !SETTINGS.solid;
      if (key === 'panic') SETTINGS.panic = !SETTINGS.panic;
      if (key === 'cloak') SETTINGS.cloak = !SETTINGS.cloak;
      if (key === 'hoverCloak') SETTINGS.hoverCloak = !SETTINGS.hoverCloak;
      if (key === 'gameCloak') SETTINGS.gameCloak = !SETTINGS.gameCloak;
      if (key === 'hideRoute') SETTINGS.hideRoute = !SETTINGS.hideRoute;
      if (key === 'docklabels') SETTINGS.docklabels = SETTINGS.docklabels === 'on' ? 'off' : 'on';
      if (key === 'glow') SETTINGS.glow = SETTINGS.glow === 'on' ? 'off' : 'on';
      if (key === 'contrast') SETTINGS.contrast = contrastBoost() ? 'off' : 'on';
      if (key === 'reduce') SETTINGS.reduce = SETTINGS.reduce === 'on' ? 'off' : 'on';
      if (key === 'lettering') SETTINGS.lettering = SETTINGS.lettering === 'off' ? 'on' : 'off';
      if (key === 'frameStrict') SETTINGS.frameStrict = !SETTINGS.frameStrict;
      if (key === 'bg3d') SETTINGS.bg3d = SETTINGS.bg3d === 'off' ? 'on' : 'off';
      if (key === 'awake') SETTINGS.awake = !SETTINGS.awake;
      if (key === 'newTabGames') SETTINGS.newTabGames = !SETTINGS.newTabGames;
      if (key === 'fx') SETTINGS.fx = SETTINGS.fx === 'off' ? 'on' : 'off';
      if (key === 'packOnStart') SETTINGS.packOnStart = SETTINGS.packOnStart === 'off' ? 'on' : 'off';
      saveSettings(); applySettings(); rerender(); return;
    }
    const accent = e.target.closest('[data-accent]');
    if (accent) { SETTINGS.accent = accent.dataset.accent; saveSettings(); applySettings(); rerender(); return; }
    const bgMode = e.target.closest('[data-bgmode]');
    if (bgMode) {
      SETTINGS.bg = bgMode.dataset.bgmode;
      if (SETTINGS.bg === 'image' && !SETTINGS.bgImage) toast('ADD AN IMAGE FIRST', 'err');
      saveSettings(); applySettings(); rerender(); return;
    }
    const packRefresh = e.target.closest('[data-pack-refresh]');
    if (packRefresh) { refreshThemePack(true); return; }
    const dim = e.target.closest('[data-bgdim]');
    if (dim) { SETTINGS.bgDim = Number(dim.dataset.bgdim); saveSettings(); applySettings(); rerender(); return; }
    const radius = e.target.closest('[data-radius-opt]');
    if (radius) { SETTINGS.radius = radius.dataset.radiusOpt; saveSettings(); applySettings(); rerender(); return; }
    const density = e.target.closest('[data-density-opt]');
    if (density) { SETTINGS.density = density.dataset.densityOpt; saveSettings(); applySettings(); rerender(); return; }
    const navOpt = e.target.closest('[data-nav-opt]');
    if (navOpt) { SETTINGS.navpos = navOpt.dataset.navOpt; saveSettings(); applySettings(); renderDock(); rerender(); toast('TASKBAR ' + (SETTINGS.navpos === 'left' ? 'LEFT' : 'BOTTOM')); return; }
    const typeOpt = e.target.closest('[data-type-opt]');
    if (typeOpt) { SETTINGS.typepair = typeOpt.dataset.typeOpt; saveSettings(); applySettings(); rerender(); return; }
    const landing = e.target.closest('[data-landing]');
    if (landing) { SETTINGS.landing = landing.dataset.landing; saveSettings(); rerender(); toast('LANDS ON ' + landing.textContent.toUpperCase()); return; }
    const speed = e.target.closest('[data-speed]');
    if (speed) { SETTINGS.titlespeed = speed.dataset.speed; saveSettings(); applySettings(); rerender(); return; }
    const panicKey = e.target.closest('[data-panic-key]');
    if (panicKey) { SETTINGS.panicKey = panicKey.dataset.panicKey; saveSettings(); rerender(); return; }
    const panicDecoy = e.target.closest('[data-panic-decoy]');
    if (panicDecoy) { SETTINGS.panicDecoy = panicDecoy.dataset.panicDecoy; saveSettings(); rerender(); return; }
    const cloakPreset = e.target.closest('[data-cloak-preset]');
    if (cloakPreset) { SETTINGS.cloakPreset = cloakPreset.dataset.cloakPreset; saveSettings(); applySettings(); rerender(); return; }
    if (e.target.closest('[data-cloak-custom]')) {
      const input = $('#cloakInput', container);
      SETTINGS.cloakCustom = ((input && input.value) || '').trim();
      saveSettings(); applySettings(); rerender(); toast('TAB TITLE SET'); return;
    }
    if (e.target.closest('[data-bgurl]')) {
      const input = $('#bgUrl', container);
      const val = ((input && input.value) || '').trim();
      if (!/^https?:\/\//.test(val)) { toast('PASTE A FULL IMAGE URL', 'err'); return; }
      SETTINGS.bgImage = val; SETTINGS.bg = 'image';
      saveSettings(); applySettings(); rerender(); toast('BACKGROUND SET'); return;
    }
    if (e.target.closest('[data-bgclear]')) {
      SETTINGS.bgImage = '';
      if (SETTINGS.bg === 'image') SETTINGS.bg = 'drift';
      saveSettings(); applySettings(); rerender(); toast('BACKGROUND CLEARED'); return;
    }
    const def = e.target.closest('[data-default-browser]');
    if (def) { SETTINGS.browser = def.dataset.defaultBrowser; saveSettings(); rerender(); toast('DEFAULT BROWSER: ' + def.textContent); return; }
    const link = e.target.closest('[data-link-form]');
    if (link) {
      const kind = link.dataset.linkForm;
      const input = $('#formInput-' + kind, container);
      const val = ((input && input.value) || '').trim();
      if (!/^https?:\/\//.test(val)) { toast('PASTE A VALID FORM URL', 'err'); return; }
      if (/^https?:\/\/forms\.gle\//.test(val)) { toast('SHORT LINK — OPEN IT, THEN PASTE THE FULL URL', 'err'); return; }
      SETTINGS.forms[kind] = formEmbedUrl(val); saveSettings(); rerender(); toast('FORM LINKED'); return;
    }
    const unlink = e.target.closest('[data-unlink-form]');
    if (unlink) { SETTINGS.forms[unlink.dataset.unlinkForm] = ''; saveSettings(); rerender(); return; }
    const act = e.target.closest('[data-sact]');
    if (act) {
      const a = act.dataset.sact;
      if (a === 'clear-saves') {
        store.keys().filter((k) => k.startsWith('st4.save.')).forEach((k) => localStorage.removeItem(k));
        toast('GAME SAVES CLEARED');
      }
      if (a === 'clear-cache') {
        store.keys().filter((k) => k.startsWith('st4.cache.')).forEach((k) => localStorage.removeItem(k));
        STASH_MEM.clear();
        toast('STASH CACHE CLEARED');
      }
      if (a === 'export-profile') { profileExport(); toast('PROFILE SAVED'); return; }
      if (a === 'import-profile') {
        const inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = 'application/json,.json';
        inp.onchange = () => { profileImport(inp.files && inp.files[0]); };
        inp.click();
        return;
      }
      if (a === 'panic-now') { setPanic(true); return; }
      if (a === 'diag') {
        const grid = container.querySelector('#diagGrid');
        if (grid) grid.innerHTML = diagCellsHTML();
        toast('MEASURED');
        return;
      }
      if (a === 'auto-perf') {
        const cores = navigator.hardwareConcurrency || 8;
        const mem = navigator.deviceMemory || 8;
        let save = false;
        try { save = !!(navigator.connection && navigator.connection.saveData); } catch (e) {}
        const pick = save || mem <= 2 ? 'saver' : (cores <= 4 || mem <= 4) ? 'balanced' : 'full';
        applyProfile(pick);
        rerender();
        toast('DEVICE SAYS: ' + pick.toUpperCase());
        return;
      }
      if (a === 'reset-settings') {
        SETTINGS = Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_SETTINGS)), { forms: SETTINGS.forms });
        saveSettings(); applySettings(); renderDock();
        toast('SETTINGS RESET');
        rerender();
        return;
      }
      if (a === 'wipe') {
        store.wipe();
        SETTINGS = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
        applySettings();
        renderDock();
        STASH_MEM.clear();
        toast('LOCAL DATA WIPED');
      }
      rerender();
    }
  };
  // the three text fields in here are one-word actions, so Enter should commit
  container.onkeydown = (e) => {
    if (e.key !== 'Enter' || !e.target.matches('input')) return;
    if (e.target.id === 'setFind') return;
    const id = e.target.id;
    const sel = id === 'bgUrl' ? '[data-bgurl]'
      : id === 'cloakInput' ? '[data-cloak-custom]'
        : id.indexOf('formInput-') === 0 ? '[data-link-form="' + id.slice(10) + '"]' : '';
    const btn = sel && container.querySelector(sel);
    if (btn) { e.preventDefault(); btn.click(); }
  };
  const find = container.querySelector('#setFind');
  if (find) {
    find.oninput = () => {
      state.settingsFind = find.value;
      filterSettings(container, find.value);
    };
    find.onkeydown = (e) => {
      if (e.key === 'Escape') { find.value = ''; state.settingsFind = ''; filterSettings(container, ''); find.blur(); }
    };
    if (find.value) filterSettings(container, find.value);
  }
  container.onchange = (e) => {
    const el = e.target;
    if (el.id === 'accentPick') {
      SETTINGS.accentCustom = el.value;
      SETTINGS.accent = 'custom';
      saveSettings(); applySettings(); rerender();
      return;
    }
    if (el.id === 'bgFile') {
      const file = el.files && el.files[0];
      if (!file) return;
      if (!/^image\//.test(file.type)) { toast('THAT IS NOT AN IMAGE', 'err'); return; }
      if (file.size > 1.5 * 1024 * 1024) { toast('TOO BIG — KEEP IT UNDER 1.5 MB', 'err'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        SETTINGS.bgImage = String(reader.result || '');
        SETTINGS.bg = 'image';
        if (!store.set('settings', SETTINGS)) { toast('STORAGE FULL — USE A URL INSTEAD', 'err'); return; }
        applySettings(); rerender(); toast('BACKGROUND UPLOADED');
      };
      reader.readAsDataURL(file);
    }
  };
}

function renderSettings(tab) {
  state.settingsTab = normaliseSection(tab || state.settingsTab || 'general');
  const view = $('#view');
  view.innerHTML = `
    <div class="page-head">
      <div>
        <div class="eyebrow">config</div>
        <h1 class="page-title">Settings</h1>
        <p class="page-sub">Every change saves the moment you flip it.</p>
      </div>
      <span class="chip">v${CONFIG.version}</span>
    </div>
    <div id="settingsBody">${settingsHTML(state.settingsTab)}</div>
    <footer class="legal"><span>local only</span><span>fluxus v${esc(CONFIG.version)} · ${esc(CREDITS.owner)}</span></footer>`;
  const rerender = () => {
    const body = $('#settingsBody');
    if (!body) return;
    body.innerHTML = settingsHTML(state.settingsTab);
    wireSettings(body, rerender);
  };
  wireSettings($('#settingsBody'), rerender);
}

function openSettingsModal() {
  state.settingsTab = normaliseSection(state.settingsTab || 'general');
  openModal({
    title: 'Settings',
    wide: true,
    body: `<div id="settingsModalBody">${settingsHTML(state.settingsTab, 'modal')}</div>`
  });
  const rerender = () => {
    const body = $('#settingsModalBody');
    if (!body) return;
    body.innerHTML = settingsHTML(state.settingsTab, 'modal');
    wireSettings(body, rerender);
  };
  wireSettings($('#settingsModalBody'), rerender);
}
/* ================= router ================= */
const state = { settingsTab: 'appearance', token: 0, baseline: {}, last: null };
let railActions = {};

// about:blank documents report the opener's URL and blob: documents must not
// reload, so a launched copy keeps its route in memory and never touches history.
let LAUNCH_ROUTE = '';
const currentHash = () => (window.__FLUX_LAUNCHED ? LAUNCH_ROUTE : location.hash) || '';

function parseRoute() {
  const raw = currentHash().replace(/^#\/?/, '');
  const [path, qs] = raw.split('?');
  const seg = path.split('/').filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch (e) { return s; } });
  return { seg, q: new URLSearchParams(qs || '') };
}

// Quiet history: each jump replaces the last entry, so the back button keeps no
// trail of which games were opened.
function goHash(target) {
  const next = String(target || '#/home');
  if (window.__FLUX_LAUNCHED) { LAUNCH_ROUTE = next; render(); return; }
  if (SETTINGS.quiet) location.replace(next);
  else location.hash = next;
}

function render() {
  const started = performance.now();
  const token = ++state.token;
  const { seg, q } = parseRoute();
  const root = seg[0] || 'home';
  const immersive = root === 'play' || root === 'browse' || root === 'p';
  document.body.classList.toggle('immersive', immersive);
  document.body.classList.toggle('brand-off', root !== 'home');
  syncBg();
  if (immersive) document.body.classList.toggle('rail-open', store.get('railOpen', window.innerWidth > 720));
  const stage = $('#stage');
  if (!immersive) { stage.classList.add('hide'); stage.innerHTML = ''; }
  setDockActive(root, seg);
  applyCloak();
  closeModal();
  window.scrollTo(0, 0);
  if (!immersive && SETTINGS.remember) store.set('last', { hash: currentHash() || '#/home', t: Date.now() });

  switch (root) {
    case 'games': renderGames(); break;
    case 'tools': renderTools(); break;
    case 'jikan': renderJikan(); break;
    case 'fmhy': renderFmhy(seg[1]); break;
    case 'stash': renderStash(seg[1]); break;
    case 'browser': renderBrowserPage(); break;
    case 'youtube': renderYouTube(); break;
    case 'movies': renderMovies(); break;
    case 'music': renderMusic(); break;
    case 'settings': renderSettings(q.get('tab') || undefined); break;
    // #/privacy and friends are what people type; they mean the settings panel.
    case 'privacy':
    case 'performance':
    case 'community':
    case 'appearance':
    case 'general': renderSettings(root); break;
    case 'wiki': renderFmhy(); break;
    case 'credits': renderCredits(); break;
    case 'play': renderPlayer(seg[1], seg[2], q, token); break;
    case 'p': {
      const key = routeMap()[seg[1]];
      if (key) { const parts = String(key).split('/'); renderPlayer(parts[0], parts.slice(1).join('/'), q, token); }
      else renderLostLink();
      break;
    }
    case 'browse': renderBrowse(seg[1], q, token); break;
    default: renderHome();
  }
  if (!immersive) {
    const view = $('#view');
    view.classList.remove('enter');
    void view.offsetWidth;
    view.classList.add('enter');
  }
  if (root === 'home') startTitleDrift();
  syncSnow();
  musPaintBar();
  musPaintMini();
  lastRenderMs = performance.now() - started;
  // the settings page renders its readout before its own duration is known
  const diagGrid = document.getElementById('diagGrid');
  if (diagGrid) diagGrid.innerHTML = diagCellsHTML();
}

/* ================= title motion ================= */
function startTitleDrift() {
  const node = $('.title');
  if (!node) return;
  if (node._raf) cancelAnimationFrame(node._raf);
  node._raf = 0;
  const reduce = reduceMotionOn();
  const reset = () => { node.style.transform = ''; node._raf = 0; };
  if (reduce || SETTINGS.motion === 'off') { reset(); return; }
  // Compositor-only motion: the layer is rasterised once and translated by whole
  // device pixels, so the glyphs stay pixel-crisp and the frame costs nothing.
  const snap = (v) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    return Math.round(v * dpr) / dpr;
  };
  const t0 = performance.now();
  const step = (now) => {
    if (!node.isConnected) { node._raf = 0; return; }
    if (SETTINGS.motion === 'off') { reset(); return; }
    const rate = SETTINGS.titlespeed === 'slow' ? 0.55 : SETTINGS.titlespeed === 'fast' ? 1.75 : 1;
    const t = ((now - t0) / 1000) * rate;
    const x = snap(Math.sin(t * 0.5) * 5 + Math.sin(t * 0.23) * 2.5);
    const y = snap(Math.cos(t * 0.37) * 4 + Math.sin(t * 0.17) * 1.5);
    node.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    node._raf = requestAnimationFrame(step);
  };
  node._raf = requestAnimationFrame(step);
}

/* ================= rail ================= */
function setRail(items, opts) {
  opts = opts || {};
  const rail = $('#rail');
  rail.innerHTML = `
    <button class="rail-btn rail-toggle" data-rail="toggle" title="Collapse or expand the rail">
      ${icon('menu')}<span class="label">Menu</span>
    </button>
    <div class="rail-head">${esc(opts.title || 'session')}</div>
    ${items.map((it) => `<button class="rail-btn ${it.cls || ''}" data-rail="${it.id}" title="${esc(it.label)}">${icon(it.icon)}<span class="label">${esc(it.label)}</span></button>`).join('')}
    <div class="rail-spacer"></div>
    <div class="rail-divider"></div>
    <div class="rail-bottom">
      <button class="rail-btn" data-rail="settings" title="Settings">${icon('gear')}<span class="label">Settings</span></button>
    </div>`;
  rail.onclick = (e) => {
    const btn = e.target.closest('[data-rail]');
    if (!btn) return;
    const action = btn.dataset.rail;
    if (action === 'toggle') {
      document.body.classList.toggle('rail-open');
      store.set('railOpen', document.body.classList.contains('rail-open'));
      return;
    }
    if (action === 'settings') { openSettingsModal(); return; }
    const fn = railActions[action];
    if (fn) fn();
  };
}

// Frames get their own origin but no way back into this tab: no top navigation,
// no opener, no referrer.
/* Frames get their own origin, scripts, forms and popups, but no route back to
   the top window and no sandbox escape for whatever they open. A blob build is
   same-origin with this page, which is what lets its saves land here - strict
   mode trades that for an opaque origin. */
const FRAME_SANDBOX_BASE = 'allow-scripts allow-forms allow-popups allow-pointer-lock allow-modals allow-downloads allow-presentation allow-orientation-lock';
const FRAME_SANDBOX = FRAME_SANDBOX_BASE + ' allow-same-origin';
const FRAME_SANDBOX_STRICT = FRAME_SANDBOX_BASE;
const frameSandbox = () => (SETTINGS.frameStrict ? FRAME_SANDBOX_STRICT : FRAME_SANDBOX);

function stageShell(label, meta, extra) {
  return `<div class="stage-bar">
      <span class="dot"></span><span>${esc(label)}</span>
      <span class="meta">${esc(meta || '')}</span>
    </div>${extra || ''}`;
}

function fallbackPanel(title, text, actions) {
  return `<div class="stage-fallback"><div>
    <div class="eyebrow">${esc(title)}</div>
    <p style="max-width:52ch;margin:14px auto">${esc(text)}</p>
    <div class="home-actions" style="justify-content:center">${actions || ''}</div>
  </div></div>`;
}

/* ================= save system ================= */
const SAVE_PREFIX = 'save.';
const saveKey = (stashId, gid) => SAVE_PREFIX + stashId + '.' + gid;
const loadSave = (stashId, gid) => store.get(saveKey(stashId, gid), null);

function rawStorage() {
  const out = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && !k.startsWith(PREFIX)) out[k] = localStorage.getItem(k);
    }
  } catch (e) {}
  return out;
}
function diffFromBaseline() {
  const now = rawStorage();
  const out = {};
  Object.keys(now).forEach((k) => { if (state.baseline[k] !== now[k]) out[k] = now[k]; });
  return out;
}
function restoreScript(keys) {
  const json = JSON.stringify(keys).replace(/</g, '\\u003c');
  return '<script>try{var __s=' + json + ';for(var k in __s){localStorage.setItem(k,__s[k])}}catch(e){}<\/script>';
}

// A few builds pick their renderer from their own fragment (Construct exports
// fall back to WebGL 2 at #webgl) and cannot reload a blob URL to get there.
const frameSrc = (game, url) => game.hash
  ? url.split('#')[0] + '#' + String(game.hash).replace(/^#/, '')
  : url;

/* release assets land as octet-stream attachments with no CORS header, so they
   cannot be framed or fetched from github.com directly. The mirrors re-serve the
   same bytes with Access-Control-Allow-Origin, which lets us pull a Blob and
   frame it locally - the file never has to be downloaded by hand. */
const ASSET_MIRRORS = ['https://gh-proxy.com/', 'https://ghproxy.net/'];
const assetMirrors = (url) => ASSET_MIRRORS.map((m) => m + url);
const assetUrls = (game) => (game.asset ? assetMirrors(game.asset) : []);

/* Unity and friends resolve their own asset paths against document.URL, and a
   blob: document cannot be a base ("Failed to construct 'URL': Invalid URL").
   Give the frame a real http(s) base and let document.URL report it too. The
   body is spliced as Blob parts, so a 1.6 GB build is never read into a string. */
const urlShim = (url) => '<script>(function(){try{Object.defineProperty(document,"URL",{configurable:true,get:function(){return ' +
  JSON.stringify(url) + '}})}catch(e){}})()<\/script>';

async function withFrameBase(blob, url) {
  const head = await blob.slice(0, 8192).text();
  const anchor = head.match(/<head[^>]*>/i) || head.match(/<html[^>]*>/i);
  const shim = '<base href="' + esc(url) + '">' + urlShim(url);
  if (!anchor) return new Blob([shim, blob], { type: 'text/html' });
  const byteLen = new Blob([head.slice(0, anchor.index + anchor[0].length)]).size;
  return new Blob([blob.slice(0, byteLen), shim, blob.slice(byteLen)], { type: 'text/html' });
}

const STREAMED = new Map();
async function streamAsset(game, key) {
  if (key && STREAMED.has(key)) return { src: STREAMED.get(key), size: 0 };
  let lastErr;
  for (const url of assetUrls(game)) {
    try {
      const res = await fetch(url, { mode: 'cors' });
      if (!res.ok) throw new Error('http ' + res.status);
      // res.blob() spools to disk, so a 300 MB build never becomes a 300 MB string
      const blob = await res.blob();
      const head = await blob.slice(0, 400).text();
      if (!/<(?:!doctype|html|head|body|script|style|div|canvas|meta|title)/i.test(head)) throw new Error('not an html file');
      const src = URL.createObjectURL(await withFrameBase(blob, url));
      if (key) STREAMED.set(key, src);
      return { src, size: blob.size };
    } catch (err) { lastErr = err; }
  }
  throw lastErr || new Error('no mirror');
}

async function buildFrame(game, stash) {
  if (game.asset) {
    try {
      const got = await streamAsset(game, stash.id + ':' + game.id);
      return { src: frameSrc(game, got.src), mode: 'blob', note: got.size ? Math.round(got.size / 1048576) + ' MB via mirror' : 'mirror cache' };
    } catch (err) {
      return { fail: true, note: err && err.message };
    }
  }
  if (game.raw) return { src: frameSrc(game, game.url), mode: 'raw' };
  const save = loadSave(stash.id, game.id);
  let lastErr;
  for (const url of [game.url, game.alt].filter(Boolean)) {
    try {
      const got = await fetchTextAt(url, 25000);
      const text = got.text;
      // Some single-file games start straight into a <script>, so sniff wider.
      if (!/<(?:!doctype|html|head|body|script|style|div|canvas|meta|title|link)/i.test(text.slice(0, 2000))) throw new Error('not an html file');
      let doc = text;
      (game.strip || []).forEach((src) => { doc = doc.replace(new RegExp(src, 'gi'), ''); });
      (game.fix || []).forEach(([re, to]) => { doc = doc.replace(re, to); });
      // base off the mirror that answered, or the game's own assets 403 next;
      // a game kept outside its asset repo needs its own root instead
      const base = game.base || new URL('.', got.url).href;
      const hasBase = /<base[\s>]/i.test(doc);
      // a game that ships its own <base> points at jsDelivr too, so if we had to
      // come in through a mirror its assets will 403 on the same edge
      if (hasBase && got.url !== url) doc = doc.replace(/(<base[^>]+href=["'])([^"']+)(["'])/i, (m, a, href, c) => a + mirrorHost(href) + c);
      const inject = (hasBase ? '' : '<base href="' + base + '">') + urlShim(got.url) +
        (save && save.keys && Object.keys(save.keys).length ? restoreScript(save.keys) : '');
      if (/<head[^>]*>/i.test(doc)) doc = doc.replace(/<head[^>]*>/i, (m) => m + inject);
      else if (/<html[^>]*>/i.test(doc)) doc = doc.replace(/<html[^>]*>/i, (m) => m + inject);
      else doc = inject + doc;
      return { src: frameSrc(game, URL.createObjectURL(new Blob([doc], { type: 'text/html' }))), mode: 'blob' };
    } catch (err) { lastErr = err; }
  }
  return { src: frameSrc(game, game.url), mode: 'raw', note: lastErr && lastErr.message };
}

function saveGame(stash, game, quiet) {
  const keys = diffFromBaseline();
  const prev = loadSave(stash.id, game.id) || {};
  const rec = {
    app: 'fluxus',
    format: 1,
    stash: stash.id,
    stashName: stash.name,
    game: { id: game.id, name: game.name, url: game.url },
    savedAt: new Date().toISOString(),
    keys: Object.assign({}, prev.keys || {}, keys)
  };
  const ok = store.set(saveKey(stash.id, game.id), rec);
  const count = Object.keys(rec.keys).length;
  if (!quiet) {
    if (!ok) toast('SAVE FAILED — STORAGE FULL', 'err');
    else if (count) toast('SAVED ' + count + ' KEY' + (count === 1 ? '' : 'S') + ' FROM ' + game.name.toUpperCase());
    else toast('SAVED SNAPSHOT — NO LOCAL KEYS (CROSS-ORIGIN GAME)', 'err');
  }
  return rec;
}

function exportGame(stash, game) {
  const rec = saveGame(stash, game, true);
  const payload = {
    app: 'fluxus',
    format: 1,
    exportedAt: new Date().toISOString(),
    stash: { id: stash.id, name: stash.name },
    game: { id: game.id, name: game.name, url: game.url },
    progress: rec.keys || {},
    keys: Object.keys(rec.keys || {}).length
  };
  download(slug(stash.name) + '-' + slug(game.name) + '-save.json', JSON.stringify(payload, null, 2));
  toast('EXPORTED ' + slug(game.name) + '-save.json');
}

function importSave(file, stash, game, reload) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result));
      const keys = data.progress || data.keys || {};
      if (!keys || typeof keys !== 'object') throw new Error('no progress block');
      const targetStash = (data.stash && data.stash.id) || stash.id;
      const targetGame = (data.game && data.game.id) || game.id;
      const prev = loadSave(targetStash, targetGame) || {};
      store.set(saveKey(targetStash, targetGame), {
        app: 'fluxus',
        format: 1,
        stash: targetStash,
        stashName: (data.stash && data.stash.name) || stash.name,
        game: data.game || { id: game.id, name: game.name, url: game.url },
        savedAt: new Date().toISOString(),
        keys: Object.assign({}, prev.keys || {}, keys)
      });
      const n = Object.keys(keys).length;
      toast('IMPORTED ' + n + ' KEY' + (n === 1 ? '' : 'S'));
      if (reload) reload();
    } catch (err) {
      toast('IMPORT FAILED: ' + (err.message || 'bad json'), 'err');
    }
  };
  reader.readAsText(file);
}

function pickSaveFile(onFile) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json,.json';
  input.onchange = () => { if (input.files && input.files[0]) onFile(input.files[0]); };
  input.click();
}

/* ================= game player ================= */
function openGame(stash, gid) {
  if (SETTINGS.newTabGames) {
    const w = window.open(location.href.split('#')[0] + gameHref(stash.id, gid, 'detached=1'), '_blank');
    if (!w) { toast('POPUP BLOCKED — OPENING HERE', 'err'); goHash(gameHref(stash.id, gid)); }
    return;
  }
  goHash(gameHref(stash.id, gid));
}

function renderLostLink() {
  const stage = $('#stage');
  stage.classList.remove('hide');
  stage.innerHTML = stageShell('link expired', 'opaque code') +
    fallbackPanel('this link was made in another browser', 'Opaque game links are mapped on the device that created them. Open the game from the games page instead.', '<a class="btn sm" href="#/games">Games</a>');
  setRail([{ id: 'back', label: 'Games', icon: 'back' }], { title: 'link' });
  railActions = { back: () => goHash('#/games') };
}

/* some builds are hundreds of megabytes and only exist as release assets:
   there is nothing to fetch into a blob, so the player becomes a hand-off page */
function saveBuildFile(url, filename) {
  toast('FETCHING ' + filename.toUpperCase());
  fetch(url, { mode: 'cors' })
    .then((res) => { if (!res.ok) throw new Error('http ' + res.status); return res.blob(); })
    .then((blob) => {
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 60000);
      toast('SAVED ' + filename.toUpperCase());
    })
    .catch((err) => toast('DOWNLOAD FAILED — ' + (err.message || 'network'), 'err'));
}

function renderReleaseBuild(stash, game, detached) {
  const stage = $('#stage');
  const backHref = '#/stash/' + stash.id;
  const open = () => {
    if (!game.file) { window.open(game.download, '_blank', 'noopener'); return; }
    saveBuildFile(game.asset ? ASSET_MIRRORS[0] + game.asset : game.download, game.file);
  };
  const stream = () => {
    if (!game.asset) return;
    stage.innerHTML = stageShell(game.name, stash.name + ' \u00b7 pulling ' + game.size + ' through the mirror') +
      `<div class="stage-fallback"><div class="loading-line"><span class="blocks"><i></i><i></i><i></i></span> streaming ${esc(game.size)} &middot; the mirror hands over the whole build first</div></div>`;
    streamAsset(game, stash.id + ':' + game.id)
      .then(() => renderPlayer(stash.id, game.id, new URLSearchParams(detached ? 'detached=1' : ''), ++state.token))
      .catch(() => {
        renderReleaseBuild(stash, game, detached);
        toast('MIRROR DID NOT ANSWER \u2014 DOWNLOAD INSTEAD', 'err');
      });
  };
  setRail([
    { id: 'back', label: detached ? 'Close tab' : 'Back', icon: detached ? 'close' : 'back' },
    { id: 'stream', label: 'Stream it', icon: 'reload' },
    { id: 'get', label: game.file ? 'Download build' : 'Open release', icon: 'down' }
  ], { title: 'build' });
  railActions = {
    back: () => { if (detached && window.opener) window.close(); else goHash(backHref); },
    stream,
    get: open
  };
  stage.innerHTML = stageShell(game.name, stash.name + ' \u00b7 release build') +
    fallbackPanel(game.name + ' \u00b7 ' + game.size,
      (game.note ? game.note + ' ' : '') +
      (game.asset
        ? 'GitHub serves this build as a download and refuses to let a page frame it, so the mirror pulls it once and the player frames it here \u2014 nothing lands on your desktop.'
        : (game.why || 'This build lives in a GitHub release. Download it, then open the file in Chrome or Edge.')),
      (game.asset ? `<button class="btn sm" data-stream>Stream it here &middot; ${esc(game.size)}</button>` : '') +
      `<button class="btn sm" data-get>Download &middot; ${esc(game.size)}</button><a class="btn sm" href="${esc(backHref)}">Back to ${esc(stash.name)}</a>`);
  const btn = $('[data-get]', stage);
  if (btn) btn.onclick = open;
  const sbtn = $('[data-stream]', stage);
  if (sbtn) sbtn.onclick = stream;
}

async function renderPlayer(stashId, gid, q, token) {
  const detached = q.get('detached') === '1';
  const stash = findStash(stashId);
  const stage = $('#stage');
  stage.classList.remove('hide');
  const isTool = !!stash && stash.kind === 'tool';
  const items = [];
  if (!detached) items.push({ id: 'back', label: 'Back', icon: 'back' });
  if (!isTool) {
    items.push({ id: 'save', label: 'Save', icon: 'save' });
    items.push({ id: 'export', label: 'Export .json', icon: 'down' });
    items.push({ id: 'import', label: 'Import .json', icon: 'up' });
  }
  items.push({ id: 'reload', label: 'Reload', icon: 'reload' });
  items.push(detached
    ? { id: 'close', label: 'Close tab', icon: 'close' }
    : { id: 'newtab', label: 'Open in new tab', icon: 'ext' });
  items.push({ id: 'fullscreen', label: 'Fullscreen', icon: 'expand' });
  setRail(items, { title: isTool ? 'tool' : 'game' });
  stage.innerHTML = stageShell('loading', stash ? stash.name : '') +
    `<div class="stage-fallback"><div class="loading-line"><span class="blocks"><i></i><i></i><i></i></span> fetching from cdn</div></div>`;

  if (!stash) {
    stage.innerHTML = stageShell('unknown stash', '') + fallbackPanel('404', 'That stash is not in this build.', '<a class="btn sm" href="#/games">Back to games</a>');
    return;
  }

  let games = [];
  try { games = await getStashGames(stash); }
  catch (err) {
    stage.innerHTML = stageShell(stash.name, 'cdn offline') +
      fallbackPanel('cdn did not answer', err.message || 'network error', '<button class="btn sm" data-retry>Retry</button><a class="btn sm" href="#/games">Back</a>');
    const r = $('[data-retry]', stage);
    if (r) r.onclick = () => renderPlayer(stashId, gid, q, ++state.token);
    return;
  }
  if (token !== state.token) return;

  const game = games.find((g) => String(g.id) === String(gid)) ||
    games.find((g) => slug(g.name) === String(gid)) ||
    games.find((g) => String(g.id) === String(gid).replace(/[^0-9a-z.-]/gi, ''));
  if (!game) {
    stage.innerHTML = stageShell(stash.name, 'not found') +
      fallbackPanel('game not found', 'That game is no longer in the stash manifest.', '<a class="btn sm" href="#/stash/' + esc(stash.id) + '">Back to ' + esc(stash.name) + '</a>');
    return;
  }
  // release-only builds land on the hand-off page unless the mirror already
  // handed the build over this session, in which case the frame takes over
  if (game.download && !(game.asset && STREAMED.has(stash.id + ':' + game.id))) {
    renderReleaseBuild(stash, game, detached);
    return;
  }

  state.baseline = rawStorage();
  stage.innerHTML = stageShell(game.name, stash.name + ' · loading frame', '');
  const frame = document.createElement('iframe');
  frame.id = 'frame';
  frame.setAttribute('allow', 'fullscreen; autoplay; gamepad; clipboard-write; camera; microphone; xr-spatial-tracking');
  frame.setAttribute('sandbox', frameSandbox());
  frame.referrerPolicy = 'no-referrer';
  frame.onload = () => {
    const bar = $('.stage-bar .meta', stage);
    if (bar) bar.textContent = stash.name + ' · ' + (frame.dataset.mode === 'blob' ? 'local save bridge' : 'cdn frame');
  };
  stage.appendChild(frame);

  let built;
  try { built = await buildFrame(game, stash); }
  catch (err) { built = { src: 'about:blank', mode: 'raw', note: err.message }; }
  if (token !== state.token) return;
  if (built.fail) {
    stage.innerHTML = '';
    renderReleaseBuild(stash, game, detached);
    toast('MIRROR DID NOT ANSWER — DOWNLOAD INSTEAD', 'err');
    return;
  }
  frame.dataset.mode = built.mode;
  frame.src = safeFrameUrl(built.src);
  const bar = $('.stage-bar .meta', stage);
  if (bar) bar.textContent = stash.name + ' · ' + (built.mode === 'blob' ? 'save bridge on' : 'raw cdn');
  if (built.mode === 'raw' && built.note) toast('FRAME LOADED RAW: ' + built.note, 'err');

  railActions = {
    back: () => {
      if (stashMemo.id === stash.id) stashMemo.restore = true;
      goHash(stash.route || ('#/stash/' + stash.id));
    },
    save: () => saveGame(stash, game),
    export: () => exportGame(stash, game),
    import: () => pickSaveFile((f) => importSave(f, stash, game, () => renderPlayer(stashId, gid, q, ++state.token))),
    reload: () => renderPlayer(stashId, gid, q, ++state.token),
    newtab: () => {
      saveGame(stash, game, true);
      const url = location.href.split('#')[0] + gameHref(stash.id, game.id, 'detached=1');
      const w = window.open(url, '_blank');
      if (!w) { toast('POPUP BLOCKED — RELOADED HERE', 'err'); renderPlayer(stashId, gid, q, ++state.token); }
    },
    close: () => { if (window.opener) window.close(); else goHash('#/games'); },
    fullscreen: () => toggleFullscreen(stage)
  };
}

function toggleFullscreen(el) {
  if (!document.fullscreenElement) {
    (el.requestFullscreen ? el.requestFullscreen() : Promise.reject()).catch(() => toast('FULLSCREEN BLOCKED', 'err'));
  } else {
    document.exitFullscreen().catch(() => {});
  }
}

/* ================= hidden browser ================= */
function renderBrowse(bid, q, token) {
  const browser = findBrowser(bid) || findBrowser(SETTINGS.browser) || CONFIG.browsers[0];
  const mirror = Math.max(0, Math.min(browser.urls.length - 1, Number(q.get('m') || 0) || 0));
  const target = browser.urls[mirror];
  const stage = $('#stage');
  stage.classList.remove('hide');
  const actions = [
    { id: 'back', label: 'Back', icon: 'back' },
    { id: 'change', label: 'Change browser', icon: 'shuffle' },
    { id: 'aboutblank', label: 'Open in about:blank', icon: 'ext' },
    { id: 'reload', label: 'Reload', icon: 'reload' },
    { id: 'fullscreen', label: 'Fullscreen', icon: 'expand' }
  ];
  if (browser.urls.length > 1) {
    actions.splice(2, 0, { id: 'mirror', label: 'Mirror ' + (mirror + 1) + '/' + browser.urls.length, icon: 'shuffle' });
  }
  setRail(actions, { title: 'browser' });
  stage.innerHTML = stageShell(browser.name, 'hidden url · loading', '');
  const frame = document.createElement('iframe');
  frame.id = 'frame';
  frame.setAttribute('allow', 'fullscreen; autoplay; clipboard-write; camera; microphone');
  frame.setAttribute('sandbox', frameSandbox());
  frame.referrerPolicy = 'no-referrer';
  frame.onload = () => { delete stage.dataset.pending; const m = $('.stage-bar .meta', stage); if (m) m.textContent = browser.name + ' · loaded'; };
  stage.appendChild(frame);
  frame.src = safeFrameUrl(target);

  stage.dataset.pending = '1';
  const slow = setTimeout(() => {
    const m = $('.stage-bar .meta', stage);
    if (m && stage.dataset.pending) m.textContent = browser.name + ' · slow — try about:blank';
  }, 12000);

  railActions = {
    back: () => { goHash('#/browser'); },
    change: () => openBrowserPicker(browser.id),
    aboutblank: () => { clearTimeout(slow); openAboutBlank(target, browser.name); },
    mirror: () => { goHash('#/browse/' + browser.id + '?m=' + ((mirror + 1) % browser.urls.length)); },
    reload: () => renderBrowse(browser.id, q, ++state.token),
    fullscreen: () => toggleFullscreen(stage)
  };
}

function openBrowserPicker(currentId) {
  openModal({
    title: 'Change browser',
    body: `<p class="hint" style="margin-top:0">Pick the browser used for this session. The choice is saved as your default.</p>
      <div class="pick-list">
        ${allBrowsers().map((b) => `
          <button class="pick" data-pick="${esc(b.id)}" aria-pressed="${b.id === currentId}">
            <span style="min-width:0">
              <span class="p-name">${esc(b.name)}${b.custom ? ' \u00b7 yours' : ''}</span>
              <span class="p-desc" style="display:block">${esc(b.desc || b.urls[0] || '')}</span>
            </span>
            <span class="p-mark">${b.id === currentId ? 'ACTIVE' : 'SELECT'}</span>
          </button>`).join('')}
      </div>`,
    footer: `<button class="btn ghost" data-add-here>+ Add a browser</button>`,
    onMount: (wrap) => {
      $$('[data-pick]', wrap).forEach((btn) => {
        btn.onclick = () => {
          SETTINGS.browser = btn.dataset.pick;
          saveSettings();
          closeModal();
          goHash('#/browse/' + btn.dataset.pick);
          toast('BROWSER SWITCHED TO ' + btn.querySelector('.p-name').textContent.trim());
        };
      });
      const add = $('[data-add-here]', wrap);
      if (add) add.onclick = () => openBrowserEditor(null, (id) => openBrowserPicker(id));
    }
  });
}

function confirmRemoveBrowser(id) {
  const b = findBrowser(id);
  if (!b) return;
  openModal({
    title: 'Remove ' + b.name + '?',
    body: `<p class="hint" style="margin-top:0">This deletes the saved link from this browser. You can add it again any time.</p>
      <p class="hint" style="word-break:break-all">${esc(b.urls[0])}</p>`,
    footer: `<button class="btn ghost" data-close>Keep it</button><button class="btn primary" data-yes>Remove</button>`,
    onMount: (wrap) => { $('[data-yes]', wrap).onclick = () => { closeModal(); removeBrowser(id); }; }
  });
}

function openAboutBlank(url, name) {
  const win = window.open('about:blank', '_blank');
  if (!win) { toast('POPUP BLOCKED — ALLOW POPUPS', 'err'); return; }
  const doc = '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(name) + '</title>' +
    '<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}iframe{border:0;width:100%;height:100%;display:block}</style>' +
    '</head><body><iframe src="' + esc(safeFrameUrl(url)) + '" allow="fullscreen; autoplay; clipboard-write; camera; microphone" referrerpolicy="no-referrer" sandbox="' + frameSandbox() + '"></iframe></body></html>';
  win.document.open();
  win.document.write(doc);
  win.document.close();
}

/* ================= background pixel field ================= */
let BG = null;
function syncBg() { if (BG) BG.sync(); }

function initBgField() {
  const canvas = document.getElementById('bg');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, ink = '#ffffff', parts = [], raf = 0, running = false, last = 0;

  const readInk = () => {
    ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#ffffff';
  };

  const makeParticle = (fromBottom) => ({
    x: Math.random() * w,
    y: fromBottom ? h + Math.random() * h * 0.3 : Math.random() * h,
    size: 3 + Math.floor(Math.random() * 4),
    speed: 9 + Math.random() * 24,
    drift: (Math.random() - 0.5) * 10,
    phase: Math.random() * Math.PI * 2,
    amp: 5 + Math.random() * 16,
    alpha: 0.07 + Math.random() * 0.15
  });

  const draw = (t, dt) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ink;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (dt) {
        p.y -= p.speed * dt;
        p.x += (p.drift + Math.sin(t * 0.7 + p.phase) * p.amp) * dt;
        if (p.y < -10) { parts[i] = makeParticle(true); continue; }
        if (p.x < -12) p.x = w + 12;
        if (p.x > w + 12) p.x = -12;
      }
      const rise = (h - p.y) / h;
      const fade = Math.min(1, rise / 0.14) * Math.min(1, (1 - rise) / 0.16);
      const twinkle = 0.75 + 0.25 * Math.sin(t * 1.7 + p.phase);
      ctx.globalAlpha = Math.max(0, p.alpha * fade * twinkle);
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;
  };

  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    draw(now / 1000, dt);
    raf = requestAnimationFrame(frame);
  };

  const shouldRun = () => !reduce && SETTINGS.motion !== 'off' && !document.hidden &&
    !document.body.classList.contains('immersive');

  const sync = () => {
    if (running && SETTINGS.fx === 'off') {
      running = false;
      cancelAnimationFrame(raf);
      raf = 0;
    }
    if (SETTINGS.fx === 'off') {
      ctx.clearRect(0, 0, w, h);
      return;
    }
    if (shouldRun()) {
      if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
      return;
    }
    if (running) {
      running = false;
      cancelAnimationFrame(raf);
      raf = 0;
    }
    draw(0, 0);
  };

  const resize = () => {
    w = window.innerWidth;
    h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(30, Math.min(170, Math.round((w * h) / 15000)));
    parts = Array.from({ length: count }, () => makeParticle(false));
    draw(0, 0);
  };

  const recolor = () => { readInk(); if (!running) draw(0, 0); };

  BG = { sync, resize, recolor };
  readInk();
  resize();
  sync();

  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { BG.resize(); sync(); }, 140);
  });
  document.addEventListener('visibilitychange', sync);
}

/* ================= boot ================= */
/* ---- house lettering: A becomes ₳, U becomes ⓤ ------------------------- */
// Text nodes only, so markup, attributes and typed input stay intact. The circled
// u is drawn with CSS because most Linux font stacks ship no glyph for U+24E4.
const FLUX_A = '\u20B3';
const FLUX_SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TITLE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'CODE', 'PRE']);

function fluxWord(text) {
  const word = document.createElement('span');
  word.className = 'gl-word';
  let buf = '';
  for (const ch of text) {
    if (ch === 'a' || ch === 'A') { buf += FLUX_A; continue; }
    if (ch === 'u' || ch === 'U') {
      if (buf) { word.appendChild(document.createTextNode(buf)); buf = ''; }
      const ring = document.createElement('span');
      ring.className = 'gl-u';
      ring.textContent = 'u';
      word.appendChild(ring);
      continue;
    }
    buf += ch;
  }
  if (buf) word.appendChild(document.createTextNode(buf));
  return word;
}

function fluxRewrite(node) {
  const frag = document.createDocumentFragment();
  node.nodeValue.split(/(\s+)/).forEach((token) => {
    if (!token) return;
    if (!/[aAuU]/.test(token)) frag.appendChild(document.createTextNode(token));
    else frag.appendChild(fluxWord(token));
  });
  // A wrapper keeps the run a single flex item, so parents with a gap do not
  // split "Our" into "O" + ring + "r".
  const run = document.createElement('span');
  run.className = 'gl-run';
  run.dataset.raw = node.nodeValue;
  run.appendChild(frag);
  node.parentNode.replaceChild(run, node);
}

function fluxUndo() {
  document.querySelectorAll('.gl-run[data-raw]').forEach((run) => {
    run.replaceWith(document.createTextNode(run.dataset.raw));
  });
}

function fluxText(root) {
  if (!root || root.nodeType !== 1) return;
  if (FLUX_SKIP.has(root.nodeName) || (root.closest && root.closest('[data-flux-off]'))) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentNode;
      if (!parent || FLUX_SKIP.has(parent.nodeName)) return NodeFilter.FILTER_REJECT;
      if (parent.closest && (parent.closest('.gl-u') || parent.closest('[data-flux-off]'))) return NodeFilter.FILTER_REJECT;
      return /[aAuU]/.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }
  });
  const hits = [];
  while (walker.nextNode()) hits.push(walker.currentNode);
  hits.forEach(fluxRewrite);
}

function initFluxPlaceholders() {
  $$('.search-wrap input[placeholder], .search-form input[placeholder]').forEach((input) => {
    const text = input.placeholder;
    if (!text || input.dataset.phDone) return;
    input.dataset.phDone = '1';
    if (!/[aAuU]/.test(text)) return;
    if (!input.getAttribute('aria-label')) input.setAttribute('aria-label', text);
    input.setAttribute('placeholder', ' ');
    const src = document.createElement('span');
    src.textContent = text;
    fluxText(src);
    const ph = document.createElement('span');
    ph.className = 'flux-ph';
    ph.dataset.fluxOff = '';
    ph.setAttribute('aria-hidden', 'true');
    ph.innerHTML = src.innerHTML;
    (input.parentElement || input).appendChild(ph);
    const sync = () => { ph.classList.toggle('off', !!input.value); };
    ['input', 'change', 'focus', 'blur', 'keyup'].forEach((ev) => input.addEventListener(ev, sync));
    sync();
  });
}

let LETTERING_OBS = null;

// The house lettering rewrites text, so it has to be switchable: off puts the
// original characters back and stops the observer that would redo them.
function setLettering(on) {
  document.documentElement.dataset.lettering = on ? 'on' : 'off';
  if (!on) {
    if (LETTERING_OBS) { LETTERING_OBS.disconnect(); LETTERING_OBS = null; }
    fluxUndo();
    return;
  }
  if (!LETTERING_OBS) initLettering();
}

function initLettering() {
  if (LETTERING_OBS || SETTINGS.lettering === 'off') return;
  const dirty = new Set();
  let queued = false;
  const flush = () => {
    queued = false;
    dirty.forEach((el) => { if (el && el.isConnected) fluxText(el); });
    dirty.clear();
    initFluxPlaceholders();
    cloakTitles();
  };
  LETTERING_OBS = new MutationObserver((records) => {
    records.forEach((rec) => {
      if (rec.type === 'characterData') { if (rec.target.parentNode) dirty.add(rec.target.parentNode); return; }
      rec.addedNodes.forEach((node) => {
        if (node.nodeType === 1) dirty.add(node);
        else if (node.nodeType === 3 && node.parentNode) dirty.add(node.parentNode);
      });
    });
    if (queued || !dirty.size) return;
    queued = true;
    requestAnimationFrame(flush);
  });
  LETTERING_OBS.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  fluxText(document.body);
  fluxText(document.head);
  initFluxPlaceholders();
}

/* ---- launch screen: run the site at about:blank or as a blob: ------------ */
function launchDoc(mode) {
  // a launched tab has no hash of its own, so the page it should open rides along
  const mark = '<script>window.__FLUX_LAUNCHED=' + JSON.stringify(mode) +
    ';window.__FLUX_ROUTE=' + JSON.stringify(currentHash() || '') + ';<\/script>';
  return launchShell().replace(/<head([^>]*)>/i, (m) => m + mark);
}

function stayHere() {
  const box = $('#launch');
  if (box) box.hidden = true;
  document.body.classList.remove('launching');
}

function launchInto(mode) {
  const note = $('#launchNote');
  const doc = launchDoc(mode);
  let win = null;
  try {
    if (mode === 'blob') {
      win = window.open(URL.createObjectURL(new Blob([doc], { type: 'text/html' })), '_blank');
    } else {
      win = window.open('about:blank', '_blank');
      if (win) { win.document.open(); win.document.write(doc); win.document.close(); }
    }
  } catch (err) { win = null; }
  if (!win) {
    if (note) note.innerHTML = 'popup blocked \u2014 <a data-stay>stay in this tab</a> instead';
    const stay = note && note.querySelector('[data-stay]');
    if (stay) stay.onclick = stayHere;
    return;
  }
  if (note) note.textContent = (mode === 'blob' ? 'opened as a blob tab' : 'opened at about:blank') + ' \u2014 this one can be closed';
}

function initLaunch() {
  const box = $('#launch');
  if (!box) return;
  if (window.__FLUX_LAUNCHED) { box.remove(); return; }
  // a tab opened by "open in new tab" is already the detached view; gating it
  // would ask for a launch mode and then open yet another tab
  if (parseRoute().q.get('detached') === '1') { box.remove(); document.body.classList.remove('launching'); return; }
  box.hidden = false;
  document.body.classList.add('launching');
  $$('[data-launch]', box).forEach((btn) => { btn.onclick = () => launchInto(btn.dataset.launch); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); stayHere(); } });
}

function boot() {
  renderXmasScene();
  useThemeCache();
  applySettings();
  if (SETTINGS.packOnStart !== 'off') refreshThemePack();
  initBgField();
  initLettering();
  initBgParallax();
  initCardTilt();
  musBoot();
  renderDock();
  initLaunch();
  const last = SETTINGS.remember ? store.get('last', null) : null;
  const target = (last && last.hash) || '#/' + (SETTINGS.landing || 'home');
  if (window.__FLUX_LAUNCHED) LAUNCH_ROUTE = window.__FLUX_ROUTE || target;
  else if (!location.hash) location.replace(target);
  render();
  bootMs = Math.round(performance.now());
}
window.addEventListener('hashchange', render);
window.addEventListener('pagehide', () => {
  if (!SETTINGS.clearExit) return;
  try {
    localStorage.setItem(PREFIX + 'pendingWipe', '1');
    sessionStorage.setItem(PREFIX + 'exiting', '1');
  } catch (e) {}
});
window.addEventListener('keydown', (e) => {
  if (panicOn) {
    if (panicHotkey(e)) { e.preventDefault(); setPanic(false); }
    return;
  }
  if (SETTINGS.panic && panicHotkey(e)) { e.preventDefault(); setPanic(true); return; }
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
    e.preventDefault();
    if (PAL.open) closePalette(); else openPalette();
    return;
  }
  if (PAL.open) {
    if (e.key === 'Escape') { e.preventDefault(); closePalette(); }
    return;
  }
  if (e.key === 'Escape') { closeModal(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  if (e.target.matches('input, textarea, select') || document.querySelector('.modal-backdrop')) return;
  if (e.target instanceof Element && e.target.closest('[data-seek]') &&
      (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    e.preventDefault();
    musSeekBy(e.key === 'ArrowRight' ? 5 : -5);
    return;
  }
  if (!musOnPage() && musOnHome() && (e.key === ' ' || e.code === 'Space')) {
    e.preventDefault();
    return musToggle();
  }
  if (musOnPage()) {
    if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); musToggle(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); musSeekBy(-5); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); musSeekBy(5); }
    else if (e.key === 'n') { e.preventDefault(); musNext(false); }
    else if (e.key === 'p') { e.preventDefault(); musPrev(); }
    else if (e.key === 'm') { e.preventDefault(); musSetMuted(!MUSIC.muted); }
  }
});
/* ================= command palette ================= */
const PAL = { open: false, items: [], at: 0, lastFocus: null };

function palScore(needle, haystack) {
  const hay = haystack.toLowerCase();
  let at = 0, score = 0, streak = 0;
  for (const ch of needle) {
    const hit = hay.indexOf(ch, at);
    if (hit < 0) return 0;
    streak = hit === at ? streak + 1 : 1;
    score += 1 + streak * 0.5 + (hit === 0 ? 2 : 0);
    at = hit + 1;
  }
  return score - Math.max(0, hay.length - needle.length) * 0.01;
}

function palEntries() {
  const out = [];
  const push = (label, kind, hint, run) => out.push({ label, kind, hint: hint || '', run });
  NAV.forEach((n) => push(n.label, 'page', n.hash.replace('#/', '') || 'home', () => goHash(n.hash)));
  SET_SECTIONS.forEach(([id, name]) => push(name, 'setting', 'settings', () => goHash('#/settings?tab=' + id)));
  CONFIG.stashes.forEach((st) => push(st.name, 'stash', (STASH_COUNTS[st.id] || '') + ' games', () => goHash('#/stash/' + st.id)));
  themesAll().forEach((t) => push(t.name, 'theme', SETTINGS.theme === t.id ? 'current' : 'apply',
    () => {
      SETTINGS.theme = t.id;
      SETTINGS.themePicked = true;
      saveSettings();
      applySettings();
      toast('THEME: ' + String(t.name).toUpperCase());
    }));
  const flip = (key) => {
    SETTINGS[key] = SETTINGS[key] === 'on' ? 'off' : 'on';
    saveSettings();
    applySettings();
    toast(key.toUpperCase() + ': ' + (SETTINGS[key] === 'on' ? 'ON' : 'OFF'));
  };
  push('Toggle house lettering', 'action', SETTINGS.lettering === 'off' ? 'off' : 'on', () => flip('lettering'));
  push('Toggle reduce motion', 'action', reduceMotionOn() ? 'on' : 'off', () => flip('reduce'));
  push('Toggle boost contrast', 'action', contrastBoost() ? 'on' : 'off', () => { SETTINGS.contrast = contrastBoost() ? 'off' : 'on'; saveSettings(); applySettings(); toast('CONTRAST: ' + (contrastBoost() ? 'BOOSTED' : 'THEME DEFAULT')); });
  push('Use plain type', 'action', SETTINGS.typepair === 'plain' ? 'current' : 'inter only', () => { SETTINGS.typepair = 'plain'; saveSettings(); applySettings(); toast('TYPE: PLAIN'); });
  push('Save a profile backup', 'action', 'json', () => { profileExport(); toast('PROFILE SAVED'); });
  push('Changelogs', 'action', CONFIG.version, openChangelog);
  push('Clear stash cache', 'action', 'keeps saves', () => {
    store.keys().filter((k) => k.startsWith('st4.cache.')).forEach((k) => localStorage.removeItem(k));
    STASH_MEM.clear();
    toast('STASH CACHE CLEARED');
  });
  push('Panic now', 'action', 'decoy page', () => setPanic(true));
  return out;
}

function palMatch(query) {
  const raw = String(query || '').trim();
  const needle = raw.toLowerCase();
  const rows = palEntries();
  if (raw.length > 1) {
    rows.push({
      label: 'Search music for “' + raw + '”', kind: 'music', hint: 'audius',
      run: () => { MUSIC.query = raw; goHash('#/music'); setTimeout(() => musSearch(raw), 80); }
    });
    rows.push({
      label: 'Search YouTube for “' + raw + '”', kind: 'page', hint: 'opens youtube',
      run: () => {
        goHash('#/youtube');
        setTimeout(() => {
          const q = $('#ttQuery');
          const form = $('#ttForm');
          if (!q || !form) return;
          q.value = raw;
          if (form.requestSubmit) form.requestSubmit();
          else form.dispatchEvent(new Event('submit'));
        }, 260);
      }
    });
  }
  if (!needle) return rows.slice(0, 40);
  return rows
    .map((row) => ({ row, score: palScore(needle, row.label + ' ' + row.kind + ' ' + row.hint) }))
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 40)
    .map((hit) => hit.row);
}

function palPaint() {
  const list = $('#palList');
  const input = $('#palInput');
  if (!list || !input) return;
  PAL.items = palMatch(input.value);
  if (PAL.at > PAL.items.length - 1) PAL.at = Math.max(0, PAL.items.length - 1);
  if (!PAL.items.length) {
    list.innerHTML = `<div class="pal-empty">nothing matches “${esc(input.value)}”</div>`;
    return;
  }
  list.innerHTML = PAL.items.map((it, i) => `<button class="pal-row" role="option" data-pal-at="${i}" aria-selected="${i === PAL.at}">
      <span class="pal-kind">${esc(it.kind)}</span><span>${esc(it.label)}</span>${it.hint ? `<small>${esc(it.hint)}</small>` : ''}
    </button>`).join('');
}

function palScroll() {
  const list = $('#palList');
  const row = list && list.children[PAL.at];
  if (row && row.scrollIntoView) row.scrollIntoView({ block: 'nearest' });
}

function palRun(index) {
  const item = PAL.items[index];
  if (!item) return;
  closePalette();
  try { item.run(); } catch (err) { toast('THAT DID NOT WORK', 'err'); }
}

function initPalette() {
  if ($('#pal')) return;
  const el = document.createElement('div');
  el.id = 'pal';
  el.hidden = true;
  el.innerHTML = `
    <div class="pal-scrim" data-pal-close></div>
    <div class="pal-box" role="dialog" aria-modal="true" aria-label="Search everything">
      <div class="pal-field">
        ${icon('search')}
        <input id="palInput" type="text" role="combobox" aria-expanded="true" aria-controls="palList" aria-autocomplete="list"
          autocomplete="off" spellcheck="false" placeholder="Jump to a page, game, theme, setting or action">
        <kbd>esc</kbd>
      </div>
      <div id="palList" class="pal-list" role="listbox" aria-label="Matches"></div>
      <div class="pal-foot">
        <span><kbd>↑</kbd> <kbd>↓</kbd> move</span>
        <span><kbd>↵</kbd> open</span>
        <span><kbd>ctrl</kbd> <kbd>k</kbd> anywhere</span>
      </div>
    </div>`;
  document.body.appendChild(el);

  const input = $('#palInput');
  const list = $('#palList');
  input.addEventListener('input', () => { PAL.at = 0; palPaint(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      PAL.at = e.key === 'ArrowDown'
        ? Math.min(PAL.at + 1, PAL.items.length - 1)
        : Math.max(PAL.at - 1, 0);
      palPaint();
      palScroll();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      palRun(PAL.at);
    }
  });
  list.addEventListener('click', (e) => {
    const row = e.target.closest('[data-pal-at]');
    if (row) palRun(Number(row.dataset.palAt));
  });
  list.addEventListener('pointerover', (e) => {
    const row = e.target.closest('[data-pal-at]');
    if (!row) return;
    PAL.at = Number(row.dataset.palAt);
    [...list.children].forEach((child, i) => {
      if (child.setAttribute) child.setAttribute('aria-selected', String(i === PAL.at));
    });
  });
  el.addEventListener('click', (e) => { if (e.target.closest('[data-pal-close]')) closePalette(); });

  // one delegated listener, because the dock is re-rendered on every settings change
  document.addEventListener('click', (e) => {
    const opener = e.target.closest && e.target.closest('[data-pal-open]');
    if (opener) { e.preventDefault(); openPalette(); }
  });
}

function openPalette() {
  initPalette();
  const el = $('#pal');
  const input = $('#palInput');
  if (!el || !input) return;
  PAL.open = true;
  PAL.at = 0;
  PAL.lastFocus = document.activeElement;
  input.value = '';
  el.hidden = false;
  palPaint();
  input.focus();
}

function closePalette() {
  const el = $('#pal');
  if (!el || el.hidden) return;
  PAL.open = false;
  el.hidden = true;
  if (PAL.lastFocus && PAL.lastFocus.focus && PAL.lastFocus.isConnected) PAL.lastFocus.focus();
}

// Second line of defence: after every render, strip the shapes that could turn
// authored content into running code. Runs on a 120ms debounce, so it is a net
// for what persists, not a real-time block.
const SAFE_HANDLERS = new Set(['this.remove()', 'this.parentNode.remove()']);
const HANDLER_SEL = '[onclick],[onerror],[onload],[onsubmit],[onmouseover],[onmouseout],[onfocus],[onblur],[onkeydown],[onkeyup],[oninput],[onchange],[onpointerdown]';

function hardenDom(root) {
  const scope = root && root.querySelectorAll ? root : document;
  scope.querySelectorAll('a[href],area[href]').forEach((el) => {
    if (BAD_VALUE.test(el.getAttribute('href') || '')) el.removeAttribute('href');
    if (el.getAttribute('target') === '_blank' && !/(^|\s)noopener/.test(el.getAttribute('rel') || '')) {
      el.setAttribute('rel', 'noopener noreferrer');
    }
  });
  scope.querySelectorAll('iframe[src],object[data],embed[src]').forEach((el) => {
    const value = el.getAttribute('src') || el.getAttribute('data') || '';
    if (!BAD_VALUE.test(value)) return;
    el.removeAttribute(value === el.getAttribute('data') ? 'data' : 'src');
  });
  scope.querySelectorAll('img[src],source[src],video[src],audio[src],link[href]').forEach((el) => {
    const value = el.getAttribute('src') || el.getAttribute('href') || '';
    if (!BAD_VALUE.test(value)) return;
    if (el.nodeName === 'IMG' && /^data:image\//i.test(value)) return;
    el.removeAttribute(el.hasAttribute('src') ? 'src' : 'href');
  });
  scope.querySelectorAll(HANDLER_SEL).forEach((el) => {
    for (const attr of [...el.attributes]) {
      if (!/^on/i.test(attr.name)) continue;
      if (SAFE_HANDLERS.has(attr.value.replace(/\s+/g, ' ').trim())) continue;
      el.removeAttribute(attr.name);
    }
  });
}

// Icon-only buttons take their accessible name from the tooltip they already
// carry. The DOM is rebuilt on every render, so this only looks at new nodes.
function syncA11yLabels(root) {
  const scope = root && root.querySelectorAll ? root : document;
  scope.querySelectorAll('button, a[href], [role="button"]').forEach((el) => {
    if (el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby')) return;
    if ((el.textContent || '').trim()) return;
    const name = el.getAttribute('title') || el.dataset.realTitle || el.dataset.label;
    if (name) el.setAttribute('aria-label', name);
  });
}

let a11yTimer = 0;
function queueA11yLabels() {
  if (a11yTimer) return;
  a11yTimer = setTimeout(() => {
    a11yTimer = 0;
    syncA11yLabels(document);
    hardenDom(document);
  }, 120);
}

new MutationObserver((records) => {
  for (const record of records) {
    for (const node of record.addedNodes) {
      if (node.nodeType === 1) { queueA11yLabels(); return; }
    }
  }
}).observe(document.body, { childList: true, subtree: true });

const REDUCE_MQ = window.matchMedia('(prefers-reduced-motion: reduce)');
if (REDUCE_MQ.addEventListener) REDUCE_MQ.addEventListener('change', () => applySettings());

boot();
syncA11yLabels(document);
hardenDom(document);

