/* ============================================================
   TelePulse · 远脉 — 患者端（我的康复）
   今日处方训练 · 每日打卡（疼痛 / 肿胀 / 疲劳 / 睡眠 / 情绪 / 红旗症状）· 进度图表
   · 一键进入视频随访 · 生成康复报告发给治疗师（链接 / 二维码 / 文件，不经服务器）
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const U = TP.U, $ = U.$, esc = U.esc, fmt = U.fmt, tx = U.tx;
  const T = () => TP.I18N[TP.LANG.current] || TP.I18N.zh;
  const S = () => TP.store;

  const L = U.dict({
    zh: {
      kicker: "PATIENT PORTAL", title: "患者端 · 我的康复", sub: "按治疗师的处方居家训练，每天打卡，定期把康复报告发给治疗师；需要时一键进入视频随访。",
      onbTitle: "开始远程康复", onbSub: "选择一种方式开始：",
      impTitle: "导入康复处方", impDesc: "粘贴治疗师发给你的处方链接或分享码（也可以直接打开处方链接）。", impPh: "粘贴处方链接或分享码…", impBtn: "导入处方",
      demoTitle: "体验示例患者", demoDesc: "以虚构患者「王秀兰（膝关节置换术后第 3 周）」的身份体验完整流程，含两周示例数据。", demoBtn: "进入示例",
      selfTitle: "自主训练", selfDesc: "暂时没有治疗师？选一个康复方案模板，先按通用方案练起来。", selfName: "我的称呼", selfPlan: "方案", selfStage: "阶段", selfBtn: "创建我的训练计划",
      week: "第 {n} / {m} 周", therapist: "治疗师", review: "下次复诊", noTh: "自主训练", code: "随访会诊码",
      btnLive: "进入视频随访", btnReport: "发送康复报告", btnImport: "更新处方", btnExitDemo: "退出示例", demoBanner: "当前为示例患者数据（虚构），用于体验。",
      today: "今日训练", todayDone: "今天的训练全部完成，真棒！", todayLeft: "还差 {n} 项", times: "{d}/{p} 次", startEx: "开始", again: "再练一次", allStart: "按顺序开始",
      hold: "保持 {s} 秒",
      ciTitle: "每日打卡", ciDone: "今天已打卡 ✓", ciEdit: "修改", pain: "疼痛程度（0 = 不痛，10 = 最痛）", swell: "肿胀", swells: ["无", "轻微", "明显", "严重"],
      fatigue: "疲劳感", fatigues: ["很轻松", "轻松", "适中", "累", "很累"], sleep: "昨晚睡眠", sleeps: ["很差", "较差", "一般", "较好", "很好"],
      mood: "心情", moods: ["很低落", "低落", "一般", "不错", "很好"], meds: "按时服药 / 遵医嘱", note: "想对治疗师说的话（可选）", notePh: "例如：今天上楼梯时膝盖有点酸…",
      flagsTitle: "以下情况请勾选（如有）", flags: { chest: "胸痛、胸闷或呼吸困难", calf: "小腿红肿、发热、疼痛", wound: "伤口红肿、渗液或发热", numb: "新出现的麻木或无力", fall: "最近摔倒过", dizzy: "头晕、眼前发黑或晕倒" },
      submit: "提交打卡", saved: "打卡成功",
      urgentTitle: "请暂停训练，尽快联系医生", urgentBody: "你勾选了需要警惕的症状：{list}。请先停止康复训练，尽快联系你的治疗师或医生。出现胸痛、呼吸困难、意识不清等情况，请立即拨打急救电话（中国大陆 120）。", urgentReport: "立即把报告发给治疗师",
      progTitle: "康复进度", streak: "连续打卡", days: "天", adh: "近 7 天完成率", sessions: "近 28 天训练次数", form: "平均动作质量",
      chSessions: "每日训练次数（近 14 天）", chPain: "疼痛趋势（近 14 天）", chRom: "关节角度进步", romEmpty: "完成训练后，这里会显示每个动作的最佳角度变化。",
      rxTitle: "我的处方", rxFreq: "每周 {d} 天 · 每天 {p} 次", rxWeeks: "疗程 {w} 周", rxNote: "治疗师嘱咐", rxWarn: "注意事项",
      sesTitle: "视频随访记录", sesEmpty: "还没有视频随访记录。", dur: "时长",
      repTitle: "康复报告", repDesc: "报告只包含近 28 天的汇总数据（训练次数、动作质量、关节角度、打卡记录），不含任何视频画面。把链接或二维码发给治疗师即可。",
      repPanel: "发送康复报告给治疗师",
      impOk: "处方已导入", impBad: "无法识别这个分享码，请确认是完整的处方链接。", impNotRx: "这是康复报告，请在治疗师端导入。",
      impConfirm: "导入来自 <b>{th}</b> 的康复处方？共 {n} 个动作，疗程 {w} 周。", impReplace: "将替换你当前的处方。", impYes: "导入", impNo: "取消",
      clearAll: "清除我的数据", clearConfirm: "确定清除本机的个人资料、处方、打卡与训练记录吗？此操作不可恢复。", cleared: "已清除",
      unnamed: "我"
    },
    en: {
      kicker: "PATIENT PORTAL", title: "Patient · My Rehab", sub: "Train at home on your therapist's prescription, check in daily, send progress reports, and jump into a video follow-up when needed.",
      onbTitle: "Start remote rehab", onbSub: "Pick a way to begin:",
      impTitle: "Import a prescription", impDesc: "Paste the prescription link or share code from your therapist (or just open the link).", impPh: "Paste a prescription link or code…", impBtn: "Import",
      demoTitle: "Try a sample patient", demoDesc: "Explore the full flow as the fictional patient \"Wang Xiulan (week 3 after knee replacement)\" with two weeks of sample data.", demoBtn: "Open sample",
      selfTitle: "Self-guided", selfDesc: "No therapist yet? Pick a plan template and start with a general programme.", selfName: "Your name", selfPlan: "Plan", selfStage: "Stage", selfBtn: "Create my plan",
      week: "Week {n} / {m}", therapist: "Therapist", review: "Next review", noTh: "Self-guided", code: "Session code",
      btnLive: "Join video follow-up", btnReport: "Send progress report", btnImport: "Update prescription", btnExitDemo: "Exit sample", demoBanner: "You're viewing a fictional sample patient.",
      today: "Today's exercises", todayDone: "All done for today — great work!", todayLeft: "{n} to go", times: "{d}/{p}", startEx: "Start", again: "Again", allStart: "Start in order",
      hold: "hold {s}s",
      ciTitle: "Daily check-in", ciDone: "Checked in today ✓", ciEdit: "Edit", pain: "Pain (0 = none, 10 = worst)", swell: "Swelling", swells: ["None", "Mild", "Moderate", "Severe"],
      fatigue: "Fatigue", fatigues: ["Very easy", "Easy", "Moderate", "Tired", "Exhausted"], sleep: "Last night's sleep", sleeps: ["Very poor", "Poor", "OK", "Good", "Very good"],
      mood: "Mood", moods: ["Very low", "Low", "OK", "Good", "Great"], meds: "Took medication as prescribed", note: "Message for your therapist (optional)", notePh: "e.g. my knee ached a bit on the stairs today…",
      flagsTitle: "Tick any that apply", flags: { chest: "Chest pain, tightness or breathlessness", calf: "Red, hot or painful calf", wound: "Red, weeping or hot wound", numb: "New numbness or weakness", fall: "A recent fall", dizzy: "Dizziness or fainting" },
      submit: "Submit check-in", saved: "Checked in",
      urgentTitle: "Pause training and contact your doctor", urgentBody: "You reported warning signs: {list}. Stop your exercises and contact your therapist or doctor soon. For chest pain, trouble breathing or confusion, call emergency services now.", urgentReport: "Send a report to my therapist now",
      progTitle: "Progress", streak: "Check-in streak", days: "days", adh: "7-day completion", sessions: "Sessions (28 days)", form: "Average form",
      chSessions: "Sessions per day (14 days)", chPain: "Pain trend (14 days)", chRom: "Joint angle progress", romEmpty: "After you train, each exercise's best angle will be charted here.",
      rxTitle: "My prescription", rxFreq: "{d} days/week · {p}×/day", rxWeeks: "{w}-week programme", rxNote: "Therapist's advice", rxWarn: "Precautions",
      sesTitle: "Video follow-ups", sesEmpty: "No video follow-ups yet.", dur: "Duration",
      repTitle: "Progress report", repDesc: "The report holds only 28-day summaries (sessions, form, joint angles, check-ins) — never any video. Send the link or QR code to your therapist.",
      repPanel: "Send a progress report to your therapist",
      impOk: "Prescription imported", impBad: "That code isn't recognised — make sure it's the complete prescription link.", impNotRx: "That's a progress report — import it on the therapist side.",
      impConfirm: "Import the prescription from <b>{th}</b>? {n} exercises over {w} weeks.", impReplace: "It will replace your current prescription.", impYes: "Import", impNo: "Cancel",
      clearAll: "Clear my data", clearConfirm: "Clear your profile, prescription, check-ins and training records from this device? This can't be undone.", cleared: "Cleared",
      unnamed: "Me"
    },
    ko: {
      kicker: "PATIENT PORTAL", title: "환자 · 나의 재활", sub: "치료사의 처방대로 집에서 운동하고, 매일 체크인하며, 재활 보고서를 보내세요. 필요하면 바로 영상 상담에 참여할 수 있습니다.",
      onbTitle: "원격 재활 시작하기", onbSub: "시작 방법을 선택하세요:",
      impTitle: "처방 가져오기", impDesc: "치료사가 보낸 처방 링크나 공유 코드를 붙여 넣으세요 (링크를 바로 열어도 됩니다).", impPh: "처방 링크 또는 코드 붙여넣기…", impBtn: "가져오기",
      demoTitle: "예시 환자로 체험", demoDesc: "가상의 환자 '왕수란 (무릎 인공관절 수술 후 3주차)'으로 2주간의 예시 데이터와 함께 전체 흐름을 체험합니다.", demoBtn: "예시 열기",
      selfTitle: "자율 운동", selfDesc: "아직 치료사가 없나요? 재활 방안 템플릿을 골라 일반 프로그램으로 시작하세요.", selfName: "이름", selfPlan: "방안", selfStage: "단계", selfBtn: "내 계획 만들기",
      week: "{n} / {m} 주차", therapist: "치료사", review: "다음 진료", noTh: "자율 운동", code: "상담 코드",
      btnLive: "영상 상담 참여", btnReport: "재활 보고서 보내기", btnImport: "처방 업데이트", btnExitDemo: "예시 종료", demoBanner: "가상의 예시 환자 데이터를 보고 있습니다.",
      today: "오늘의 운동", todayDone: "오늘 운동을 모두 마쳤어요. 훌륭합니다!", todayLeft: "{n}개 남음", times: "{d}/{p}회", startEx: "시작", again: "다시", allStart: "순서대로 시작",
      hold: "{s}초 유지",
      ciTitle: "매일 체크인", ciDone: "오늘 체크인 완료 ✓", ciEdit: "수정", pain: "통증 (0 = 없음, 10 = 최악)", swell: "붓기", swells: ["없음", "약간", "뚜렷", "심함"],
      fatigue: "피로감", fatigues: ["매우 가벼움", "가벼움", "보통", "피곤", "매우 피곤"], sleep: "어젯밤 수면", sleeps: ["매우 나쁨", "나쁨", "보통", "좋음", "매우 좋음"],
      mood: "기분", moods: ["매우 우울", "우울", "보통", "좋음", "매우 좋음"], meds: "약을 처방대로 복용함", note: "치료사에게 전할 말 (선택)", notePh: "예: 오늘 계단 오를 때 무릎이 조금 시큰했어요…",
      flagsTitle: "해당하는 항목에 체크하세요", flags: { chest: "가슴 통증·답답함 또는 호흡곤란", calf: "종아리가 붉고 뜨겁거나 아픔", wound: "상처가 붉거나 진물·열이 남", numb: "새로 생긴 저림 또는 힘 빠짐", fall: "최근 넘어짐", dizzy: "어지러움 또는 실신" },
      submit: "체크인 제출", saved: "체크인 완료",
      urgentTitle: "운동을 멈추고 의사와 상담하세요", urgentBody: "주의가 필요한 증상을 체크했습니다: {list}. 재활 운동을 중단하고 빨리 치료사나 의사에게 연락하세요. 가슴 통증, 호흡곤란, 의식 저하가 있으면 즉시 응급 전화(한국 119)를 하세요.", urgentReport: "지금 치료사에게 보고서 보내기",
      progTitle: "재활 진행", streak: "연속 체크인", days: "일", adh: "최근 7일 완료율", sessions: "운동 횟수 (28일)", form: "평균 동작 품질",
      chSessions: "일별 운동 횟수 (14일)", chPain: "통증 추이 (14일)", chRom: "관절 각도 향상", romEmpty: "운동을 하면 동작별 최고 각도 변화가 여기에 표시됩니다.",
      rxTitle: "나의 처방", rxFreq: "주 {d}일 · 하루 {p}회", rxWeeks: "{w}주 프로그램", rxNote: "치료사 조언", rxWarn: "주의 사항",
      sesTitle: "영상 상담 기록", sesEmpty: "아직 영상 상담 기록이 없습니다.", dur: "시간",
      repTitle: "재활 보고서", repDesc: "보고서에는 최근 28일 요약(운동 횟수, 동작 품질, 관절 각도, 체크인)만 담기며 영상은 포함되지 않습니다. 링크나 QR 코드를 치료사에게 보내세요.",
      repPanel: "치료사에게 재활 보고서 보내기",
      impOk: "처방을 가져왔습니다", impBad: "인식할 수 없는 코드입니다. 전체 처방 링크인지 확인하세요.", impNotRx: "재활 보고서입니다. 치료사 화면에서 가져오세요.",
      impConfirm: "<b>{th}</b>의 처방을 가져올까요? 동작 {n}개, {w}주 프로그램입니다.", impReplace: "현재 처방을 대체합니다.", impYes: "가져오기", impNo: "취소",
      clearAll: "내 데이터 삭제", clearConfirm: "이 기기의 프로필, 처방, 체크인, 운동 기록을 삭제할까요? 되돌릴 수 없습니다.", cleared: "삭제됨",
      unnamed: "나"
    }
  });
  const FACES = ["😀", "🙂", "🙂", "😐", "😐", "😕", "😟", "😣", "😖", "😫", "😭"];
  const MOODS = ["😞", "😟", "😐", "🙂", "😄"];
  const exName = id => { const e = TP.REHAB.byId(id); return e ? tx(e.name) : id; };
  const cmp = id => { const e = TP.REHAB.byId(id); return e && e.dir === "decrease" ? "≤" : "≥"; };

  function pageHTML() {
    const s = L();
    return `
    <div class="page" data-page="patient">
      <section class="section wrap">
        <div class="section-head compact">
          <span class="kicker">${s.kicker}</span>
          <h2 class="section-title"><span class="grad">${s.title}</span></h2>
          <p class="section-sub">${s.sub}</p>
        </div>
        <div id="ptBody"></div>
      </section>
    </div>`;
  }

  /* ---------- 首次使用 ---------- */
  function onboarding() {
    const s = L();
    const plans = TP.REHAB.PLANS.map(p => `<option value="${p.id}">${esc(tx(p.name))}</option>`).join("");
    const stages = TP.REHAB.STAGES.map(k => `<option value="${k}">${esc(T().plans.stages[k].title)}</option>`).join("");
    return `
      <h3 class="pt-onb-t">${s.onbTitle}</h3><p class="pt-onb-s">${s.onbSub}</p>
      <div class="pt-onb">
        <div class="card pt-onb-card reveal"><div class="pt-onb-ico">📋</div><h3>${s.impTitle}</h3><p>${s.impDesc}</p>
          <textarea id="ptImpIn" class="lv-notes sm" placeholder="${s.impPh}"></textarea>
          <button class="btn btn-primary btn-sm" id="ptImpBtn">${s.impBtn}</button></div>
        <div class="card pt-onb-card reveal reveal-d1"><div class="pt-onb-ico">👵</div><h3>${s.demoTitle}</h3><p>${s.demoDesc}</p>
          <button class="btn btn-primary btn-sm" id="ptDemoBtn">✦ ${s.demoBtn}</button></div>
        <div class="card pt-onb-card reveal reveal-d2"><div class="pt-onb-ico">🏃</div><h3>${s.selfTitle}</h3><p>${s.selfDesc}</p>
          <div class="field"><label>${s.selfName}</label><input id="ptSelfName" class="rp-num"></div>
          <div class="tr-grid2"><div class="field"><label>${s.selfPlan}</label><select id="ptSelfPlan" class="tool-select">${plans}</select></div>
          <div class="field"><label>${s.selfStage}</label><select id="ptSelfStage" class="tool-select">${stages}</select></div></div>
          <button class="btn btn-ghost btn-sm" id="ptSelfBtn">${s.selfBtn}</button></div>
      </div>`;
  }

  function render() {
    const body = $("ptBody");
    if (!body) return;
    const s = L(), me = S().me(), rx = S().rx();
    if (!rx) {
      body.innerHTML = onboarding();
      $("ptImpBtn").onclick = () => importCode($("ptImpIn").value);
      $("ptDemoBtn").onclick = () => { S().loadPatientDemo(); render(); TP.app.afterRender("patient", true); };
      $("ptSelfBtn").onclick = () => {
        const name = $("ptSelfName").value.trim() || s.unnamed;
        const pid = (me && me.id) || "p-" + U.rid(8);
        S().saveMe(Object.assign({}, me || {}, { id: pid, name }));
        S().saveRx(S().makeRx({ pid, pname: name, items: S().rxFromPlan($("ptSelfPlan").value, $("ptSelfStage").value), weeks: 4, perDay: 1, days: 5 }));
        S().setRole("patient");
        render(); TP.app.afterRender("patient", true);
      };
      return;
    }
    const week = S().rxWeek(rx), th = rx.th || {};
    const prog = S().rxProgress(rx);
    const demo = S().patientDemo();
    body.innerHTML = `
      ${demo ? `<div class="pt-demo-bar">✦ ${s.demoBanner} <button class="btn btn-ghost btn-sm" id="ptExitDemo">${s.btnExitDemo}</button></div>` : ""}
      <div class="card pt-hero reveal">
        <div class="pt-hero-l">${U.avatar(me ? me.name : s.unnamed, "lg")}
          <div><h3>${esc(tx(me && me.name) || s.unnamed)}</h3><p>${esc(tx(me && me.cond) || "")}</p>
            <div class="pt-weekbar"><span>${fmt(s.week, { n: week, m: rx.weeks })}</span><div class="pt-wb"><i style="width:${Math.min(100, Math.round(week / rx.weeks * 100))}%"></i></div></div></div></div>
        <div class="pt-hero-m">
          <div><span>${s.therapist}</span><b>${esc(tx(th.n) || s.noTh)}</b><small>${esc(tx(th.o) || "")}</small></div>
          <div><span>${s.review}</span><b>${rx.review ? U.date(rx.review) : "—"}</b></div>
          <div><span>${s.code}</span><b class="mono">${U.fmtCode(rx.code)}</b></div>
        </div>
        <div class="pt-hero-r">
          <a class="btn btn-primary" href="#/live?join=${esc(rx.code)}">📹 ${s.btnLive}</a>
          <button class="btn btn-ghost" id="ptReport">📤 ${s.btnReport}</button>
          <button class="btn btn-ghost btn-sm" id="ptUpd">⟳ ${s.btnImport}</button>
        </div>
      </div>
      <div class="pt-grid">
        <div class="pt-main">
          <div class="card pt-today reveal">
            <div class="pt-today-h">${TP.Charts.ring(prog.pct, prog.got + "/" + prog.need)}
              <div><h3>${s.today}</h3><p>${prog.complete ? "🎉 " + s.todayDone : fmt(s.todayLeft, { n: prog.need - prog.got })}</p></div>
              ${!prog.complete ? `<a class="btn btn-primary btn-sm" href="#/train?rx=${prog.items.findIndex(x => x.done < x.per)}">▶ ${s.allStart}</a>` : ""}</div>
            <div class="pt-items">${rx.items.map((it, i) => {
              const ex = TP.REHAB.byId(it.ex), st = prog.items[i], done = st.done >= st.per;
              return `<div class="pt-item${done ? " done" : ""}">
                <span class="pt-item-n">${done ? "✓" : i + 1}</span>
                <div class="pt-item-t"><b>${esc(exName(it.ex))}</b><small>${T().train.views[ex.view]} · ${T().parts[ex.part]}${it.hold ? " · " + fmt(s.hold, { s: it.hold }) : ""}</small></div>
                <span class="pt-item-d mono">${it.sets} × ${it.reps}${it.tg ? ` · ${cmp(it.ex)}${it.tg}°` : ""}</span>
                <span class="pt-item-c">${fmt(s.times, { d: st.done, p: st.per })}</span>
                <a class="btn ${done ? "btn-ghost" : "btn-primary"} btn-sm" href="#/train?rx=${i}">${done ? "↺ " + s.again : "▶ " + s.startEx}</a></div>`;
            }).join("")}</div>
          </div>
          <div class="card pt-prog reveal">
            <h3 class="tr-h">📊 ${s.progTitle}</h3>
            <div class="pt-kpis" id="ptKpis"></div>
            <div class="pt-charts">
              <div><h4>${s.chSessions}</h4><canvas id="ptChS"></canvas></div>
              <div><h4>${s.chPain}</h4><canvas id="ptChP"></canvas></div>
            </div>
            <h4 class="pt-rom-h">${s.chRom}</h4>
            <div class="rom-moves" id="ptRomTabs"></div>
            <canvas id="ptChR"></canvas>
          </div>
        </div>
        <aside class="pt-side">
          <div class="card pt-ci reveal" id="ptCi"></div>
          <div class="card pt-rx reveal">
            <h3 class="tr-h">📋 ${s.rxTitle}</h3>
            <div class="pt-rx-meta"><span>${fmt(s.rxWeeks, { w: rx.weeks })}</span><span>${fmt(s.rxFreq, { d: rx.days, p: rx.perDay })}</span></div>
            ${tx(rx.note) ? `<h4>${s.rxNote}</h4><p>${esc(tx(rx.note))}</p>` : ""}
            ${tx(rx.warn) ? `<h4 class="warn">⚠ ${s.rxWarn}</h4><p class="warn">${esc(tx(rx.warn))}</p>` : ""}
          </div>
          <div class="card pt-ses reveal"><h3 class="tr-h">📹 ${s.sesTitle}</h3><div id="ptSes"></div></div>
          <button class="btn btn-ghost btn-sm pt-clear" id="ptClear">✕ ${s.clearAll}</button>
        </aside>
      </div>`;
    $("ptReport").onclick = sendReport;
    $("ptUpd").onclick = () => {
      const b = U.modal(`<h3>⟳ ${s.impTitle}</h3><p class="tp-m-desc">${s.impDesc}</p><textarea id="ptImpIn2" class="lv-notes sm" placeholder="${s.impPh}"></textarea><div class="m-btns"><button class="btn btn-primary" id="ptImpBtn2">${s.impBtn}</button></div>`);
      if (b) $("ptImpBtn2").onclick = () => { const v = $("ptImpIn2").value; U.closeModal(); importCode(v); };
    };
    if (demo) $("ptExitDemo").onclick = () => { S().clearPatientDemo(); render(); TP.app.afterRender("patient", true); };
    $("ptClear").onclick = async () => {
      if (!(await U.confirm(esc(s.clearConfirm), s.clearAll, s.impNo))) return;
      ["tp-me", "tp-rx", "tp-checkin", "tp-sessions"].forEach(k => localStorage.removeItem(k));
      if (TP.dataCenter) Object.keys(TP.dataCenter.KEYS).forEach(k => TP.dataCenter.clear(k));
      U.toast("✓ " + s.cleared); render(); TP.app.afterRender("patient", true);
    };
    renderCheckin(false);
    renderProgress();
    renderSessions();
  }

  /* ---------- 每日打卡 ---------- */
  function renderCheckin(edit) {
    const s = L(), box = $("ptCi"); if (!box) return;
    const today = S().todayCheckin();
    if (today && !edit) {
      const fl = (today.flags || []).map(f => s.flags[f]).join("、");
      box.innerHTML = `<h3 class="tr-h">✅ ${s.ciDone}</h3>
        <div class="pt-ci-sum">
          <div><span>${FACES[today.pain]}</span><b>${today.pain}</b><small>${s.pain.split("（")[0].split(" (")[0]}</small></div>
          <div><span>💧</span><b>${s.swells[today.swell || 0]}</b><small>${s.swell}</small></div>
          <div><span>${MOODS[(today.mood || 3) - 1]}</span><b>${s.moods[(today.mood || 3) - 1]}</b><small>${s.mood}</small></div>
        </div>
        ${fl ? `<div class="pt-flag-warn">⚠ ${esc(fl)}</div>` : ""}
        ${today.note ? `<p class="pt-ci-note">“${esc(tx(today.note))}”</p>` : ""}
        <button class="btn btn-ghost btn-sm" id="ptCiEdit">✎ ${s.ciEdit}</button>`;
      $("ptCiEdit").onclick = () => renderCheckin(true);
      return;
    }
    const v = today || { pain: 0, swell: 0, fatigue: 3, sleep: 4, mood: 4, meds: true, flags: [], note: "" };
    const seg = (id, arr, val, base) => `<div class="seg sm pt-seg" id="${id}">${arr.map((x, i) => `<button data-v="${i + base}" class="${i + base === val ? "on" : ""}">${x}</button>`).join("")}</div>`;
    box.innerHTML = `<h3 class="tr-h">📝 ${s.ciTitle} <small>${U.date(Date.now(), { month: "short", day: "numeric", weekday: "short" })}</small></h3>
      <div class="field"><label>${s.pain}</label>
        <div class="nrs-big sm"><b id="ciPainV">${v.pain}</b><span id="ciFace">${FACES[v.pain]}</span></div>
        <input type="range" id="ciPain" class="nrs-range" min="0" max="10" step="1" value="${v.pain}"></div>
      <div class="field"><label>${s.swell}</label>${seg("ciSwell", s.swells, v.swell || 0, 0)}</div>
      <div class="field"><label>${s.fatigue}</label>${seg("ciFat", s.fatigues, v.fatigue || 3, 1)}</div>
      <div class="field"><label>${s.sleep}</label>${seg("ciSleep", s.sleeps, v.sleep || 4, 1)}</div>
      <div class="field"><label>${s.mood}</label><div class="pt-moods" id="ciMood">${MOODS.map((m, i) => `<button data-v="${i + 1}" class="${i + 1 === v.mood ? "on" : ""}" title="${s.moods[i]}">${m}</button>`).join("")}</div></div>
      <label class="tr-toggle"><input type="checkbox" id="ciMeds"${v.meds !== false ? " checked" : ""}> ${s.meds}</label>
      <div class="pt-flags"><h4>${s.flagsTitle}</h4>${S().FLAGS.map(f => `<label class="pt-flag"><input type="checkbox" data-flag="${f}"${(v.flags || []).includes(f) ? " checked" : ""}> ${s.flags[f]}</label>`).join("")}</div>
      <div class="field"><label>${s.note}</label><textarea id="ciNote" class="lv-notes sm" placeholder="${s.notePh}">${esc(tx(v.note))}</textarea></div>
      <button class="btn btn-primary" id="ciSubmit">✓ ${s.submit}</button>`;
    $("ciPain").oninput = () => { const p = +$("ciPain").value; $("ciPainV").textContent = p; $("ciFace").textContent = FACES[p]; $("ciPainV").style.color = TP.Charts.painColor(p); };
    $("ciPain").oninput();
    ["ciSwell", "ciFat", "ciSleep", "ciMood"].forEach(id => document.querySelectorAll("#" + id + " button").forEach(b => b.onclick = () => document.querySelectorAll("#" + id + " button").forEach(x => x.classList.toggle("on", x === b))));
    const val = id => { const b = document.querySelector("#" + id + " button.on"); return b ? +b.dataset.v : null; };
    $("ciSubmit").onclick = () => {
      const flags = Array.from(document.querySelectorAll("[data-flag]")).filter(x => x.checked).map(x => x.dataset.flag);
      const rec = { ts: Date.now(), pain: +$("ciPain").value, swell: val("ciSwell") || 0, fatigue: val("ciFat") || 3, sleep: val("ciSleep") || 3, mood: val("ciMood") || 3, meds: $("ciMeds").checked, flags, note: $("ciNote").value.trim().slice(0, 300) };
      S().addCheckin(rec);
      if (TP.dataCenter) TP.dataCenter.add("pain", { score: rec.pain, part: 0, when: 0 });
      U.toast("✓ " + s.saved);
      renderCheckin(false); renderProgress();
      if (flags.length) urgent(flags);
    };
  }
  function urgent(flags) {
    const s = L();
    const b = U.modal(`<div class="pt-urgent"><div class="pt-urgent-ico">⚠</div><h3>${s.urgentTitle}</h3><p>${esc(fmt(s.urgentBody, { list: flags.map(f => s.flags[f]).join("、") }))}</p>
      <div class="m-btns"><button class="btn btn-primary" id="ptUrgRep">📤 ${s.urgentReport}</button></div></div>`);
    if (b) $("ptUrgRep").onclick = () => { U.closeModal(); sendReport(); };
    if (TP.Voice) TP.Voice.say(s.urgentTitle, { urgent: true });
  }

  /* ---------- 进度 ---------- */
  function renderProgress() {
    const s = L(), rx = S().rx(); if (!rx || !$("ptKpis")) return;
    const d14 = S().dayStats(14), d28 = S().dayStats(28);
    const forms = d28.map(d => d.form).filter(v => v != null);
    const adh = S().myAdherence();
    $("ptKpis").innerHTML = `
      <div class="pt-kpi"><b>${S().streak()}</b><span>${s.streak} · ${s.days}</span></div>
      <div class="pt-kpi"><b>${Math.round(adh * 100)}%</b><span>${s.adh}</span></div>
      <div class="pt-kpi"><b>${d28.reduce((a, d) => a + d.n, 0)}</b><span>${s.sessions}</span></div>
      <div class="pt-kpi"><b>${forms.length ? Math.round(U.avg(forms)) : "—"}</b><span>${s.form}</span></div>`;
    const lab = d => U.date(d.ts, { month: "numeric", day: "numeric" });
    TP.Charts.bars($("ptChS"), d14.map(d => ({ label: lab(d), v: d.n, color: d.n >= rx.items.length ? "#34d399" : "#60a5fa", tip: `${U.date(d.ts)}<br><b>${d.n}</b> · ${d.reps} reps${d.form != null ? " · " + s.form + " " + d.form : ""}` })), { h: 160, goal: rx.items.length * (rx.perDay || 1) });
    TP.Charts.line($("ptChP"), [{ vals: d14.map(d => d.pain), color: "#f7b731", fill: true }], { h: 160, yMin: 0, yMax: 10, labels: d14.map(lab), tips: i => d14[i].pain != null ? `${U.date(d14[i].ts)}<br>NRS <b>${d14[i].pain}</b> ${FACES[d14[i].pain]}` : null });
    /* 关节角度：处方中每个动作的每日最佳角度 */
    const tabs = $("ptRomTabs"), tr = S().train();
    const exs = rx.items.map(it => it.ex).filter((v, i, a) => a.indexOf(v) === i && tr.some(r => r.ex === v && r.best != null));
    if (!exs.length) { tabs.innerHTML = `<p class="lv-empty">${s.romEmpty}</p>`; $("ptChR").style.display = "none"; return; }
    $("ptChR").style.display = "";
    const cur = exs.includes(renderProgress.ex) ? renderProgress.ex : exs[0];
    renderProgress.ex = cur;
    tabs.innerHTML = exs.map(e => `<button class="opt-pill${e === cur ? " on" : ""}" data-ex="${e}">${esc(exName(e))}</button>`).join("");
    tabs.querySelectorAll("[data-ex]").forEach(b => b.onclick = () => { renderProgress.ex = b.dataset.ex; renderProgress(); });
    const ex = TP.REHAB.byId(cur), sg = ex.dir === "decrease" ? -1 : 1;
    const vals = d28.map(d => {
      const rs = tr.filter(r => r.ex === cur && r.best != null && U.dayKey(r.ts) === d.key);
      return rs.length ? rs.reduce((m, r) => (sg * r.best > sg * m ? r.best : m), rs[0].best) : null;
    });
    const it = rx.items.find(x => x.ex === cur);
    TP.Charts.line($("ptChR"), [{ vals, color: "#a78bfa", fill: true, bridge: true }], { h: 170, labels: d28.map(lab), ref: { v: it ? it.tg : ex.target, label: cmp(cur) + (it ? it.tg : ex.target) + "°" }, tips: i => vals[i] != null ? `${U.date(d28[i].ts)}<br><b>${vals[i]}°</b>` : null });
  }
  function renderSessions() {
    const s = L(), box = $("ptSes"); if (!box) return;
    const ss = S().sessions().filter(x => x.role !== "therapist").slice(0, 6);
    box.innerHTML = ss.length ? ss.map(x => `<div class="pt-ses-i"><b>${U.dateTime(x.ts)}</b><span>${s.dur} ${U.clock(x.durSec)}</span><small>${esc(x.peer || "")}${x.ex && x.ex.length ? " · " + x.ex.map(e => esc(exName(e.ex)) + " " + e.reps).join("、") : ""}</small></div>`).join("") : `<p class="lv-empty">${s.sesEmpty}</p>`;
  }

  /* ---------- 报告 / 导入 ---------- */
  async function sendReport() {
    const s = L();
    const rep = S().buildReport();
    const code = await TP.share.pack("report", rep);
    const me = S().me();
    TP.share.panel({
      title: "📤 " + s.repPanel, desc: esc(s.repDesc), link: TP.share.importLink(code), code,
      file: { name: "telepulse-report-" + U.dayKey(Date.now()) + ".json", data: JSON.stringify({ app: "TelePulse", kind: "report", code, report: rep, name: me ? tx(me.name) : "" }, null, 1) }
    });
  }
  async function importCode(text) {
    const s = L();
    let res;
    try { res = await TP.share.unpack(extractCode(text)); } catch (e) { U.toast("⚠ " + s.impBad); return; }
    if (res.kind === "report") { U.toast("⚠ " + s.impNotRx); return; }
    if (res.kind !== "rx") { U.toast("⚠ " + s.impBad); return; }
    if (await importRx(res.data)) { render(); if (TP.app) TP.app.afterRender("patient", true); }
  }
  /* 允许粘贴 JSON 文件内容 */
  function extractCode(text) {
    text = String(text || "").trim();
    if (text.startsWith("{")) { try { const j = JSON.parse(text); if (j.code) return j.code; } catch (e) {} }
    return text;
  }
  async function importRx(raw) {
    const s = L(), rx = S().cleanRx(raw);
    if (!rx) { U.toast("⚠ " + s.impBad); return false; }
    const cur = S().rx();
    const thName = tx(rx.th && rx.th.n) || s.noTh;
    const ok = await U.confirm(`<h3>📋 ${s.impTitle}</h3><p>${fmt(s.impConfirm, { th: esc(thName), n: rx.items.length, w: rx.weeks })}</p>
      <ul class="pt-imp-list">${rx.items.map(it => `<li>${esc(exName(it.ex))} <span class="mono">${it.sets}×${it.reps}${it.tg ? " · " + cmp(it.ex) + it.tg + "°" : ""}</span></li>`).join("")}</ul>
      ${cur && cur.id !== rx.id ? `<p class="warn">${s.impReplace}</p>` : ""}`, s.impYes, s.impNo);
    if (!ok) return false;
    const me = S().me();
    if (me && me.sample) S().clearPatientDemo();
    const me2 = S().me();
    S().saveMe(Object.assign({}, me2 || {}, { id: rx.pid || (me2 && me2.id) || "p-" + U.rid(8), name: (me2 && me2.name) || rx.pname || s.unnamed }));
    S().saveRx(rx);
    S().setRole("patient");
    U.toast("✓ " + s.impOk);
    return true;
  }

  function init() { render(); }

  TP.patient = { pageHTML, init, render, importRx, importCode, sendReport, L };
})();
