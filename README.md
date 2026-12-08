# TelePulse 远脉 · 远程康复平台

治疗师与患者之间的远程康复闭环：**开处方 → 居家 AI 跟练与每日打卡 → 报告回传 → 视频随访复评 → 调整处方**。
纯前端、无需注册、没有后端数据库：处方和报告通过「链接 / 二维码 / 文件」点对点传递，视频随访走 WebRTC 端到端加密直连。

**在线访问：<https://yangyi92695016-ux.github.io/telepulse/>**

姊妹站 · AI 居家康复训练 **RehabPulse 康脉**：<https://yangyi92695016-ux.github.io/rehabpulse/>
（远脉在康脉的框架与 AI 训练模块之上，增加了处方下发、打卡报告与视频随访。）

## 三十秒体验

1. 首页点 **「一键体验视频随访」**（`#/live?demo=1`）：同一页面里出现一位「模拟患者」，你作为治疗师远程下发动作、看实时骨架、角度曲线和自动计数。
2. **使用指南**（`#/guide`）→「看治疗师工作台」：载入示例患者，查看依从性、疼痛趋势与预警。
3. **两个标签页**：一个开诊室（本机模式），另一个以患者身份加入，体验完整的呼叫 → 等候室 → 接通流程。
4. **两台设备**：治疗师电脑开诊室（云端信令），患者手机扫二维码加入；手机端 AI 在本机识别骨架，只把关键点发给治疗师。

## 功能一览

| 页面 | 路由 | 说明 |
|---|---|---|
| 患者端 | `#/patient` | 导入处方（链接 / 口令）、今日任务与进度环、按处方 AI 跟练并自动计入进度；每日打卡（疼痛 NRS、肿胀、疲劳、睡眠、心情、用药、6 项红旗症状 → 立即提示就医）；训练量 / 疼痛 / 活动度趋势；一键生成康复报告链接回传治疗师 |
| 治疗师工作台 | `#/therapist` | 患者列表（本周进度、7 日依从性、疼痛趋势迷你图、状态分级、搜索筛选）、预警面板；患者详情：训练量 / 疼痛 / 动作质量 / 关节活动度图表、打卡记录、随访记录、诊疗笔记；导入患者报告、全部数据备份与恢复 |
| 处方编辑 | `#/rx` | 从康复方案模板载入或在动作库中挑选；组数、次数、目标角度、侧别、保持时间；疗程周数、每周天数、每日次数、复诊日期、注意事项；保存并生成处方链接 + 二维码 |
| 视频随访 | `#/live` | WebRTC 点对点音视频 + 两条数据通道；患者端本机 AI 识别骨架，可选「仅骨架」不传画面；治疗师实时看角度曲线、计数、动作质量，远程下发动作 / 目标 / 开始暂停 / 口令提示；等候室、安全码（emoji）核对、网络质量、断线自动重连；结束后自动生成随访小结 |
| 设备检测 | `#/check` | 摄像头、麦克风、扬声器、信令服务器、P2P / 中继连通性、AI 模型加载 |
| AI 训练 · 康复方案 · 动作库 · 关节活动度 · 康复评估 · 数据中心 · 心率监测 | `#/train` 等 | 沿用 RehabPulse 康脉：14 个康复动作、7 类病症 × 3 阶段方案、AI 量角器、Barthel / NRS、Web Bluetooth 心率带 |
| 使用指南 · 核心技术 · 关于与联系 | `#/guide` `#/tech` `#/contact` | 两端操作步骤、技术原理与开源致谢 |

三语：中文 / English / 한국어（右上角切换）；PWA：可安装到桌面 / 手机主屏。

## 隐私与安全

