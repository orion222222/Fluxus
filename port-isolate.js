/* Service worker for port.html only. Hosts that ignore _headers, such as GitHub
   Pages, serve that page without the isolation headers shared-memory games need,
   so this adds the same two headers to it in the browser. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.type === 'opaqueredirect' || !r.ok) return r;
    const headers = new Headers(r.headers);
    headers.set('Cross-Origin-Opener-Policy', 'same-origin');
    headers.set('Cross-Origin-Embedder-Policy', 'credentialless');
    return new Response(r.body, { status: r.status, statusText: r.statusText, headers });
  }));
});
