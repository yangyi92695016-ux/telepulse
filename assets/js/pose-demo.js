/* ============================================================
   TelePulse · 远脉 — 演示人体 + 骨架渲染 + 首页动态
   · 用正向运动学生成与 MediaPipe 同格式的 33 点（图像坐标 + 世界坐标），
     没有摄像头也能完整演示「姿态 → 角度 → 计数 → 纠错」整条 AI 链路，也用于自测
   · 演示动作会随机出现幅度不足、代偿等情况，用来展示纠错提示
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const R = Math.PI / 180;
  const V = (x, y, z) => ({ x, y, z: z || 0 });
  const add = (a, b) => V(a.x + b.x, a.y + b.y, a.z + b.z);
  const sc = (a, k) => V(a.x * k, a.y * k, a.z * k);
  const lc = (a, ka, b, kb) => V(a.x * ka + b.x * kb, a.y * ka + b.y * kb, a.z * ka + b.z * kb);
  const cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
  const len = a => Math.hypot(a.x, a.y, a.z);
  const unit = a => { const l = len(a); return l > 1e-9 ? sc(a, 1 / l) : V(0, 0, 0); };
  /* 人体尺寸（米） */
  const S = { torso: 0.5, neck: 0.2, shW: 0.19, hipW: 0.095, upper: 0.29, fore: 0.26, hand: 0.085, thigh: 0.43, shin: 0.42, foot: 0.17, heel: 0.055, ankleH: 0.075 };

  /* 身体基向量（相机坐标：x 右、y 下、z 远离镜头）。U 头向、F 身体正前、L 本人左侧 */
  function basis(supine, view) {
    if (supine) return { U: V(-1, 0, 0), F: V(0, -1, 0), L: V(0, 0, 1) };
    if (view === "side") return { U: V(0, -1, 0), F: V(1, 0, 0), L: V(0, 0, 1) };
    return { U: V(0, -1, 0), F: V(0, 0, -1), L: V(1, 0, 0) };
  }
  const limb = () => ({ shFlex: 6, shAbd: 7, elbow: 10, hipFlex: 0, hipAbd: 3, knee: 3, ankle: 0 });
  const P0 = () => ({ trunkFlex: 0, trunkSide: 0, neck: 0, shrug: { L: 0, R: 0 }, L: limb(), R: limb(), bridge: 0 });

  function head(pts, Sc, T, Ft, L, tilt) {
    const a = tilt * R;
    const Th = unit(lc(T, Math.cos(a), L, Math.sin(a)));
    const Lh = unit(lc(L, Math.cos(a), T, -Math.sin(a)));
    const Hc = add(Sc, sc(Th, S.neck));
    const at = (f, u, l) => add(Hc, add(sc(Ft, f), add(sc(Th, u), sc(Lh, l))));
    pts[0] = at(0.1, 0, 0);
    pts[1] = at(0.085, 0.03, 0.018); pts[2] = at(0.083, 0.03, 0.034); pts[3] = at(0.078, 0.03, 0.05);
    pts[4] = at(0.085, 0.03, -0.018); pts[5] = at(0.083, 0.03, -0.034); pts[6] = at(0.078, 0.03, -0.05);
    pts[7] = at(0, 0.01, 0.075); pts[8] = at(0, 0.01, -0.075);
    pts[9] = at(0.088, -0.04, 0.024); pts[10] = at(0.088, -0.04, -0.024);
  }
  function arm(pts, side, sh, a, T, Ft, L) {
    const s = side === "L" ? 1 : -1, ix = side === "L" ? [13, 15, 17, 19, 21] : [14, 16, 18, 20, 22];
    const fl = a.shFlex * R, ab = a.shAbd * R;
    let d = lc(T, -Math.cos(fl), Ft, Math.sin(fl));
    d = unit(lc(d, Math.cos(ab), sc(L, s), Math.sin(ab)));
    const el = add(sh, sc(d, S.upper));
    let pe = cross(d, L);
    if (len(pe) < 0.25) pe = Ft;
    pe = unit(pe);
    const f = unit(lc(d, Math.cos(a.elbow * R), pe, Math.sin(a.elbow * R)));
    const wr = add(el, sc(f, S.fore));
    pts[ix[0]] = el; pts[ix[1]] = wr;
    pts[ix[2]] = add(add(wr, sc(f, S.hand * 0.85)), sc(L, s * 0.02));
    pts[ix[3]] = add(add(wr, sc(f, S.hand)), sc(L, -s * 0.005));
    pts[ix[4]] = add(add(wr, sc(f, S.hand * 0.5)), sc(pe, 0.03));
  }
  function leg(pts, side, hip, a, U, F, L) {
    const s = side === "L" ? 1 : -1, ix = side === "L" ? [25, 27, 29, 31] : [26, 28, 30, 32];
    let th = lc(U, -Math.cos(a.hipFlex * R), F, Math.sin(a.hipFlex * R));
    th = unit(lc(th, Math.cos(a.hipAbd * R), sc(L, s), Math.sin(a.hipAbd * R)));
    const kn = add(hip, sc(th, S.thigh));
    let pk = cross(L, th);
    if (len(pk) < 0.25) pk = sc(F, -1);
    pk = unit(pk);
    const sh = unit(lc(th, Math.cos(a.knee * R), pk, Math.sin(a.knee * R)));
    const an = add(kn, sc(sh, S.shin));
    let f0 = cross(sh, L);
    if (len(f0) < 0.25) f0 = F;
    f0 = unit(f0);
    const p = a.ankle * R;
    const fF = unit(lc(f0, Math.cos(p), sh, Math.sin(p)));
    const fD = unit(lc(sh, Math.cos(p), f0, -Math.sin(p)));
    pts[ix[0]] = kn; pts[ix[1]] = an;
    pts[ix[2]] = add(add(an, sc(fD, S.ankleH)), sc(fF, -S.heel));
    pts[ix[3]] = add(add(an, sc(fD, S.ankleH)), sc(fF, S.foot));
  }
  /* 正向运动学：关节角（度）→ 33 个关键点 */
  function build(pp, supine, view) {
    const { U, F, L } = basis(supine, view);
    const pts = new Array(33);
    let T = lc(U, Math.cos(pp.trunkFlex * R), F, Math.sin(pp.trunkFlex * R));
    T = unit(lc(T, Math.cos(pp.trunkSide * R), L, Math.sin(pp.trunkSide * R)));
    const Ft = unit(cross(L, T));
    const P = V(0, 0, 0);
    const hip = { L: sc(L, S.hipW), R: sc(L, -S.hipW) };
    const Sc = add(P, sc(T, S.torso));
    const sh = { L: add(add(Sc, sc(L, S.shW)), sc(T, pp.shrug.L)), R: add(add(Sc, sc(L, -S.shW)), sc(T, pp.shrug.R)) };
    head(pts, Sc, T, Ft, L, pp.neck);
    arm(pts, "L", sh.L, pp.L, T, Ft, L); arm(pts, "R", sh.R, pp.R, T, Ft, L);
    leg(pts, "L", hip.L, pp.L, U, F, L); leg(pts, "R", hip.R, pp.R, U, F, L);
    pts[11] = sh.L; pts[12] = sh.R; pts[23] = hip.L; pts[24] = hip.R;
    return pts;
  }
  /* 臀桥：肩与脚固定在垫上，骨盆抬起，膝关节用两连杆反解 */
  function buildBridge(beta) {
    const b = beta * R, pts = new Array(33);
    const P = V(S.torso * Math.cos(b), -S.torso * Math.sin(b), 0);
    const A = V(1.1, 0.005, 0);
    const dx = A.x - P.x, dy = A.y - P.y, d = Math.min(Math.hypot(dx, dy), S.thigh + S.shin - 1e-4);
    const a = Math.acos(Math.max(-1, Math.min(1, (S.thigh * S.thigh + d * d - S.shin * S.shin) / (2 * S.thigh * d))));
    const th = Math.atan2(dy, dx) - a;
    const K = V(P.x + S.thigh * Math.cos(th), P.y + S.thigh * Math.sin(th), 0);
    const zs = { L: 1, R: -1 };
    ["L", "R"].forEach(s => {
      const z = zs[s], o = s === "L" ? 1 : 0;
      pts[11 + 1 - o] = V(0, 0, z * S.shW);
      pts[13 + 1 - o] = V(0.29, 0.012, z * (S.shW + 0.03));
      pts[15 + 1 - o] = V(0.55, 0.015, z * (S.shW + 0.04));
      pts[17 + 1 - o] = V(0.62, 0.02, z * (S.shW + 0.06));
      pts[19 + 1 - o] = V(0.635, 0.02, z * (S.shW + 0.04));
      pts[21 + 1 - o] = V(0.6, 0.0, z * (S.shW + 0.02));
      pts[23 + 1 - o] = V(P.x, P.y, z * S.hipW);
      pts[25 + 1 - o] = V(K.x, K.y, z * S.hipW * 1.1);
      pts[27 + 1 - o] = V(A.x, A.y, z * S.hipW * 1.1);
      pts[29 + 1 - o] = V(A.x - 0.05, A.y + 0.07, z * S.hipW * 1.1);
      pts[31 + 1 - o] = V(A.x + 0.15, A.y + 0.075, z * S.hipW * 1.1);
    });
    head(pts, V(0, 0, 0), V(-1, 0, 0), V(0, -1, 0), V(0, 0, 1), 0);
    return pts;
  }

  /* ---------- 各动作的演示动作（a = 幅度×进度，p = 进度 0..1） ---------- */
  const DEMO = {
    shoulder_flex: { view: "side", t: [700, 1600, 1100, 1600], romAmp: 1.35, errs: ["lean"], cx: 0.12,
      pose(pp, a, c, p) { pp.R.shFlex = 10 + a * 110; if (c.err === "lean") pp.trunkFlex = -19 * p; } },
    shoulder_abd: { view: "front", t: [700, 1600, 1100, 1600], romAmp: 1.6, errs: ["shrug", "high"],
      pose(pp, a, c, p) { pp.R.shAbd = 7 + a * 93; if (c.err === "shrug") pp.shrug.R = 0.085 * p; } },
    arm_raise: { view: "front", t: [700, 1800, 1100, 1800], errs: ["lean", "uneven"],
      pose(pp, a, c, p) {
        pp.L.shFlex = pp.R.shFlex = 8 + a * 152;
        if (c.err === "lean") pp.trunkFlex = -18 * p;
        if (c.err === "uneven") pp.L.shFlex -= 42 * p;
      } },
    elbow_flex: { view: "front", t: [500, 1300, 300, 1300], romAmp: 1.12, errs: ["drift"],
      pose(pp, a, c, p) { pp.L.elbow = pp.R.elbow = 8 + a * 120; if (c.err === "drift") pp.L.shFlex = pp.R.shFlex = 6 + 48 * p; } },
    neck_tilt: { view: "front", t: [600, 1400, 2200, 1400], romAmp: 1.25, errs: ["shoulder"],
      pose(pp, a, c, p) {
        const s = c.alt ? 1 : -1;
        pp.neck = s * (2 + a * 31);
        if (c.err === "shoulder") pp.shrug[s > 0 ? "R" : "L"] = 0.075 * p;
      } },
    knee_ext_seated: { view: "side", anchor: "seat", t: [700, 1500, 2200, 1500], errs: ["lift"], cx: 0.25, chair: [-0.24, 0.2, 0.4],
      pose(pp, a, c, p) {
        ["L", "R"].forEach(s => { pp[s].hipFlex = 90; pp[s].knee = 90; pp[s].shFlex = 28; pp[s].elbow = 50; });
        pp.R.knee = 90 - a * 82;
        if (c.err === "lift") pp.R.hipFlex = 90 + 24 * p;
      } },
    knee_flex_stand: { view: "side", t: [600, 1400, 1100, 1400], romAmp: 1.4, errs: ["thigh"],
      pose(pp, a, c, p) { pp.R.knee = 3 + a * 86; if (c.err === "thigh") pp.R.hipFlex = 32 * p; } },
    wall_squat: { view: "side", t: [900, 2200, 5400, 2200], errs: ["deep"], wall: -0.56, cx: -0.08,
      pose(pp, a) { pp.L.hipFlex = pp.R.hipFlex = 3 + a * 82; pp.L.knee = pp.R.knee = 3 + a * 84; } },
    slr: { view: "side", supine: true, anchor: "mat", t: [700, 1600, 2200, 1600], errs: ["knee"], cx: 0.08,
      pose(pp, a, c, p) {
        pp.R.hipFlex = 2 + a * 44; pp.R.knee = 0;
        pp.L.hipFlex = 45; pp.L.knee = 90;
        pp.L.shFlex = pp.R.shFlex = 0;
        if (c.err === "knee") pp.R.knee = 32 * p;
      } },
    glute_bridge: { view: "side", supine: true, anchor: "mat", bridge: true, t: [700, 1500, 3200, 1500], errs: ["arch"], cx: 0.47,
      pose(pp, a, c, p) { pp.bridge = c.err === "arch" ? 34 * p : a * 19; } },
    hip_abd: { view: "front", t: [600, 1300, 1100, 1300], romAmp: 1.25, errs: ["lean", "fwd"],
      pose(pp, a, c, p) {
        pp.R.hipAbd = 3 + a * 28;
        if (c.err === "lean") pp.trunkSide = -13 * p;
        if (c.err === "fwd") pp.R.hipFlex = 27 * p;
      } },
    heel_raise: { view: "side", t: [600, 1200, 1100, 1200], errs: ["knee"],
      pose(pp, a, c, p) { pp.L.ankle = pp.R.ankle = a * 34; if (c.err === "knee") pp.L.knee = pp.R.knee = 27 * p; } },
    sit_to_stand: { view: "side", t: [500, 1100, 400, 1300], cx: -0.12, chair: [-0.66, -0.2, 0.4],
      pose(pp, a, c, p) {
        const k = Math.min(1, a);
        ["L", "R"].forEach(s => { pp[s].hipFlex = 90 * (1 - k); pp[s].knee = 90 * (1 - k); pp[s].shFlex = 20 + 25 * Math.sin(Math.PI * p); });
        pp.trunkFlex = 6 + 32 * Math.sin(Math.PI * p) * (1 - 0.6 * k * k);
      } },
    march: { view: "side", t: [250, 500, 100, 450], romAmp: 1.45, errs: ["lean"],
      pose(pp, a, c, p) {
        const s = c.alt ? "L" : "R";
        pp[s].hipFlex = a * 72; pp[s].knee = a * 82;
        pp.L.shFlex = (c.alt ? -1 : 1) * 18 * p; pp.R.shFlex = (c.alt ? 1 : -1) * 18 * p;
        if (c.err === "lean") pp.trunkFlex = -15 * p;
      } }
  };

  /* 关键点 → { image, world }：落地锚定 + 投影 + 检测噪声 + 远侧可见度 */
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5);
  function toPose(pts, cfg, aspect) {
    const sup = !!cfg.supine, anchor = cfg.anchor || "feet";
    let dx = 0, dy = 0;
    if (anchor === "feet") {
      dy = -Math.max(pts[29].y, pts[30].y, pts[31].y, pts[32].y);
      if (cfg.view === "side") dx = -(pts[27].y >= pts[28].y ? pts[27].x : pts[28].x);
    } else if (anchor === "seat") dy = -0.5;
    else dy = -(Math.max(pts[11].y, pts[12].y) + 0.085);
    const s = sup ? 0.5 : 0.4, floorV = sup ? 0.8 : 0.94, cx = cfg.cx != null ? cfg.cx : (sup ? 0.45 : 0);
    const hm = V((pts[23].x + pts[24].x) / 2, (pts[23].y + pts[24].y) / 2, (pts[23].z + pts[24].z) / 2);
    const side = sup || cfg.view === "side";
    const image = new Array(33), world = new Array(33);
    for (let i = 0; i < 33; i++) {
      const p = pts[i];
      const w = V(p.x + gauss() * 0.0035, p.y + gauss() * 0.0035, p.z + gauss() * 0.009);
      const far = side && ((i >= 11 && i % 2 === 1) || i === 1 || i === 2 || i === 3 || i === 7 || i === 9);
      const vis = far ? 0.6 + Math.random() * 0.08 : 0.95 + Math.random() * 0.04;
      world[i] = { x: w.x - hm.x, y: w.y - hm.y, z: w.z - hm.z, visibility: vis };
      image[i] = { x: 0.5 + (w.x + dx - cx) * s / aspect, y: floorV + (w.y + dy) * s, z: w.z * s, visibility: vis };
    }
    const X = x => 0.5 + (x - cx) * s / aspect;
    const props = { floor: floorV, mat: sup };
    if (cfg.chair) props.chair = { x0: X(cfg.chair[0]), x1: X(cfg.chair[1]), y: floorV - cfg.chair[2] * s };
    if (cfg.wall != null) props.wall = X(cfg.wall);
    return { image, world, props };
  }

  class Demo {
    constructor(exId, o) {
      o = o || {};
      this.id = exId; this.cfg = DEMO[exId] || DEMO.shoulder_flex;
      this.aspect = o.aspect || 4 / 3; this.rom = !!o.rom; this.clean = !!o.clean;
      this.cycle = null; this.rep = -1;
    }
    nextCycle(t) {
      const c = this.cfg;
      this.rep++;
      const j = () => 0.9 + Math.random() * 0.2;
      let amp = 1, err = null;
      if (this.rom) amp = (c.romAmp || 1.2) * (0.97 + Math.random() * 0.06);
      else if (this.rep >= 2 && !this.clean) {
        const r = Math.random();
        amp = r < 0.1 ? 0.3 + Math.random() * 0.12 : r < 0.25 ? 0.62 + Math.random() * 0.18 : 0.95 + Math.random() * 0.17;
        if (c.errs && Math.random() < 0.2) {
          err = c.errs[Math.floor(Math.random() * c.errs.length)];
          if (err === "high" || err === "deep") amp = 1.33;
        }
      }
      const tt = c.t.map(v => v * j());
      const hold = this.rom ? tt[2] + 1600 : tt[2];
      this.cycle = { start: t, rest: tt[0], up: tt[1], hold, down: tt[3], end: t + tt[0] + tt[1] + hold + tt[3], amp, err, alt: this.rep % 2 === 1 };
    }
    progress(t) {
      if (!this.cycle || t >= this.cycle.end) this.nextCycle(this.cycle && t - this.cycle.end < 500 ? this.cycle.end : t);
      const c = this.cycle, u = t - c.start;
      const ease = x => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
      if (u < c.rest) return 0;
      if (u < c.rest + c.up) return ease((u - c.rest) / c.up);
      if (u < c.rest + c.up + c.hold) return 1;
      return 1 - ease(Math.min(1, (u - c.rest - c.up - c.hold) / c.down));
    }
    frame(t) {
      const p = this.progress(t), c = this.cycle, cfg = this.cfg;
      const pp = P0();
      cfg.pose(pp, p * c.amp, c, p);
      const pts = cfg.bridge ? buildBridge(pp.bridge) : build(pp, !!cfg.supine, cfg.view);
      return toPose(pts, cfg, this.aspect);
    }
  }

  /* ---------- 骨架渲染 ---------- */
  const EDGES = [[11, 12], [11, 23], [12, 24], [23, 24], [11, 13], [13, 15], [15, 17], [15, 19], [17, 19], [15, 21], [12, 14], [14, 16], [16, 18], [16, 20], [18, 20], [16, 22], [23, 25], [25, 27], [27, 29], [29, 31], [27, 31], [24, 26], [26, 28], [28, 30], [30, 32], [28, 32]];
  const COL = { L: "rgba(96,165,250,.95)", R: "rgba(192,132,252,.95)", C: "rgba(226,232,240,.8)" };
  function drawProps(ctx, pr, W, H, mirror, dpr) {
    if (!pr) return;
    const X = x => (mirror ? 1 - x : x) * W;
    ctx.save();
    ctx.strokeStyle = "rgba(96,165,250,.28)"; ctx.lineWidth = 1.5 * dpr; ctx.setLineDash([6 * dpr, 6 * dpr]);
    ctx.beginPath(); ctx.moveTo(0, pr.floor * H); ctx.lineTo(W, pr.floor * H); ctx.stroke();
    ctx.setLineDash([]);
    if (pr.mat) { ctx.fillStyle = "rgba(192,132,252,.12)"; ctx.fillRect(W * 0.08, pr.floor * H, W * 0.84, 7 * dpr); }
    if (pr.wall != null) {
      ctx.strokeStyle = "rgba(159,178,204,.35)"; ctx.lineWidth = 3 * dpr;
      ctx.beginPath(); ctx.moveTo(X(pr.wall), H * 0.12); ctx.lineTo(X(pr.wall), pr.floor * H); ctx.stroke();
    }
    if (pr.chair) {
      const c = pr.chair, y = c.y * H, xa = X(c.x0), xb = X(c.x1);
      ctx.strokeStyle = "rgba(159,178,204,.45)"; ctx.lineWidth = 3 * dpr;
      ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.moveTo(xa, y); ctx.lineTo(xa, pr.floor * H);
      ctx.moveTo(xb, y); ctx.lineTo(xb, pr.floor * H); ctx.moveTo(xa, y); ctx.lineTo(xa, y - (pr.floor * H - y) * 0.95); ctx.stroke();
    }
    ctx.restore();
  }
  /* o: { mirror, dpr, limb:[], color, tri:[a,b,c], label, targetTri, targetLabel, props } */
  function drawPose(ctx, lm, W, H, o) {
    o = o || {};
    if (!lm) return;
    const dpr = o.dpr || 1;
    const P = i => (lm[i] ? { x: (o.mirror ? 1 - lm[i].x : lm[i].x) * W, y: lm[i].y * H, v: lm[i].visibility == null ? 1 : lm[i].visibility } : null);
    drawProps(ctx, o.props, W, H, o.mirror, dpr);
    const hi = new Set();
    const lim = o.limb || [];
    for (let k = 0; k + 1 < lim.length; k++) hi.add(lim[k] + "-" + lim[k + 1]).add(lim[k + 1] + "-" + lim[k]);
    const hiCol = o.color || "#fbbf24";
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    EDGES.forEach(([a, b]) => {
      const A = P(a), B = P(b);
      if (!A || !B) return;
      const vis = Math.min(A.v, B.v);
      if (vis < 0.3) return;
      const isHi = hi.has(a + "-" + b);
      ctx.globalAlpha = vis < 0.5 ? 0.35 : 1;
      ctx.strokeStyle = isHi ? hiCol : a % 2 && b % 2 ? COL.L : !(a % 2) && !(b % 2) ? COL.R : COL.C;
      ctx.lineWidth = (isHi ? 7 : 3.5) * dpr;
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
    });
    /* 头部 + 颈 */
    const e7 = P(7), e8 = P(8), n0 = P(0), s11 = P(11), s12 = P(12);
    if (e7 && e8 && n0 && s11 && s12) {
      const hx = (e7.x + e8.x) / 2, hy = (e7.y + e8.y) / 2;
      const r = Math.max(9 * dpr, Math.hypot(e7.x - e8.x, e7.y - e8.y) * 0.62, Math.hypot(n0.x - hx, n0.y - hy) * 1.05);
      const headHi = lim.indexOf(7) >= 0;
      ctx.globalAlpha = 1;
      ctx.strokeStyle = headHi ? hiCol : COL.C; ctx.lineWidth = (headHi ? 4 : 2.5) * dpr;
      ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2); ctx.stroke();
      const mx = (s11.x + s12.x) / 2, my = (s11.y + s12.y) / 2, dd = Math.hypot(hx - mx, hy - my) || 1;
      ctx.strokeStyle = COL.C; ctx.lineWidth = 3 * dpr;
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(hx - (hx - mx) / dd * r, hy - (hy - my) / dd * r); ctx.stroke();
      if (headHi) { ctx.strokeStyle = hiCol; ctx.setLineDash([4 * dpr, 4 * dpr]); ctx.beginPath(); ctx.moveTo(e7.x, e7.y); ctx.lineTo(e8.x, e8.y); ctx.stroke(); ctx.setLineDash([]); }
    }
    /* 关节点 */
    [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28].forEach(i => {
      const p = P(i);
      if (!p || p.v < 0.3) return;
      ctx.globalAlpha = p.v < 0.5 ? 0.4 : 1;
      ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = i % 2 ? COL.L : COL.R; ctx.lineWidth = 2 * dpr;
      ctx.beginPath(); ctx.arc(p.x, p.y, 4.2 * dpr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    ctx.globalAlpha = 1;
    /* 角度弧 + 目标线 */
    if (o.tri) {
      const A = P(o.tri[0]), B = P(o.tri[1]), C = P(o.tri[2]);
      if (A && B && C) {
        const a1 = Math.atan2(A.y - B.y, A.x - B.x), a2 = Math.atan2(C.y - B.y, C.x - B.x);
        let sw = a2 - a1;
        while (sw > Math.PI) sw -= 2 * Math.PI;
        while (sw < -Math.PI) sw += 2 * Math.PI;
        const r = 30 * dpr;
        ctx.fillStyle = "rgba(251,191,36,.16)"; ctx.strokeStyle = hiCol; ctx.lineWidth = 2 * dpr;
        ctx.beginPath(); ctx.moveTo(B.x, B.y); ctx.arc(B.x, B.y, r, a1, a1 + sw, sw < 0); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(B.x, B.y, r, a1, a1 + sw, sw < 0); ctx.stroke();
        if (o.targetTri != null) {
          const ta = a1 + (sw < 0 ? -1 : 1) * o.targetTri * R;
          const L = Math.hypot(C.x - B.x, C.y - B.y);
          const tx = B.x + Math.cos(ta) * L, ty = B.y + Math.sin(ta) * L;
          ctx.strokeStyle = "rgba(52,211,153,.9)"; ctx.lineWidth = 2.5 * dpr; ctx.setLineDash([7 * dpr, 6 * dpr]);
          ctx.beginPath(); ctx.moveTo(B.x, B.y); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = "rgba(52,211,153,.95)";
          ctx.beginPath(); ctx.arc(tx, ty, 5 * dpr, 0, Math.PI * 2); ctx.fill();
          if (o.targetLabel) { ctx.font = `700 ${11 * dpr}px "Segoe UI", sans-serif`; ctx.fillText(o.targetLabel, tx + 8 * dpr, ty - 6 * dpr); }
        }
        if (o.label) {
          const mid = a1 + sw / 2, lx = B.x + Math.cos(mid) * (r + 22 * dpr), ly = B.y + Math.sin(mid) * (r + 22 * dpr);
          ctx.font = `800 ${15 * dpr}px "Cascadia Code", Consolas, monospace`;
          const tw = ctx.measureText(o.label).width;
          ctx.fillStyle = "rgba(4,10,20,.78)";
          ctx.fillRect(lx - tw / 2 - 6 * dpr, ly - 11 * dpr, tw + 12 * dpr, 22 * dpr);
          ctx.fillStyle = hiCol; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(o.label, lx, ly);
          ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
        }
      }
    }
    ctx.restore();
  }

  /* ---------- 首页 Hero：演示人体 + 实时角度曲线（真实运行分析引擎） ---------- */
  function initHero(c) {
    if (!c || !TP.Engine) return;
    const ctx = c.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const ex = TP.REHAB.byId("shoulder_abd");
    const demo = new Demo("shoulder_abd", { aspect: 1, clean: true });
    const ses = new TP.Engine.Session(ex, {});
    const trace = [];
    let visible = true, flash = 0;
    new IntersectionObserver(en => { visible = en[0].isIntersecting; }).observe(c);
    function resize() { c.width = Math.floor((c.clientWidth || 800) * dpr); c.height = Math.floor((c.clientHeight || 220) * dpr); }
    resize();
    window.addEventListener("resize", resize);
    TP.anim.raf(() => {
      if (!visible) return;
      const now = performance.now();
      const pose = demo.frame(now);
      const st = ses.update(pose, now);
      if (st.event && st.event.type === "rep") flash = 1;
      if (st.angle != null) { trace.push(st.angle); if (trace.length > 240) trace.shift(); }
      const w = c.width, h = c.height;
      ctx.clearRect(0, 0, w, h);
      const box = Math.min(h, w * 0.34), bx = 0;
      /* 左：人体 */
      ctx.save(); ctx.translate(bx, (h - box) / 2);
      ctx.strokeStyle = "rgba(90,160,255,.08)"; ctx.lineWidth = 1;
      for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(i * box / 6, 0); ctx.lineTo(i * box / 6, box); ctx.stroke(); }
      drawPose(ctx, pose.image, box, box, {
        dpr: dpr * 0.85, limb: st.limb, tri: st.tri, label: st.angle != null ? Math.round(st.angle) + "°" : "",
        targetTri: st.tri ? TP.Engine.toTri(ex.signal, ses.target) : null, color: st.inZone ? "#34d399" : "#fbbf24"
      });
      ctx.restore();
      /* 右：角度曲线 */
      const x0 = box + 26 * dpr, cw = w - x0 - 10 * dpr, top = 16 * dpr, ch = h - top - 22 * dpr;
      const yOf = v => top + ch - (v / 120) * ch;
      ctx.strokeStyle = "rgba(90,160,255,.08)";
      for (let v = 0; v <= 120; v += 30) { ctx.beginPath(); ctx.moveTo(x0, yOf(v)); ctx.lineTo(x0 + cw, yOf(v)); ctx.stroke(); }
      ctx.setLineDash([6 * dpr, 6 * dpr]); ctx.strokeStyle = "rgba(52,211,153,.7)";
      ctx.beginPath(); ctx.moveTo(x0, yOf(ses.target)); ctx.lineTo(x0 + cw, yOf(ses.target)); ctx.stroke(); ctx.setLineDash([]);
      const g = ctx.createLinearGradient(x0, 0, x0 + cw, 0);
      g.addColorStop(0, "#60a5fa"); g.addColorStop(0.6, "#818cf8"); g.addColorStop(1, "#c084fc");
      ctx.strokeStyle = g; ctx.lineWidth = 2.4 * dpr; ctx.beginPath();
      trace.forEach((v, i) => { const x = x0 + (i / 239) * cw, y = yOf(v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke();
      ctx.font = `${11 * dpr}px "Cascadia Code", Consolas, monospace`; ctx.fillStyle = "rgba(52,211,153,.9)";
      ctx.fillText(((TP.I18N[TP.LANG.current] || TP.I18N.zh).home.heroTarget || "TARGET") + " " + ses.target + "°", x0 + 4 * dpr, yOf(ses.target) - 6 * dpr);
      ctx.fillStyle = flash > 0 ? `rgba(52,211,153,${0.5 + flash / 2})` : "rgba(232,240,251,.9)";
      ctx.font = `800 ${26 * dpr}px "Cascadia Code", Consolas, monospace`;
      ctx.textAlign = "right"; ctx.fillText("× " + st.reps, x0 + cw, top + 24 * dpr); ctx.textAlign = "left";
      flash = Math.max(0, flash - 0.04);
    }, 30);
  }

  TP.Demo = Demo;
  TP.Draw = { pose: drawPose };
  TP.Hero = { init: initHero };
})();
