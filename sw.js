/* pv-live/sw.js —— 【2026-10-06 临时自毁桩】
   背景：这个 WebView 里 SW 的 Cache API 会卡住（caches.open/match 永不 settle），导致 ① 样式表卡住整页
   （见 data/pane_cordis.css 那次）② 窗格头像 <img src=data/hx/pet/NNNN.webp> 全部解码成 0x0（cap_142 实测
   imgsOk=["3408.webp:0x0!"]、pet.natural=null）—— 用户报的「2:21-2:23 头像丢失」就是这个。
   所以先把 SW 换成自毁桩：装上下一次导航就不再拦截任何请求，素材直接走本机服务器。
   完整版留在 sw_full.js（含 1.2s 兜底 + VER=v5），等确认 WebView 的 Cache API 可用再启用。 */
var VER = 'pv-assets-v5-kill';
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(Promise.all([
    (self.registration && self.registration.unregister) ? self.registration.unregister() : Promise.resolve(),
    (self.caches && caches.keys) ? caches.keys().then(function (ks) {
      return Promise.all(ks.map(function (k) { return caches.delete(k); }));
    }) : Promise.resolve()
  ]).catch(function () {}));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
/* 不做任何 fetch 拦截 */