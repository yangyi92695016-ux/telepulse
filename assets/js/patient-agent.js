/* ============================================================
   TelePulse · 远脉 — 患者端引擎（远程随访）
   画面（摄像头 / 演示人体）→ MediaPipe 姿态 → 角度 · 计数 · 纠错（本机计算）
     → 本地语音提示 + 发给治疗师：骨架流（约 12 帧/秒）、训练状态、计数事件
   · 训练节奏（动作 / 目标角 / 组数 / 次数 / 开始 / 暂停 / 结束）可由治疗师远程下发
   · 「仅骨架」隐私模式：不发送视频画面，只发送 33 个关键点坐标（每秒约 4 KB）
   · 演示人体：绘制一个「模拟摄像头画面」（人体模型 + 房间），可作为视频流发送
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const U = TP.U;
  const T = () => TP.I18N[TP.LANG.current] || TP.I18N.zh;
  const POSE_HZ = 12, STATE_HZ = 3;

  /* ---------- 模拟摄像头画面：人体模型 ---------- */
  function drawRoom(ctx, W, H, props) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#2b3a4f"); g.addColorStop(0.62, "#3a4a60"); g.addColorStop(0.62, "#4a3f37"); g.addColorStop(1, "#2f2823");
    const floor = props && props.floor != null ? props.floor : 0.9;
    ctx.fillStyle = "#334256"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    /* 墙面与地板 */
    ctx.fillStyle = "#3b4b61"; ctx.fillRect(0, 0, W, floor * H);
    const fg = ctx.createLinearGradient(0, floor * H, 0, H);
    fg.addColorStop(0, "#5b4a3c"); fg.addColorStop(1, "#3c3129");
    ctx.fillStyle = fg; ctx.fillRect(0, floor * H, W, H - floor * H);
    /* 窗户 */
    ctx.fillStyle = "rgba(186,214,255,.16)"; ctx.fillRect(W * 0.07, H * 0.1, W * 0.2, H * 0.3);
    ctx.strokeStyle = "rgba(220,232,250,.22)"; ctx.lineWidth = Math.max(2, W * 0.004);
    ctx.strokeRect(W * 0.07, H * 0.1, W * 0.2, H * 0.3);
    ctx.beginPath(); ctx.moveTo(W * 0.17, H * 0.1); ctx.lineTo(W * 0.17, H * 0.4); ctx.moveTo(W * 0.07, H * 0.25); ctx.lineTo(W * 0.27, H * 0.25); ctx.stroke();
    /* 绿植 */
    ctx.fillStyle = "rgba(90,140,100,.5)";
    ctx.beginPath(); ctx.ellipse(W * 0.9, floor * H - H * 0.16, W * 0.035, H * 0.11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(120,90,70,.75)"; ctx.fillRect(W * 0.875, floor * H - H * 0.07, W * 0.05, H * 0.07);
    /* 家具：椅子 / 垫子 / 墙 */
    if (props && props.chair) {
      const c = props.chair, y = c.y * H, x0 = c.x0 * W, x1 = c.x1 * W;
      ctx.fillStyle = "#6b5444"; ctx.fillRect(Math.min(x0, x1), y - H * 0.012, Math.abs(x1 - x0), H * 0.03);
      ctx.fillRect(x0 - W * 0.006, y - (floor * H - y) * 0.95, W * 0.012, (floor * H - y) * 0.95);
      ctx.fillRect(x0 - W * 0.006, y, W * 0.012, floor * H - y);
      ctx.fillRect(x1 - W * 0.006, y, W * 0.012, floor * H - y);
    }
    if (props && props.mat) { ctx.fillStyle = "#4f6d8a"; ctx.fillRect(W * 0.08, floor * H - H * 0.004, W * 0.84, H * 0.022); }
    if (props && props.wall != null) { ctx.fillStyle = "rgba(210,220,235,.18)"; ctx.fillRect(props.wall * W - W * 0.02, 0, W * 0.02, floor * H); }
  }
  function capsule(ctx, a, b, w, col) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  function drawMannequin(ctx, lm, W, H) {
    if (!lm) return;
    const P = i => ({ x: lm[i].x * W, y: lm[i].y * H, v: lm[i].visibility == null ? 1 : lm[i].visibility });
    const s11 = P(11), s12 = P(12), h23 = P(23), h24 = P(24);
    const scale = Math.hypot(s11.x - h23.x, s11.y - h23.y) || H * 0.2;
    const skin = "#e8c4a8", shirt = "#5d8fd6", shirtFar = "#4a74b0", pants = "#3d4f6b", pantsFar = "#33425a";
    /* 远侧肢体（侧面机位时可见度低）画在躯干后面，近侧画在前面 */
    const limbs = [[23, 25, 27, "leg"], [24, 26, 28, "leg"], [11, 13, 15, "arm"], [12, 14, 16, "arm"]];
    const isFar = l => Math.min(P(l[0]).v, P(l[1]).v, P(l[2]).v) < 0.8;
    const drawLimb = ([a, b, c, kind]) => {
      const fa = isFar([a, b, c]);
      if (kind === "leg") {
        capsule(ctx, P(a), P(b), scale * 0.2, fa ? pantsFar : pants);
        capsule(ctx, P(b), P(c), scale * 0.17, fa ? pantsFar : pants);
      } else {
        capsule(ctx, P(a), P(b), scale * 0.14, fa ? shirtFar : shirt);
        capsule(ctx, P(b), P(c), scale * 0.115, fa ? "#cfa98e" : skin);
      }
    };
    const torso = () => {
      ctx.fillStyle = shirt;
      ctx.beginPath(); ctx.moveTo(s11.x, s11.y); ctx.lineTo(s12.x, s12.y); ctx.lineTo(h24.x, h24.y); ctx.lineTo(h23.x, h23.y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = shirt; ctx.lineWidth = scale * 0.22; ctx.lineJoin = "round"; ctx.stroke();
    };
    limbs.filter(isFar).forEach(drawLimb);
    torso();
    limbs.filter(l => !isFar(l)).forEach(drawLimb);
    /* 脚 */
    [[27, 31], [28, 32]].forEach(([a, b]) => capsule(ctx, P(a), P(b), scale * 0.09, "#2a2f3a"));
    /* 手 */
    [15, 16].forEach(i => { ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(P(i).x, P(i).y, scale * 0.06, 0, Math.PI * 2); ctx.fill(); });
    /* 头颈 */
    const e7 = P(7), e8 = P(8), n0 = P(0);
    const hx = (e7.x + e8.x) / 2, hy = (e7.y + e8.y) / 2;
    const r = Math.max(scale * 0.2, Math.hypot(e7.x - e8.x, e7.y - e8.y) * 0.62, Math.hypot(n0.x - hx, n0.y - hy) * 1.05);
    const mx = (s11.x + s12.x) / 2, my = (s11.y + s12.y) / 2;
    capsule(ctx, { x: mx, y: my }, { x: hx, y: hy }, scale * 0.12, skin);
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#3a2c26"; ctx.beginPath(); ctx.arc(hx, hy - r * 0.18, r * 1.02, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  }

  /* ---------- 骨架压缩：33 点 × (x, y, 可见度) → 整数数组 ---------- */
  function packLm(lm) {
    const out = new Array(99);
    for (let i = 0; i < 33; i++) {
      const p = lm[i] || { x: 0, y: 0, visibility: 0 };
      out[i * 3] = Math.round(U.clamp(p.x, -0.5, 1.5) * 1000);
      out[i * 3 + 1] = Math.round(U.clamp(p.y, -0.5, 1.5) * 1000);
      out[i * 3 + 2] = Math.round(U.clamp(p.visibility == null ? 1 : p.visibility, 0, 1) * 9);
    }
    return out;
  }
  function unpackLm(k) {
    if (!Array.isArray(k) || k.length < 99) return null;
    const lm = new Array(33);
    for (let i = 0; i < 33; i++) lm[i] = { x: k[i * 3] / 1000, y: k[i * 3 + 1] / 1000, visibility: k[i * 3 + 2] / 9 };
    return lm;
  }

  class PatientAgent {
    /* o: { src:"camera"|"demo", video, feed(canvas: 模拟画面), view(canvas: 叠加层，可无), mirror, voice, onPose, onState, onEvent, onLocal } */
    constructor(o) {
      this.o = o || {};
      this.src = this.o.src || "demo";
      this.video = this.o.video || null;
      this.feed = this.o.feed || document.createElement("canvas");
      this.view = this.o.view || null;
      this.ex = TP.REHAB.byId(this.o.ex) || TP.REHAB.byId("shoulder_abd");
      this.cfg = { sets: 2, reps: 8, target: this.ex.target, restSec: 20 };
      this.phase = "preview"; this.set = 1; this.prevPhase = null;
      this.activeMs = 0; this.lastTick = 0; this.cdUntil = 0; this.restUntil = 0;
      this.sets = []; this.lastPoseAt = 0; this.lastStateAt = 0; this.lastDemo = 0;
      this.fps = 0; this.fpsN = 0; this.fpsAt = 0; this.last = null; this.lastPose = null;
      this.flash = 0; this.aspect = 4 / 3; this.alive = true;
      this.newSession();
    }
    newSession() { this.session = new TP.Engine.Session(this.ex, { target: this.cfg.target }); }
    async start() {
      await this.setSource(this.src);
      this.loop = this.loop.bind(this);
      this.raf = requestAnimationFrame(this.loop);
      /* 后备节拍：页面隐藏、或浏览器暂停了动画帧（窗口被遮挡 / 内嵌页面等）时，仍以 10 帧/秒继续识别和发送 */
      this.timer = setInterval(() => { const now = performance.now(); if (document.hidden || now - (this.lastLoop || 0) > 300) this.step(now); }, 100);
    }
    async setSource(src) {
      this.src = src;
      this.last = null; this.lastVT = -1;
      if (this.session) this.session.filter.reset();
      if (src === "demo") {
        if (this.video) TP.PoseAI.stopSource(this.video);
        this.demo = new TP.Demo(this.ex.id, { aspect: 4 / 3 });
        this.aspect = 4 / 3;
        this.feed.width = 640; this.feed.height = 480;
        return;
      }
      await TP.PoseAI.load();
      await TP.PoseAI.startCamera(this.video);
      this.aspect = (this.video.videoWidth || 4) / (this.video.videoHeight || 3);
    }
    /* 发给对方的视频轨道：摄像头画面 / 模拟画面 */
    videoTrack() {
      if (this.src === "camera") { const s = this.video && this.video.srcObject; return s ? s.getVideoTracks()[0] || null : null; }
      if (!this.feedStream) this.feedStream = this.feed.captureStream ? this.feed.captureStream(15) : null;
      return this.feedStream ? this.feedStream.getVideoTracks()[0] : null;
    }

    /* ---------- 治疗师远程指令 ---------- */
    command(c) {
      const h = T().train;
      switch (c.op) {
        case "ex": {
          const ex = TP.REHAB.byId(c.ex);
          if (!ex) return;
          if (this.isRunning()) this.stop(true);
          this.ex = ex;
          this.cfg.target = U.clamp(Number.isFinite(+c.tg) && c.tg != null ? +c.tg : ex.target, ex.targetRange[0], ex.targetRange[1]);
          this.cfg.sets = U.clamp(+c.sets || 2, 1, 10);
          this.cfg.reps = U.clamp(+c.reps || 8, 1, 60);
          this.newSession();
          if (this.src === "demo") this.demo = new TP.Demo(ex.id, { aspect: 4 / 3 });
          this.say(U.tx(ex.name), true);
          break;
        }
        case "target":
          if (!Number.isFinite(+c.tg) || c.tg == null) break;
          this.cfg.target = U.clamp(+c.tg, this.ex.targetRange[0], this.ex.targetRange[1]);
          this.session.setTarget(this.cfg.target);
          break;
        case "start": this.begin(); break;
        case "pause": if (this.phase !== "paused") this.togglePause(); break;
        case "resume": if (this.phase === "paused") this.togglePause(); break;
        case "stop": this.stop(false); break;
      }
      this.pushState(true);
      this.emit("command", c);
      void h;
    }
    say(text, urgent) { if (this.o.voice !== false) TP.Voice.say(text, { urgent: !!urgent }); }
    emit(type, data) { if (this.o.onEvent) this.o.onEvent(type, data); }

    isRunning() { return ["countdown", "active", "rest", "paused"].indexOf(this.phase) >= 0; }
    begin() {
      if (this.isRunning()) return;
      this.newSession();
      this.set = 1; this.sets = []; this.activeMs = 0; this.startedAt = Date.now();
      this.phase = "countdown"; this.cdUntil = performance.now() + 3000;
      this.say(T().train.voice.ready, true);
      this.pushState(true);
    }
    togglePause() {
      if (this.phase === "paused") {
        this.phase = this.prevPhase || "active";
        const gap = performance.now() - this.pausedAt;
        if (this.phase === "rest") this.restUntil += gap;
        if (this.phase === "countdown") this.cdUntil = performance.now() + 3000;
      } else if (this.isRunning()) {
        this.prevPhase = this.phase; this.phase = "paused"; this.pausedAt = performance.now();
        TP.Voice.stop();
      }
      this.pushState(true);
    }
    stop(silent) {
      if (!this.isRunning()) return;
      this.finish(!silent);
    }
    finish(announce) {
      const sum = this.session.summary();
      this.sets.push({ set: this.set, reps: sum.reps });
      const total = this.sets.reduce((a, s) => a + s.reps, 0);
      this.phase = "done";
      const result = {
        ex: this.ex.id, target: this.session.target, sets: this.sets.length, reps: total, partials: sum.partials,
        best: sum.best != null ? Math.round(sum.best) : null, reachRate: sum.reachRate, formScore: sum.formScore,
        durationSec: Math.round(this.activeMs / 1000), topIssue: sum.topIssue, src: this.src
      };
      if (announce) this.say(T().train.voice.allDone, true);
      this.emit("done", result);
      this.pushState(true);
      return result;
    }
    timers(now) {
      if (this.phase === "countdown" && now >= this.cdUntil) {
        this.phase = "active"; this.session.counter.reset();
        if (this.src === "demo") this.demo = new TP.Demo(this.ex.id, { aspect: 4 / 3 });
        this.say(T().train.voice.go0, true);
        this.pushState(true);
      } else if (this.phase === "rest" && now >= this.restUntil) {
        this.set++;
        this.session.counter.reset();
        if (this.src === "demo") this.demo = new TP.Demo(this.ex.id, { aspect: 4 / 3 });
        this.phase = "active";
        this.say(U.fmt(T().train.voice.go, { n: this.set }), true);
        this.pushState(true);
      }
      if (this.phase === "active" && this.lastTick) this.activeMs += now - this.lastTick;
      this.lastTick = now;
    }
    handle(st, now) {
      const h = T().train, ev = st.event, active = this.phase === "active";
      if (ev && ev.type === "rep") {
        this.flash = 1;
        const r = ev.rep;
        this.emit("rep", { n: st.reps, ok: !!r.reached, peak: Math.round(r.peak), dur: Math.round(r.durationMs), fast: !!r.fast, set: this.set, counted: active });
        if (active) {
          this.say(String(st.reps), true);
          if (st.reps >= this.cfg.reps) {
            if (this.set >= this.cfg.sets) { setTimeout(() => { if (this.phase === "active") this.finish(true); }, 350); return; }
            this.sets.push({ set: this.set, reps: st.reps });
            this.phase = "rest";
            this.restUntil = now + (this.src === "demo" ? 5000 : this.cfg.restSec * 1000);
            setTimeout(() => this.say(U.fmt(h.voice.setDone, { n: this.set }), true), 600);
            this.pushState(true);
          }
        }
      } else if (ev && ev.type === "partial") {
        this.emit("partial", { reason: ev.rep.reason, counted: active });
        if (active) this.say(h.voice.partial[ev.rep.reason] || "");
      }
      if (active && st.fb && st.fb.length) {
        const f = st.fb[0];
        TP.Voice.say(h.rules[f.id] ? h.rules[f.id][1] : "", { key: f.id, gap: 2500, repeatGap: 7000 });
      }
    }

    /* ---------- 主循环 ---------- */
    loop() {
      if (!this.alive) return;
      this.raf = requestAnimationFrame(this.loop);
      this.lastLoop = performance.now();
      this.step(this.lastLoop);
    }
    step(now) {
      if (!this.alive) return;
      this.timers(now);
      let pose = null;
      if (this.src === "demo") {
        if (now - this.lastDemo < 30) return;
        this.lastDemo = now;
        pose = this.demo.frame(now);
        const c = this.feed, ctx = c.getContext("2d");
        drawRoom(ctx, c.width, c.height, pose.props);
        drawMannequin(ctx, pose.image, c.width, c.height);
      } else {
        const v = this.video;
        if (!v || v.readyState < 2 || TP.PoseAI.status !== "ready") return;
        if (v.currentTime === this.lastVT) return;
        this.lastVT = v.currentTime;
        const r = TP.PoseAI.detect(v);
        pose = r && !r.none && r.world ? r : null;
        if (v.videoWidth) this.aspect = v.videoWidth / v.videoHeight;
      }
      this.fpsN++;
      if (now - this.fpsAt > 1000) { this.fps = this.fpsN; this.fpsN = 0; this.fpsAt = now; }
      const counting = this.phase === "active" || this.phase === "preview";
      let st;
      if (counting) { st = this.session.update(pose, now); this.handle(st, now); }
      else st = Object.assign({}, this.last || {}, { ok: !!pose, event: null, fb: [], tri: null });
      this.last = st; this.lastPose = pose;
      if (this.view) this.drawView(pose, st);
      this.flash = Math.max(0, this.flash - 0.05);
      if (now - this.lastPoseAt >= 1000 / POSE_HZ) { this.lastPoseAt = now; this.pushPose(pose, st); }
      if (now - this.lastStateAt >= 1000 / STATE_HZ) this.pushState(false);
      if (this.o.onLocal) this.o.onLocal(st, now);
    }
    drawView(pose, st) {
      const c = this.view, ctx = c.getContext("2d"), d = Math.min(window.devicePixelRatio || 1, 2);
      ctx.clearRect(0, 0, c.width, c.height);
      if (!pose) return;
      const fbSev = st.fb && st.fb.length ? st.fb[0].sev : null;
      const col = fbSev === "err" ? "#ff4757" : fbSev === "warn" ? "#f7b731" : st.inZone ? "#34d399" : "#fbbf24";
      TP.Draw.pose(ctx, pose.image, c.width, c.height, {
        dpr: d, mirror: this.src === "camera" && this.o.mirror !== false, limb: st.limb, color: col, tri: st.tri,
        label: st.angle != null && st.ok ? Math.round(st.angle) + "°" : "",
        targetTri: this.ex.ray && st.tri ? TP.Engine.toTri(this.ex.signal, this.session.target) : null,
        targetLabel: this.ex.ray && st.tri ? T().train.targetShort : ""
      });
    }
    pushPose(pose, st) {
      if (!this.o.onPose) return;
      this.o.onPose({
        t: Date.now(), as: Math.round(this.aspect * 1000) / 1000,
        a: st.angle != null && st.ok ? Math.round(st.angle * 10) / 10 : null,
        g: st.progress != null ? Math.round(st.progress * 100) / 100 : null,
        ph: st.phase, r: st.reps || 0, z: !!st.inZone, sd: st.side || null,
        fb: (st.fb || []).map(f => f.id + ":" + f.sev),
        tri: st.tri || null, lb: st.limb || null, rs: st.rest != null ? Math.round(st.rest) : null,
        k: pose ? packLm(pose.image) : null, pr: this.src === "demo" && pose ? pose.props : null
      });
    }
    snapshot() {
      const sum = this.session.summary(), now = performance.now();
      return {
        t: "state", ex: this.ex.id, tg: this.session.target, sets: this.cfg.sets, reps: this.cfg.reps, set: this.set,
        n: this.last ? this.last.reps || 0 : 0, ph: this.phase, best: sum.best != null ? Math.round(sum.best) : null,
        reach: sum.reps ? sum.reachRate : null, form: sum.reps || this.session.stats.repFrames > 30 ? sum.formScore : null,
        part: sum.partials, hr: TP.heart && TP.heart.real && TP.heart.hr ? Math.round(TP.heart.hr) : null,
        src: this.src, fps: this.fps, ms: TP.PoseAI.ms ? Math.round(TP.PoseAI.ms) : null,
        cd: this.phase === "countdown" ? Math.max(0, Math.ceil((this.cdUntil - now) / 1000)) : null,
        rest: this.phase === "rest" ? Math.max(0, Math.ceil((this.restUntil - now) / 1000)) : null,
        act: Math.round(this.activeMs / 1000)
      };
    }
    pushState(force) {
      this.lastStateAt = performance.now();
      if (this.o.onState) this.o.onState(this.snapshot(), force);
    }
    destroy() {
      this.alive = false;
      cancelAnimationFrame(this.raf); clearInterval(this.timer);
      if (this.src === "camera" && this.video) TP.PoseAI.stopSource(this.video);
      if (this.feedStream) { this.feedStream.getTracks().forEach(t => t.stop()); this.feedStream = null; }
      TP.Voice.stop();
    }
  }

  PatientAgent.packLm = packLm;
  PatientAgent.unpackLm = unpackLm;
  PatientAgent.drawRoom = drawRoom;
  PatientAgent.drawMannequin = drawMannequin;
  TP.PatientAgent = PatientAgent;
})();
