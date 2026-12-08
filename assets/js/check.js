/* ============================================================
   TelePulse · 远脉 — 设备与网络检测（视频随访前自检）
   浏览器能力 · 摄像头 · 麦克风音量 · 扬声器 · 信令服务器 · P2P 直连（STUN）· 中继（TURN）· AI 姿态模型
   画面与声音只在本机处理；网络检测会连接公共 STUN / TURN 与 MQTT 信令服务器以测试连通性
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const U = TP.U, $ = U.$, esc = U.esc, fmt = U.fmt;

  const L = U.dict({
    zh: {
      kicker: "DEVICE CHECK", title: "设备与网络检测", sub: "视频随访前花 30 秒自检：摄像头、麦克风、扬声器和网络穿透能力，提前发现问题。",
      start: "开始检测", again: "重新检测", tone: "播放测试音", heard: "听到了", notHeard: "没听到", preview: "摄像头预览", micLvl: "麦克风音量（请说几句话）",
      privacy: "检测时的画面与声音只在本机处理，不会上传；网络检测会连接公共 STUN / TURN 与 MQTT 信令服务器，仅用于测试连通性。",
      items: {
        env: "安全环境（HTTPS）", browser: "浏览器能力", camera: "摄像头", mic: "麦克风", speaker: "扬声器", signal: "信令服务器（云端模式）", p2p: "P2P 直连能力", relay: "中继服务器（TURN）", ai: "AI 姿态模型"
      },
      wait: "等待检测", testing: "检测中…",
      envOk: "当前页面运行在安全环境，可以使用摄像头与麦克风。", envBad: "当前不是 HTTPS 或 localhost，浏览器会禁止摄像头与麦克风。请通过 https 地址打开。",
      brOk: "支持 WebRTC、摄像头采集、数据压缩与 WebAssembly。", brMiss: "缺少：{list}。建议使用最新版 Chrome、Edge 或 Safari。",
      camOk: "{label} · {w}×{h} · {fps} fps", camDenied: "摄像头权限被拒绝。请点地址栏左侧的锁形图标，允许使用摄像头后重新检测。", camNone: "没有找到摄像头。没有摄像头也可以用「演示人体」体验，或开启隐私模式只发送骨架。", camBusy: "摄像头被其他程序占用（如会议软件），请关闭后重试。", camErr: "无法打开摄像头：{e}",
      micOk: "检测到声音 · {label}", micQuiet: "没有检测到声音。请确认麦克风未静音，并对着麦克风说话。", micDenied: "麦克风权限被拒绝；视频随访时将无法通话（仍可用文字聊天）。", micNone: "没有找到麦克风。",
      spkAsk: "点击「播放测试音」，确认能听到两声提示音。", spkOk: "扬声器正常。", spkBad: "没有声音：请检查音量、静音键或耳机连接。",
      sigOk: "已连接，用时 {ms} ms", sigSlow: "已连接，但较慢（{ms} ms）", sigBad: "无法连接信令服务器。可改用「同一台电脑 / 局域网」模式，或检查网络防火墙。",
      p2pOk: "可以获取公网地址映射，大多数家庭网络可直接点对点连接。", p2pLan: "只获取到局域网地址：同一网络内可以连接，跨网络需要中继。", p2pBad: "无法收集网络候选地址。",
      relayOk: "中继服务器可用：即使在严格的公司 / 医院网络中也能连通（画质可能略降）。", relayBad: "中继服务器不可用：如果双方都在严格的防火墙后，可能无法连通，可改用手机热点。",
      aiOk: "加载完成 · {d} · 推理约 {ms} ms", aiLoaded: "加载完成 · {d}", aiBad: "AI 模型加载失败：{e}",
      sumOk: "设备与网络就绪，可以开始视频随访。", sumWarn: "基本可用，但有 {n} 项需要注意。", sumBad: "有 {n} 项问题需要处理，处理后请重新检测。", sumIdle: "点击「开始检测」，浏览器会请求摄像头与麦克风权限。",
      goLive: "进入视频随访", goTrain: "去 AI 训练", device: "设备", ua: "浏览器"
    },
    en: {
      kicker: "DEVICE CHECK", title: "Device & Network Check", sub: "Spend 30 seconds before a video follow-up checking your camera, microphone, speakers and network traversal.",
      start: "Start check", again: "Check again", tone: "Play test tone", heard: "I heard it", notHeard: "No sound", preview: "Camera preview", micLvl: "Microphone level (say a few words)",
      privacy: "Video and audio stay on this device during the check. The network test contacts public STUN/TURN servers and MQTT signalling brokers only to test connectivity.",
      items: {
        env: "Secure context (HTTPS)", browser: "Browser features", camera: "Camera", mic: "Microphone", speaker: "Speakers", signal: "Signalling server (cloud mode)", p2p: "Peer-to-peer connectivity", relay: "Relay server (TURN)", ai: "AI pose model"
      },
      wait: "Not tested", testing: "Testing…",
      envOk: "This page runs in a secure context, so the camera and microphone are available.", envBad: "This page isn't on HTTPS or localhost, so the browser blocks the camera and microphone. Open the https address instead.",
      brOk: "WebRTC, camera capture, compression and WebAssembly are supported.", brMiss: "Missing: {list}. Use the latest Chrome, Edge or Safari.",
      camOk: "{label} · {w}×{h} · {fps} fps", camDenied: "Camera permission was denied. Click the lock icon in the address bar, allow the camera, then check again.", camNone: "No camera found. You can still try the demo figure, or use privacy mode to send only the skeleton.", camBusy: "The camera is in use by another app (e.g. a meeting app). Close it and try again.", camErr: "Couldn't open the camera: {e}",
      micOk: "Sound detected · {label}", micQuiet: "No sound detected. Make sure the mic isn't muted and speak into it.", micDenied: "Microphone permission was denied; you won't be able to talk during follow-ups (chat still works).", micNone: "No microphone found.",
      spkAsk: "Click \"Play test tone\" and confirm you hear two beeps.", spkOk: "Speakers work.", spkBad: "No sound: check the volume, mute key or headphones.",
      sigOk: "Connected in {ms} ms", sigSlow: "Connected, but slowly ({ms} ms)", sigBad: "Can't reach the signalling server. Try the \"same computer / LAN\" mode or check your firewall.",
      p2pOk: "A public address mapping was found — most home networks can connect peer-to-peer.", p2pLan: "Only local addresses were found: connections work on the same network; across networks a relay is needed.", p2pBad: "Couldn't gather any network candidates.",
      relayOk: "The relay server works, so calls can connect even on strict corporate or hospital networks (quality may drop slightly).", relayBad: "The relay server is unavailable: if both sides are behind strict firewalls the call may fail — try a phone hotspot.",
      aiOk: "Loaded · {d} · ~{ms} ms per frame", aiLoaded: "Loaded · {d}", aiBad: "AI model failed to load: {e}",
      sumOk: "Your device and network are ready for a video follow-up.", sumWarn: "Usable, but {n} item(s) need attention.", sumBad: "{n} problem(s) need fixing — check again afterwards.", sumIdle: "Click \"Start check\" — the browser will ask for camera and microphone access.",
      goLive: "Go to video follow-up", goTrain: "Go to AI training", device: "Device", ua: "Browser"
    },
    ko: {
      kicker: "DEVICE CHECK", title: "기기 및 네트워크 점검", sub: "영상 상담 전에 30초만 투자해 카메라, 마이크, 스피커, 네트워크 연결성을 미리 점검하세요.",
      start: "점검 시작", again: "다시 점검", tone: "테스트음 재생", heard: "들려요", notHeard: "안 들려요", preview: "카메라 미리보기", micLvl: "마이크 음량 (몇 마디 말해 보세요)",
      privacy: "점검 중 영상과 소리는 이 기기에서만 처리되며 업로드되지 않습니다. 네트워크 점검은 연결성 확인을 위해 공용 STUN/TURN 서버와 MQTT 시그널링 브로커에 접속합니다.",
      items: {
        env: "보안 환경 (HTTPS)", browser: "브라우저 기능", camera: "카메라", mic: "마이크", speaker: "스피커", signal: "시그널링 서버 (클라우드 모드)", p2p: "P2P 직접 연결", relay: "중계 서버 (TURN)", ai: "AI 자세 모델"
      },
      wait: "점검 전", testing: "점검 중…",
      envOk: "보안 환경에서 실행 중이므로 카메라와 마이크를 사용할 수 있습니다.", envBad: "HTTPS나 localhost가 아니어서 브라우저가 카메라와 마이크를 차단합니다. https 주소로 열어 주세요.",
      brOk: "WebRTC, 카메라 캡처, 압축, WebAssembly를 지원합니다.", brMiss: "지원하지 않음: {list}. 최신 Chrome, Edge 또는 Safari를 사용하세요.",
      camOk: "{label} · {w}×{h} · {fps} fps", camDenied: "카메라 권한이 거부되었습니다. 주소창 왼쪽 자물쇠 아이콘에서 카메라를 허용한 뒤 다시 점검하세요.", camNone: "카메라를 찾을 수 없습니다. 데모 인체로 체험하거나 프라이버시 모드로 골격만 보낼 수 있습니다.", camBusy: "다른 프로그램(화상회의 등)이 카메라를 사용 중입니다. 닫고 다시 시도하세요.", camErr: "카메라를 열 수 없습니다: {e}",
      micOk: "소리 감지됨 · {label}", micQuiet: "소리가 감지되지 않았습니다. 마이크 음소거를 확인하고 마이크에 대고 말해 보세요.", micDenied: "마이크 권한이 거부되어 상담 중 통화할 수 없습니다 (채팅은 가능).", micNone: "마이크를 찾을 수 없습니다.",
      spkAsk: "'테스트음 재생'을 눌러 알림음 두 번이 들리는지 확인하세요.", spkOk: "스피커 정상.", spkBad: "소리가 나지 않음: 볼륨, 음소거 키, 이어폰 연결을 확인하세요.",
      sigOk: "{ms} ms 만에 연결됨", sigSlow: "연결됐지만 느림 ({ms} ms)", sigBad: "시그널링 서버에 연결할 수 없습니다. '같은 컴퓨터 / LAN' 모드를 쓰거나 방화벽을 확인하세요.",
      p2pOk: "공인 주소 매핑을 얻었습니다. 대부분의 가정 네트워크에서 P2P 직접 연결이 가능합니다.", p2pLan: "로컬 주소만 얻었습니다. 같은 네트워크에서는 연결되지만 다른 네트워크 간에는 중계가 필요합니다.", p2pBad: "네트워크 후보 주소를 수집할 수 없습니다.",
      relayOk: "중계 서버 사용 가능: 엄격한 회사·병원 네트워크에서도 연결됩니다 (화질은 다소 낮아질 수 있음).", relayBad: "중계 서버 사용 불가: 양쪽 모두 엄격한 방화벽 뒤에 있으면 연결되지 않을 수 있으니 휴대폰 핫스팟을 사용해 보세요.",
      aiOk: "로드 완료 · {d} · 프레임당 약 {ms} ms", aiLoaded: "로드 완료 · {d}", aiBad: "AI 모델 로드 실패: {e}",
      sumOk: "기기와 네트워크가 영상 상담 준비를 마쳤습니다.", sumWarn: "사용 가능하지만 {n}개 항목에 주의가 필요합니다.", sumBad: "{n}개 문제를 해결한 뒤 다시 점검하세요.", sumIdle: "'점검 시작'을 누르면 브라우저가 카메라와 마이크 권한을 요청합니다.",
      goLive: "영상 상담으로", goTrain: "AI 운동으로", device: "기기", ua: "브라우저"
    }
  });

  const IDS = ["env", "browser", "camera", "mic", "speaker", "signal", "p2p", "relay", "ai"];
  const ICON = { wait: "○", run: "", ok: "✓", warn: "!", bad: "✕" };
  let C = null;   /* 当前检测会话：媒体流 / 音频上下文 / 动画 */

  function pageHTML() {
    const s = L();
    return `
    <div class="page" data-page="check">
      <section class="section wrap">
        <div class="section-head compact">
          <span class="kicker">${s.kicker}</span>
          <h2 class="section-title"><span class="grad">${s.title}</span></h2>
          <p class="section-sub">${s.sub}</p>
        </div>
        <div class="ck-grid">
          <div class="card ck-media reveal">
            <h3 class="tr-h">📷 ${s.preview}</h3>
            <div class="ck-video"><video id="ckVideo" playsinline muted></video><div class="ck-video-ph" id="ckPh">📷</div></div>
            <div class="ck-meter"><span>🎙 ${s.micLvl}</span><div class="ck-bar"><i id="ckLvl"></i></div></div>
            <div class="ck-btns">
              <button class="btn btn-primary" id="ckStart">▶ ${s.start}</button>
              <button class="btn btn-ghost" id="ckTone">🔊 ${s.tone}</button>
            </div>
            <div class="ck-spk" id="ckSpk" style="display:none"><button class="btn btn-ghost btn-sm" data-heard="1">✓ ${s.heard}</button><button class="btn btn-ghost btn-sm" data-heard="0">✕ ${s.notHeard}</button></div>
            <p class="ck-info" id="ckInfo"></p>
          </div>
          <div class="card ck-list reveal reveal-d1">
            ${IDS.map(id => `<div class="ck-item wait" id="ck-${id}"><span class="ck-ico">${ICON.wait}</span><div><b>${s.items[id]}</b><small>${s.wait}</small></div></div>`).join("")}
          </div>
        </div>
        <div class="card ck-sum reveal" id="ckSum"><p>${s.sumIdle}</p></div>
        <p class="disclaimer-line">🔒 ${s.privacy}</p>
      </section>
    </div>`;
  }

  function set(id, st, detail) {
    if (!C) return;
    C.res[id] = st;
    const el = $("ck-" + id);
    if (!el) return;
    el.className = "ck-item " + st;
    el.querySelector(".ck-ico").innerHTML = st === "run" ? '<span class="spin"></span>' : ICON[st];
    el.querySelector("small").innerHTML = detail;
    summary();
  }
  function summary() {
    const s = L(), box = $("ckSum");
    if (!box || !C) return;
    const v = Object.values(C.res);
    if (v.includes("run") || v.length < IDS.length) { box.innerHTML = `<p><span class="spin"></span> ${s.testing}</p>`; return; }
    const bad = v.filter(x => x === "bad").length, warn = v.filter(x => x === "warn" || x === "wait").length;
    box.className = "card ck-sum " + (bad ? "bad" : warn ? "warn" : "ok");
    box.innerHTML = `<p>${bad ? "✕ " + fmt(s.sumBad, { n: bad }) : warn ? "! " + fmt(s.sumWarn, { n: warn }) : "✓ " + s.sumOk}</p>
      <div class="ck-btns"><a class="btn btn-primary" href="#/live">📹 ${s.goLive}</a><a class="btn btn-ghost" href="#/train">▶ ${s.goTrain}</a></div>`;
  }

  function init() {
    cleanup();
    C = { res: {}, streams: [], ac: null, raf: 0, alive: true };
    const s = L();
    $("ckStart").onclick = run;
    $("ckTone").onclick = tone;
    document.querySelectorAll("#ckSpk [data-heard]").forEach(b => b.addEventListener("click", () => {
      set("speaker", b.dataset.heard === "1" ? "ok" : "bad", b.dataset.heard === "1" ? s.spkOk : s.spkBad);
      $("ckSpk").style.display = "none";
    }));
    const ua = navigator.userAgent;
    const br = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "—";
    $("ckInfo").textContent = `${s.ua}: ${br} · ${s.device}: ${/Mobi|Android|iPhone|iPad/.test(ua) ? "📱" : "💻"} ${screen.width}×${screen.height}`;
  }

  async function run() {
    const s = L();
    stopMedia();
    if (!C) return;
    C.res = {};
    IDS.forEach(id => set(id, "run", s.testing));
    set("speaker", "wait", s.spkAsk);
    $("ckStart").innerHTML = "↺ " + s.again;
    envCheck(); browserCheck();
    const tasks = [mediaCheck(), signalCheck(), iceCheck(), aiCheck()];
    await Promise.all(tasks.map(p => p.catch(() => {})));
  }

  function envCheck() {
    const s = L();
    set("env", window.isSecureContext ? "ok" : "bad", window.isSecureContext ? s.envOk : s.envBad);
  }
  function browserCheck() {
    const s = L();
    const need = {
      WebRTC: typeof RTCPeerConnection === "function",
      getUserMedia: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
      WebAssembly: typeof WebAssembly === "object",
      CompressionStream: typeof CompressionStream === "function",
      BroadcastChannel: typeof BroadcastChannel === "function"
    };
    const miss = Object.keys(need).filter(k => !need[k]);
    const hard = miss.filter(k => k === "WebRTC" || k === "getUserMedia");
    set("browser", hard.length ? "bad" : miss.length ? "warn" : "ok", miss.length ? fmt(s.brMiss, { list: miss.join(", ") }) : s.brOk);
  }

  async function mediaCheck() {
    const s = L();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      set("camera", "bad", s.envBad); set("mic", "bad", s.envBad); return;
    }
    let stream = null, audioErr = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      audioErr = e;
      try { stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } } }); } catch (e2) {
        set("camera", "bad", camMsg(e2));
        try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); audioErr = null; } catch (e3) { audioErr = e3; }
      }
    }
    if (!C || !C.alive) { if (stream) stream.getTracks().forEach(t => t.stop()); return; }
    if (stream) C.streams.push(stream);
    const vt = stream && stream.getVideoTracks()[0];
    if (vt) {
      const st = vt.getSettings ? vt.getSettings() : {};
      const v = $("ckVideo");
      v.srcObject = new MediaStream([vt]);
      v.play().catch(() => {});
      $("ckPh").style.display = "none";
      const label = esc((vt.label || "Camera").replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)\s*$/i, "").slice(0, 40));
      set("camera", "ok", fmt(s.camOk, { label, w: st.width || "?", h: st.height || "?", fps: st.frameRate ? Math.round(st.frameRate) : "?" }));
    }
    const at = stream && stream.getAudioTracks()[0];
    if (!at) {
      const name = audioErr && audioErr.name;
      set("mic", name === "NotAllowedError" || name === "SecurityError" ? "warn" : "warn", name === "NotFoundError" || name === "OverconstrainedError" ? s.micNone : s.micDenied);
      return;
    }
    micMeter(at);
  }
  function camMsg(e) {
    const s = L(), n = e && e.name;
    if (n === "NotAllowedError" || n === "SecurityError") return s.camDenied;
    if (n === "NotFoundError" || n === "OverconstrainedError") return s.camNone;
    if (n === "NotReadableError" || n === "AbortError") return s.camBusy;
    return fmt(s.camErr, { e: esc(n || String(e)) });
  }
  function micMeter(track) {
    const s = L(), AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { set("mic", "warn", s.micQuiet); return; }
    const ac = new AC();
    C.ac = ac;
    const src = ac.createMediaStreamSource(new MediaStream([track]));
    const an = ac.createAnalyser();
    an.fftSize = 1024;
    src.connect(an);
    const buf = new Float32Array(an.fftSize);
    const label = esc((track.label || "Mic").slice(0, 40));
    let peak = 0, heard = false;
    const t0 = performance.now();
    const tick = () => {
      if (!C || !C.alive || C.ac !== ac) return;
      an.getFloatTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
      const rms = Math.sqrt(sum / buf.length);
      peak = Math.max(rms, peak * 0.95);
      const lvl = $("ckLvl");
      if (lvl) lvl.style.width = Math.min(100, Math.round(Math.sqrt(peak) * 260)) + "%";
      if (!heard && rms > 0.02) { heard = true; set("mic", "ok", fmt(s.micOk, { label })); }
      if (!heard && performance.now() - t0 > 8000 && C.res.mic === "run") set("mic", "warn", s.micQuiet);
      C.raf = requestAnimationFrame(tick);
    };
    if (ac.state === "suspended") ac.resume().catch(() => {});
    tick();
  }
  function tone() {
    const s = L(), AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ac = new AC();
    [0, 0.45].forEach(t => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = t ? 880 : 660;
      g.gain.setValueAtTime(0.0001, ac.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.25, ac.currentTime + t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t + 0.35);
      o.connect(g).connect(ac.destination);
      o.start(ac.currentTime + t); o.stop(ac.currentTime + t + 0.4);
    });
    setTimeout(() => ac.close().catch(() => {}), 1200);
    if (C) {
      if (C.res.speaker !== "ok") set("speaker", "wait", s.spkAsk);
      $("ckSpk").style.display = "";
    }
  }

  async function signalCheck() {
    const s = L();
    try {
      const ms = await Promise.race([TP.Signal.ping("cloud"), new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 9000))]);
      set("signal", ms < 3000 ? "ok" : "warn", fmt(ms < 3000 ? s.sigOk : s.sigSlow, { ms }));
    } catch (e) { set("signal", "bad", s.sigBad); }
  }

  async function iceCheck() {
    const s = L();
    if (typeof RTCPeerConnection !== "function") { set("p2p", "bad", s.p2pBad); set("relay", "bad", s.relayBad); return; }
    const pc = new RTCPeerConnection({ iceServers: TP.Link.ICE });
    const types = new Set();
    try {
      pc.createDataChannel("probe");
      pc.onicecandidate = e => { const m = e.candidate && / typ (\w+)/.exec(e.candidate.candidate || ""); if (m) types.add(m[1]); };
      await pc.setLocalDescription(await pc.createOffer());
      await new Promise(res => {
        const t = setTimeout(res, 10000);
        pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === "complete") { clearTimeout(t); res(); } };
        if (pc.iceGatheringState === "complete") { clearTimeout(t); res(); }
      });
    } catch (e) {}
    pc.close();
    if (!C || !C.alive) return;
    set("p2p", types.has("srflx") ? "ok" : types.has("host") ? "warn" : "bad", types.has("srflx") ? s.p2pOk : types.has("host") ? s.p2pLan : s.p2pBad);
    set("relay", types.has("relay") ? "ok" : "warn", types.has("relay") ? s.relayOk : s.relayBad);
  }

  async function aiCheck() {
    const s = L();
    try {
      await TP.PoseAI.load();
      if (!C || !C.alive) return;
      const ms = TP.PoseAI.ms;
      set("ai", "ok", ms ? fmt(s.aiOk, { d: TP.PoseAI.delegate, ms: Math.round(ms) }) : fmt(s.aiLoaded, { d: TP.PoseAI.delegate }));
    } catch (e) { set("ai", "bad", fmt(s.aiBad, { e: esc(TP.PoseAI.error || e.message || e) })); }
  }

  function stopMedia() {
    if (!C) return;
    cancelAnimationFrame(C.raf);
    C.streams.forEach(st => st.getTracks().forEach(t => { try { t.stop(); } catch (e) {} }));
    C.streams = [];
    if (C.ac) { C.ac.close().catch(() => {}); C.ac = null; }
    const v = $("ckVideo"); if (v) v.srcObject = null;
  }
  function cleanup() {
    if (!C) return;
    stopMedia();
    C.alive = false;
    C = null;
  }

  TP.check = { pageHTML, init, cleanup };
})();
