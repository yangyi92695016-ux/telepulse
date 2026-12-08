/* ============================================================
   TelePulse · 远脉 — 训练心率监测（沿用 SafePulse-K 心率引擎）
   Web Bluetooth · 标准 Heart Rate Service (0x180D / 0x2A37)，支持大多数心率带 / 智能手表
   RR 间隔解析 → HRV(SDNN/RMSSD) → 训练心率上限 / 过缓 / 骤升判定 → 蜂鸣 + 桌面通知
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const T = () => TP.I18N[TP.LANG.current] || TP.I18N.zh;

  const H = {
    hr: 74, real: false, connected: false, deviceName: "",
    battery: null, rssi: null,
    /* RR 数据窗口 */
    rr: [],           /* RR 间隔 ms（最多 120 个） */
    sdnn: 0, rmssd: 0, rhr: 0,
    /* 状态机 */
    status: "ok",     /* ok / watch / danger */
    alerts: [],       /* [{time, kind, msg}] */
    _lastAlert: 0, _lastNotif: 0,
    _states: { tach: 0, brady: 0, spike: 0, lowhrv: 0 },
    _hrHist: [],      /* 10 秒 HR 历史 */
    _watchBaseline: 74,
    notifGranted: false,
    limit: (function () { try { return +localStorage.getItem("tp-hr-limit") || 120; } catch (e) { return 120; } })(),
    onAlert: null     /* 外部联动回调 */
  };

  function isSupported() { return typeof navigator !== "undefined" && !!navigator.bluetooth; }

  /* ---------- BLE 解析 ---------- */
  function parseHR(v) {
    const flags = v.getUint8(0);
    const is16 = flags & 1;
    const hr = is16 ? v.getUint16(1, true) : v.getUint8(1);
    if (flags & 0x10) { /* RR-interval present */
      let off = is16 ? 3 : 2;
      while (off + 1 < v.byteLength) {
        const rr = v.getUint16(off, true) / 1024 * 1000; /* 秒→ms */
        if (rr > 200 && rr < 3000) {
          H.rr.push(rr);
          if (H.rr.length > 120) H.rr.shift();
        }
        off += 2;
      }
    }
    return hr;
  }

  function computeHRV() {
    if (H.rr.length < 4) { H.sdnn = 0; H.rmssd = 0; return; }
    const arr = H.rr.slice(-60);
    const n = arr.length;
    const mean = arr.reduce((a, b) => a + b, 0) / n;
    let ss = 0;
    arr.forEach(r => { ss += (r - mean) * (r - mean); });
    H.sdnn = Math.sqrt(ss / (n - 1));
    let rss = 0;
    for (let i = 1; i < n; i++) rss += Math.pow(arr[i] - arr[i - 1], 2);
    H.rmssd = Math.sqrt(rss / (n - 1));
    /* 静息心率估算：RR 均值 → 60 秒窗口 */
    H.rhr = Math.round(60000 / mean);
  }

  /* ---------- 危险判定状态机（每秒评估） ---------- */
  function evaluate(dtMs) {
    const s = H._states;
    const hr = H.hr;
    /* 10 秒 HR 历史 */
    H._hrHist.push(hr);
    if (H._hrHist.length > 10) H._hrHist.shift();

    if (hr > H.limit) { s.tach += dtMs; } else { s.tach = 0; }
    if (hr < 50) { s.brady += dtMs; } else { s.brady = 0; }
    if (H._hrHist.length >= 10) {
      const rise = hr - H._hrHist[0];
      if (rise >= 30) { s.spike += dtMs; } else { s.spike = Math.max(0, s.spike - dtMs); }
    }
    if (H.sdnn > 0 && H.sdnn < 20) { s.lowhrv += dtMs; } else { s.lowhrv = Math.max(0, s.lowhrv - dtMs * 2); }

    let danger = false, watch = false;
    const h = T().health;
    if (s.tach >= 10000) { fire("tach", "⚠ " + h.th.tach.replace("{n}", H.limit) + " · " + Math.round(hr) + " bpm"); danger = true; }
    if (s.brady >= 10000) { fire("brady", "⚠ " + h.th.brady + " · " + Math.round(hr) + " bpm"); danger = true; }
    if (s.spike >= 3000) { fire("spike", "⚠ " + h.th.spike + " · " + Math.round(hr) + " bpm"); danger = true; }
    if (s.lowhrv >= 60000 && H.sdnn > 0) { fire("lowhrv", "⚠ " + h.th.lowHRV + " · SDNN " + H.sdnn.toFixed(0) + " ms"); watch = true; }
    H.status = danger ? "danger" : (watch || hr > H.limit - 10 ? "watch" : "ok");
  }

  function fire(kind, msg) {
    const now = Date.now();
    if (now - H._lastAlert < 25000) return; /* 同类型冷却 25s */
    H._lastAlert = now;
    H.alerts.unshift({ time: new Date().toLocaleTimeString(), kind, msg });
    if (H.alerts.length > 20) H.alerts.pop();
    /* 声音 */
    beep();
    /* 桌面通知 */
    if (H.notifGranted && now - H._lastNotif > 20000 && typeof Notification !== "undefined") {
      H._lastNotif = now;
      try { new Notification("⚠ RehabPulse " + T().health.status.danger, { body: msg, tag: "tp-health" }); } catch (e) {}
    }
    /* 手机震动 */
    if (navigator.vibrate) { try { navigator.vibrate([200, 100, 200]); } catch (e) {} }
    /* 数据中心记录 */
    if (TP.dataCenter) TP.dataCenter.add("calc", { desc: msg, value: T().health.alarm });
    /* 联动回调（live 等） */
    if (H.onAlert) { try { H.onAlert(kind, msg); } catch (e) {} }
    refreshUI();
  }

  function beep() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!H._audio) H._audio = new AC();
    if (H._audio.state === "suspended") H._audio.resume();
    const t0 = H._audio.currentTime;
    [0, .3, .6].forEach((dt, i) => {
      const o = H._audio.createOscillator();
      const g = H._audio.createGain();
      o.type = "square";
      o.frequency.value = i === 2 ? 1180 : 880;
      g.gain.setValueAtTime(.0001, t0 + dt);
      g.gain.exponentialRampToValueAtTime(.18, t0 + dt + .02);
      g.gain.exponentialRampToValueAtTime(.0001, t0 + dt + .25);
      o.connect(g); g.connect(H._audio.destination);
      o.start(t0 + dt); o.stop(t0 + dt + .28);
    });
  }

  /* ---------- 连接 ---------- */
  async function connect() {
    const h = T().health;
    if (!isSupported()) { TP.app.toast("⚠ " + h.tip); return false; }
    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: ["heart_rate"] }],
        optionalServices: ["heart_rate", "battery_service"]
      });
      H.deviceName = device.name || "Watch";
      const server = await device.gatt.connect();
      H._gatt = device.gatt;
      const service = await server.getPrimaryService("heart_rate");
      const chr = await service.getCharacteristic("heart_rate_measurement");
      await chr.startNotifications();
      chr.addEventListener("characteristicvaluechanged", ev => {
        H.hr = parseHR(ev.target.value);
        computeHRV();
      });
      /* 电量（可选） */
      try {
        const bs = await server.getPrimaryService("battery_service");
        const bc = await bs.getCharacteristic("battery_level");
        H.battery = (await bc.readValue()).getUint8(0);
      } catch (e) { H.battery = null; }
      H.connected = true; H.real = true;
      H.rssi = null;
      device.addEventListener("gattserverdisconnected", () => {
        H.connected = false; H.real = false;
        const hh = T().health;
        fire("dis", "⚠ " + hh.th.dis);
        refreshUI();
      });
      /* 通知权限 */
      if (typeof Notification !== "undefined" && Notification.permission === "default") {
        Notification.requestPermission().then(p => { H.notifGranted = p === "granted"; });
      } else if (typeof Notification !== "undefined") {
        H.notifGranted = Notification.permission === "granted";
      }
      TP.app.toast("✓ " + h.nConnected + " · " + H.deviceName);
      refreshUI();
      return true;
    } catch (e) {
      H.connected = false; H.real = false;
      refreshUI();
      return false;
    }
  }

  function disconnect() {
    try { if (H._gatt && H._gatt.connected) H._gatt.disconnect(); } catch (e) {}
    H.connected = false; H.real = false;
    refreshUI();
  }

  /* ---------- UI 刷新（health 页） ---------- */
  function refreshUI() {
    const h = T().health;
    const hrEl = document.getElementById("phHr");
    if (hrEl) hrEl.textContent = H.real && H.hr ? Math.round(H.hr) : "—";
    const statusEl = document.getElementById("phStatus");
    if (statusEl) {
      statusEl.textContent = H.connected ? h.status[H.status] : h.sim;
      statusEl.className = "ph-status " + (H.connected ? H.status : "sim");
    }
    const wave = document.getElementById("phWave");
    if (wave) drawWave(wave);
    ["phSDNN", "phRMSSD", "phRHR"].forEach((id, i) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = i === 0 ? (H.sdnn ? H.sdnn.toFixed(0) + " ms" : "—") : i === 1 ? (H.rmssd ? H.rmssd.toFixed(0) + " ms" : "—") : (H.rhr ? H.rhr + " bpm" : "—");
    });
    const lim = document.getElementById("phLimit");
    if (lim) lim.textContent = H.limit + " bpm";
    const dev = document.getElementById("phDevice");
    if (dev) dev.textContent = H.connected ? (H.deviceName + (H.battery != null ? " · " + H.battery + "%" : "")) : "—";
    const btn = document.querySelector("[data-heart-btn]");
    if (btn) btn.textContent = H.connected ? "◉ " + h.disconnect : "♥ " + h.connect;
    const log = document.getElementById("phLog");
    if (log) {
      log.innerHTML = H.alerts.length ? H.alerts.map(a => `<div class="ph-log-item"><span>${a.time}</span><b>${a.msg}</b></div>`).join("") : `<div class="m-empty">${h.noAlerts}</div>`;
    }
  }

  /* 实时波形（用 RR 节奏或模拟） */
  const waveData = [];
  function drawWave(c) {
    if (!c) return;
    const ctx = c.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = c.clientWidth * dpr, hgt = 140 * dpr;
    if (c.width !== Math.floor(w)) { c.width = Math.floor(w); c.height = Math.floor(hgt); }
    if (H.real && H.hr) waveData.push(H.hr); else waveData.length = 0;
    if (waveData.length > 120) waveData.shift();
    ctx.clearRect(0, 0, w, hgt);
    if (!waveData.length) {
      ctx.fillStyle = "rgba(159,178,204,.7)"; ctx.font = `${13 * dpr}px sans-serif`;
      ctx.fillText((T().health && T().health.sim) || "—", 12 * dpr, hgt / 2);
      return;
    }
    ctx.strokeStyle = "rgba(90,160,255,.08)";
    for (let y = 0; y < hgt; y += hgt / 4) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    const min = 40, max = 180;
    const col = H.status === "danger" ? "#ff4757" : H.status === "watch" ? "#f7b731" : "#2ed573";
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.2 * dpr;
    ctx.beginPath();
    waveData.forEach((v, i) => {
      const x = (i / 119) * w;
      const y = hgt - ((v - min) / (max - min)) * (hgt - 16 * dpr) - 8 * dpr;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    /* 危险区 */
    ctx.fillStyle = "rgba(255,71,87,.1)";
    ctx.fillRect(0, 0, w, hgt - ((H.limit - min) / (max - min)) * (hgt - 16 * dpr) - 8 * dpr);
  }

  /* ---------- 模拟循环 + 评估循环 ---------- */
  let lastEval = 0;
  function init() {
    if (H._inited) return;
    H._inited = true;
    if (typeof Notification !== "undefined" && Notification.permission === "granted") H.notifGranted = true;
    TP.anim.raf(now => {
      /* 未连接真实手表时不产生任何模拟数据 */
      if (!H.real) {
        H.hr = 0; H.rr = []; H.sdnn = 0; H.rmssd = 0; H.rhr = 0; H.status = "ok";
        H._hrHist = []; H._states = { tach: 0, brady: 0, spike: 0, lowhrv: 0 };
      }
      /* 每秒评估一次（仅真实数据） */
      if (!lastEval) lastEval = now;
      if (now - lastEval >= 1000) {
        if (H.real) evaluate(now - lastEval);
        lastEval = now;
        if (document.querySelector(".ph-status") || document.querySelector("[data-heart-btn]")) refreshUI();
      }
    }, 20, true);
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-heart-btn]");
      if (!b) return;
      if (H.connected) disconnect(); else connect();
    });
  }

  TP.heart = {
    init, connect, disconnect, refreshUI,
    setLimit(n) { H.limit = Math.max(80, Math.min(200, Math.round(n) || 120)); try { localStorage.setItem("tp-hr-limit", H.limit); } catch (e) {} refreshUI(); },
    get limit() { return H.limit; },
    isSupported,
    get hr() { return H.hr; }, get real() { return H.real; }, get status() { return H.status; },
    get sdnn() { return H.sdnn; }, get rmssd() { return H.rmssd; }, get rhr() { return H.rhr; },
    set onAlert(fn) { H.onAlert = fn; }, get alerts() { return H.alerts; },
    get battery() { return H.battery; }, get deviceName() { return H.deviceName; }
  };
})();
