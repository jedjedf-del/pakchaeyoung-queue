self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.mode !== 'navigate' || request.method !== 'GET') return;
  if (!request.url.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(request).catch(() => new Response(
    '<!doctype html><html lang="th"><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>ออฟไลน์ | พัคแชยอง Hair Studio</title>' +
    '<body style="margin:2rem;background:#141311;color:#f8f4ec;font:1rem system-ui">' +
    '<h1>ยังเชื่อมต่อไม่ได้</h1><p>เชื่อมต่ออินเทอร์เน็ตแล้วลองเปิดอีกครั้ง เพื่อดูคิวล่าสุด</p>' +
    '<a href="" style="color:#edc77c">ลองอีกครั้ง</a></body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
  )));
});
