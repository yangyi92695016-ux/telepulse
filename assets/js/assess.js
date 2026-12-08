/* ============================================================
   TelePulse · 远脉 — 康复评估
   · Barthel 指数（ADL 日常生活活动能力，10 项 / 100 分；分级参照 WS/T 431-2013）
   · 疼痛数字评分 NRS 0–10（训练前后记录，配合「2 小时疼痛原则」）
   · 30 秒坐站测试入口（AI 自动计数，见训练页测试模式）
   沿用 SafePulse-K REBA 评估器的版式与仪表盘组件
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const T = () => TP.I18N[TP.LANG.current] || TP.I18N.zh;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /* Barthel 指数各项分值（与 i18n 选项顺序一致） */
  const ITEMS = [
    ["feeding", [10, 5, 0]], ["bathing", [5, 0]], ["grooming", [5, 0]], ["dressing", [10, 5, 0]],
    ["bowels", [10, 5, 0]], ["bladder", [10, 5, 0]], ["toilet", [10, 5, 0]],
    ["transfer", [15, 10, 5, 0]], ["mobility", [15, 10, 5, 0]], ["stairs", [10, 5, 0]]
  ];
  const SELF = ITEMS.slice(0, 7), MOVE = ITEMS.slice(7);
  const sel = {};

  function grade(total) { return total >= 100 ? 0 : total >= 61 ? 1 : total >= 41 ? 2 : 3; }

  function pageHTML() {
    const h = T().assess;
    const part = ([k]) => `<div class="reba-part adl-part"><label>${h.items[k].t}</label>
      <div class="opt-bar" data-item="${k}">${h.items[k].opts.map((o, i) => `<button class="opt-pill" data-idx="${i}">${o}</button>`).join("")}</div></div>`;
    const parts = h.painParts.map((p, i) => `<option value="${i}">${p}</option>`).join("");
    return `
    <div class="page" data-page="assess">
      <section class="section wrap">
        <div class="section-head compact">
          <span class="kicker">${h.kicker}</span>
          <h2 class="section-title"><span class="grad">${h.title}</span></h2>
          <p class="section-sub">${h.sub}</p>
        </div>
        <div class="reba-layout">
          <div class="card reba-panel reveal">
            <div class="reba-presets"><span>${h.quick}：</span>
              <button class="opt-pill" data-preset="all">${h.presetAll}</button>
              <button class="opt-pill" data-preset="mid">${h.presetMid}</button>
              <button class="opt-pill" data-preset="clear">${h.presetClear}</button>
            </div>
            <div class="reba-group"><h3>${h.groupSelf}</h3>${SELF.map(part).join("")}</div>
            <div class="reba-group gb"><h3>${h.groupMove}</h3>${MOVE.map(part).join("")}</div>
            <div class="reba-auto"><span>ⓘ</span><span>${h.note}</span></div>
          </div>
          <div class="card reba-result reveal reveal-d1">
            <div class="score-rows">
              <div class="score-box"><div class="sv" id="adlSelf">–</div><div class="sl">${h.scoreSelf}</div></div>
              <div class="score-box"><div class="sv" id="adlMove">–</div><div class="sl">${h.scoreMove}</div></div>
              <div class="score-box"><div class="sv" id="adlDone">0/10</div><div class="sl">${h.answered}</div></div>
            </div>
            <div class="gauge-wrap">
              <div class="gauge"><div class="gauge-body"><div class="gauge-fill" id="adlGauge"></div><div class="gauge-cover"></div><div class="gauge-value" id="adlTotal">0</div></div>
              <div class="gauge-scale"><span>0</span><span>100</span></div></div>
            </div>
            <div class="risk-badge r1" id="adlLevel">—</div>
            <div class="risk-action" id="adlAdvice">${h.pending}</div>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button class="btn btn-primary btn-sm" id="adlSave" disabled>${h.save}</button>
              <a class="btn btn-ghost btn-sm" href="#/plans">${h.toPlans} →</a>
            </div>
            <div class="adl-last" id="adlLast"></div>
          </div>
        </div>

        <div class="assess-grid">
          <div class="card assess-card reveal">
            <div class="tool-head"><div class="icon-badge" style="margin:0;color:var(--red)">♥</div>
              <div><div class="tag">${h.pain.tag}</div><h3>${h.pain.title}</h3><p>${h.pain.desc}</p></div></div>
            <div class="nrs-wrap">
              <div class="nrs-big"><b id="nrsVal">0</b><span id="nrsFace">😀</span></div>
              <input type="range" id="nrs" class="nrs-range" min="0" max="10" step="1" value="0">
              <div class="nrs-scale">${Array.from({ length: 11 }, (_, i) => `<span>${i}</span>`).join("")}</div>
              <div class="tool-badge lv0" id="nrsLevel">—</div>
            </div>
            <div class="tr-grid2">
              <div class="field"><label>${h.pain.part}</label><select id="nrsPart" class="tool-select">${parts}</select></div>
              <div class="field"><label>${h.pain.when}</label><select id="nrsWhen" class="tool-select">${h.pain.whens.map((w, i) => `<option value="${i}">${w}</option>`).join("")}</select></div>
            </div>
            <p class="tool-advice">${h.pain.rule}</p>
            <button class="btn btn-primary btn-sm" id="nrsSave" style="margin-top:12px">${h.pain.save}</button>
          </div>
          <div class="card assess-card reveal reveal-d1">
            <div class="tool-head"><div class="icon-badge" style="margin:0">⏱</div>
              <div><div class="tag">${h.chair.tag}</div><h3>${h.chair.title}</h3><p>${h.chair.desc}</p></div></div>
            <ul class="assess-steps">${h.chair.steps.map(s => `<li>${s}</li>`).join("")}</ul>
            <div class="tr-grid2">
              <div class="field"><label>${T().train.test.age}</label><input type="number" class="rp-num" id="chAge" min="40" max="100" value="70"></div>
              <div class="field"><label>${T().train.test.sex}</label><select id="chSex" class="tool-select"><option value="f">${T().train.test.f}</option><option value="m">${T().train.test.m}</option></select></div>
            </div>
            <button class="btn btn-primary btn-sm" id="chGo">▶ ${h.chair.go}</button>
            <div class="adl-last" id="chLast"></div>
          </div>
        </div>
      </section>
    </div>`;
  }

  function compute() {
    let self = 0, move = 0, n = 0;
    ITEMS.forEach(([k, sc], i) => {
      if (sel[k] == null) return;
      n++;
      if (i < 7) self += sc[sel[k]]; else move += sc[sel[k]];
    });
    return { self, move, total: self + move, n };
  }
  function render() {
    const h = T().assess, r = compute();
    document.querySelectorAll("[data-item]").forEach(bar => {
      bar.querySelectorAll(".opt-pill").forEach(b => b.classList.toggle("on", sel[bar.dataset.item] === +b.dataset.idx));
    });
    $("adlSelf").textContent = r.n ? r.self : "–";
    $("adlMove").textContent = r.n ? r.move : "–";
    $("adlDone").textContent = r.n + "/10";
    $("adlTotal").textContent = r.total;
    const deg = Math.min(180, r.total * 1.8);
    const lv = grade(r.total);
    const col = ["#2ed573", "#a3e635", "#f7b731", "#ff4757"][lv];
    $("adlGauge").style.background = r.n ? `conic-gradient(from 270deg, #ff4757 0deg, ${col} ${deg}deg, rgba(120,180,255,.08) ${deg}deg 180deg, transparent 180deg)` : "conic-gradient(from 270deg, rgba(120,180,255,.08) 0deg 180deg, transparent 180deg)";
    const done = r.n === ITEMS.length;
    $("adlLevel").className = "risk-badge " + (done ? ["r1", "r2", "r3", "r5"][lv] : "r1");
    $("adlLevel").textContent = done ? h.levels[lv] : "—";
    $("adlAdvice").textContent = done ? h.advice[lv] : h.pending;
    $("adlSave").disabled = !done;
  }
  function renderLast() {
    const h = T().assess, load = k => (TP.dataCenter ? TP.dataCenter.load(k) : []);
    const a = load("adl")[0], p = load("pain")[0], c = load("test").find(x => x.kind === "chair30");
    $("adlLast").innerHTML = a ? `${h.last}：<b>${a.total}</b> · ${esc(h.levels[grade(a.total)])} · ${esc(new Date(a.ts).toLocaleDateString())}` : "";
    $("chLast").innerHTML = c ? `${h.last}：<b>${c.reps}</b> ${T().train.test.unit} · ${esc(new Date(c.ts).toLocaleDateString())}` : "";
    if (p) $("nrsSave").title = h.last + ": " + p.score;
  }
  function nrsUpdate() {
    const h = T().assess.pain, v = +$("nrs").value;
    $("nrsVal").textContent = v;
    $("nrsFace").textContent = ["😀", "🙂", "🙂", "😐", "😐", "😕", "😟", "😣", "😖", "😫", "😭"][v];
    const lv = v === 0 ? 0 : v <= 3 ? 1 : v <= 6 ? 2 : 3;
    $("nrsLevel").className = "tool-badge lv" + lv;
    $("nrsLevel").textContent = h.levels[lv];
  }

  function init() {
    if (!$("adlGauge")) return;
    document.querySelectorAll("[data-item]").forEach(bar => {
      bar.querySelectorAll(".opt-pill").forEach(b => b.addEventListener("click", () => { sel[bar.dataset.item] = +b.dataset.idx; render(); }));
    });
    document.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => {
      const p = b.dataset.preset;
      ITEMS.forEach(([k, sc]) => {
        if (p === "clear") delete sel[k];
        else if (p === "all") sel[k] = 0;
        else sel[k] = Math.min(1, sc.length - 1);
      });
      render();
    }));
    $("adlSave").addEventListener("click", () => {
      const r = compute(), h = T().assess;
      TP.dataCenter.add("adl", { total: r.total, self: r.self, move: r.move, level: grade(r.total), items: Object.assign({}, sel) });
      TP.app.toast("✓ " + h.saved + " · " + r.total + " / 100");
      renderLast();
    });
    $("nrs").addEventListener("input", nrsUpdate);
    $("nrsSave").addEventListener("click", () => {
      const h = T().assess;
      TP.dataCenter.add("pain", { score: +$("nrs").value, part: +$("nrsPart").value, when: +$("nrsWhen").value });
      TP.app.toast("✓ " + h.saved + " · NRS " + $("nrs").value);
      renderLast();
    });
    $("chGo").addEventListener("click", () => {
      location.hash = `#/train?test=chair30&age=${+$("chAge").value || 70}&sex=${$("chSex").value}`;
    });
    nrsUpdate(); render(); renderLast();
  }

  TP.assess = { pageHTML, init, grade, ITEMS };
})();
