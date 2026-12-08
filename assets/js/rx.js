/* ============================================================
   TelePulse · 远脉 — 处方编辑（治疗师端）
   从 14 个可被 AI 识别的动作中组合处方：组数 / 次数 / 目标角度 / 侧别 / 保持时间，
   疗程与频率、复诊日期、嘱咐与注意事项；可从病症方案模板一键载入；保存后生成处方链接发给患者
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const U = TP.U, $ = U.$, esc = U.esc, fmt = U.fmt, tx = U.tx;
  const T = () => TP.I18N[TP.LANG.current] || TP.I18N.zh;
  const S = () => TP.store;
  const q = () => Object.fromEntries(new URLSearchParams(location.hash.split("?")[1] || ""));

  const L = U.dict({
    zh: {
      kicker: "PRESCRIPTION", title: "处方编辑", sub: "为患者组合居家训练处方：每个动作都能被 AI 识别、计数和纠错。保存后生成链接，患者打开即可导入。",
      patient: "患者", pick: "— 选择患者 —", newP: "＋ 新患者", newName: "患者姓名", newCond: "诊断 / 康复目标（可选）", profile: "查看档案",
      tpl: "从方案模板载入", tplPlan: "病症方案", tplStage: "阶段", tplLoad: "载入", tplConfirm: "载入模板会替换当前的动作列表，继续吗？", tplYes: "替换", no: "取消",
      lib: "动作库", all: "全部", add: "添加", added: "已添加",
      items: "处方动作", itemsEmpty: "从左侧动作库添加动作，或从方案模板载入。", est: "预计每次训练约 {m} 分钟",
      sets: "组", reps: "次", target: "目标", side: "侧别", sides: { auto: "自动", L: "左", R: "右" }, hold: "保持(秒)", up: "上移", down: "下移", del: "删除",
      program: "疗程与频率", weeks: "疗程（周）", days: "每周训练天数", perDay: "每天次数", start: "开始日期", review: "复诊日期",
      note: "给患者的嘱咐", notePh: "例如：动作缓慢、在无痛范围内完成；每次训练前后记录疼痛评分。",
      warn: "注意事项 / 停止训练的情况", warnDef: "出现胸闷气促、小腿红肿疼痛、伤口渗液发热、明显头晕时立即停止训练并就医。",
      save: "保存处方", saveSend: "保存并发送给患者", saved: "处方已保存", needItems: "请至少添加一个动作", needPatient: "请选择或填写患者",
      therapist: "开方治疗师", thNone: "（未设置，可在工作台编辑「我的信息」）"
    },
    en: {
      kicker: "PRESCRIPTION", title: "Prescription Editor", sub: "Build a home-exercise prescription — every exercise can be recognised, counted and corrected by the AI. Save it to get a link the patient opens to import.",
      patient: "Patient", pick: "— Choose a patient —", newP: "+ New patient", newName: "Patient name", newCond: "Diagnosis / goal (optional)", profile: "Open record",
      tpl: "Load from a plan template", tplPlan: "Condition", tplStage: "Stage", tplLoad: "Load", tplConfirm: "Loading a template replaces the current exercise list. Continue?", tplYes: "Replace", no: "Cancel",
      lib: "Exercise library", all: "All", add: "Add", added: "Added",
      items: "Prescribed exercises", itemsEmpty: "Add exercises from the library, or load a plan template.", est: "About {m} min per session",
      sets: "Sets", reps: "Reps", target: "Target", side: "Side", sides: { auto: "Auto", L: "Left", R: "Right" }, hold: "Hold (s)", up: "Move up", down: "Move down", del: "Remove",
      program: "Programme", weeks: "Length (weeks)", days: "Days per week", perDay: "Times per day", start: "Start date", review: "Review date",
      note: "Advice for the patient", notePh: "e.g. move slowly within a pain-free range; log your pain before and after each session.",
      warn: "Precautions / when to stop", warnDef: "Stop and seek care at once for chest tightness or breathlessness, a red, swollen or painful calf, a weeping or hot wound, or marked dizziness.",
      save: "Save prescription", saveSend: "Save and send to patient", saved: "Prescription saved", needItems: "Add at least one exercise", needPatient: "Choose or enter a patient",
      therapist: "Prescribing therapist", thNone: "(not set — edit \"My details\" on the workstation)"
    },
    ko: {
      kicker: "PRESCRIPTION", title: "처방 편집", sub: "재택 운동 처방을 구성하세요. 모든 동작은 AI가 인식하고 횟수를 세며 자세를 교정합니다. 저장하면 환자가 열어서 가져올 수 있는 링크가 생성됩니다.",
      patient: "환자", pick: "— 환자 선택 —", newP: "+ 새 환자", newName: "환자 이름", newCond: "진단 / 재활 목표 (선택)", profile: "기록 보기",
      tpl: "방안 템플릿에서 불러오기", tplPlan: "질환 방안", tplStage: "단계", tplLoad: "불러오기", tplConfirm: "템플릿을 불러오면 현재 동작 목록이 바뀝니다. 계속할까요?", tplYes: "바꾸기", no: "취소",
      lib: "동작 라이브러리", all: "전체", add: "추가", added: "추가됨",
      items: "처방 동작", itemsEmpty: "왼쪽 라이브러리에서 동작을 추가하거나 방안 템플릿을 불러오세요.", est: "1회 운동 약 {m}분",
      sets: "세트", reps: "횟수", target: "목표", side: "방향", sides: { auto: "자동", L: "왼쪽", R: "오른쪽" }, hold: "유지(초)", up: "위로", down: "아래로", del: "삭제",
      program: "프로그램 및 빈도", weeks: "기간 (주)", days: "주당 운동일", perDay: "하루 횟수", start: "시작일", review: "재진일",
      note: "환자에게 전할 조언", notePh: "예: 통증 없는 범위에서 천천히 움직이고, 운동 전후 통증 점수를 기록하세요.",
      warn: "주의 사항 / 중단해야 할 때", warnDef: "가슴 답답함·호흡곤란, 종아리 붓기·통증, 상처 진물·발열, 심한 어지러움이 있으면 즉시 중단하고 진료를 받으세요.",
      save: "처방 저장", saveSend: "저장하고 환자에게 보내기", saved: "처방이 저장되었습니다", needItems: "동작을 하나 이상 추가하세요", needPatient: "환자를 선택하거나 입력하세요",
      therapist: "처방 치료사", thNone: "(미설정 — 워크스테이션에서 '내 정보'를 수정하세요)"
    }
  });

  let D = null, part = "all";
  const cmpOf = ex => (ex.dir === "decrease" ? "≤" : "≥");

  function pageHTML() {
    const s = L();
    return `
    <div class="page" data-page="rx">
      <section class="section wrap">
        <div class="section-head compact">
          <span class="kicker">${s.kicker}</span>
          <h2 class="section-title"><span class="grad">${s.title}</span></h2>
          <p class="section-sub">${s.sub}</p>
        </div>
        <div id="rxBody"></div>
      </section>
    </div>`;
  }

  function draftFrom(p) {
    const rx = p && p.rx, s = L(), today = U.startOfDay(Date.now());
    if (rx) return { pid: p.id, items: rx.items.map(it => Object.assign({}, it)), weeks: rx.weeks, days: rx.days, perDay: rx.perDay, start: rx.start || today, review: rx.review || null, note: rx.note || "", warn: rx.warn || "" };
    return { pid: p ? p.id : "", items: [], weeks: 4, days: 5, perDay: 1, start: today, review: today + 14 * U.DAY, note: "", warn: s.warnDef };
  }

  function init() {
    const qq = q(), p = qq.pid ? S().patient(qq.pid) : null;
    D = draftFrom(p);
    part = "all";
    render();
  }

  function render() {
    const s = L(), body = $("rxBody");
    if (!body) return;
    const pts = S().patients(), th = S().th();
    const plans = TP.REHAB.PLANS.map(p => `<option value="${p.id}">${esc(tx(p.name))}</option>`).join("");
    const stages = TP.REHAB.STAGES.map(k => `<option value="${k}">${esc(T().plans.stages[k].title)}</option>`).join("");
    const parts = T().parts;
    body.innerHTML = `
      <div class="card rx-top reveal">
        <div class="rx-top-l">
          <div class="field"><label>${s.patient}</label>
            <div class="rx-pat"><select id="rxPat" class="tool-select"><option value="">${s.pick}</option>${pts.map(p => `<option value="${esc(p.id)}"${p.id === D.pid ? " selected" : ""}>${esc(tx(p.name))}${tx(p.cond) ? " · " + esc(tx(p.cond)).slice(0, 20) : ""}</option>`).join("")}<option value="__new">${s.newP}</option></select>
            ${D.pid ? `<a class="btn btn-ghost btn-sm" href="#/therapist?p=${encodeURIComponent(D.pid)}">${s.profile} →</a>` : ""}</div>
          </div>
          <div class="tr-grid2" id="rxNewBox" style="display:${!D.pid && (D.newP || !pts.length) ? "" : "none"}">
            <div class="field"><label>${s.newName}</label><input id="rxNewName" class="rp-num"></div>
            <div class="field"><label>${s.newCond}</label><input id="rxNewCond" class="rp-num"></div>
          </div>
          <p class="rx-th">${s.therapist}：<b>${esc(tx(th.n)) || s.thNone}</b>${tx(th.o) ? " · " + esc(tx(th.o)) : ""}</p>
        </div>
        <div class="rx-top-r">
          <label>${s.tpl}</label>
          <div class="rx-tpl"><select id="rxPlan" class="tool-select">${plans}</select><select id="rxStage" class="tool-select">${stages}</select><button class="btn btn-ghost btn-sm" id="rxTpl">⇩ ${s.tplLoad}</button></div>
        </div>
      </div>
      <div class="rx-grid">
        <div class="card rx-lib reveal">
          <h3 class="tr-h">📚 ${s.lib}</h3>
          <div class="rom-moves" id="rxParts">${["all"].concat(Object.keys(parts)).map(k => `<button class="opt-pill${k === part ? " on" : ""}" data-part="${k}">${k === "all" ? s.all : parts[k]}</button>`).join("")}</div>
          <div class="rx-lib-list" id="rxLib"></div>
        </div>
        <div class="rx-form">
          <div class="card reveal">
            <h3 class="tr-h">📋 ${s.items} <small id="rxEst"></small></h3>
            <div id="rxItems"></div>
          </div>
          <div class="card reveal">
            <h3 class="tr-h">🗓 ${s.program}</h3>
            <div class="rx-prog">
              <div class="field"><label>${s.weeks}</label><input type="number" id="rxWeeks" class="rp-num" min="1" max="52" value="${D.weeks}"></div>
              <div class="field"><label>${s.days}</label><input type="number" id="rxDays" class="rp-num" min="1" max="7" value="${D.days}"></div>
              <div class="field"><label>${s.perDay}</label><input type="number" id="rxPerDay" class="rp-num" min="1" max="3" value="${D.perDay}"></div>
              <div class="field"><label>${s.start}</label><input type="date" id="rxStart" class="rp-num" value="${U.isoDate(D.start)}"></div>
              <div class="field"><label>${s.review}</label><input type="date" id="rxReview" class="rp-num" value="${D.review ? U.isoDate(D.review) : ""}"></div>
            </div>
            <div class="field"><label>${s.note}</label><textarea id="rxNote" class="lv-notes sm" placeholder="${s.notePh}">${esc(tx(D.note))}</textarea></div>
            <div class="field"><label>⚠ ${s.warn}</label><textarea id="rxWarn" class="lv-notes sm">${esc(tx(D.warn))}</textarea></div>
            <div class="rx-btns">
              <button class="btn btn-ghost" id="rxSave">✓ ${s.save}</button>
              <button class="btn btn-primary" id="rxSend">📤 ${s.saveSend}</button>
            </div>
          </div>
        </div>
      </div>`;
    renderLib(); renderItems();
    $("rxPat").onchange = e => {
      const v = e.target.value;
      if (v === "__new") { D.pid = ""; D.newP = true; $("rxNewBox").style.display = ""; $("rxNewName").focus(); return; }
      const p = v ? S().patient(v) : null;
      const keep = D.items.length && !(p && p.rx);
      const nd = draftFrom(p);
      if (keep) Object.assign(nd, { items: D.items, weeks: D.weeks, days: D.days, perDay: D.perDay, note: D.note, warn: D.warn });
      D = nd;
      history.replaceState(null, "", "#/rx" + (D.pid ? "?pid=" + encodeURIComponent(D.pid) : ""));
      render(); if (TP.app) TP.app.afterRender("rx", true);
    };
    document.querySelectorAll("#rxParts [data-part]").forEach(b => b.addEventListener("click", () => {
      part = b.dataset.part;
      document.querySelectorAll("#rxParts [data-part]").forEach(x => x.classList.toggle("on", x === b));
      renderLib();
    }));
    $("rxTpl").onclick = async () => {
      if (D.items.length && !(await U.confirm(esc(s.tplConfirm), s.tplYes, s.no))) return;
      const pid = $("rxPlan").value, plan = TP.REHAB.planById(pid);
      D.items = S().rxFromPlan(pid, $("rxStage").value);
      if (!tx(D.note) && plan) { D.note = tx(plan.tip); $("rxNote").value = D.note; }
      renderItems(); renderLib();
    };
    const num = (id, k, lo, hi) => $(id).addEventListener("change", e => { D[k] = U.clamp(Math.round(+e.target.value || lo), lo, hi); e.target.value = D[k]; est(); });
    num("rxWeeks", "weeks", 1, 52); num("rxDays", "days", 1, 7); num("rxPerDay", "perDay", 1, 3);
    $("rxStart").addEventListener("change", e => { D.start = U.parseDate(e.target.value) || U.startOfDay(Date.now()); });
    $("rxReview").addEventListener("change", e => { D.review = U.parseDate(e.target.value); });
    $("rxNote").addEventListener("input", e => { D.note = e.target.value; });
    $("rxWarn").addEventListener("input", e => { D.warn = e.target.value; });
    $("rxSave").onclick = () => save(false);
    $("rxSend").onclick = () => save(true);
  }

  function renderLib() {
    const s = L(), box = $("rxLib");
    if (!box) return;
    const used = new Set(D.items.map(it => it.ex)), h = T().train;
    box.innerHTML = TP.REHAB.EX.filter(e => part === "all" || e.part === part).map(e => `
      <div class="rx-lib-i${used.has(e.id) ? " used" : ""}">
        <div><b>${esc(tx(e.name))}</b><small>${h.views[e.view]} · ${T().parts[e.part]} · ${cmpOf(e)}${e.target}°</small></div>
        <button class="btn ${used.has(e.id) ? "btn-ghost" : "btn-primary"} btn-sm" data-add="${e.id}"${used.has(e.id) ? " disabled" : ""}>${used.has(e.id) ? "✓ " + s.added : "＋ " + s.add}</button>
      </div>`).join("");
    box.querySelectorAll("[data-add]").forEach(b => b.addEventListener("click", () => {
      const ex = TP.REHAB.byId(b.dataset.add);
      D.items.push({ ex: ex.id, sets: 3, reps: 10, tg: ex.target, side: "auto", hold: ex.holdMs ? ex.holdMs / 1000 : 0 });
      renderItems(); renderLib();
    }));
  }

  function renderItems() {
    const s = L(), box = $("rxItems");
    if (!box) return;
    if (!D.items.length) { box.innerHTML = `<p class="lv-empty">${s.itemsEmpty}</p>`; est(); return; }
    box.innerHTML = D.items.map((it, i) => {
      const ex = TP.REHAB.byId(it.ex);
      if (!ex) return "";
      return `
      <div class="rx-it" data-i="${i}">
        <span class="rx-it-n">${i + 1}</span>
        <div class="rx-it-name"><b>${esc(tx(ex.name))}</b><small>${T().train.views[ex.view]} · ${T().parts[ex.part]}</small></div>
        <label class="rx-f">${s.sets}<input type="number" data-k="sets" min="1" max="10" value="${it.sets}"></label>
        <label class="rx-f">${s.reps}<input type="number" data-k="reps" min="1" max="60" value="${it.reps}"></label>
        <label class="rx-f">${s.target} ${cmpOf(ex)}<input type="number" data-k="tg" min="${ex.targetRange[0]}" max="${ex.targetRange[1]}" step="5" value="${it.tg}"><i>°</i></label>
        ${ex.side === "both" ? `<span class="rx-f rx-f-empty"></span>` : `<label class="rx-f">${s.side}<select data-k="side">${["auto", "L", "R"].map(k => `<option value="${k}"${(it.side || "auto") === k ? " selected" : ""}>${s.sides[k]}</option>`).join("")}</select></label>`}
        <label class="rx-f">${s.hold}<input type="number" data-k="hold" min="0" max="30" value="${it.hold || 0}"></label>
        <div class="rx-it-act">
          <button class="btn btn-ghost btn-sm" data-mv="-1" title="${s.up}" aria-label="${s.up}"${i === 0 ? " disabled" : ""}>↑</button>
          <button class="btn btn-ghost btn-sm" data-mv="1" title="${s.down}" aria-label="${s.down}"${i === D.items.length - 1 ? " disabled" : ""}>↓</button>
          <button class="btn btn-ghost btn-sm rx-del" data-rm title="${s.del}" aria-label="${s.del}">✕</button>
        </div>
      </div>`;
    }).join("");
    box.querySelectorAll(".rx-it").forEach(row => {
      const i = +row.dataset.i, it = D.items[i], ex = TP.REHAB.byId(it.ex);
      row.querySelectorAll("[data-k]").forEach(inp => inp.addEventListener("change", () => {
        const k = inp.dataset.k;
        if (k === "side") it.side = inp.value;
        else {
          const lim = { sets: [1, 10], reps: [1, 60], tg: ex.targetRange, hold: [0, 30] }[k];
          it[k] = U.clamp(Math.round(+inp.value || lim[0]), lim[0], lim[1]);
          inp.value = it[k];
        }
        est();
      }));
      row.querySelectorAll("[data-mv]").forEach(b => b.addEventListener("click", () => {
        const j = i + +b.dataset.mv;
        if (j < 0 || j >= D.items.length) return;
        [D.items[i], D.items[j]] = [D.items[j], D.items[i]];
        renderItems();
      }));
      row.querySelector("[data-rm]").addEventListener("click", () => { D.items.splice(i, 1); renderItems(); renderLib(); });
    });
    est();
  }
  /* 预计时长：每次约 4 秒 + 保持时间，组间休息 30 秒 */
  function est() {
    const el = $("rxEst");
    if (!el) return;
    const sec = D.items.reduce((a, it) => a + it.sets * it.reps * (4 + (it.hold || 0)) + Math.max(0, it.sets - 1) * 30 + 20, 0);
    el.textContent = D.items.length ? "· " + fmt(L().est, { m: Math.max(1, Math.round(sec / 60)) }) : "";
  }

  function save(send) {
    const s = L();
    if (!D.items.length) { U.toast("⚠ " + s.needItems); return; }
    let p = D.pid ? S().patient(D.pid) : null;
    if (!p) {
      const name = $("rxNewName") ? $("rxNewName").value.trim() : "";
      if (!name) { U.toast("⚠ " + s.needPatient); if ($("rxNewBox")) { $("rxNewBox").style.display = ""; $("rxNewName").focus(); } return; }
      p = S().newPatient({ name, cond: $("rxNewCond").value.trim() });
    }
    const th = S().th();
    const rx = S().makeRx({
      pid: p.id, pname: p.name, th: { n: th.n || "", o: th.o || "" }, start: D.start, weeks: D.weeks, perDay: D.perDay, days: D.days, code: p.code,
      items: D.items.map(it => ({ ex: it.ex, sets: it.sets, reps: it.reps, tg: it.tg, side: it.side || "auto", hold: it.hold || 0 })),
      note: D.note, warn: D.warn, review: D.review
    });
    /* 同一患者沿用处方 ID：患者重新导入后，当天已完成的训练继续计入 */
    if (p.rx && p.rx.id) rx.id = p.rx.id;
    p.rx = rx;
    S().upsertPatient(p);
    D.pid = p.id;
    U.toast("✓ " + s.saved);
    if (send) {
      history.replaceState(null, "", "#/rx?pid=" + encodeURIComponent(p.id));
      render(); if (TP.app) TP.app.afterRender("rx", true);
      if (TP.therapist && TP.therapist.sendRx) TP.therapist.sendRx(p);
    } else location.hash = "#/therapist?p=" + encodeURIComponent(p.id);
  }

  TP.rx = { pageHTML, init };
})();
