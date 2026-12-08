/* TelePulse · 远脉 Service Worker — 网络优先（沿用 RehabPulse / SafePulse-K）：在线拿最新代码，断网回退缓存
   与姊妹站 RehabPulse 同在 yangyi92695016-ux.github.io 源下，缓存空间共享：
   这里只清理自己的 tp-* 旧版本缓存，不动其他站点的缓存。 */
const CACHE = "tp-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./assets/css/style.css",
  "./assets/css/extra.css",
  "./assets/css/rehab.css",
  "./assets/css/tele.css",
  "./assets/js/i18n.js",
  "./assets/js/i18n-tele.js",
  "./assets/js/util.js",
  "./assets/js/rehab-data.js",
  "./assets/js/anim.js",
  "./assets/js/pose-engine.js",
  "./assets/js/pose-ai.js",
  "./assets/js/pose-demo.js",
  "./assets/js/data.js",
  "./assets/js/heart.js",
  "./assets/js/store.js",
  "./assets/js/charts.js",
  "./assets/js/qr.js",
  "./assets/js/share.js",
  "./assets/js/signal.js",
  "./assets/js/rtc.js",
  "./assets/js/patient-agent.js",
  "./assets/js/trainer.js",
  "./assets/js/rom.js",
  "./assets/js/assess.js",
  "./assets/js/live.js",
  "./assets/js/patient.js",
  "./assets/js/therapist.js",
  "./assets/js/rx.js",
  "./assets/js/check.js",
  "./assets/js/app.js",
  "./assets/vendor/mediapipe/vision_bundle.js",
  "./assets/vendor/mediapipe/wasm/vision_wasm_internal.js"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    /* tp-models-* 是页面自己维护的 AI 模型缓存，不随版本清除；非 tp- 开头的缓存属于同源的其他站点，不碰 */
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("tp-") && k !== CACHE && !k.startsWith("tp-models")).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  if (req.headers.has("range")) return;
  /* AI 运行库 / 模型（5–15MB）由页面自己下载、核对完整性并缓存（tp-models），不经这里转发 */
  if (/\/assets\/vendor\/.+\.(wasm|task|tflite)$/i.test(url.pathname)) return;
  /* 非导航请求向服务器重新验证（未改动时只回 304），避免浏览器 HTTP 缓存里的旧脚本盖过新版本 */
  const net = req.mode === "navigate" ? fetch(req) : fetch(new Request(req, { cache: "no-cache" }));
  e.respondWith(
    net.then(res => {
      if (res && res.ok && res.type === "basic") {
        const copy = res.clone();
        const put = caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        try { e.waitUntil(put); } catch (err) {}
      }
      return res;
    }).catch(() => caches.match(req).then(hit => hit || caches.match("./index.html")))
  );
});
