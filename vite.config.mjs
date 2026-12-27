import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';

const PAYLOAD = readFileSync(new URL('./src/data/fmhy-payload.txt', import.meta.url), 'utf8').trim();

export default defineConfig({
  root: 'src',
  publicDir: false,
  esbuild: false,
  plugins: [
    {
      // The wiki payload is 550 KB of base64 that has to sit in the DOM, not in the
      // JS bundle: the launch copy clones the document. Injected here for
      // `npm run dev`; scripts/build.mjs splices the same tag into the built file.
      name: 'fluxus-payload',
      apply: 'serve',
      transformIndexHtml: (html) =>
        html.replace('<!--FMHY_PAYLOAD-->', `<script type="text/plain" id="fmhy-payload">${PAYLOAD}</script>`),
    },
  ],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    // The artifact stays readable: no minifying, so a diff of index.html means something.
    minify: false,
    target: 'es2020',
    cssCodeSplit: false,
    modulePreload: false,
    assetsInlineLimit: 100000000,
    rollupOptions: {
      // The app was written as a classic script (sloppy mode). Until it is strict-clean
      // this keeps the bundle's semantics identical to the single file it came from.
      output: { format: 'iife', strict: false },
    },
  },
});
