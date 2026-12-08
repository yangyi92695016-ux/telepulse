/* ============================================================
   TelePulse · 远脉 — 动效引擎 v2（沿用 SafePulse-K，性能优化版）
   统一帧率调度：单一 rAF + 每订阅者独立 fps，默认 30fps
   移除全部 shadowBlur（GPU 杀手），DPR 上限 1.5，页面隐藏自动暂停
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const subs = new Map();   /* id -> { fn, fps, last, skip } */
  let globalId = 0, ticking = false;

  const DPR = () => Math.min(window.devicePixelRatio || 1, 1.5);

  function tick(t) {
    if (document.hidden) { requestAnimationFrame(tick); return; }
    subs.forEach(s => {
      if (s.fn && t - s.last >= 1000 / s.fps) {
        s.last = t;
        if (s.skip) { s.skip--; return; }
        /* 单个画面出错不能拖垮整个共享循环（否则全站动画都会停住） */
        try { s.fn(t); } catch (e) { if (!s.err) { s.err = true; console.error(e); } }
      }
    });
    requestAnimationFrame(tick);
  }
  /* persist=true 的全局循环（背景、摄像头浮窗、心率引擎）切换页面时保留 */
  function raf(fn, fps, persist) {
    fps = fps || 30;
    if (!ticking) { ticking = true; requestAnimationFrame(tick); }
    const id = ++globalId;
    subs.set(id, { fn, fps, last: 0, skip: 0, persist: !!persist });
    return id;
  }
  function clearLoops() { subs.forEach((s, id) => { if (!s.persist) subs.delete(id); }); }
  function removeLoop(id) { subs.delete(id); }

  /* ---------- resize 分发中心（防监听器堆积） ---------- */
  const resizeCbs = new Map();
  let resizeBound = false;
  function onResize(key, fn) {
    resizeCbs.set(key, fn);
    if (!resizeBound) {
      resizeBound = true;
      window.addEventListener("resize", () => { resizeCbs.forEach(f => { try { f(); } catch (e) {} }); });
    }
  }

  /* ---------- 全局背景粒子网络（降载版） ---------- */
  function initBackground() {
    const c = document.getElementById("bgCanvas");
    if (!c) return;
    const ctx = c.getContext("2d");
    let W, H, parts = [];
    const dpr = DPR();
    function resize() {
      W = c.width = innerWidth * dpr;
      H = c.height = innerHeight * dpr;
      c.style.width = innerWidth + "px";
      c.style.height = innerHeight + "px";
      const n = Math.min(50, Math.floor(innerWidth * innerHeight / 45000));
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .28 * dpr, vy: (Math.random() - .5) * .28 * dpr,
        r: (Math.random() * 1.5 + .5) * dpr,
        c: Math.random() < .5 ? "96,165,250" : "192,132,252"
      }));
    }
    resize();
    onResize("bg", resize);
    let frame = 0;
    raf(() => {
      frame++;
      if (frame % 2) return; /* 15fps 重绘，粒子网络不需要 30fps */
      ctx.clearRect(0, 0, W, H);
      const link = 110 * dpr;
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 7);
        ctx.fillStyle = `rgba(${p.c},.5)`;
        ctx.fill();
      }
      for (let i = 0; i < parts.length; i++) {
        for (let j = i + 1; j < parts.length; j++) {
          const a = parts[i], b = parts[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < link * link) {
            ctx.strokeStyle = `rgba(90,160,255,${(1 - Math.sqrt(d2) / link) * .14})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
    }, 30, true);
  }

  /* ---------- 数字滚动 ---------- */
  function countUp(el, target) {
    if (!el || el.dataset.done) return;
    el.dataset.done = "1";
    const dur = 1400, t0 = performance.now();
    const fmt = n => Math.round(n).toLocaleString("en-US");
    const id = raf(now => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased);
      if (p >= 1) { el.textContent = fmt(target); removeLoop(id); }
    }, 30);
  }

  /* ---------- 滤波对比：同一段带检测抖动的关节角度，原始 vs One Euro 滤波（真实运行滤波器） ---------- */
  function initFilterCompare() {
    const raw = document.getElementById("filterRaw");
    const smart = document.getElementById("filterSmart");
    if (!raw || !smart || !TP.Engine) return;
    const N = 360, truth = [], noisy = [], clean = [];
    const f = new TP.Engine.OneEuroFilter({ minCutoff: 1.2, beta: 0.02 });
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < N; i++) {
      const ph = (i % 120) / 120, p = ph < .15 ? 0 : ph < .45 ? (1 - Math.cos((ph - .15) / .3 * Math.PI)) / 2 : ph < .6 ? 1 : ph < .9 ? (1 + Math.cos((ph - .6) / .3 * Math.PI)) / 2 : 0;
      const a = 20 + 75 * p;
      let n = a + (rnd() + rnd() + rnd() - 1.5) * 6;
      if (rnd() < .02) n += (rnd() - .5) * 40;
      truth.push(a); noisy.push(n); clean.push(f.filter(n, i * 33.3));
    }
    const dpr = DPR();
    function draw(c, data, col) {
      const w = Math.floor(c.clientWidth * dpr), h = Math.floor(130 * dpr);
      if (c.width !== w) { c.width = w; c.height = h; }
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, w, h);
      const Y = v => h - 10 * dpr - ((v - 0) / 120) * (h - 20 * dpr), X = i => (i / (N - 1)) * w;
      ctx.strokeStyle = "rgba(120,180,255,.10)"; ctx.lineWidth = 1;
      [0, 45, 90].forEach(v => { ctx.beginPath(); ctx.moveTo(0, Math.round(Y(v)) + .5); ctx.lineTo(w, Math.round(Y(v)) + .5); ctx.stroke(); });
      ctx.strokeStyle = "rgba(159,178,204,.35)"; ctx.lineWidth = 1 * dpr; ctx.beginPath();
      truth.forEach((v, i) => i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v))); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 2 * dpr; ctx.lineJoin = "round"; ctx.beginPath();
      data.forEach((v, i) => i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v))); ctx.stroke();
    }
    const go = () => { draw(raw, noisy, "rgba(255,71,87,.8)"); draw(smart, clean, "#2ed573"); };
    go();
    onResize("filter", go);
  }

  /* ---------- 各页 sparkline 数据图 ---------- */
  function initSparks() {
    document.querySelectorAll(".spark").forEach((c, idx) => {
      if (c.dataset.bound) return;
      c.dataset.bound = "1";
      const kind = c.dataset.spark || "ppg";
      const ctx = c.getContext("2d");
      const dpr = DPR();
      let ph = Math.random() * 100;
      function resize() {
        if (c.clientWidth) {
          c.width = Math.floor(c.clientWidth * dpr);
          c.height = Math.floor(64 * dpr);
        }
      }
      resize();
      raf(() => {
        const w = c.width, h = c.height;
        if (!w) { resize(); return; }
        ctx.clearRect(0, 0, w, h);
        if (kind === "ppg") {
          ctx.strokeStyle = "#2ed573"; ctx.lineWidth = 1.6 * dpr;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 3) {
            const u = x / w;
            const beat = Math.exp(-Math.pow((u * 3 + ph * .01) % 1 - .35, 2) * 70);
            const y = h * .5 - beat * h * .4 - Math.sin(u * 8) * h * .05;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        } else if (kind === "angle") {
          /* 关节角度往复 + 目标线 */
          const ty = h * .3;
          ctx.strokeStyle = "rgba(52,211,153,.6)"; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(0, ty); ctx.lineTo(w, ty); ctx.stroke(); ctx.setLineDash([]);
          ctx.strokeStyle = "#60a5fa"; ctx.lineWidth = 2 * dpr; ctx.beginPath();
          for (let x = 0; x <= w; x += 3) {
            const u = ((x / w) * 3 + ph * .012) % 1, p = u < .15 ? 0 : u < .45 ? (1 - Math.cos((u - .15) / .3 * Math.PI)) / 2 : u < .6 ? 1 : u < .9 ? (1 + Math.cos((u - .6) / .3 * Math.PI)) / 2 : 0;
            const y = h * .86 - p * h * .62;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        } else if (kind === "bars") {
          /* 每日完成次数（逐渐增长） */
          const n = 12, bw = w / n;
          for (let i = 0; i < n; i++) {
            const v = .25 + .55 * (i / n) + .15 * Math.sin(i * 1.7 + ph * .02);
            const bh = v * (h - 10 * dpr);
            ctx.fillStyle = i === n - 1 ? "#93c5fd" : "#60a5fa";
            ctx.fillRect(i * bw + bw * .28, h - bh, bw * .44, bh);
          }
        } else if (kind === "imu") {
          [["#60a5fa", .9], ["#c084fc", .55], ["#f7b731", .2]].forEach(([col, amp], i) => {
            ctx.strokeStyle = col; ctx.lineWidth = 1.4 * dpr;
            ctx.beginPath();
            for (let x = 0; x <= w; x += 4) {
              const y = h * .5 + Math.sin(x / w * 9 + ph * .05 + i * 2) * h * .3 * amp;
              if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
          });
        } else if (kind === "filter") {
          ctx.strokeStyle = "rgba(255,71,87,.5)"; ctx.lineWidth = 1.2 * dpr;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 4) {
            const y = h * .5 + Math.sin(x / w * 30 + ph * .1) * h * .3 + (Math.random() - .5) * h * .25;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.strokeStyle = "#2ed573"; ctx.lineWidth = 1.6 * dpr;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 4) {
            const y = h * .5 + Math.sin(x / w * 6) * h * .3;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        } else if (kind === "yolo") {
          const bx = ((ph * 1.2) % (w + 80)) - 40;
          ctx.strokeStyle = "#2ed573"; ctx.lineWidth = 1.6 * dpr;
          ctx.strokeRect(bx, h * .25, 56 * dpr, h * .5);
          ctx.fillStyle = "rgba(46,213,115,.9)";
          ctx.fillRect(bx, h * .25 - 13 * dpr, 62 * dpr, 13 * dpr);
          ctx.fillStyle = "#04120a";
          ctx.font = `${9 * dpr}px Consolas, monospace`;
          ctx.fillText("PERSON 97%", bx + 4, h * .25 - 3 * dpr);
          /* 背景人影 */
          ctx.fillStyle = "rgba(46,213,115,.25)";
          ctx.fillRect(bx + 14 * dpr, h * .4, 10 * dpr, h * .35);
        } else if (kind === "twin") {
          ctx.strokeStyle = "rgba(192,132,252,.25)";
          for (let x = 0; x < w; x += 18 * dpr) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
          for (let y = 0; y < h; y += 18 * dpr) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
          const px = w * .5 + Math.sin(ph * .04) * w * .3;
          const py = h * .5 + Math.cos(ph * .03) * h * .25;
          ctx.beginPath(); ctx.arc(px, py, 5 * dpr, 0, 7);
          ctx.fillStyle = "#c084fc"; ctx.fill();
          ctx.beginPath(); ctx.arc(px, py, 9 * dpr + Math.sin(ph * .1) * 3, 0, 7);
          ctx.strokeStyle = "rgba(192,132,252,.5)"; ctx.stroke();
        } else if (kind === "packet") {
          for (let i = 0; i < 4; i++) {
            const px = ((ph * (1 + i * .3) + i * w / 4) % (w + 20)) - 10;
            const py = h * (.3 + (i % 3) * .2);
            ctx.beginPath(); ctx.arc(px, py, 3 * dpr, 0, 7);
            ctx.fillStyle = ["#60a5fa", "#2ed573", "#f7b731", "#c084fc"][i]; ctx.fill();
          }
          ctx.setLineDash([3, 5]);
          ctx.strokeStyle = "rgba(96,165,250,.35)";
          ctx.beginPath(); ctx.moveTo(0, h * .5); ctx.lineTo(w, h * .5); ctx.stroke();
          ctx.setLineDash([]);
        } else if (kind === "reba") {
          /* 半圆仪表 */
          const cx = w / 2, cy = h * .9, r = h * .72;
          const grad = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
          grad.addColorStop(0, "#2ed573"); grad.addColorStop(.5, "#f7b731"); grad.addColorStop(1, "#ff4757");
          ctx.strokeStyle = grad; ctx.lineWidth = 6 * dpr;
          ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, Math.PI * 2); ctx.stroke();
          const ang = Math.PI + (Math.sin(ph * .03) * .5 + .5) * Math.PI;
          ctx.strokeStyle = "#e8f0fb"; ctx.lineWidth = 2 * dpr;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * r * .8, cy + Math.sin(ang) * r * .8); ctx.stroke();
          ctx.fillStyle = "#e8f0fb"; ctx.font = `${11 * dpr}px Consolas, monospace`;
          ctx.fillText(Math.round(4 + (Math.sin(ph * .03) + 1) * 4), cx - 8, cy - 4);
        }
        ph += 1;
      }, 20);
    });
  }

  TP.anim = { initBackground, countUp, initFilterCompare, initSparks, clearLoops, raf, removeLoop, onResize };
})();
