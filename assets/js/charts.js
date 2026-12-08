/* ============================================================
   TelePulse · 远脉 — 轻量图表（Canvas，适配高分屏 / 悬停提示）
   柱状图 · 折线图（支持多序列、参考线、缺失值断开）· 迷你趋势线 · 环形进度
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const C = { grid: "rgba(120,180,255,.10)", text: "#9fb2cc", faint: "#64748f", main: "#60a5fa", ok: "#34d399", warn: "#f7b731", bad: "#ff4757", ref: "rgba(52,211,153,.75)" };
  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);

  function sized(c, hCss) {
    const d = DPR(), w = Math.max(120, c.clientWidth || c.parentNode.clientWidth || 300), h = hCss || c.clientHeight || 180;
    c.style.height = h + "px";
    c.width = Math.round(w * d); c.height = Math.round(h * d);
    const ctx = c.getContext("2d");
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }
  function niceMax(v) {
    if (!(v > 0)) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
  }
  function tipEl() {
    let t = document.getElementById("tpTip");
    if (!t) { t = document.createElement("div"); t.id = "tpTip"; t.className = "tp-tip"; document.body.appendChild(t); }
    return t;
  }
  function hover(c, n, x0, step, lines) {
    c.onmousemove = e => {
      const r = c.getBoundingClientRect(), x = e.clientX - r.left;
      const i = Math.round((x - x0) / step);
      const t = tipEl();
      if (i < 0 || i >= n) { t.classList.remove("show"); return; }
      const L = lines(i);
      if (!L) { t.classList.remove("show"); return; }
      t.innerHTML = L;
      t.classList.add("show");
      const tw = t.offsetWidth;
      t.style.left = Math.min(window.innerWidth - tw - 8, e.clientX + 14) + "px";
      t.style.top = (e.clientY - 12 + window.scrollY - t.offsetHeight) + "px";
    };
    c.onmouseleave = () => tipEl().classList.remove("show");
  }
  function empty(ctx, w, h, text) {
    ctx.fillStyle = C.faint; ctx.font = '13px "Microsoft YaHei", sans-serif'; ctx.textAlign = "center";
    ctx.fillText(text || "—", w / 2, h / 2); ctx.textAlign = "left";
  }

  /* data: [{ label, v, color, tip }]  o: { h, max, goal, unit, empty } */
  function bars(c, data, o) {
    o = o || {};
    if (!c) return;
    const { ctx, w, h } = sized(c, o.h || 170);
    if (!data.length || data.every(d => !d.v)) { if (o.empty) return empty(ctx, w, h, o.empty); }
    const padL = 30, padR = 8, padT = 12, padB = 22;
    let max = niceMax(Math.max(o.max || 0, o.goal || 0, ...data.map(d => d.v || 0)));
    /* 计数类数据：刻度取整数 */
    if (data.every(d => !d.v || Number.isInteger(d.v)) && max % 4) max = Math.max(4, Math.ceil(max / 4) * 4);
    const cw = w - padL - padR, ch = h - padT - padB, step = cw / data.length, bw = Math.max(3, Math.min(26, step * 0.62));
    ctx.font = '10.5px "Cascadia Code", Consolas, monospace';
    for (let k = 0; k <= 4; k++) {
      const y = padT + ch - (ch * k) / 4;
      ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
      ctx.fillStyle = C.faint; ctx.textAlign = "right"; ctx.fillText(String(Math.round((max * k) / 4 * 10) / 10), padL - 6, y + 3);
    }
    if (o.goal) {
      const y = padT + ch - (ch * o.goal) / max;
      ctx.setLineDash([5, 5]); ctx.strokeStyle = C.ref; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke(); ctx.setLineDash([]);
    }
    data.forEach((d, i) => {
      const x = padL + step * i + (step - bw) / 2, bh = (ch * (d.v || 0)) / max, y = padT + ch - bh;
      if (d.v) {
        const g = ctx.createLinearGradient(0, y, 0, padT + ch);
        const col = d.color || C.main;
        g.addColorStop(0, col); g.addColorStop(1, col + "55");
        ctx.fillStyle = g;
        const r = Math.min(4, bw / 2, bh);
        ctx.beginPath(); ctx.moveTo(x, padT + ch); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.lineTo(x + bw - r, y); ctx.quadraticCurveTo(x + bw, y, x + bw, y + r); ctx.lineTo(x + bw, padT + ch); ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = "rgba(120,180,255,.12)"; ctx.fillRect(x, padT + ch - 2, bw, 2);
      }
      const every = Math.ceil(data.length / 10);
      if (d.label && (i % every === 0 || i === data.length - 1)) { ctx.fillStyle = C.faint; ctx.textAlign = "center"; ctx.fillText(d.label, x + bw / 2, h - 6); }
    });
    ctx.textAlign = "left";
    hover(c, data.length, padL + step / 2, step, i => data[i].tip || null);
  }

  /* series: [{ vals:[number|null], color, fill, dash, name }]  o: { h, labels, yMin, yMax, ref:{v,label}, unit, tips(i), empty } */
  function line(c, series, o) {
    o = o || {};
    if (!c) return;
    const { ctx, w, h } = sized(c, o.h || 180);
    const all = [].concat(...series.map(s => s.vals.filter(v => v != null)));
    if (!all.length) return empty(ctx, w, h, o.empty);
    const n = Math.max(...series.map(s => s.vals.length));
    let lo = o.yMin != null ? o.yMin : Math.min(...all, o.ref ? o.ref.v : Infinity);
    let hi = o.yMax != null ? o.yMax : Math.max(...all, o.ref ? o.ref.v : -Infinity);
    if (o.yMin == null || o.yMax == null) { const pad = Math.max(2, (hi - lo) * 0.15); if (o.yMin == null) lo = Math.floor(lo - pad); if (o.yMax == null) hi = Math.ceil(hi + pad); }
    if (hi - lo < 1) hi = lo + 1;
    const padL = 34, padR = 10, padT = 12, padB = 22, cw = w - padL - padR, ch = h - padT - padB;
    const X = i => padL + (n <= 1 ? cw / 2 : (cw * i) / (n - 1)), Y = v => padT + ch - ((v - lo) / (hi - lo)) * ch;
    ctx.font = '10.5px "Cascadia Code", Consolas, monospace';
    const nT = [4, 5, 3, 2].find(t => (hi - lo) % t === 0) || 4;
    for (let k = 0; k <= nT; k++) {
      const v = lo + ((hi - lo) * k) / nT, y = Y(v);
      ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
      ctx.fillStyle = C.faint; ctx.textAlign = "right"; ctx.fillText(String(Math.round(v * 10) / 10), padL - 6, y + 3);
    }
    if (o.ref && o.ref.v != null) {
      const y = Y(o.ref.v);
      ctx.setLineDash([6, 5]); ctx.strokeStyle = C.ref; ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke(); ctx.setLineDash([]);
      if (o.ref.label) { ctx.fillStyle = C.ref; ctx.textAlign = "left"; ctx.fillText(o.ref.label, padL + 4, y - 5); }
    }
    series.forEach(s => {
      const col = s.color || C.main;
      if (s.fill) {
        let started = false, first = 0;
        ctx.beginPath();
        s.vals.forEach((v, i) => { if (v == null) return; if (!started) { ctx.moveTo(X(i), Y(v)); started = true; first = i; } else ctx.lineTo(X(i), Y(v)); });
        let lastI = 0; s.vals.forEach((v, i) => { if (v != null) lastI = i; });
        if (started) {
          ctx.lineTo(X(lastI), padT + ch); ctx.lineTo(X(first), padT + ch); ctx.closePath();
          const g = ctx.createLinearGradient(0, padT, 0, padT + ch);
          g.addColorStop(0, col + "44"); g.addColorStop(1, col + "00");
          ctx.fillStyle = g; ctx.fill();
        }
      }
      ctx.strokeStyle = col; ctx.lineWidth = s.width || 2.2; ctx.lineJoin = "round";
      if (s.dash) ctx.setLineDash(s.dash);
      ctx.beginPath();
      let pen = false;
      s.vals.forEach((v, i) => { if (v == null) { if (!s.bridge) pen = false; return; } if (!pen) { ctx.moveTo(X(i), Y(v)); pen = true; } else ctx.lineTo(X(i), Y(v)); });
      ctx.stroke(); ctx.setLineDash([]);
      if (s.dots !== false) s.vals.forEach((v, i) => { if (v == null) return; ctx.fillStyle = "#0b1220"; ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(X(i), Y(v), n > 40 ? 1.6 : 2.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    });
    if (o.labels) {
      ctx.fillStyle = C.faint; ctx.textAlign = "center";
      const every = Math.ceil(n / 8);
      o.labels.forEach((l, i) => { if (l && (i % every === 0 || i === n - 1)) ctx.fillText(l, X(i), h - 6); });
    }
    ctx.textAlign = "left";
    if (o.tips) hover(c, n, X(0), n <= 1 ? cw : cw / (n - 1), o.tips);
  }

  /* 迷你趋势线（表格内） */
  function spark(c, vals, o) {
    o = o || {};
    if (!c) return;
    const d = DPR(), w = o.w || 86, h = o.h || 26;
    c.width = w * d; c.height = h * d; c.style.width = w + "px"; c.style.height = h + "px";
    const ctx = c.getContext("2d"); ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h);
    const pts = vals.map((v, i) => [i, v]).filter(p => p[1] != null);
    if (pts.length < 2) { ctx.fillStyle = C.faint; ctx.fillRect(2, h / 2, w - 4, 1); return; }
    let lo = o.min != null ? o.min : Math.min(...pts.map(p => p[1])), hi = o.max != null ? o.max : Math.max(...pts.map(p => p[1]));
    if (hi - lo < 1) { hi += 0.5; lo -= 0.5; }
    const X = i => 2 + ((w - 4) * i) / (vals.length - 1), Y = v => h - 3 - ((v - lo) / (hi - lo)) * (h - 6);
    ctx.strokeStyle = o.color || C.main; ctx.lineWidth = 1.6; ctx.lineJoin = "round";
    ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])))); ctx.stroke();
    const last = pts[pts.length - 1];
    ctx.fillStyle = o.color || C.main; ctx.beginPath(); ctx.arc(X(last[0]), Y(last[1]), 2.4, 0, Math.PI * 2); ctx.fill();
  }

  /* 环形进度（HTML） */
  function ring(pct, label, sub, cls) {
    const p = Math.max(0, Math.min(1, pct || 0)), deg = Math.round(p * 360);
    const col = p >= 0.999 ? "#34d399" : p >= 0.5 ? "#60a5fa" : "#f7b731";
    return `<div class="tp-ring ${cls || ""}" style="background:conic-gradient(${col} ${deg}deg, rgba(120,180,255,.1) ${deg}deg)"><div class="tp-ring-in"><b>${label != null ? label : Math.round(p * 100) + "%"}</b>${sub ? `<span>${sub}</span>` : ""}</div></div>`;
  }

  /* 疼痛 / 质量配色 */
  const painColor = v => (v == null ? C.faint : v >= 7 ? C.bad : v >= 4 ? C.warn : C.ok);

  TP.Charts = { bars, line, spark, ring, painColor, C };
})();
