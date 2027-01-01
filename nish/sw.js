// Turon Gold veb-ilova (iPhone) service worker.
// 1) <scope>tgfs/… — foydalanuvchi fayllari (loyihalar, rasmlar, ovozlar, videolar) brauzer xotirasidan beriladi;
//    video/audio uchun Range (qism-qism o'qish) qo'llanadi — iPhone Safari busiz videoni o'ynatmaydi.
// 2) Dastur fayllari (Videora 8.9.51): xotirada bo'lsa — darhol xotiradan (bo'lim tez ochiladi), shu payt internetdan yangisi
//    olinib xotira yangilanadi (keyingi ochilishda yangi versiya; fayl 1 soatdan eski bo'lsa). Xotirada yo'q bo'lsa — internetdan.
//    Paket yangilansa APP nomi o'zgaradi — eski xotira o'chiriladi.
var APP = "nish-app-2.0.72-v4", FILES = "nish-files";
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf("nish-app-") === 0 && x !== APP; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); }));
});
function ranged(req, res) {
  var h = req.headers.get("range"); if (!h) return res;
  return res.blob().then(function (b) {
    var m = /bytes=(\d*)-(\d*)/.exec(h), size = b.size, s, e;
    if (!m) return new Response(b, { status: 200, headers: res.headers });
    if (m[1] === "") { s = Math.max(0, size - (+m[2] || 0)); e = size - 1; } else { s = +m[1]; e = m[2] === "" ? size - 1 : Math.min(+m[2], size - 1); }
    if (s >= size || s > e) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
    return new Response(b.slice(s, e + 1), { status: 206, headers: { "Content-Type": res.headers.get("Content-Type") || "application/octet-stream", "Content-Range": "bytes " + s + "-" + e + "/" + size, "Content-Length": String(e - s + 1), "Accept-Ranges": "bytes" } });
  });
}
self.addEventListener("fetch", function (e) {
  var req = e.request; if (req.method !== "GET") return;
  var url = new URL(req.url); if (url.origin !== location.origin) return;
  var scope = self.registration.scope;
  if (req.url.indexOf(scope + "tgfs/") === 0) {
    var key = url.origin + url.pathname;
    e.respondWith(caches.open(FILES).then(function (c) { return c.match(key); }).then(function (r) { return r ? ranged(req, r) : new Response("Topilmadi", { status: 404 }); }));
    return;
  }
  if (req.headers.get("range")) return;
  e.respondWith(caches.open(APP).then(function (c) {
    return c.match(req, { ignoreSearch: false }).then(function (hit) {
      var net = function () { return fetch(req).then(function (res) { if (res.ok && res.status === 200) c.put(req, res.clone()); return res; }); };
      if (hit) { var d = Date.parse(hit.headers.get("date") || "") || 0; if (Date.now() - d > 3600000) e.waitUntil(net().catch(function () {})); return hit; }
      return net().catch(function () { return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || new Response("Internet yo'q", { status: 503 }); }); });
    });
  }));
});
