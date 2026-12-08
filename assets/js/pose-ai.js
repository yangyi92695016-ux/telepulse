/* ============================================================
   TelePulse · 远脉 — 浏览器端 AI 姿态识别 + 画面来源 + 语音教练
   · MediaPipe Pose Landmarker Lite（33 个人体关键点，VIDEO 模式），运行库与模型随站点离线打包
   · 大文件可靠加载（字节数校验 + 本地模型缓存，断网可用）沿用 SafePulse-K 的实现
   · 画面来源：摄像头 / 本地视频文件；全部在本机浏览器内计算，画面不会上传
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const T = () => TP.I18N[TP.LANG.current] || TP.I18N.zh;
  const BASE = "assets/vendor/";
  const BIN = {
    "mediapipe/wasm/vision_wasm_internal.wasm": 14665716,
    "mediapipe/models/pose_landmarker_lite.task": 5777746
  };
  const BIN_CACHE = "tp-models-v1";

  /* 下载后核对字节数，完整的才使用并存入本地缓存；不完整则绕过缓存重新下载 */
  async function getBin(rel) {
    const url = new URL(BASE + rel, location.href).href, size = BIN[rel];
    const full = b => !size || b.byteLength === size;
    let store = null, last = null;
    try {
      store = await caches.open(BIN_CACHE);
      const hit = await store.match(url);
      if (hit) {
        const b = new Uint8Array(await hit.arrayBuffer());
        if (full(b)) return b;
        await store.delete(url);
      }
    } catch (e) { store = null; }
    for (const mode of ["default", "reload", "no-store"]) {
      try {
        const r = await fetch(url, { cache: mode });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const b = new Uint8Array(await r.arrayBuffer());
        if (full(b)) {
          if (store) store.put(url, new Response(b, { headers: { "Content-Type": "application/octet-stream" } })).catch(() => {});
          return b;
        }
        last = new Error("incomplete " + b.byteLength + "/" + size);
      } catch (e) { last = e; }
    }
    throw new Error(rel.split("/").pop() + ": " + (last && last.message || last));
  }
  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = () => rej(new Error("load " + src));
      document.head.appendChild(s);
    });
  }

  /* ---------- 模型懒加载（首次约 20MB，之后从本地缓存秒开） ---------- */
  const AI = { st: "idle", err: "", task: null, p: null, ms: 0, delegate: "", subs: new Set() };
  function emit() { AI.subs.forEach(f => { try { f(AI.st, AI.err); } catch (e) {} }); }
  function load() {
    if (AI.task) return Promise.resolve(AI.task);
    if (AI.p) return AI.p;
    if (location.protocol === "file:") {
      AI.st = "error"; AI.err = "file"; emit();
      return Promise.reject(new Error("file"));
    }
    AI.st = "loading"; AI.err = ""; emit();
    AI.p = (async () => {
      if (!window.Vision) await loadScript(BASE + "mediapipe/vision_bundle.js");
      const fs = await window.Vision.FilesetResolver.forVisionTasks(BASE + "mediapipe/wasm");
      if (/vision_wasm_internal\.wasm$/.test(String(fs.wasmBinaryPath))) {
        const wasm = await getBin("mediapipe/wasm/vision_wasm_internal.wasm");
        fs.wasmBinaryPath = URL.createObjectURL(new Blob([wasm], { type: "application/wasm" }));
      }
      const buf = await getBin("mediapipe/models/pose_landmarker_lite.task");
      const make = delegate => window.Vision.PoseLandmarker.createFromOptions(fs, {
        baseOptions: { modelAssetBuffer: buf.slice(), delegate },
        runningMode: "VIDEO", numPoses: 1,
        minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5
      });
      let t;
      try { t = await make("GPU"); AI.delegate = "GPU"; } catch (e) { t = await make("CPU"); AI.delegate = "CPU"; }
      AI.task = t; AI.st = "ready"; emit();
      return t;
    })().catch(e => { AI.st = "error"; AI.err = String(e && e.message || e); AI.p = null; emit(); throw e; });
    return AI.p;
  }

  /* 单帧推理：返回 { image, world } / { none: true } / null（未就绪） */
  let lastTs = 0;
  function detect(video) {
    if (!AI.task || !video || video.readyState < 2 || !video.videoWidth) return null;
    let ts = performance.now();
    if (ts <= lastTs) ts = lastTs + 1;
    lastTs = ts;
    const t0 = performance.now();
    let r;
    try { r = AI.task.detectForVideo(video, ts); } catch (e) { return null; }
    AI.ms = AI.ms ? AI.ms * 0.85 + (performance.now() - t0) * 0.15 : performance.now() - t0;
    if (!r || !r.landmarks || !r.landmarks.length) return { none: true };
    return { image: r.landmarks[0], world: r.worldLandmarks && r.worldLandmarks[0] };
  }

  /* ---------- 画面来源：摄像头 ---------- */
  const SRC = { stream: null, url: null };
  async function startCamera(video, deviceId) {
    stopSource(video);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const e = new Error("insecure"); e.code = "insecure"; throw e;
    }
    const v = { width: { ideal: 960 }, height: { ideal: 720 } };
    if (deviceId) v.deviceId = { exact: deviceId }; else v.facingMode = "user";
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ video: v, audio: false }); }
    catch (err) {
      const e = new Error(err && err.name || "camera");
      e.code = err && err.name === "NotAllowedError" ? "denied" : err && err.name === "NotFoundError" ? "nocam" : err && err.name === "NotReadableError" ? "busy" : "camera";
      throw e;
    }
    SRC.stream = stream;
    video.srcObject = stream; video.muted = true; video.playsInline = true;
    await video.play().catch(() => {});
    return stream;
  }
  /* 画面来源：本地视频文件（例如治疗师复盘患者的训练录像） */
  async function playFile(video, file) {
    stopSource(video);
    SRC.url = URL.createObjectURL(file);
    video.src = SRC.url; video.loop = true; video.muted = true; video.playsInline = true;
    await video.play().catch(() => {});
  }
  function stopSource(video) {
    if (SRC.stream) { SRC.stream.getTracks().forEach(t => t.stop()); SRC.stream = null; }
    if (video) {
      try { video.pause(); } catch (e) {}
      video.srcObject = null;
      if (video.getAttribute("src")) { video.removeAttribute("src"); try { video.load(); } catch (e) {} }
    }
    if (SRC.url) { URL.revokeObjectURL(SRC.url); SRC.url = null; }
  }
  async function listCameras() {
    try { return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === "videoinput"); }
    catch (e) { return []; }
  }

  /* ---------- 语音教练（Web Speech API） ---------- */
  const Voice = {
    get on() { try { return localStorage.getItem("tp-voice") !== "0"; } catch (e) { return true; } },
    set on(v) { try { localStorage.setItem("tp-voice", v ? "1" : "0"); } catch (e) {} if (!v) this.stop(); },
    last: 0, lastKey: "",
    say(text, o) {
      o = o || {};
      if (!text || !this.on || !window.speechSynthesis) return;
      const now = Date.now();
      if (o.key && o.key === this.lastKey && now - this.last < (o.repeatGap || 6000)) return;
      if (!o.urgent && now - this.last < (o.gap || 1800)) return;
      if (o.urgent) speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      const lang = { zh: "zh-CN", en: "en-US", ko: "ko-KR" }[TP.LANG.current] || "zh-CN";
      u.lang = lang;
      const voice = speechSynthesis.getVoices().find(v => (v.lang || "").replace("_", "-").toLowerCase().indexOf(lang.slice(0, 2).toLowerCase()) === 0);
      if (voice) u.voice = voice;
      u.rate = o.rate || 1.05;
      speechSynthesis.speak(u);
      this.last = now; this.lastKey = o.key || "";
    },
    stop() { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }
  };

  /* 状态文案（用于各页面状态栏） */
  function statusText() {
    const s = T().ai;
    if (AI.st === "loading") return s.loading;
    if (AI.st === "ready") return s.ready + " · " + AI.delegate + (AI.ms ? " · " + AI.ms.toFixed(0) + " ms" : "");
    if (AI.st === "error") return AI.err === "file" ? s.needServer : s.failed + " (" + AI.err + ")";
    return s.idle;
  }

  TP.PoseAI = {
    load, detect, startCamera, playFile, stopSource, listCameras, statusText,
    onStatus(f) { AI.subs.add(f); }, offStatus(f) { AI.subs.delete(f); },
    get status() { return AI.st; }, get error() { return AI.err; }, get ms() { return AI.ms; }, get delegate() { return AI.delegate; }
  };
  TP.Voice = Voice;
})();
