/* ============================================================
   TelePulse · 远脉 — 远程视频随访室（核心页）
   治疗师：开设随访室 → 等候室确认 → 看患者画面 + 实时骨架 / 角度 / 计数 → 远程下发动作与口令 → 记录
   患者：输入会诊码加入 → 本机 AI 识别动作 → 按治疗师指令训练，语音播报口令
   一台电脑也能体验：「模拟患者」在同一页面内通过真实 WebRTC 回环连接
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const U = TP.U, $ = U.$, esc = U.esc, fmt = U.fmt, tx = U.tx;
  const T = () => TP.I18N[TP.LANG.current] || TP.I18N.zh;
  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);

  const L = U.dict({
    zh: {
      kicker: "REMOTE SESSION", title: "远程视频随访", sub: "治疗师与患者相隔千里，也能像面对面一样一对一指导：视频通话 + AI 实时动作分析 + 远程口令。点对点加密直连，画面不经过服务器。",
      hostTitle: "我是治疗师 · 开设随访室", hostDesc: "选择患者后开设房间，把 6 位会诊码或邀请链接发给患者即可。",
      patient: "随访患者", adhoc: "临时随访（未建档）", code: "会诊码", newCode: "换一个", mode: "连接方式",
      modes: { cloud: "云端（跨设备 / 跨网络）", local: "本机双标签页（演示）" },
      openRoom: "开设随访室", simTry: "一键体验：模拟患者", simDesc: "无需第二台设备，在本页模拟一位患者通过真实 WebRTC 连接进来。",
      joinTitle: "我是患者 · 加入随访", joinDesc: "输入治疗师给你的会诊码，或直接打开邀请链接。", myName: "我的称呼", namePh: "例如：王阿姨",
      source: "画面来源", src: { camera: "摄像头", demo: "演示人体" }, privacy: "隐私模式：只发送骨架，不发送视频画面",
      join: "加入随访", checkFirst: "第一次使用？先做设备检测 →",
      steps: [["开设房间", "治疗师开设随访室，得到 6 位会诊码"], ["患者加入", "患者输入会诊码，治疗师在等候室确认"], ["加密直连", "WebRTC 点对点连接，核对安全码"], ["边看边练", "AI 识别动作，治疗师远程调整与口令"]],
      st: { opening: "正在连接信令服务器…", waiting: "等待患者加入", calling: "正在呼叫治疗师…", connecting: "正在建立加密连接…", connected: "已连接", reconnecting: "网络波动，正在重连…", ended: "随访已结束", closed: "已关闭" },
      waitTip: "请患者打开 <b>{url}</b> 输入会诊码，或扫描右侧二维码", copyInvite: "复制邀请链接", inviteCopied: "邀请链接已复制",
      inviteText: "【远脉远程随访】会诊码 {code}，点击加入：{link}",
      endRoom: "关闭随访室", leave: "离开随访", hang: "结束本次随访",
      reqTitle: "{name} 请求加入随访", reqDesc: "确认身份后再接受。接受后将建立点对点加密连接。", accept: "接受", reject: "拒绝", unknown: "未署名患者",
      sas: "安全码", sasTip: "与对方屏幕上的 4 个图案核对一致，说明是端到端加密直连、没有被中间人替换。",
      route: { lan: "局域网直连", p2p: "P2P 直连", relay: "TURN 中继" }, q: { good: "流畅", fair: "一般", poor: "较差" },
      live: "实时动作", angle: "当前角度", reps: "完成次数", best: "最佳角度", reach: "达标率", form: "动作质量", hr: "心率", partial: "未计入",
      ctlTitle: "远程指导", exercise: "动作", target: "目标角度", sets: "组数", repsN: "每组次数", send: "下发到患者端",
      start: "开始", pause: "暂停", resume: "继续", stop: "结束本组",
      cuesTitle: "快捷口令（患者端语音播报）", cuePh: "输入口令，回车发送", cues: ["做得很好，继续保持！", "动作再慢一点", "幅度再大一点", "注意不要耸肩", "身体保持直立", "先休息一下", "有不舒服马上告诉我"],
      chatTitle: "文字消息", chatPh: "输入消息…", notesTitle: "随访记录", notesPh: "本次随访观察、建议与处方调整…", save: "保存记录",
      repLog: "计数记录", noReps: "开始训练后，这里会实时显示每一次动作。", ok: "达标", low: "未达标", fast: "偏快",
      tools: { mic: "麦克风", cam: "摄像头", overlay: "骨架叠加", skeleton: "仅骨架", speaker: "语音" },
      noVideo: "患者开启了隐私模式：仅接收骨架数据", noRemote: "对方未开启摄像头",
      cueFrom: "治疗师：", phase: { preview: "预览", countdown: "倒计时", active: "训练中", rest: "组间休息", paused: "已暂停", done: "已完成" },
      setOf: "第 {n}/{m} 组",
      err: { "id-taken": "这个会诊码正被使用，请换一个。", network: "连不上信令服务器，请检查网络，或改用「本机双标签页」模式。", timeout: "连接信令服务器超时，请稍后重试。", server: "信令服务器暂时不可用，请稍后重试。", notfound: "没有找到这个随访室：请核对会诊码，并确认治疗师已开设房间。", rejected: "治疗师暂时无法接受，请稍后再试。", busy: "治疗师正在为其他患者随访，请稍后再试。", noanswer: "治疗师暂未响应，请稍后再试。", lost: "连接已中断。", unsupported: "当前浏览器不支持此功能，请使用新版 Chrome / Edge / Safari。", camera: "无法使用摄像头：", codeBad: "请输入 6 位数字会诊码" },
      endedSum: "随访结束 · 时长 {t}", savedTo: "已保存到 {name} 的档案", savedLocal: "已保存到本机随访记录",
      sumRows: { dur: "随访时长", ex: "训练动作", reps: "完成次数", best: "最佳角度", form: "动作质量" },
      sim: "模拟患者端画面", simNote: "这是同一页面里的模拟患者：它运行真实的 AI 分析引擎，通过 WebRTC 把视频和骨架数据发给治疗师端。",
      peerLeft: "对方已离开随访", accepted: "已接受，正在连接…", resumed: "网络已恢复",
      openLocalTab: "在新标签页打开患者端", localHint: "本机模式：在同一浏览器的另一个标签页打开患者端即可连接（离线可用）。",
      patientWait: "已加入，等待治疗师下发训练动作…", micOff: "麦克风已关闭", camOn: "摄像头已开启"
    },
    en: {
      kicker: "REMOTE SESSION", title: "Remote Video Follow-up", sub: "Therapist and patient can be miles apart and still work one-to-one: video call + live AI movement analysis + remote cues. Encrypted peer-to-peer — video never passes through a server.",
      hostTitle: "Therapist · open a session room", hostDesc: "Choose a patient, open the room, then send the 6-digit code or invite link.",
      patient: "Patient", adhoc: "Ad-hoc session (no record)", code: "Session code", newCode: "New code", mode: "Connection",
      modes: { cloud: "Cloud (any device / network)", local: "Two tabs on this computer (demo)" },
      openRoom: "Open room", simTry: "Try it: simulated patient", simDesc: "No second device needed — a simulated patient on this page connects over a real WebRTC link.",
      joinTitle: "Patient · join a session", joinDesc: "Enter the code from your therapist, or just open the invite link.", myName: "Your name", namePh: "e.g. Mrs. Wang",
      source: "Video source", src: { camera: "Camera", demo: "Demo figure" }, privacy: "Privacy mode: send skeleton only, no video",
      join: "Join session", checkFirst: "First time? Run the device check →",
      steps: [["Open a room", "The therapist opens a room and gets a 6-digit code"], ["Patient joins", "The patient enters the code; the therapist admits them"], ["Encrypted link", "Direct WebRTC connection; compare safety codes"], ["Train together", "AI tracks movement; the therapist adjusts and cues remotely"]],
      st: { opening: "Connecting to signalling server…", waiting: "Waiting for the patient", calling: "Calling your therapist…", connecting: "Setting up encrypted link…", connected: "Connected", reconnecting: "Network hiccup, reconnecting…", ended: "Session ended", closed: "Closed" },
      waitTip: "Ask the patient to open <b>{url}</b> and enter the code, or scan the QR code", copyInvite: "Copy invite link", inviteCopied: "Invite link copied",
      inviteText: "[TelePulse follow-up] Code {code}. Join here: {link}",
      endRoom: "Close room", leave: "Leave session", hang: "End this session",
      reqTitle: "{name} wants to join", reqDesc: "Confirm who it is before accepting. Accepting opens an encrypted peer-to-peer link.", accept: "Accept", reject: "Decline", unknown: "Unnamed patient",
      sas: "Safety code", sasTip: "If these 4 symbols match the other screen, the link is end-to-end encrypted with no one in the middle.",
      route: { lan: "LAN direct", p2p: "P2P direct", relay: "TURN relay" }, q: { good: "Smooth", fair: "Fair", poor: "Poor" },
      live: "Live movement", angle: "Angle", reps: "Reps", best: "Best", reach: "On target", form: "Form", hr: "Heart rate", partial: "Not counted",
      ctlTitle: "Remote coaching", exercise: "Exercise", target: "Target angle", sets: "Sets", repsN: "Reps per set", send: "Send to patient",
      start: "Start", pause: "Pause", resume: "Resume", stop: "End set",
      cuesTitle: "Quick cues (spoken on the patient's device)", cuePh: "Type a cue, press Enter", cues: ["Great job, keep going!", "A little slower", "Go a bit further", "Don't shrug your shoulders", "Keep your body upright", "Take a short rest", "Tell me right away if anything hurts"],
      chatTitle: "Messages", chatPh: "Type a message…", notesTitle: "Session notes", notesPh: "Observations, advice and programme changes…", save: "Save notes",
      repLog: "Rep log", noReps: "Each repetition will appear here in real time.", ok: "On target", low: "Short", fast: "Too fast",
      tools: { mic: "Mic", cam: "Camera", overlay: "Skeleton overlay", skeleton: "Skeleton only", speaker: "Voice" },
      noVideo: "Patient is in privacy mode — skeleton data only", noRemote: "Camera is off on the other side",
      cueFrom: "Therapist: ", phase: { preview: "Preview", countdown: "Countdown", active: "Training", rest: "Rest", paused: "Paused", done: "Done" },
      setOf: "Set {n}/{m}",
      err: { "id-taken": "That code is in use — pick another.", network: "Can't reach the signalling server. Check your network or use the two-tab mode.", timeout: "Signalling server timed out — try again shortly.", server: "Signalling server unavailable — try again shortly.", notfound: "Room not found: check the code and make sure your therapist has opened the room.", rejected: "Your therapist can't take the call right now.", busy: "Your therapist is with another patient — try again shortly.", noanswer: "No answer yet — try again shortly.", lost: "Connection lost.", unsupported: "This browser doesn't support it — use a recent Chrome, Edge or Safari.", camera: "Camera unavailable: ", codeBad: "Enter the 6-digit session code" },
      endedSum: "Session ended · {t}", savedTo: "Saved to {name}'s record", savedLocal: "Saved to this device's session history",
      sumRows: { dur: "Duration", ex: "Exercise", reps: "Reps", best: "Best angle", form: "Form" },
      sim: "Simulated patient view", simNote: "This simulated patient runs the real AI analysis engine on this page and sends video and skeleton data to the therapist side over WebRTC.",
      peerLeft: "The other side left the session", accepted: "Accepted, connecting…", resumed: "Network recovered",
      openLocalTab: "Open patient side in a new tab", localHint: "Local mode: open the patient side in another tab of this browser to connect (works offline).",
      patientWait: "Joined — waiting for your therapist to send an exercise…", micOff: "Mic off", camOn: "Camera on"
    },
    ko: {
      kicker: "REMOTE SESSION", title: "원격 영상 추적 관리", sub: "멀리 떨어져 있어도 마주 앉은 것처럼 1:1 지도: 영상 통화 + AI 실시간 동작 분석 + 원격 구령. P2P 암호화 직접 연결로 영상이 서버를 거치지 않습니다.",
      hostTitle: "치료사 · 상담실 열기", hostDesc: "환자를 선택해 방을 열고 6자리 코드나 초대 링크를 보내세요.",
      patient: "환자", adhoc: "임시 상담 (기록 없음)", code: "상담 코드", newCode: "새 코드", mode: "연결 방식",
      modes: { cloud: "클라우드 (기기·네트워크 무관)", local: "이 컴퓨터의 두 탭 (데모)" },
      openRoom: "상담실 열기", simTry: "체험: 가상 환자", simDesc: "두 번째 기기 없이, 이 페이지의 가상 환자가 실제 WebRTC로 연결됩니다.",
      joinTitle: "환자 · 상담 참여", joinDesc: "치료사에게 받은 코드를 입력하거나 초대 링크를 여세요.", myName: "이름", namePh: "예: 왕 여사",
      source: "영상 소스", src: { camera: "카메라", demo: "데모 인체" }, privacy: "개인정보 보호 모드: 영상 없이 골격만 전송",
      join: "참여하기", checkFirst: "처음이신가요? 기기 점검 먼저 →",
      steps: [["방 열기", "치료사가 상담실을 열고 6자리 코드를 받습니다"], ["환자 참여", "환자가 코드를 입력하면 치료사가 대기실에서 수락"], ["암호화 연결", "WebRTC P2P 연결, 안전 코드 확인"], ["함께 운동", "AI가 동작을 분석하고 치료사가 원격으로 조정"]],
      st: { opening: "시그널링 서버 연결 중…", waiting: "환자 대기 중", calling: "치료사를 호출하는 중…", connecting: "암호화 연결 설정 중…", connected: "연결됨", reconnecting: "네트워크 불안정, 재연결 중…", ended: "상담 종료", closed: "닫힘" },
      waitTip: "환자에게 <b>{url}</b>에서 코드를 입력하거나 QR 코드를 스캔하도록 안내하세요", copyInvite: "초대 링크 복사", inviteCopied: "초대 링크를 복사했습니다",
      inviteText: "[원맥 원격 상담] 코드 {code}, 참여 링크: {link}",
      endRoom: "상담실 닫기", leave: "나가기", hang: "이번 상담 종료",
      reqTitle: "{name} 님이 참여를 요청합니다", reqDesc: "신원을 확인한 뒤 수락하세요. 수락하면 P2P 암호화 연결이 시작됩니다.", accept: "수락", reject: "거절", unknown: "이름 없는 환자",
      sas: "안전 코드", sasTip: "상대 화면의 4개 그림과 같으면 중간자 없이 종단 간 암호화된 연결입니다.",
      route: { lan: "LAN 직접", p2p: "P2P 직접", relay: "TURN 중계" }, q: { good: "원활", fair: "보통", poor: "나쁨" },
      live: "실시간 동작", angle: "현재 각도", reps: "횟수", best: "최고 각도", reach: "목표 도달", form: "동작 품질", hr: "심박수", partial: "미집계",
      ctlTitle: "원격 지도", exercise: "동작", target: "목표 각도", sets: "세트", repsN: "세트당 횟수", send: "환자에게 보내기",
      start: "시작", pause: "일시정지", resume: "계속", stop: "세트 종료",
      cuesTitle: "빠른 구령 (환자 기기에서 음성 안내)", cuePh: "구령 입력 후 Enter", cues: ["아주 잘하고 있어요, 계속하세요!", "조금 더 천천히", "조금 더 크게", "어깨를 으쓱하지 마세요", "몸을 곧게 세우세요", "잠깐 쉬세요", "불편하면 바로 말씀하세요"],
      chatTitle: "메시지", chatPh: "메시지 입력…", notesTitle: "상담 기록", notesPh: "관찰 내용, 조언, 처방 조정…", save: "기록 저장",
      repLog: "횟수 기록", noReps: "운동을 시작하면 매 동작이 실시간으로 표시됩니다.", ok: "도달", low: "미달", fast: "빠름",
      tools: { mic: "마이크", cam: "카메라", overlay: "골격 표시", skeleton: "골격만", speaker: "음성" },
      noVideo: "환자가 개인정보 보호 모드 사용 중 — 골격 데이터만 수신", noRemote: "상대방 카메라가 꺼져 있습니다",
      cueFrom: "치료사: ", phase: { preview: "미리보기", countdown: "카운트다운", active: "운동 중", rest: "세트 휴식", paused: "일시정지", done: "완료" },
      setOf: "{n}/{m} 세트",
      err: { "id-taken": "이미 사용 중인 코드입니다. 다른 코드를 선택하세요.", network: "시그널링 서버에 연결할 수 없습니다. 네트워크를 확인하거나 두 탭 모드를 사용하세요.", timeout: "시그널링 서버 응답 시간 초과, 잠시 후 다시 시도하세요.", server: "시그널링 서버를 사용할 수 없습니다. 잠시 후 다시 시도하세요.", notfound: "상담실을 찾을 수 없습니다. 코드를 확인하고 치료사가 방을 열었는지 확인하세요.", rejected: "치료사가 지금은 받을 수 없습니다.", busy: "치료사가 다른 환자와 상담 중입니다.", noanswer: "아직 응답이 없습니다. 잠시 후 다시 시도하세요.", lost: "연결이 끊겼습니다.", unsupported: "이 브라우저는 지원되지 않습니다. 최신 Chrome / Edge / Safari를 사용하세요.", camera: "카메라를 사용할 수 없음: ", codeBad: "6자리 숫자 코드를 입력하세요" },
      endedSum: "상담 종료 · {t}", savedTo: "{name} 님의 기록에 저장했습니다", savedLocal: "이 기기의 상담 기록에 저장했습니다",
      sumRows: { dur: "상담 시간", ex: "운동", reps: "횟수", best: "최고 각도", form: "동작 품질" },
      sim: "가상 환자 화면", simNote: "같은 페이지의 가상 환자가 실제 AI 분석 엔진을 실행하고 WebRTC로 영상과 골격 데이터를 치료사 쪽에 보냅니다.",
      peerLeft: "상대방이 상담을 나갔습니다", accepted: "수락됨, 연결 중…", resumed: "네트워크 복구됨",
      openLocalTab: "새 탭에서 환자 화면 열기", localHint: "로컬 모드: 같은 브라우저의 다른 탭에서 환자 화면을 열면 연결됩니다 (오프라인 가능).",
      patientWait: "참여 완료 — 치료사가 동작을 보내길 기다리는 중…", micOff: "마이크 꺼짐", camOn: "카메라 켜짐"
    }
  });

  let R = null;   /* 当前房间状态 */
  const q = () => Object.fromEntries(new URLSearchParams(location.hash.split("?")[1] || ""));

  /* ============ 页面 ============ */
  function pageHTML() {
    const s = L(), qq = q(), pts = TP.store.patients();
    const pre = qq.host ? TP.store.patient(qq.host) : null;
    const code = pre ? pre.code : U.code6();
    const opts = `<option value="">${s.adhoc}</option>` + pts.map(p => `<option value="${esc(p.id)}"${pre && pre.id === p.id ? " selected" : ""}>${esc(tx(p.name))} · ${esc(tx(p.cond)).slice(0, 18)}</option>`).join("");
    const me = TP.store.me(), rx = TP.store.rx();
    const joinCode = qq.join || (rx && rx.code) || "";
    const myName = me ? tx(me.name) : "";
    return `
    <div class="page" data-page="live">
      <section class="section wrap lv-sec" id="lvRoot">
        <div class="section-head compact" id="lvHead">
          <span class="kicker">${s.kicker}</span>
          <h2 class="section-title"><span class="grad">${s.title}</span></h2>
          <p class="section-sub">${s.sub}</p>
        </div>
        <div class="lv-lobby" id="lvLobby">
          <div class="card lv-card reveal">
            <div class="lv-role th">🩺</div>
            <h3>${s.hostTitle}</h3><p class="lv-desc">${s.hostDesc}</p>
            <div class="field"><label>${s.patient}</label><select id="lvPatient" class="tool-select">${opts}</select></div>
            <div class="field"><label>${s.code}</label>
              <div class="lv-code-row"><input id="lvCode" class="rp-num mono" maxlength="6" inputmode="numeric" value="${code}"><button class="btn btn-ghost btn-sm" id="lvNewCode">↻ ${s.newCode}</button></div></div>
            <div class="field"><label>${s.mode}</label>
              <div class="seg sm" id="lvMode"><button data-mode="cloud" class="on">${s.modes.cloud}</button><button data-mode="local">${s.modes.local}</button></div></div>
            <div class="lv-btns">
              <button class="btn btn-primary" id="lvOpen">▶ ${s.openRoom}</button>
              <button class="btn btn-ghost" id="lvSim">✦ ${s.simTry}</button>
            </div>
            <p class="lv-note">${s.simDesc}</p>
          </div>
          <div class="card lv-card reveal reveal-d1">
            <div class="lv-role pt">🧑‍🦽</div>
            <h3>${s.joinTitle}</h3><p class="lv-desc">${s.joinDesc}</p>
            <div class="tr-grid2">
              <div class="field"><label>${s.code}</label><input id="lvJoinCode" class="rp-num mono" maxlength="6" inputmode="numeric" placeholder="000000" value="${esc(joinCode)}"></div>
              <div class="field"><label>${s.myName}</label><input id="lvName" class="rp-num" placeholder="${s.namePh}" value="${esc(myName)}"></div>
            </div>
            <div class="field"><label>${s.source}</label>
              <div class="seg sm" id="lvSrc"><button data-src="camera">● ${s.src.camera}</button><button data-src="demo" class="on">▶ ${s.src.demo}</button></div></div>
            <label class="tr-toggle"><input type="checkbox" id="lvPriv"> ${s.privacy}</label>
            <div class="field"><label>${s.mode}</label>
              <div class="seg sm" id="lvJoinMode"><button data-mode="cloud" class="on">${s.modes.cloud}</button><button data-mode="local">${s.modes.local}</button></div></div>
            <div class="lv-btns"><button class="btn btn-primary" id="lvJoin">▶ ${s.join}</button><a class="btn btn-ghost btn-sm" href="#/check">${s.checkFirst}</a></div>
          </div>
        </div>
        <div class="lv-steps" id="lvSteps">${s.steps.map((st, i) => `<div class="lv-step reveal reveal-d${i % 3}"><b>${i + 1}</b><div><h4>${st[0]}</h4><p>${st[1]}</p></div></div>`).join("")}</div>
        <div id="lvRoom"></div>
      </section>
    </div>`;
  }

  function init() {
    if (!$("lvLobby")) return;
    cleanup();
    const s = L(), qq = q();
    const segBind = id => document.querySelectorAll("#" + id + " button").forEach(b => b.addEventListener("click", () => {
      document.querySelectorAll("#" + id + " button").forEach(x => x.classList.toggle("on", x === b));
    }));
    ["lvMode", "lvSrc", "lvJoinMode"].forEach(segBind);
    $("lvNewCode").onclick = () => { $("lvCode").value = U.code6(); };
    $("lvPatient").onchange = () => { const p = TP.store.patient($("lvPatient").value); if (p && p.code) $("lvCode").value = p.code; };
    const segVal = id => { const b = document.querySelector("#" + id + " button.on"); return b ? (b.dataset.mode || b.dataset.src) : null; };
    $("lvOpen").onclick = () => openHost({ code: $("lvCode").value.trim(), mode: segVal("lvMode"), pid: $("lvPatient").value });
    $("lvSim").onclick = () => openHost({ code: U.code6(), mode: "memory", pid: $("lvPatient").value, sim: true });
    $("lvJoin").onclick = () => openGuest({ code: $("lvJoinCode").value.trim(), name: $("lvName").value.trim(), src: segVal("lvSrc"), priv: $("lvPriv").checked, mode: segVal("lvJoinMode") });
    ["lvCode", "lvJoinCode"].forEach(id => $(id).addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 6); }));
    /* 链接直达 */
    if (qq.join && /^\d{6}$/.test(qq.join) && qq.auto === "1") {
      openGuest({ code: qq.join, name: $("lvName").value.trim(), src: qq.src === "camera" ? "camera" : "demo", priv: qq.priv === "1", mode: qq.mode === "local" ? "local" : "cloud" });
    } else if (qq.demo === "1") {
      openHost({ code: U.code6(), mode: "memory", pid: "", sim: true });
    }
    void s;
  }

  /* ============ 通用：房间外框 ============ */
  function roomShell(kind) {
    const s = L();
    $("lvLobby").style.display = "none"; $("lvSteps").style.display = "none"; $("lvHead").style.display = "none";
    const isHost = kind === "host";
    $("lvRoom").innerHTML = `
      <div class="lv-room ${kind}">
        <div class="card lv-bar">
          <div class="lv-bar-l">
            <span class="lv-pill" id="lvPill"><i></i><span id="lvState">—</span></span>
            ${isHost ? `<span class="lv-codebox">${s.code} <b class="mono" id="lvCodeShow"></b><button class="btn btn-ghost btn-sm" id="lvInvite">⧉ ${s.copyInvite}</button></span>` : ""}
            <span class="lv-peer" id="lvPeer"></span>
          </div>
          <div class="lv-bar-r">
            <span class="lv-timer mono" id="lvTimer">0:00</span>
            <span class="lv-q" id="lvQ"></span>
            <span class="lv-sas" id="lvSas" title="${esc(s.sasTip)}"></span>
            ${isHost ? `<button class="btn btn-ghost btn-sm" id="lvHang" disabled>■ ${s.hang}</button>` : ""}
            <button class="btn btn-danger btn-sm" id="lvClose">✕ ${isHost ? s.endRoom : s.leave}</button>
          </div>
        </div>
        <div class="lv-grid">
          <div class="lv-main">
            <div class="lv-stage" id="lvStage">
              <video id="lvVideo" playsinline autoplay></video>
              <canvas id="lvFeed" class="lv-feed"></canvas>
              <canvas id="lvOverlay"></canvas>
              <div class="lv-hud" id="lvHud"></div>
              <div class="lv-fb" id="lvFb"></div>
              <div class="lv-cue" id="lvCue"></div>
              <div class="lv-ov" id="lvOv"></div>
              <div class="lv-pip" id="lvPipBox"><video id="lvPip" playsinline autoplay muted></video><span id="lvPipLabel"></span></div>
            </div>
            <div class="lv-tools" id="lvTools"></div>
            ${isHost ? `<div class="card lv-chart"><div class="lv-chart-h"><b>${s.angle}</b><span id="lvChartLeg"></span></div><canvas id="lvTrace"></canvas></div>` : ""}
          </div>
          <aside class="lv-side" id="lvSide"></aside>
        </div>
      </div>`;
    $("lvClose").onclick = () => closeRoom(true);
    window.scrollTo({ top: 0 });
  }
  function setPill(state, extra) {
    const s = L(), el = $("lvPill"); if (!el) return;
    el.className = "lv-pill " + state;
    $("lvState").textContent = (s.st[state] || state) + (extra ? " · " + extra : "");
  }
  function overlay(html) { const o = $("lvOv"); if (!o) return; o.innerHTML = html || ""; o.classList.toggle("show", !!html); }
  function sizeCanvas(c) {
    if (!c) return;
    const st = $("lvStage"); if (!st) return;
    const d = DPR();
    c.width = Math.floor(st.clientWidth * d); c.height = Math.floor(st.clientHeight * d);
  }
  function setAspect(a) {
    const st = $("lvStage"); if (!st || !a) return;
    if (Math.abs((R.aspect || 0) - a) < 0.01) return;
    R.aspect = a; st.style.aspectRatio = String(a); st.style.setProperty("--ar", String(a));
    sizeCanvas($("lvOverlay"));
  }
  function startTimer() {
    clearInterval(R.clockT);
    R.clockT = setInterval(() => {
      const el = $("lvTimer"); if (!el || !R) return;
      el.textContent = R.connectedAt ? U.clock((Date.now() - R.connectedAt) / 1000) : "0:00";
    }, 500);
  }
  function showStats(st) {
    const s = L(), el = $("lvQ"); if (!el || !R || !R.link) return;
    const qv = R.link.quality();
    el.className = "lv-q " + (qv || "");
    el.innerHTML = st.rtt != null ? `<i></i>${s.route[st.route] || ""} · ${st.rtt} ms${st.kin != null ? " · ↓" + st.kin + " ↑" + st.kout + " kbps" : ""}${st.loss ? " · " + st.loss + "%" : ""}` : "";
    el.title = qv ? s.q[qv] : "";
  }
  function showSas(sas) { const el = $("lvSas"); if (el) el.innerHTML = sas ? `${L().sas} <b>${sas}</b>` : ""; }
  function chatHTML() {
    const s = L();
    return `<div class="card lv-panel"><h3 class="tr-h">💬 ${s.chatTitle}</h3><div class="lv-chat" id="lvChat"></div>
      <div class="lv-chat-in"><input id="lvChatIn" class="rp-num" placeholder="${s.chatPh}"><button class="btn btn-primary btn-sm" id="lvChatSend">➤</button></div></div>`;
  }
  function addChat(who, text, mine) {
    const box = $("lvChat"); if (!box) return;
    const d = document.createElement("div");
    d.className = "lv-msg" + (mine ? " me" : "");
    d.innerHTML = `<span>${esc(who)} · ${U.time(Date.now())}</span><p>${esc(text)}</p>`;
    box.appendChild(d); box.scrollTop = box.scrollHeight;
    R.chat.push({ ts: Date.now(), who, text, mine: !!mine });
  }
  function bindChat(myName) {
    const send = () => {
      const v = $("lvChatIn").value.trim(); if (!v) return;
      if (R.link && R.link.send({ t: "chat", text: v.slice(0, 500) })) { addChat(myName, v, true); $("lvChatIn").value = ""; }
    };
    $("lvChatSend").onclick = send;
    $("lvChatIn").onkeydown = e => { if (e.key === "Enter") send(); };
  }
  const exName = id => { const e = TP.REHAB.byId(id); return e ? tx(e.name) : id; };
  const cmpOf = id => { const e = TP.REHAB.byId(id); return e && e.dir === "decrease" ? "≤" : "≥"; };

  /* ============ 治疗师端 ============ */
  async function openHost(o) {
    const s = L();
    if (!/^\d{6}$/.test(o.code || "")) { U.toast("⚠ " + s.err.codeBad); return; }
    if (!window.RTCPeerConnection) { U.toast("⚠ " + s.err.unsupported); return; }
    const patient = o.pid ? TP.store.patient(o.pid) : null;
    const th = TP.store.th();
    R = { kind: "host", mode: o.mode, code: o.code, patient, sim: !!o.sim, chat: [], reps: [], trace: [], log: {}, state: null, lastPose: null, poseQ: [], showOverlay: true, aspect: 0 };
    roomShell("host");
    $("lvCodeShow").textContent = U.fmtCode(o.code);
    $("lvInvite").onclick = async () => {
      const link = TP.share.joinLink(o.code);
      U.toast((await U.copy(fmt(s.inviteText, { code: o.code, link }))) ? "✓ " + s.inviteCopied : link);
    };
    /* 结束当前这次随访（诊室保持开放，可继续接待下一位患者）；关闭诊室用 lvClose */
    $("lvHang").onclick = () => { if (R && R.link && ["connected", "connecting", "reconnecting"].includes(R.link.state)) R.link.hangup(); };
    hostSide();
    hostTools();
    setPill("opening");
    sizeCanvas($("lvOverlay"));
    R.resize = () => { sizeCanvas($("lvOverlay")); drawTrace(); };
    window.addEventListener("resize", R.resize);
    const link = new TP.Link({ role: "host", mode: o.mode, code: o.code, meta: { role: "therapist", name: tx(th.n) || "", org: tx(th.o) || "" } });
    R.link = link;
    link.on("state", e => onHostState(e));
    link.on("request", req => onRequest(req));
    link.on("cancel", () => U.closeModal());
    link.on("peer", m => { R.peerMeta = m; const el = $("lvPeer"); if (el) el.innerHTML = m && m.name ? `🧑 ${esc(m.name)}` : ""; });
    link.on("track", stream => attachRemote(stream));
    link.on("pose", p => onPose(p));
    link.on("message", m => onHostMsg(m));
    link.on("stats", showStats);
    link.on("sas", showSas);
    link.on("ended", info => onEnded(info));
    try { await link.host(); }
    catch (e) {
      if (!R || R.link !== link) return;
      const code = e.code || "network";
      overlay(`<div class="ov-err"><p>⚠ ${esc(s.err[code] || s.err.network)}</p><button class="btn btn-primary btn-sm" id="lvBack">← ${s.leave}</button></div>`);
      const b = $("lvBack"); if (b) b.onclick = () => closeRoom(false);
      setPill("closed");
      return;
    }
    if (!R || R.link !== link) return;
    waitingView();
    R.loop = requestAnimationFrame(hostLoop);
    startTimer();
    if (o.sim) setTimeout(() => startSim(), 600);
  }
  function waitingView() {
    const s = L();
    if (!R || R.kind !== "host") return;
    const link = TP.share.joinLink(R.code), qr = TP.share.qr(link, { ecl: "M" });
    const url = location.host + location.pathname.replace(/index\.html$/, "");
    overlay(`<div class="lv-wait">
      <div class="lv-wait-l"><div class="lv-radar"><span></span><span></span><span></span><b>🩺</b></div>
        <h3>${s.st.waiting}</h3><div class="lv-bigcode mono">${U.fmtCode(R.code)}</div>
        <p>${fmt(s.waitTip, { url: esc(url) })}</p>
        ${R.mode === "local" ? `<p class="lv-note">${s.localHint}</p><a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="#/live?join=${R.code}&auto=1&mode=local&src=demo">↗ ${s.openLocalTab}</a>` : ""}
      </div>
      ${qr && R.mode === "cloud" ? `<div class="lv-wait-qr">${qr}<span>${esc(link)}</span></div>` : ""}
    </div>`);
  }
  function onRequest(req) {
    const s = L(), m = req.meta || {};
    if (R && R.sim && R.simAgent) { req.accept(); return; }   /* 模拟患者自动接受 */
    const name = (typeof m.name === "string" && m.name.trim().slice(0, 40)) || s.unknown;
    const pt = R.patient;
    const b = U.modal(`<div class="lv-req"><div class="lv-radar sm"><span></span><span></span><b>🧑</b></div>
      <h3>${esc(fmt(s.reqTitle, { name }))}</h3><p class="tp-m-desc">${s.reqDesc}</p>
      ${pt ? `<p class="lv-req-pt">${U.avatar(pt.name)} ${esc(tx(pt.name))} · ${esc(tx(pt.cond))}</p>` : ""}
      <div class="m-btns"><button class="btn btn-ghost" id="lvRej">✕ ${s.reject}</button><button class="btn btn-primary" id="lvAcc">✓ ${s.accept}</button></div></div>`, { close: false, lock: true });
    if (!b) return;
    $("lvAcc").onclick = () => { U.closeModal(); req.accept(); U.toast(s.accepted); };
    $("lvRej").onclick = () => { U.closeModal(); req.reject(); };
    if (TP.Voice) TP.Voice.say(fmt(s.reqTitle, { name }), { urgent: true });
  }
  function onHostState(e) {
    const s = L();
    if (!R) return;
    setPill(e.state);
    if (e.state === "waiting") { waitingView(); $("lvHang").disabled = true; }
    if (e.state === "connecting") { overlay(`<div class="ov-load"><span class="spin"></span>${s.st.connecting}</div>`); $("lvHang").disabled = false; }
    if (e.state === "connected") {
      overlay("");
      if (e.info === "first") { R.connectedAt = Date.now(); R.reps = []; R.trace = []; R.log = {}; renderReps(); addSysChat(s.st.connected); sendExercise(true); }
      if (e.info === "resumed") U.toast("✓ " + s.resumed);
    }
    if (e.state === "reconnecting") overlay(`<div class="ov-load"><span class="spin"></span>${s.st.reconnecting}</div>`);
  }
  function addSysChat(text) { const box = $("lvChat"); if (!box) return; const d = document.createElement("div"); d.className = "lv-sys"; d.textContent = text; box.appendChild(d); box.scrollTop = box.scrollHeight; }

  function hostSide() {
    const s = L(), pt = R.patient;
    const rxItems = pt && pt.rx ? pt.rx.items : [];
    const exOpts = TP.REHAB.EX.map(e => `<option value="${e.id}">${esc(tx(e.name))}</option>`).join("");
    const first = rxItems[0] ? rxItems[0] : { ex: "shoulder_abd", sets: 2, reps: 8 };
    R.ctl = { ex: first.ex, sets: Math.min(first.sets || 2, 3), reps: Math.min(first.reps || 8, 10), tg: first.tg || TP.REHAB.byId(first.ex).target };
    $("lvSide").innerHTML = `
      ${R.sim ? `<div class="card lv-panel lv-simbox"><h3 class="tr-h">📱 ${s.sim}</h3><div class="lv-sim-stage"><canvas id="lvSimFeed"></canvas><canvas id="lvSimView"></canvas><div class="lv-sim-cue" id="lvSimCue"></div></div><p class="lv-note">${s.simNote}</p></div>` : ""}
      <div class="card lv-panel">
        <h3 class="tr-h">📈 ${s.live} <span class="lv-phase" id="lvPhase"></span></h3>
        <div class="tr-stats lv-stats">
          <div class="score-box"><div class="sv" id="lsAngle">—</div><div class="sl">${s.angle}</div></div>
          <div class="score-box"><div class="sv" id="lsReps">—</div><div class="sl">${s.reps}</div></div>
          <div class="score-box"><div class="sv" id="lsBest">—</div><div class="sl">${s.best}</div></div>
          <div class="score-box"><div class="sv" id="lsReach">—</div><div class="sl">${s.reach}</div></div>
          <div class="score-box"><div class="sv" id="lsForm">—</div><div class="sl">${s.form}</div></div>
          <div class="score-box"><div class="sv" id="lsHr">—</div><div class="sl">${s.hr}</div></div>
        </div>
        <div class="tr-meter lv-meter"><div class="tm-track"><div class="tm-fill" id="lsFill"></div><div class="tm-target"><span id="lsTgt">—</span></div></div></div>
      </div>
      <div class="card lv-panel">
        <h3 class="tr-h">🎯 ${s.ctlTitle}</h3>
        ${rxItems.length ? `<div class="lv-rx">${rxItems.map((it, i) => `<button class="opt-pill" data-rxi="${i}">${esc(exName(it.ex))} <small>${it.sets}×${it.reps}</small></button>`).join("")}</div>` : ""}
        <div class="field"><label>${s.exercise}</label><select id="lcEx" class="tool-select">${exOpts}</select></div>
        <div class="field"><label>${s.target} <b class="mono" id="lcTgV"></b></label><input type="range" id="lcTg" class="rp-range"></div>
        <div class="tr-grid2"><div class="field"><label>${s.sets}</label><input type="number" id="lcSets" class="rp-num" min="1" max="10"></div><div class="field"><label>${s.repsN}</label><input type="number" id="lcReps" class="rp-num" min="1" max="60"></div></div>
        <div class="lv-ctl-btns">
          <button class="btn btn-ghost btn-sm" id="lcSend">⇪ ${s.send}</button>
          <button class="btn btn-primary btn-sm" id="lcStart">▶ ${s.start}</button>
          <button class="btn btn-ghost btn-sm" id="lcPause">❚❚ ${s.pause}</button>
          <button class="btn btn-ghost btn-sm" id="lcStop">■ ${s.stop}</button>
        </div>
        <h4 class="lv-sub">${s.cuesTitle}</h4>
        <div class="lv-cues">${s.cues.map((c, i) => `<button class="opt-pill" data-cue="${i}">${esc(c)}</button>`).join("")}</div>
        <input id="lcCue" class="rp-num" placeholder="${s.cuePh}">
      </div>
      <div class="card lv-panel"><h3 class="tr-h">🧾 ${s.repLog}</h3><div class="lv-reps" id="lvReps"><p class="lv-empty">${s.noReps}</p></div></div>
      ${chatHTML()}
      <div class="card lv-panel"><h3 class="tr-h">📝 ${s.notesTitle}</h3><textarea id="lvNotes" class="lv-notes" placeholder="${s.notesPh}"></textarea></div>`;
    const applyCtl = () => {
      const ex = TP.REHAB.byId(R.ctl.ex);
      $("lcEx").value = ex.id;
      const tg = $("lcTg");
      tg.min = ex.targetRange[0]; tg.max = ex.targetRange[1]; tg.step = 5;
      tg.value = U.clamp(R.ctl.tg, ex.targetRange[0], ex.targetRange[1]);
      $("lcTgV").textContent = cmpOf(ex.id) + " " + tg.value + "°";
      $("lcSets").value = R.ctl.sets; $("lcReps").value = R.ctl.reps;
    };
    applyCtl();
    $("lcEx").onchange = () => { const ex = TP.REHAB.byId($("lcEx").value); R.ctl.ex = ex.id; R.ctl.tg = ex.target; applyCtl(); sendExercise(); };
    $("lcTg").oninput = () => { R.ctl.tg = +$("lcTg").value; $("lcTgV").textContent = cmpOf(R.ctl.ex) + " " + R.ctl.tg + "°"; };
    $("lcTg").onchange = () => cmd({ op: "target", tg: R.ctl.tg });
    $("lcSets").onchange = () => { R.ctl.sets = U.clamp(+$("lcSets").value || 2, 1, 10); };
    $("lcReps").onchange = () => { R.ctl.reps = U.clamp(+$("lcReps").value || 8, 1, 60); };
    $("lcSend").onclick = () => sendExercise();
    $("lcStart").onclick = () => { sendExercise(true); cmd({ op: "start" }); };
    $("lcPause").onclick = () => cmd({ op: R.state && R.state.ph === "paused" ? "resume" : "pause" });
    $("lcStop").onclick = () => cmd({ op: "stop" });
    document.querySelectorAll("[data-rxi]").forEach(b => b.onclick = () => {
      const it = rxItems[+b.dataset.rxi];
      R.ctl = { ex: it.ex, sets: it.sets, reps: it.reps, tg: it.tg || TP.REHAB.byId(it.ex).target };
      applyCtl(); sendExercise();
    });
    const cue = text => { if (!text) return; if (R.link && R.link.send({ t: "cue", text: text.slice(0, 140) })) addChat("🔊", text, true); };
    document.querySelectorAll("[data-cue]").forEach(b => b.onclick = () => cue(s.cues[+b.dataset.cue]));
    $("lcCue").onkeydown = e => { if (e.key === "Enter") { cue($("lcCue").value.trim()); $("lcCue").value = ""; } };
    bindChat(tx(TP.store.th().n) || "🩺");
  }
  function sendExercise(silent) {
    if (!R || !R.link || !R.link.open) return;
    R.link.send({ t: "cmd", op: "ex", ex: R.ctl.ex, tg: R.ctl.tg, sets: R.ctl.sets, reps: R.ctl.reps });
    if (!silent) U.toast("✓ " + L().send + " · " + exName(R.ctl.ex));
  }
  function cmd(c) { if (R && R.link) R.link.send(Object.assign({ t: "cmd" }, c)); }
  function hostTools() {
    const s = L();
    $("lvTools").innerHTML = `
      <button class="lv-tool" id="ltMic" data-on="0">🎤 <span>${s.tools.mic}</span></button>
      <button class="lv-tool" id="ltCam" data-on="0">📷 <span>${s.tools.cam}</span></button>
      <button class="lv-tool on" id="ltOverlay">🦴 <span>${s.tools.overlay}</span></button>`;
    $("ltOverlay").onclick = () => { R.showOverlay = !R.showOverlay; $("ltOverlay").classList.toggle("on", R.showOverlay); };
    $("ltMic").onclick = () => toggleLocal("audio");
    $("ltCam").onclick = () => toggleLocal("video");
  }
  /* 本端摄像头 / 麦克风（治疗师与患者共用） */
  async function toggleLocal(kind) {
    const s = L(), btn = $(kind === "audio" ? "ltMic" : "ltCam");
    R.media = R.media || {};
    if (R.media[kind]) {
      R.media[kind].stop(); R.media[kind] = null;
      if (R.link) R.link.setLocal(kind, null);
      if (btn) btn.classList.remove("on");
      if (kind === "video" && R.kind === "host") { const v = $("lvPip"); if (v) v.srcObject = null; $("lvPipBox").classList.remove("show"); }
      return;
    }
    try {
      const st = await navigator.mediaDevices.getUserMedia(kind === "audio" ? { audio: { echoCancellation: true, noiseSuppression: true } } : { video: { width: { ideal: 640 }, height: { ideal: 480 } } });
      const tr = kind === "audio" ? st.getAudioTracks()[0] : st.getVideoTracks()[0];
      R.media[kind] = tr;
      if (R.link) R.link.setLocal(kind, tr);
      if (btn) btn.classList.add("on");
      if (kind === "video" && R.kind === "host") { const v = $("lvPip"); v.srcObject = new MediaStream([tr]); v.play().catch(() => {}); $("lvPipBox").classList.add("show"); $("lvPipLabel").textContent = "🩺"; }
    } catch (e) { U.toast("⚠ " + s.err.camera + (e && e.name || "")); }
  }
  function attachRemote(stream) {
    if (!R) return;
    const v = R.kind === "host" ? $("lvVideo") : $("lvPip");
    if (!v) return;
    if (v.srcObject !== stream) v.srcObject = stream;
    if (R.kind === "guest") v.muted = false;
    v.play().catch(() => {});
    const vt = stream.getVideoTracks()[0];
    R.remoteVideo = !!(vt && !vt.muted && vt.readyState === "live");
    if (R.kind === "guest") { $("lvPipBox").classList.toggle("show", R.remoteVideo); $("lvPipLabel").textContent = "🩺"; }
  }

  /* ---------- 对端数据清洗：对方发来的任何字段都当作不可信输入 ---------- */
  const PH = ["preview", "countdown", "active", "rest", "paused", "done"];
  const nn = (v, lo, hi) => { v = Number(v); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : null; };
  const exId = v => (typeof v === "string" && TP.REHAB.byId(v) ? v : null);
  const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  function cleanMsg(m) {
    if (!m || typeof m !== "object") return null;
    if (m.t === "state") {
      return { t: "state", ex: exId(m.ex) || (R && R.ctl && R.ctl.ex) || TP.REHAB.EX[0].id, tg: nn(m.tg, -90, 360) || 0, sets: nn(m.sets, 1, 10) || 1, reps: nn(m.reps, 1, 60) || 1,
        set: nn(m.set, 1, 10) || 1, n: nn(m.n, 0, 9999) || 0, ph: PH.indexOf(m.ph) >= 0 ? m.ph : "preview", best: nn(m.best, -90, 360), reach: nn(m.reach, 0, 100), form: nn(m.form, 0, 100),
        part: nn(m.part, 0, 9999) || 0, hr: nn(m.hr, 0, 250), src: /^[a-z]{1,12}$/.test(m.src) ? m.src : "", fps: nn(m.fps, 0, 240), ms: nn(m.ms, 0, 10000), cd: nn(m.cd, 0, 10), rest: nn(m.rest, 0, 3600), act: !!m.act };
    }
    if (m.t === "rep") return { t: "rep", n: nn(m.n, 0, 9999) || 0, ok: !!m.ok, peak: nn(m.peak, -90, 360) || 0, dur: nn(m.dur, 0, 600000) || 0, fast: !!m.fast, set: nn(m.set, 1, 10), counted: !!m.counted };
    if (m.t === "partial") return { t: "partial", reason: str(m.reason, 24), counted: !!m.counted };
    if (m.t === "done") {
      const r = m.result && typeof m.result === "object" ? m.result : null;
      if (!r || !exId(r.ex)) return null;
      return { t: "done", result: { ex: r.ex, reps: nn(r.reps, 0, 9999) || 0, best: nn(r.best, -90, 360), formScore: nn(r.formScore, 0, 100) || 0, reachRate: nn(r.reachRate, 0, 100) || 0 } };
    }
    if (m.t === "chat" || m.t === "cue") return { t: m.t, text: str(m.text, 500) };
    if (m.t === "cmd") return { t: "cmd", op: str(m.op, 12), ex: exId(m.ex), tg: nn(m.tg, -90, 360), sets: nn(m.sets, 1, 10), reps: nn(m.reps, 1, 60) };
    return null;
  }

  /* 收到骨架帧：排入队列，按视频延迟对齐后绘制 */
  function onPose(p) {
    if (!R || !p || typeof p !== "object") return;
    p.a = p.a == null ? null : nn(p.a, -90, 360);
    if (!Array.isArray(p.fb)) p.fb = [];
    p.fb = p.fb.filter(x => typeof x === "string" && /^[A-Za-z]{1,24}:[a-z]{1,6}$/.test(x)).slice(0, 4);
    p.rx = performance.now();
    R.poseQ.push(p);
    if (R.poseQ.length > 30) R.poseQ.shift();
    if (p.a != null) { R.trace.push({ t: Date.now(), a: p.a }); if (R.trace.length > 360) R.trace.shift(); }
  }
  function onHostMsg(raw) {
    const s = L(), m = cleanMsg(raw);
    if (!R || !m) return;
    if (m.t === "state") { R.state = m; hostStats(); return; }
    if (m.t === "rep" || m.t === "partial") {
      if (!m.counted) return;
      const ex = R.state ? R.state.ex : R.ctl.ex;
      R.reps.unshift(Object.assign({ ex, ts: Date.now() }, m));
      if (R.reps.length > 60) R.reps.pop();
      const lg = R.log[ex] = R.log[ex] || { ex, reps: 0, partials: 0, best: null, okN: 0, form: null };
      if (m.t === "rep") {
        lg.reps++; if (m.ok) lg.okN++;
        const sg = cmpOf(ex) === "≤" ? -1 : 1;
        if (lg.best == null || sg * m.peak > sg * lg.best) lg.best = m.peak;
      } else lg.partials++;
      renderReps();
      return;
    }
    if (m.t === "done" && m.result) {
      const r = m.result, lg = R.log[r.ex] = R.log[r.ex] || { ex: r.ex, reps: 0, partials: 0, best: null, okN: 0 };
      lg.form = r.formScore; lg.reach = r.reachRate;
      if (r.best != null) lg.best = r.best;
      addSysChat("✓ " + exName(r.ex) + " · " + r.reps + " · " + s.form + " " + r.formScore);
      return;
    }
    if (m.t === "chat") { addChat((R.peerMeta && R.peerMeta.name) || "🧑", m.text, false); return; }
  }
  function renderReps() {
    const s = L(), box = $("lvReps"); if (!box) return;
    if (!R.reps.length) { box.innerHTML = `<p class="lv-empty">${s.noReps}</p>`; return; }
    box.innerHTML = R.reps.slice(0, 24).map(r => r.t === "rep"
      ? `<div class="lv-rep ${r.ok ? "ok" : "low"}"><b>#${r.n}</b><span>${esc(exName(r.ex))}</span><span class="mono">${r.peak}°</span><span>${r.ok ? "✓ " + s.ok : "△ " + s.low}${r.fast ? " · " + s.fast : ""}</span><span class="mono">${(r.dur / 1000).toFixed(1)}s</span></div>`
      : `<div class="lv-rep part"><b>×</b><span>${esc(exName(r.ex))}</span><span></span><span>${s.partial}</span><span></span></div>`).join("");
  }
  function hostStats() {
    const s = L(), st = R.state;
    if (!st) return;
    $("lsReps").textContent = st.n + (st.ph !== "preview" ? " / " + st.reps : "");
    $("lsBest").textContent = st.best != null ? st.best + "°" : "—";
    $("lsReach").textContent = st.reach != null ? st.reach + "%" : "—";
    $("lsForm").textContent = st.form != null ? st.form : "—";
    $("lsHr").textContent = st.hr || "—";
    $("lvPhase").textContent = (s.phase[st.ph] || st.ph) + (st.ph === "active" || st.ph === "rest" ? " · " + fmt(s.setOf, { n: st.set, m: st.sets }) : "");
    $("lvPhase").className = "lv-phase " + st.ph;
    $("lsTgt").textContent = cmpOf(st.ex) + st.tg + "°";
    $("lcPause").innerHTML = st.ph === "paused" ? "▶ " + s.resume : "❚❚ " + s.pause;
    const hud = $("lvHud");
    hud.innerHTML = `<div class="lv-hud-ex">${esc(exName(st.ex))}</div><div class="lv-hud-n"><b>${st.n}</b>${st.ph !== "preview" ? "<span>/ " + st.reps + "</span>" : ""}</div><div class="lv-hud-s">${st.ph === "active" || st.ph === "rest" ? fmt(s.setOf, { n: st.set, m: st.sets }) : s.phase[st.ph] || ""}</div>`;
    if (st.ph === "countdown" && st.cd) overlay(`<div class="ov-big">${st.cd}</div>`);
    else if (st.ph === "rest" && st.rest != null) overlay(`<div class="ov-big sm">${st.rest}</div><p>${s.phase.rest}</p>`);
    else if (st.ph === "paused") overlay(`<div class="ov-big sm">❚❚</div><p>${s.phase.paused}</p>`);
    else if (R.link && R.link.state === "connected") overlay("");
  }
  function hostLoop() {
    if (!R || R.kind !== "host") return;
    R.loop = requestAnimationFrame(hostLoop);
    const now = performance.now();
    /* 有视频时延迟约 90 ms 绘制骨架，与视频帧对齐 */
    const delay = R.remoteVideo ? 90 : 0;
    let p = null;
    for (let i = R.poseQ.length - 1; i >= 0; i--) if (now - R.poseQ[i].rx >= delay) { p = R.poseQ[i]; break; }
    const c = $("lvOverlay"); if (!c) return;
    const v = $("lvVideo");
    const vt = v && v.srcObject && v.srcObject.getVideoTracks()[0];
    R.remoteVideo = !!(vt && !vt.muted && vt.readyState === "live" && v.videoWidth > 0);
    if (R.remoteVideo) setAspect(v.videoWidth / v.videoHeight);
    else if (p && p.as) setAspect(p.as);
    $("lvStage").classList.toggle("novideo", !R.remoteVideo && R.link && R.link.state === "connected");
    if (c.width !== Math.floor($("lvStage").clientWidth * DPR())) sizeCanvas(c);
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    if (p) drawPacket(ctx, c, p);
    if (p) {
      $("lsAngle").textContent = p.a != null ? Math.round(p.a) + "°" : "—";
      const fill = $("lsFill");
      if (fill) { const g = Math.max(0, Math.min(1.2, p.g || 0)); fill.style.width = (g / 1.2 * 100).toFixed(1) + "%"; fill.classList.toggle("hit", (p.g || 0) >= 1); }
      const fb = $("lvFb"), s = L();
      const f = p.fb && p.fb[0];
      if (f) { const [id, sev] = f.split(":"); fb.className = "lv-fb show k-" + sev; fb.textContent = (T().train.rules[id] || [id])[0]; }
      else if (!p.k && R.link && R.link.state === "connected") { fb.className = "lv-fb show k-info"; fb.textContent = T().train.fb.noPerson; }
      else fb.className = "lv-fb";
      void s;
    }
    if (now - (R.traceAt || 0) > 200) { R.traceAt = now; drawTrace(); }
  }
  function drawPacket(ctx, c, p) {
    const lm = TP.PatientAgent.unpackLm(p.k);
    if (!lm) return;
    const d = DPR(), W = c.width, H = c.height;
    const ex = TP.REHAB.byId(R.state ? R.state.ex : R.ctl.ex);
    if (!R.remoteVideo) {
      ctx.strokeStyle = "rgba(90,160,255,.07)"; ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 40 * d) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 40 * d) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    }
    if (!R.showOverlay && R.remoteVideo) return;
    const sev = p.fb && p.fb[0] ? p.fb[0].split(":")[1] : null;
    const col = sev === "err" ? "#ff4757" : sev === "warn" ? "#f7b731" : p.z ? "#34d399" : "#fbbf24";
    TP.Draw.pose(ctx, lm, W, H, {
      dpr: d, limb: p.lb, color: col, tri: p.tri, label: p.a != null ? Math.round(p.a) + "°" : "",
      targetTri: ex && ex.ray && p.tri && R.state ? TP.Engine.toTri(ex.signal, R.state.tg) : null, targetLabel: ex && ex.ray ? T().train.targetShort : "",
      props: R.remoteVideo ? null : p.pr
    });
  }
  function drawTrace() {
    const c = $("lvTrace"); if (!c || !R) return;
    const now = Date.now(), span = 30000;
    const pts = R.trace.filter(x => now - x.t < span);
    const n = 60, vals = new Array(n).fill(null);
    pts.forEach(x => { const i = Math.round(((x.t - (now - span)) / span) * (n - 1)); if (i >= 0 && i < n) vals[i] = x.a; });
    const tg = R.state ? R.state.tg : null;
    TP.Charts.line(c, [{ vals, color: "#60a5fa", fill: true, dots: false, bridge: true }], { h: 130, ref: tg != null ? { v: tg, label: cmpOf(R.state.ex) + tg + "°" } : null, yMin: 0, yMax: 190 });
    const leg = $("lvChartLeg"); if (leg) leg.textContent = "30 s";
  }

  /* ============ 模拟患者（同页 WebRTC 回环） ============ */
  async function startSim() {
    if (!R || !R.sim) return;
    const s = L();
    const feed = $("lvSimFeed"), view = $("lvSimView");
    feed.width = 640; feed.height = 480;
    const sizeView = () => { const d = DPR(); view.width = Math.floor(view.clientWidth * d) || 320; view.height = Math.floor(view.clientHeight * d) || 240; };
    sizeView();
    const simLink = new TP.Link({ role: "guest", mode: "memory", code: R.code, meta: { role: "patient", name: R.patient ? tx(R.patient.name) : ({ zh: "模拟患者", en: "Simulated patient", ko: "가상 환자" }[TP.LANG.current] || "Simulated patient"), pid: R.patient ? R.patient.id : null, sim: true } });
    const agent = new TP.PatientAgent({
      src: "demo", feed, view, ex: R.ctl.ex, voice: false,
      onPose: p => simLink.sendFast(p),
      onState: (st) => simLink.send(st),
      onEvent: (type, data) => {
        if (type === "rep" || type === "partial") simLink.send(Object.assign({ t: type }, data));
        if (type === "done") simLink.send({ t: "done", result: data });
      }
    });
    R.simAgent = agent; R.simLink = simLink;
    simLink.on("message", m => {
      if (m.t === "cmd") agent.command(m);
      if (m.t === "cue") { const el = $("lvSimCue"); if (el) { el.textContent = "🔊 " + m.text; el.classList.add("show"); clearTimeout(R.simCueT); R.simCueT = setTimeout(() => el.classList.remove("show"), 3500); } }
      if (m.t === "chat") setTimeout(() => { if (R && R.simLink) { const reply = { zh: "好的，收到！", en: "OK, got it!", ko: "네, 알겠습니다!" }[TP.LANG.current] || "OK"; R.simLink.send({ t: "chat", text: reply }); } }, 1200);
    });
    await agent.start();
    const vt = agent.videoTrack();
    simLink.local.video = vt;
    try { await simLink.join(); } catch (e) { console.warn(e); }
  }

  /* ============ 患者端 ============ */
  async function openGuest(o) {
    const s = L();
    if (!/^\d{6}$/.test(o.code || "")) { U.toast("⚠ " + s.err.codeBad); return; }
    if (!window.RTCPeerConnection) { U.toast("⚠ " + s.err.unsupported); return; }
    const me = TP.store.me();
    R = { kind: "guest", mode: o.mode || "cloud", code: o.code, chat: [], priv: !!o.priv, src: o.src || "demo", aspect: 0 };
    roomShell("guest");
    const name = o.name || (me ? tx(me.name) : "") || s.unknown;
    guestSide(name);
    guestTools();
    setPill("opening");
    overlay(`<div class="ov-load"><span class="spin"></span>${T().train.ov.loading}</div>`);
    const stage = $("lvStage");
    stage.classList.toggle("mirror", R.src === "camera");
    const video = $("lvVideo"), feed = $("lvFeed"), view = $("lvOverlay");
    video.muted = true;
    $("lvFeed").style.display = R.src === "demo" ? "" : "none";
    video.style.display = R.src === "camera" ? "" : "none";
    R.resize = () => sizeCanvas(view);
    window.addEventListener("resize", R.resize);
    const link = new TP.Link({ role: "guest", mode: R.mode, code: o.code, meta: { role: "patient", name, pid: me ? me.id : null, lang: TP.LANG.current } });
    R.link = link;
    const agent = new TP.PatientAgent({
      src: R.src, video, feed, view, ex: "shoulder_abd", mirror: true,
      onPose: p => link.sendFast(p),
      onState: (st, force) => { link.send(st); guestHud(st, force); },
      onEvent: (type, data) => {
        if (type === "rep" || type === "partial") link.send(Object.assign({ t: type }, data));
        if (type === "done") { link.send({ t: "done", result: data }); R.results = (R.results || []).concat(data); saveTrain(data); }
        if (type === "command") guestTask();
      },
      onLocal: st => guestLocal(st)
    });
    R.agent = agent;
    try {
      await agent.start();
      setAspect(agent.aspect);
      sizeCanvas(view);
      overlay("");
    } catch (e) {
      const code = e && (e.code || e.message);
      const h = T().train.ov;
      const msg = code === "file" ? h.needServer : code === "denied" ? h.denied : code === "nocam" ? h.nocam : code === "busy" ? h.busy : code === "insecure" ? h.insecure : h.failed + " · " + esc(String(code));
      overlay(`<div class="ov-err"><p>${msg}</p><button class="btn btn-primary btn-sm" id="lvUseDemo">▶ ${h.useDemo}</button></div>`);
      $("lvUseDemo").onclick = () => { closeRoom(false); setTimeout(() => openGuest(Object.assign({}, o, { src: "demo" })), 50); };
      return;
    }
    /* 麦克风（可选） */
    try {
      const a = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      R.media = { audio: a.getAudioTracks()[0] };
      link.local.audio = R.media.audio;
      $("ltMic").classList.add("on");
    } catch (e) { R.media = {}; }
    link.local.video = R.priv ? null : agent.videoTrack();
    $("ltCam").classList.toggle("on", !R.priv);
    link.on("state", e => onGuestState(e));
    link.on("peer", m => { R.peerMeta = m; const el = $("lvPeer"); if (el) el.innerHTML = m && m.name ? `🩺 ${esc(m.name)}${m.org ? " · " + esc(m.org) : ""}` : "🩺"; });
    link.on("track", st => attachRemote(st));
    link.on("message", m => onGuestMsg(m));
    link.on("stats", showStats);
    link.on("sas", showSas);
    link.on("error", code => { R.err = code; });
    link.on("ended", info => onEnded(info));
    try { await link.join(); }
    catch (e) {
      if (!R || R.link !== link) return;
      const code = e.code || "network";
      overlay(`<div class="ov-err"><p>⚠ ${esc(s.err[code] || s.err.network)}</p><button class="btn btn-primary btn-sm" id="lvBack">← ${s.leave}</button></div>`);
      $("lvBack").onclick = () => closeRoom(false);
      return;
    }
    if (!R || R.link !== link) return;
    startTimer();
  }
  function onGuestState(e) {
    const s = L();
    if (!R) return;
    setPill(e.state);
    if (e.state === "calling") overlay(`<div class="lv-wait sm"><div class="lv-radar"><span></span><span></span><span></span><b>📞</b></div><h3>${s.st.calling}</h3><div class="lv-bigcode mono">${U.fmtCode(R.code)}</div></div>`);
    if (e.state === "connecting") overlay(`<div class="ov-load"><span class="spin"></span>${s.st.connecting}</div>`);
    if (e.state === "connected") {
      overlay("");
      if (e.info === "first") { R.connectedAt = Date.now(); addSysChat(s.st.connected); guestCue(s.patientWait, true); }
      if (e.info === "resumed") U.toast("✓ " + s.resumed);
    }
    if (e.state === "reconnecting") U.toast("⚠ " + s.st.reconnecting);
    if (e.state === "ended" && R.ended) {
      overlay(`<div class="ov-err"><p>✓ ${s.st.ended}</p><button class="btn btn-primary btn-sm" id="lvBack">← ${s.leave}</button></div>`);
      const b = $("lvBack"); if (b) b.onclick = () => closeRoom(false);
    }
    if (e.state === "closed" && R.err && !R.ended) {
      overlay(`<div class="ov-err"><p>⚠ ${esc(s.err[R.err] || s.err.lost)}</p><button class="btn btn-primary btn-sm" id="lvBack">← ${s.leave}</button></div>`);
      const b = $("lvBack"); if (b) b.onclick = () => closeRoom(false);
    }
  }
  function onGuestMsg(raw) {
    const s = L(), m = cleanMsg(raw);
    if (!R || !m) return;
    if (m.t === "cmd") { R.agent.command(m); if (m.op === "ex") guestTask(); return; }
    if (m.t === "cue") { guestCue(m.text); TP.Voice.say(m.text, { urgent: true }); addChat("🔊", m.text, false); return; }
    if (m.t === "chat") { addChat((R.peerMeta && R.peerMeta.name) || "🩺", m.text, false); return; }
    void s;
  }
  function guestCue(text, quiet) {
    const el = $("lvCue"); if (!el) return;
    el.innerHTML = (quiet ? "" : `<b>${L().cueFrom}</b>`) + esc(text);
    el.classList.add("show");
    clearTimeout(R.cueT);
    R.cueT = setTimeout(() => el.classList.remove("show"), quiet ? 6000 : 4500);
  }
  function guestSide(name) {
    const s = L();
    $("lvSide").innerHTML = `
      <div class="card lv-panel" id="lvTask"></div>
      <div class="card lv-panel">
        <h3 class="tr-h">📈 ${s.live} <span class="lv-phase" id="lvPhase"></span></h3>
        <div class="tr-stats lv-stats">
          <div class="score-box"><div class="sv" id="lsAngle">—</div><div class="sl">${s.angle}</div></div>
          <div class="score-box"><div class="sv" id="lsReps">—</div><div class="sl">${s.reps}</div></div>
          <div class="score-box"><div class="sv" id="lsForm">—</div><div class="sl">${s.form}</div></div>
        </div>
      </div>
      ${chatHTML()}`;
    bindChat(name);
    guestTask();
  }
  function guestTask() {
    const s = L(), a = R && R.agent, box = $("lvTask");
    if (!box) return;
    const ex = a ? a.ex : TP.REHAB.byId("shoulder_abd"), cfg = a ? a.cfg : { sets: 2, reps: 8, target: ex.target };
    const li = arr => (tx(arr) || []).map(x => `<li>${esc(x)}</li>`).join("");
    box.innerHTML = `<h3 class="tr-h">🎯 ${esc(tx(ex.name))}</h3>
      <div class="lv-task-meta"><span class="tag-view">${T().train.views[ex.view]}</span><span class="tag-part">${T().parts[ex.part]}</span><span class="mono">${cfg.sets} × ${cfg.reps} · ${cmpOf(ex.id)} ${cfg.target}°</span></div>
      <ol class="lv-task-steps">${li(ex.steps)}</ol>
      <p class="lv-note">📷 ${esc(tx(ex.camera))}</p>
      <div class="lv-ctl-btns"><button class="btn btn-primary btn-sm" id="lgStart">▶ ${s.start}</button><button class="btn btn-ghost btn-sm" id="lgPause">❚❚ ${s.pause}</button></div>`;
    $("lgStart").onclick = () => { if (R.agent) R.agent.begin(); };
    $("lgPause").onclick = () => { if (R.agent) R.agent.togglePause(); };
  }
  function guestHud(st) {
    const s = L();
    if (!R || !$("lvHud")) return;
    $("lvHud").innerHTML = `<div class="lv-hud-ex">${esc(exName(st.ex))}</div><div class="lv-hud-n"><b>${st.n}</b>${st.ph !== "preview" ? "<span>/ " + st.reps + "</span>" : ""}</div><div class="lv-hud-s">${st.ph === "active" || st.ph === "rest" ? fmt(s.setOf, { n: st.set, m: st.sets }) : s.phase[st.ph] || ""}</div>`;
    $("lsReps").textContent = st.n;
    $("lsForm").textContent = st.form != null ? st.form : "—";
    $("lvPhase").textContent = s.phase[st.ph] || "";
    $("lvPhase").className = "lv-phase " + st.ph;
    if (st.ph === "countdown" && st.cd) overlay(`<div class="ov-big">${st.cd}</div><p>${T().train.ov.getReady}</p>`);
    else if (st.ph === "rest" && st.rest != null) overlay(`<div class="ov-big sm">${st.rest}</div><p>${s.phase.rest}</p>`);
    else if (st.ph === "paused") overlay(`<div class="ov-big sm">❚❚</div><p>${s.phase.paused}</p>`);
    else if (R.link && (R.link.state === "connected")) overlay("");
    const pb = $("lgPause"); if (pb) pb.innerHTML = st.ph === "paused" ? "▶ " + s.resume : "❚❚ " + s.pause;
  }
  function guestLocal(st) {
    const el = $("lsAngle"); if (el) el.textContent = st.angle != null && st.ok ? Math.round(st.angle) + "°" : "—";
    const fb = $("lvFb"); if (!fb) return;
    const h = T().train;
    if (st.reason === "noPerson") { fb.className = "lv-fb show k-info"; fb.textContent = h.fb.noPerson; }
    else if (st.fb && st.fb.length) { fb.className = "lv-fb show k-" + st.fb[0].sev; fb.textContent = (h.rules[st.fb[0].id] || [st.fb[0].id])[0]; }
    else fb.className = "lv-fb";
  }
  function guestTools() {
    const s = L();
    $("lvTools").innerHTML = `
      <button class="lv-tool" id="ltMic">🎤 <span>${s.tools.mic}</span></button>
      <button class="lv-tool" id="ltCam">📷 <span>${s.tools.cam}</span></button>
      <button class="lv-tool ${TP.Voice.on ? "on" : ""}" id="ltVoice">🔊 <span>${s.tools.speaker}</span></button>`;
    $("ltMic").onclick = () => {
      const tr = R.media && R.media.audio;
      if (!tr) return;
      tr.enabled = !tr.enabled;
      $("ltMic").classList.toggle("on", tr.enabled);
      if (!tr.enabled) U.toast(s.micOff);
    };
    $("ltCam").onclick = () => {
      R.priv = !R.priv;
      R.link.setLocal("video", R.priv ? null : R.agent.videoTrack());
      $("ltCam").classList.toggle("on", !R.priv);
      U.toast(R.priv ? "🔒 " + s.tools.skeleton : "📷 " + s.camOn);
    };
    $("ltVoice").onclick = () => { TP.Voice.on = !TP.Voice.on; $("ltVoice").classList.toggle("on", TP.Voice.on); };
  }
  /* 远程随访中完成的训练也记入本机训练记录（真实摄像头时） */
  function saveTrain(r) {
    if (!TP.dataCenter || r.src === "demo" || !r.reps) return;
    const rx = TP.store.rx();
    let item = null;
    if (rx) { const i = rx.items.findIndex(it => it.ex === r.ex); if (i >= 0) item = i; }
    TP.dataCenter.add("train", { ex: r.ex, side: "", sets: r.sets, reps: r.reps, partials: r.partials, target: r.target, best: r.best, reachRate: r.reachRate, formScore: r.formScore, durationSec: r.durationSec, src: "remote", rx: item != null ? rx.id : "", item });
  }

  /* ============ 结束 ============ */
  function onEnded(info) {
    const s = L();
    if (!R) return;
    const dur = info.connectedAt ? Math.round((info.endedAt - info.connectedAt) / 1000) : 0;
    if (R.kind === "host") {
      if (dur > 0) hostSummary(info, dur);
      R.connectedAt = null; R.state = null; R.poseQ = []; R.trace = [];
      if (info.reason === "peer") U.toast(s.peerLeft);
      const v = $("lvVideo"); if (v) v.srcObject = null;
      showSas(null); const q2 = $("lvQ"); if (q2) q2.innerHTML = "";
      if (R.sim && R.simAgent) { R.simAgent.destroy(); R.simAgent = null; R.simLink = null; }
    } else {
      R.ended = dur > 0;
      if (dur > 0) {
        const rec = { ts: info.connectedAt, durSec: dur, role: "patient", peer: info.peer ? info.peer.name || "" : "", ex: (R.results || []).map(r => ({ ex: r.ex, reps: r.reps, best: r.best, form: r.formScore })) };
        TP.store.addSession(rec);
        const rows = (R.results || []).map(r => `<div class="m-row"><span>${esc(exName(r.ex))}</span><b>${r.reps} · ${s.form} ${r.formScore}</b></div>`).join("");
        showSum(`<h3>✓ ${fmt(s.endedSum, { t: U.clock(dur) })}</h3>${rows}<div class="m-note">${s.savedLocal}</div><div class="m-btns"><a class="btn btn-primary" href="#/patient" data-close>→ ${T().nav.patient || "OK"}</a></div>`);
      } else if (info.reason === "peer") U.toast(s.peerLeft);
    }
  }
  function hostSummary(info, dur) {
    const s = L();
    const notes = ($("lvNotes") && $("lvNotes").value.trim()) || "";
    const ex = Object.values(R.log).map(l => ({ ex: l.ex, reps: l.reps, best: l.best, reach: l.reps ? Math.round(100 * l.okN / l.reps) : null, form: l.form != null ? l.form : null }));
    const rec = { ts: info.connectedAt, durSec: dur, ex, notes, peer: info.peer ? info.peer.name || "" : "", sim: !!R.sim };
    let pt = R.patient || (info.peer && info.peer.pid ? TP.store.patient(info.peer.pid) : null);
    let where = s.savedLocal;
    if (pt && !R.sim) {
      pt = TP.store.patient(pt.id) || pt;
      pt.sessions = [rec].concat(pt.sessions || []).slice(0, 50);
      if (notes) pt.notes = [{ ts: Date.now(), text: notes }].concat(pt.notes || []);
      TP.store.upsertPatient(pt);
      where = fmt(s.savedTo, { name: tx(pt.name) });
    } else TP.store.addSession(Object.assign({ role: "therapist" }, rec));
    const rows = ex.map(l => `<div class="m-row"><span>${esc(exName(l.ex))}</span><b>${l.reps} · ${l.best != null ? s.best + " " + l.best + "° · " : ""}${l.reach != null ? s.reach + " " + l.reach + "%" : ""}</b></div>`).join("");
    showSum(`<h3>✓ ${fmt(s.endedSum, { t: U.clock(dur) })}</h3>${rows || ""}${notes ? `<div class="m-note">📝 ${esc(notes)}</div>` : ""}<div class="m-note">${esc(where)}</div><div class="m-btns"><button class="btn btn-primary" data-close>OK</button></div>`);
    R.log = {}; R.reps = []; renderReps();
    if ($("lvNotes")) $("lvNotes").value = "";
  }
  /* 随访小结：页面切换会关闭弹窗，所以记下来，离开诊室后再显示一次 */
  function showSum(html) { U.modal(html); if (R) R.summary = { html, at: Date.now() }; }
  function closeRoom(confirmFirst) {
    if (!R) return;
    /* 通话中先挂断，等结束事件保存记录、生成小结后再关闭 */
    if (confirmFirst && R.link && R.link.state === "connected") { R.link.hangup(); setTimeout(() => closeRoom(false), 300); return; }
    if (R.kind === "guest" && R.link && R.link.state === "connected") R.link.hangup();
    const sum = R.summary && Date.now() - R.summary.at < 5000 ? R.summary.html : null;
    cleanup(false);
    const reshow = () => { if (sum) U.modal(sum); };
    if (location.hash === "#/live") { if (TP.app) TP.app.render(); reshow(); }
    else { window.addEventListener("hashchange", () => setTimeout(reshow, 0), { once: true }); location.hash = "#/live"; }
  }
  function cleanup(closeModal) {
    if (!R) return;
    const r = R; R = null;
    cancelAnimationFrame(r.loop);
    clearInterval(r.clockT); clearTimeout(r.cueT); clearTimeout(r.simCueT);
    if (r.resize) window.removeEventListener("resize", r.resize);
    if (r.simAgent) r.simAgent.destroy();
    if (r.simLink) r.simLink.close();
    if (r.agent) r.agent.destroy();
    if (r.link) r.link.close();
    if (r.media) Object.values(r.media).forEach(t => { try { t && t.stop(); } catch (e) {} });
    if (closeModal !== false) U.closeModal();
    TP.Voice.stop();
  }

  TP.live = { pageHTML, init, cleanup, get room() { return R; } };
})();
