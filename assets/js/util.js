/* ============================================================
   TelePulse · 远脉 — 通用工具（各新模块共用）
   DOM / 转义 / 模块内三语字典 / 日期 / 复制下载 / 全局弹窗 / 可复现随机数
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const U = {};
  U.$ = id => document.getElementById(id);
  U.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  U.fmt = (s, o) => String(s == null ? "" : s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] != null ? o[k] : m));
  U.lang = () => (TP.LANG && TP.LANG.current) || "zh";
  /* 模块内三语字典：缺失的键自动回退中文 */
  U.dict = d => {
    const fill = (dst, src) => {
      Object.keys(src).forEach(k => {
        if (dst[k] == null) dst[k] = src[k];
        else if (typeof src[k] === "object" && !Array.isArray(src[k]) && typeof dst[k] === "object") fill(dst[k], src[k]);
      });
    };
    ["en", "ko"].forEach(l => { if (d[l]) fill(d[l], d.zh); else d[l] = d.zh; });
    return () => d[U.lang()] || d.zh;
  };
  /* 多语言字段 {zh,en,ko} 或普通字符串 */
  U.tx = v => (v == null ? "" : typeof v === "object" ? (v[U.lang()] || v.zh || v.en || "") : String(v));
  U.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  U.avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  U.round1 = v => (v == null ? null : Math.round(v * 10) / 10);

  /* 随机 ID / 6 位会诊码（加密安全随机数） */
  const AL = "abcdefghijkmnpqrstuvwxyz23456789";
  U.rid = n => { const a = new Uint8Array(n || 8); crypto.getRandomValues(a); return Array.from(a, b => AL[b % 32]).join(""); };
  U.code6 = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return String(100000 + (a[0] % 900000)); };
  U.fmtCode = c => String(c || "").replace(/^(\d{3})(\d{3})$/, "$1 $2");
  /* 可复现的伪随机（示例数据用，同一种子每次生成相同数据） */
  U.seeded = seed => {
    let s = seed >>> 0;
    return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };

  /* ---------- 日期 ---------- */
  U.DAY = 86400000;
  U.dayKey = ts => { const d = new Date(ts); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  U.startOfDay = ts => { const d = new Date(ts == null ? Date.now() : ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
  U.daysBetween = (a, b) => Math.round((U.startOfDay(b) - U.startOfDay(a)) / U.DAY);
  U.locale = () => ({ zh: "zh-CN", en: "en-US", ko: "ko-KR" })[U.lang()] || "zh-CN";
  U.date = (ts, o) => new Date(ts).toLocaleDateString(U.locale(), o || { month: "short", day: "numeric" });
  U.dateFull = ts => new Date(ts).toLocaleDateString(U.locale(), { year: "numeric", month: "short", day: "numeric" });
  U.time = ts => new Date(ts).toLocaleTimeString(U.locale(), { hour: "2-digit", minute: "2-digit" });
  U.dateTime = ts => new Date(ts).toLocaleString(U.locale(), { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  U.clock = sec => { sec = Math.max(0, Math.round(sec || 0)); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s).padStart(2, "0"); };
  U.isoDate = ts => U.dayKey(ts);
  U.parseDate = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : null; };

  /* ---------- 复制 / 下载 ---------- */
  U.copy = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        const ok = document.execCommand("copy"); ta.remove(); return ok;
      } catch (e2) { return false; }
    }
  };
  U.download = (name, data, type) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: type || "text/plain;charset=utf-8" }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  U.toast = msg => { if (TP.app) TP.app.toast(msg); };

  /* ---------- 全局弹窗 ---------- */
  U.modal = (html, o) => {
    o = o || {};
    const mask = U.$("tpModal"), body = U.$("tpModalBody");
    if (!mask) return null;
    body.className = "modal tp-modal" + (o.wide ? " wide" : "");
    body.innerHTML = (o.close === false ? "" : '<button class="tp-modal-x" aria-label="Close" data-close>×</button>') + html;
    mask.classList.add("show");
    mask.dataset.lock = o.lock ? "1" : "";
    body.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => U.closeModal()));
    U._onClose = o.onClose || null;
    return body;
  };
  U.closeModal = () => {
    const mask = U.$("tpModal");
    if (mask) mask.classList.remove("show");
    const f = U._onClose; U._onClose = null;
    if (f) try { f(); } catch (e) {}
  };
  U.confirm = (html, okText, cancelText) => new Promise(res => {
    const b = U.modal(`<div class="tp-confirm">${html}</div><div class="m-btns"><button class="btn btn-ghost" data-no>${U.esc(cancelText || "✕")}</button><button class="btn btn-primary" data-yes>${U.esc(okText || "OK")}</button></div>`, { onClose: () => res(false) });
    if (!b) { res(false); return; }
    b.querySelector("[data-yes]").onclick = () => { U._onClose = null; U.closeModal(); res(true); };
    b.querySelector("[data-no]").onclick = () => { U._onClose = null; U.closeModal(); res(false); };
  });

  /* 头像：取名字首字 + 稳定配色 */
  U.avatar = (name, cls) => {
    const n = U.tx(name) || "?";
    let h = 0; for (const ch of n) h = (h * 31 + ch.codePointAt(0)) >>> 0;
    const hues = [200, 230, 262, 285, 172, 330, 24, 150];
    const hue = hues[h % hues.length];
    const first = /^[A-Za-z]/.test(n) ? n.split(/\s+/).map(s => s[0]).join("").slice(0, 2).toUpperCase() : Array.from(n)[0];
    return `<span class="tp-av ${cls || ""}" style="--h:${hue}">${U.esc(first)}</span>`;
  };

  TP.U = U;
})();
