// Builds the single-file artifact.
//
// vite compiles src/ into dist/ (plain files), then this script folds the emitted
// CSS and JS back into the HTML by hand. Doing the inlining here instead of in a
// plugin keeps the artifact's exact shape under our control: no module loader, no
// preload links, and every `</script` inside the code escaped so the parser cannot
// end an inline block early.
import { readFileSync, writeFileSync, rmSync, copyFileSync, mkdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { build } from 'vite';

const dir = new URL('../', import.meta.url);
const dist = new URL('dist/', dir);
const payload = readFileSync(new URL('src/data/fmhy-payload.txt', dir), 'utf8').trim();

await build({ configFile: new URL('vite.config.mjs', dir).pathname, logLevel: 'warn' });

let html = readFileSync(new URL('index.html', dist), 'utf8');

html = html.replace(/<link[^>]+rel="stylesheet"[^>]*>/gi, (tag) => {
  const href = /href="([^"]+)"/.exec(tag);
  if (!href) throw new Error('stylesheet link without href: ' + tag);
  // Remote stylesheets (the font CDN) are not ours to inline.
  if (/^[a-z]+:|^\/\//i.test(href[1])) return tag;
  const css = readFileSync(new URL('.' + href[1], dist), 'utf8');
  return `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`;
});

const scriptTag = /<script[^>]*\ssrc="([^"]+)"[^>]*><\/script>/i.exec(html);
if (!scriptTag) throw new Error('no entry script in the vite output');
const appScript = `<script>${readFileSync(new URL('.' + scriptTag[1], dist), 'utf8').replace(/<\/script/gi, '<\\/script')}</script>`;

// Vite hoists the entry script into <head>. A module there would still be deferred,
// but the artifact ships a classic script, which would run before the page has a
// body — so it goes back to where the source template had it: last in the document.
html = html.replace(scriptTag[0], '');
const bodyEnd = html.lastIndexOf('</body>');
html = html.slice(0, bodyEnd) + appScript + '\n' + html.slice(bodyEnd);

if (!html.includes('<!--FMHY_PAYLOAD-->')) throw new Error('build lost the payload placeholder');
html = html.replace('<!--FMHY_PAYLOAD-->', `<script type="text/plain" id="fmhy-payload">${payload}</script>`);

const problems = [];
if (!html.includes('id="fmhy-payload"')) problems.push('payload missing');
if (!/<style>[\s\S]{1000,}<\/style>/.test(html)) problems.push('styles were not inlined');
if (!/<script>[\s\S]{100000,}<\/script>/.test(html)) problems.push('script was not inlined');
if (html.indexOf('<script>') < html.indexOf('</head>')) problems.push('the app script ended up in <head>');
if (/\s(src|href)="\/?assets\//.test(html)) problems.push('an external asset reference survived');
if (html.length < 1_000_000) problems.push('artifact is suspiciously small');
if (problems.length) throw new Error('single file is incomplete: ' + problems.join(', '));

rmSync(new URL('assets/', dist), { recursive: true, force: true });
writeFileSync(new URL('index.html', dist), html);

// The self-hosted TypeType build is a real file, not part of the single artifact:
// it is 3 MB of base64 the page would otherwise carry for a tab nobody opened.
mkdirSync(new URL('.', dist), { recursive: true });
copyFileSync(new URL('src/assets/typetype.svg', dir), new URL('typetype.svg', dist));
writeFileSync(new URL('index.html', dir), html);

// The TypeType client as a page of its own, unpacked from the copy in typetype.svg.
//
// Served as a real document rather than inside a blob frame, because a blob cannot
// navigate: the client builds its links from location.pathname, which in a blob is
// the object URL's UUID, so every click left the app and came back as a request for
// a path that does not exist. On a real path the links become same-path hash changes.
//
// That only holds with hash routing on, which the client enables for any protocol
// that is not http(s). One token turns it on here: a_=!0 instead of a_=!i_. The
// guard below fails the build loudly if a future client renames the check, which is
// better than shipping a tab whose links quietly reload it.
const svg = readFileSync(new URL('src/assets/typetype.svg', dir), 'utf8');
const packed = /<script[^>]*id="pack"[^>]*>([A-Za-z0-9+/=\s]+)<\/script>/.exec(svg);
if (!packed) throw new Error('typetype.svg carries no payload');
const PATH_MODE = 'i_=$ie.has(window.location.protocol),a_=!i_,o_=';
let client = gunzipSync(Buffer.from(packed[1].replace(/\s+/g, ''), 'base64')).toString('utf8');
if (client.split(PATH_MODE).length !== 2) throw new Error('client router check moved, hash patch no longer applies');
client = client.replace(PATH_MODE, 'i_=$ie.has(window.location.protocol),a_=!0,o_=');
if (client.length < 5_000_000) throw new Error('client payload did not unpack');
writeFileSync(new URL('typetype.html', dist), client);

console.log(`index.html  ${(html.length / 1e6).toFixed(2)} MB  (one file, nothing external)`);
console.log(`typetype.html  ${(client.length / 1e6).toFixed(2)} MB  (the client, hash routed)`);
