/* ============================================================
   TelePulse · 远脉 — 远程康复专用文案（覆盖 / 补充 i18n.js 中沿用自 RehabPulse 的字典）
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const deep = (dst, src) => {
    Object.keys(src).forEach(k => {
      const v = src[k];
      if (v && typeof v === "object" && !Array.isArray(v) && dst[k] && typeof dst[k] === "object" && !Array.isArray(dst[k])) deep(dst[k], v);
      else dst[k] = v;
    });
  };

  const O = {
    zh: {
      meta: { title: "TelePulse 远脉 | 远程康复平台", desc: "远程康复平台：治疗师开处方、患者居家 AI 跟练、每日打卡与报告回传、点对点加密视频随访。无需注册，数据不经服务器。" },
      brand: "TelePulse", brandTag: "远脉 · 远程康复平台",
      nav: { home: "首页", patient: "患者端", therapist: "治疗师", live: "视频随访", train: "AI 训练", more: "更多", rx: "处方编辑", check: "设备检测", plans: "康复方案", library: "动作库", rom: "关节活动度", assess: "康复评估", data: "数据中心", health: "心率监测", guide: "使用指南", tech: "核心技术", contact: "联系我们", sister: "姊妹站点" },
      common: { go: "进入", disclaimer: "本平台为远程康复训练辅助工具，非医疗器械，不能替代医生或康复治疗师的面诊、诊断与处方。如有疼痛加重、头晕、胸闷等不适，请立即停止训练并就医；紧急情况请拨打 120。" },
      home: {
        kicker: "TELEREHABILITATION PLATFORM",
        t1: "康复不止在医院", t2: "治疗师远程陪你练到位",
        sub: "治疗师开处方，患者在家 AI 跟练、每天打卡、一键回传报告；需要时点对点加密视频随访，实时看到骨架与关节角度。无需注册，数据不经服务器。",
        cta1: "我是患者", cta2: "我是治疗师", cta3: "视频随访", cta4: "一键体验模拟随访",
        heroLabel: "LIVE FOLLOW-UP · P2P ENCRYPTED · SKELETON STREAM", heroTarget: "目标", heroTh: "林治疗师", heroSkel: "骨架 12 fps",
        badges: ["P2P 加密视频", "无需注册 · 打开即用", "隐私模式：只传骨架", "中文 · English · 한국어"],
        metric: [
          { v: 33, suffix: "", label: "个人体关键点实时回传" },
          { v: 14, suffix: "", label: "种动作远程计数纠错" },
          { v: 6, suffix: "", label: "位会诊码一键加入" },
          { v: 0, suffix: "", label: "台业务服务器，数据不落云端" }
        ],
        interactTitle: "治疗师与患者，两端都照顾到",
        interact: [
          { r: "patient", i: "user", t: "患者端", d: "今日处方、每日打卡、进度图表、一键回传报告" },
          { r: "therapist", i: "users", t: "治疗师工作台", d: "风险提醒、依从率、疼痛与关节角度趋势" },
          { r: "live", i: "video", t: "视频随访室", d: "P2P 视频 + 实时骨架与角度，远程下发动作与口令" },
          { r: "rx", i: "plan", t: "处方编辑", d: "14 种 AI 动作，组数、次数与目标角度，链接一键发送" },
          { r: "train", i: "pose", t: "AI 居家训练", d: "摄像头实时计数、动作纠错与语音指导" },
          { r: "check", i: "camera", t: "设备检测", d: "摄像头、麦克风与网络穿透一键自检" }
        ],
        flowTitle: "远程康复闭环",
        flow: [
          { t: "建档评估", d: "治疗师建立患者档案，确定康复目标" },
          { t: "开具处方", d: "动作、组数、目标角度，链接发给患者" },
          { t: "居家训练", d: "AI 计数纠错，每次训练自动记录" },
          { t: "打卡回传", d: "疼痛与红旗症状每日打卡，报告一键回传" },
          { t: "视频随访", d: "远程看动作、调处方，形成闭环" }
        ],
        privacy: "视频点对点直连并经 DTLS-SRTP 加密，不经过本站服务器；处方与报告放在链接 # 之后，只在对方浏览器中解码；AI 识别在本机运行。",
        privacyCta: "了解技术原理",
        faqTitle: "常见问题",
        faq: [
          { q: "需要注册账号吗？", a: "不需要。治疗师把处方链接发给患者，患者打开即可导入；视频随访凭 6 位会诊码加入。所有数据保存在各自设备的浏览器里。" },
          { q: "视频通话安全吗？", a: "通话使用 WebRTC 点对点连接，音视频经 DTLS-SRTP 加密。会诊码只用于双方相互找到；患者进入前需要治疗师在等候室确认；双方还可以核对屏幕上的 4 个安全码表情，确认没有中间人。" },
          { q: "网络不好怎么办？", a: "随访室会自动限制码率，断线后会自动重连。患者可开启「隐私模式」只发送骨架数据（每秒约 1 KB），网络很差时也能看清动作与角度。" },
          { q: "处方和报告会被上传吗？", a: "不会。它们被压缩后放在链接的 # 之后，浏览器不会把 # 后面的内容发送给任何服务器（包括托管本站的 GitHub Pages）。" },
          { q: "可以代替面诊吗？", a: "不能。远程随访适合病情稳定期的居家康复指导；首次评估、病情变化或出现红旗症状时应及时线下就医。本平台不是医疗器械。" },
          { q: "公司或医院网络连不上怎么办？", a: "先在「设备检测」页测试网络。直连失败时会自动尝试公共中继服务器；仍然不行可改用手机热点，或在同一局域网内使用。" }
        ]
      },
      guide: {
        kicker: "GUIDE", title: "使用指南", sub: "三分钟了解 TelePulse 远程康复的完整流程。",
        demoTitle: "一键体验",
        demos: [
          { i: "users", t: "治疗师视角", d: "加载 5 位虚构示例患者：风险提醒、依从率与关节角度趋势。", b: "加载并进入工作台", act: "th" },
          { i: "user", t: "患者视角", d: "以示例患者「王秀兰」的身份：今日处方、每日打卡、进度图表。", b: "进入示例患者", act: "pt" },
          { i: "video", t: "视频随访（模拟患者）", d: "单机模拟一位正在训练的患者，体验远程骨架、角度曲线与远程下发动作。", b: "开始模拟随访", act: "sim" },
          { i: "link", t: "两个标签页真实连线", d: "在一个标签页以治疗师身份选「同一台电脑」模式开房间，另一个标签页输入会诊码加入。", b: "打开随访室", act: "live" }
        ],
        thTitle: "治疗师：5 步开展远程康复",
        th: [
          { t: "建档", d: "在工作台新建患者档案，或导入患者发来的康复报告。" },
          { t: "开处方", d: "选择动作、组数、次数、目标角度与疗程，可从病症方案模板一键载入。" },
          { t: "发送处方", d: "复制处方链接或二维码发给患者（微信、短信、邮件均可）。" },
          { t: "查看报告", d: "患者回传报告后，工作台更新依从率、疼痛与角度趋势，并自动给出提醒。" },
          { t: "视频随访", d: "用会诊码开房间，实时查看患者骨架与角度，远程下发动作与口令。" }
        ],
        ptTitle: "患者：居家康复这样做",
        pt: [
          { t: "导入处方", d: "打开治疗师发来的链接，确认后处方自动保存在本机。" },
          { t: "每日训练", d: "在「患者端」按今日处方逐个训练，AI 自动计数并纠正动作。" },
          { t: "每天打卡", d: "记录疼痛、肿胀、睡眠和心情；出现红旗症状会立即提示就医。" },
          { t: "回传报告", d: "一键生成康复报告链接发给治疗师：只含汇总数据，不含视频。" },
          { t: "视频随访", d: "约定时间进入随访室，输入会诊码，等治疗师确认后开始。" }
        ],
        tipsTitle: "视频随访小贴士",
        tips: [
          "摄像头放在约 2–3 米外、齐腰高度，让全身入镜；侧面动作请侧身对着镜头。",
          "光线从正面照来，避免背光；穿贴身、与背景颜色反差明显的衣服。",
          "网络较差时开启「隐私模式」只发送骨架，每秒约 1 KB，也能看清动作与角度。",
          "身边放一把稳固的椅子，做平衡类动作时可以扶。",
          "第一次随访前，先做一次「设备检测」。"
        ],
        safeTitle: "安全第一",
        safe: "远程康复适合病情稳定期的居家训练。出现胸痛、呼吸困难、小腿红肿疼痛、伤口发热渗液、新发麻木无力、跌倒或头晕晕厥时，请立即停止训练并就医；紧急情况拨打 120。",
        checkCta: "去做设备检测"
      },
      tech: {
        title: "核心技术", sub: "点对点视频、免服务器信令、骨架数据通道与本机 AI —— 远程康复的每一环都尽量不经过服务器。",
        cards: [
          { tag: "WEBRTC P2P", t: "点对点加密视频", d: "音视频通过 WebRTC 在双方浏览器之间直接传输，经 DTLS-SRTP 加密；只有无法直连时才经 TURN 中继转发，中继也无法解密内容。" },
          { tag: "SIGNALING", t: "轻量信令", d: "双方经免费公共 MQTT 服务器（EMQX / HiveMQ / Mosquitto 三台同时使用、互为备份）交换连接信息，只含网络地址与加密指纹、不含音视频，并先用会诊码派生的密钥 AES-GCM 加密；同一台电脑上也可用 BroadcastChannel 离线连线。" },
          { tag: "SKELETON STREAM", t: "骨架数据通道", d: "患者端本机运行 MediaPipe 姿态识别，每秒 12 帧把 33 点骨架、关节角度与纠错结果经数据通道发给治疗师；隐私模式只传骨架不传画面。" },
          { tag: "REMOTE CONTROL", t: "远程下发与计数", d: "治疗师远程选择动作、调整目标角度、开始 / 暂停训练、发送口令；患者端执行计数与纠错，结果实时回传并自动记录。" },
          { tag: "SERVERLESS DATA", t: "链接即数据", d: "处方与报告经 deflate 压缩、base64url 编码后放在链接 # 之后，或生成二维码 / 文件；浏览器不会把 # 后的内容发送给服务器。" },
          { tag: "LOCAL-FIRST", t: "本地优先存储", d: "患者档案、打卡与训练记录全部保存在各自浏览器的本地存储中，可导出备份、随时清除。" }
        ],
        pipeTitle: "一次视频随访的数据流",
        pipe: [
          { t: "患者摄像头", d: "本机采集，不上传" }, { t: "本机 AI 识别", d: "33 点骨架 + 关节角度" }, { t: "P2P 加密传输", d: "视频轨 + 数据通道" },
          { t: "治疗师端", d: "叠加骨架与角度曲线" }, { t: "远程指导", d: "下发动作、口令与处方" }
        ],
        credits: [
          { n: "MediaPipe Tasks Vision (Google)", u: "33 点姿态估计模型与运行库", l: "Apache-2.0", d: "随站点离线打包" },
          { n: "Trystero (Dan Motzenbecker)", u: "借助公共 MQTT 服务器做 WebRTC 信令的思路（本站自行实现极简 MQTT 客户端）", l: "MIT", d: "思路参考" },
          { n: "EMQX · HiveMQ · Eclipse Mosquitto", u: "公共 MQTT 服务器：云端信令中转（只转发加密后的连接信息）", l: "—", d: "公共服务" },
          { n: "PeerJS TURN · Cloudflare / Google / 小米 STUN", u: "公共 STUN 打洞与 TURN 兜底中继（视网络可用）", l: "—", d: "公共服务" },
          { n: "QR Code generator (Project Nayuki)", u: "二维码编码算法", l: "MIT", d: "算法改写" },
          { n: "MoonWave (changmengyue, Soul965)", u: "康复动作要点、禁忌与病症三阶段方案结构", l: "MIT", d: "内容改编" },
          { n: "PostureVision (Akshara Kumari)", u: "One Euro 滤波、StableFlag、滞回计数状态机", l: "MIT", d: "代码改编" },
          { n: "RehabPulse 康脉 · SafePulse-K 安脉", u: "网站框架、AI 训练模块、设计系统", l: "—", d: "姊妹项目" }
        ]
      },
      contact: {
        title: "联系我们", sub: "欢迎康复治疗师、医生与患者提出建议。",
        info: [
          { t: "项目定位", d: "处方下发 + 居家 AI 训练 + 打卡回传 + 视频随访的远程康复平台" },
          { t: "数据隐私", d: "视频点对点加密，处方与报告不经服务器，记录只保存在本机" },
          { t: "开源致谢", d: "MediaPipe · MoonWave · PostureVision · Trystero（详见核心技术页）" },
          { t: "适用场景", d: "术后居家康复、慢病功能锻炼、行动不便或偏远地区患者的随访" }
        ],
        aboutTitle: "TelePulse 远脉",
        aboutDesc: "远脉是 RehabPulse 康脉 的姊妹项目：在康脉「AI 看懂每一个动作」的居家训练基础上，加入处方下发、打卡回传与点对点视频随访，让治疗师的指导跨越距离，延伸到患者家中。",
        sister: "访问姊妹站点 RehabPulse 康脉"
      },
      footer: {
        desc: "让康复指导跨越距离 —— 处方、打卡、报告与视频随访，点对点直连，数据不经服务器。",
        cols: ["远程康复", "训练与评估", "资源"],
        bottom: "© 2026 TelePulse 远脉 · 非医疗器械，仅供康复训练辅助 · 视频: WebRTC P2P · AI: MediaPipe Pose · 姊妹站点: RehabPulse 康脉"
      },
      train: {
        rxTitle: "我的处方", rxNote: "完成本动作后自动计入今日处方进度。", rxDemo: "演示人体的训练不计入处方进度，请切换到摄像头完成真实训练。", rxBack: "返回我的康复", rxCounted: "已计入今日处方进度",
        sum: { dash: "返回我的康复", data: "查看训练记录" }
      },
      imp: {
        kicker: "IMPORT", title: "导入分享内容", loading: "正在解码…", bad: "这个链接无法识别，可能不完整或已损坏。请让对方重新复制完整链接，或把内容粘贴到下面。", ph: "粘贴处方 / 报告链接或分享码…", go: "导入",
        rxT: "康复处方", repT: "康复报告", rxDesc: "治疗师发给你的居家训练处方。", repDesc: "患者发来的康复报告（近 28 天汇总）。",
        cancelled: "已取消导入。", toPatient: "去患者端", toTh: "去治疗师工作台"
      }
    },
    en: {
      meta: { title: "TelePulse | Telerehabilitation Platform", desc: "Telerehab platform: therapists prescribe, patients train at home with AI, check in daily and send reports, with peer-to-peer encrypted video follow-ups. No sign-up; data never touches a server." },
      brand: "TelePulse", brandTag: "Telerehabilitation Platform",
      nav: { home: "Home", patient: "Patient", therapist: "Therapist", live: "Video follow-up", train: "AI Training", more: "More", rx: "Prescriptions", check: "Device check", plans: "Rehab Plans", library: "Exercises", rom: "Range of Motion", assess: "Assessment", data: "Data Center", health: "Heart Rate", guide: "Guide", tech: "Technology", contact: "Contact", sister: "Sister site" },
      common: { go: "Open", disclaimer: "This platform supports remote rehab exercise. It is not a medical device and does not replace an in-person assessment, diagnosis or prescription by a doctor or physiotherapist. Stop and seek care if pain increases or you feel dizzy or chest tightness; call emergency services in an emergency." },
      home: {
        kicker: "TELEREHABILITATION PLATFORM",
        t1: "Rehab doesn't stop at the clinic", t2: "Your therapist, coaching you from afar",
        sub: "Therapists prescribe; patients train at home with AI, check in daily and send reports in one tap; when needed, an encrypted peer-to-peer video follow-up shows the live skeleton and joint angles. No sign-up, and no data on any server.",
        cta1: "I'm a patient", cta2: "I'm a therapist", cta3: "Video follow-up", cta4: "Try a simulated follow-up",
        heroLabel: "LIVE FOLLOW-UP · P2P ENCRYPTED · SKELETON STREAM", heroTarget: "TARGET", heroTh: "Therapist Lin", heroSkel: "skeleton 12 fps",
        badges: ["P2P encrypted video", "No sign-up · works instantly", "Privacy mode: skeleton only", "中文 · English · 한국어"],
        metric: [
          { v: 33, suffix: "", label: "body keypoints streamed live" },
          { v: 14, suffix: "", label: "exercises counted & corrected remotely" },
          { v: 6, suffix: "", label: "digit code to join a session" },
          { v: 0, suffix: "", label: "app servers — no data in the cloud" }
        ],
        interactTitle: "Built for both sides of care",
        interact: [
          { r: "patient", i: "user", t: "Patient portal", d: "Today's prescription, daily check-ins, progress charts, one-tap reports" },
          { r: "therapist", i: "users", t: "Therapist workstation", d: "Risk alerts, adherence, pain and joint-angle trends" },
          { r: "live", i: "video", t: "Video follow-up room", d: "P2P video plus live skeleton and angles; send exercises and cues remotely" },
          { r: "rx", i: "plan", t: "Prescription editor", d: "14 AI exercises with sets, reps and target angles — send as a link" },
          { r: "train", i: "pose", t: "AI home training", d: "Real-time counting, form correction and voice coaching" },
          { r: "check", i: "camera", t: "Device check", d: "Test camera, microphone and network traversal in one go" }
        ],
        flowTitle: "A closed loop for remote rehab",
        flow: [
          { t: "Assess", d: "The therapist creates a record and sets goals" },
          { t: "Prescribe", d: "Exercises, sets and target angles, sent as a link" },
          { t: "Train at home", d: "AI counts and corrects; every session is logged" },
          { t: "Check in", d: "Daily pain and warning-sign check-ins, one-tap reports" },
          { t: "Follow up", d: "Watch movement remotely and adjust the plan" }
        ],
        privacy: "Video goes directly peer-to-peer with DTLS-SRTP encryption — never through our servers. Prescriptions and reports live after the # in a link and are decoded only in the recipient's browser. Pose AI runs on-device.",
        privacyCta: "How it works",
        faqTitle: "FAQ",
        faq: [
          { q: "Do I need an account?", a: "No. The therapist sends the patient a prescription link, which imports when opened; video follow-ups use a 6-digit code. All data stays in each person's browser." },
          { q: "Are video calls secure?", a: "Calls use peer-to-peer WebRTC with DTLS-SRTP encryption. The code only lets the two sides find each other; the therapist must admit the patient from a waiting room, and both can compare 4 safety emojis on screen to rule out a man-in-the-middle." },
          { q: "What if the connection is poor?", a: "The room caps the bitrate automatically and reconnects after drop-outs. Patients can turn on privacy mode to send only skeleton data (about 1 KB/s), so movement and angles stay visible even on bad networks." },
          { q: "Are prescriptions and reports uploaded?", a: "No. They are compressed into the part of the link after the #, which browsers never send to any server — including GitHub Pages, which hosts this site." },
          { q: "Can this replace an in-person visit?", a: "No. Remote follow-up suits stable home rehab; first assessments, changes in condition or warning signs need in-person care. This platform is not a medical device." },
          { q: "It won't connect on a corporate or hospital network", a: "Run the Device check first. If a direct connection fails, a public relay server is tried automatically; otherwise use a phone hotspot or the same local network." }
        ]
      },
      guide: {
        kicker: "GUIDE", title: "Guide", sub: "The whole TelePulse remote-rehab flow in three minutes.",
        demoTitle: "Try it now",
        demos: [
          { i: "users", t: "Therapist view", d: "Load 5 fictional sample patients: risk alerts, adherence and joint-angle trends.", b: "Load and open workstation", act: "th" },
          { i: "user", t: "Patient view", d: "Become the sample patient \"Wang Xiulan\": today's prescription, check-ins and progress charts.", b: "Open sample patient", act: "pt" },
          { i: "video", t: "Video follow-up (simulated)", d: "Simulate a patient training on this device to try the remote skeleton, angle trace and remote control.", b: "Start simulation", act: "sim" },
          { i: "link", t: "Real call between two tabs", d: "In one tab open a room as the therapist in \"same computer\" mode; in another tab join with the code.", b: "Open follow-up room", act: "live" }
        ],
        thTitle: "Therapists: 5 steps to remote rehab",
        th: [
          { t: "Create a record", d: "Add a patient on the workstation, or import a report the patient sent." },
          { t: "Prescribe", d: "Pick exercises, sets, reps, target angles and duration — or load a condition template." },
          { t: "Send it", d: "Share the prescription link or QR code by any messenger, SMS or email." },
          { t: "Review reports", d: "Imported reports update adherence, pain and angle trends, with automatic alerts." },
          { t: "Video follow-up", d: "Open a room with the session code to see the live skeleton and send exercises and cues." }
        ],
        ptTitle: "Patients: rehab at home",
        pt: [
          { t: "Import the prescription", d: "Open your therapist's link and confirm — it's saved on your device." },
          { t: "Train daily", d: "Work through today's prescription; the AI counts reps and corrects your form." },
          { t: "Check in", d: "Log pain, swelling, sleep and mood; warning signs trigger advice to seek care." },
          { t: "Send reports", d: "Create a report link for your therapist in one tap — summaries only, no video." },
          { t: "Video follow-up", d: "At the agreed time, open the follow-up room, enter the code and wait to be admitted." }
        ],
        tipsTitle: "Video follow-up tips",
        tips: [
          "Place the camera 2–3 m away at waist height with your whole body in frame; turn side-on for side-view exercises.",
          "Face the light and avoid backlighting; wear fitted clothes that contrast with the background.",
          "On a weak connection, turn on privacy mode to send only the skeleton (about 1 KB/s).",
          "Keep a sturdy chair nearby to hold during balance exercises.",
          "Run the Device check before your first follow-up."
        ],
        safeTitle: "Safety first",
        safe: "Remote rehab is for stable home training. Stop and seek care for chest pain, trouble breathing, a red, swollen or painful calf, a hot or weeping wound, new numbness or weakness, a fall, dizziness or fainting. In an emergency, call your local emergency number.",
        checkCta: "Run the device check"
      },
      tech: {
        title: "Technology", sub: "Peer-to-peer video, lightweight signalling, a skeleton data channel and on-device AI — every step of remote rehab avoids servers wherever possible.",
        cards: [
          { tag: "WEBRTC P2P", t: "Encrypted P2P video", d: "Audio and video flow directly between the two browsers over WebRTC with DTLS-SRTP encryption; a TURN relay is used only when a direct path fails, and it can't decrypt the media." },
          { tag: "SIGNALING", t: "Lightweight signalling", d: "The two sides exchange connection details (network addresses and fingerprints only — no media) through free public MQTT brokers (EMQX, HiveMQ and Mosquitto, used together as backups), AES-GCM-encrypted with a key derived from the session code; or offline via BroadcastChannel on one computer." },
          { tag: "SKELETON STREAM", t: "Skeleton data channel", d: "The patient's device runs MediaPipe pose AI and streams the 33-point skeleton, joint angles and form feedback at 12 fps; privacy mode sends the skeleton without video." },
          { tag: "REMOTE CONTROL", t: "Remote control & counting", d: "The therapist picks exercises, adjusts target angles, starts or pauses training and sends cues; the patient side counts and corrects, streaming results back and logging them." },
          { tag: "SERVERLESS DATA", t: "The link is the data", d: "Prescriptions and reports are deflate-compressed and base64url-encoded after the # of a link, or exported as a QR code or file; browsers never send the # part to servers." },
          { tag: "LOCAL-FIRST", t: "Local-first storage", d: "Patient records, check-ins and training logs live in each browser's local storage — export a backup or clear them any time." }
        ],
        pipeTitle: "Data flow in a video follow-up",
        pipe: [
          { t: "Patient camera", d: "Captured locally, never uploaded" }, { t: "On-device AI", d: "33-point skeleton + angles" }, { t: "Encrypted P2P", d: "Video track + data channel" },
          { t: "Therapist view", d: "Skeleton overlay and angle trace" }, { t: "Remote coaching", d: "Exercises, cues and prescriptions" }
        ],
        credits: [
          { n: "MediaPipe Tasks Vision (Google)", u: "33-point pose model and runtime", l: "Apache-2.0", d: "Bundled offline" },
          { n: "Trystero (Dan Motzenbecker)", u: "Idea of WebRTC signalling over public MQTT brokers (own minimal MQTT client)", l: "MIT", d: "Approach" },
          { n: "EMQX · HiveMQ · Eclipse Mosquitto", u: "Public MQTT brokers relaying the encrypted signalling", l: "—", d: "Public service" },
          { n: "PeerJS TURN · Cloudflare / Google / Xiaomi STUN", u: "Public STUN and fallback TURN relay (where reachable)", l: "—", d: "Public service" },
          { n: "QR Code generator (Project Nayuki)", u: "QR encoding algorithm", l: "MIT", d: "Rewritten" },
          { n: "MoonWave (changmengyue, Soul965)", u: "Exercise cues, cautions and 3-stage plan structure", l: "MIT", d: "Adapted content" },
          { n: "PostureVision (Akshara Kumari)", u: "One Euro filter, StableFlag, hysteresis rep counter", l: "MIT", d: "Adapted code" },
          { n: "RehabPulse · SafePulse-K", u: "Site framework, AI training module, design system", l: "—", d: "Sister projects" }
        ]
      },
      contact: {
        title: "Contact", sub: "Physiotherapists, doctors and patients — we'd love your feedback.",
        info: [
          { t: "What it is", d: "Remote rehab: prescriptions, AI home training, check-ins and video follow-ups" },
          { t: "Privacy", d: "Encrypted P2P video; prescriptions and reports never touch a server; records stay on-device" },
          { t: "Open source", d: "MediaPipe · MoonWave · PostureVision · Trystero (see Technology)" },
          { t: "Use cases", d: "Post-surgery home rehab, chronic-condition exercise, patients with limited mobility or far from a clinic" }
        ],
        aboutTitle: "TelePulse",
        aboutDesc: "TelePulse is the sister project of RehabPulse. It builds on RehabPulse's on-device AI home training and adds prescriptions, check-ins and peer-to-peer video follow-ups, so a therapist's guidance reaches patients at home.",
        sister: "Visit the sister site RehabPulse"
      },
      footer: {
        desc: "Rehab guidance across any distance — prescriptions, check-ins, reports and video follow-ups, peer-to-peer and server-free.",
        cols: ["Remote rehab", "Training & assessment", "Resources"],
        bottom: "© 2026 TelePulse · Not a medical device; for rehab exercise support only · Video: WebRTC P2P · AI: MediaPipe Pose · Sister site: RehabPulse"
      },
      train: {
        rxTitle: "My prescription", rxNote: "Finishing this exercise counts toward today's prescription.", rxDemo: "Training with the demo figure doesn't count — switch to the camera for real training.", rxBack: "Back to my rehab", rxCounted: "Counted toward today's prescription",
        sum: { dash: "Back to my rehab", data: "View training log" }
      },
      imp: {
        kicker: "IMPORT", title: "Import shared content", loading: "Decoding…", bad: "This link can't be read — it may be incomplete or damaged. Ask the sender to copy the whole link again, or paste it below.", ph: "Paste a prescription / report link or code…", go: "Import",
        rxT: "Prescription", repT: "Progress report", rxDesc: "A home-exercise prescription from your therapist.", repDesc: "A patient's progress report (28-day summary).",
        cancelled: "Import cancelled.", toPatient: "Go to patient portal", toTh: "Go to therapist workstation"
      }
    },
    ko: {
      meta: { title: "TelePulse 원맥 | 원격 재활 플랫폼", desc: "원격 재활 플랫폼: 치료사가 처방하고, 환자는 집에서 AI와 운동하며 매일 체크인하고 보고서를 보냅니다. P2P 암호화 영상 상담, 가입 불필요, 서버를 거치지 않는 데이터." },
      brand: "TelePulse", brandTag: "원맥 · 원격 재활 플랫폼",
      nav: { home: "홈", patient: "환자", therapist: "치료사", live: "영상 상담", train: "AI 운동", more: "더보기", rx: "처방 편집", check: "기기 점검", plans: "재활 방안", library: "동작 라이브러리", rom: "관절 가동 범위", assess: "재활 평가", data: "데이터 센터", health: "심박 모니터", guide: "이용 안내", tech: "핵심 기술", contact: "문의", sister: "자매 사이트" },
      common: { go: "열기", disclaimer: "본 플랫폼은 원격 재활 운동 보조 도구이며 의료기기가 아닙니다. 의사나 재활 치료사의 대면 진료, 진단, 처방을 대체할 수 없습니다. 통증이 심해지거나 어지럼, 가슴 답답함이 있으면 즉시 운동을 멈추고 진료를 받으세요. 응급 상황에서는 119에 전화하세요." },
      home: {
        kicker: "TELEREHABILITATION PLATFORM",
        t1: "재활은 병원에서 끝나지 않습니다", t2: "치료사가 멀리서도 함께합니다",
        sub: "치료사가 처방하면 환자는 집에서 AI와 함께 운동하고, 매일 체크인하며, 한 번에 보고서를 보냅니다. 필요할 때는 P2P 암호화 영상 상담으로 골격과 관절 각도를 실시간으로 확인합니다. 가입 불필요, 서버에 데이터 없음.",
        cta1: "환자입니다", cta2: "치료사입니다", cta3: "영상 상담", cta4: "모의 상담 체험",
        heroLabel: "LIVE FOLLOW-UP · P2P ENCRYPTED · SKELETON STREAM", heroTarget: "목표", heroTh: "린 치료사", heroSkel: "골격 12 fps",
        badges: ["P2P 암호화 영상", "가입 없이 바로 사용", "프라이버시 모드: 골격만 전송", "中文 · English · 한국어"],
        metric: [
          { v: 33, suffix: "", label: "개 신체 키포인트 실시간 전송" },
          { v: 14, suffix: "", label: "가지 동작 원격 카운트·교정" },
          { v: 6, suffix: "", label: "자리 코드로 바로 참여" },
          { v: 0, suffix: "", label: "대의 앱 서버, 클라우드에 데이터 없음" }
        ],
        interactTitle: "치료사와 환자 모두를 위해",
        interact: [
          { r: "patient", i: "user", t: "환자 화면", d: "오늘의 처방, 매일 체크인, 진행 차트, 원터치 보고서" },
          { r: "therapist", i: "users", t: "치료사 워크스테이션", d: "위험 알림, 순응도, 통증과 관절 각도 추이" },
          { r: "live", i: "video", t: "영상 상담실", d: "P2P 영상 + 실시간 골격과 각도, 원격으로 동작과 구령 전달" },
          { r: "rx", i: "plan", t: "처방 편집", d: "AI 동작 14가지, 세트·횟수·목표 각도를 링크로 전송" },
          { r: "train", i: "pose", t: "AI 재택 운동", d: "실시간 카운트, 자세 교정, 음성 코칭" },
          { r: "check", i: "camera", t: "기기 점검", d: "카메라, 마이크, 네트워크 연결을 한 번에 점검" }
        ],
        flowTitle: "원격 재활의 순환 구조",
        flow: [
          { t: "평가·등록", d: "치료사가 환자 기록을 만들고 목표 설정" },
          { t: "처방", d: "동작, 세트, 목표 각도를 링크로 전달" },
          { t: "재택 운동", d: "AI가 카운트·교정, 매 운동 자동 기록" },
          { t: "체크인·보고", d: "매일 통증과 위험 증상 체크, 보고서 전송" },
          { t: "영상 상담", d: "원격으로 동작을 보고 처방 조정" }
        ],
        privacy: "영상은 DTLS-SRTP로 암호화되어 P2P로 직접 전송되며 서버를 거치지 않습니다. 처방과 보고서는 링크의 # 뒤에 담겨 받는 사람의 브라우저에서만 해독되고, AI 인식은 기기에서 실행됩니다.",
        privacyCta: "기술 원리 보기",
        faqTitle: "자주 묻는 질문",
        faq: [
          { q: "계정이 필요한가요?", a: "아니요. 치료사가 처방 링크를 보내면 환자가 열기만 해도 가져와지고, 영상 상담은 6자리 코드로 참여합니다. 모든 데이터는 각자의 브라우저에 저장됩니다." },
          { q: "영상 통화는 안전한가요?", a: "WebRTC P2P 연결과 DTLS-SRTP 암호화를 사용합니다. 코드는 서로를 찾는 데만 쓰이며, 환자는 치료사가 대기실에서 승인해야 입장할 수 있고, 화면의 안전 이모지 4개를 비교해 중간자 공격이 없는지 확인할 수 있습니다." },
          { q: "네트워크가 좋지 않으면요?", a: "상담실이 비트레이트를 자동으로 제한하고 끊기면 자동으로 재연결합니다. 환자는 프라이버시 모드로 골격 데이터(초당 약 1KB)만 보내 네트워크가 나빠도 동작과 각도를 볼 수 있습니다." },
          { q: "처방과 보고서가 업로드되나요?", a: "아니요. 압축되어 링크의 # 뒤에 담기며, 브라우저는 # 뒤의 내용을 어떤 서버에도(이 사이트를 호스팅하는 GitHub Pages 포함) 보내지 않습니다." },
          { q: "대면 진료를 대신할 수 있나요?", a: "아니요. 원격 상담은 안정기의 재택 재활 지도에 적합하며, 첫 평가나 상태 변화, 위험 증상이 있을 때는 병원을 방문해야 합니다. 본 플랫폼은 의료기기가 아닙니다." },
          { q: "회사나 병원 네트워크에서 연결이 안 돼요", a: "먼저 '기기 점검'에서 네트워크를 확인하세요. 직접 연결이 실패하면 공용 중계 서버를 자동으로 시도하며, 그래도 안 되면 휴대폰 핫스팟이나 같은 로컬 네트워크를 이용하세요." }
        ]
      },
      guide: {
        kicker: "GUIDE", title: "이용 안내", sub: "3분 만에 TelePulse 원격 재활의 전체 흐름을 알아보세요.",
        demoTitle: "바로 체험하기",
        demos: [
          { i: "users", t: "치료사 시점", d: "가상의 예시 환자 5명 불러오기: 위험 알림, 순응도, 관절 각도 추이.", b: "불러와서 워크스테이션 열기", act: "th" },
          { i: "user", t: "환자 시점", d: "예시 환자 '왕수란'으로: 오늘의 처방, 매일 체크인, 진행 차트.", b: "예시 환자 열기", act: "pt" },
          { i: "video", t: "영상 상담 (모의 환자)", d: "이 기기에서 운동 중인 환자를 시뮬레이션해 원격 골격, 각도 곡선, 원격 제어를 체험합니다.", b: "모의 상담 시작", act: "sim" },
          { i: "link", t: "두 탭 간 실제 연결", d: "한 탭에서 치료사로 '같은 컴퓨터' 모드 방을 열고, 다른 탭에서 코드를 입력해 참여하세요.", b: "상담실 열기", act: "live" }
        ],
        thTitle: "치료사: 원격 재활 5단계",
        th: [
          { t: "기록 생성", d: "워크스테이션에서 새 환자를 추가하거나 환자가 보낸 보고서를 가져옵니다." },
          { t: "처방", d: "동작, 세트, 횟수, 목표 각도, 기간을 정하거나 질환 템플릿을 불러옵니다." },
          { t: "처방 보내기", d: "처방 링크나 QR 코드를 메신저, 문자, 이메일로 보냅니다." },
          { t: "보고서 확인", d: "가져온 보고서로 순응도, 통증, 각도 추이가 갱신되고 알림이 표시됩니다." },
          { t: "영상 상담", d: "상담 코드로 방을 열어 실시간 골격을 보고 동작과 구령을 전달합니다." }
        ],
        ptTitle: "환자: 집에서 이렇게 재활하세요",
        pt: [
          { t: "처방 가져오기", d: "치료사가 보낸 링크를 열고 확인하면 기기에 저장됩니다." },
          { t: "매일 운동", d: "오늘의 처방대로 운동하면 AI가 횟수를 세고 자세를 교정합니다." },
          { t: "매일 체크인", d: "통증, 붓기, 수면, 기분을 기록하고 위험 증상이 있으면 진료 안내를 받습니다." },
          { t: "보고서 보내기", d: "한 번에 보고서 링크를 만들어 치료사에게 보냅니다. 요약만 담기고 영상은 없습니다." },
          { t: "영상 상담", d: "약속한 시간에 상담실에서 코드를 입력하고 치료사의 승인을 기다립니다." }
        ],
        tipsTitle: "영상 상담 팁",
        tips: [
          "카메라를 2–3m 떨어진 허리 높이에 두고 전신이 화면에 담기게 하세요. 측면 동작은 옆으로 서세요.",
          "빛을 정면으로 받고 역광을 피하며, 배경과 대비되는 몸에 맞는 옷을 입으세요.",
          "네트워크가 약하면 프라이버시 모드로 골격만 보내세요 (초당 약 1KB).",
          "균형 동작 때 잡을 수 있도록 튼튼한 의자를 곁에 두세요.",
          "첫 상담 전에 '기기 점검'을 해 보세요."
        ],
        safeTitle: "안전이 최우선",
        safe: "원격 재활은 안정기의 재택 운동에 적합합니다. 가슴 통증, 호흡곤란, 종아리 붓기·통증, 상처 열감·진물, 새로운 저림·무력감, 낙상, 어지럼·실신이 있으면 즉시 운동을 멈추고 진료를 받으세요. 응급 상황에서는 119에 전화하세요.",
        checkCta: "기기 점검하기"
      },
      tech: {
        title: "핵심 기술", sub: "P2P 영상, 경량 시그널링, 골격 데이터 채널, 기기 내 AI — 원격 재활의 모든 단계에서 가능한 한 서버를 거치지 않습니다.",
        cards: [
          { tag: "WEBRTC P2P", t: "암호화 P2P 영상", d: "음성과 영상은 WebRTC로 두 브라우저 간에 직접 전송되며 DTLS-SRTP로 암호화됩니다. 직접 연결이 안 될 때만 TURN 중계를 쓰며, 중계 서버도 내용을 해독할 수 없습니다." },
          { tag: "SIGNALING", t: "경량 시그널링", d: "양측은 무료 공용 MQTT 브로커(EMQX·HiveMQ·Mosquitto를 동시에 사용해 서로 백업)를 통해 연결 정보(네트워크 주소와 지문만, 영상 없음)를 교환하며, 상담 코드로 만든 키로 AES-GCM 암호화합니다. 한 컴퓨터에서는 BroadcastChannel로 오프라인 연결도 가능합니다." },
          { tag: "SKELETON STREAM", t: "골격 데이터 채널", d: "환자 기기에서 MediaPipe 자세 AI가 실행되어 33점 골격, 관절 각도, 교정 결과를 초당 12프레임으로 전송합니다. 프라이버시 모드는 영상 없이 골격만 보냅니다." },
          { tag: "REMOTE CONTROL", t: "원격 제어와 카운트", d: "치료사가 동작 선택, 목표 각도 조정, 운동 시작·일시정지, 구령 전송을 원격으로 하고, 환자 측이 카운트와 교정을 수행해 결과를 실시간으로 돌려보냅니다." },
          { tag: "SERVERLESS DATA", t: "링크가 곧 데이터", d: "처방과 보고서는 deflate 압축과 base64url 인코딩을 거쳐 링크 # 뒤에 담기거나 QR 코드·파일로 내보내집니다. 브라우저는 # 뒤 내용을 서버로 보내지 않습니다." },
          { tag: "LOCAL-FIRST", t: "로컬 우선 저장", d: "환자 기록, 체크인, 운동 기록은 모두 각자 브라우저의 로컬 저장소에 보관되며 언제든 백업하거나 삭제할 수 있습니다." }
        ],
        pipeTitle: "영상 상담 한 번의 데이터 흐름",
        pipe: [
          { t: "환자 카메라", d: "기기에서 캡처, 업로드 없음" }, { t: "기기 내 AI", d: "33점 골격 + 각도" }, { t: "암호화 P2P", d: "영상 트랙 + 데이터 채널" },
          { t: "치료사 화면", d: "골격 오버레이와 각도 곡선" }, { t: "원격 지도", d: "동작, 구령, 처방 전달" }
        ],
        credits: [
          { n: "MediaPipe Tasks Vision (Google)", u: "33점 자세 추정 모델 및 런타임", l: "Apache-2.0", d: "오프라인 번들" },
          { n: "Trystero (Dan Motzenbecker)", u: "공용 MQTT 브로커를 이용한 WebRTC 시그널링 아이디어 (자체 경량 MQTT 클라이언트)", l: "MIT", d: "아이디어 참고" },
          { n: "EMQX · HiveMQ · Eclipse Mosquitto", u: "공용 MQTT 브로커: 암호화된 시그널링 중계", l: "—", d: "공용 서비스" },
          { n: "PeerJS TURN · Cloudflare / Google / Xiaomi STUN", u: "공용 STUN 및 예비 TURN 중계 (네트워크에 따라 사용 가능)", l: "—", d: "공용 서비스" },
          { n: "QR Code generator (Project Nayuki)", u: "QR 인코딩 알고리즘", l: "MIT", d: "재작성" },
          { n: "MoonWave (changmengyue, Soul965)", u: "동작 요점, 주의 사항, 3단계 방안 구조", l: "MIT", d: "내용 각색" },
          { n: "PostureVision (Akshara Kumari)", u: "One Euro 필터, StableFlag, 히스테리시스 카운터", l: "MIT", d: "코드 각색" },
          { n: "RehabPulse · SafePulse-K", u: "사이트 프레임워크, AI 운동 모듈, 디자인 시스템", l: "—", d: "자매 프로젝트" }
        ]
      },
      contact: {
        title: "문의", sub: "재활 치료사, 의사, 환자 여러분의 의견을 기다립니다.",
        info: [
          { t: "프로젝트 소개", d: "처방 + AI 재택 운동 + 체크인 + 영상 상담의 원격 재활 플랫폼" },
          { t: "데이터 프라이버시", d: "P2P 암호화 영상, 처방과 보고서는 서버를 거치지 않으며 기록은 기기에만 저장" },
          { t: "오픈소스", d: "MediaPipe · MoonWave · PostureVision · Trystero (핵심 기술 페이지 참조)" },
          { t: "활용 분야", d: "수술 후 재택 재활, 만성질환 운동, 거동이 불편하거나 병원과 먼 환자의 추적 관리" }
        ],
        aboutTitle: "TelePulse 원맥",
        aboutDesc: "원맥은 RehabPulse의 자매 프로젝트입니다. RehabPulse의 기기 내 AI 재택 운동을 바탕으로 처방 전달, 체크인 보고, P2P 영상 상담을 더해 치료사의 지도가 거리를 넘어 환자의 집까지 닿도록 합니다.",
        sister: "자매 사이트 RehabPulse 방문"
      },
      footer: {
        desc: "거리를 넘는 재활 지도 — 처방, 체크인, 보고서, 영상 상담을 P2P로, 서버 없이.",
        cols: ["원격 재활", "운동 및 평가", "자료"],
        bottom: "© 2026 TelePulse 원맥 · 의료기기 아님, 재활 운동 보조용 · 영상: WebRTC P2P · AI: MediaPipe Pose · 자매 사이트: RehabPulse"
      },
      train: {
        rxTitle: "나의 처방", rxNote: "이 동작을 마치면 오늘의 처방 진행에 반영됩니다.", rxDemo: "데모 인체로 한 운동은 반영되지 않습니다. 카메라로 전환해 실제로 운동하세요.", rxBack: "나의 재활로 돌아가기", rxCounted: "오늘의 처방 진행에 반영됨",
        sum: { dash: "나의 재활로 돌아가기", data: "운동 기록 보기" }
      },
      imp: {
        kicker: "IMPORT", title: "공유 내용 가져오기", loading: "해독 중…", bad: "이 링크를 읽을 수 없습니다. 불완전하거나 손상되었을 수 있습니다. 보낸 사람에게 전체 링크를 다시 복사해 달라고 하거나 아래에 붙여 넣으세요.", ph: "처방 / 보고서 링크 또는 코드 붙여넣기…", go: "가져오기",
        rxT: "재활 처방", repT: "재활 보고서", rxDesc: "치료사가 보낸 재택 운동 처방입니다.", repDesc: "환자가 보낸 재활 보고서 (최근 28일 요약).",
        cancelled: "가져오기를 취소했습니다.", toPatient: "환자 화면으로", toTh: "치료사 워크스테이션으로"
      }
    }
  };

  ["zh", "en", "ko"].forEach(l => { if (TP.I18N[l]) deep(TP.I18N[l], O[l]); });
})();
