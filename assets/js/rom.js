/* ============================================================
   TelePulse · 远脉 — AI 关节活动度（ROM）测量
   摄像头 / 演示人体 → 3D 关节角度 → 稳健最大值（滚动最小值的最大值，剔除单帧跳变）
   → 与 AAOS 正常参考值对比 → 受限分级 → 记录趋势
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const T = () => TP.I18N[TP.LANG.current] || TP.I18N.zh;
  const tx = o => TP.REHAB.tx(o);
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);
  let S = null;

  const VALUE = {
    armElev: m => pick(m, s => m[s].armElev, "vArm"),
    elbowFlex: m => pick(m, s => m[s].elbowFlex, "vArm"),
    hipFlex: m => pick(m, s => m[s].hipFlex, "vLeg"),
    legAbd: m => pick(m, s => m[s].legAbd, "vLeg"),
    kneeFlex: m => pick(m, s => m[s].kneeFlex, "vLeg"),
    neckTilt: m => (m.vHead >= 0.5 ? { v: Math.abs(m.neckTilt), side: "B" } : null)
  };
  function pick(m, f, vk) {
    const c = ["L", "R"].filter(s => m[s][vk] >= 0.5 && Number.isFinite(f(s)));
    if (!c.length) return null;
    const s = c.length === 1 ? c[0] : (f("L") >= f("R") ? "L" : "R");
    return { v: f(s), side: s };
  }
  const LIMB = { armElev: "armElev", elbowFlex: "elbowFlex", hipFlex: "hipFlex", legAbd: "legAbd", kneeFlex: "kneeFlex", neckTilt: "neckTilt" };

  function level(pct) { return pct >= 90 ? 0 : pct >= 75 ? 1 : pct >= 50 ? 2 : 3; }

  function pageHTML() {
    const h = T().rom;
    const chips = TP.REHAB.ROM.map((r, i) => `<button class="opt-pill${i === 0 ? " on" : ""}" data-move="${r.id}">${esc(tx(r.name))}</button>`).join("");
    const rows = TP.REHAB.ROM.map(r => `<tr><td>${esc(tx(r.name))}</td><td><b>0–${r.normal}°</b></td><td>${T().train.views[r.view]}</td><td>${esc(h.how[r.id])}</td></tr>`).join("");
    return `
    <div class="page" data-page="rom">
      <section class="section wrap">
        <div class="section-head compact">
          <span class="kicker">${h.kicker}</span>
          <h2 class="section-title"><span class="grad">${h.title}</span></h2>
          <p class="section-sub">${h.sub}</p>
        </div>
        <div class="rom-moves" id="romMoves">${chips}</div>
        <div class="rom-layout">
          <div class="card tr-stage-card">
            <div class="tr-src">
              <div class="seg" id="romSrc"><button data-src="camera">● ${T().train.src.camera}</button><button data-src="demo">▶ ${T().train.src.demo}</button></div>
              <span class="tr-status"><span class="cam-live-dot" id="romDot"></span><span id="romStatus">—</span></span>
            </div>
            <div class="tr-stage" id="romStage">
              <video id="romVideo" playsinline muted></video>
              <canvas id="romCanvas"></canvas>
              <div class="rom-live"><div><span>${h.live}</span><b id="romLive">—</b></div><div><span>${h.max}</span><b id="romMax">—</b></div></div>
              <span class="tr-badge" id="romBadge"></span>
              <div class="tr-fb" id="romFb"></div>
              <div class="tr-ov" id="romOv"></div>
            </div>
            <div class="tr-btns rom-btns">
              <button class="btn btn-primary" id="romStart">◎ ${h.start}</button>
              <button class="btn btn-ghost btn-sm" id="romCapture" disabled>✓ ${h.capture}</button>
              <button class="btn btn-ghost btn-sm" id="romReset">↺ ${h.reset}</button>
            </div>
          </div>
          <div class="card rom-result">
            <h3 id="romName">—</h3>
            <p class="rom-hint" id="romHint"></p>
            <div class="gauge-wrap">
              <div class="gauge"><div class="gauge-body"><div class="gauge-fill" id="romGauge"></div><div class="gauge-cover"></div><div class="gauge-value" id="romPct">—</div></div>
              <div class="gauge-scale"><span>0°</span><span id="romNormalS">180°</span></div></div>
            </div>
            <div class="score-rows">
              <div class="score-box"><div class="sv" id="romRes">—</div><div class="sl">${h.measured}</div></div>
              <div class="score-box"><div class="sv" id="romNormal">—</div><div class="sl">${h.normal}</div></div>
              <div class="score-box"><div class="sv" id="romSide">—</div><div class="sl">${h.side}</div></div>
            </div>
            <div class="risk-badge r1" id="romLevel">${h.waiting}</div>
            <div class="risk-action" id="romAdvice">${h.howTo}</div>
            <button class="btn btn-primary btn-sm" id="romSave" disabled>${h.save}</button>
            <h4 class="rom-h4">${h.history}</h4>
            <div class="rom-hist" id="romHist"></div>
          </div>
        </div>
        <div class="card data-table reveal" style="margin-top:22px">
          <div class="data-head"><h3>${h.refTitle}</h3></div>
          <div class="data-scroll"><table><thead><tr><th>${h.col.move}</th><th>${h.col.normal}</th><th>${h.col.view}</th><th>${h.col.how}</th></tr></thead><tbody>${rows}</tbody></table></div>
          <p class="rom-src">${h.refNote}</p>
        </div>
      </section>
    </div>`;
  }

  function init() {
    if (!$("romStage")) return;
    cleanup();
    S = { move: TP.REHAB.ROM[0], src: null, demo: null, raf: 0, lastVT: -1, lastDemo: 0, phase: "idle", filter: new TP.Engine.OneEuroFilter({ minCutoff: 1.2, beta: 0.02 }), win: [], max: null, maxSide: null, maxAt: 0, t0: 0, result: null, video: $("romVideo"), canvas: $("romCanvas") };
    document.querySelectorAll("#romMoves [data-move]").forEach(b => b.addEventListener("click", () => {
      document.querySelectorAll("#romMoves [data-move]").forEach(x => x.classList.toggle("on", x === b));
      S.move = TP.REHAB.ROM.find(r => r.id === b.dataset.move);
      resetMeasure(); renderMove();
      if (S.src === "demo") S.demo = new TP.Demo(S.move.demo, { aspect: 4 / 3, rom: true });
    }));
    document.querySelectorAll("#romSrc [data-src]").forEach(b => b.addEventListener("click", () => setSource(b.dataset.src)));
    $("romStart").addEventListener("click", startMeasure);
    $("romCapture").addEventListener("click", () => { if (S.phase === "measuring") finishMeasure(); });
    $("romReset").addEventListener("click", resetMeasure);
    $("romSave").addEventListener("click", save);
    window.addEventListener("resize", size);
    renderMove();
    setSource("demo");
    S.raf = requestAnimationFrame(loop);
  }

  function renderMove() {
    const h = T().rom, mv = S.move;
    $("romName").textContent = tx(mv.name);
    $("romHint").textContent = T().train.views[mv.view] + " · " + h.how[mv.id];
    $("romNormal").textContent = mv.normal + "°";
    $("romNormalS").textContent = mv.normal + "°";
    renderResult(null);
    renderHist();
  }

  async function setSource(src) {
    const h = T().train;
    TP.PoseAI.stopSource(S.video);
    S.src = src; S.lastVT = -1; S.filter.reset();
    document.querySelectorAll("#romSrc [data-src]").forEach(b => b.classList.toggle("on", b.dataset.src === src));
    $("romStage").classList.toggle("mirror", src === "camera");
    $("romBadge").textContent = src === "demo" ? h.badge.demo : ""; $("romBadge").style.display = src === "demo" ? "" : "none";
    S.video.style.display = src === "demo" ? "none" : "";
    if (src === "demo") {
      S.demo = new TP.Demo(S.move.demo, { aspect: 4 / 3, rom: true });
      aspect(4 / 3); ov(""); status(); return;
    }
    ov(`<div class="ov-load"><span class="spin"></span>${h.ov.loading}</div>`);
    try {
      await TP.PoseAI.load();
      if (S.src !== src) return;
      await TP.PoseAI.startCamera(S.video);
      aspect((S.video.videoWidth || 4) / (S.video.videoHeight || 3)); ov("");
    } catch (e) {
      if (!S || S.src !== src) return;
      const code = e && (e.code || e.message);
      const msg = code === "file" ? h.ov.needServer : code === "denied" ? h.ov.denied : code === "nocam" ? h.ov.nocam : code === "busy" ? h.ov.busy : code === "insecure" ? h.ov.insecure : h.ov.failed;
      ov(`<div class="ov-err"><p>${msg}</p><button class="btn btn-primary btn-sm" id="romOvDemo">▶ ${h.ov.useDemo}</button></div>`);
      const b = $("romOvDemo"); if (b) b.onclick = () => setSource("demo");
    }
    status();
  }
  function status() {
    if (!S || !$("romStatus")) return;
    $("romStatus").textContent = S.src === "demo" ? T().train.statusDemo : TP.PoseAI.statusText();
    $("romDot").className = "cam-live-dot" + (S.src === "demo" || TP.PoseAI.status === "ready" ? " on" : "");
  }
  function aspect(a) { $("romStage").style.aspectRatio = String(a); size(); }
  function size() { if (!S) return; const st = $("romStage"); if (!st) return; const d = DPR(); S.canvas.width = Math.floor(st.clientWidth * d); S.canvas.height = Math.floor(st.clientHeight * d); }
  function ov(html) { const o = $("romOv"); if (o) { o.innerHTML = html; o.classList.toggle("show", !!html); } }

  function resetMeasure() {
    S.phase = "idle"; S.max = null; S.maxSide = null; S.win = []; S.result = null;
    $("romCapture").disabled = true; $("romStart").disabled = false; $("romSave").disabled = true;
    ov(""); renderResult(null);
  }
  function startMeasure() {
    resetMeasure();
    S.phase = "countdown"; S.cd = performance.now() + 3000;
    $("romStart").disabled = true;
  }
  function finishMeasure() {
    if (S.max == null) { resetMeasure(); return; }
    S.phase = "done"; $("romCapture").disabled = true; $("romStart").disabled = false;
    const pct = Math.round(Math.min(150, (S.max / S.move.normal) * 100));
    S.result = { angle: Math.round(S.max), side: S.maxSide, pct };
    $("romSave").disabled = false;
    renderResult(S.result);
    TP.Voice.say(T().rom.voiceDone.replace("{a}", Math.round(S.max)), { urgent: true });
  }
  function renderResult(r) {
    const h = T().rom, g = $("romGauge");
    if (!r) {
      g.style.background = "conic-gradient(from 270deg, rgba(120,180,255,.08) 0deg 180deg, transparent 180deg)";
      $("romPct").textContent = "—"; $("romRes").textContent = "—"; $("romSide").textContent = "—";
      $("romLevel").className = "risk-badge r1"; $("romLevel").textContent = h.waiting;
      $("romAdvice").textContent = h.howTo; return;
    }
    const lv = level(r.pct), deg = Math.min(180, r.pct * 1.8);
    const col = ["#2ed573", "#a3e635", "#f7b731", "#ff4757"][lv];
    g.style.background = `conic-gradient(from 270deg, #60a5fa 0deg, ${col} ${deg}deg, rgba(120,180,255,.08) ${deg}deg 180deg, transparent 180deg)`;
    $("romPct").textContent = r.pct + "%";
    $("romRes").textContent = r.angle + "°";
    $("romSide").textContent = r.side === "B" ? "—" : T().train.sides[r.side];
    $("romLevel").className = "risk-badge " + ["r1", "r2", "r3", "r5"][lv];
    $("romLevel").textContent = h.levels[lv];
    $("romAdvice").textContent = h.advice[lv];
  }
  function save() {
    const h = T().rom;
    if (!S.result) return;
    if (S.src === "demo") { TP.app.toast("ⓘ " + h.demoNote); return; }
    TP.dataCenter.add("rom", { move: S.move.id, side: S.result.side, angle: S.result.angle, normal: S.move.normal, pct: S.result.pct });
    $("romSave").disabled = true;
    TP.app.toast("✓ " + h.saved);
    renderHist();
  }
  function renderHist() {
    const h = T().rom, box = $("romHist");
    const recs = (TP.dataCenter ? TP.dataCenter.load("rom") : []).filter(r => r.move === S.move.id).slice(0, 6);
    if (!recs.length) { box.innerHTML = `<div class="rom-empty">${h.noHist}</div>`; return; }
    box.innerHTML = recs.map(r => `<div class="rom-hrow"><span>${esc(new Date(r.ts).toLocaleDateString())}</span><span>${r.side === "B" ? "" : T().train.sides[r.side] || ""}</span><b>${r.angle}°</b><i style="width:${Math.min(100, r.pct)}%"></i><em>${r.pct}%</em></div>`).join("");
  }

  function loop() {
    if (!S) return;
    S.raf = requestAnimationFrame(loop);
    const now = performance.now(), h = T().rom;
    if (S.phase === "countdown") {
      const left = Math.ceil((S.cd - now) / 1000);
      if (left > 0) ov(`<div class="ov-big">${left}</div><p>${h.ready}</p>`);
      else { ov(""); S.phase = "measuring"; S.t0 = now; S.max = null; S.win = []; $("romCapture").disabled = false; TP.Voice.say(h.voiceGo, { urgent: true }); }
    }
    let pose = null;
    if (S.src === "demo") {
      if (now - S.lastDemo < 30) return;
      S.lastDemo = now; pose = S.demo.frame(now);
    } else {
      const v = S.video;
      if (!v || v.readyState < 2 || TP.PoseAI.status !== "ready" || v.currentTime === S.lastVT) return;
      S.lastVT = v.currentTime;
      const r = TP.PoseAI.detect(v);
      pose = r && !r.none && r.world ? r : null;
    }
    let val = null, side = null, m = null;
    if (pose) {
      m = TP.Engine.metrics(pose.world, pose.image);
      const r = VALUE[S.move.metric](m);
      if (r) { val = S.filter.filter(r.v, now); side = r.side; }
    }
    /* 测量中：最近 8 帧的最小值 → 取历史最大，剔除单帧跳变 */
    if (S.phase === "measuring") {
      if (val != null) {
        S.win.push(val); if (S.win.length > 8) S.win.shift();
        const robust = S.win.length >= 6 ? Math.min.apply(null, S.win) : null;
        if (robust != null && (S.max == null || robust > S.max + 0.3)) { S.max = robust; S.maxSide = side; S.maxAt = now; }
      }
      const el = now - S.t0;
      const holding = S.max != null && val != null && val > S.max - 6 && S.max > 15;
      if ((el > 2500 && holding && now - S.maxAt > 1500) || el > 12000) finishMeasure();
    }
    $("romLive").textContent = val != null ? Math.round(val) + "°" : "—";
    $("romMax").textContent = S.max != null ? Math.round(S.max) + "°" : "—";
    const fb = $("romFb");
    let text = "", kind = "info";
    if (!pose) text = T().train.fb.noPerson;
    else if (val == null) text = T().train.fb.partialBody.replace("{cam}", h.how[S.move.id]);
    else if (S.phase === "measuring") { text = h.measuring; kind = "ok"; }
    else if (S.phase === "idle") text = h.idleHint;
    fb.className = "tr-fb" + (text ? " show k-" + kind : ""); fb.textContent = text;
    /* 绘制 */
    const c = S.canvas, ctx = c.getContext("2d"), d = DPR();
    ctx.clearRect(0, 0, c.width, c.height);
    if (!pose) return;
    const sig = LIMB[S.move.metric], sd = side && side !== "B" ? side : "R";
    const limb = TP.Engine.LIMB[sig] ? TP.Engine.LIMB[sig](sd) : null;
    const tri = TP.Engine.TRI[sig] && side && side !== "B" ? TP.Engine.TRI[sig](side) : null;
    TP.Draw.pose(ctx, pose.image, c.width, c.height, { dpr: d, mirror: S.src === "camera", limb, tri, color: S.phase === "measuring" ? "#34d399" : "#fbbf24", label: val != null ? Math.round(val) + "°" : "", props: pose.props });
    if (now % 1000 < 20) status();
  }

  function cleanup() {
    if (!S) return;
    cancelAnimationFrame(S.raf);
    TP.PoseAI.stopSource(S.video);
    window.removeEventListener("resize", size);
    S = null;
  }

  TP.rom = { pageHTML, init, cleanup };
})();
