/* ============================================================
   TelePulse · 远脉 — 治疗师工作台
   患者列表与风险提醒 · 患者档案（训练 / 疼痛 / 动作质量 / 关节角度趋势、打卡、随访与病程记录）
   · 导入患者回传的康复报告 · 开具 / 发送处方 · 一键发起视频随访 · 本机备份与恢复
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const U = TP.U, $ = U.$, esc = U.esc, fmt = U.fmt, tx = U.tx;
  const S = () => TP.store;
  const q = () => Object.fromEntries(new URLSearchParams(location.hash.split("?")[1] || ""));

  const L = U.dict({
    zh: {
      kicker: "THERAPIST WORKSTATION", title: "治疗师工作台", sub: "集中管理远程康复患者：风险提醒、训练依从、疼痛与关节角度趋势一目了然；开处方、发起视频随访都在这里。",
      emptyT: "还没有患者档案", emptyD: "可以先加载 5 位虚构示例患者体验完整流程，或新建档案后为患者开具处方。",
      seed: "加载示例患者", unseed: "清除示例患者", importBtn: "导入患者报告", newBtn: "新建患者", room: "打开随访室",
      steps: [["新建档案 · 开处方", "选择动作、组数、次数和目标角度"], ["发送处方链接", "患者打开链接即导入，无需注册"], ["居家训练 · 每日打卡", "AI 实时计数与纠错，数据只在患者本机"], ["回传报告 · 视频随访", "患者一键生成报告；需要时视频指导"]],
      me: "我的信息", meEdit: "编辑", meName: "姓名 / 称呼", meOrg: "机构 / 科室", meSave: "保存", meDefault: "治疗师",
      kPatients: "在管患者", kAttn: "需要关注", kAdh: "7 天平均依从率", kSessions: "近 7 天视频随访",
      alertsT: "提醒", alertsNone: "暂无需要处理的提醒 👍", more: "另有 {n} 条",
      search: "搜索姓名 / 诊断 / 会诊码", fAll: "全部", fErr: "需处理", fWarn: "需关注", fOk: "正常",
      col: ["患者", "疗程", "7 天依从", "近 14 天训练", "最近疼痛", "最近训练", "状态", ""],
      noMatch: "没有符合条件的患者。", sample: "示例",
      today: "今天", yesterday: "昨天", daysAgo: "{n} 天前", never: "—", weekOf: "第 {n}/{m} 周", noRx: "未开处方",
      st: { err: "需处理", warn: "需关注", ok: "正常" },
      al: { flag: "报告了红旗症状：{list}", pain: "疼痛评分高达 {v}/10", painUp: "近两次疼痛评分上升 {v} 分", inactive: "已 {v} 天未训练", adherence: "近 7 天依从率仅 {v}%", stale: "{v} 天未回传报告", review: "复诊日期 {d}" },
      flags: { chest: "胸痛 / 气促", calf: "小腿肿痛", wound: "伤口异常", numb: "新发麻木无力", fall: "跌倒", dizzy: "头晕 / 晕厥" },
      back: "患者列表", video: "视频随访", editRx: "编辑处方", newRx: "开具处方", sendRx: "发送处方", editP: "编辑资料", delP: "删除档案",
      age: "{n} 岁", sex: { f: "女", m: "男" }, startD: "建档", code: "会诊码", synced: "数据更新于 {t}", notSynced: "尚未收到患者报告",
      dAdh: "7 天依从率", dSes: "近 28 天训练", dPain: "最近疼痛", dForm: "近 7 天动作质量",
      chTrain: "每日训练次数（近 28 天）", chPain: "疼痛评分（0–10）", chForm: "动作质量评分", chRom: "关节角度趋势", romNone: "患者回传报告后，这里显示各动作的最佳角度变化。",
      best: "最佳", ciT: "最近打卡", ciNone: "暂无打卡记录。", ciCol: ["日期", "疼痛", "肿胀", "疲劳", "睡眠", "心情", "红旗症状", "备注"],
      swells: ["无", "轻", "中", "重"],
      rxT: "当前处方", rxNone: "还没有为这位患者开具处方。", rxFreq: "每周 {d} 天 · 每天 {p} 次 · 疗程 {w} 周", rxReview: "复诊 {d}", rxIssued: "开具于 {d}",
      sesT: "视频随访记录", sesNone: "暂无随访记录。", dur: "时长", simTag: "模拟",
      notesT: "病程记录", notesPh: "记录随访要点、调整计划…", notesAdd: "添加记录", notesNone: "暂无记录。",
      sendRxT: "把处方发给 {name}", sendRxD: "患者打开链接即可导入处方（含动作、组数、目标角度和注意事项），无需注册账号。视频随访时请患者在随访室输入下面的会诊码。", liveCode: "视频随访会诊码",
      impT: "导入康复报告", impDesc: "粘贴患者发来的报告链接或分享码，也可以选择患者发来的 JSON 文件。", impPh: "粘贴报告链接或分享码…", impGo: "导入", impFile: "选择文件",
      impNew: "这是 <b>{name}</b> 的康复报告，将新建患者档案。", impMerge: "这是 <b>{name}</b> 的康复报告，将合并到已有档案。",
      impDays: "训练数据：{n} 天", impCi: "打卡记录：{n} 条", impGen: "生成时间：{t}", impYes: "导入", impNo: "取消",
      impOk: "已导入 {name} 的报告", impBad: "无法识别这个分享码，请确认是完整的报告链接。", impIsRx: "这是康复处方，请在患者端导入。",
      pT: "患者资料", pName: "姓名", pAge: "年龄", pSex: "性别", pCond: "诊断 / 康复目标", pCode: "视频随访会诊码（6 位数字）", pSave: "保存", pNewOk: "档案已建立，接下来为患者开具处方",
      pNeedName: "请填写患者姓名", delConfirm: "确定删除 <b>{name}</b> 的档案吗？该患者的所有记录将从本机删除，且无法恢复。", delOk: "删除", deleted: "已删除",
      unnamed: "未命名患者", local: "所有患者数据只保存在本机浏览器中，不会上传到任何服务器；更换设备前请先导出备份。",
      exportBtn: "导出备份", importFile: "恢复备份", backupOk: "已恢复 {n} 位患者", backupBad: "备份文件无效"
    },
    en: {
      kicker: "THERAPIST WORKSTATION", title: "Therapist Workstation", sub: "Manage your remote-rehab caseload in one place: risk alerts, adherence, pain and joint-angle trends at a glance — plus prescriptions and video follow-ups.",
      emptyT: "No patients yet", emptyD: "Load 5 fictional sample patients to explore the full flow, or create a record and write a prescription.",
      seed: "Load sample patients", unseed: "Remove samples", importBtn: "Import a report", newBtn: "New patient", room: "Open follow-up room",
      steps: [["Create record · prescribe", "Pick exercises, sets, reps and target angles"], ["Send the prescription link", "Patients import it by opening the link — no sign-up"], ["Home training · daily check-ins", "AI counts and corrects in real time; data stays on the patient's device"], ["Reports · video follow-up", "Patients send a report in one tap; coach them by video when needed"]],
      me: "My details", meEdit: "Edit", meName: "Name", meOrg: "Organisation / department", meSave: "Save", meDefault: "Therapist",
      kPatients: "Active patients", kAttn: "Need attention", kAdh: "Avg 7-day adherence", kSessions: "Video follow-ups (7 days)",
      alertsT: "Alerts", alertsNone: "Nothing needs your attention 👍", more: "{n} more",
      search: "Search name / diagnosis / code", fAll: "All", fErr: "Act now", fWarn: "Watch", fOk: "On track",
      col: ["Patient", "Programme", "7-day adherence", "Last 14 days", "Latest pain", "Last session", "Status", ""],
      noMatch: "No matching patients.", sample: "Sample",
      today: "Today", yesterday: "Yesterday", daysAgo: "{n} days ago", never: "—", weekOf: "Week {n}/{m}", noRx: "No prescription",
      st: { err: "Act now", warn: "Watch", ok: "On track" },
      al: { flag: "Reported warning signs: {list}", pain: "Pain score of {v}/10", painUp: "Pain up {v} points in recent check-ins", inactive: "No training for {v} days", adherence: "Only {v}% adherence over 7 days", stale: "No report for {v} days", review: "Review due {d}" },
      flags: { chest: "Chest pain / breathlessness", calf: "Calf swelling or pain", wound: "Wound problem", numb: "New numbness or weakness", fall: "Fall", dizzy: "Dizziness / fainting" },
      back: "Patients", video: "Video follow-up", editRx: "Edit prescription", newRx: "Prescribe", sendRx: "Send prescription", editP: "Edit details", delP: "Delete record",
      age: "{n} y", sex: { f: "Female", m: "Male" }, startD: "Since", code: "Session code", synced: "Data updated {t}", notSynced: "No report received yet",
      dAdh: "7-day adherence", dSes: "Sessions (28 days)", dPain: "Latest pain", dForm: "Form (7 days)",
      chTrain: "Sessions per day (28 days)", chPain: "Pain score (0–10)", chForm: "Form score", chRom: "Joint angle trend", romNone: "Once the patient sends a report, each exercise's best angle is charted here.",
      best: "Best", ciT: "Recent check-ins", ciNone: "No check-ins yet.", ciCol: ["Date", "Pain", "Swelling", "Fatigue", "Sleep", "Mood", "Warning signs", "Note"],
      swells: ["None", "Mild", "Mod", "Severe"],
      rxT: "Current prescription", rxNone: "No prescription for this patient yet.", rxFreq: "{d} days/week · {p}×/day · {w} weeks", rxReview: "Review {d}", rxIssued: "Issued {d}",
      sesT: "Video follow-ups", sesNone: "No follow-ups yet.", dur: "Duration", simTag: "Sim",
      notesT: "Clinical notes", notesPh: "Follow-up notes, plan changes…", notesAdd: "Add note", notesNone: "No notes yet.",
      sendRxT: "Send the prescription to {name}", sendRxD: "The patient imports the prescription (exercises, sets, target angles and precautions) just by opening the link — no account needed. For video follow-ups, they enter the session code below in the follow-up room.", liveCode: "Video follow-up code",
      impT: "Import a progress report", impDesc: "Paste the report link or share code from your patient, or choose the JSON file they sent.", impPh: "Paste a report link or code…", impGo: "Import", impFile: "Choose file",
      impNew: "This is <b>{name}</b>'s progress report — a new patient record will be created.", impMerge: "This is <b>{name}</b>'s progress report — it will be merged into the existing record.",
      impDays: "Training data: {n} days", impCi: "Check-ins: {n}", impGen: "Generated: {t}", impYes: "Import", impNo: "Cancel",
      impOk: "Imported {name}'s report", impBad: "That code isn't recognised — make sure it's the complete report link.", impIsRx: "That's a prescription — import it on the patient side.",
      pT: "Patient details", pName: "Name", pAge: "Age", pSex: "Sex", pCond: "Diagnosis / rehab goal", pCode: "Video follow-up code (6 digits)", pSave: "Save", pNewOk: "Record created — now write a prescription",
      pNeedName: "Please enter the patient's name", delConfirm: "Delete <b>{name}</b>'s record? All of this patient's data will be removed from this device and can't be recovered.", delOk: "Delete", deleted: "Deleted",
      unnamed: "Unnamed patient", local: "All patient data stays in this browser and is never uploaded. Export a backup before switching devices.",
      exportBtn: "Export backup", importFile: "Restore backup", backupOk: "Restored {n} patients", backupBad: "Invalid backup file"
    },
    ko: {
      kicker: "THERAPIST WORKSTATION", title: "치료사 워크스테이션", sub: "원격 재활 환자를 한곳에서 관리하세요. 위험 알림, 운동 순응도, 통증과 관절 각도 추이를 한눈에 보고 처방과 영상 상담도 여기서 진행합니다.",
      emptyT: "아직 환자 기록이 없습니다", emptyD: "가상의 예시 환자 5명을 불러와 전체 흐름을 체험하거나, 새 기록을 만들고 처방을 작성하세요.",
      seed: "예시 환자 불러오기", unseed: "예시 환자 삭제", importBtn: "환자 보고서 가져오기", newBtn: "새 환자", room: "상담실 열기",
      steps: [["기록 생성 · 처방", "동작, 세트, 횟수, 목표 각도 선택"], ["처방 링크 보내기", "환자는 링크를 열기만 하면 가져오기 완료, 가입 불필요"], ["재택 운동 · 매일 체크인", "AI가 실시간으로 횟수를 세고 자세를 교정, 데이터는 환자 기기에만 저장"], ["보고서 · 영상 상담", "환자는 한 번에 보고서 전송, 필요하면 영상으로 지도"]],
      me: "내 정보", meEdit: "수정", meName: "이름", meOrg: "기관 / 부서", meSave: "저장", meDefault: "치료사",
      kPatients: "관리 중인 환자", kAttn: "주의 필요", kAdh: "7일 평균 순응도", kSessions: "최근 7일 영상 상담",
      alertsT: "알림", alertsNone: "처리할 알림이 없습니다 👍", more: "{n}건 더",
      search: "이름 / 진단 / 상담 코드 검색", fAll: "전체", fErr: "즉시 조치", fWarn: "주의", fOk: "정상",
      col: ["환자", "프로그램", "7일 순응도", "최근 14일", "최근 통증", "최근 운동", "상태", ""],
      noMatch: "조건에 맞는 환자가 없습니다.", sample: "예시",
      today: "오늘", yesterday: "어제", daysAgo: "{n}일 전", never: "—", weekOf: "{n}/{m}주차", noRx: "처방 없음",
      st: { err: "즉시 조치", warn: "주의", ok: "정상" },
      al: { flag: "위험 증상 보고: {list}", pain: "통증 점수 {v}/10", painUp: "최근 통증 점수 {v}점 상승", inactive: "{v}일째 운동 안 함", adherence: "7일 순응도 {v}%에 그침", stale: "{v}일째 보고서 없음", review: "재진 예정 {d}" },
      flags: { chest: "가슴 통증 / 호흡곤란", calf: "종아리 붓기·통증", wound: "상처 이상", numb: "새로 생긴 저림·무력감", fall: "낙상", dizzy: "어지러움 / 실신" },
      back: "환자 목록", video: "영상 상담", editRx: "처방 수정", newRx: "처방하기", sendRx: "처방 보내기", editP: "정보 수정", delP: "기록 삭제",
      age: "{n}세", sex: { f: "여", m: "남" }, startD: "등록", code: "상담 코드", synced: "{t} 데이터 갱신", notSynced: "아직 환자 보고서 없음",
      dAdh: "7일 순응도", dSes: "운동 (28일)", dPain: "최근 통증", dForm: "동작 품질 (7일)",
      chTrain: "일별 운동 횟수 (28일)", chPain: "통증 점수 (0–10)", chForm: "동작 품질 점수", chRom: "관절 각도 추이", romNone: "환자가 보고서를 보내면 동작별 최고 각도 변화가 여기에 표시됩니다.",
      best: "최고", ciT: "최근 체크인", ciNone: "체크인 기록이 없습니다.", ciCol: ["날짜", "통증", "붓기", "피로", "수면", "기분", "위험 증상", "메모"],
      swells: ["없음", "약간", "중간", "심함"],
      rxT: "현재 처방", rxNone: "이 환자에게 아직 처방이 없습니다.", rxFreq: "주 {d}일 · 하루 {p}회 · {w}주", rxReview: "재진 {d}", rxIssued: "{d} 발행",
      sesT: "영상 상담 기록", sesNone: "상담 기록이 없습니다.", dur: "시간", simTag: "모의",
      notesT: "경과 기록", notesPh: "상담 요점, 계획 변경 등을 기록…", notesAdd: "기록 추가", notesNone: "기록이 없습니다.",
      sendRxT: "{name}님에게 처방 보내기", sendRxD: "환자는 링크를 열기만 하면 처방(동작, 세트, 목표 각도, 주의 사항)을 가져올 수 있으며 계정이 필요 없습니다. 영상 상담 때는 상담실에서 아래 상담 코드를 입력하게 하세요.", liveCode: "영상 상담 코드",
      impT: "재활 보고서 가져오기", impDesc: "환자가 보낸 보고서 링크나 공유 코드를 붙여 넣거나, 환자가 보낸 JSON 파일을 선택하세요.", impPh: "보고서 링크 또는 코드 붙여넣기…", impGo: "가져오기", impFile: "파일 선택",
      impNew: "<b>{name}</b>님의 재활 보고서입니다. 새 환자 기록을 만듭니다.", impMerge: "<b>{name}</b>님의 재활 보고서입니다. 기존 기록에 합칩니다.",
      impDays: "운동 데이터: {n}일", impCi: "체크인: {n}건", impGen: "생성 시각: {t}", impYes: "가져오기", impNo: "취소",
      impOk: "{name}님의 보고서를 가져왔습니다", impBad: "인식할 수 없는 코드입니다. 전체 보고서 링크인지 확인하세요.", impIsRx: "재활 처방입니다. 환자 화면에서 가져오세요.",
      pT: "환자 정보", pName: "이름", pAge: "나이", pSex: "성별", pCond: "진단 / 재활 목표", pCode: "영상 상담 코드 (6자리)", pSave: "저장", pNewOk: "기록을 만들었습니다. 이제 처방을 작성하세요",
      pNeedName: "환자 이름을 입력하세요", delConfirm: "<b>{name}</b>님의 기록을 삭제할까요? 이 환자의 모든 데이터가 이 기기에서 삭제되며 복구할 수 없습니다.", delOk: "삭제", deleted: "삭제됨",
      unnamed: "이름 없는 환자", local: "모든 환자 데이터는 이 브라우저에만 저장되며 업로드되지 않습니다. 기기를 바꾸기 전에 백업을 내보내세요.",
      exportBtn: "백업 내보내기", importFile: "백업 복원", backupOk: "환자 {n}명 복원됨", backupBad: "잘못된 백업 파일"
    }
  });

  const SEVN = { err: 0, warn: 1, ok: 2 };
  const MOOD = ["😞", "😟", "😐", "🙂", "😄"];
  const F = { f: "all", s: "" };
  let romEx = null;
  const exName = id => { const e = TP.REHAB.byId(id); return e ? tx(e.name) : id; };
  const cmpOf = id => { const e = TP.REHAB.byId(id); return e && e.dir === "decrease" ? "≤" : "≥"; };
  const refresh = () => { init(); if (TP.app) TP.app.afterRender("therapist", true); };

  function pageHTML() {
    const s = L();
    return `
    <div class="page" data-page="therapist">
      <section class="section wrap">
        <div class="section-head compact">
          <span class="kicker">${s.kicker}</span>
          <h2 class="section-title"><span class="grad">${s.title}</span></h2>
          <p class="section-sub">${s.sub}</p>
        </div>
        <div id="thBody"></div>
        <p class="disclaimer-line">🔒 ${s.local}</p>
      </section>
    </div>`;
  }

  function init() {
    const qq = q();
    if (qq.p && S().patient(qq.p)) renderDetail(qq.p);
    else renderList();
  }

  /* ---------- 公共片段 ---------- */
  function rel(ts) {
    const s = L();
    if (!ts) return s.never;
    const d = U.daysBetween(ts, Date.now());
    return d <= 0 ? s.today : d === 1 ? s.yesterday : fmt(s.daysAgo, { n: d });
  }
  const weekText = p => (p.rx ? fmt(L().weekOf, { n: S().rxWeek(p.rx), m: p.rx.weeks }) : `<span class="th-dim">${L().noRx}</span>`);
  function alertText(a) {
    const s = L();
    if (a.key === "flag") return fmt(s.al.flag, { list: a.flags.map(f => s.flags[f] || f).join(" · ") });
    if (a.key === "review") return fmt(s.al.review, { d: U.date(a.ts) });
    return fmt(s.al[a.key] || a.key, { v: a.v });
  }
  const alertRow = (a, withName) => `
    <div class="th-al sev-${a.sev}"${withName ? ` data-p="${esc(a.p.id)}" role="link" tabindex="0"` : ""}>
      <span class="th-al-dot"></span>
      <div class="th-al-t">${withName ? `<b>${esc(tx(a.p.name) || L().unnamed)}</b>` : ""}<span>${esc(alertText(a))}</span></div>
      ${a.ts ? `<small>${rel(a.ts)}</small>` : ""}
    </div>`;

  function meBar() {
    const s = L(), th = S().th(), has = S().patients().length > 0, smp = S().hasSamples();
    return `
      <div class="card th-bar reveal">
        <div class="th-me">${U.avatar(tx(th.n) || s.meDefault)}<div><b>${esc(tx(th.n) || s.meDefault)}</b><small>${esc(tx(th.o))}</small></div>
          <button class="btn btn-ghost btn-sm" data-act="me">✎ ${s.meEdit}</button></div>
        <div class="th-bar-r">
          <a class="btn btn-primary btn-sm" href="#/live">📹 ${s.room}</a>
          ${has ? `<button class="btn btn-ghost btn-sm" data-act="new">＋ ${s.newBtn}</button><button class="btn btn-ghost btn-sm" data-act="import">📥 ${s.importBtn}</button>` : ""}
          <button class="btn btn-ghost btn-sm" data-act="${smp ? "unseed" : "seed"}">${smp ? "✕ " + s.unseed : "✦ " + s.seed}</button>
          ${has ? `<button class="btn btn-ghost btn-sm" data-act="backup">⇩ ${s.exportBtn}</button>` : ""}
          <button class="btn btn-ghost btn-sm" data-act="restore">⇪ ${s.importFile}</button>
        </div>
      </div>`;
  }

  /* ============ 患者列表 ============ */
  function renderList() {
    const s = L(), body = $("thBody");
    if (!body) return;
    const pts = S().patients();
    if (!pts.length) {
      body.innerHTML = `${meBar()}
        <div class="card th-empty reveal">
          <div class="th-empty-ico">🩺</div><h3>${s.emptyT}</h3><p>${s.emptyD}</p>
          <div class="th-empty-btns">
            <button class="btn btn-primary" data-act="seed">✦ ${s.seed}</button>
            <button class="btn btn-ghost" data-act="new">＋ ${s.newBtn}</button>
            <button class="btn btn-ghost" data-act="import">📥 ${s.importBtn}</button>
          </div>
          <div class="th-steps">${s.steps.map((x, i) => `<div><span>${i + 1}</span><b>${x[0]}</b><small>${x[1]}</small></div>`).join("")}</div>
        </div>`;
      bindActs(body);
      return;
    }
    const alerts = S().allAlerts();
    const stat = pts.map(p => ({ p, st: S().status(p), adh: S().pAdherence(p, 7), last: S().pLastActive(p), pain: S().pLatestPain(p) }))
      .sort((a, b) => SEVN[a.st] - SEVN[b.st] || (b.last || 0) - (a.last || 0));
    const cnt = { all: pts.length, err: 0, warn: 0, ok: 0 };
    stat.forEach(x => cnt[x.st]++);
    const wk = Date.now() - 7 * U.DAY;
    const ses = pts.reduce((a, p) => a + (p.sessions || []).filter(x => x.ts >= wk).length, 0);
    const avgAdh = Math.round((U.avg(stat.map(x => x.adh)) || 0) * 100);
    const label = k => s["f" + k[0].toUpperCase() + k.slice(1)];
    body.innerHTML = `${meBar()}
      <div class="th-kpis">
        <div class="card th-kpi reveal"><b>${pts.length}</b><span>${s.kPatients}</span></div>
        <div class="card th-kpi reveal reveal-d1${cnt.err ? " is-err" : cnt.warn ? " is-warn" : ""}"><b>${cnt.err + cnt.warn}</b><span>${s.kAttn}</span></div>
        <div class="card th-kpi reveal reveal-d2"><b>${avgAdh}%</b><span>${s.kAdh}</span></div>
        <div class="card th-kpi reveal reveal-d2"><b>${ses}</b><span>${s.kSessions}</span></div>
      </div>
      <div class="th-grid">
        <div class="card th-list reveal">
          <div class="th-tools">
            <input id="thSearch" class="th-search" type="search" placeholder="${s.search}" value="${esc(F.s)}">
            <div class="seg sm" id="thFilter">${["all", "err", "warn", "ok"].map(k => `<button data-f="${k}" class="${F.f === k ? "on" : ""}">${label(k)} <small>${cnt[k]}</small></button>`).join("")}</div>
          </div>
          <div class="th-table-wrap"><table class="th-table">
            <thead><tr>${s.col.map(c => `<th>${c}</th>`).join("")}</tr></thead>
            <tbody>${stat.map(rowHTML).join("")}<tr id="thNoMatch" style="display:none"><td colspan="8" class="lv-empty">${s.noMatch}</td></tr></tbody>
          </table></div>
        </div>
        <aside class="card th-alerts reveal reveal-d1">
          <h3 class="tr-h">🔔 ${s.alertsT} <small>${alerts.length}</small></h3>
          <div class="th-al-list">${alerts.length ? alerts.slice(0, 10).map(a => alertRow(a, true)).join("") + (alerts.length > 10 ? `<p class="th-dim">${fmt(s.more, { n: alerts.length - 10 })}</p>` : "") : `<p class="lv-empty">${s.alertsNone}</p>`}</div>
        </aside>
      </div>`;
    bindActs(body);
    $("thSearch").addEventListener("input", e => { F.s = e.target.value; applyFilter(); });
    body.querySelectorAll("#thFilter [data-f]").forEach(b => b.addEventListener("click", () => {
      F.f = b.dataset.f;
      body.querySelectorAll("#thFilter [data-f]").forEach(x => x.classList.toggle("on", x === b));
      applyFilter();
    }));
    applyFilter();
    drawSparks();
    TP.anim.onResize("therapist", () => { if ($("thChT")) { const p = S().patient(q().p); if (p) drawDetail(p); } else drawSparks(); });
  }
  function rowHTML(x) {
    const s = L(), p = x.p, al = S().alerts(p), adh = Math.round(x.adh * 100);
    const key = [tx(p.name), p.name && p.name.zh, p.name && p.name.en, p.name && p.name.ko, tx(p.cond), p.code].filter(v => typeof v === "string").join(" ").toLowerCase();
    const nAl = al.filter(a => a.sev !== "info").length;
    return `<tr class="th-row" data-p="${esc(p.id)}" data-st="${x.st}" data-k="${esc(key)}" tabindex="0">
      <td><div class="th-pn">${U.avatar(p.name)}<div><b>${esc(tx(p.name) || s.unnamed)}${p.sample ? ` <span class="th-tag">${s.sample}</span>` : ""}</b><small>${esc(tx(p.cond))}</small></div></div></td>
      <td class="nowrap">${weekText(p)}</td>
      <td><div class="th-adh"><div class="th-adh-bar"><i style="width:${adh}%;background:${adh >= 80 ? "#34d399" : adh >= 50 ? "#f7b731" : "#ff4757"}"></i></div><span class="mono">${adh}%</span></div></td>
      <td><canvas class="th-spark" data-spark="${esc(p.id)}"></canvas></td>
      <td>${x.pain ? `<b class="mono" style="color:${TP.Charts.painColor(x.pain.v)}">${x.pain.v}</b><small class="th-dim">/10</small>` : "—"}</td>
      <td class="nowrap">${rel(x.last)}</td>
      <td><span class="th-st st-${x.st}" title="${esc(al.map(alertText).join("\n"))}">${s.st[x.st]}${nAl && x.st !== "ok" ? " · " + nAl : ""}</span></td>
      <td class="th-act nowrap"><a class="btn btn-ghost btn-sm" href="#/live?host=${encodeURIComponent(p.id)}" title="${s.video}" aria-label="${s.video}">📹</a><a class="btn btn-ghost btn-sm" href="#/rx?pid=${encodeURIComponent(p.id)}" title="${p.rx ? s.editRx : s.newRx}" aria-label="${p.rx ? s.editRx : s.newRx}">📋</a></td>
    </tr>`;
  }
  function applyFilter() {
    const kw = F.s.trim().toLowerCase();
    let shown = 0;
    document.querySelectorAll("#thBody tr.th-row").forEach(tr => {
      const ok = (F.f === "all" || tr.dataset.st === F.f) && (!kw || tr.dataset.k.includes(kw));
      tr.style.display = ok ? "" : "none";
      if (ok) shown++;
    });
    const nm = $("thNoMatch");
    if (nm) nm.style.display = shown ? "none" : "";
  }
  function drawSparks() {
    document.querySelectorAll("#thBody canvas[data-spark]").forEach(c => {
      const p = S().patient(c.dataset.spark);
      if (p) TP.Charts.spark(c, S().pDays(p, 14).map(d => d.n), { w: 96, h: 26, min: 0, color: "#60a5fa" });
    });
  }

  /* ============ 患者档案 ============ */
  function renderDetail(id) {
    const s = L(), body = $("thBody"), p = S().patient(id);
    if (!body) return;
    if (!p) return renderList();
    const al = S().alerts(p), d28 = S().pDays(p, 28), d7 = d28.slice(-7);
    const adh = Math.round(S().pAdherence(p, 7) * 100), n28 = d28.reduce((a, d) => a + d.n, 0);
    const pain = S().pLatestPain(p), f7 = d7.map(d => d.form).filter(v => v != null), rx = p.rx;
    const sexAge = [p.sex ? s.sex[p.sex] : "", p.age ? fmt(s.age, { n: p.age }) : ""].filter(Boolean).join(" · ");
    body.innerHTML = `
      <a class="th-back" href="#/therapist">← ${s.back}</a>
      <div class="card th-ph reveal">
        <div class="th-ph-l">${U.avatar(p.name, "lg")}
          <div><h3>${esc(tx(p.name) || s.unnamed)}${p.sample ? ` <span class="th-tag">${s.sample}</span>` : ""}</h3>
            <p>${esc(sexAge)}${sexAge && tx(p.cond) ? " · " : ""}${esc(tx(p.cond))}</p>
            <div class="th-ph-meta"><span>${s.code} <b class="mono">${U.fmtCode(p.code)}</b></span><span>${s.startD} ${U.dateFull(p.start)}</span>${rx ? `<span>${weekText(p)}</span>` : ""}<span>${p.synced ? fmt(s.synced, { t: U.dateTime(p.synced) }) : s.notSynced}</span></div>
          </div></div>
        <div class="th-ph-r">
          <a class="btn btn-primary" href="#/live?host=${encodeURIComponent(p.id)}">📹 ${s.video}</a>
          <a class="btn btn-ghost" href="#/rx?pid=${encodeURIComponent(p.id)}">📋 ${rx ? s.editRx : s.newRx}</a>
          ${rx ? `<button class="btn btn-ghost" data-act="sendrx">📤 ${s.sendRx}</button>` : ""}
          <div class="th-ph-mini"><button class="btn btn-ghost btn-sm" data-act="editp">✎ ${s.editP}</button><button class="btn btn-ghost btn-sm th-del" data-act="delp">🗑 ${s.delP}</button></div>
        </div>
      </div>
      ${al.length ? `<div class="th-al-box reveal">${al.map(a => alertRow(a, false)).join("")}</div>` : ""}
      <div class="th-dgrid">
        <div class="th-dmain">
          <div class="th-kpis sm">
            <div class="card th-kpi"><b>${adh}%</b><span>${s.dAdh}</span></div>
            <div class="card th-kpi"><b>${n28}</b><span>${s.dSes}</span></div>
            <div class="card th-kpi"><b style="color:${pain ? TP.Charts.painColor(pain.v) : "inherit"}">${pain ? pain.v : "—"}</b><span>${s.dPain}</span></div>
            <div class="card th-kpi"><b>${f7.length ? Math.round(U.avg(f7)) : "—"}</b><span>${s.dForm}</span></div>
          </div>
          <div class="card th-chart reveal"><h4>${s.chTrain}</h4><canvas id="thChT"></canvas></div>
          <div class="th-two">
            <div class="card th-chart reveal"><h4>${s.chPain}</h4><canvas id="thChP"></canvas></div>
            <div class="card th-chart reveal reveal-d1"><h4>${s.chForm}</h4><canvas id="thChF"></canvas></div>
          </div>
          <div class="card th-chart reveal"><h4>${s.chRom}</h4><div class="rom-moves" id="thRomTabs"></div><canvas id="thChR"></canvas></div>
          <div class="card reveal"><h3 class="tr-h">📝 ${s.ciT}</h3>${ciTable(p)}</div>
        </div>
        <aside class="th-dside">
          <div class="card th-rx reveal">${rxCard(p)}</div>
          <div class="card reveal"><h3 class="tr-h">📹 ${s.sesT}</h3>${sesList(p)}</div>
          <div class="card reveal"><h3 class="tr-h">🗒 ${s.notesT}</h3>
            <textarea id="thNote" class="lv-notes sm" placeholder="${s.notesPh}"></textarea>
            <button class="btn btn-ghost btn-sm" data-act="note">＋ ${s.notesAdd}</button>
            <div class="th-notes">${(p.notes || []).length ? p.notes.map(n => `<div class="th-note"><small>${U.dateTime(n.ts)}</small><p>${esc(tx(n.text))}</p></div>`).join("") : `<p class="lv-empty">${s.notesNone}</p>`}</div>
          </div>
        </aside>
      </div>`;
    bindActs(body, p);
    drawDetail(p);
    TP.anim.onResize("therapist", () => { const pp = S().patient(q().p); if ($("thChT") && pp) drawDetail(pp); else drawSparks(); });
  }
  function drawDetail(p) {
    const s = L(), d28 = S().pDays(p, 28), lab = d => U.date(d.ts, { month: "numeric", day: "numeric" });
    const goal = p.rx ? p.rx.items.length * (p.rx.perDay || 1) : 0;
    TP.Charts.bars($("thChT"), d28.map(d => ({ label: lab(d), v: d.n, color: goal && d.n >= goal ? "#34d399" : "#60a5fa", tip: `${U.date(d.ts)}<br><b>${d.n}</b> · ${d.reps} reps${d.form != null ? " · " + d.form : ""}` })), { h: 170, goal, empty: "—" });
    TP.Charts.line($("thChP"), [{ vals: d28.map(d => d.pain), color: "#f7b731", fill: true, bridge: true }], { h: 160, yMin: 0, yMax: 10, labels: d28.map(lab), empty: "—", tips: i => (d28[i].pain != null ? `${U.date(d28[i].ts)}<br>NRS <b>${d28[i].pain}</b>` : null) });
    TP.Charts.line($("thChF"), [{ vals: d28.map(d => d.form), color: "#a78bfa", fill: true, bridge: true }], { h: 160, yMin: 40, yMax: 100, labels: d28.map(lab), empty: "—", tips: i => (d28[i].form != null ? `${U.date(d28[i].ts)}<br><b>${d28[i].form}</b>` : null) });
    const tabs = $("thRomTabs"), exs = Object.keys(p.trend || {}).filter(k => TP.REHAB.byId(k) && Object.keys(p.trend[k]).length);
    if (!tabs) return;
    if (!exs.length) { tabs.innerHTML = `<p class="lv-empty">${s.romNone}</p>`; $("thChR").style.display = "none"; return; }
    $("thChR").style.display = "";
    if (!exs.includes(romEx)) romEx = exs[0];
    tabs.innerHTML = exs.map(e => { const b = (p.best || {})[e]; return `<button class="opt-pill${e === romEx ? " on" : ""}" data-ex="${e}">${esc(exName(e))}${b ? ` <small>${s.best} ${b[0]}°</small>` : ""}</button>`; }).join("");
    tabs.querySelectorAll("[data-ex]").forEach(b => b.addEventListener("click", () => { romEx = b.dataset.ex; drawDetail(S().patient(p.id) || p); }));
    const ex = TP.REHAB.byId(romEx), it = p.rx ? p.rx.items.find(x => x.ex === romEx) : null, tg = it ? it.tg : ex.target;
    const vals = d28.map(d => (p.trend[romEx][d.key] != null ? p.trend[romEx][d.key] : null));
    TP.Charts.line($("thChR"), [{ vals, color: "#60a5fa", fill: true, bridge: true }], { h: 180, labels: d28.map(lab), ref: { v: tg, label: cmpOf(romEx) + tg + "°" }, tips: i => (vals[i] != null ? `${U.date(d28[i].ts)}<br><b>${vals[i]}°</b>` : null) });
  }
  function ciTable(p) {
    const s = L(), ci = (p.checkins || []).slice(0, 10);
    if (!ci.length) return `<p class="lv-empty">${s.ciNone}</p>`;
    return `<div class="th-table-wrap"><table class="th-table th-ci"><thead><tr>${s.ciCol.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${ci.map(c => `
      <tr class="${(c.flags || []).length ? "has-flag" : ""}">
        <td class="nowrap">${U.date(c.ts, { month: "short", day: "numeric", weekday: "short" })}</td>
        <td><b class="mono" style="color:${TP.Charts.painColor(c.pain)}">${c.pain}</b></td>
        <td>${s.swells[c.swell || 0]}</td>
        <td class="mono">${c.fatigue ? c.fatigue + "/5" : "—"}</td>
        <td class="mono">${c.sleep ? c.sleep + "/5" : "—"}</td>
        <td>${c.mood ? MOOD[c.mood - 1] : "—"}</td>
        <td>${(c.flags || []).map(f => `<span class="th-flag">${s.flags[f] || f}</span>`).join("") || "—"}</td>
        <td class="th-ci-note">${esc(tx(c.note))}</td>
      </tr>`).join("")}</tbody></table></div>`;
  }
  function rxCard(p) {
    const s = L(), rx = p.rx;
    if (!rx) return `<h3 class="tr-h">📋 ${s.rxT}</h3><p class="lv-empty">${s.rxNone}</p><a class="btn btn-primary btn-sm" href="#/rx?pid=${encodeURIComponent(p.id)}">＋ ${s.newRx}</a>`;
    return `<h3 class="tr-h">📋 ${s.rxT}</h3>
      <p class="th-dim">${fmt(s.rxFreq, { d: rx.days, p: rx.perDay, w: rx.weeks })}</p>
      <div class="th-rx-items">${rx.items.map((it, i) => {
        const b = (p.best || {})[it.ex];
        return `<div class="th-rx-i"><span class="th-rx-n">${i + 1}</span><div><b>${esc(exName(it.ex))}</b><small class="mono">${it.sets}×${it.reps}${it.tg ? " · " + cmpOf(it.ex) + it.tg + "°" : ""}${b ? ` · ${s.best} ${b[0]}°` : ""}</small></div></div>`;
      }).join("")}</div>
      ${tx(rx.note) ? `<p class="th-rx-note">💬 ${esc(tx(rx.note))}</p>` : ""}
      ${tx(rx.warn) ? `<p class="th-rx-note warn">⚠ ${esc(tx(rx.warn))}</p>` : ""}
      <p class="th-dim">${fmt(s.rxIssued, { d: U.dateFull(rx.issued) })}${rx.review ? " · " + fmt(s.rxReview, { d: U.dateFull(rx.review) }) : ""}</p>`;
  }
  function sesList(p) {
    const s = L(), ss = (p.sessions || []).slice(0, 8);
    if (!ss.length) return `<p class="lv-empty">${s.sesNone}</p>`;
    return ss.map(x => `<div class="pt-ses-i"><b>${U.dateTime(x.ts)}${x.sim ? ` <span class="th-tag">${s.simTag}</span>` : ""}</b><span>${s.dur} ${U.clock(x.durSec)}</span>
      ${x.ex && x.ex.length ? `<small>${x.ex.map(e => esc(exName(e.ex)) + " " + e.reps + (e.best != null ? " · " + e.best + "°" : "")).join("、")}</small>` : ""}
      ${tx(x.notes) ? `<p>${esc(tx(x.notes))}</p>` : ""}</div>`).join("");
  }

  /* ============ 操作 ============ */
  function bindActs(root, p) {
    root.querySelectorAll("[data-act]").forEach(b => b.addEventListener("click", () => {
      const a = b.dataset.act, cur = p ? S().patient(p.id) || p : null;
      if (a === "seed") { S().seedSamples(); refresh(); }
      else if (a === "unseed") { S().clearSamples(); refresh(); }
      else if (a === "new") editPatient(null);
      else if (a === "import") importModal();
      else if (a === "me") editMe();
      else if (a === "backup") exportBackup();
      else if (a === "restore") pickFile(t => { try { restoreData(JSON.parse(t)); } catch (e) { U.toast("⚠ " + L().backupBad); } });
      else if (a === "sendrx" && cur) sendRx(cur);
      else if (a === "editp" && cur) editPatient(cur);
      else if (a === "delp" && cur) delPatient(cur);
      else if (a === "note" && cur) addNote(cur);
    }));
    root.querySelectorAll("tr[data-p], .th-al[data-p]").forEach(el => {
      const go = e => { if (e.target.closest("a,button")) return; location.hash = "#/therapist?p=" + encodeURIComponent(el.dataset.p); };
      el.addEventListener("click", go);
      el.addEventListener("keydown", e => { if (e.key === "Enter") go(e); });
    });
  }
  function pickFile(cb) {
    const i = document.createElement("input");
    i.type = "file"; i.accept = ".json,application/json";
    i.onchange = async () => { const f = i.files && i.files[0]; if (f) cb(await f.text()); };
    i.click();
  }
  function editMe() {
    const s = L(), th = S().th();
    const b = U.modal(`<h3>🩺 ${s.me}</h3>
      <div class="field"><label>${s.meName}</label><input id="meN" class="rp-num" value="${esc(tx(th.n))}"></div>
      <div class="field"><label>${s.meOrg}</label><input id="meO" class="rp-num" value="${esc(tx(th.o))}"></div>
      <div class="m-btns"><button class="btn btn-primary" id="meSave">✓ ${s.meSave}</button></div>`);
    if (!b) return;
    $("meSave").onclick = () => {
      const n = $("meN").value.trim(), o = $("meO").value.trim(), same = n === tx(th.n) && o === tx(th.o);
      S().saveTh({ n: n === tx(th.n) ? th.n : n, o: o === tx(th.o) ? th.o : o, demo: !!(th.demo && same) });
      U.closeModal(); refresh();
    };
  }
  function editPatient(p) {
    const s = L(), isNew = !p;
    p = p || S().newPatient();
    const b = U.modal(`<h3>👤 ${s.pT}</h3>
      <div class="field"><label>${s.pName}</label><input id="pfName" class="rp-num" value="${esc(tx(p.name))}"></div>
      <div class="tr-grid2">
        <div class="field"><label>${s.pAge}</label><input id="pfAge" type="number" min="1" max="120" class="rp-num" value="${p.age || ""}"></div>
        <div class="field"><label>${s.pSex}</label><select id="pfSex" class="tool-select"><option value="">—</option><option value="f"${p.sex === "f" ? " selected" : ""}>${s.sex.f}</option><option value="m"${p.sex === "m" ? " selected" : ""}>${s.sex.m}</option></select></div>
      </div>
      <div class="field"><label>${s.pCond}</label><input id="pfCond" class="rp-num" value="${esc(tx(p.cond))}"></div>
      <div class="field"><label>${s.pCode}</label><input id="pfCode" class="rp-num mono" inputmode="numeric" maxlength="6" value="${esc(p.code)}"></div>
      <div class="m-btns"><button class="btn btn-primary" id="pfSave">✓ ${s.pSave}</button></div>`);
    if (!b) return;
    $("pfCode").addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 6); });
    setTimeout(() => $("pfName") && $("pfName").focus(), 50);
    $("pfSave").onclick = () => {
      const name = $("pfName").value.trim();
      if (!name) { U.toast("⚠ " + s.pNeedName); return; }
      if (name !== tx(p.name)) p.name = name;
      const cond = $("pfCond").value.trim();
      if (cond !== tx(p.cond)) p.cond = cond;
      p.age = +$("pfAge").value || null;
      p.sex = $("pfSex").value;
      const code = $("pfCode").value;
      if (/^\d{6}$/.test(code)) { p.code = code; if (p.rx) p.rx.code = code; }
      S().upsertPatient(p);
      U.closeModal();
      if (isNew) { U.toast("✓ " + s.pNewOk); location.hash = "#/rx?pid=" + encodeURIComponent(p.id); }
      else refresh();
    };
  }
  async function delPatient(p) {
    const s = L();
    if (!(await U.confirm(fmt(s.delConfirm, { name: esc(tx(p.name) || s.unnamed) }), s.delOk, s.impNo))) return;
    S().removePatient(p.id);
    U.toast("✓ " + s.deleted);
    location.hash = "#/therapist";
  }
  function addNote(p) {
    const el = $("thNote"), t = el ? el.value.trim() : "";
    if (!t) { if (el) el.focus(); return; }
    p.notes = [{ ts: Date.now(), text: t.slice(0, 1000) }].concat(p.notes || []).slice(0, 200);
    S().upsertPatient(p);
    refresh();
  }
  async function sendRx(p) {
    const s = L(), rx = p.rx;
    if (!rx) return;
    const code = await TP.share.pack("rx", rx);
    TP.share.panel({
      title: "📤 " + fmt(s.sendRxT, { name: tx(p.name) || s.unnamed }), desc: esc(s.sendRxD), link: TP.share.importLink(code), code,
      file: { name: "telepulse-rx-" + U.dayKey(Date.now()) + ".json", data: JSON.stringify({ app: "TelePulse", kind: "rx", code, rx }, null, 1) },
      extra: `<div class="share-extra">${s.liveCode} <b class="mono">${U.fmtCode(rx.code)}</b></div>`
    });
  }

  /* ---------- 导入患者报告 / 备份 ---------- */
  function importModal() {
    const s = L();
    const b = U.modal(`<h3>📥 ${s.impT}</h3><p class="tp-m-desc">${s.impDesc}</p>
      <textarea id="thImpIn" class="lv-notes sm" placeholder="${s.impPh}"></textarea>
      <div class="m-btns"><button class="btn btn-ghost" id="thImpFile">⇪ ${s.impFile}</button><button class="btn btn-primary" id="thImpGo">${s.impGo}</button></div>`);
    if (!b) return;
    setTimeout(() => $("thImpIn") && $("thImpIn").focus(), 50);
    $("thImpGo").onclick = () => { const v = $("thImpIn").value; U.closeModal(); importCode(v); };
    $("thImpFile").onclick = () => pickFile(t => { U.closeModal(); importCode(t); });
  }
  async function importCode(text) {
    const s = L();
    text = String(text || "").trim();
    if (text.startsWith("{")) {
      try {
        const j = JSON.parse(text);
        if (j.kind === "backup") return restoreData(j);
        if (j.code) text = j.code;
        else if (j.report) return importReport(j.report);
      } catch (e) {}
    }
    let res;
    try { res = await TP.share.unpack(text); } catch (e) { U.toast("⚠ " + s.impBad); return false; }
    if (res.kind === "rx") { U.toast("⚠ " + s.impIsRx); return false; }
    if (res.kind !== "report") { U.toast("⚠ " + s.impBad); return false; }
    return importReport(res.data);
  }
  async function importReport(raw) {
    const s = L(), rep = S().cleanReport(raw);
    if (!rep) { U.toast("⚠ " + s.impBad); return false; }
    const exist = rep.pid ? S().patient(rep.pid) : null, name = tx(rep.n) || s.unnamed;
    const ok = await U.confirm(`<h3>📥 ${s.impT}</h3><p>${fmt(exist ? s.impMerge : s.impNew, { name: esc(name) })}</p>
      <ul class="pt-imp-list"><li>${fmt(s.impDays, { n: rep.d.length })}</li><li>${fmt(s.impCi, { n: (rep.ci || []).length })}</li><li>${fmt(s.impGen, { t: U.dateTime(rep.g || Date.now()) })}</li></ul>`, s.impYes, s.impNo);
    if (!ok) return false;
    const r = S().mergeReport(rep);
    U.toast("✓ " + fmt(s.impOk, { name }));
    location.hash = "#/therapist?p=" + encodeURIComponent(r.patient.id);
    return true;
  }
  function exportBackup() {
    const data = { app: "TelePulse", kind: "backup", v: 1, ts: Date.now(), th: S().th(), patients: S().patients() };
    U.download("telepulse-backup-" + U.dayKey(Date.now()) + ".json", JSON.stringify(data), "application/json");
  }
  function restoreData(j) {
    const s = L();
    if (!j || j.kind !== "backup" || !Array.isArray(j.patients)) { U.toast("⚠ " + s.backupBad); return; }
    const ok = j.patients.map(S().cleanPatient).filter(Boolean);
    ok.forEach(p => S().upsertPatient(p));
    if (j.th && typeof j.th === "object" && !S().th().n) { const n = U.tx(j.th.n), o = U.tx(j.th.o); if (n) S().saveTh({ n: String(n).slice(0, 60), o: String(o || "").slice(0, 80) }); }
    U.toast("✓ " + fmt(s.backupOk, { n: ok.length }));
    if (location.hash.indexOf("#/therapist") === 0) refresh(); else location.hash = "#/therapist";
  }

  TP.therapist = { pageHTML, init, importReport, importCode, sendRx, L };
})();
