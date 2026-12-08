/* ============================================================
   TelePulse · 远脉 — 数据中心：本机记录（localStorage）+ 表格 + CSV 导出
   训练 / 关节活动度 / ADL 评估 / 疼痛 / 功能测试 / 工具计算，全部只保存在本机浏览器
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const T = () => TP.I18N[TP.LANG.current] || TP.I18N.zh;
  const tx = o => TP.REHAB.tx(o);
  const KEYS = { train: "tp-train", rom: "tp-rom", adl: "tp-adl", pain: "tp-pain", test: "tp-test", calc: "tp-calc" };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function load(key) { try { const v = JSON.parse(localStorage.getItem(KEYS[key])); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function save(key, val) { try { localStorage.setItem(KEYS[key], JSON.stringify(val)); } catch (e) {} }
  function add(key, rec) {
    const arr = load(key);
    arr.unshift(Object.assign({ ts: Date.now() }, rec));
    arr.sort((a, b) => b.ts - a.ts);
    save(key, arr.slice(0, 500));
  }
  function clear(key) { save(key, []); }
  const time = ts => new Date(ts).toLocaleString();
  const exName = id => { const e = TP.REHAB.byId(id); return e ? tx(e.name) : id; };
  const romName = id => { const r = TP.REHAB.ROM.find(x => x.id === id); return r ? tx(r.name) : id; };

  /* ---------- 每类记录的列定义：[表头, 取值(文本), 取值(HTML，可选)] ---------- */
  function cols(key) {
    const h = T().data, s = T().train.sides;
    const tag = r => (r.sample ? ` <span class="tag-sample">${h.sampleTag}</span>` : r.src === "video" ? ` <span class="tag-sample">${h.videoTag}</span>` : "");
    switch (key) {
      case "train": return [
        [h.time, r => time(r.ts)],
        [h.c.exercise, r => exName(r.ex) + (r.side && r.side !== "B" ? " · " + (s[r.side] || "") : ""), r => esc(exName(r.ex)) + (r.side && r.side !== "B" ? " · " + esc(s[r.side] || "") : "") + tag(r)],
        [h.c.reps, r => r.reps + (r.partials ? " (+" + r.partials + ")" : "")],
        [h.c.best, r => (r.best != null ? r.best + "°" : "—")],
        [h.c.reach, r => (r.reachRate != null ? r.reachRate + "%" : "—")],
        [h.c.form, r => (r.formScore != null ? r.formScore : "—"), r => `<b class="${r.formScore >= 80 ? "ok" : r.formScore >= 60 ? "" : "bad"}">${r.formScore != null ? r.formScore : "—"}</b>`],
        [h.c.duration, r => (r.durationSec != null ? Math.round(r.durationSec / 6) / 10 + " min" : "—")]
      ];
      case "rom": return [
        [h.time, r => time(r.ts)],
        [h.c.move, r => romName(r.move) + (r.side && r.side !== "B" ? " · " + (s[r.side] || "") : ""), r => esc(romName(r.move)) + (r.side && r.side !== "B" ? " · " + esc(s[r.side] || "") : "") + tag(r)],
        [h.c.angle, r => r.angle + "°"],
        [h.c.normal, r => r.normal + "°"],
        [h.c.pct, r => r.pct + "%", r => `<b class="${r.pct >= 90 ? "ok" : r.pct < 50 ? "bad" : ""}">${r.pct}%</b>`]
      ];
      case "adl": return [
        [h.time, r => time(r.ts)],
        [h.c.score, r => r.total + " / 100", r => `<b>${r.total}</b> / 100` + tag(r)],
        [h.c.level, r => T().assess.levels[TP.assess ? TP.assess.grade(r.total) : 0]]
      ];
      case "pain": return [
        [h.time, r => time(r.ts)],
        [h.c.nrs, r => "NRS " + r.score, r => `<b class="${r.score >= 7 ? "bad" : r.score <= 3 ? "ok" : ""}">NRS ${r.score}</b>` + tag(r)],
        [h.c.part, r => T().assess.painParts[r.part] || "—"],
        [h.c.when, r => T().assess.pain.whens[r.when] || "—"]
      ];
      case "test": {
        const tug = r => r.kind === "tug";
        const judge = r => (tug(r) ? (r.below ? T().tools.tug.risk : T().tools.tug.ok) : (r.below ? T().train.test.below : T().train.test.ok));
        return [
          [h.time, r => time(r.ts)],
          [h.c.test, r => (tug(r) ? T().tools.tug.t : T().train.test.title), r => esc(tug(r) ? T().tools.tug.t : T().train.test.title) + tag(r)],
          [h.c.result, r => (tug(r) ? r.sec + " s" : r.reps + " " + T().train.test.unit)],
          [h.c.ageSex, r => (tug(r) ? "—" : r.age + " · " + (r.sex === "f" ? T().train.test.f : T().train.test.m))],
          [h.c.judge, judge, r => `<b class="${r.below ? "bad" : "ok"}">${esc(judge(r))}</b>`]
        ];
      }
      default: return [
        [h.time, r => time(r.ts)],
        [h.c.detail, r => r.desc],
        [h.c.value, r => r.value || ""]
      ];
    }
  }

  /* ---------- CSV ---------- */
  function exportCSV(filename, rows) {
    const q = v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const csv = "﻿" + rows.map(r => r.map(q).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  function exportAll() {
    const h = T().data, rows = [[h.c.type, h.time, h.c.detail]];
    Object.keys(KEYS).forEach(k => {
      const cs = cols(k);
      load(k).forEach(r => rows.push([h.tables[k]].concat(cs.map(c => c[1](r)))));
    });
    exportCSV("rehabpulse-records.csv", rows);
  }

  /* ---------- 渲染 ---------- */
  function tableHTML(key) {
    const h = T().data, cs = cols(key), arr = load(key);
    const body = arr.map(r => `<tr>${cs.map(c => `<td>${c[2] ? c[2](r) : esc(c[1](r))}</td>`).join("")}</tr>`).join("");
    return `
      <div class="card data-table reveal">
        <div class="data-head"><h3>${h.tables[key]} <span class="data-count">${arr.length}</span></h3>
          <button class="btn btn-ghost btn-sm" data-clear="${key}">✕ ${h.clear}</button></div>
        <div class="data-scroll"><table>
          <thead><tr>${cs.map(c => `<th>${c[0]}</th>`).join("")}</tr></thead>
          <tbody>${body || `<tr><td colspan="${cs.length}" class="data-empty">${h.empty}</td></tr>`}</tbody>
        </table></div>
      </div>`;
  }
  function render() {
    const h = T().data, wrap = document.getElementById("dataWrap");
    if (!wrap) return;
    const train = load("train");
    const total = Object.keys(KEYS).reduce((a, k) => a + load(k).length, 0);
    const reps = train.reduce((a, r) => a + (r.reps || 0), 0);
    const days = new Set(train.map(r => new Date(r.ts).toDateString())).size;
    wrap.innerHTML = `
      <div class="data-kpi">
        <div class="card kpi-card reveal"><div class="kpi-v">${total}</div><div class="kpi-l">${h.total}</div></div>
        <div class="card kpi-card reveal reveal-d1"><div class="kpi-v">${reps}</div><div class="kpi-l">${h.totalReps}</div></div>
        <div class="card kpi-card good reveal reveal-d2"><div class="kpi-v">${days}</div><div class="kpi-l">${h.days}</div></div>
        <div class="card kpi-card reveal reveal-d3" style="cursor:pointer" id="btnExportAll" role="button" tabindex="0"><div class="kpi-v" style="font-size:18px">CSV ↓</div><div class="kpi-l">${h.exportAll}</div></div>
      </div>
      <div class="data-bar">
        <span>🔒 ${h.privacy}</span>
        ${hasSample() ? `<button class="btn btn-ghost btn-sm" id="btnClearSample">✕ ${T().dashboard.clearSample}</button>` : ""}
      </div>
      ${Object.keys(KEYS).map(tableHTML).join("")}`;
    const ex = document.getElementById("btnExportAll");
    ex.onclick = () => { exportAll(); TP.app.toast("✓ CSV"); };
    ex.onkeydown = e => { if (e.key === "Enter") ex.onclick(); };
    const cs = document.getElementById("btnClearSample");
    if (cs) cs.onclick = () => { clearSample(); render(); };
    wrap.querySelectorAll("[data-clear]").forEach(b => {
      b.onclick = () => { if (confirm(h.confirm)) { clear(b.dataset.clear); render(); } };
    });
  }

  /* ---------- 示例数据（演示用，均带 sample 标记，可一键清除） ---------- */
  function seedSample() {
    clearSample();
    const now = Date.now(), DAY = 86400000;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const tr = load("train"), rom = load("rom"), pain = load("pain"), adl = load("adl"), test = load("test");
    const exs = ["shoulder_flex", "shoulder_abd", "knee_ext_seated", "glute_bridge", "heel_raise", "sit_to_stand"];
    for (let d = 20; d >= 0; d--) {
      const k = 1 - d / 20;
      if (Math.random() < 0.28 && d > 0) continue;
      const n = 1 + Math.floor(Math.random() * 2.4);
      for (let i = 0; i < n; i++) {
        const ex = TP.REHAB.byId(exs[Math.floor(Math.random() * exs.length)]);
        const reps = Math.round(rnd(16, 30) + k * 8);
        tr.push({ ts: now - d * DAY - rnd(1, 10) * 3600000, ex: ex.id, side: ex.side === "both" ? "B" : "R", sets: 3, reps, partials: Math.round(rnd(0, 5) * (1 - k)), target: ex.target, best: Math.round(ex.target + (ex.dir === "decrease" ? -1 : 1) * rnd(-8, 12) * (0.5 + k)), reachRate: Math.round(rnd(55, 75) + k * 22), formScore: Math.round(rnd(62, 78) + k * 18), durationSec: Math.round(reps * rnd(3.5, 5)), src: "camera", sample: true });
      }
      if (d % 4 === 0) {
        [["shoulder_flex", 180, 108, 52], ["shoulder_abd", 180, 96, 50], ["knee_flex", 135, 92, 30], ["hip_flex", 120, 88, 22]].forEach(([m, nm, a0, gain]) => {
          const angle = Math.round(a0 + gain * k + rnd(-4, 4));
          rom.push({ ts: now - d * DAY - 3600000, move: m, side: "R", angle, normal: nm, pct: Math.round(angle / nm * 100), sample: true });
        });
      }
      if (d % 2 === 0) pain.push({ ts: now - d * DAY - 1800000, score: Math.max(0, Math.round(6.5 - 4.5 * k + rnd(-1, 1))), part: 0, when: 1, sample: true });
      if (d % 7 === 0) {
        const total = Math.min(100, Math.round((70 + 20 * k) / 5) * 5);
        adl.push({ ts: now - d * DAY - 7200000, total, self: total - 25, move: 25, level: TP.assess ? TP.assess.grade(total) : 1, sample: true });
        const reps = Math.round(9 + 4 * k);
        test.push({ ts: now - d * DAY - 5400000, kind: "chair30", reps, age: 68, sex: "f", below: reps < 11, src: "camera", sample: true });
      }
    }
    [["train", tr], ["rom", rom], ["pain", pain], ["adl", adl], ["test", test]].forEach(([k, a]) => { a.sort((x, y) => y.ts - x.ts); save(k, a.slice(0, 500)); });
  }
  function clearSample() { Object.keys(KEYS).forEach(k => save(k, load(k).filter(r => !r.sample))); }
  function hasSample() { return Object.keys(KEYS).some(k => load(k).some(r => r.sample)); }

  TP.dataCenter = { add, load, clear, render, exportAll, seedSample, clearSample, hasSample, KEYS };
})();
