/* ============================================================
   TelePulse · 远脉 — 姿态分析引擎（纯计算，不操作页面）
   · 由 MediaPipe 33 点「世界坐标」计算 3D 关节角度与体态特征（与拍摄角度无关）
   · OneEuroFilter / StableFlag / 滞回计数状态机 RepCounter：
     改编自开源项目 PostureVision（MIT License © 2026 Akshara Kumari）
     https://github.com/aksharaagarwal21/PostureVision
   · 康复化扩展：目标角可调、到位保持计时、左右侧自动识别、动作规则纠错、动作质量评分
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const D = 180 / Math.PI;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const V = (x, y, z) => ({ x, y, z });
  const sub = (a, b) => V(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));
  const scl = (a, k) => V(a.x * k, a.y * k, a.z * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
  const cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
  const len = a => Math.hypot(a.x, a.y, a.z);
  const unit = a => { const l = len(a); return l > 1e-9 ? scl(a, 1 / l) : V(0, 0, 0); };
  const mid = (a, b) => V((a.x + b.x) / 2, (a.y + b.y) / 2, ((a.z || 0) + (b.z || 0)) / 2);
  const asinD = x => Math.asin(clamp(x, -1, 1)) * D;
  function angleV(u, v) {
    const lu = len(u), lv = len(v);
    if (lu < 1e-9 || lv < 1e-9) return NaN;
    return Math.acos(clamp(dot(u, v) / (lu * lv), -1, 1)) * D;
  }
  const ang3 = (A, B, C) => angleV(sub(A, B), sub(C, B));

  /* MediaPipe Pose 33 点中用到的关键点（L/R 为本人左右） */
  const J = {
    L: { sh: 11, el: 13, wr: 15, hip: 23, kn: 25, an: 27, heel: 29, toe: 31, ear: 7 },
    R: { sh: 12, el: 14, wr: 16, hip: 24, kn: 26, an: 28, heel: 30, toe: 32, ear: 8 }
  };

  /* ---------- 体态特征 ----------
     world: 世界坐标（米，髋中点为原点，y 向下）；image: 归一化图像坐标（带 visibility） */
  function metrics(world, image) {
    const W = i => world[i];
    const vis = i => { const p = image && image[i]; return p && p.visibility != null ? p.visibility : 1; };
    const shMid = mid(W(11), W(12)), hipMid = mid(W(23), W(24));
    const up = unit(sub(shMid, hipMid));                       /* 躯干向上 */
    const shLine = sub(W(11), W(12));
    const lat = unit(sub(shLine, scl(up, dot(shLine, up))));  /* 本人左侧 */
    const fwd = unit(cross(lat, up));                          /* 身体正前方 */
    const vUp = V(0, -1, 0);
    const latH = unit(V(lat.x, 0, lat.z)), fwdH = unit(cross(latH, vUp));
    const m = { up, lat, fwd };
    m.trunkFwd = Math.atan2(dot(up, fwdH), dot(up, vUp)) * D;  /* 前倾 + / 后仰 - */
    m.trunkSide = Math.atan2(dot(up, latH), dot(up, vUp)) * D; /* 向左侧倾 + */
    m.lying = Math.abs(dot(up, vUp)) < 0.55;
    m.shTilt = asinD(dot(unit(shLine), up));                   /* 双肩高低差（相对躯干） */
    const earLine = sub(W(7), W(8));
    m.neckTilt = Math.atan2(dot(earLine, up), dot(earLine, lat)) * D; /* 头部侧屈（相对双肩） */
    const shW = Math.max(len(shLine), 1e-3);
    ["L", "R"].forEach(s => {
      const j = J[s], o = {};
      const sh = W(j.sh), el = W(j.el), wr = W(j.wr), hip = W(j.hip), kn = W(j.kn), an = W(j.an), heel = W(j.heel), toe = W(j.toe);
      const sgn = s === "L" ? 1 : -1;
      const thigh = unit(sub(kn, hip));
      o.armElev = angleV(sub(el, sh), sub(hip, sh));            /* 肩：上臂与躯干夹角（前屈/外展） */
      o.elbow = ang3(sh, el, wr);
      o.hip = ang3(sh, hip, kn);
      o.knee = ang3(hip, kn, an);
      o.hipFlex = 180 - o.hip;
      o.elbowFlex = 180 - o.elbow;
      o.kneeFlex = 180 - o.knee;
      o.legAbd = asinD(dot(thigh, lat) * sgn);                    /* 大腿向外侧偏离 */
      o.legFwd = asinD(dot(thigh, fwd));                          /* 大腿向前偏离 */
      const horiz = Math.hypot(toe.x - heel.x, (toe.z || 0) - (heel.z || 0));
      o.footPitch = Math.atan2(toe.y - heel.y, Math.max(horiz, 1e-4)) * D; /* 脚跟抬离地面的角度 */
      o.shrug = dot(sub(W(j.ear), sh), up) / shW;                /* 耳-肩距离（耸肩时变小） */
      /* 臀桥：肩-髋-膝夹角，髋部超过肩膝连线（反弓）时记为 >180° */
      const sk = sub(kn, sh), t = clamp(dot(sub(hip, sh), sk) / Math.max(dot(sk, sk), 1e-6), 0, 1);
      const onLine = V(sh.x + sk.x * t, sh.y + sk.y * t, (sh.z || 0) + sk.z * t);
      o.bridge = dot(sub(hip, onLine), fwd) > 0 ? 360 - o.hip : o.hip;
      o.vArm = Math.min(vis(j.sh), vis(j.el), vis(j.wr));
      o.vLeg = Math.min(vis(j.hip), vis(j.kn), vis(j.an));
      o.vFoot = Math.min(vis(j.an), vis(j.heel), vis(j.toe));
      m[s] = o;
    });
    m.vHead = Math.min(vis(0), vis(7), vis(8), vis(11), vis(12));
    return m;
  }

  /* ---------- 信号定义 ---------- */
  const SIG = {
    armElev: (m, s) => m[s].armElev,
    armElevBoth: m => Math.min(m.L.armElev, m.R.armElev),
    elbow: (m, s) => m[s].elbow,
    elbowFlex: (m, s) => m[s].elbowFlex,
    knee: (m, s) => m[s].knee,
    kneeFlex: (m, s) => m[s].kneeFlex,
    hipFlex: (m, s) => m[s].hipFlex,
    legAbd: (m, s) => m[s].legAbd,
    footPitch: (m, s) => m[s].footPitch,
    bridge: (m, s) => m[s].bridge,
    neckTilt: m => Math.abs(m.neckTilt)
  };
  const VIS = { armElev: "vArm", armElevBoth: "vArm", elbow: "vArm", elbowFlex: "vArm", knee: "vLeg", kneeFlex: "vLeg", hipFlex: "vLeg", legAbd: "vLeg", footPitch: "vFoot", bridge: "vLeg" };
  /* 画面上要高亮的肢体（关键点序列）与角度顶点三元组 */
  const LIMB = {
    armElev: s => [J[s].sh, J[s].el, J[s].wr], armElevBoth: () => [11, 13, 15, 12, 14, 16],
    elbow: s => [J[s].sh, J[s].el, J[s].wr], elbowFlex: s => [J[s].sh, J[s].el, J[s].wr],
    knee: s => [J[s].hip, J[s].kn, J[s].an], kneeFlex: s => [J[s].hip, J[s].kn, J[s].an],
    hipFlex: s => [J[s].hip, J[s].kn, J[s].an], legAbd: s => [J[s].hip, J[s].kn, J[s].an],
    footPitch: s => [J[s].an, J[s].heel, J[s].toe], bridge: s => [J[s].sh, J[s].hip, J[s].kn],
    neckTilt: () => [7, 8]
  };
  const TRI = {
    armElev: s => [J[s].hip, J[s].sh, J[s].el],
    elbow: s => [J[s].sh, J[s].el, J[s].wr], elbowFlex: s => [J[s].sh, J[s].el, J[s].wr],
    knee: s => [J[s].hip, J[s].kn, J[s].an], kneeFlex: s => [J[s].hip, J[s].kn, J[s].an],
    hipFlex: s => [J[s].sh, J[s].hip, J[s].kn], legAbd: s => [J[s].sh, J[s].hip, J[s].kn],
    bridge: s => [J[s].sh, J[s].hip, J[s].kn]
  };
  /* 信号值 → 三元组夹角（用于在画面上画「目标线」） */
  function toTri(sig, v) {
    if (sig === "hipFlex" || sig === "legAbd" || sig === "elbowFlex" || sig === "kneeFlex") return 180 - v;
    if (sig === "bridge") return v > 180 ? 360 - v : v;
    return v;
  }

  /* ---------- One Euro 滤波（Casiez et al., CHI 2012）· 改编自 PostureVision ---------- */
  function alphaOf(dt, cutoff) { const r = 2 * Math.PI * cutoff * dt; return r / (r + 1); }
  class OneEuroFilter {
    constructor(o) { o = o || {}; this.minCutoff = o.minCutoff || 1; this.beta = o.beta || 0; this.dCutoff = o.derivativeCutoff || 1; this.reset(); }
    reset() { this.value = null; this.deriv = 0; this.lastTs = null; }
    filter(x, ts) {
      if (!Number.isFinite(x)) return this.value == null ? x : this.value;
      if (this.value == null) { this.value = x; this.lastTs = ts; return x; }
      let dt = (ts - this.lastTs) / 1000;
      if (!(dt > 0)) dt = 1 / 30;
      this.lastTs = ts;
      this.deriv += alphaOf(dt, this.dCutoff) * ((x - this.value) / dt - this.deriv);
      this.value += alphaOf(dt, this.minCutoff + this.beta * Math.abs(this.deriv)) * (x - this.value);
      return this.value;
    }
  }

  /* 连续 on 帧才亮、连续 off 帧才灭，避免提示闪烁 · 改编自 PostureVision */
  class StableFlag {
    constructor(on, off) { this.on = on || 4; this.off = off || 8; this.reset(); }
    reset() { this.active = false; this.streak = 0; }
    update(cond) {
      if (cond === this.active) this.streak = 0;
      else if (++this.streak >= (cond ? this.on : this.off)) { this.active = cond; this.streak = 0; }
      return this.active;
    }
  }

  /* ---------- 滞回计数状态机 · 改编自 PostureVision RepCounter ----------
     对「角度变小」的动作直接处理；「角度变大」的动作内部取反后用同一套逻辑。
     rest → out（离开静止位，向目标运动）→ back（返回）→ rest 时结算一次。
     康复扩展：holdMs 到位保持、restRange 限制静止角漂移、fast 节奏提示。 */
  const REP_DEFAULT = {
    direction: "decrease", standingAngle: 170, restRange: [-360, 360],
    descentOffset: 20, returnOffset: 12, minRangeOfMotion: 45, goodDepthAngle: 100,
    bottomHysteresis: 8, confirmFrames: 2, plateauMs: 700, minRepMs: 700, fastRepMs: 1400, maxRepMs: 40000,
    maxDropoutMs: 1500, standingAdaptRate: 0.02, holdMs: 0
  };
  class RepCounter {
    constructor(config) { this.config = Object.assign({}, REP_DEFAULT, config); this.reset(); }
    reset() {
      this.reps = 0; this.partials = 0; this.phase = "rest"; this.history = []; this.current = null;
      this.pending = 0; this.lastReliable = null; this.lastAngle = null; this.lastTs = null;
    }
    configure(c) { Object.assign(this.config, c); }
    get sign() { return this.config.direction === "increase" ? -1 : 1; }
    get thresholds() {
      const c = this.config, rest = this.sign * c.standingAngle;
      return { rest, descent: rest - c.descentOffset, ret: rest - c.returnOffset, countable: rest - c.minRangeOfMotion };
    }
    update(frame) {
      const ts = frame.timestamp, angle = frame.angle;
      const reliable = frame.reliable !== false && Number.isFinite(angle);
      const c = this.config;
      let event = null;
      if (!reliable) {
        if (this.current && this.lastReliable != null && ts - this.lastReliable > c.maxDropoutMs) event = this.abort("tracking");
        this.lastTs = null;
        return this.snap(event);
      }
      const dt = this.lastTs == null ? 0 : Math.min(600, ts - this.lastTs);
      this.lastTs = ts; this.lastReliable = ts;
      const t = this.thresholds, x = this.sign * angle;
      if (this.phase === "rest") {
        if (x < t.descent) { if (++this.pending >= c.confirmFrames) this.start(x, ts); }
        else { this.pending = 0; this.adapt(angle); }
      }
      if (this.current) {
        this.track(x, ts, dt);
        if (this.phase === "out") {
          if (x > this.current.minX + c.bottomHysteresis) { this.phase = "back"; this.current.peakX = x; this.current.peakTime = ts; }
        } else if (this.phase === "back") {
          if (x <= this.current.minX) { this.phase = "out"; this.pending = 0; }
          else event = this.checkEnd(x, ts);
        }
      }
      this.lastAngle = angle;
      return this.snap(event);
    }
    start(x, ts) {
      this.phase = "out"; this.pending = 0;
      this.current = { startTime: ts, minX: x, bottomTime: ts, peakX: x, peakTime: ts, curHold: 0, maxHold: 0 };
    }
    track(x, ts, dt) {
      const rep = this.current, t = this.thresholds;
      if (x < rep.minX) { rep.minX = x; rep.bottomTime = ts; }
      if (x <= t.countable) { rep.curHold += dt; rep.maxHold = Math.max(rep.maxHold, rep.curHold); }
      else rep.curHold = 0;
    }
    checkEnd(x, ts) {
      const c = this.config, t = this.thresholds, rep = this.current;
      if (x > rep.peakX + 1) { rep.peakX = x; rep.peakTime = ts; }
      if (x >= t.ret) {
        if (++this.pending >= c.confirmFrames) return this.finish(ts);
        return null;
      }
      this.pending = 0;
      /* 回到了静止位附近但没越过返回线（静止角标定偏差）：平台期也结算 */
      const nearTop = rep.peakX >= t.rest - 2 * c.returnOffset;
      const plateaued = ts - rep.peakTime >= c.plateauMs;
      const climbed = rep.peakX - rep.minX >= 0.75 * (t.rest - rep.minX);
      if (nearTop && plateaued && climbed) {
        const ev = this.finish(ts);
        this.setRest(this.sign * (rep.peakX + c.returnOffset / 2));
        return ev;
      }
      return null;
    }
    finish(ts) {
      const c = this.config, t = this.thresholds, rep = this.current;
      const dur = ts - rep.startTime, rom = t.rest - rep.minX;
      const reached = rep.minX <= this.sign * c.goodDepthAngle;
      let reason = null;
      if (rom < c.minRangeOfMotion) reason = "range";
      else if (dur < c.minRepMs) reason = "fast";
      else if (dur > c.maxRepMs) reason = "slow";
      else if (c.holdMs > 0 && rep.maxHold < c.holdMs * 0.8) reason = "hold";
      const rec = {
        index: reason ? null : this.reps + 1, counted: !reason, reason,
        peak: this.sign * rep.minX, reached, rom, durationMs: dur, holdMs: rep.maxHold,
        fast: !reason && dur < c.fastRepMs, endTime: ts
      };
      if (reason) this.partials++; else this.reps++;
      this.history.push(rec);
      this.phase = "rest"; this.current = null; this.pending = 0;
      return { type: reason ? "partial" : "rep", rep: rec };
    }
    abort(reason) { this.phase = "rest"; this.current = null; this.pending = 0; return { type: "aborted", reason }; }
    setRest(a) { const r = this.config.restRange; this.config.standingAngle = clamp(a, r[0], r[1]); }
    adapt(angle) {
      const c = this.config;
      if (this.lastAngle == null || Math.abs(angle - this.lastAngle) > 1.5) return;
      this.setRest(c.standingAngle + c.standingAdaptRate * (angle - c.standingAngle));
    }
    snap(event) { return { reps: this.reps, partials: this.partials, phase: this.phase, event }; }
  }

  /* ---------- 动作规则（康复纠错）---------- */
  const sidesOf = c => (c.side === "B" ? ["L", "R"] : [c.side]);
  const RULES = {
    trunkLean: { sev: "warn", when: (m, c) => c.inRep && c.base && Math.abs(m.trunkFwd - c.base.trunkFwd) > 15 },
    leanBack: { sev: "warn", when: (m, c) => c.inRep && c.base && m.trunkFwd - c.base.trunkFwd < -12 },
    trunkSide: { sev: "warn", when: (m, c) => c.inRep && c.base && Math.abs(m.trunkSide - c.base.trunkSide) > 10 },
    shrug: { sev: "warn", when: (m, c) => c.inRep && c.base && sidesOf(c).some(s => m[s].armElev < 120 && m[s].shrug < c.base[s + "shrug"] * 0.7) },
    elbowStraight: { sev: "warn", when: (m, c) => c.inRep && sidesOf(c).some(s => m[s].elbow < 140) },
    abdTooHigh: { sev: "warn", when: (m, c) => sidesOf(c).some(s => m[s].armElev > 125) },
    armsUneven: { sev: "warn", when: (m, c) => c.inRep && Math.abs(m.L.armElev - m.R.armElev) > 25 },
    upperArmDrift: { sev: "err", when: (m, c) => c.inRep && sidesOf(c).some(s => m[s].armElev > 40) },
    shoulderLevel: { sev: "warn", when: (m, c) => c.inRep && c.base && Math.abs(m.shTilt - c.base.shTilt) > 8 },
    thighLift: { sev: "warn", when: (m, c) => c.inRep && c.base && sidesOf(c).some(s => c.base[s + "hip"] - m[s].hip > 15) },
    thighForward: { sev: "warn", when: (m, c) => c.inRep && sidesOf(c).some(s => m[s].hipFlex > 25) },
    kneeTooDeep: { sev: "err", when: (m, c) => sidesOf(c).some(s => m[s].knee < 70) },
    kneeStraight: { sev: "warn", when: (m, c) => c.inRep && sidesOf(c).some(s => m[s].knee < 155) },
    hipHyperext: { sev: "err", when: (m, c) => sidesOf(c).some(s => m[s].bridge > 192) },
    legForward: { sev: "warn", when: (m, c) => c.inRep && sidesOf(c).some(s => m[s].legFwd > 20) }
  };

  /* ---------- 训练会话：一帧姿态 → 角度 / 计数 / 纠错 / 统计 ---------- */
  class Session {
    constructor(ex, opt) {
      opt = opt || {};
      this.ex = ex;
      this.sideMode = ex.side === "both" ? "B" : (opt.side === "L" || opt.side === "R" ? opt.side : "auto");
      this.side = this.sideMode === "auto" ? null : this.sideMode;
      this.filter = new OneEuroFilter({ minCutoff: 1.2, beta: 0.02, derivativeCutoff: 1 });
      this.flags = {};
      (ex.rules || []).forEach(r => { if (RULES[r]) this.flags[r] = new StableFlag(4, 10); });
      this.hist = { L: [], R: [] };
      this.base = null; this.baseN = 0;
      this.setTarget(opt.target != null ? opt.target : ex.target);
      this.resetStats();
    }
    setTarget(target) {
      const ex = this.ex;
      this.target = target;
      const range = Math.max(6, Math.abs(target - ex.rest));
      const cfg = {
        direction: ex.dir, restRange: ex.restRange || [-360, 360], goodDepthAngle: target,
        descentOffset: Math.max(4, range * 0.25), returnOffset: Math.max(3, range * 0.15),
        minRangeOfMotion: Math.max(6, range * 0.6), bottomHysteresis: clamp(range * 0.12, 3, 8),
        holdMs: ex.holdMs || 0, minRepMs: ex.minRepMs || 700, fastRepMs: (ex.minRepMs || 700) * 2
      };
      if (!this.counter) this.counter = new RepCounter(Object.assign({ standingAngle: ex.rest }, cfg));
      else this.counter.configure(cfg);
    }
    resetStats() {
      this.counter.reset();
      this.stats = { frames: 0, repFrames: 0, bad: 0, best: null, reps: [], partials: 0, issues: {} };
      this.note = null;
    }
    pickSide(m) {
      if (this.sideMode !== "auto") return this.sideMode;
      const sig = SIG[this.ex.signal], vk = VIS[this.ex.signal];
      const ok = ["L", "R"].filter(s => m[s][vk] >= 0.5);
      if (!ok.length) return null;
      if (this.counter.phase !== "rest" && this.side && ok.includes(this.side)) return this.side;
      if (ok.length === 1) return this.switchTo(ok[0], m);
      const act = s => { const h = this.hist[s]; return h.length < 5 ? 0 : Math.max(...h) - Math.min(...h); };
      const aL = act("L"), aR = act("R");
      if (Math.abs(aL - aR) > 6) return this.switchTo(aL > aR ? "L" : "R", m);
      const rr = this.ex.restRange, inRest = s => { const v = sig(m, s); return v >= rr[0] && v <= rr[1]; };
      if (inRest("L") !== inRest("R")) return this.switchTo(inRest("L") ? "L" : "R", m);
      if (this.side && ok.includes(this.side)) return this.side;
      return this.switchTo(m.R[vk] >= m.L[vk] ? "R" : "L", m);
    }
    switchTo(s, m) {
      if (s !== this.side && this.counter.phase === "rest") {
        const v = SIG[this.ex.signal](m, s), rr = this.ex.restRange;
        this.counter.setRest(v >= rr[0] && v <= rr[1] ? v : this.ex.rest);
        this.filter.reset();
      }
      this.side = s;
      return s;
    }
    captureBase(m) {
      const b = {
        trunkFwd: m.trunkFwd, trunkSide: m.trunkSide, shTilt: m.shTilt,
        Lshrug: m.L.shrug, Rshrug: m.R.shrug, Lhip: m.L.hip, Rhip: m.R.hip
      };
      if (!this.base) { this.base = b; this.baseN = 1; return; }
      const a = this.baseN < 15 ? 1 / ++this.baseN : 0.04;
      Object.keys(b).forEach(k => { if (Number.isFinite(b[k])) this.base[k] += a * (b[k] - this.base[k]); });
    }
    /* pose: { world, image } 或 null；ts: 毫秒时间戳 */
    update(pose, ts) {
      const ex = this.ex, sigName = ex.signal;
      const out = { ok: false, side: this.side, target: this.target, rest: this.counter.config.standingAngle, holdTarget: ex.holdMs || 0, fb: [] };
      if (!pose || !pose.world || !pose.image) {
        const s = this.counter.update({ angle: NaN, timestamp: ts, reliable: false });
        return this.finishFrame(out, s, "noPerson");
      }
      const m = metrics(pose.world, pose.image);
      out.m = m;
      ["L", "R"].forEach(s => {
        if (sigName === "armElevBoth" || sigName === "neckTilt") return;
        const v = SIG[sigName](m, s);
        if (Number.isFinite(v)) { const h = this.hist[s]; h.push(v); if (h.length > 60) h.shift(); }
      });
      const side = this.pickSide(m);
      if (side == null || (sigName === "neckTilt" && m.vHead < 0.5) || (sigName === "armElevBoth" && Math.min(m.L.vArm, m.R.vArm) < 0.5)) {
        const s = this.counter.update({ angle: NaN, timestamp: ts, reliable: false });
        return this.finishFrame(out, s, "partial");
      }
      const raw = side === "B" ? SIG[sigName](m) : SIG[sigName](m, side);
      if (!Number.isFinite(raw)) {
        const s = this.counter.update({ angle: NaN, timestamp: ts, reliable: false });
        return this.finishFrame(out, s, "partial");
      }
      const angle = this.filter.filter(raw, ts);
      const snap = this.counter.update({ angle, timestamp: ts });
      const inRep = this.counter.phase !== "rest";
      const cfg = this.counter.config;
      if (!inRep && Math.abs(angle - cfg.standingAngle) < cfg.descentOffset) this.captureBase(m);
      /* 动作规则 */
      const ctx = { inRep, base: this.base, side };
      Object.keys(this.flags).forEach(id => {
        let cond = false;
        try { cond = !!RULES[id].when(m, ctx); } catch (e) { cond = false; }
        if (this.flags[id].update(cond)) out.fb.push({ id, sev: RULES[id].sev });
      });
      out.fb.sort((a, b) => (a.sev === "err" ? 0 : 1) - (b.sev === "err" ? 0 : 1));
      /* 统计 */
      const st = this.stats;
      st.frames++;
      if (inRep) {
        st.repFrames++;
        if (out.fb.length) {
          st.bad += out.fb[0].sev === "err" ? 1 : 0.5;
          out.fb.forEach(f => { st.issues[f.id] = (st.issues[f.id] || 0) + 1; });
        }
      }
      const sign = this.counter.sign;
      if (st.best == null || sign * angle < sign * st.best) st.best = angle;
      out.ok = true; out.side = side; out.raw = raw; out.angle = angle;
      const cur = this.counter.current;
      out.peak = cur ? sign * cur.minX : null;
      out.holdMs = cur ? cur.curHold : 0;
      out.inZone = cur ? sign * angle <= this.counter.thresholds.countable : false;
      out.tri = TRI[sigName] && side !== "B" ? TRI[sigName](side) : null;
      out.limb = LIMB[sigName] ? LIMB[sigName](side) : null;
      return this.finishFrame(out, snap, null);
    }
    finishFrame(out, snap, reason) {
      out.reason = reason;
      out.phase = this.counter.phase;
      out.reps = this.counter.reps;
      out.partials = this.counter.partials;
      out.rest = this.counter.config.standingAngle;
      out.event = snap.event;
      if (snap.event && snap.event.type === "rep") this.stats.reps.push(snap.event.rep);
      if (snap.event && snap.event.type === "partial") this.stats.partials++;
      if (out.angle != null) {
        const span = this.target - out.rest;
        out.progress = Math.abs(span) < 1e-6 ? 0 : (out.angle - out.rest) / span;
      }
      return out;
    }
    summary() {
      const st = this.stats, reps = st.reps, n = reps.length;
      const avg = f => (n ? reps.reduce((a, r) => a + f(r), 0) / n : 0);
      const issues = Object.keys(st.issues).sort((a, b) => st.issues[b] - st.issues[a]);
      return {
        reps: n, partials: st.partials,
        best: st.best, avgPeak: n ? avg(r => r.peak) : null,
        reachRate: n ? Math.round(100 * reps.filter(r => r.reached).length / n) : 0,
        formScore: st.repFrames ? Math.max(0, Math.round(100 * (1 - st.bad / st.repFrames))) : 100,
        avgRepSec: n ? avg(r => r.durationMs) / 1000 : 0,
        topIssue: issues[0] || null
      };
    }
  }

  TP.Engine = { metrics, SIG, VIS, LIMB, TRI, toTri, J, OneEuroFilter, StableFlag, RepCounter, Session, RULES };
})();
