/* TelePulse · 远脉 — 三语字典（中文优先）· 结构与切换机制沿用 SafePulse-K */
window.TP = window.TP || {};
window.TP.I18N = {
  zh: {
    meta: { title: "RehabPulse 康脉 | AI 康复训练平台", desc: "浏览器端 AI 姿态识别的居家康复训练平台：实时关节角度、自动计数、动作纠错、关节活动度测量与康复评估，数据只留在本机。" },
    brand: "RehabPulse", brandTag: "康脉 · AI 康复训练平台",
    nav: { home: "首页", train: "AI 训练", plans: "康复方案", rom: "关节活动度", assess: "康复评估", dashboard: "康复看板", more: "更多", library: "动作库", health: "心率监测", data: "数据中心", tools: "工具箱", knowledge: "知识中心", quiz: "康复测验", tech: "核心技术", contact: "联系我们" },
    common: { go: "进入", disclaimer: "本平台为康复训练辅助工具，非医疗器械，不能替代医生或康复治疗师的诊断与处方。如有疼痛加重、头晕、胸闷等不适，请立即停止训练并就医。" },
    parts: { upper: "肩与上肢", neck: "颈部", knee: "膝部", hip: "髋与腰背", ankle: "踝部", balance: "平衡与功能" },
    ai: { idle: "AI 未启动", loading: "正在加载 AI 模型…", ready: "AI 就绪", failed: "AI 加载失败", needServer: "需通过本地服务器打开" },
    home: {
      kicker: "AI REHABILITATION PLATFORM",
      t1: "AI 看懂每一个动作", t2: "陪你把康复练对、练够",
      sub: "浏览器端 AI 姿态识别 × 关节角度测量 × 病症分期方案 —— 打开摄像头即可居家跟练：实时计数、动作纠错、语音指导，数据只留在你的设备上。",
      cta1: "开始 AI 训练", cta2: "选择康复方案", cta3: "关节活动度测量", cta4: "康复评估",
      heroLabel: "POSE · 33 KEYPOINTS · LIVE ANGLE", heroTarget: "目标",
      badges: ["无需安装 · 打开即用", "摄像头 / 演示 / 视频 三种来源", "中文 · English · 한국어", "离线可用（PWA）"],
      metric: [
        { v: 33, suffix: "", label: "个人体关键点实时追踪" },
        { v: 14, suffix: "", label: "种康复动作 AI 计数纠错" },
        { v: 7, suffix: "×3", label: "类病症 · 三阶段康复方案" },
        { v: 0, suffix: "", label: "段视频上传，全部本机计算" }
      ],
      interactTitle: "一站式居家康复",
      interact: [
        { r: "train", i: "pose", t: "AI 康复训练", d: "实时骨架、关节角度、自动计数与语音纠错" },
        { r: "plans", i: "plan", t: "病症康复方案", d: "7 类常见病症 × 前期 / 中期 / 后期三阶段" },
        { r: "rom", i: "rom", t: "关节活动度测量", d: "AI 量角器，对照 AAOS 正常值评估受限程度" },
        { r: "assess", i: "assess", t: "康复评估", d: "Barthel 日常生活能力、疼痛评分、30 秒坐站" },
        { r: "dashboard", i: "dash", t: "康复看板", d: "训练量、活动度、疼痛趋势一目了然" },
        { r: "health", i: "heart", t: "训练心率监测", d: "连接蓝牙心率设备，超过上限自动提醒" }
      ],
      flowTitle: "评估 → 训练 → 复评 的康复闭环",
      flow: [
        { t: "评估", d: "Barthel、疼痛、活动度与功能测试建立基线" },
        { t: "选方案", d: "按病症与阶段匹配动作、组数与目标角度" },
        { t: "AI 跟练", d: "摄像头实时计数、纠错、语音提醒" },
        { t: "记录", d: "每次训练自动生成质量分与达标率" },
        { t: "复评调整", d: "看板查看趋势，与医生 / 治疗师共同调整" }
      ],
      privacy: "AI 模型在你的浏览器中本地运行：摄像头画面不上传、不录像，训练记录只保存在本机，可随时导出或清除。",
      privacyCta: "了解技术原理",
      faqTitle: "常见问题",
      faq: [
        { q: "需要什么设备？", a: "一台带摄像头的电脑或手机，使用较新版本的 Chrome / Edge / Safari 浏览器即可。没有摄像头也可以用「演示」模式体验完整流程。" },
        { q: "我的视频会被上传吗？", a: "不会。姿态识别模型随网站一起下载到本机，在浏览器内运行；画面只在内存中逐帧分析，不保存、不上传。" },
        { q: "AI 计数准确吗？", a: "计数基于 3D 关节角度与滞回状态机，在光线充足、目标部位完整入镜时较为稳定。宽松衣物、遮挡、逆光会降低精度，建议按每个动作的机位提示摆放摄像头。" },
        { q: "可以代替医生或治疗师吗？", a: "不能。本平台是训练辅助工具，不是医疗器械。康复方案的选择、阶段与强度请遵医嘱，出现异常疼痛或不适应立即停止并就医。" },
        { q: "第一次打开 AI 训练为什么要等待？", a: "首次使用需下载约 20 MB 的姿态模型与运行库，之后会缓存在本机，再次打开秒开，断网也可使用。" }
      ]
    },
    train: {
      kicker: "AI REHAB COACH", title: "AI 康复训练",
      sub: "选择动作 → 摆好机位 → 开始跟练。AI 实时识别 33 个关键点，计算关节角度、自动计数并纠正动作。",
      src: { camera: "摄像头", demo: "演示", video: "视频文件" },
      meter: "动作幅度（静止位 → 目标）", restPos: "静止位",
      exercise: "训练动作", side: "训练侧", sides: { auto: "自动", L: "左侧", R: "右侧" },
      targetAngle: "目标角度", sets: "组数", reps: "每组次数", voiceLabel: "语音指导",
      start: "开始训练", pause: "暂停", resume: "继续", end: "结束", live: "实时数据",
      st: { angle: "当前角度", best: "最佳角度", reach: "达标率", form: "动作质量", partial: "未计入", hr: "心率" },
      views: { front: "正面机位", side: "侧面机位" }, difficulty: "难度", holdTag: "保持 {s} 秒",
      guide: { steps: "动作要点", muscles: "目标肌群：", caution: "注意事项", rhythm: "节奏与呼吸", camera: "摄像头摆放" },
      badge: { demo: "演示人体", video: "视频分析" },
      statusDemo: "演示模式 · 无需摄像头，可完整体验计数与纠错",
      ov: {
        loading: "正在加载 AI 模型（首次约 20 MB，之后离线可用）…",
        needServer: "请通过本地服务器打开网站（双击「启动网站.bat」），直接双击 HTML 文件无法加载 AI 模型。",
        denied: "摄像头权限被拒绝。请在浏览器地址栏允许摄像头后重试。", nocam: "未检测到摄像头。",
        busy: "摄像头被其他程序占用，请关闭后重试。", insecure: "摄像头需要在 https 或 localhost 下使用。",
        failed: "AI 模型加载失败", useDemo: "改用演示模式", paused: "已暂停",
        getReady: "准备好，保持静止姿势", rest: "第 {n}/{m} 组完成 · 休息一下", skip: "跳过休息"
      },
      voice: {
        ready: "准备开始", go0: "开始", go: "第 {n} 组，开始", setDone: "第 {n} 组完成，休息一下", allDone: "训练完成，做得很好",
        more: "再多一点", slow: "慢一点",
        partial: { range: "幅度不够", fast: "太快了，慢一点", hold: "在最高处多停一会儿", slow: "动作太慢了" }
      },
      msg: {
        below: "已计数，但未达目标 {t}", fast: "已计数 · 节奏偏快，请放慢", good: "很好！动作到位",
        partial: { range: "未计入：幅度不足", fast: "未计入：动作太快", hold: "未计入：到位后保持时间不够", slow: "未计入：动作超时" }
      },
      rules: {
        trunkLean: ["保持躯干直立，不要前倾或后仰借力", "身体保持直立"],
        leanBack: ["上身不要后仰", "上身不要后仰"],
        trunkSide: ["躯干不要侧倾", "身体不要歪"],
        shrug: ["放松肩膀，不要耸肩", "放松肩膀"],
        elbowStraight: ["手臂伸直", "手臂伸直"],
        abdTooHigh: ["外展超过约 120°，注意肩峰撞击，疼痛时降低高度", "不要举太高"],
        armsUneven: ["双臂同时、同高度举起", "两边一样高"],
        upperArmDrift: ["大臂贴紧身体，不要向前抬", "大臂贴紧身体"],
        shoulderLevel: ["双肩保持水平，只动头部", "肩膀放平"],
        thighLift: ["大腿贴住椅面，不要抬起", "大腿贴住椅子"],
        thighForward: ["大腿保持垂直，不要向前抬", "大腿保持垂直"],
        kneeTooDeep: ["下蹲过深（膝 < 70°），可能加重膝关节负担", "蹲浅一点"],
        kneeStraight: ["膝盖保持伸直", "膝盖伸直"],
        hipHyperext: ["臀部抬得过高，腰部过度反弓", "臀部放低一点"],
        legForward: ["腿向正侧方抬起，不要向前", "向正侧方抬腿"]
      },
      fb: { noPerson: "未检测到人体，请站到画面中央", partialBody: "请让身体完整入镜：{cam}", hold: "保持住 {a} / {b} 秒", out: "继续 → 目标", back: "缓慢还原", rest: "准备好，开始动作" },
      setOf: "第 {n}/{m} 组", preview: "预览 · 按「开始训练」计数", targetShort: "目标",
      sum: {
        title: "训练完成", reps: "完成次数", sets: "{n} 组", partials: "未计入次数", best: "最佳角度", avgPeak: "平均峰值角度",
        reach: "目标达成率", form: "动作质量分", time: "训练用时", hr: "平均心率", issue: "最常见问题",
        demoNote: "演示模式的数据不会计入记录。", saved: "已保存到数据中心，可在康复看板查看趋势。", notSaved: "本次没有完成计数的动作，未保存记录。",
        again: "再练一次", next: "下一个动作", dash: "查看康复看板"
      },
      test: {
        title: "30 秒坐站测试", desc: "在 30 秒内尽可能多地完成「站起-坐下」，双臂交叉抱于胸前。AI 自动计数，结果对照 CDC STEADI 年龄性别参考值。",
        age: "年龄", sex: "性别", f: "女", m: "男", start: "开始 30 秒测试", unit: "次", voiceDone: "测试结束，共 {n} 次",
        ageSex: "年龄 · 性别", threshold: "低于平均阈值", below: "低于同龄平均，跌倒风险增加", ok: "达到同龄平均水平",
        noNorm: "参考值适用于 60–94 岁", source: "参考：CDC STEADI《30-Second Chair Stand》低于平均分数线。结果仅用于筛查参考。",
        again: "重新测试", back: "返回评估"
      }
    },
    plans: {
      kicker: "REHAB PLANS", title: "病症康复方案",
      sub: "7 类常见病症，每类分前期、中期、后期三个阶段：动作、组数、次数与目标角度均已配置，点开即可 AI 跟练。",
      credit: "方案结构参考开源项目 MoonWave（MIT）。阶段与强度请在医生或康复治疗师指导下选择。",
      warning: "该方案强度较大，适合已基本康复、体能较好的用户，请确认身体状况并谨慎选择。",
      startStage: "按此阶段开始训练",
      stages: {
        early: { tag: "STAGE 1", title: "前期训练", audience: "面向较少接触康复训练、体能偏弱的用户，动作轻柔、幅度偏小" },
        mid: { tag: "STAGE 2", title: "中期训练", audience: "面向身体素质较好、有一定训练基础的用户，强度中等" },
        late: { tag: "STAGE 3", title: "后期训练", audience: "面向基本康复、体能较好的用户，强度较大" }
      }
    },
    library: { kicker: "EXERCISE LIBRARY", title: "康复动作库", sub: "14 个可被 AI 识别、计数与纠错的康复动作，含要点、禁忌、节奏与机位说明。", all: "全部", follow: "AI 跟练" },
    rom: {
      kicker: "RANGE OF MOTION", title: "AI 关节活动度测量",
      sub: "像量角器一样测量关节最大活动角度，并与 AAOS 正常参考值对比，追踪康复进展。",
      live: "实时角度", max: "本次最大", start: "开始测量", capture: "记录当前最大值", reset: "重置",
      measured: "测得角度", normal: "正常参考", side: "测量侧", waiting: "等待测量",
      howTo: "选择要测量的动作，按提示摆好机位，点击「开始测量」后缓慢做到最大幅度并保持 2 秒。",
      save: "保存结果", history: "历史记录（最近 6 次）",
      refTitle: "测量项目与正常参考值",
      refNote: "正常值参考美国骨科医师学会（AAOS）关节活动度标准；个体存在差异，结果仅供训练参考，不作诊断依据。",
      col: { move: "测量项目", normal: "正常范围", view: "机位", how: "测量方法" },
      how: {
        shoulder_flex: "侧对镜头，手臂伸直向前上举至最高", shoulder_abd: "面对镜头，手臂伸直从侧面上举至最高",
        elbow_flex: "大臂贴身，前臂尽量屈向肩部", hip_flex: "侧对镜头站立，屈膝向前抬大腿至最高",
        hip_abd: "面对镜头，直腿向侧方抬至最高", knee_flex: "侧对镜头站立，脚跟尽量向臀部屈膝", neck_tilt: "面对镜头，头向一侧肩膀倾斜至最大"
      },
      levels: ["正常范围", "轻度受限", "中度受限", "明显受限"],
      advice: [
        "活动度良好（≥ 正常值 90%），保持规律训练即可。",
        "轻度受限（75–90%），建议坚持活动度训练，循序渐进加大角度。",
        "中度受限（50–75%），建议按康复方案前期阶段训练，并咨询康复治疗师。",
        "明显受限（< 50%），请先由医生或治疗师评估原因后再制定训练计划。"
      ],
      ready: "准备，做到最大幅度后保持", voiceGo: "开始，缓慢做到最大幅度", voiceDone: "测量完成，{a} 度",
      measuring: "测量中：缓慢做到最大并保持 2 秒", idleHint: "摆好姿势后点击「开始测量」",
      demoNote: "演示模式的数据不会保存", saved: "已保存测量结果", noHist: "暂无历史记录"
    },
    assess: {
      kicker: "ASSESSMENT", title: "康复评估",
      sub: "用标准量表建立康复基线：日常生活能力（Barthel 指数）、疼痛评分与 30 秒坐站功能测试。",
      quick: "快速填写", presetAll: "全部自理", presetMid: "部分需帮助", presetClear: "清空",
      groupSelf: "自理能力（7 项）", groupMove: "移动能力（3 项）",
      note: "Barthel 指数（Mahoney & Barthel, 1965）；分级参照国家卫生行业标准 WS/T 431-2013。请按「实际能做到」而非「可能做到」评分。",
      scoreSelf: "自理得分", scoreMove: "移动得分", answered: "已完成",
      pending: "请完成全部 10 项评估后查看结果。", save: "保存评估", toPlans: "去选择康复方案", saved: "已保存", last: "上次结果",
      levels: ["无需依赖（100 分）", "轻度依赖（61–99 分）", "中度依赖（41–60 分）", "重度依赖（≤ 40 分）"],
      advice: [
        "日常生活完全自理。可按康复方案中后期进行功能与力量训练。",
        "日常生活基本自理，少部分需帮助。建议针对薄弱项目进行功能训练。",
        "日常生活需要较多帮助。训练时需家属陪同，以前期方案与安全为主。",
        "日常生活大部分依赖他人。请在专业康复人员指导下训练，居家注意防跌倒与压疮。"
      ],
      items: {
        feeding: { t: "进食", opts: ["独立完成 (10)", "需部分帮助 (5)", "完全依赖 (0)"] },
        bathing: { t: "洗澡", opts: ["独立完成 (5)", "需要帮助 (0)"] },
        grooming: { t: "修饰（洗脸刷牙梳头）", opts: ["独立完成 (5)", "需要帮助 (0)"] },
        dressing: { t: "穿衣", opts: ["独立完成 (10)", "需部分帮助 (5)", "完全依赖 (0)"] },
        bowels: { t: "大便控制", opts: ["可控制 (10)", "偶尔失控 (5)", "失禁 (0)"] },
        bladder: { t: "小便控制", opts: ["可控制 (10)", "偶尔失控 (5)", "失禁 (0)"] },
        toilet: { t: "如厕", opts: ["独立完成 (10)", "需部分帮助 (5)", "完全依赖 (0)"] },
        transfer: { t: "床椅转移", opts: ["独立完成 (15)", "少量帮助 (10)", "大量帮助 (5)", "完全依赖 (0)"] },
        mobility: { t: "平地行走 45 米", opts: ["独立行走 (15)", "需一人帮助 (10)", "独立使用轮椅 (5)", "不能移动 (0)"] },
        stairs: { t: "上下楼梯", opts: ["独立完成 (10)", "需要帮助 (5)", "不能完成 (0)"] }
      },
      painParts: ["肩部", "颈部", "腰背", "膝部", "髋部", "其他"],
      pain: {
        tag: "NRS 0–10", title: "疼痛评分", desc: "0 表示无痛，10 表示能想象的最剧烈疼痛。建议在训练前后各记录一次。",
        part: "疼痛部位", when: "记录时机", whens: ["训练前", "训练后", "训练后 2 小时", "日常"],
        rule: "「2 小时原则」：训练中疼痛不超过 3–4 分；若训练后 2 小时疼痛仍比训练前明显加重，下次应降低强度或幅度。",
        save: "记录疼痛评分", levels: ["无痛", "轻度疼痛", "中度疼痛", "重度疼痛"]
      },
      chair: {
        tag: "AI · 30s", title: "30 秒坐站测试", desc: "评估下肢力量与跌倒风险，AI 自动计数并对照 CDC STEADI 参考值。",
        steps: ["椅子靠墙放稳，坐在椅子中部，双脚平放", "双臂交叉抱于胸前", "听到「开始」后，30 秒内尽可能多次完全站起再坐下", "侧对摄像头，保证人和椅子完整入镜"],
        go: "开始 AI 测试"
      }
    },
    dashboard: {
      kicker: "MY REHAB DASHBOARD", title: "康复看板", sub: "所有数据来自你在本机完成的训练与评估，按时间范围查看趋势。",
      lastDays: "近 {n} 天", table: "数据表", loadSample: "加载示例数据", clearSample: "清除示例数据", sampleNote: "当前包含示例数据（演示用）",
      chartReps: "每日完成动作次数", chartRepsSub: "按天汇总的计数次数（不含未计入）",
      chartRom: "关节活动度 · 占正常值", chartRomSub: "所选时间内各项目最近一次测量，虚线为正常值 100%",
      chartPain: "疼痛评分 NRS", chartPainSub: "0 无痛 · 10 最痛",
      recent: "最近训练", assessTitle: "最近评估", chartHr: "实时心率",
      empty: "暂无训练记录", emptyRom: "暂无关节活动度测量", emptyPain: "暂无疼痛记录", emptyTrain: "这段时间还没有训练记录。", goTrain: "去训练",
      repsUnit: "次", sessions: "{n} 次训练", normalLine: "正常值", change: "变化",
      kpi: { sessions: "训练次数", reps: "完成动作次数", days: "训练天数", form: "平均动作质量", vsPrev: "较上一周期" },
      tiles: { adl: "日常生活能力 (Barthel)", pain: "最近疼痛评分", chair: "30 秒坐站", none: "尚未评估" }
    },
    data: {
      kicker: "DATA CENTER", title: "数据中心", sub: "训练、测量与评估记录的完整表格，可一键导出 CSV 交给医生或治疗师。",
      total: "全部记录", totalReps: "累计完成动作", days: "训练天数", exportAll: "导出全部 CSV",
      privacy: "所有记录仅保存在本机浏览器（localStorage），不会上传。清除浏览器数据会删除记录，请定期导出备份。",
      clear: "清空", confirm: "确定清空该类记录吗？此操作不可撤销。", empty: "暂无记录", time: "时间", sampleTag: "示例", videoTag: "视频",
      tables: { train: "训练记录", rom: "关节活动度", adl: "ADL 评估（Barthel）", pain: "疼痛记录", test: "功能测试", calc: "工具与提醒" },
      c: { type: "类型", exercise: "动作", reps: "次数（未计入）", best: "最佳角度", reach: "达标率", form: "质量分", duration: "时长", move: "项目", angle: "测得角度", normal: "正常值", pct: "占正常值", score: "得分", level: "分级", nrs: "疼痛评分", part: "部位", when: "时机", test: "测试", result: "结果", ageSex: "年龄 · 性别", judge: "判定", detail: "内容", value: "数值" }
    },
    health: {
      kicker: "HEART RATE", title: "训练心率监测",
      sub: "通过 Web Bluetooth 连接标准蓝牙心率设备（心率带、部分智能手表），训练时实时监测，超过上限自动提醒。",
      sim: "未连接心率设备", connect: "连接心率设备", disconnect: "断开", limit: "训练心率上限", setLimit: "去设置",
      sdnn: "SDNN（心率变异性）", rmssd: "RMSSD", rhr: "RR 均值心率", thTitle: "提醒规则",
      th: { tach: "持续 10 秒高于训练心率上限 {n} bpm", brady: "持续 10 秒低于 50 bpm", spike: "10 秒内心率骤升 ≥ 30 bpm", lowHRV: "心率变异性持续偏低（SDNN < 20 ms）", dis: "设备连接中断" },
      alerts: "提醒记录", noAlerts: "暂无提醒",
      tip: "需要 Chrome / Edge 等支持 Web Bluetooth 的浏览器，并通过 https 或 localhost 打开。服用 β 受体阻滞剂等影响心率的药物时，请以自觉疲劳程度（RPE）为准。",
      nConnected: "已连接", status: { ok: "正常", watch: "接近上限", danger: "超出上限" }, alarm: "提醒"
    },
    tools: {
      kicker: "REHAB TOOLKIT", title: "康复工具箱", sub: "训练强度与功能评估的常用小工具。",
      hr: {
        tag: "KARVONEN", t: "训练心率区间",
        d: "储备心率法：目标心率 = 静息心率 + (最大心率 − 静息心率) × 强度%。最大心率按 Tanaka 公式 208 − 0.7 × 年龄 估算。",
        age: "年龄", rest: "静息心率", level: "训练强度",
        levels: [["康复初期 40–50%", 40, 50], ["一般康复 50–60%", 50, 60], ["体能提升 60–70%", 60, 70], ["较高强度 70–80%", 70, 80]],
        note: "心脏病、高血压等患者的强度请遵医嘱；服用 β 受体阻滞剂者心率反应会降低，请改用 RPE 判断强度。",
        zone: "目标心率区间", max: "最大心率（Tanaka）", max220: "最大心率（220 − 年龄）", reserve: "储备心率",
        setLimit: "设为心率监测上限", setDone: "心率提醒上限已设为 {n} bpm"
      },
      tug: {
        tag: "TUG", t: "计时起立行走测试", d: "评估活动能力与跌倒风险。所用时间 ≥ 12 秒提示跌倒风险增加（CDC STEADI）。",
        steps: ["坐在有扶手的标准椅子上，背靠椅背", "听到「开始」后起立，以平常速度走到 3 米处的标记", "转身走回椅子并坐下", "从「开始」到臀部坐回椅面停止计时"],
        note: "可使用平时的助行器具；测试时旁边应有人保护。",
        time: "用时", start: "开始计时", stop: "停止", reset: "重置",
        idle: "由陪同者点击开始，同时发出「开始」口令。", running: "计时中……坐回椅子后点击停止",
        ok: "正常（< 12 秒）", risk: "跌倒风险增加（≥ 12 秒）",
        okAdvice: "活动能力良好，继续保持下肢力量与平衡训练。", riskAdvice: "建议进行防跌倒方案训练，并咨询医生或康复治疗师进一步评估。"
      },
      rpe: {
        tag: "BORG RPE 6–20", t: "自觉疲劳程度", d: "训练中「感觉有多累」的标准量表，适合无法用心率判断强度时使用。",
        scale: [[6, "完全不费力"], [7, "极其轻松"], [8, ""], [9, "很轻松"], [10, ""], [11, "轻松"], [12, ""], [13, "有点吃力"], [14, ""], [15, "吃力"], [16, ""], [17, "非常吃力"], [18, ""], [19, "极其吃力"], [20, "竭尽全力"]],
        your: "当前 RPE", idle: "训练中点选你此刻的感受。",
        levels: ["偏轻", "适宜（康复常用 11–13）", "偏高", "过高，请停止"],
        advice: ["强度偏轻，若无不适可略增加次数或幅度。", "强度适宜：能说话但略喘，适合大多数康复训练。", "强度偏高，仅在体能较好且经医生同意时进行，注意间歇休息。", "强度过高，请立即降低强度或停止，观察有无胸闷、头晕等不适。"],
        tip: "RPE × 10 ≈ 心率（仅适用于健康青年的粗略参考）"
      }
    },
    knowledge: {
      kicker: "KNOWLEDGE", title: "康复知识中心", sub: "安全居家康复的基本原则、分部位要点，以及如何用好 AI 训练。",
      domains: [
        { i: "shield", t: "康复训练基本原则", d: "安全第一、循序渐进、规律坚持、个体化", pts: ["从小幅度、少次数开始，每周小幅增加训练量", "疼痛监控：训练中不超过 3–4/10，2 小时内恢复", "少量多次优于偶尔大量（如每天 1–2 次）", "目标与强度应由医生或治疗师根据病情确定"] },
        { i: "shoulder", t: "肩部康复", d: "肩周炎、肩袖损伤、肩部术后", pts: ["早期以无痛范围内的活动度训练为主", "避免耸肩、躯干后仰等代偿动作", "外展时注意肩峰撞击，疼痛加重即减小幅度", "中后期逐步加入抗阻力量训练"] },
        { i: "knee", t: "膝与髋", d: "膝骨关节炎、膝 / 髋关节术后", pts: ["股四头肌是膝关节稳定的关键", "直腿抬高、坐位伸膝适合早期", "静蹲、坐站训练提升功能性力量", "关节置换术后请严格遵守活动角度限制"] },
        { i: "back", t: "腰背", d: "下背痛、腰肌劳损", pts: ["激活臀肌与核心可减轻腰椎负担", "臀桥抬至肩髋膝一线即可，避免过伸", "久坐每 30–60 分钟起身活动", "伴下肢放射痛、麻木时先就医评估"] },
        { i: "neck", t: "颈部", d: "颈椎病、颈肩僵硬", pts: ["动作缓慢柔和，不做快速甩头", "配合肩胛与肩部活动放松", "保持屏幕与视线平齐，减少低头", "出现头晕、手麻立即停止"] },
        { i: "balance", t: "防跌倒", d: "中老年平衡与下肢力量", pts: ["坐站、提踵、高抬腿提升下肢力量", "训练时身旁放置稳固椅子或靠墙", "30 秒坐站与 TUG 测试可定期自评", "居家移除地面杂物、增加夜间照明"] }
      ],
      guideTitle: "用好 AI 训练的 6 个步骤",
      guide: [
        { t: "准备空间", d: "清出约 2×2 米空地，光线充足，避免强烈逆光" },
        { t: "摆放摄像头", d: "按动作提示正面或侧面拍摄，需要的部位完整入镜（约 1.5–3 米）" },
        { t: "选择方案", d: "按病症与阶段选择方案，或在动作库中单独选择动作" },
        { t: "静止校准", d: "开始后先保持准备姿势 1–2 秒，系统自动记录你的静止角度" },
        { t: "跟练与纠错", d: "按语音节奏完成，注意角度条、目标线和纠错提示" },
        { t: "复盘与复评", d: "在看板查看趋势，定期复测关节活动度与功能评估" }
      ],
      redTitle: "出现以下情况，请立即停止训练并就医",
      red: ["胸痛、胸闷、心悸或呼吸困难", "头晕、眼前发黑、恶心或大汗", "突发剧烈疼痛，或疼痛持续加重且休息不缓解", "肢体新出现的麻木、无力或放射痛", "关节明显红肿热痛，或伤口渗液、发热"],
      quizTitle: "康复知识测验", quizDesc: "10 道题，涵盖疼痛监控、代偿动作、跌倒风险等要点。", quizGo: "开始测验"
    },
    quiz: {
      kicker: "QUIZ", title: "康复知识测验", sub: "10 道题，检验你对安全康复训练的了解。",
      start: "开始测验", progress: "进度", score: "得分", explain: "解析", next: "下一题",
      results: ["满分！你已掌握康复训练要点", "很好，再复习一下错题", "及格，建议阅读知识中心", "建议先阅读知识中心再练习"],
      done: "测验完成！错题解析如下。", restart: "再测一次", wrongTitle: "错题回顾", correct: "正确答案",
      questions: [
        { q: "康复训练中，可以接受的疼痛程度一般是？", opts: ["不能有任何感觉", "轻度不适（NRS ≤ 3–4），训练后 2 小时内缓解", "越痛效果越好", "疼到 8 分也要坚持"], a: 1, e: "常用「疼痛监控」原则：训练中疼痛不超过约 3–4/10，且训练后 2 小时内（或次日晨起）不比训练前明显加重。" },
        { q: "肩周炎康复早期的训练重点是？", opts: ["大重量力量训练", "在无痛范围内恢复关节活动度", "完全制动休息", "只做按摩"], a: 1, e: "早期以活动度训练为主，在无痛或微痛范围内逐步加大角度；中后期再加入抗阻训练。" },
        { q: "做肩关节前屈时，哪种代偿会让角度「看起来」更大？", opts: ["躯干后仰", "放慢速度", "侧对摄像头", "在顶点停留 1 秒"], a: 0, e: "躯干后仰、耸肩会把躯干的活动计入手臂抬高，掩盖真实的肩关节活动度，AI 会提示纠正。" },
        { q: "30 秒坐站测试主要评估什么？", opts: ["上肢力量", "下肢力量与耐力，与跌倒风险相关", "柔韧性", "肺功能"], a: 1, e: "30 秒内完成的坐站次数反映下肢力量与耐力，低于同龄平均提示跌倒风险增加（CDC STEADI）。" },
        { q: "臀桥训练时应避免？", opts: ["臀部发力", "腰部过度反弓", "在顶点停留 3 秒", "抬臀时呼气"], a: 1, e: "抬至肩、髋、膝成一条直线即可，继续上抬会造成腰椎过伸，急性腰痛期尤其要避免。" },
        { q: "Barthel 指数 100 分表示？", opts: ["完全依赖", "日常生活完全自理", "需要中度帮助", "需要卧床"], a: 1, e: "Barthel 指数满分 100 分为无需依赖；61–99 轻度、41–60 中度、≤ 40 为重度依赖。" },
        { q: "训练中出现哪种情况应立即停止并就医？", opts: ["肌肉轻微酸胀", "胸痛、呼吸困难或头晕", "微微出汗", "心率轻度升高"], a: 1, e: "胸痛、呼吸困难、头晕、突发剧痛、肢体新出现麻木无力等都是需要立即停止并就医的「红旗」信号。" },
        { q: "关于训练频率，更合理的是？", opts: ["每周一次、大量训练", "规律、少量多次、循序渐进", "疼痛一消失就停止", "只在疼痛时训练"], a: 1, e: "康复训练强调规律与循序渐进，少量多次比偶尔一次大量训练更安全有效。" },
        { q: "本平台的 AI 姿态识别在哪里运行？", opts: ["上传到云端服务器", "在本机浏览器内本地计算，画面不上传", "发送给治疗师", "需要专用硬件"], a: 1, e: "MediaPipe 模型随网站下载到本机，在浏览器中逐帧计算，画面不保存、不上传。" },
        { q: "靠墙静蹲时，膝关节一般屈曲到大约多少度即可？", opts: ["约 45°", "约 90°，以无痛为限", "越深越好", "完全蹲到底"], a: 1, e: "一般下蹲至膝关节约 90° 并保持数秒；骨质疏松或膝痛者应更浅，避免超过 90°。" }
      ]
    },
    tech: {
      title: "核心技术", sub: "姿态估计、关节角度、信号滤波、计数与纠错 —— 全部在你的浏览器中运行。",
      cards: [
        { tag: "POSE ESTIMATION", t: "33 点人体姿态估计", d: "基于 Google MediaPipe Pose Landmarker，在浏览器内以约 30 FPS 识别 33 个人体关键点，并输出以米为单位的 3D 世界坐标。" },
        { tag: "3D JOINT ANGLES", t: "3D 关节角度", d: "用世界坐标计算肩、肘、髋、膝、踝与颈部角度，不受拍摄角度影响；外展、侧屈等在躯干坐标系中分解。" },
        { tag: "ONE EURO FILTER", t: "自适应平滑滤波", d: "One Euro 滤波：静止时强平滑去抖动，快速运动时低延迟跟随，让计数与角度显示稳定。" },
        { tag: "REP STATE MACHINE", t: "滞回计数状态机", d: "静止 → 运动 → 返回三段状态 + 滞回阈值，自动校准静止角；幅度不足、过快、保持不够会记为未计入。" },
        { tag: "FORM RULES", t: "规则化动作纠错", d: "针对每个动作检测耸肩、躯干代偿、膝过度屈曲、腰部过伸等 15 类问题，并以语音即时提醒。" },
        { tag: "PRIVACY", t: "本地隐私计算", d: "模型与运行库随网站离线打包，画面只在本机内存中处理，不上传、不录像；记录仅保存在本机浏览器。" }
      ],
      pipeTitle: "从摄像头画面到训练反馈",
      pipe: [
        { t: "摄像头画面", d: "本机采集，不上传" }, { t: "姿态估计", d: "MediaPipe 33 点" }, { t: "角度与特征", d: "3D 关节角、躯干姿态" },
        { t: "计数与纠错", d: "状态机 + 规则" }, { t: "语音与记录", d: "实时反馈、看板趋势" }
      ],
      filterTitle: "为什么需要滤波", filterSub: "同一段带逐帧抖动和偶发跳变的关节角度信号（灰线为真实动作），下图是本站所用 One Euro 滤波器的实时运算结果。",
      filterBefore: "原始角度（逐帧检测抖动）", filterAfter: "One Euro 滤波后",
      creditTitle: "开源致谢", col: ["项目", "用途", "许可", "说明"],
      credits: [
        { n: "MediaPipe Tasks Vision (Google)", u: "33 点姿态估计模型与运行库", l: "Apache-2.0", d: "随站点离线打包" },
        { n: "MoonWave (changmengyue, Soul965)", u: "康复动作要点、禁忌与病症三阶段方案结构", l: "MIT", d: "内容改编" },
        { n: "PostureVision (Akshara Kumari)", u: "One Euro 滤波、StableFlag、滞回计数状态机", l: "MIT", d: "代码改编" },
        { n: "SafePulse-K 安脉", u: "网站框架、设计系统、心率监测引擎", l: "—", d: "本项目前作" }
      ],
      creditNote: "完整许可文本见 assets/vendor/THIRD_PARTY_LICENSES.txt"
    },
    contact: {
      title: "联系我们", sub: "欢迎康复治疗师、医生与使用者提出建议。",
      formName: "姓名", formRole: "身份 / 机构（可选）", formEmail: "邮箱（可选）", formMsg: "建议或问题", formSend: "提交反馈",
      formNote: "演示站点未接入后台，反馈将保存在本机浏览器中。", formNeed: "请填写姓名和内容", formSaved: "已保存在本机（演示站点未接入后台）",
      infoTitle: "关于本平台",
      info: [
        { t: "项目定位", d: "基于浏览器 AI 姿态识别的居家康复训练辅助平台" },
        { t: "数据隐私", d: "画面本地计算不上传，记录只保存在本机" },
        { t: "开源致谢", d: "MediaPipe · MoonWave · PostureVision（详见核心技术页）" },
        { t: "适用人群", d: "居家康复训练者、康复治疗师随访、中老年功能锻炼" }
      ],
      aboutTitle: "RehabPulse 康脉",
      aboutDesc: "康脉沿用 SafePulse-K 安脉 的技术框架，把浏览器端 AI 视觉从「工业安全」带到「居家康复」：让每一次训练都可量化、可纠错、可追踪。"
    },
    footer: {
      desc: "AI 看懂每一个动作 —— 浏览器端姿态识别的居家康复训练平台。",
      cols: ["训练", "评估与数据", "资源"],
      bottom: "© 2026 RehabPulse 康脉 · 非医疗器械，仅供康复训练辅助 · AI: MediaPipe Pose · 方案: MoonWave (MIT) · 计数: PostureVision (MIT)"
    }
  },

  en: {
    meta: { title: "RehabPulse | AI Rehabilitation Training Platform", desc: "Browser-based AI pose tracking for home rehab: live joint angles, automatic rep counting, form correction, range-of-motion measurement and assessments — your data stays on your device." },
    brand: "RehabPulse", brandTag: "AI REHAB TRAINING PLATFORM",
    nav: { home: "Home", train: "AI Training", plans: "Plans", rom: "Range of Motion", assess: "Assessment", dashboard: "Dashboard", more: "More", library: "Exercise Library", health: "Heart Rate", data: "Data Center", tools: "Toolkit", knowledge: "Knowledge", quiz: "Quiz", tech: "Technology", contact: "Contact" },
    common: { go: "Open", disclaimer: "RehabPulse is a training aid, not a medical device, and does not replace diagnosis or prescription by a doctor or physiotherapist. If pain worsens or you feel dizzy or get chest discomfort, stop and seek medical care." },
    parts: { upper: "Shoulder & arm", neck: "Neck", knee: "Knee", hip: "Hip & back", ankle: "Ankle", balance: "Balance & function" },
    ai: { idle: "AI not started", loading: "Loading AI model…", ready: "AI ready", failed: "AI failed to load", needServer: "Open via a local server" },
    home: {
      kicker: "AI REHABILITATION PLATFORM",
      t1: "AI that understands every move", t2: "so you rehab right — and enough",
      sub: "In-browser AI pose tracking × joint-angle measurement × staged condition plans. Turn on your camera and train at home with live rep counting, form correction and voice cues — your data never leaves your device.",
      cta1: "Start AI training", cta2: "Choose a plan", cta3: "Measure range of motion", cta4: "Assessment",
      heroLabel: "POSE · 33 KEYPOINTS · LIVE ANGLE", heroTarget: "TARGET",
      badges: ["No install · runs in the browser", "Camera / demo / video sources", "中文 · English · 한국어", "Works offline (PWA)"],
      metric: [
        { v: 33, suffix: "", label: "body keypoints tracked live" },
        { v: 14, suffix: "", label: "rehab exercises with AI counting" },
        { v: 7, suffix: "×3", label: "conditions × three stages" },
        { v: 0, suffix: "", label: "video uploads — all on-device" }
      ],
      interactTitle: "Home rehab, end to end",
      interact: [
        { r: "train", i: "pose", t: "AI Training", d: "Live skeleton, joint angles, auto counting and voice correction" },
        { r: "plans", i: "plan", t: "Condition Plans", d: "7 common conditions × early / middle / late stages" },
        { r: "rom", i: "rom", t: "Range of Motion", d: "An AI goniometer compared against AAOS normal values" },
        { r: "assess", i: "assess", t: "Assessment", d: "Barthel ADL, pain score and the 30-second chair stand" },
        { r: "dashboard", i: "dash", t: "Dashboard", d: "Training volume, mobility and pain trends at a glance" },
        { r: "health", i: "heart", t: "Heart Rate", d: "Connect a Bluetooth HR device and get alerts above your limit" }
      ],
      flowTitle: "A closed loop: assess → train → reassess",
      flow: [
        { t: "Assess", d: "Barthel, pain, ROM and function tests set your baseline" },
        { t: "Choose a plan", d: "Exercises, sets and target angles for your condition and stage" },
        { t: "Train with AI", d: "Live counting, correction and voice reminders via camera" },
        { t: "Record", d: "Every session gets a form score and on-target rate" },
        { t: "Reassess", d: "Review trends and adjust with your doctor or therapist" }
      ],
      privacy: "The AI model runs locally in your browser: camera frames are never uploaded or recorded, and records are stored only on this device — export or delete them any time.",
      privacyCta: "How it works",
      faqTitle: "FAQ",
      faq: [
        { q: "What do I need?", a: "A computer or phone with a camera and a recent Chrome, Edge or Safari. No camera? Use Demo mode to try the full flow." },
        { q: "Is my video uploaded?", a: "No. The pose model downloads with the site and runs inside your browser; frames are analysed in memory one by one and never saved or uploaded." },
        { q: "How accurate is the counting?", a: "Counting uses 3D joint angles and a hysteresis state machine, and is reliable with good lighting and the target body part fully in frame. Baggy clothes, occlusion and backlight reduce accuracy — follow each exercise's camera tip." },
        { q: "Can it replace my doctor or therapist?", a: "No. RehabPulse is a training aid, not a medical device. Follow medical advice on plan, stage and intensity, and stop if you feel unusual pain or discomfort." },
        { q: "Why does AI training take a moment the first time?", a: "The first run downloads about 20 MB of pose model and runtime. After that it's cached on your device, opens instantly and works offline." }
      ]
    },
    train: {
      kicker: "AI REHAB COACH", title: "AI Rehab Training",
      sub: "Pick an exercise → set up the camera → start. The AI tracks 33 keypoints, computes joint angles, counts reps and corrects your form in real time.",
      src: { camera: "Camera", demo: "Demo", video: "Video file" },
      meter: "Range (rest → target)", restPos: "Rest",
      exercise: "Exercise", side: "Side", sides: { auto: "Auto", L: "Left", R: "Right" },
      targetAngle: "Target angle", sets: "Sets", reps: "Reps per set", voiceLabel: "Voice coach",
      start: "Start training", pause: "Pause", resume: "Resume", end: "Finish", live: "Live data",
      st: { angle: "Angle", best: "Best", reach: "On target", form: "Form", partial: "Not counted", hr: "Heart rate" },
      views: { front: "Front view", side: "Side view" }, difficulty: "Difficulty", holdTag: "Hold {s} s",
      guide: { steps: "Key points", muscles: "Target muscles: ", caution: "Cautions", rhythm: "Tempo & breathing", camera: "Camera setup" },
      badge: { demo: "Demo body", video: "Video analysis" },
      statusDemo: "Demo mode · no camera needed — try counting and correction",
      ov: {
        loading: "Loading the AI model (about 20 MB the first time, then offline)…",
        needServer: "Please open the site through a local server (double-click 启动网站.bat). Opening the HTML file directly can't load the AI model.",
        denied: "Camera permission was denied. Allow the camera in the address bar and try again.", nocam: "No camera found.",
        busy: "The camera is in use by another app. Close it and try again.", insecure: "The camera needs https or localhost.",
        failed: "AI model failed to load", useDemo: "Use demo mode", paused: "Paused",
        getReady: "Get ready — hold your start position", rest: "Set {n}/{m} done · take a rest", skip: "Skip rest"
      },
      voice: {
        ready: "Get ready", go0: "Go", go: "Set {n}, go", setDone: "Set {n} done, take a rest", allDone: "Workout complete, well done",
        more: "A little further", slow: "Slow down",
        partial: { range: "Not far enough", fast: "Too fast, slow down", hold: "Hold a little longer at the top", slow: "Too slow" }
      },
      msg: {
        below: "Counted, but below the target {t}", fast: "Counted · a bit fast, slow down", good: "Great, full range!",
        partial: { range: "Not counted: not enough range", fast: "Not counted: too fast", hold: "Not counted: hold was too short", slow: "Not counted: took too long" }
      },
      rules: {
        trunkLean: ["Keep your trunk upright — don't lean to help", "Stay upright"],
        leanBack: ["Don't lean back", "Don't lean back"],
        trunkSide: ["Don't tilt your trunk sideways", "Stay straight"],
        shrug: ["Relax your shoulders — don't shrug", "Relax your shoulders"],
        elbowStraight: ["Keep your arm straight", "Straighten your arm"],
        abdTooHigh: ["Above ~120° — watch for impingement; lower it if it hurts", "Not so high"],
        armsUneven: ["Raise both arms together, to the same height", "Keep them even"],
        upperArmDrift: ["Keep your upper arm against your side", "Elbow in"],
        shoulderLevel: ["Keep your shoulders level — move only your head", "Shoulders level"],
        thighLift: ["Keep your thigh on the chair", "Thigh down"],
        thighForward: ["Keep your thigh vertical", "Thigh vertical"],
        kneeTooDeep: ["Too deep (knee < 70°) — this can overload the knee", "Not so deep"],
        kneeStraight: ["Keep your knee straight", "Knee straight"],
        hipHyperext: ["Hips too high — your lower back is over-arching", "Hips a little lower"],
        legForward: ["Lift the leg straight out to the side, not forward", "Straight to the side"]
      },
      fb: { noPerson: "No person detected — step into the centre of the frame", partialBody: "Get your whole body in frame: {cam}", hold: "Hold {a} / {b} s", out: "Keep going → target", back: "Return slowly", rest: "Ready — start the movement" },
      setOf: "Set {n}/{m}", preview: "Preview · press Start to count", targetShort: "target",
      sum: {
        title: "Session complete", reps: "Reps", sets: "{n} sets", partials: "Not counted", best: "Best angle", avgPeak: "Average peak",
        reach: "On-target rate", form: "Form score", time: "Time", hr: "Average heart rate", issue: "Most common issue",
        demoNote: "Demo-mode data isn't saved.", saved: "Saved to the Data Center — see trends on the Dashboard.", notSaved: "No counted reps, so nothing was saved.",
        again: "Train again", next: "Next exercise", dash: "Open dashboard"
      },
      test: {
        title: "30-Second Chair Stand", desc: "Stand up and sit down as many times as you can in 30 seconds, arms crossed over your chest. The AI counts and compares with CDC STEADI norms for your age and sex.",
        age: "Age", sex: "Sex", f: "Female", m: "Male", start: "Start 30-second test", unit: "stands", voiceDone: "Time's up, {n} stands",
        ageSex: "Age · sex", threshold: "Below-average threshold", below: "Below average for age — higher fall risk", ok: "Average or better for age",
        noNorm: "Norms apply to ages 60–94", source: "Reference: CDC STEADI 30-Second Chair Stand below-average scores. For screening only.",
        again: "Test again", back: "Back to assessment"
      }
    },
    plans: {
      kicker: "REHAB PLANS", title: "Condition Plans",
      sub: "7 common conditions, each in early, middle and late stages, with exercises, sets, reps and target angles ready to train with AI.",
      credit: "Plan structure adapted from the open-source project MoonWave (MIT). Choose the stage and intensity with your doctor or physiotherapist.",
      warning: "This plan is demanding. It suits people who are largely recovered and fit — check your condition and choose carefully.",
      startStage: "Start this stage",
      stages: {
        early: { tag: "STAGE 1", title: "Early stage", audience: "For people new to rehab exercise or with low fitness: gentle movements, smaller range" },
        mid: { tag: "STAGE 2", title: "Middle stage", audience: "For people with reasonable fitness and some training experience: moderate intensity" },
        late: { tag: "STAGE 3", title: "Late stage", audience: "For people who are largely recovered and fit: higher intensity" }
      }
    },
    library: { kicker: "EXERCISE LIBRARY", title: "Exercise Library", sub: "14 rehab exercises the AI can recognise, count and correct — with key points, cautions, tempo and camera setup.", all: "All", follow: "Train with AI" },
    rom: {
      kicker: "RANGE OF MOTION", title: "AI Range-of-Motion Measurement",
      sub: "Measure a joint's maximum angle like a goniometer, compare it with AAOS normal values and track your progress.",
      live: "Live angle", max: "Max this time", start: "Start measuring", capture: "Record current max", reset: "Reset",
      measured: "Measured", normal: "Normal", side: "Side", waiting: "Waiting",
      howTo: "Choose a movement, set up the camera as shown, press Start, then slowly move to your maximum and hold for 2 seconds.",
      save: "Save result", history: "History (last 6)",
      refTitle: "Movements and normal values",
      refNote: "Normal values follow the American Academy of Orthopaedic Surgeons (AAOS) range-of-motion reference. People differ — results guide training and are not a diagnosis.",
      col: { move: "Movement", normal: "Normal range", view: "Camera", how: "How to measure" },
      how: {
        shoulder_flex: "Side-on; raise the straight arm forward and up as high as you can", shoulder_abd: "Facing the camera; raise the straight arm out to the side as high as you can",
        elbow_flex: "Upper arm against your side; bend the forearm towards your shoulder", hip_flex: "Side-on, standing; bend the knee and lift the thigh as high as you can",
        hip_abd: "Facing the camera; lift the straight leg out to the side", knee_flex: "Side-on, standing; bend the knee to bring the heel towards your buttock", neck_tilt: "Facing the camera; tilt your head towards one shoulder as far as you can"
      },
      levels: ["Normal", "Mildly limited", "Moderately limited", "Markedly limited"],
      advice: [
        "Good range (≥ 90% of normal). Keep training regularly.",
        "Mildly limited (75–90%). Keep up mobility work and increase the angle gradually.",
        "Moderately limited (50–75%). Follow an early-stage plan and consult a physiotherapist.",
        "Markedly limited (< 50%). Have a doctor or therapist assess the cause before planning training."
      ],
      ready: "Get ready — move to your max and hold", voiceGo: "Go — slowly move to your maximum", voiceDone: "Done, {a} degrees",
      measuring: "Measuring: move slowly to your max and hold 2 s", idleHint: "Get into position, then press Start measuring",
      demoNote: "Demo-mode results aren't saved", saved: "Result saved", noHist: "No history yet"
    },
    assess: {
      kicker: "ASSESSMENT", title: "Rehab Assessment",
      sub: "Set your baseline with standard scales: activities of daily living (Barthel Index), pain score and the 30-second chair stand.",
      quick: "Quick fill", presetAll: "Fully independent", presetMid: "Needs some help", presetClear: "Clear",
      groupSelf: "Self-care (7 items)", groupMove: "Mobility (3 items)",
      note: "Barthel Index (Mahoney & Barthel, 1965); grading follows China's health industry standard WS/T 431-2013. Score what the person actually does, not what they might do.",
      scoreSelf: "Self-care", scoreMove: "Mobility", answered: "Answered",
      pending: "Complete all 10 items to see the result.", save: "Save assessment", toPlans: "Choose a plan", saved: "Saved", last: "Last result",
      levels: ["Independent (100)", "Mild dependence (61–99)", "Moderate dependence (41–60)", "Severe dependence (≤ 40)"],
      advice: [
        "Fully independent in daily living. Middle- or late-stage function and strength training is suitable.",
        "Mostly independent, needs help with a few tasks. Focus training on the weaker items.",
        "Needs considerable help. Train with a family member present, mainly early-stage plans and safety.",
        "Largely dependent on others. Train under professional guidance; at home, prevent falls and pressure sores."
      ],
      items: {
        feeding: { t: "Feeding", opts: ["Independent (10)", "Needs some help (5)", "Dependent (0)"] },
        bathing: { t: "Bathing", opts: ["Independent (5)", "Needs help (0)"] },
        grooming: { t: "Grooming (face, teeth, hair)", opts: ["Independent (5)", "Needs help (0)"] },
        dressing: { t: "Dressing", opts: ["Independent (10)", "Needs some help (5)", "Dependent (0)"] },
        bowels: { t: "Bowels", opts: ["Continent (10)", "Occasional accident (5)", "Incontinent (0)"] },
        bladder: { t: "Bladder", opts: ["Continent (10)", "Occasional accident (5)", "Incontinent (0)"] },
        toilet: { t: "Toilet use", opts: ["Independent (10)", "Needs some help (5)", "Dependent (0)"] },
        transfer: { t: "Bed–chair transfer", opts: ["Independent (15)", "Minor help (10)", "Major help (5)", "Unable (0)"] },
        mobility: { t: "Walking 45 m on level ground", opts: ["Independent (15)", "With one person's help (10)", "Wheelchair independent (5)", "Immobile (0)"] },
        stairs: { t: "Stairs", opts: ["Independent (10)", "Needs help (5)", "Unable (0)"] }
      },
      painParts: ["Shoulder", "Neck", "Back", "Knee", "Hip", "Other"],
      pain: {
        tag: "NRS 0–10", title: "Pain Score", desc: "0 means no pain, 10 the worst pain imaginable. Record it before and after training.",
        part: "Where", when: "When", whens: ["Before training", "After training", "2 h after training", "Everyday"],
        rule: "The 2-hour rule: pain during exercise should stay at 3–4 or below; if pain 2 hours after training is clearly worse than before, reduce intensity or range next time.",
        save: "Record pain score", levels: ["No pain", "Mild", "Moderate", "Severe"]
      },
      chair: {
        tag: "AI · 30s", title: "30-Second Chair Stand", desc: "Assesses leg strength and fall risk. The AI counts and compares with CDC STEADI norms.",
        steps: ["Put the chair against a wall; sit in the middle with feet flat", "Cross your arms over your chest", "On “go”, fully stand up and sit down as many times as you can in 30 s", "Stand side-on to the camera with you and the chair in frame"],
        go: "Start AI test"
      }
    },
    dashboard: {
      kicker: "MY REHAB DASHBOARD", title: "Rehab Dashboard", sub: "Everything here comes from the training and assessments you completed on this device. Choose a time range to see trends.",
      lastDays: "Last {n} days", table: "Data table", loadSample: "Load sample data", clearSample: "Clear sample data", sampleNote: "Includes sample data (for demos)",
      chartReps: "Reps completed per day", chartRepsSub: "Counted reps per day (not-counted excluded)",
      chartRom: "Range of motion · % of normal", chartRomSub: "Latest measurement per movement in the range; dashed line = normal (100%)",
      chartPain: "Pain score (NRS)", chartPainSub: "0 no pain · 10 worst",
      recent: "Recent sessions", assessTitle: "Latest assessments", chartHr: "Live heart rate",
      empty: "No training yet", emptyRom: "No range-of-motion measurements", emptyPain: "No pain records", emptyTrain: "No training in this period yet.", goTrain: "Start training",
      repsUnit: "reps", sessions: "{n} sessions", normalLine: "Normal", change: "change",
      kpi: { sessions: "Sessions", reps: "Reps completed", days: "Training days", form: "Average form", vsPrev: "vs previous period" },
      tiles: { adl: "Daily living (Barthel)", pain: "Latest pain score", chair: "30-s chair stand", none: "Not assessed yet" }
    },
    data: {
      kicker: "DATA CENTER", title: "Data Center", sub: "Full tables of your training, measurements and assessments — export a CSV for your doctor or physiotherapist in one click.",
      total: "All records", totalReps: "Total reps", days: "Training days", exportAll: "Export all as CSV",
      privacy: "All records are stored only in this browser (localStorage) and never uploaded. Clearing browser data deletes them — export a backup regularly.",
      clear: "Clear", confirm: "Clear all records of this type? This can't be undone.", empty: "No records", time: "Time", sampleTag: "sample", videoTag: "video",
      tables: { train: "Training sessions", rom: "Range of motion", adl: "ADL (Barthel)", pain: "Pain scores", test: "Function tests", calc: "Tools & alerts" },
      c: { type: "Type", exercise: "Exercise", reps: "Reps (not counted)", best: "Best angle", reach: "On target", form: "Form", duration: "Duration", move: "Movement", angle: "Measured", normal: "Normal", pct: "% of normal", score: "Score", level: "Grade", nrs: "Pain", part: "Where", when: "When", test: "Test", result: "Result", ageSex: "Age · sex", judge: "Outcome", detail: "Detail", value: "Value" }
    },
    health: {
      kicker: "HEART RATE", title: "Training Heart Rate",
      sub: "Connect a standard Bluetooth heart-rate device (chest strap or some smartwatches) via Web Bluetooth to monitor your heart rate while training, with alerts above your limit.",
      sim: "No heart-rate device connected", connect: "Connect device", disconnect: "Disconnect", limit: "Training HR limit", setLimit: "Set it",
      sdnn: "SDNN (HRV)", rmssd: "RMSSD", rhr: "Mean HR from RR", thTitle: "Alert rules",
      th: { tach: "Above your training limit {n} bpm for 10 s", brady: "Below 50 bpm for 10 s", spike: "Rise of ≥ 30 bpm within 10 s", lowHRV: "Persistently low HRV (SDNN < 20 ms)", dis: "Device disconnected" },
      alerts: "Alerts", noAlerts: "No alerts",
      tip: "Requires a browser with Web Bluetooth (Chrome / Edge) over https or localhost. If you take beta-blockers or other medicines that affect heart rate, judge intensity by perceived exertion (RPE) instead.",
      nConnected: "Connected", status: { ok: "Normal", watch: "Near limit", danger: "Above limit" }, alarm: "Alert"
    },
    tools: {
      kicker: "REHAB TOOLKIT", title: "Rehab Toolkit", sub: "Handy tools for training intensity and functional assessment.",
      hr: {
        tag: "KARVONEN", t: "Training Heart-Rate Zone",
        d: "Heart-rate reserve method: target = resting HR + (max HR − resting HR) × intensity %. Max HR is estimated with the Tanaka formula 208 − 0.7 × age.",
        age: "Age", rest: "Resting heart rate", level: "Intensity",
        levels: [["Early rehab 40–50%", 40, 50], ["General rehab 50–60%", 50, 60], ["Conditioning 60–70%", 60, 70], ["Higher 70–80%", 70, 80]],
        note: "With heart disease or hypertension, follow your doctor's advice on intensity. Beta-blockers blunt the heart-rate response — use RPE instead.",
        zone: "Target zone", max: "Max HR (Tanaka)", max220: "Max HR (220 − age)", reserve: "Heart-rate reserve",
        setLimit: "Use as HR alert limit", setDone: "HR alert limit set to {n} bpm"
      },
      tug: {
        tag: "TUG", t: "Timed Up and Go", d: "Assesses mobility and fall risk. Taking 12 seconds or more suggests a higher fall risk (CDC STEADI).",
        steps: ["Sit in a standard armchair with your back against it", "On “go”, stand up and walk at your usual pace to a mark 3 m away", "Turn, walk back to the chair and sit down", "Stop timing when you're seated again"],
        note: "Use your usual walking aid. Someone should stay beside you during the test.",
        time: "Time", start: "Start", stop: "Stop", reset: "Reset",
        idle: "A helper presses Start while saying “go”.", running: "Timing… press Stop once seated",
        ok: "Normal (< 12 s)", risk: "Higher fall risk (≥ 12 s)",
        okAdvice: "Good mobility — keep up leg strength and balance training.", riskAdvice: "Consider the fall-prevention plan and ask a doctor or physiotherapist for a fuller assessment."
      },
      rpe: {
        tag: "BORG RPE 6–20", t: "Rating of Perceived Exertion", d: "A standard scale for how hard exercise feels — useful when heart rate isn't a reliable guide.",
        scale: [[6, "No exertion at all"], [7, "Extremely light"], [8, ""], [9, "Very light"], [10, ""], [11, "Light"], [12, ""], [13, "Somewhat hard"], [14, ""], [15, "Hard"], [16, ""], [17, "Very hard"], [18, ""], [19, "Extremely hard"], [20, "Maximal exertion"]],
        your: "Your RPE", idle: "During training, tap how you feel right now.",
        levels: ["Light", "Right (rehab usually 11–13)", "High", "Too high — stop"],
        advice: ["Fairly light. If you feel fine, add a few reps or a bit more range.", "About right: you can talk but are slightly out of breath — suits most rehab training.", "High. Only if you're fit and your doctor agrees; take rest breaks.", "Too high. Reduce intensity or stop now and watch for chest tightness or dizziness."],
        tip: "RPE × 10 ≈ heart rate (rough guide for healthy young adults only)"
      }
    },
    knowledge: {
      kicker: "KNOWLEDGE", title: "Rehab Knowledge", sub: "Principles of safe home rehab, key points by body area, and how to get the best from AI training.",
      domains: [
        { i: "shield", t: "Core principles", d: "Safety first, gradual progression, consistency, individualisation", pts: ["Start with small ranges and few reps; increase gradually week by week", "Monitor pain: no more than 3–4/10 during exercise, settling within 2 hours", "Little and often beats occasional big sessions (e.g. 1–2 times a day)", "Goals and intensity should be set by a doctor or therapist for your condition"] },
        { i: "shoulder", t: "Shoulder rehab", d: "Frozen shoulder, rotator-cuff injury, after shoulder surgery", pts: ["Early on, focus on pain-free range-of-motion work", "Avoid compensations such as shrugging or leaning back", "Watch for impingement in abduction; lower the arm if pain increases", "Add resistance training in the middle and late stages"] },
        { i: "knee", t: "Knee & hip", d: "Knee osteoarthritis, after knee or hip surgery", pts: ["The quadriceps are key to knee stability", "Straight leg raises and seated knee extensions suit the early stage", "Wall squats and sit-to-stands build functional strength", "After joint replacement, strictly follow movement limits"] },
        { i: "back", t: "Low back", d: "Low back pain, lumbar strain", pts: ["Activating glutes and core reduces load on the lumbar spine", "In a bridge, lift to a shoulder–hip–knee line; don't over-arch", "Get up and move every 30–60 minutes when sitting", "With pain radiating down the leg or numbness, see a doctor first"] },
        { i: "neck", t: "Neck", d: "Cervical spondylosis, stiff neck and shoulders", pts: ["Move slowly and gently — no quick head movements", "Combine with shoulder-blade and shoulder mobility", "Keep screens at eye level to reduce looking down", "Stop at once if you feel dizzy or get hand numbness"] },
        { i: "balance", t: "Fall prevention", d: "Balance and leg strength in older adults", pts: ["Sit-to-stands, heel raises and marching build leg strength", "Keep a sturdy chair or wall beside you while training", "Use the 30-second chair stand and TUG tests for regular self-checks", "At home, clear floor clutter and add night lighting"] }
      ],
      guideTitle: "6 steps to get the best from AI training",
      guide: [
        { t: "Prepare the space", d: "Clear about 2 × 2 m, with good light and no strong backlight" },
        { t: "Place the camera", d: "Front or side as each exercise says, with the needed body parts fully in frame (about 1.5–3 m away)" },
        { t: "Choose a plan", d: "Pick a plan for your condition and stage, or a single exercise from the library" },
        { t: "Calibrate at rest", d: "After starting, hold your start position for 1–2 s so the system learns your rest angle" },
        { t: "Follow and correct", d: "Move with the voice tempo and watch the range bar, target line and correction tips" },
        { t: "Review and reassess", d: "Check trends on the dashboard and remeasure mobility and function regularly" }
      ],
      redTitle: "Stop training and seek medical care if you have",
      red: ["Chest pain, chest tightness, palpitations or shortness of breath", "Dizziness, blackouts, nausea or heavy sweating", "Sudden severe pain, or pain that keeps getting worse and doesn't ease with rest", "New numbness, weakness or radiating pain in a limb", "A joint that is clearly red, swollen, hot and painful, a wound that oozes, or fever"],
      quizTitle: "Test your rehab knowledge", quizDesc: "10 questions on pain monitoring, compensation, fall risk and more.", quizGo: "Take the quiz"
    },
    quiz: {
      kicker: "QUIZ", title: "Rehab Knowledge Quiz", sub: "10 questions to check what you know about safe rehab exercise.",
      start: "Start quiz", progress: "Progress", score: "Score", explain: "Explanation", next: "Next",
      results: ["Perfect! You know the essentials of rehab training", "Great — just review the ones you missed", "Pass — reading the Knowledge page will help", "Read the Knowledge page first, then try again"],
      done: "Quiz complete! Review the explanations below.", restart: "Try again", wrongTitle: "Review", correct: "Correct answer",
      questions: [
        { q: "During rehab exercise, how much pain is generally acceptable?", opts: ["None at all", "Mild discomfort (NRS ≤ 3–4) that settles within 2 hours", "The more it hurts, the better", "Keep going even at 8/10"], a: 1, e: "A common pain-monitoring rule: pain during exercise stays at about 3–4/10 or below and is not clearly worse 2 hours later (or the next morning) than before." },
        { q: "What is the focus early in frozen-shoulder rehab?", opts: ["Heavy strength training", "Restoring range of motion within a pain-free range", "Complete rest and immobilisation", "Massage only"], a: 1, e: "Early on, range-of-motion work dominates, increasing the angle within a pain-free or mildly uncomfortable range; resistance training comes later." },
        { q: "In shoulder flexion, which compensation makes the angle look bigger?", opts: ["Leaning the trunk back", "Moving more slowly", "Standing side-on to the camera", "Holding 1 s at the top"], a: 0, e: "Leaning back or shrugging adds trunk movement to the arm raise and hides the true shoulder range — the AI flags it." },
        { q: "What does the 30-second chair stand mainly assess?", opts: ["Arm strength", "Leg strength and endurance, linked to fall risk", "Flexibility", "Lung function"], a: 1, e: "The number of stands in 30 seconds reflects leg strength and endurance; below average for age suggests a higher fall risk (CDC STEADI)." },
        { q: "What should you avoid in a glute bridge?", opts: ["Using your glutes", "Over-arching your lower back", "Holding 3 s at the top", "Breathing out as you lift"], a: 1, e: "Lift until shoulders, hips and knees form a line; going higher over-extends the lumbar spine, especially risky during acute back pain." },
        { q: "What does a Barthel Index score of 100 mean?", opts: ["Fully dependent", "Fully independent in daily living", "Needs moderate help", "Bed-bound"], a: 1, e: "100 means independent; 61–99 mild, 41–60 moderate and ≤ 40 severe dependence." },
        { q: "Which sign means stop training and seek medical care immediately?", opts: ["Mild muscle soreness", "Chest pain, shortness of breath or dizziness", "Light sweating", "A slightly higher heart rate"], a: 1, e: "Chest pain, breathlessness, dizziness, sudden severe pain and new numbness or weakness are red flags — stop and seek care." },
        { q: "Which training frequency is more sensible?", opts: ["Once a week, a lot at once", "Regular, little and often, progressing gradually", "Stop as soon as the pain goes", "Only train when it hurts"], a: 1, e: "Rehab favours consistency and gradual progression; little and often is safer and more effective than occasional big sessions." },
        { q: "Where does this platform's AI pose tracking run?", opts: ["Uploaded to a cloud server", "Locally in your browser — frames are never uploaded", "Sent to a therapist", "On special hardware"], a: 1, e: "The MediaPipe model downloads with the site and runs frame by frame in your browser; frames are never saved or uploaded." },
        { q: "In a wall squat, roughly how far should the knees usually bend?", opts: ["About 45°", "About 90°, staying pain-free", "As deep as possible", "All the way down"], a: 1, e: "Usually squat to about 90° at the knee and hold a few seconds; with osteoporosis or knee pain go shallower and avoid passing 90°." }
      ]
    },
    tech: {
      title: "Core Technology", sub: "Pose estimation, joint angles, signal filtering, counting and correction — all running in your browser.",
      cards: [
        { tag: "POSE ESTIMATION", t: "33-point pose estimation", d: "Google MediaPipe Pose Landmarker finds 33 body keypoints at about 30 FPS in the browser and outputs 3D world coordinates in metres." },
        { tag: "3D JOINT ANGLES", t: "3D joint angles", d: "Shoulder, elbow, hip, knee, ankle and neck angles come from world coordinates, so they don't depend on camera angle; abduction and side bending are resolved in a trunk frame." },
        { tag: "ONE EURO FILTER", t: "Adaptive smoothing", d: "The One Euro filter smooths hard when you're still and follows with low lag when you move fast, keeping counts and angle readouts steady." },
        { tag: "REP STATE MACHINE", t: "Hysteresis rep counter", d: "Rest → out → back states with hysteresis thresholds and automatic rest-angle calibration; reps short on range, too fast or not held long enough are logged as not counted." },
        { tag: "FORM RULES", t: "Rule-based form correction", d: "Each exercise checks for problems like shrugging, trunk compensation, knees bending too deep or the back over-arching — 15 rules in all — with instant voice reminders." },
        { tag: "PRIVACY", t: "On-device privacy", d: "The model and runtime ship with the site. Frames are processed only in this device's memory — never uploaded or recorded — and records stay in this browser." }
      ],
      pipeTitle: "From camera frame to feedback",
      pipe: [
        { t: "Camera frame", d: "Captured locally, never uploaded" }, { t: "Pose estimation", d: "MediaPipe, 33 keypoints" }, { t: "Angles & features", d: "3D joint angles, trunk posture" },
        { t: "Count & correct", d: "State machine + rules" }, { t: "Voice & records", d: "Live feedback, dashboard trends" }
      ],
      filterTitle: "Why filtering matters", filterSub: "The same joint-angle signal with frame-to-frame jitter and occasional jumps (gray = true movement). Below, the One Euro filter used on this site runs on it live.",
      filterBefore: "Raw angle (per-frame detection jitter)", filterAfter: "After One Euro filtering",
      creditTitle: "Open-source credits", col: ["Project", "Used for", "License", "Notes"],
      credits: [
        { n: "MediaPipe Tasks Vision (Google)", u: "33-point pose model and runtime", l: "Apache-2.0", d: "Bundled for offline use" },
        { n: "MoonWave (changmengyue, Soul965)", u: "Exercise key points, cautions and the three-stage plan structure", l: "MIT", d: "Content adapted" },
        { n: "PostureVision (Akshara Kumari)", u: "One Euro filter, StableFlag, hysteresis rep counter", l: "MIT", d: "Code adapted" },
        { n: "SafePulse-K", u: "Site framework, design system, heart-rate engine", l: "—", d: "Predecessor project" }
      ],
      creditNote: "Full license texts: assets/vendor/THIRD_PARTY_LICENSES.txt"
    },
    contact: {
      title: "Contact", sub: "Suggestions from physiotherapists, doctors and users are welcome.",
      formName: "Name", formRole: "Role / organisation (optional)", formEmail: "Email (optional)", formMsg: "Suggestion or question", formSend: "Send feedback",
      formNote: "This demo site has no back end; feedback is saved in this browser.", formNeed: "Please enter your name and a message", formSaved: "Saved on this device (demo site has no back end)",
      infoTitle: "About this platform",
      info: [
        { t: "What it is", d: "A home rehab training aid built on in-browser AI pose tracking" },
        { t: "Privacy", d: "Frames are processed locally and never uploaded; records stay on this device" },
        { t: "Open source", d: "MediaPipe · MoonWave · PostureVision (see Technology)" },
        { t: "Who it's for", d: "People rehabbing at home, therapist follow-up, exercise for older adults" }
      ],
      aboutTitle: "RehabPulse",
      aboutDesc: "RehabPulse reuses the technical framework of SafePulse-K and takes in-browser AI vision from industrial safety to home rehab — making every session measurable, correctable and trackable."
    },
    footer: {
      desc: "AI that understands every move — a home rehab training platform built on in-browser pose tracking.",
      cols: ["Training", "Assessment & data", "Resources"],
      bottom: "© 2026 RehabPulse · Not a medical device — for rehab training support only · AI: MediaPipe Pose · Plans: MoonWave (MIT) · Counting: PostureVision (MIT)"
    }
  },

  ko: {
    meta: { title: "RehabPulse 康脉 | AI 재활 운동 플랫폼", desc: "브라우저 기반 AI 자세 인식 홈 재활 플랫폼: 실시간 관절 각도, 자동 횟수 측정, 자세 교정, 관절 가동 범위 측정과 재활 평가 — 데이터는 내 기기에만 저장됩니다." },
    brand: "RehabPulse", brandTag: "AI 재활 운동 플랫폼",
    nav: { home: "홈", train: "AI 운동", plans: "재활 프로그램", rom: "관절 가동 범위", assess: "재활 평가", dashboard: "대시보드", more: "더보기", library: "운동 라이브러리", health: "심박 모니터", data: "데이터 센터", tools: "도구", knowledge: "지식 센터", quiz: "재활 퀴즈", tech: "핵심 기술", contact: "문의" },
    common: { go: "열기", disclaimer: "이 플랫폼은 재활 운동 보조 도구이며 의료기기가 아니고, 의사나 물리치료사의 진단과 처방을 대신하지 않습니다. 통증이 심해지거나 어지럼증, 가슴 답답함이 있으면 즉시 운동을 멈추고 진료를 받으세요." },
    parts: { upper: "어깨·팔", neck: "목", knee: "무릎", hip: "고관절·허리", ankle: "발목", balance: "균형·기능" },
    ai: { idle: "AI 대기 중", loading: "AI 모델 불러오는 중…", ready: "AI 준비됨", failed: "AI 불러오기 실패", needServer: "로컬 서버로 열어 주세요" },
    home: {
      kicker: "AI REHABILITATION PLATFORM",
      t1: "모든 동작을 이해하는 AI", t2: "올바르게, 충분히 재활하도록",
      sub: "브라우저 AI 자세 인식 × 관절 각도 측정 × 질환별 단계 프로그램. 카메라만 켜면 집에서 실시간 횟수 측정, 자세 교정, 음성 코칭과 함께 운동할 수 있으며, 데이터는 내 기기를 떠나지 않습니다.",
      cta1: "AI 운동 시작", cta2: "프로그램 선택", cta3: "관절 가동 범위 측정", cta4: "재활 평가",
      heroLabel: "POSE · 33 KEYPOINTS · LIVE ANGLE", heroTarget: "목표",
      badges: ["설치 없이 브라우저에서 바로", "카메라 / 데모 / 영상 지원", "中文 · English · 한국어", "오프라인 사용 (PWA)"],
      metric: [
        { v: 33, suffix: "", label: "개 신체 키포인트 실시간 추적" },
        { v: 14, suffix: "", label: "가지 재활 동작 AI 카운트·교정" },
        { v: 7, suffix: "×3", label: "개 질환 × 3단계 프로그램" },
        { v: 0, suffix: "", label: "건 영상 업로드 — 모두 기기 내 처리" }
      ],
      interactTitle: "집에서 하는 재활의 모든 것",
      interact: [
        { r: "train", i: "pose", t: "AI 재활 운동", d: "실시간 골격, 관절 각도, 자동 카운트와 음성 교정" },
        { r: "plans", i: "plan", t: "질환별 프로그램", d: "7가지 흔한 질환 × 초기·중기·후기 3단계" },
        { r: "rom", i: "rom", t: "관절 가동 범위", d: "AAOS 정상값과 비교하는 AI 각도계" },
        { r: "assess", i: "assess", t: "재활 평가", d: "Barthel 일상생활 능력, 통증 점수, 30초 의자 일어서기" },
        { r: "dashboard", i: "dash", t: "대시보드", d: "운동량, 가동 범위, 통증 추이를 한눈에" },
        { r: "health", i: "heart", t: "심박 모니터", d: "블루투스 심박계를 연결하고 상한을 넘으면 알림" }
      ],
      flowTitle: "평가 → 운동 → 재평가의 재활 순환",
      flow: [
        { t: "평가", d: "Barthel, 통증, 가동 범위, 기능 검사로 기준선 설정" },
        { t: "프로그램 선택", d: "질환과 단계에 맞는 동작, 세트, 목표 각도" },
        { t: "AI 운동", d: "카메라로 실시간 카운트, 교정, 음성 안내" },
        { t: "기록", d: "매 세션마다 동작 품질 점수와 목표 달성률" },
        { t: "재평가·조정", d: "추이를 확인하고 의사·치료사와 함께 조정" }
      ],
      privacy: "AI 모델은 브라우저 안에서 로컬로 실행됩니다. 카메라 화면은 업로드되거나 녹화되지 않으며, 기록은 이 기기에만 저장되고 언제든 내보내거나 삭제할 수 있습니다.",
      privacyCta: "기술 원리 보기",
      faqTitle: "자주 묻는 질문",
      faq: [
        { q: "무엇이 필요한가요?", a: "카메라가 있는 컴퓨터나 휴대폰과 최신 Chrome, Edge, Safari 브라우저면 됩니다. 카메라가 없으면 데모 모드로 전체 흐름을 체험할 수 있습니다." },
        { q: "제 영상이 업로드되나요?", a: "아니요. 자세 인식 모델은 사이트와 함께 기기로 내려받아 브라우저 안에서 실행되며, 화면은 메모리에서 한 프레임씩 분석될 뿐 저장되거나 업로드되지 않습니다." },
        { q: "AI 카운트는 정확한가요?", a: "3D 관절 각도와 히스테리시스 상태 기계로 카운트하며, 조명이 충분하고 해당 부위가 화면에 다 보이면 안정적입니다. 헐렁한 옷, 가림, 역광은 정확도를 떨어뜨리므로 동작별 카메라 안내를 따라 주세요." },
        { q: "의사나 치료사를 대신할 수 있나요?", a: "아니요. 이 플랫폼은 운동 보조 도구이며 의료기기가 아닙니다. 프로그램·단계·강도는 의료진의 지시를 따르고, 이상 통증이나 불편감이 있으면 즉시 멈추세요." },
        { q: "처음 AI 운동을 열 때 왜 기다려야 하나요?", a: "처음에는 약 20MB의 자세 모델과 런타임을 내려받습니다. 이후에는 기기에 캐시되어 바로 열리고 오프라인에서도 사용할 수 있습니다." }
      ]
    },
    train: {
      kicker: "AI REHAB COACH", title: "AI 재활 운동",
      sub: "동작 선택 → 카메라 배치 → 시작. AI가 33개 키포인트를 추적해 관절 각도를 계산하고, 실시간으로 횟수를 세고 자세를 교정합니다.",
      src: { camera: "카메라", demo: "데모", video: "영상 파일" },
      meter: "동작 범위 (시작 자세 → 목표)", restPos: "시작 자세",
      exercise: "운동 동작", side: "운동 쪽", sides: { auto: "자동", L: "왼쪽", R: "오른쪽" },
      targetAngle: "목표 각도", sets: "세트", reps: "세트당 횟수", voiceLabel: "음성 코칭",
      start: "운동 시작", pause: "일시정지", resume: "계속", end: "종료", live: "실시간 데이터",
      st: { angle: "현재 각도", best: "최고 각도", reach: "목표 달성률", form: "동작 품질", partial: "미인정", hr: "심박수" },
      views: { front: "정면 촬영", side: "측면 촬영" }, difficulty: "난이도", holdTag: "{s}초 유지",
      guide: { steps: "동작 요령", muscles: "주요 근육: ", caution: "주의 사항", rhythm: "속도와 호흡", camera: "카메라 배치" },
      badge: { demo: "데모 인체", video: "영상 분석" },
      statusDemo: "데모 모드 · 카메라 없이 카운트와 교정을 체험할 수 있습니다",
      ov: {
        loading: "AI 모델을 불러오는 중입니다 (처음 약 20MB, 이후 오프라인 사용)…",
        needServer: "로컬 서버로 사이트를 열어 주세요 (启动网站.bat 더블클릭). HTML 파일을 직접 열면 AI 모델을 불러올 수 없습니다.",
        denied: "카메라 권한이 거부되었습니다. 주소창에서 카메라를 허용한 뒤 다시 시도하세요.", nocam: "카메라를 찾을 수 없습니다.",
        busy: "다른 프로그램이 카메라를 사용 중입니다. 종료 후 다시 시도하세요.", insecure: "카메라는 https 또는 localhost에서만 사용할 수 있습니다.",
        failed: "AI 모델 불러오기 실패", useDemo: "데모 모드 사용", paused: "일시정지됨",
        getReady: "준비 — 시작 자세를 유지하세요", rest: "{n}/{m}세트 완료 · 잠시 휴식", skip: "휴식 건너뛰기"
      },
      voice: {
        ready: "준비하세요", go0: "시작", go: "{n}세트 시작", setDone: "{n}세트 완료, 잠시 쉬세요", allDone: "운동 완료, 잘하셨어요",
        more: "조금 더", slow: "천천히",
        partial: { range: "범위가 부족해요", fast: "너무 빨라요, 천천히", hold: "끝에서 조금 더 유지하세요", slow: "동작이 너무 느려요" }
      },
      msg: {
        below: "인정됐지만 목표 {t}에 못 미침", fast: "인정 · 조금 빨라요, 천천히", good: "좋아요! 정확한 동작",
        partial: { range: "미인정: 범위 부족", fast: "미인정: 너무 빠름", hold: "미인정: 유지 시간 부족", slow: "미인정: 시간 초과" }
      },
      rules: {
        trunkLean: ["상체를 곧게 세우고 앞뒤로 기울여 반동을 주지 마세요", "상체를 세우세요"],
        leanBack: ["상체를 뒤로 젖히지 마세요", "뒤로 젖히지 마세요"],
        trunkSide: ["상체를 옆으로 기울이지 마세요", "몸을 곧게"],
        shrug: ["어깨에 힘을 빼고 으쓱하지 마세요", "어깨 힘 빼세요"],
        elbowStraight: ["팔을 곧게 펴세요", "팔을 펴세요"],
        abdTooHigh: ["약 120° 이상 — 충돌에 주의하고 아프면 낮추세요", "너무 높아요"],
        armsUneven: ["양팔을 같은 높이로 함께 올리세요", "양쪽 높이를 맞추세요"],
        upperArmDrift: ["위팔을 몸통에 붙이고 앞으로 들지 마세요", "팔꿈치를 붙이세요"],
        shoulderLevel: ["어깨는 수평으로, 머리만 움직이세요", "어깨 수평"],
        thighLift: ["허벅지를 의자에서 떼지 마세요", "허벅지를 붙이세요"],
        thighForward: ["허벅지를 수직으로 유지하세요", "허벅지 수직"],
        kneeTooDeep: ["너무 깊어요 (무릎 < 70°) — 무릎에 부담이 될 수 있어요", "조금 얕게"],
        kneeStraight: ["무릎을 곧게 펴세요", "무릎을 펴세요"],
        hipHyperext: ["엉덩이가 너무 높아 허리가 과하게 젖혀졌어요", "엉덩이를 조금 낮추세요"],
        legForward: ["다리를 앞이 아닌 바로 옆으로 드세요", "옆으로 드세요"]
      },
      fb: { noPerson: "사람이 감지되지 않았습니다 — 화면 가운데로 오세요", partialBody: "몸 전체가 화면에 보이게 해 주세요: {cam}", hold: "유지 {a} / {b}초", out: "계속 → 목표", back: "천천히 돌아오세요", rest: "준비 완료 — 동작을 시작하세요" },
      setOf: "{n}/{m}세트", preview: "미리보기 · 「운동 시작」을 누르면 카운트", targetShort: "목표",
      sum: {
        title: "운동 완료", reps: "완료 횟수", sets: "{n}세트", partials: "미인정 횟수", best: "최고 각도", avgPeak: "평균 최고 각도",
        reach: "목표 달성률", form: "동작 품질 점수", time: "운동 시간", hr: "평균 심박수", issue: "가장 많은 문제",
        demoNote: "데모 모드 데이터는 기록되지 않습니다.", saved: "데이터 센터에 저장되었습니다. 대시보드에서 추이를 확인하세요.", notSaved: "인정된 동작이 없어 기록하지 않았습니다.",
        again: "다시 하기", next: "다음 동작", dash: "대시보드 보기"
      },
      test: {
        title: "30초 의자 일어서기", desc: "팔을 가슴 앞에 교차한 채 30초 동안 최대한 많이 일어섰다 앉습니다. AI가 횟수를 세고 CDC STEADI 연령·성별 기준과 비교합니다.",
        age: "나이", sex: "성별", f: "여성", m: "남성", start: "30초 검사 시작", unit: "회", voiceDone: "검사 종료, 총 {n}회",
        ageSex: "나이 · 성별", threshold: "평균 미만 기준", below: "동년배 평균 미만 — 낙상 위험 증가", ok: "동년배 평균 이상",
        noNorm: "기준값은 60–94세에 적용됩니다", source: "참고: CDC STEADI 「30-Second Chair Stand」 평균 미만 점수. 선별 참고용입니다.",
        again: "다시 검사", back: "평가로 돌아가기"
      }
    },
    plans: {
      kicker: "REHAB PLANS", title: "질환별 재활 프로그램",
      sub: "7가지 흔한 질환을 초기·중기·후기 3단계로 나누고 동작, 세트, 횟수, 목표 각도를 미리 설정했습니다. 누르면 바로 AI와 함께 운동할 수 있습니다.",
      credit: "프로그램 구조는 오픈소스 프로젝트 MoonWave (MIT)를 참고했습니다. 단계와 강도는 의사나 물리치료사의 지도 아래 선택하세요.",
      warning: "강도가 높은 단계입니다. 대부분 회복되고 체력이 좋은 분께 적합하니 몸 상태를 확인하고 신중히 선택하세요.",
      startStage: "이 단계로 시작",
      stages: {
        early: { tag: "STAGE 1", title: "초기 운동", audience: "재활 운동이 처음이거나 체력이 약한 분: 부드러운 동작, 작은 범위" },
        mid: { tag: "STAGE 2", title: "중기 운동", audience: "체력이 어느 정도 있고 운동 경험이 있는 분: 중간 강도" },
        late: { tag: "STAGE 3", title: "후기 운동", audience: "대부분 회복되었고 체력이 좋은 분: 높은 강도" }
      }
    },
    library: { kicker: "EXERCISE LIBRARY", title: "재활 운동 라이브러리", sub: "AI가 인식·카운트·교정할 수 있는 14가지 재활 동작과 요령, 주의 사항, 속도, 카메라 배치 안내.", all: "전체", follow: "AI와 운동" },
    rom: {
      kicker: "RANGE OF MOTION", title: "AI 관절 가동 범위 측정",
      sub: "각도계처럼 관절의 최대 각도를 측정하고 AAOS 정상값과 비교해 재활 진행 상황을 추적합니다.",
      live: "실시간 각도", max: "이번 최대", start: "측정 시작", capture: "현재 최대값 기록", reset: "초기화",
      measured: "측정 각도", normal: "정상 기준", side: "측정 쪽", waiting: "측정 대기",
      howTo: "측정할 동작을 고르고 안내대로 카메라를 배치한 뒤 「측정 시작」을 누르고, 천천히 최대 범위까지 움직여 2초간 유지하세요.",
      save: "결과 저장", history: "기록 (최근 6회)",
      refTitle: "측정 항목과 정상 기준",
      refNote: "정상값은 미국 정형외과학회(AAOS)의 관절 가동 범위 기준을 따릅니다. 개인차가 있으며, 결과는 운동 참고용이지 진단 근거가 아닙니다.",
      col: { move: "측정 항목", normal: "정상 범위", view: "카메라", how: "측정 방법" },
      how: {
        shoulder_flex: "옆모습으로, 팔을 곧게 펴서 앞으로 최대한 들어 올립니다", shoulder_abd: "정면으로, 팔을 곧게 펴서 옆으로 최대한 들어 올립니다",
        elbow_flex: "위팔을 몸에 붙이고 아래팔을 어깨 쪽으로 최대한 굽힙니다", hip_flex: "옆모습으로 서서 무릎을 굽히고 허벅지를 최대한 들어 올립니다",
        hip_abd: "정면으로, 다리를 곧게 펴서 옆으로 최대한 듭니다", knee_flex: "옆모습으로 서서 발뒤꿈치를 엉덩이 쪽으로 최대한 굽힙니다", neck_tilt: "정면으로, 머리를 한쪽 어깨 쪽으로 최대한 기울입니다"
      },
      levels: ["정상 범위", "경도 제한", "중등도 제한", "고도 제한"],
      advice: [
        "가동 범위가 좋습니다 (정상의 90% 이상). 규칙적인 운동을 유지하세요.",
        "경도 제한 (75–90%). 가동성 운동을 꾸준히 하며 각도를 점차 늘리세요.",
        "중등도 제한 (50–75%). 초기 단계 프로그램으로 운동하고 물리치료사와 상담하세요.",
        "고도 제한 (50% 미만). 운동 계획 전에 의사나 치료사에게 원인 평가를 받으세요."
      ],
      ready: "준비 — 최대 범위까지 가서 유지하세요", voiceGo: "시작, 천천히 최대 범위까지", voiceDone: "측정 완료, {a}도",
      measuring: "측정 중: 천천히 최대까지 움직여 2초 유지", idleHint: "자세를 잡은 뒤 「측정 시작」을 누르세요",
      demoNote: "데모 모드 결과는 저장되지 않습니다", saved: "측정 결과를 저장했습니다", noHist: "기록 없음"
    },
    assess: {
      kicker: "ASSESSMENT", title: "재활 평가",
      sub: "표준 척도로 재활 기준선을 정합니다: 일상생활 능력(Barthel 지수), 통증 점수, 30초 의자 일어서기 기능 검사.",
      quick: "빠른 입력", presetAll: "모두 자립", presetMid: "일부 도움 필요", presetClear: "초기화",
      groupSelf: "자기관리 (7항목)", groupMove: "이동 능력 (3항목)",
      note: "Barthel 지수 (Mahoney & Barthel, 1965); 등급은 중국 보건 산업 표준 WS/T 431-2013을 따릅니다. ‘할 수 있을 것’이 아니라 ‘실제로 하는 것’을 기준으로 평가하세요.",
      scoreSelf: "자기관리 점수", scoreMove: "이동 점수", answered: "완료",
      pending: "10개 항목을 모두 평가하면 결과가 표시됩니다.", save: "평가 저장", toPlans: "프로그램 선택하기", saved: "저장됨", last: "지난 결과",
      levels: ["독립 (100점)", "경도 의존 (61–99점)", "중등도 의존 (41–60점)", "중증 의존 (40점 이하)"],
      advice: [
        "일상생활을 완전히 스스로 합니다. 중·후기 단계의 기능·근력 운동이 적합합니다.",
        "대부분 스스로 하며 일부 도움이 필요합니다. 약한 항목 위주로 기능 운동을 하세요.",
        "상당한 도움이 필요합니다. 가족과 함께, 초기 단계 프로그램과 안전 위주로 운동하세요.",
        "대부분 타인에게 의존합니다. 전문가 지도 아래 운동하고, 집에서는 낙상과 욕창을 예방하세요."
      ],
      items: {
        feeding: { t: "식사", opts: ["독립 (10)", "부분 도움 (5)", "완전 의존 (0)"] },
        bathing: { t: "목욕", opts: ["독립 (5)", "도움 필요 (0)"] },
        grooming: { t: "개인위생 (세수·양치·머리)", opts: ["독립 (5)", "도움 필요 (0)"] },
        dressing: { t: "옷 입기", opts: ["독립 (10)", "부분 도움 (5)", "완전 의존 (0)"] },
        bowels: { t: "대변 조절", opts: ["조절 가능 (10)", "가끔 실수 (5)", "실금 (0)"] },
        bladder: { t: "소변 조절", opts: ["조절 가능 (10)", "가끔 실수 (5)", "실금 (0)"] },
        toilet: { t: "화장실 사용", opts: ["독립 (10)", "부분 도움 (5)", "완전 의존 (0)"] },
        transfer: { t: "침대–의자 이동", opts: ["독립 (15)", "약간의 도움 (10)", "많은 도움 (5)", "불가능 (0)"] },
        mobility: { t: "평지 45m 보행", opts: ["독립 보행 (15)", "한 사람 도움 (10)", "휠체어 독립 (5)", "이동 불가 (0)"] },
        stairs: { t: "계단 오르내리기", opts: ["독립 (10)", "도움 필요 (5)", "불가능 (0)"] }
      },
      painParts: ["어깨", "목", "허리", "무릎", "고관절", "기타"],
      pain: {
        tag: "NRS 0–10", title: "통증 점수", desc: "0은 통증 없음, 10은 상상할 수 있는 가장 심한 통증입니다. 운동 전후로 기록하세요.",
        part: "통증 부위", when: "기록 시점", whens: ["운동 전", "운동 후", "운동 2시간 후", "평상시"],
        rule: "‘2시간 원칙’: 운동 중 통증은 3–4점 이하로 유지하고, 운동 2시간 후 통증이 운동 전보다 뚜렷이 심하면 다음에는 강도나 범위를 줄이세요.",
        save: "통증 점수 기록", levels: ["통증 없음", "경도", "중등도", "중증"]
      },
      chair: {
        tag: "AI · 30s", title: "30초 의자 일어서기", desc: "하지 근력과 낙상 위험을 평가합니다. AI가 횟수를 세고 CDC STEADI 기준과 비교합니다.",
        steps: ["의자를 벽에 붙이고 가운데에 앉아 발을 바닥에 평평히 둡니다", "팔을 가슴 앞에 교차합니다", "‘시작’ 신호에 30초 동안 최대한 많이 완전히 일어섰다 앉습니다", "카메라에 옆모습으로, 사람과 의자가 모두 보이게 합니다"],
        go: "AI 검사 시작"
      }
    },
    dashboard: {
      kicker: "MY REHAB DASHBOARD", title: "재활 대시보드", sub: "이 기기에서 완료한 운동과 평가 데이터입니다. 기간을 선택해 추이를 확인하세요.",
      lastDays: "최근 {n}일", table: "데이터 표", loadSample: "예시 데이터 불러오기", clearSample: "예시 데이터 지우기", sampleNote: "예시 데이터 포함 (시연용)",
      chartReps: "일별 완료 횟수", chartRepsSub: "날짜별 인정 횟수 (미인정 제외)",
      chartRom: "관절 가동 범위 · 정상 대비", chartRomSub: "기간 내 항목별 최근 측정값, 점선은 정상 100%",
      chartPain: "통증 점수 NRS", chartPainSub: "0 통증 없음 · 10 가장 심함",
      recent: "최근 운동", assessTitle: "최근 평가", chartHr: "실시간 심박수",
      empty: "운동 기록 없음", emptyRom: "가동 범위 측정 기록 없음", emptyPain: "통증 기록 없음", emptyTrain: "이 기간에는 아직 운동 기록이 없습니다.", goTrain: "운동하러 가기",
      repsUnit: "회", sessions: "운동 {n}회", normalLine: "정상", change: "변화",
      kpi: { sessions: "운동 횟수", reps: "완료한 동작 수", days: "운동한 날", form: "평균 동작 품질", vsPrev: "이전 기간 대비" },
      tiles: { adl: "일상생활 능력 (Barthel)", pain: "최근 통증 점수", chair: "30초 의자 일어서기", none: "평가 전" }
    },
    data: {
      kicker: "DATA CENTER", title: "데이터 센터", sub: "운동·측정·평가 기록 전체 표. CSV로 내보내 의사나 물리치료사에게 전달할 수 있습니다.",
      total: "전체 기록", totalReps: "누적 완료 동작", days: "운동한 날", exportAll: "전체 CSV 내보내기",
      privacy: "모든 기록은 이 브라우저(localStorage)에만 저장되며 업로드되지 않습니다. 브라우저 데이터를 지우면 함께 삭제되니 정기적으로 내보내 백업하세요.",
      clear: "비우기", confirm: "이 유형의 기록을 모두 지울까요? 되돌릴 수 없습니다.", empty: "기록 없음", time: "시간", sampleTag: "예시", videoTag: "영상",
      tables: { train: "운동 기록", rom: "관절 가동 범위", adl: "ADL 평가 (Barthel)", pain: "통증 기록", test: "기능 검사", calc: "도구 및 알림" },
      c: { type: "유형", exercise: "동작", reps: "횟수 (미인정)", best: "최고 각도", reach: "목표 달성", form: "품질", duration: "시간", move: "항목", angle: "측정 각도", normal: "정상값", pct: "정상 대비", score: "점수", level: "등급", nrs: "통증", part: "부위", when: "시점", test: "검사", result: "결과", ageSex: "나이 · 성별", judge: "판정", detail: "내용", value: "값" }
    },
    health: {
      kicker: "HEART RATE", title: "운동 심박 모니터",
      sub: "Web Bluetooth로 표준 블루투스 심박계(가슴 스트랩, 일부 스마트워치)를 연결해 운동 중 심박을 실시간으로 확인하고, 상한을 넘으면 알림을 받습니다.",
      sim: "심박계 미연결", connect: "심박계 연결", disconnect: "연결 해제", limit: "운동 심박 상한", setLimit: "설정하기",
      sdnn: "SDNN (심박 변이도)", rmssd: "RMSSD", rhr: "RR 평균 심박", thTitle: "알림 규칙",
      th: { tach: "운동 심박 상한 {n} bpm 초과 10초 지속", brady: "50 bpm 미만 10초 지속", spike: "10초 내 30 bpm 이상 급상승", lowHRV: "심박 변이도 지속 저하 (SDNN < 20 ms)", dis: "기기 연결 끊김" },
      alerts: "알림 기록", noAlerts: "알림 없음",
      tip: "Chrome, Edge 등 Web Bluetooth를 지원하는 브라우저에서 https 또는 localhost로 열어야 합니다. 베타 차단제 등 심박에 영향을 주는 약을 복용 중이면 자각 운동 강도(RPE)로 판단하세요.",
      nConnected: "연결됨", status: { ok: "정상", watch: "상한 근접", danger: "상한 초과" }, alarm: "알림"
    },
    tools: {
      kicker: "REHAB TOOLKIT", title: "재활 도구", sub: "운동 강도와 기능 평가에 쓰는 간단한 도구들.",
      hr: {
        tag: "KARVONEN", t: "운동 목표 심박수",
        d: "여유 심박법: 목표 심박 = 안정 시 심박 + (최대 심박 − 안정 시 심박) × 강도%. 최대 심박은 Tanaka 공식 208 − 0.7 × 나이로 추정합니다.",
        age: "나이", rest: "안정 시 심박수", level: "운동 강도",
        levels: [["재활 초기 40–50%", 40, 50], ["일반 재활 50–60%", 50, 60], ["체력 향상 60–70%", 60, 70], ["높은 강도 70–80%", 70, 80]],
        note: "심장 질환이나 고혈압이 있으면 강도는 의사의 지시를 따르세요. 베타 차단제는 심박 반응을 낮추므로 RPE로 판단하세요.",
        zone: "목표 심박 구간", max: "최대 심박 (Tanaka)", max220: "최대 심박 (220 − 나이)", reserve: "여유 심박",
        setLimit: "심박 알림 상한으로 설정", setDone: "심박 알림 상한을 {n} bpm으로 설정했습니다"
      },
      tug: {
        tag: "TUG", t: "일어서서 걷기 검사", d: "이동 능력과 낙상 위험을 평가합니다. 12초 이상 걸리면 낙상 위험 증가를 뜻합니다 (CDC STEADI).",
        steps: ["팔걸이가 있는 표준 의자에 등을 기대고 앉습니다", "‘시작’ 신호에 일어나 평소 속도로 3m 표시까지 걷습니다", "돌아서 의자로 걸어와 앉습니다", "다시 의자에 앉으면 시간을 멈춥니다"],
        note: "평소 쓰는 보행 보조기를 사용해도 됩니다. 검사 중에는 옆에서 보호해 주세요.",
        time: "소요 시간", start: "시작", stop: "정지", reset: "초기화",
        idle: "보호자가 ‘시작’이라고 말하며 시작 버튼을 누르세요.", running: "측정 중… 의자에 앉으면 정지를 누르세요",
        ok: "정상 (12초 미만)", risk: "낙상 위험 증가 (12초 이상)",
        okAdvice: "이동 능력이 좋습니다. 하지 근력과 균형 운동을 계속하세요.", riskAdvice: "낙상 예방 프로그램을 권하며, 의사나 물리치료사에게 추가 평가를 받으세요."
      },
      rpe: {
        tag: "BORG RPE 6–20", t: "자각 운동 강도", d: "운동이 얼마나 힘든지를 나타내는 표준 척도로, 심박수로 강도를 판단하기 어려울 때 유용합니다.",
        scale: [[6, "전혀 힘들지 않음"], [7, "극도로 가벼움"], [8, ""], [9, "매우 가벼움"], [10, ""], [11, "가벼움"], [12, ""], [13, "약간 힘듦"], [14, ""], [15, "힘듦"], [16, ""], [17, "매우 힘듦"], [18, ""], [19, "극도로 힘듦"], [20, "최대 노력"]],
        your: "현재 RPE", idle: "운동 중 지금 느끼는 정도를 누르세요.",
        levels: ["가벼움", "적정 (재활은 보통 11–13)", "높음", "너무 높음 — 멈추세요"],
        advice: ["다소 가볍습니다. 불편함이 없다면 횟수나 범위를 조금 늘려도 됩니다.", "적정 강도: 말은 할 수 있지만 약간 숨이 찹니다. 대부분의 재활 운동에 적합합니다.", "높은 강도입니다. 체력이 좋고 의사가 동의한 경우에만 하고, 중간에 휴식하세요.", "너무 높습니다. 즉시 강도를 낮추거나 멈추고 가슴 답답함, 어지럼증이 없는지 살피세요."],
        tip: "RPE × 10 ≈ 심박수 (건강한 젊은 성인 기준의 대략적인 참고)"
      }
    },
    knowledge: {
      kicker: "KNOWLEDGE", title: "재활 지식 센터", sub: "안전한 홈 재활의 원칙, 부위별 요령, 그리고 AI 운동을 제대로 활용하는 방법.",
      domains: [
        { i: "shield", t: "재활 운동의 기본 원칙", d: "안전 우선, 점진적 진행, 꾸준함, 개인 맞춤", pts: ["작은 범위·적은 횟수로 시작해 주마다 조금씩 늘립니다", "통증 관찰: 운동 중 3–4/10 이하, 2시간 안에 회복", "가끔 많이보다 조금씩 자주 (예: 하루 1–2회)", "목표와 강도는 질환에 맞게 의사·치료사가 정합니다"] },
        { i: "shoulder", t: "어깨 재활", d: "오십견, 회전근개 손상, 어깨 수술 후", pts: ["초기에는 통증 없는 범위의 가동성 운동 위주", "어깨 으쓱하기, 상체 젖히기 같은 보상 동작 피하기", "외전 시 충돌에 주의하고, 통증이 심해지면 높이를 낮추기", "중·후기에는 저항 근력 운동을 점차 추가"] },
        { i: "knee", t: "무릎·고관절", d: "무릎 골관절염, 무릎·고관절 수술 후", pts: ["대퇴사두근은 무릎 안정성의 핵심", "다리 곧게 들기, 앉아서 무릎 펴기는 초기 단계에 적합", "벽 스쿼트, 앉았다 일어서기로 기능적 근력 향상", "인공관절 수술 후에는 움직임 제한을 엄격히 지키기"] },
        { i: "back", t: "허리", d: "허리 통증, 요부 염좌", pts: ["둔근과 코어를 활성화하면 요추 부담이 줄어듭니다", "브리지는 어깨–골반–무릎이 일직선이 될 때까지만, 과신전 금지", "오래 앉아 있을 때는 30–60분마다 일어나 움직이기", "다리로 뻗치는 통증이나 저림이 있으면 먼저 진료받기"] },
        { i: "neck", t: "목", d: "경추 질환, 목·어깨 결림", pts: ["천천히 부드럽게, 머리를 빠르게 젖히지 않기", "견갑골과 어깨 운동을 함께 하기", "화면을 눈높이에 맞춰 고개 숙이기 줄이기", "어지럽거나 손이 저리면 즉시 멈추기"] },
        { i: "balance", t: "낙상 예방", d: "중장년층의 균형과 하지 근력", pts: ["앉았다 일어서기, 발뒤꿈치 들기, 제자리 무릎 들기로 하지 근력 향상", "운동할 때 튼튼한 의자나 벽을 곁에 두기", "30초 의자 일어서기와 TUG 검사로 정기적으로 자가 점검", "집 안 바닥의 물건을 치우고 야간 조명 늘리기"] }
      ],
      guideTitle: "AI 운동을 제대로 활용하는 6단계",
      guide: [
        { t: "공간 준비", d: "약 2×2m 공간을 비우고, 밝게 하되 강한 역광은 피하기" },
        { t: "카메라 배치", d: "동작 안내에 따라 정면 또는 측면으로, 필요한 부위가 모두 보이게 (약 1.5–3m)" },
        { t: "프로그램 선택", d: "질환과 단계에 맞는 프로그램이나 라이브러리의 개별 동작 선택" },
        { t: "정지 보정", d: "시작 후 1–2초 시작 자세를 유지하면 시작 각도를 자동으로 기록" },
        { t: "따라 하며 교정", d: "음성 속도에 맞추고 범위 막대, 목표선, 교정 안내를 확인" },
        { t: "복습과 재평가", d: "대시보드에서 추이를 보고 가동 범위와 기능을 정기적으로 다시 측정" }
      ],
      redTitle: "다음 증상이 있으면 즉시 운동을 멈추고 진료를 받으세요",
      red: ["가슴 통증, 답답함, 두근거림 또는 호흡 곤란", "어지럼증, 눈앞이 캄캄함, 메스꺼움 또는 식은땀", "갑작스러운 심한 통증, 또는 쉬어도 나아지지 않고 계속 심해지는 통증", "팔다리에 새로 생긴 저림, 힘 빠짐 또는 뻗치는 통증", "관절이 뚜렷하게 붉고 붓고 뜨겁고 아프거나, 상처 진물 또는 발열"],
      quizTitle: "재활 지식 퀴즈", quizDesc: "통증 관찰, 보상 동작, 낙상 위험 등 10문제.", quizGo: "퀴즈 풀기"
    },
    quiz: {
      kicker: "QUIZ", title: "재활 지식 퀴즈", sub: "안전한 재활 운동에 대해 얼마나 알고 있는지 10문제로 확인하세요.",
      start: "퀴즈 시작", progress: "진행", score: "점수", explain: "해설", next: "다음",
      results: ["만점! 재활 운동의 핵심을 잘 알고 있어요", "아주 좋아요 — 틀린 문제만 복습하세요", "합격 — 지식 센터를 읽어 보면 도움이 돼요", "지식 센터를 먼저 읽고 다시 도전하세요"],
      done: "퀴즈 완료! 아래 해설을 확인하세요.", restart: "다시 풀기", wrongTitle: "오답 복습", correct: "정답",
      questions: [
        { q: "재활 운동 중 일반적으로 허용되는 통증 정도는?", opts: ["아무 느낌도 없어야 함", "가벼운 불편감 (NRS 3–4 이하), 운동 후 2시간 안에 회복", "아플수록 효과가 좋음", "8점이 되어도 참고 계속"], a: 1, e: "흔히 쓰는 통증 관찰 원칙: 운동 중 통증은 약 3–4/10 이하이고, 운동 2시간 후(또는 다음 날 아침)에 운동 전보다 뚜렷이 심해지지 않아야 합니다." },
        { q: "오십견 재활 초기에 가장 중요한 것은?", opts: ["고중량 근력 운동", "통증 없는 범위에서 관절 가동 범위 회복", "완전한 고정과 휴식", "마사지만 하기"], a: 1, e: "초기에는 가동성 운동이 중심이며, 통증이 없거나 약간 불편한 범위에서 각도를 점차 늘립니다. 저항 운동은 중·후기에 추가합니다." },
        { q: "어깨 굴곡 운동에서 각도를 ‘커 보이게’ 만드는 보상 동작은?", opts: ["상체를 뒤로 젖히기", "속도를 늦추기", "카메라에 옆모습 보이기", "끝에서 1초 유지"], a: 0, e: "상체를 젖히거나 어깨를 으쓱하면 몸통의 움직임이 팔 들기에 더해져 실제 어깨 가동 범위를 가립니다. AI가 교정을 안내합니다." },
        { q: "30초 의자 일어서기 검사가 주로 평가하는 것은?", opts: ["팔 근력", "하지 근력과 지구력 (낙상 위험과 관련)", "유연성", "폐 기능"], a: 1, e: "30초 동안의 횟수는 하지 근력과 지구력을 반영하며, 동년배 평균보다 낮으면 낙상 위험이 높음을 뜻합니다 (CDC STEADI)." },
        { q: "브리지 운동에서 피해야 할 것은?", opts: ["엉덩이에 힘주기", "허리를 과도하게 젖히기", "끝에서 3초 유지", "올릴 때 숨 내쉬기"], a: 1, e: "어깨·골반·무릎이 일직선이 될 때까지만 올리세요. 더 올리면 요추가 과신전되며, 급성 요통기에는 특히 피해야 합니다." },
        { q: "Barthel 지수 100점의 의미는?", opts: ["완전 의존", "일상생활 완전 자립", "중등도 도움 필요", "침상 생활"], a: 1, e: "100점은 독립이며, 61–99점 경도, 41–60점 중등도, 40점 이하는 중증 의존입니다." },
        { q: "운동 중 즉시 멈추고 진료를 받아야 하는 증상은?", opts: ["가벼운 근육 뻐근함", "가슴 통증, 호흡 곤란 또는 어지럼증", "약간의 땀", "심박수 약간 상승"], a: 1, e: "가슴 통증, 호흡 곤란, 어지럼증, 갑작스러운 심한 통증, 새로 생긴 저림이나 힘 빠짐은 즉시 멈추고 진료를 받아야 하는 경고 신호입니다." },
        { q: "더 바람직한 운동 빈도는?", opts: ["일주일에 한 번 몰아서", "규칙적으로, 조금씩 자주, 점진적으로", "통증이 없어지면 바로 중단", "아플 때만 운동"], a: 1, e: "재활은 꾸준함과 점진적 진행이 중요하며, 가끔 몰아서 하는 것보다 조금씩 자주 하는 것이 더 안전하고 효과적입니다." },
        { q: "이 플랫폼의 AI 자세 인식은 어디에서 실행되나요?", opts: ["클라우드 서버로 업로드", "내 브라우저에서 로컬로 — 화면은 업로드되지 않음", "치료사에게 전송", "전용 하드웨어 필요"], a: 1, e: "MediaPipe 모델은 사이트와 함께 기기로 내려받아 브라우저에서 프레임별로 계산되며, 화면은 저장되거나 업로드되지 않습니다." },
        { q: "벽 스쿼트에서 무릎은 보통 몇 도 정도까지 굽히면 되나요?", opts: ["약 45°", "약 90°, 통증 없는 범위에서", "깊을수록 좋음", "끝까지 완전히"], a: 1, e: "보통 무릎 약 90°까지 내려가 몇 초 유지합니다. 골다공증이나 무릎 통증이 있으면 더 얕게 하고 90°를 넘지 마세요." }
      ]
    },
    tech: {
      title: "핵심 기술", sub: "자세 추정, 관절 각도 계산, 신호 필터링, 카운트와 교정까지 모두 브라우저 안에서 실행됩니다.",
      cards: [
        { tag: "POSE ESTIMATION", t: "33점 자세 추정", d: "Google MediaPipe Pose Landmarker가 브라우저에서 약 30 FPS로 33개 신체 키포인트를 찾고, 미터 단위 3D 월드 좌표를 출력합니다." },
        { tag: "3D JOINT ANGLES", t: "3D 관절 각도", d: "어깨·팔꿈치·고관절·무릎·발목·목 각도를 월드 좌표로 계산해 촬영 각도의 영향을 받지 않으며, 외전과 측굴은 몸통 좌표계로 분해합니다." },
        { tag: "ONE EURO FILTER", t: "적응형 스무딩", d: "One Euro 필터는 정지 시 떨림을 강하게 줄이고 빠르게 움직일 때는 지연 없이 따라가, 카운트와 각도 표시를 안정적으로 유지합니다." },
        { tag: "REP STATE MACHINE", t: "히스테리시스 카운터", d: "정지 → 동작 → 복귀 상태와 히스테리시스 임계값, 시작 각도 자동 보정. 범위 부족, 너무 빠름, 유지 부족은 미인정으로 기록합니다." },
        { tag: "FORM RULES", t: "규칙 기반 자세 교정", d: "동작마다 어깨 으쓱, 상체 보상, 무릎 과굴곡, 허리 과신전 등 15가지 문제를 감지해 즉시 음성으로 알려 줍니다." },
        { tag: "PRIVACY", t: "기기 내 개인정보 보호", d: "모델과 런타임은 사이트와 함께 제공됩니다. 화면은 이 기기의 메모리에서만 처리되어 업로드·녹화되지 않으며, 기록은 이 브라우저에만 남습니다." }
      ],
      pipeTitle: "카메라 화면에서 피드백까지",
      pipe: [
        { t: "카메라 화면", d: "기기에서 촬영, 업로드 없음" }, { t: "자세 추정", d: "MediaPipe 33개 키포인트" }, { t: "각도와 특징", d: "3D 관절 각도, 몸통 자세" },
        { t: "카운트·교정", d: "상태 기계 + 규칙" }, { t: "음성과 기록", d: "실시간 피드백, 대시보드 추이" }
      ],
      filterTitle: "왜 필터링이 중요한가", filterSub: "프레임마다 떨림과 가끔 튀는 값이 섞인 같은 관절 각도 신호입니다 (회색 = 실제 움직임). 아래는 이 사이트의 One Euro 필터를 실제로 적용한 결과입니다.",
      filterBefore: "원시 각도 (프레임별 검출 떨림)", filterAfter: "One Euro 필터 적용 후",
      creditTitle: "오픈소스 감사", col: ["프로젝트", "용도", "라이선스", "비고"],
      credits: [
        { n: "MediaPipe Tasks Vision (Google)", u: "33점 자세 모델과 런타임", l: "Apache-2.0", d: "오프라인 사용을 위해 포함" },
        { n: "MoonWave (changmengyue, Soul965)", u: "동작 요령, 주의 사항, 질환별 3단계 프로그램 구조", l: "MIT", d: "내용 각색" },
        { n: "PostureVision (Akshara Kumari)", u: "One Euro 필터, StableFlag, 히스테리시스 카운터", l: "MIT", d: "코드 각색" },
        { n: "SafePulse-K", u: "사이트 프레임워크, 디자인 시스템, 심박 엔진", l: "—", d: "이전 프로젝트" }
      ],
      creditNote: "전체 라이선스 원문: assets/vendor/THIRD_PARTY_LICENSES.txt"
    },
    contact: {
      title: "문의", sub: "물리치료사, 의사, 사용자 여러분의 제안을 환영합니다.",
      formName: "이름", formRole: "직업 / 기관 (선택)", formEmail: "이메일 (선택)", formMsg: "제안 또는 질문", formSend: "의견 보내기",
      formNote: "이 데모 사이트에는 서버가 없어 의견은 이 브라우저에 저장됩니다.", formNeed: "이름과 내용을 입력해 주세요", formSaved: "이 기기에 저장했습니다 (데모 사이트는 서버 미연결)",
      infoTitle: "플랫폼 소개",
      info: [
        { t: "무엇인가요", d: "브라우저 AI 자세 인식 기반의 홈 재활 운동 보조 플랫폼" },
        { t: "개인정보", d: "화면은 기기에서 처리되어 업로드되지 않고, 기록은 이 기기에만 저장" },
        { t: "오픈소스", d: "MediaPipe · MoonWave · PostureVision (핵심 기술 페이지 참고)" },
        { t: "이런 분께", d: "집에서 재활하는 분, 치료사의 추적 관리, 중장년 기능 운동" }
      ],
      aboutTitle: "RehabPulse 康脉",
      aboutDesc: "RehabPulse는 SafePulse-K의 기술 프레임워크를 이어받아 브라우저 AI 비전을 산업 안전에서 홈 재활로 확장했습니다. 모든 운동을 측정하고, 교정하고, 추적할 수 있게 합니다."
    },
    footer: {
      desc: "모든 동작을 이해하는 AI — 브라우저 자세 인식 기반 홈 재활 운동 플랫폼.",
      cols: ["운동", "평가·데이터", "자료"],
      bottom: "© 2026 RehabPulse 康脉 · 의료기기가 아니며 재활 운동 보조용입니다 · AI: MediaPipe Pose · 프로그램: MoonWave (MIT) · 카운트: PostureVision (MIT)"
    }
  }
};

