/* 도율파더 DoyulFather 통합 허브 서비스워커
   — 원칙: network-first (캐시 고정 금지). 온라인이면 항상 네트워크가 최신 버전을 보여 주고,
     캐시는 오프라인일 때만 꺼내 쓰는 임시 백업이다. */
var CACHE_NAME = 'doyulfather-hub-20261228a';

self.addEventListener('install', function (event) {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) {
        return caches.delete(k);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  if (req.headers.has('range')) return;

  var isNav = req.mode === 'navigate' ||
    (req.headers.get('accept') || '').indexOf('text/html') !== -1;

  /* network-first: 네트워크를 먼저 시도하고, 성공 응답만 캐시에 살짝 백업한다. */
  var network = isNav ? fetch(req, { cache: 'no-cache' }) : fetch(req);

  event.respondWith(
    network.then(function (res) {
      if (res && res.ok && res.type === 'basic') {
        var copy;
        try { copy = res.clone(); } catch (e) { copy = null; }
        if (copy) {
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, copy).catch(function () {});
          }).catch(function () {});
        }
      }
      return res;
    }).catch(function () {
      /* 오프라인일 때만 캐시로 폴백 (온라인에서는 절대 먼저 보지 않음) */
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (isNav) {
          return new Response(
            '<!doctype html><html lang="ko"><head><meta charset="utf-8">' +
            '<meta name="viewport" content="width=device-width, initial-scale=1">' +
            '<meta name="color-scheme" content="light only">' +
            '<title>도율파더 DoyulFather | 오프라인</title>' +
            '<style>html{color-scheme:light only}body{margin:0;min-height:100vh;display:grid;place-items:center;' +
            'background:#FFFDF7;color:#4A331C;font-family:-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;text-align:center;padding:24px}' +
            'h1{font-size:18px;margin:0 0 8px}p{margin:0;font-size:14px;color:#6B4C2A}</style></head>' +
            '<body><div><h1>📡 지금은 오프라인 상태예요</h1>' +
            '<p>인터넷에 연결되면 도율파더 허브를 다시 열어 주세요.</p></div></body></html>',
            { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        }
        return Response.error();
      });
    })
  );
});