- **没有服务器保存任何康复数据**：患者档案、处方、打卡、训练与随访记录都只存在本机浏览器（`localStorage`，键名以 `tp-` 开头）。
- **处方 / 报告链接**：内容压缩后放在网址 `#` 之后，`#` 后面的部分不会发送给任何服务器；但拿到链接的人都能读取，请通过私信等私密渠道发送。
- **视频随访**：WebRTC 默认 DTLS-SRTP 端到端加密。云端模式下，「怎么连上对方」的信息经免费公共 MQTT 服务器（EMQX / HiveMQ / Mosquitto，三台同时使用、互为备份）转发，发出前先用会诊码派生的密钥 AES-GCM 加密，服务器只看到密文；直连失败时 TURN 中继转发的也是它无法解密的加密流量。双方可核对屏幕上的安全码（emoji）确认没有中间人。
- **连通性**：双方大多能经 STUN 打洞直连；如果两边都在很严格的网络里（对称 NAT / 公司防火墙）且公共 TURN 中继不可用，可能连不上，可改用手机热点。「设备检测」页可以先测一下。
- 导入的链接 / 文件和对方发来的消息都会经过校验与清洗后才显示。

## 本地运行

1. 双击 **`启动网站.bat`**（需要 Python 3 或 Node.js），浏览器会打开 <http://localhost:8081/>
2. 或在本文件夹运行：`python -m http.server 8081`，再访问 <http://localhost:8081/>

> ⚠ 不要直接双击 `index.html`：`file://` 页面无法加载 AI 模型，摄像头和麦克风也只能在 `localhost` 或 `https` 下使用。

## 目录结构

```
index.html              页面骨架（沿用 RehabPulse / SafePulse-K）
manifest.json · sw.js   PWA（网络优先缓存，只清理自己的 tp-* 缓存）
icon.svg · icon-*.png   图标
assets/css/
  style.css · extra.css · rehab.css   设计系统与康复训练样式（沿用 RehabPulse，改为蓝紫配色）
  tele.css              远程康复组件样式
assets/js/
  app.js                路由 / 页面模板 / 三语 / 交互
  i18n.js · i18n-tele.js 三语字典（沿用 + 远程康复文案）
  store.js              本机数据：患者档案、处方、打卡、报告打包与合并、预警规则、导入数据清洗
  share.js · qr.js      分享链接（deflate + base64url）与二维码
  signal.js · rtc.js    信令（公共 MQTT 云端 / BroadcastChannel 本机 / 同页内存）与 WebRTC 连接
  live.js · patient-agent.js  视频随访诊室与患者端 AI 代理
  patient.js · therapist.js · rx.js · check.js · charts.js · util.js
  trainer.js · rom.js · assess.js · pose-*.js · rehab-data.js · data.js · heart.js · anim.js（沿用 RehabPulse）
assets/vendor/mediapipe/ 离线打包的 MediaPipe Pose Landmarker
```

## 部署

纯静态网站。当前部署在 GitHub Pages（`main` 分支根目录）：改完后 `git add -A`、`git commit`、`git push`，一两分钟后自动更新。
手机使用摄像头需要 https，GitHub Pages 默认提供。

## 开源致谢

- **MediaPipe Tasks Vision**（Google，Apache-2.0）— 姿态估计模型与运行库
- **Trystero**（Dan Motzenbecker，MIT）— 借助公共 MQTT 服务器做 WebRTC 信令的思路；本站自行实现极简 MQTT 3.1.1 客户端，未打包其代码
- **公共网络服务**：EMQX / HiveMQ / Eclipse Mosquitto 公共 MQTT 服务器（信令中转）、PeerJS 公共 TURN 中继、Cloudflare / Google / 小米 STUN（免费服务，不保证可用性）
- **QR Code generator library**（Project Nayuki，MIT）— 二维码编码算法参照
- **MoonWave**（changmengyue, Soul965，MIT）— 动作要点、禁忌与病症三阶段方案结构
- **PostureVision**（Akshara Kumari，MIT）— One Euro 滤波、StableFlag、滞回计数状态机
- **RehabPulse 康脉 / SafePulse-K 安脉** — 网站框架、设计系统与 AI 康复训练模块（本项目前作）

完整许可文本见 `assets/vendor/THIRD_PARTY_LICENSES.txt`。

## 免责声明

本网站是远程康复辅助工具，**不是医疗器械**，不能替代医生或康复治疗师的面诊、诊断与处方。
训练中如出现胸痛、头晕、呼吸困难、疼痛明显加重等情况，请立即停止并就医。