/* ---------- 语言切换（沿用 SafePulse-K） ---------- */
TP.LANG = {
  current: "zh",
  t(key) {
    const dict = TP.I18N[TP.LANG.current] || TP.I18N.zh;
    return key.split(".").reduce((o, k) => (o == null ? undefined : o[k]), dict);
  },
  set(lang) {
    const el = document.documentElement;
    TP.LANG.current = TP.I18N[lang] ? lang : "zh";
    try { localStorage.setItem("tp-lang", TP.LANG.current); } catch (e) {}
    el.setAttribute("lang", TP.LANG.current);
    el.classList.toggle("lang-zh", TP.LANG.current === "zh");
    el.classList.toggle("lang-en", TP.LANG.current === "en");
    el.classList.toggle("lang-ko", TP.LANG.current === "ko");
    document.querySelectorAll("[data-lang]").forEach(b => b.classList.toggle("active", b.dataset.lang === TP.LANG.current));
    document.title = TP.LANG.t("meta.title");
    const m = document.querySelector('meta[name="description"]');
    if (m) m.setAttribute("content", TP.LANG.t("meta.desc"));
    const tag = document.querySelector("[data-i18n='brandTag']");
    if (tag) tag.textContent = TP.LANG.t("brandTag");
  },
  init() {
    let lang = "zh";
    try { const saved = localStorage.getItem("tp-lang"); if (saved && TP.I18N[saved]) lang = saved; } catch (e) {}
    const q = new URLSearchParams(location.search).get("lang");
    if (q && TP.I18N[q]) lang = q;
    TP.LANG.set(lang);
  }
};
