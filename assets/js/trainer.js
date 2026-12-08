/* ============================================================
   TelePulse · 远脉 — AI 康复训练（核心页）
   画面（摄像头 / 演示人体 / 本地视频）→ MediaPipe 姿态 → 关节角度 → 计数 · 纠错 · 语音 → 记录
   · 组数 / 次数 / 组间休息、目标角度可调、方案连续训练、30 秒坐站测试（CDC STEADI 参考值）
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const T = () => TP.I18N[TP.LANG.current] || TP.I18N.zh;
  const tx = o => TP.REHAB.tx(o);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const $ = id => document.getElementById(id);
  const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);

  /* CDC STEADI 30 秒坐站测试「低于平均」阈值：[最小年龄, 最大年龄, 男, 女] */
  const CHAIR_NORMS = [[60, 64, 14, 12], [65, 69, 12, 11], [70, 74, 12, 10], [75, 79, 11, 10], [80, 84, 10, 9], [85, 89, 8, 8], [90, 120, 7, 4]];
  function chairNorm(age, sex) {
    const r = CHAIR_NORMS.find(n => age >= n[0] && age <= n[1]);
    return r ? (sex === "f" ? r[3] : r[2]) : null;
  }

  let S = null;
  function query() { return Object.fromEntries(new URLSearchParams(location.hash.split("?")[1] || "")); }

  /* ---------- 页面模板 ---------- */
  function pageHTML() {
    const h = T().train, q = query();
    const ex = TP.REHAB.byId(q.ex) || TP.REHAB.EX[0];
    const opts = TP.REHAB.EX.map(e => `<option value="${e.id}"${e.id === ex.id ? " selected" : ""}>${esc(tx(e.name))}</option>`).join("");
    return `
    <div class="page" data-page="train">
      <section class="section wrap tr-sec">
        <div class="section-head compact">
          <span class="kicker">${h.kicker}</span>
          <h2 class="section-title"><span class="grad">${h.title}</span></h2>
          <p class="section-sub">${h.sub}</p>
        </div>
        <div class="tr-layout">
          <div class="tr-main">
            <div class="card tr-stage-card">
              <div class="tr-src">
                <div class="seg" id="trSrc">
                  <button data-src="camera">● ${h.src.camera}</button>
                  <button data-src="demo">▶ ${h.src.demo}</button>
                  <button data-src="video">⇪ ${h.src.video}</button>
                </div>
                <select id="trCam" class="cam-select" style="display:none"></select>
                <input type="file" id="trFile" accept="video/*" hidden>
                <span class="tr-status"><span class="cam-live-dot" id="trDot"></span><span id="trStatus">—</span></span>
              </div>
              <div class="tr-stage" id="trStage">
                <video id="trVideo" playsinline muted></video>
                <canvas id="trCanvas"></canvas>
                <div class="tr-hud"><div class="tr-count"><b id="trReps">0</b><span id="trRepsOf"></span></div><div class="tr-set" id="trSet"></div></div>
                <div class="tr-chip-r" id="trChip"></div>
                <span class="tr-badge" id="trBadge"></span>
                <div class="tr-fb" id="trFb"></div>
                <div class="tr-ov" id="trOv"></div>
              </div>
              <div class="tr-meter">
                <div class="tm-head"><span>${h.meter}</span><b id="tmVal">—</b></div>
                <div class="tm-track"><div class="tm-fill" id="tmFill"></div><div class="tm-target"><span id="tmTarget">—</span></div><div class="tm-peak" id="tmPeak"></div></div>
                <div class="tm-scale"><span id="tmRest">${h.restPos}</span><span></span></div>
              </div>
            </div>
          </div>
          <aside class="tr-side">
            <div class="card tr-panel">
              <div class="field"><label>${h.exercise}</label><select id="trEx" class="tool-select">${opts}</select></div>
              <div class="tr-meta" id="trMeta"></div>
              <div class="field" id="trSideBox"><label>${h.side}</label>
                <div class="seg sm" id="trSide"><button data-side="auto">${h.sides.auto}</button><button data-side="L">${h.sides.L}</button><button data-side="R">${h.sides.R}</button></div>
              </div>
              <div class="field"><label>${h.targetAngle} <b class="mono" id="trTargetV">—</b></label><input type="range" id="trTarget" class="rp-range"></div>
              <div class="tr-grid2" id="trSetBox">
                <div class="field"><label>${h.sets}</label><input type="number" class="rp-num" id="trSets" min="1" max="10" value="3"></div>
                <div class="field"><label>${h.reps}</label><input type="number" class="rp-num" id="trRepsN" min="1" max="60" value="10"></div>
              </div>
              <label class="tr-toggle"><input type="checkbox" id="trVoice"> ${h.voiceLabel}</label>
              <div class="tr-btns">
                <button class="btn btn-primary" id="trStart">▶ ${h.start}</button>
                <button class="btn btn-ghost btn-sm" id="trPause" disabled>❚❚ ${h.pause}</button>
                <button class="btn btn-ghost btn-sm" id="trEnd" disabled>■ ${h.end}</button>
              </div>
            </div>
            <div class="card tr-panel" id="trTestBox" style="display:none"></div>
            <div class="card tr-panel" id="trPlanBox" style="display:none"></div>
            <div class="card tr-panel">
              <h3 class="tr-h">${h.live}</h3>
              <div class="tr-stats">
                <div class="score-box"><div class="sv" id="tsAngle">—</div><div class="sl">${h.st.angle}</div></div>
                <div class="score-box"><div class="sv" id="tsBest">—</div><div class="sl">${h.st.best}</div></div>
                <div class="score-box"><div class="sv" id="tsReach">—</div><div class="sl">${h.st.reach}</div></div>
                <div class="score-box"><div class="sv" id="tsForm">—</div><div class="sl">${h.st.form}</div></div>
                <div class="score-box"><div class="sv" id="tsPartial">0</div><div class="sl">${h.st.partial}</div></div>
                <div class="score-box"><div class="sv" id="tsHr">—</div><div class="sl">${h.st.hr}</div></div>
              </div>
            </div>
          </aside>
        </div>
        <div class="card tr-guide" id="trGuide"></div>
      </section>
      <div class="modal-mask" id="trModal"><div class="modal tr-modal" id="trModalBody"></div></div>
    </div>`;
  }

  /* ---------- 初始化 ---------- */
  function init() {
    if (!$("trStage")) return;
    cleanup();
    const q = query();
    S = {
      ex: TP.REHAB.byId(q.ex) || TP.REHAB.EX[0], side: "auto", src: null, demo: null, session: null,
      phase: "preview", prevPhase: null, set: 1, sets: 3, repsTarget: 10, restSec: 30,
      totals: { partials: 0 }, activeMs: 0, lastTick: 0, hr: [], lastHrAt: 0,
      raf: 0, lastDemo: 0, lastVT: -1, last: null, msg: null, flash: 0, fps: 0, fpsN: 0, fpsAt: 0,
      plan: null, rx: null, test: null, video: $("trVideo"), canvas: $("trCanvas"), cdUntil: 0, restUntil: 0, testEnd: 0
    };
    /* 方案模式 */
    const plan = q.plan && TP.REHAB.planById(q.plan);
    if (plan && plan.stages[q.stage]) {
      const items = plan.stages[q.stage], idx = Math.max(0, Math.min(items.length - 1, +q.item || 0));
      S.plan = { plan, stage: q.stage, items, idx };
      const it = items[idx];
      S.ex = TP.REHAB.byId(it[0]) || S.ex;
      S.sets = it[1]; S.repsTarget = it[2];
      if (it[3]) S.planTarget = it[3];
    }
    /* 处方模式（患者端「今日训练」进入）：按治疗师处方的组数 / 次数 / 目标角度训练，完成后计入处方进度 */
    const rx = q.rx != null && TP.store ? TP.store.rx() : null;
    if (rx && rx.items && rx.items.length) {
      const idx = Math.max(0, Math.min(rx.items.length - 1, +q.rx || 0)), it = rx.items[idx];
      const ex = TP.REHAB.byId(it.ex);
      if (ex) {
        S.rx = { rx, idx };
        S.ex = ex; S.sets = it.sets; S.repsTarget = it.reps;
        if (it.tg) S.planTarget = Math.max(ex.targetRange[0], Math.min(ex.targetRange[1], it.tg));
        if ((it.side === "L" || it.side === "R") && ex.side !== "both") S.side = it.side;
      }
    }
    /* 30 秒坐站测试 */
    if (q.test === "chair30") {
      S.ex = TP.REHAB.byId("sit_to_stand");
      S.test = { age: +q.age || 70, sex: q.sex === "m" ? "m" : "f" };
    }
    $("trEx").value = S.ex.id;
    $("trSets").value = S.sets; $("trRepsN").value = S.repsTarget;
    $("trVoice").checked = TP.Voice.on;
    bind();
    applyExercise(S.planTarget);
    renderPlan(); renderTest();
    setSource("demo");
    S.raf = requestAnimationFrame(loop);
    TP.PoseAI.onStatus(onAIStatus);
    window.addEventListener("resize", sizeCanvas);
  }

  function bind() {
    const h = T().train;
    document.querySelectorAll("#trSrc [data-src]").forEach(b => b.addEventListener("click", () => {
      if (b.dataset.src === "video") { $("trFile").click(); return; }
      setSource(b.dataset.src);
    }));
    $("trFile").addEventListener("change", e => { const f = e.target.files && e.target.files[0]; if (f) setSource("video", f); e.target.value = ""; });
    $("trCam").addEventListener("change", () => { if (S.src === "camera") setSource("camera", null, $("trCam").value); });
    $("trEx").addEventListener("change", () => {
      S.ex = TP.REHAB.byId($("trEx").value) || S.ex;
      S.plan = null; S.rx = null; S.test = null; S.planTarget = null;
      history.replaceState(null, "", "#/train?ex=" + S.ex.id);
      renderPlan(); renderTest();
      applyExercise();
      if (S.src === "demo") S.demo = new TP.Demo(S.ex.id, { aspect: 4 / 3 });
    });
    document.querySelectorAll("#trSide [data-side]").forEach(b => b.addEventListener("click", () => {
      if (isRunning()) return;
      S.side = b.dataset.side; markSeg("trSide", "side", S.side);
      newSession();
    }));
    $("trTarget").addEventListener("input", () => {
      const v = +$("trTarget").value;
      $("trTargetV").textContent = cmp() + " " + v + "°";
      if (S.session) S.session.setTarget(v);
    });
    $("trVoice").addEventListener("change", () => { TP.Voice.on = $("trVoice").checked; });
    $("trStart").addEventListener("click", start);
    $("trPause").addEventListener("click", togglePause);
    $("trEnd").addEventListener("click", () => finish(true));
    $("trModal").addEventListener("click", e => { if (e.target.id === "trModal") closeModal(); });
  }
  const isRunning = () => ["countdown", "active", "rest", "paused"].indexOf(S.phase) >= 0;
  const cmp = () => (S.ex.dir === "decrease" ? "≤" : "≥");
  function markSeg(id, key, val) { document.querySelectorAll("#" + id + " [data-" + key + "]").forEach(b => b.classList.toggle("on", b.dataset[key] === val)); }

  function applyExercise(target) {
    const ex = S.ex, h = T().train;
    const r = ex.targetRange, tg = $("trTarget");
    tg.min = r[0]; tg.max = r[1]; tg.step = 5;
    tg.value = target != null ? target : ex.target;
    $("trTargetV").textContent = cmp() + " " + tg.value + "°";
    $("trSideBox").style.display = ex.side === "both" ? "none" : "";
    if (ex.side === "both") S.side = "auto";
    markSeg("trSide", "side", S.side);
    const dots = "●".repeat(ex.difficulty) + "○".repeat(3 - ex.difficulty);
    $("trMeta").innerHTML = `<span class="tag-view">${h.views[ex.view]}</span><span class="tag-part">${T().parts[ex.part]}</span><span class="diff" title="${h.difficulty}">${dots}</span>${ex.holdMs ? `<span class="tag-hold">${fmt(h.holdTag, { s: ex.holdMs / 1000 })}</span>` : ""}`;
    renderGuide();
    newSession();
  }
  function newSession() {
    S.session = new TP.Engine.Session(S.ex, { side: S.side, target: +$("trTarget").value });
    S.last = null;
  }

  function renderGuide() {
    const ex = S.ex, h = T().train;
    const li = arr => (tx(arr) || []).map(s => `<li>${esc(s)}</li>`).join("");
    $("trGuide").innerHTML = `
      <div class="tg-col"><h4>${h.guide.steps}</h4><ol>${li(ex.steps)}</ol><p class="tg-muscle"><b>${h.guide.muscles}</b>${esc(tx(ex.muscles))}</p></div>
      <div class="tg-col warn"><h4>${h.guide.caution}</h4><ul>${li(ex.caution)}</ul></div>
      <div class="tg-col"><h4>${h.guide.rhythm}</h4><p>${esc(tx(ex.rhythm))}</p><h4 style="margin-top:14px">${h.guide.camera}</h4><p>${esc(tx(ex.camera))}</p></div>`;
  }

  function renderPlan() {
    const box = $("trPlanBox");
    if (S.rx) return renderRx();
    if (!S.plan) { box.style.display = "none"; return; }
    const p = S.plan, h = T(), done = planDone();
    box.style.display = "";
    box.innerHTML = `<h3 class="tr-h">${esc(tx(p.plan.name))} · ${h.plans.stages[p.stage].title}</h3>
      <div class="tr-plan">${p.items.map((it, i) => {
        const e = TP.REHAB.byId(it[0]);
        return `<a class="tp-item${i === p.idx ? " on" : ""}${done[i] ? " done" : ""}" href="#/train?plan=${p.plan.id}&stage=${p.stage}&item=${i}">
          <span class="tp-n">${done[i] ? "✓" : i + 1}</span><span class="tp-t">${esc(tx(e.name))}</span><span class="tp-d">${it[1]}×${it[2]}${it[3] ? " · " + (e.dir === "decrease" ? "≤" : "≥") + it[3] + "°" : ""}</span></a>`;
      }).join("")}</div>`;
  }
  function renderRx() {
    const box = $("trPlanBox"), h = T().train, rx = S.rx.rx, pr = TP.store.rxProgress(rx);
    box.style.display = "";
    box.innerHTML = `<h3 class="tr-h">📋 ${h.rxTitle} <small class="mono">${pr.got}/${pr.need}</small></h3>
      <div class="tr-plan">${rx.items.map((it, i) => {
        const e = TP.REHAB.byId(it.ex), st = pr.items[i], done = st.done >= st.per;
        if (!e) return "";
        return `<a class="tp-item${i === S.rx.idx ? " on" : ""}${done ? " done" : ""}" href="#/train?rx=${i}">
          <span class="tp-n">${done ? "✓" : i + 1}</span><span class="tp-t">${esc(tx(e.name))}</span><span class="tp-d">${it.sets}×${it.reps}${it.tg ? " · " + (e.dir === "decrease" ? "≤" : "≥") + it.tg + "°" : ""}</span></a>`;
      }).join("")}</div>
      <p class="tr-note">${S.src === "demo" ? "⚠ " + h.rxDemo : h.rxNote}</p>
      <a class="btn btn-ghost btn-sm" href="#/patient">← ${h.rxBack}</a>`;
  }
  const planKey = () => "tp-plan-" + S.plan.plan.id + "-" + S.plan.stage + "-" + new Date().toDateString();
  function planDone() { try { return JSON.parse(sessionStorage.getItem(planKey())) || {}; } catch (e) { return {}; } }
  function markPlanDone() { if (!S.plan) return; const d = planDone(); d[S.plan.idx] = 1; try { sessionStorage.setItem(planKey(), JSON.stringify(d)); } catch (e) {} }

  function renderTest() {
    const box = $("trTestBox"), h = T().train.test;
    $("trSetBox").style.display = S.test ? "none" : "";
    if (!S.test) { box.style.display = "none"; return; }
    box.style.display = "";
    box.innerHTML = `<h3 class="tr-h">${h.title}</h3><p class="tr-note">${h.desc}</p>
      <div class="tr-grid2"><div class="field"><label>${h.age}</label><input type="number" class="rp-num" id="tAge" min="40" max="100" value="${S.test.age}"></div>
      <div class="field"><label>${h.sex}</label><select id="tSex" class="tool-select"><option value="f"${S.test.sex === "f" ? " selected" : ""}>${h.f}</option><option value="m"${S.test.sex === "m" ? " selected" : ""}>${h.m}</option></select></div></div>`;
    $("tAge").addEventListener("change", () => { S.test.age = +$("tAge").value || 70; });
    $("tSex").addEventListener("change", () => { S.test.sex = $("tSex").value; });
    $("trStart").innerHTML = "▶ " + h.start;
  }

  /* ---------- 画面来源 ---------- */
  async function setSource(src, file, deviceId) {
    const h = T().train;
    TP.PoseAI.stopSource(S.video);
    S.src = src; S.lastVT = -1; S.last = null;
    markSeg("trSrc", "src", src);
    $("trStage").classList.toggle("mirror", src === "camera");
    $("trBadge").textContent = src === "demo" ? h.badge.demo : src === "video" ? h.badge.video : "";
    $("trBadge").style.display = src === "camera" ? "none" : "";
    $("trCam").style.display = src === "camera" ? "" : "none";
    S.video.style.display = src === "demo" ? "none" : "";
    if (S.session) S.session.filter.reset();
    if (src === "demo") {
      S.demo = new TP.Demo(S.ex.id, { aspect: 4 / 3 });
      setAspect(4 / 3); overlay(""); status();
      return;
    }
    overlay(`<div class="ov-load"><span class="spin"></span>${h.ov.loading}</div>`);
    try {
      await TP.PoseAI.load();
      if (S.src !== src) return;
      if (src === "camera") {
        await TP.PoseAI.startCamera(S.video, deviceId);
        fillCameras(deviceId);
      } else await TP.PoseAI.playFile(S.video, file);
      const w = S.video.videoWidth || 4, hh = S.video.videoHeight || 3;
      setAspect(w / hh);
      overlay("");
    } catch (e) {
      if (S.src !== src) return;
      const code = e && (e.code || e.message);
      const msg = code === "file" ? h.ov.needServer : code === "denied" ? h.ov.denied : code === "nocam" ? h.ov.nocam : code === "busy" ? h.ov.busy : code === "insecure" ? h.ov.insecure : h.ov.failed + " · " + esc(String(code));
      overlay(`<div class="ov-err"><p>${msg}</p><button class="btn btn-primary btn-sm" id="ovDemo">▶ ${h.ov.useDemo}</button></div>`);
      const b = $("ovDemo"); if (b) b.onclick = () => setSource("demo");
    }
    status();
  }
  async function fillCameras(cur) {
    const list = await TP.PoseAI.listCameras(), sel = $("trCam");
    if (!sel) return;
    const track = TP.PoseAI && S.video.srcObject && S.video.srcObject.getVideoTracks()[0];
    const active = cur || (track && track.getSettings && track.getSettings().deviceId) || "";
    sel.innerHTML = list.map((d, i) => `<option value="${esc(d.deviceId)}"${d.deviceId === active ? " selected" : ""}>${esc(d.label || "Camera " + (i + 1))}</option>`).join("");
  }
  function onAIStatus() { status(); }
  function status() {
    if (!S) return;
    const h = T().train, el = $("trStatus"), dot = $("trDot");
    if (!el) return;
    if (S.src === "demo") { el.textContent = h.statusDemo; dot.className = "cam-live-dot on"; return; }
    el.textContent = TP.PoseAI.statusText() + (S.fps ? " · " + S.fps + " fps" : "");
    dot.className = "cam-live-dot" + (TP.PoseAI.status === "ready" ? " on" : "");
  }
  function setAspect(a) {
    $("trStage").style.aspectRatio = String(a);
    S.aspect = a;
    sizeCanvas();
  }
  function sizeCanvas() {
    if (!S || !S.canvas) return;
    const st = $("trStage"); if (!st) return;
    const d = DPR();
    S.canvas.width = Math.floor(st.clientWidth * d);
    S.canvas.height = Math.floor(st.clientHeight * d);
  }
  function overlay(html) {
    const ov = $("trOv"); if (!ov) return;
    ov.innerHTML = html; ov.classList.toggle("show", !!html);
  }

  /* ---------- 训练流程 ---------- */
  function start() {
    const h = T().train;
    if (S.phase === "done") closeModal();
    if (isRunning()) return;
    S.sets = Math.max(1, Math.min(10, +$("trSets").value || 3));
    S.repsTarget = Math.max(1, Math.min(60, +$("trRepsN").value || 10));
    newSession();
    S.set = 1; S.totals = { partials: 0 }; S.activeMs = 0; S.hr = []; S.startedAt = Date.now();
    S.phase = "countdown"; S.cdUntil = performance.now() + 3000;
    setControls(true);
    TP.Voice.say(h.voice.ready, { urgent: true });
  }
  function setControls(running) {
    $("trStart").disabled = running;
    $("trPause").disabled = !running;
    $("trEnd").disabled = !running;
    ["trEx", "trSets", "trRepsN"].forEach(id => { $(id).disabled = running; });
    document.querySelectorAll("#trSide button").forEach(b => { b.disabled = running; });
    $("trPause").innerHTML = "❚❚ " + T().train.pause;
  }
  function togglePause() {
    const h = T().train;
    if (S.phase === "paused") {
      S.phase = S.prevPhase || "active";
      const gap = performance.now() - S.pausedAt;
      if (S.phase === "rest") S.restUntil += gap;
      if (S.phase === "countdown") S.cdUntil = performance.now() + 3000;
      if (S.test && S.phase === "active") S.testEnd += gap;
      overlay(""); $("trPause").innerHTML = "❚❚ " + h.pause;
    } else if (isRunning()) {
      S.prevPhase = S.phase; S.phase = "paused"; S.pausedAt = performance.now();
      overlay(`<div class="ov-big">❚❚</div><p>${h.ov.paused}</p>`);
      $("trPause").innerHTML = "▶ " + h.resume;
      TP.Voice.stop();
    }
  }
  function nextSet() {
    S.set++;
    S.session.counter.reset();
    if (S.src === "demo") S.demo = new TP.Demo(S.ex.id, { aspect: 4 / 3 });
    S.phase = "active"; overlay("");
    TP.Voice.say(fmt(T().train.voice.go, { n: S.set }), { urgent: true });
  }
  function timers(now) {
    const h = T().train;
    if (S.phase === "countdown") {
      const left = Math.ceil((S.cdUntil - now) / 1000);
      if (left > 0) overlay(`<div class="ov-big">${left}</div><p>${h.ov.getReady}</p>`);
      else {
        S.phase = "active"; overlay(""); S.session.counter.reset();
        if (S.src === "demo") S.demo = new TP.Demo(S.ex.id, { aspect: 4 / 3 });
        if (S.test) S.testEnd = now + 30000;
        TP.Voice.say(h.voice.go0, { urgent: true });
      }
    } else if (S.phase === "rest") {
      const left = Math.ceil((S.restUntil - now) / 1000);
      if (left > 0) {
        if ($("trOv").dataset.left !== String(left)) {
          $("trOv").dataset.left = left;
          overlay(`<div class="ov-big">${left}</div><p>${fmt(h.ov.rest, { n: S.set, m: S.sets })}</p><button class="btn btn-ghost btn-sm" id="ovSkip">${h.ov.skip} →</button>`);
          const b = $("ovSkip"); if (b) b.onclick = () => { $("trOv").dataset.left = ""; nextSet(); };
        }
      } else { $("trOv").dataset.left = ""; nextSet(); }
    }
    if (S.phase === "active") {
      if (S.lastTick) S.activeMs += now - S.lastTick;
      if (S.test && now >= S.testEnd) finishTest();
      if (TP.heart && TP.heart.real && TP.heart.hr && now - S.lastHrAt > 1000) { S.hr.push(TP.heart.hr); S.lastHrAt = now; }
    }
    S.lastTick = now;
  }

  function handle(st, now) {
    const h = T().train, ev = st.event, active = S.phase === "active";
    if (ev && ev.type === "rep") {
      S.flash = 1;
      const r = ev.rep;
      if (!r.reached) say(fmt(h.msg.below, { t: cmp() + " " + S.session.target + "°" }), "warn", active ? h.voice.more : null);
      else if (r.fast) say(h.msg.fast, "warn", active ? h.voice.slow : null);
      else say(h.msg.good, "ok", null);
      if (active) {
        TP.Voice.say(String(st.reps), { urgent: true });
        if (!S.test && st.reps >= S.repsTarget) {
          if (S.set >= S.sets) { setTimeout(() => finish(false), 400); return; }
          S.phase = "rest"; S.restUntil = now + (S.src === "demo" ? 5000 : S.restSec * 1000);
          setTimeout(() => TP.Voice.say(fmt(h.voice.setDone, { n: S.set }), { urgent: true }), 700);
        }
      }
    } else if (ev && ev.type === "partial") {
      if (active) S.totals.partials++;
      say(h.msg.partial[ev.rep.reason] || h.msg.partial.range, "warn", active ? h.voice.partial[ev.rep.reason] : null);
    }
    if (active && st.fb && st.fb.length) {
      const f = st.fb[0];
      TP.Voice.say(h.rules[f.id] ? h.rules[f.id][1] : "", { key: f.id, gap: 2500, repeatGap: 7000 });
    }
  }
  function say(text, kind, voice) {
    S.msg = { text, kind, until: performance.now() + 2600 };
    if (voice) setTimeout(() => TP.Voice.say(voice, { gap: 800 }), 450);
  }

  /* ---------- 主循环 ---------- */
  function loop() {
    if (!S) return;
    S.raf = requestAnimationFrame(loop);
    const now = performance.now();
    timers(now);
    let pose = null;
    if (S.src === "demo") {
      if (now - S.lastDemo < 30) return;
      S.lastDemo = now;
      pose = S.demo.frame(now);
    } else {
      const v = S.video;
      if (!v || v.readyState < 2 || TP.PoseAI.status !== "ready") return;
      if (v.currentTime === S.lastVT) return;
      S.lastVT = v.currentTime;
      const r = TP.PoseAI.detect(v);
      pose = r && !r.none && r.world ? r : null;
    }
    S.fpsN++;
    if (now - S.fpsAt > 1000) { S.fps = S.fpsN; S.fpsN = 0; S.fpsAt = now; status(); }
    const counting = S.phase === "active" || S.phase === "preview";
    let st;
    if (counting) { st = S.session.update(pose, now); handle(st, now); }
    else st = Object.assign({}, S.last || {}, { ok: !!pose, event: null, fb: [], tri: null });
    S.last = st;
    draw(pose, st);
    hud(st, now);
  }

  function draw(pose, st) {
    const c = S.canvas, ctx = c.getContext("2d"), d = DPR();
    ctx.clearRect(0, 0, c.width, c.height);
    if (S.src === "demo") {
      ctx.strokeStyle = "rgba(90,160,255,.06)"; ctx.lineWidth = 1;
      for (let x = 0; x < c.width; x += 40 * d) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, c.height); ctx.stroke(); }
      for (let y = 0; y < c.height; y += 40 * d) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(c.width, y); ctx.stroke(); }
    }
    if (!pose) return;
    const fbSev = st.fb && st.fb.length ? st.fb[0].sev : null;
    const col = fbSev === "err" ? "#ff4757" : fbSev === "warn" ? "#f7b731" : st.inZone ? "#34d399" : "#fbbf24";
    const ray = S.ex.ray && st.tri;
    TP.Draw.pose(ctx, pose.image, c.width, c.height, {
      dpr: d, mirror: S.src === "camera", limb: st.limb, color: col, tri: st.tri,
      label: st.angle != null && st.ok ? Math.round(st.angle) + "°" : "",
      targetTri: ray ? TP.Engine.toTri(S.ex.signal, S.session.target) : null, targetLabel: ray ? T().train.targetShort : "",
      props: pose.props
    });
  }

  function hud(st, now) {
    const h = T().train;
    const active = S.phase === "active" || S.phase === "rest" || S.phase === "paused" || S.phase === "countdown";
    $("trReps").textContent = st.reps || 0;
    $("trReps").classList.toggle("flash", S.flash > 0.5);
    S.flash = Math.max(0, S.flash - 0.05);
    $("trRepsOf").textContent = S.test ? "" : active ? " / " + S.repsTarget : "";
    $("trSet").textContent = S.test ? h.test.title : active ? fmt(h.setOf, { n: S.set, m: S.sets }) : h.preview;
    /* 右上：计时 / 心率 */
    let chip = "";
    if (S.test && S.phase === "active") chip = `⏱ ${Math.max(0, Math.ceil((S.testEnd - now) / 1000))}s`;
    else if (active) chip = `⏱ ${fmtTime(S.activeMs)}`;
    if (TP.heart && TP.heart.real && TP.heart.hr) chip += ` <span class="hr">♥ ${Math.round(TP.heart.hr)}</span>`;
    $("trChip").innerHTML = chip;
    $("trChip").style.display = chip ? "" : "none";
    /* 反馈条 */
    let fb = null;
    if (st.reason === "noPerson") fb = { text: h.fb.noPerson, kind: "info" };
    else if (st.reason === "partial") fb = { text: fmt(h.fb.partialBody, { cam: tx(S.ex.camera) }), kind: "info" };
    else if (st.fb && st.fb.length) fb = { text: (h.rules[st.fb[0].id] || [st.fb[0].id])[0], kind: st.fb[0].sev };
    else if (S.msg && now < S.msg.until) fb = S.msg;
    else if (S.ex.holdMs && st.inZone) fb = { text: fmt(h.fb.hold, { a: (Math.min(st.holdMs, S.ex.holdMs) / 1000).toFixed(1), b: (S.ex.holdMs / 1000).toFixed(0) }), kind: "ok" };
    else if (st.ok) fb = { text: st.phase === "out" ? h.fb.out : st.phase === "back" ? h.fb.back : h.fb.rest, kind: "info" };
    const el = $("trFb");
    el.className = "tr-fb" + (fb ? " show k-" + fb.kind : "");
    el.textContent = fb ? fb.text : "";
    /* 角度条：0 = 静止位，100% = 目标 */
    const tgt = S.session.target;
    $("tmTarget").textContent = cmp() + tgt + "°";
    if (st.angle != null && st.ok) {
      const p = Math.max(0, Math.min(1.2, st.progress || 0));
      $("tmFill").style.width = (p / 1.2 * 100).toFixed(1) + "%";
      $("tmFill").classList.toggle("hit", (st.progress || 0) >= 1);
      $("tmVal").textContent = Math.round(st.angle) + "°  ·  " + Math.round((st.progress || 0) * 100) + "%";
      if (st.peak != null) {
        const span = tgt - st.rest, pp = Math.abs(span) < 1e-6 ? 0 : (st.peak - st.rest) / span;
        $("tmPeak").style.left = (Math.max(0, Math.min(1.2, pp)) / 1.2 * 100).toFixed(1) + "%"; $("tmPeak").style.display = "";
      } else $("tmPeak").style.display = "none";
      $("tmRest").textContent = h.restPos + " " + Math.round(st.rest) + "°";
    } else { $("tmFill").style.width = "0"; $("tmVal").textContent = "—"; }
    /* 实时数据 */
    const sum = S.session.summary();
    $("tsAngle").textContent = st.angle != null && st.ok ? Math.round(st.angle) + "°" : "—";
    $("tsBest").textContent = sum.best != null ? Math.round(sum.best) + "°" : "—";
    $("tsReach").textContent = sum.reps ? sum.reachRate + "%" : "—";
    $("tsForm").textContent = sum.reps || S.session.stats.repFrames > 30 ? sum.formScore : "—";
    $("tsPartial").textContent = sum.partials;
    $("tsHr").textContent = TP.heart && TP.heart.real && TP.heart.hr ? Math.round(TP.heart.hr) : "—";
  }
  const fmtTime = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

  /* ---------- 结束与总结 ---------- */
  function finish(manual) {
    if (!isRunning() && S.phase !== "active") return;
    const h = T().train, sum = S.session.summary();
    S.phase = "done"; setControls(false); overlay("");
    if (S.test) return finishTest();
    if (!manual) TP.Voice.say(h.voice.allDone, { urgent: true });
    const saved = S.src !== "demo" && sum.reps > 0;
    const avgHr = S.hr.length ? Math.round(S.hr.reduce((a, b) => a + b, 0) / S.hr.length) : null;
    if (saved && TP.dataCenter) {
      TP.dataCenter.add("train", {
        ex: S.ex.id, side: S.session.side || "", sets: S.set, reps: sum.reps, partials: sum.partials,
        target: S.session.target, best: sum.best != null ? Math.round(sum.best) : null, avgPeak: sum.avgPeak != null ? Math.round(sum.avgPeak) : null,
        reachRate: sum.reachRate, formScore: sum.formScore, durationSec: Math.round(S.activeMs / 1000), hr: avgHr,
        src: S.src, plan: S.plan ? S.plan.plan.id : "", stage: S.plan ? S.plan.stage : "",
        rx: S.rx ? S.rx.rx.id : undefined, item: S.rx ? S.rx.idx : undefined
      });
    }
    if (sum.reps > 0) markPlanDone();
    renderPlan();
    let next = S.plan && S.plan.idx + 1 < S.plan.items.length ? `#/train?plan=${S.plan.plan.id}&stage=${S.plan.stage}&item=${S.plan.idx + 1}` : null;
    if (S.rx) {
      const pr = TP.store.rxProgress(S.rx.rx), n = pr.items.length;
      next = null;
      for (let k = 1; k <= n; k++) { const j = (S.rx.idx + k) % n; if (pr.items[j].done < pr.items[j].per) { next = "#/train?rx=" + j; break; } }
    }
    const back = S.rx || (TP.store && TP.store.rx()) ? ["#/patient", h.sum.dash] : ["#/data", h.sum.data];
    const row = (k, v) => `<div class="m-row"><span>${k}</span><b>${v}</b></div>`;
    modal(`
      <h3>${sum.reps ? "✓ " : ""}${h.sum.title} · ${esc(tx(S.ex.name))}</h3>
      ${row(h.sum.reps, sum.reps + (S.set > 1 ? " · " + fmt(h.sum.sets, { n: S.set }) : ""))}
      ${row(h.sum.partials, sum.partials)}
      ${row(h.sum.best, sum.best != null ? Math.round(sum.best) + "°" : "—")}
      ${row(h.sum.avgPeak, sum.avgPeak != null ? Math.round(sum.avgPeak) + "°" : "—")}
      ${row(h.sum.reach, sum.reps ? sum.reachRate + "% (" + cmp() + S.session.target + "°)" : "—")}
      ${row(h.sum.form, sum.formScore)}
      ${row(h.sum.time, fmtTime(S.activeMs))}
      ${avgHr ? row(h.sum.hr, avgHr + " bpm") : ""}
      ${sum.topIssue ? `<div class="m-note warn">${h.sum.issue}：${esc((h.rules[sum.topIssue] || [""])[0])}</div>` : ""}
      <div class="m-note">${S.src === "demo" ? h.sum.demoNote : saved ? h.sum.saved : h.sum.notSaved}</div>
      ${S.rx && saved ? `<div class="m-note ok">✓ ${h.rxCounted}</div>` : ""}
      <div class="m-btns">
        <button class="btn btn-ghost" id="mAgain">↺ ${h.sum.again}</button>
        ${next ? `<a class="btn btn-primary" href="${next}">${h.sum.next} →</a>` : `<a class="btn btn-primary" href="${back[0]}">${back[1]} →</a>`}
      </div>`);
    $("mAgain").onclick = () => { closeModal(); S.phase = "preview"; start(); };
  }
  function finishTest() {
    const h = T().train.test, sum = S.session.summary();
    S.phase = "done"; setControls(false); overlay("");
    TP.Voice.say(fmt(h.voiceDone, { n: sum.reps }), { urgent: true });
    const norm = chairNorm(S.test.age, S.test.sex);
    const below = norm != null && sum.reps < norm;
    const saved = S.src !== "demo";
    if (saved && TP.dataCenter) TP.dataCenter.add("test", { kind: "chair30", reps: sum.reps, age: S.test.age, sex: S.test.sex, below, src: S.src });
    modal(`
      <h3>${h.title}</h3>
      <div class="m-big">${sum.reps}<span>${h.unit}</span></div>
      <div class="m-row"><span>${h.ageSex}</span><b>${S.test.age} · ${S.test.sex === "f" ? h.f : h.m}</b></div>
      <div class="m-row"><span>${h.threshold}</span><b>${norm != null ? "< " + norm : "—"}</b></div>
      <div class="risk-badge ${norm == null ? "r2" : below ? "r4" : "r1"}" style="margin-top:14px">${norm == null ? h.noNorm : below ? h.below : h.ok}</div>
      <div class="m-note">${h.source}</div>
      <div class="m-note">${S.src === "demo" ? T().train.sum.demoNote : T().train.sum.saved}</div>
      <div class="m-btns"><button class="btn btn-ghost" id="mAgain">↺ ${h.again}</button><a class="btn btn-primary" href="#/assess">${h.back} →</a></div>`);
    $("mAgain").onclick = () => { closeModal(); S.phase = "preview"; start(); };
  }
  function modal(html) { $("trModalBody").innerHTML = html; $("trModal").classList.add("show"); }
  function closeModal() { const m = $("trModal"); if (m) m.classList.remove("show"); if (S && S.phase === "done") S.phase = "preview"; }

  function cleanup() {
    if (!S) return;
    cancelAnimationFrame(S.raf);
    TP.PoseAI.stopSource(S.video);
    TP.PoseAI.offStatus(onAIStatus);
    window.removeEventListener("resize", sizeCanvas);
    TP.Voice.stop();
    S = null;
  }

  TP.trainer = { pageHTML, init, cleanup };
})();
