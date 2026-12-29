/* Beam works offline: this keeps a copy of everything /beam/ needs.
 * It lives at the site root only so it can also catch the short link that color codes carry
 * (7josh.com/B); every other page on the site is left alone. */
var CACHE = 'beam-v17';
var FILES = [
  '/beam/', '/beam/beam.js', '/beam/rq.wasm', '/beam/turbo.js', '/beam/worker.js', '/beam/color.wasm', '/beam/sound.js', '/beam/audio.js', '/beam/mic.js',
  '/beam/beam.css', '/fonts/martian-mono.woff2',
  '/beam/core.js', '/beam/ui.js', '/beam/send.js', '/beam/receive.js', '/beam/audio-mode.js', '/beam/start.js',
  '/beam/vendor/qrcode.js', '/beam/vendor/zxing-reader.js', '/beam/vendor/zxing_reader.wasm', '/beam/vendor/fzstd.js',
  '/beam/vendor/zstd.js', '/beam/vendor/zstd.wasm',
  '/beam/manifest.webmanifest', '/beam/icon-192.png', '/beam/icon-512.png', '/beam/icon-180.png', '/beam/icon-maskable.png',
  '/favicon.svg'
];
var FONTS = 'https://api.fontshare.com/v2/css?f[]=tanker@400&f[]=switzer@400,500,600&display=swap';

function isFont(f) { return /\.woff2?$/.test(f); }
function fresh(f) { return new Request(f, { cache: 'reload' }); }
// The fonts in FILES, the stylesheet, and the font files the stylesheet names (so the page looks the
// same offline from the first visit on). Whatever fails is skipped; nothing here can fail the install,
// or hold it up for more than 10 seconds.
function saveFonts(c) {
  function skip() {}
  var css = fetch(FONTS).then(function (r) {
    if (!r.ok) return;
    return Promise.all([c.put(FONTS, r.clone()), r.text().then(function (t) {
      var urls = (t.match(/url\(['"]?[^'")]+\.woff2['"]?\)/g) || []).map(function (u) { return new URL(u.replace(/^url\(['"]?|['"]?\)$/g, ''), FONTS).href; });
      return Promise.all(urls.filter(function (u, i) { return urls.indexOf(u) === i && ours(new URL(u)); }).map(function (u) { return c.add(u).catch(skip); }));
    })]);
  }).catch(skip);
  var own = FILES.filter(isFont).map(function (f) { return c.add(fresh(f)).catch(skip); });
  return Promise.race([Promise.all(own.concat(css)).catch(skip), new Promise(function (res) { setTimeout(res, 10000); })]);
}
self.addEventListener('install', function (e) {
  // All of Beam's own files or nothing: if any fails to download, this version doesn't install and
  // the previous, complete copy keeps working offline. Fonts are optional, the page has fallbacks.
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES.filter(function (f) { return !isFont(f); }).map(fresh)).then(function () { return saveFonts(c); });
  }).then(function () { return self.skipWaiting(); }).catch(function (err) {
    return caches.delete(CACHE).then(function () { throw err; }); // leave no half-filled cache behind
  }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('beam-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function ours(url) {
  if (url.origin === self.location.origin) {
    var p = url.pathname;
    return p.indexOf('/beam/') === 0 || p === '/beam' || p === '/B' || p === '/B/' || p === '/favicon.svg' || p === '/fonts/martian-mono.woff2';
  }
  return url.host === 'api.fontshare.com' || url.host === 'cdn.fontshare.com';
}
// Online: always the latest files (and refresh the copy). Offline or too slow: the copy.
function networkFirst(req, key) {
  // Beam's own files are the same whatever follows the "?"; for the fonts, that part says which ones
  var same = { ignoreSearch: new URL(req.url).origin === self.location.origin };
  return caches.open(CACHE).then(function (c) {
    var net = fetch(req).then(function (r) {
      if (r && (r.ok || r.type === 'opaque')) c.put(key || req, r.clone());
      return r;
    });
    var timer;
    var slow = new Promise(function (res) { timer = setTimeout(res, 4000); }).then(function () { return c.match(key || req, same); });
    return Promise.race([net.catch(function () { return null; }), slow]).then(function (r) {
      clearTimeout(timer);
      return r || c.match(key || req, same).then(function (m) { return m || net; });
    });
  });
}
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (!ours(url)) return;
  if (url.origin === self.location.origin && (url.pathname === '/B' || url.pathname === '/B/')) {
    e.respondWith(Response.redirect('/beam/#r', 302)); // the short link on color codes: open the receiver
    return;
  }
  if (url.host === 'cdn.fontshare.com' || isFont(url.pathname)) { // font files never change: copy first
    e.respondWith(caches.open(CACHE).then(function (c) {
      return c.match(req).then(function (m) { return m || fetch(req).then(function (r) { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }); });
    }));
    return;
  }
  var key = req.mode === 'navigate' && url.pathname.indexOf('/beam') === 0 ? '/beam/' : null;
  e.respondWith(networkFirst(req, key));
});
