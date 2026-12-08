/* ============================================================
   TelePulse · 远脉 — 远程随访连接（WebRTC 点对点）
   · 音视频 + 两条数据通道：
       ctrl（可靠、有序）：指令 / 文字消息 / 计数事件 / 训练状态
       pose（不可靠、无序、不重传）：骨架关键点流，丢一帧不等，保证低延迟
   · 预先建立音频、视频收发器，开关摄像头 / 「仅骨架」模式只需 replaceTrack，无需重新协商
   · 等候室：患者呼叫 → 治疗师确认后才建立连接；忙线自动告知
   · 断线：患者端自动 ICE 重启，30 秒内恢复则无感续连
   · 安全码：双方 DTLS 证书指纹的哈希，两端一致即可确认端到端加密链路未被中间人替换
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const U = TP.U;
  const PREFIX = "tpx-room-";
  /* STUN 用于获取公网地址打洞直连（Cloudflare / Google / 小米，国内外都能连上其中之一）；
     TURN 为 PeerJS 提供的公共中继（直连失败时兜底，可用性取决于对方服务器与所在网络） */
  const ICE_CLOUD = [
    { urls: ["stun:stun.cloudflare.com:3478", "stun:stun.l.google.com:19302"] },
    { urls: "stun:stun.miwifi.com:3478" },
    { urls: ["turn:eu-0.turn.peerjs.com:3478", "turn:us-0.turn.peerjs.com:3478"], username: "peerjs", credential: "peerjsp" }
  ];
  const SAS_EMOJI = ["🍎", "🍊", "🍋", "🍉", "🍇", "🍓", "🍒", "🍑", "🍍", "🥕", "🌽", "🍄", "🌵", "🌻", "🌹", "🌲",
    "🌙", "⭐", "⛅", "⚡", "⛄", "🔥", "💧", "🌈", "🐶", "🐱", "🐭", "🐰", "🐻", "🐼", "🐨", "🐯",
    "🦁", "🐮", "🐷", "🐸", "🐵", "🐔", "🐧", "🐦", "🐢", "🐙", "🐳", "🐬", "🐟", "🦋", "🐝", "🐞",
    "🚲", "🚗", "🚀", "⛵", "🚂", "🎈", "🎁", "🎵", "🎨", "⚽", "🏀", "🔑", "🔔", "💡", "📚", "⏰"];

  const sd = d => (d ? { type: d.type, sdp: d.sdp } : null);

  class Link {
    constructor(o) {
      this.role = o.role;                 /* host = 治疗师（开房间），guest = 患者（呼叫） */
      this.mode = o.mode || "cloud";
      this.code = String(o.code || "");
      this.meta = o.meta || {};
      this.subs = {};
      this.state = "idle";
      this.requests = new Map();
      this.pendingCand = [];
      this.early = new Map();             /* 先于 OFFER 到达的网络候选（云端信令经多台服务器转发，可能乱序） */
      this.local = { audio: null, video: null };
      this.remoteStream = new MediaStream();
      this.stats = {};
    }
    on(ev, fn) { (this.subs[ev] = this.subs[ev] || new Set()).add(fn); return this; }
    emit(ev, data) { (this.subs[ev] || []).forEach(f => { try { f(data); } catch (e) { console.error(e); } }); }
    setState(s, info) { this.state = s; this.emit("state", { state: s, info }); }

    /* ---------- 治疗师：开设随访室 ---------- */
    async host() {
      this.sig = new TP.Signal(PREFIX + this.code, this.mode, { room: this.code });
      this.sig.on(m => this.onSignal(m));
      this.setState("opening");
      try { await this.sig.open(); }
      catch (e) { if (this.sig) this.sig.close(); this.sig = null; if (!this.closed) this.setState("closed", e.code || "network"); throw e; }
      this.setState("waiting");
    }

    /* ---------- 患者：呼叫随访室 ---------- */
    async join() {
      this.sig = new TP.Signal(PREFIX + "g-" + U.rid(10), this.mode, { room: this.code });
      this.sig.on(m => this.onSignal(m));
      this.setState("opening");
      try { await this.sig.open(); }
      catch (e) { if (this.sig) this.sig.close(); this.sig = null; if (!this.closed) this.setState("closed", e.code || "network"); throw e; }
      if (this.closed) return;
      this.peer = PREFIX + this.code;
      this.sid = U.rid(8);
      this.createPC();
      this.ctrl = this.pc.createDataChannel("ctrl", { ordered: true });
      this.fast = this.pc.createDataChannel("pose", { ordered: false, maxRetransmits: 0 });
      this.bindChannel(this.ctrl); this.bindChannel(this.fast);
      this.tx = {
        audio: this.pc.addTransceiver("audio", { direction: "sendrecv" }),
        video: this.pc.addTransceiver("video", { direction: "sendrecv" })
      };
      await this.applyTracks();
      if (this.closed || !this.pc) return;
      const offer = await this.pc.createOffer();
      if (this.closed || !this.pc) return;
      await this.pc.setLocalDescription(offer);
      if (this.closed || !this.sig || !this.pc) return;
      this.sig.send(this.peer, "OFFER", { sid: this.sid, sdp: sd(this.pc.localDescription), meta: this.meta });
      this.setState("calling");
      clearTimeout(this.callTimer);
      this.callTimer = setTimeout(() => { if (this.state === "calling") this.fail("noanswer"); }, 90000);
    }

    async onSignal(m) {
      const p = m.payload || {};
      switch (m.type) {
        case "_OPEN": this.emit("signal", "open"); return;
        case "_CLOSED": this.emit("signal", "reconnecting"); return;
        case "_ERROR": this.emit("signal", "error"); return;
        case "EXPIRE": if (this.role === "guest" && this.state === "calling" && m.src === this.peer) this.fail("notfound"); return;
        case "LEAVE": if (m.src && m.src === this.peer) this.endSession("peer"); if (this.requests.has(m.src)) { this.requests.delete(m.src); this.emit("cancel", m.src); } return;
      }
      if (this.role === "host" && m.type === "OFFER") return this.onOffer(m.src, p);
      if (this.role === "host" && m.type === "CANDIDATE" && m.src !== this.peer) {
        const r = this.requests.get(m.src);
        if (r) { if (r.sid === p.sid) r.cands.push(p.c); } else this.stashEarly(m.src, p);
        return;
      }
      if (!this.peer || m.src !== this.peer || p.sid !== this.sid) return;
      if (m.type === "ANSWER") return this.onAnswer(p);
      if (m.type === "CANDIDATE") return this.addCandidate(p.c);
    }

    /* ---------- 治疗师：等候室 ---------- */
    onOffer(src, p) {
      if (this.peer && src === this.peer && p.sid === this.sid) return this.renegotiate(p);   /* 患者端 ICE 重启 */
      if (this.peer) { this.sig.send(src, "ANSWER", { sid: p.sid, busy: true }); return; }
      const known = this.requests.get(src) || this.early.get(src);
      this.early.delete(src);
      const req = { src, sid: p.sid, sdp: p.sdp, meta: p.meta || {}, cands: known && known.sid === p.sid ? known.cands : [] };
      this.requests.set(src, req);
      this.emit("request", { src, meta: req.meta, accept: () => this.accept(src), reject: () => this.reject(src) });
    }
    stashEarly(src, p) {
      const now = Date.now();
      this.early.forEach((v, k) => { if (now - v.t > 60000) this.early.delete(k); });
      const e = this.early.get(src);
      if (e && e.sid === p.sid) { if (e.cands.length < 40) e.cands.push(p.c); }
      else if (this.early.size < 20) this.early.set(src, { sid: p.sid, cands: [p.c], t: now });
    }
    async accept(src) {
      const req = this.requests.get(src);
      if (!req || this.peer) return false;
      this.requests.delete(src);
      this.requests.forEach((r, s) => this.sig.send(s, "ANSWER", { sid: r.sid, busy: true }));
      this.requests.clear();
      this.peer = src; this.sid = req.sid; this.peerMeta = req.meta;
      this.emit("peer", req.meta);
      this.createPC();
      this.pc.ondatachannel = e => {
        const ch = e.channel;
        if (ch.label === "pose") this.fast = ch; else this.ctrl = ch;
        this.bindChannel(ch);
      };
      try {
        await this.pc.setRemoteDescription(req.sdp);
        const trs = this.pc.getTransceivers();
        this.tx = {
          audio: trs.find(t => t.receiver && t.receiver.track && t.receiver.track.kind === "audio"),
          video: trs.find(t => t.receiver && t.receiver.track && t.receiver.track.kind === "video")
        };
        Object.values(this.tx).forEach(t => { if (t) t.direction = "sendrecv"; });
        await this.applyTracks();
        const ans = await this.pc.createAnswer();
        await this.pc.setLocalDescription(ans);
        this.sig.send(src, "ANSWER", { sid: this.sid, sdp: sd(this.pc.localDescription), meta: this.meta });
        req.cands.forEach(c => this.addCandidate(c));
        this.setState("connecting");
        clearTimeout(this.callTimer);
        this.callTimer = setTimeout(() => { if (this.state === "connecting") this.endSession("timeout"); }, 45000);
        return true;
      } catch (e) {
        console.warn(e);
        this.endSession("error");
        return false;
      }
    }
    reject(src) {
      const r = this.requests.get(src);
      if (!r) return;
      this.requests.delete(src);
      this.sig.send(src, "ANSWER", { sid: r.sid, reject: true });
    }
    async renegotiate(p) {
      try {
        await this.pc.setRemoteDescription(p.sdp);
        const ans = await this.pc.createAnswer();
        await this.pc.setLocalDescription(ans);
        this.sig.send(this.peer, "ANSWER", { sid: this.sid, sdp: sd(this.pc.localDescription) });
      } catch (e) { console.warn(e); }
    }

    /* ---------- 患者：收到应答 ---------- */
    async onAnswer(p) {
      if (p.reject) return this.fail("rejected");
      if (p.busy) return this.fail("busy");
      if (!p.sdp || !this.pc) return;
      try {
        await this.pc.setRemoteDescription(p.sdp);
        if (p.meta) { this.peerMeta = p.meta; this.emit("peer", p.meta); }
        this.pendingCand.splice(0).forEach(c => this.pc.addIceCandidate(c).catch(() => {}));
        if (this.state === "calling") this.setState("connecting");
      } catch (e) { console.warn(e); }
    }
    addCandidate(c) {
      if (!c) return;
      if (!this.pc || !this.pc.remoteDescription) { this.pendingCand.push(c); return; }
      this.pc.addIceCandidate(c).catch(() => {});
    }

    /* ---------- 连接 ---------- */
    createPC() {
      const pc = new RTCPeerConnection({ iceServers: this.mode === "cloud" ? ICE_CLOUD : [] });
      this.pc = pc;
      this.pendingCand = [];
      this.remoteStream = new MediaStream();
      pc.onicecandidate = e => {
        if (e.candidate && this.peer && this.sig) this.sig.send(this.peer, "CANDIDATE", { sid: this.sid, c: e.candidate.toJSON() });
      };
      pc.ontrack = e => {
        const s = this.remoteStream;
        s.getTracks().filter(t => t.kind === e.track.kind && t !== e.track).forEach(t => s.removeTrack(t));
        if (!s.getTracks().includes(e.track)) s.addTrack(e.track);
        const fire = () => this.emit("track", s);
        e.track.addEventListener("unmute", fire);
        e.track.addEventListener("mute", fire);
        fire();
      };
      pc.onconnectionstatechange = () => this.onConn();
      pc.oniceconnectionstatechange = () => {
        if (pc.iceConnectionState === "failed" && this.role === "guest") this.restartIce();
      };
    }
    onConn() {
      if (!this.pc) return;
      const s = this.pc.connectionState;
      if (s === "connected") {
        clearTimeout(this.callTimer); clearTimeout(this.dropTimer); clearTimeout(this.giveUp);
        const first = !this.connectedAt;
        if (first) this.connectedAt = Date.now();
        this.setState("connected", first ? "first" : "resumed");
        this.startStats();
        if (first) this.computeSAS();
      } else if (s === "disconnected") {
        this.setState("reconnecting");
        clearTimeout(this.dropTimer);
        this.dropTimer = setTimeout(() => {
          if (this.pc && this.pc.connectionState !== "connected" && this.role === "guest") this.restartIce();
        }, 3000);
        this.armGiveUp();
      } else if (s === "failed") {
        this.setState("reconnecting");
        if (this.role === "guest") this.restartIce();
        this.armGiveUp();
      }
    }
    armGiveUp() {
      clearTimeout(this.giveUp);
      this.giveUp = setTimeout(() => {
        if (this.pc && this.pc.connectionState !== "connected") { if (this.role === "guest") this.fail("lost"); else this.endSession("lost"); }
      }, 30000);
    }
    async restartIce() {
      if (!this.pc || this.restarting || !this.sig) return;
      this.restarting = true;
      try {
        const offer = await this.pc.createOffer({ iceRestart: true });
        await this.pc.setLocalDescription(offer);
        this.sig.send(this.peer, "OFFER", { sid: this.sid, sdp: sd(this.pc.localDescription), restart: true, meta: this.meta });
      } catch (e) { console.warn(e); }
      setTimeout(() => { this.restarting = false; }, 6000);
    }

    /* ---------- 数据通道 ---------- */
    bindChannel(ch) {
      ch.onopen = () => {
        this.emit("channel", ch.label);
        if (ch.label === "ctrl") this.send({ t: "hello", meta: this.meta });
      };
      ch.onmessage = e => {
        let m; try { m = JSON.parse(e.data); } catch (x) { return; }
        if (!m || typeof m !== "object") return;
        if (ch.label === "pose") { this.emit("pose", m); return; }
        if (m.t === "bye") { this.endSession("peer"); return; }
        if (m.t === "hello" && m.meta) { this.peerMeta = Object.assign({}, this.peerMeta, m.meta); this.emit("peer", this.peerMeta); return; }
        this.emit("message", m);
      };
      ch.onclose = () => { if (ch.label === "ctrl" && this.pc && this.ctrl === ch) this.endSession("peer"); };
    }
    send(obj) {
      if (this.ctrl && this.ctrl.readyState === "open") { this.ctrl.send(JSON.stringify(obj)); return true; }
      return false;
    }
    sendFast(obj) {
      if (this.fast && this.fast.readyState === "open" && this.fast.bufferedAmount < 48 * 1024) { this.fast.send(JSON.stringify(obj)); return true; }
      return false;
    }
    get open() { return !!(this.ctrl && this.ctrl.readyState === "open"); }

    /* ---------- 本地媒体：null 表示不发送该路 ---------- */
    setLocal(kind, track) { this.local[kind] = track || null; return this.applyTracks(); }
    async applyTracks() {
      if (!this.tx) return;
      for (const kind of ["audio", "video"]) {
        const t = this.tx[kind];
        if (!t || !t.sender) continue;
        if (t.sender.track === this.local[kind]) continue;
        try { await t.sender.replaceTrack(this.local[kind]); } catch (e) { console.warn(e); }
      }
      this.capBitrate();
    }
    /* 视频码率上限，弱网下也能保持流畅（≈ 900 kbps，可清晰看清动作） */
    async capBitrate() {
      const t = this.tx && this.tx.video;
      if (!t || !t.sender || !t.sender.getParameters) return;
      try {
        const p = t.sender.getParameters();
        if (!p.encodings || !p.encodings.length) return;
        p.encodings[0].maxBitrate = 900000;
        await t.sender.setParameters(p);
      } catch (e) {}
    }

    /* ---------- 质量统计 ---------- */
    startStats() {
      clearInterval(this.statT);
      let prev = null;
      const tick = async () => {
        if (!this.pc) return;
        let r; try { r = await this.pc.getStats(); } catch (e) { return; }
        const s = { at: performance.now(), lost: 0, recv: 0, fps: null, w: null, h: null, rtt: null, route: null, bin: 0, bout: 0 };
        let pair = null;
        r.forEach(x => {
          if (x.type === "inbound-rtp") {
            s.lost += x.packetsLost || 0; s.recv += x.packetsReceived || 0;
            if (x.kind === "video") { if (x.framesPerSecond != null) s.fps = Math.round(x.framesPerSecond); if (x.frameWidth) { s.w = x.frameWidth; s.h = x.frameHeight; } }
          }
          if (x.type === "transport" && x.selectedCandidatePairId && r.get(x.selectedCandidatePairId)) pair = r.get(x.selectedCandidatePairId);
        });
        if (!pair) r.forEach(x => { if (x.type === "candidate-pair" && x.state === "succeeded" && (x.nominated || x.selected)) pair = pair || x; });
        if (pair) {
          if (pair.currentRoundTripTime != null) s.rtt = Math.round(pair.currentRoundTripTime * 1000);
          s.bin = pair.bytesReceived || 0; s.bout = pair.bytesSent || 0;
          const lc = r.get(pair.localCandidateId), rc = r.get(pair.remoteCandidateId);
          const types = [lc && lc.candidateType, rc && rc.candidateType];
          s.route = types.includes("relay") ? "relay" : types.every(t => t === "host") ? "lan" : "p2p";
        }
        if (prev) {
          const dt = Math.max(0.5, (s.at - prev.at) / 1000);
          s.kin = Math.max(0, Math.round((s.bin - prev.bin) * 8 / dt / 1000));
          s.kout = Math.max(0, Math.round((s.bout - prev.bout) * 8 / dt / 1000));
          const dl = s.lost - prev.lost, dr = s.recv - prev.recv;
          s.loss = dl + dr > 0 ? Math.max(0, Math.round((1000 * dl) / (dl + dr)) / 10) : 0;
        }
        prev = s;
        this.stats = s;
        this.emit("stats", s);
      };
      tick();
      this.statT = setInterval(tick, 2000);
    }
    /* 质量分级：good / fair / poor */
    quality() {
      const s = this.stats || {};
      if (s.rtt == null) return null;
      if (s.rtt > 400 || (s.loss || 0) > 8) return "poor";
      if (s.rtt > 180 || (s.loss || 0) > 3) return "fair";
      return "good";
    }

    async computeSAS() {
      try {
        const fp = x => ((x || "").match(/a=fingerprint:\S+ ([0-9A-Fa-f:]+)/) || [])[1] || "";
        const a = fp(this.pc.localDescription && this.pc.localDescription.sdp), b = fp(this.pc.remoteDescription && this.pc.remoteDescription.sdp);
        if (!a || !b || !crypto.subtle) return;
        const buf = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode([a.toUpperCase(), b.toUpperCase()].sort().join("|"))));
        this.sas = Array.from(buf.slice(0, 4), x => SAS_EMOJI[x % SAS_EMOJI.length]).join(" ");
        this.emit("sas", this.sas);
      } catch (e) {}
    }

    /* ---------- 结束 ---------- */
    hangup() { this.send({ t: "bye" }); setTimeout(() => this.endSession("local"), 60); }
    endSession(reason) {
      if (!this.pc && !this.peer) return;
      clearTimeout(this.callTimer); clearTimeout(this.dropTimer); clearTimeout(this.giveUp); clearInterval(this.statT);
      const pc = this.pc;
      this.pc = null;
      if (pc) { try { pc.close(); } catch (e) {} }
      const info = { reason, peer: this.peerMeta, connectedAt: this.connectedAt, endedAt: Date.now() };
      this.ctrl = null; this.fast = null; this.tx = null; this.peer = null; this.sid = null; this.peerMeta = null;
      this.sas = null; this.connectedAt = null; this.stats = {}; this.pendingCand = [];
      this.remoteStream = new MediaStream();
      this.emit("ended", info);
      if (this.role === "host" && this.sig && ["open", "reconnecting"].includes(this.sig.status) && !this.closed) this.setState("waiting");
      else this.setState("ended", reason);
    }
    fail(code) {
      this.emit("error", code);
      this.endSession(code);
      if (this.role === "guest") this.close(code);
    }
    close(reason) {
      if (this.closed) return;
      this.closed = true;
      if (this.pc) { this.send({ t: "bye" }); this.endSession("close"); }
      this.requests.forEach((r, s) => { if (this.sig) this.sig.send(s, "ANSWER", { sid: r.sid, reject: true }); });
      this.requests.clear();
      if (this.sig) { this.sig.close(); this.sig = null; }
      this.setState("closed", reason || "close");
    }
  }

  Link.PREFIX = PREFIX;
  Link.ICE = ICE_CLOUD;
  TP.Link = Link;
})();
