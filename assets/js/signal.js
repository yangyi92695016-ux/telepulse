/* ============================================================
   TelePulse · 远脉 — 信令通道
   只交换「如何连上对方」的信息（SDP 与网络候选地址），不经手任何音视频与康复数据
   · cloud ：免费公共 MQTT 消息服务器（EMQX / HiveMQ / Eclipse Mosquitto 的公共 broker，WebSocket + TLS）
              同时连接三台，每条消息发给每一台，接收端按密文编号去重 —— 任意一台可用即可通话；
              消息用会诊码派生的密钥做 AES-GCM 加密，主题名也由会诊码派生：服务器与其他订阅者只能看到密文。
              （用公共消息服务器做 WebRTC 信令的思路参考 Trystero，MIT License；这里是自行实现的极简 MQTT 3.1.1 客户端）
   · local ：BroadcastChannel —— 同一浏览器的两个标签页之间，离线可用，适合课堂 / 比赛演示
   · memory：同一页面内（「模拟患者」一键体验）
   三种方式对外接口一致：OFFER / ANSWER / CANDIDATE / LEAVE 原样转发；
   会诊码已被占用 → id-taken；呼叫的诊室不存在 → EXPIRE（沿用 PeerJS 信令协议的语义）
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const BROKERS = [
    "wss://broker.emqx.io:8084/mqtt",
    "wss://broker.hivemq.com:8884/mqtt",
    "wss://test.mosquitto.org:8081/mqtt"
  ];
  const KEEPALIVE = 120;        /* 秒：告诉服务器的心跳上限（后台标签页的定时器会被浏览器放慢，留足余量） */
  const PING_MS = 30000;        /* 实际心跳间隔 */
  const WHO_WAIT = 1600;        /* 开设诊室前，用这段时间确认会诊码没有人在用 */
  const PROBE_MS = 5000;        /* 呼叫后这段时间内诊室没有应答 → 视为诊室不存在 */
  const OPEN_TIMEOUT = 15000;
  const BC_NAME = "tp-signal-v1";
  const memBus = new Map();
  const err = (code, msg) => Object.assign(new Error(msg || code), { code });
  const te = new TextEncoder(), td = new TextDecoder();

  /* ---------- 极简 MQTT 3.1.1 客户端：只用 QoS 0（CONNECT / SUBSCRIBE / PUBLISH / PINGREQ） ---------- */
  const cat = parts => {
    let n = 0; parts.forEach(p => { n += p.length; });
    const o = new Uint8Array(n); let i = 0;
    parts.forEach(p => { o.set(p, i); i += p.length; });
    return o;
  };
  const mstr = s => { const b = te.encode(s); return cat([new Uint8Array([b.length >> 8, b.length & 255]), b]); };
  const mlen = n => { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; o.push(d); } while (n > 0); return new Uint8Array(o); };
  const packet = (head, parts) => { const body = cat(parts); return cat([new Uint8Array([head]), mlen(body.length), body]); };

  class Mqtt {
    constructor(url, topic, hooks) {
      this.url = url; this.topic = topic; this.h = hooks;
      this.ready = false; this.dead = false; this.opened = false; this.tries = 0;
      this.buf = new Uint8Array(0);
    }
    connect() {
      if (this.dead) return;
      this.ready = false; this.buf = new Uint8Array(0);
      let ws;
      try { ws = new WebSocket(this.url, "mqtt"); } catch (e) { this.retry(); return; }
      ws.binaryType = "arraybuffer";
      this.ws = ws;
      ws.onopen = () => {
        this.opened = true;
        /* CONNECT：clean session，随机客户端编号 */
        ws.send(packet(0x10, [mstr("MQTT"), new Uint8Array([4, 2, KEEPALIVE >> 8, KEEPALIVE & 255]), mstr("tpx_" + TP.U.rid(14))]));
      };
      ws.onmessage = ev => { this.lastRx = Date.now(); if (ev.data instanceof ArrayBuffer) this.feed(new Uint8Array(ev.data)); };
      ws.onerror = () => {};
      ws.onclose = () => {
        if (this.ws !== ws) return;
        const was = this.ready;
        this.ready = false; this.ws = null;
        clearInterval(this.ka);
        if (was) this.h.down(this);
        this.retry();
      };
      clearInterval(this.ka);
      this.lastRx = Date.now();
      this.ka = setInterval(() => {
        if (ws.readyState !== 1) return;
        if (Date.now() - this.lastRx > KEEPALIVE * 1500) { try { ws.close(); } catch (e) {} return; }
        try { ws.send(new Uint8Array([0xc0, 0])); } catch (e) {}
      }, PING_MS);
    }
    retry() {
      if (this.dead) return;
      const wait = Math.min(15000, 1000 * Math.pow(2, Math.min(this.tries++, 4)));
      clearTimeout(this.rt);
      this.rt = setTimeout(() => this.connect(), wait);
    }
    /* 一条 WebSocket 消息里可能有多个或半个 MQTT 包 */
    feed(chunk) {
      const buf = this.buf.length ? cat([this.buf, chunk]) : chunk;
      let i = 0;
      while (buf.length - i >= 2) {
        let len = 0, mul = 1, j = i + 1, d;
        do {
          if (j >= buf.length) { this.buf = buf.slice(i); return; }
          d = buf[j++]; len += (d & 127) * mul; mul *= 128;
        } while ((d & 128) && mul < 268435456);
        if (buf.length < j + len) break;
        this.onPacket(buf[i], buf.subarray(j, j + len));
        i = j + len;
      }
      this.buf = buf.slice(i);
    }
    onPacket(head, body) {
      const ws = this.ws; if (!ws) return;
      const t = head >> 4;
      if (t === 2) {                                      /* CONNACK */
        if (body[1] !== 0) { try { ws.close(); } catch (e) {} return; }
        ws.send(packet(0x82, [new Uint8Array([0, 1]), mstr(this.topic), new Uint8Array([0])]));
      } else if (t === 9) {                               /* SUBACK */
        if (body[2] === 0x80) { try { ws.close(); } catch (e) {} return; }
        this.ready = true; this.tries = 0; this.h.up(this);
      } else if (t === 3) {                               /* PUBLISH */
        const tl = (body[0] << 8) | body[1];
        this.h.msg(body.slice(2 + tl + (((head >> 1) & 3) ? 2 : 0)));
      }
    }
    publish(bytes) {
      if (!this.ready || !this.ws || this.ws.readyState !== 1) return false;
      try { this.ws.send(packet(0x30, [mstr(this.topic), bytes])); return true; } catch (e) { return false; }
    }
    close() {
      this.dead = true; this.ready = false;
      clearInterval(this.ka); clearTimeout(this.rt);
      const ws = this.ws; this.ws = null;
      if (ws) { try { if (ws.readyState === 1) ws.send(new Uint8Array([0xe0, 0])); ws.close(); } catch (e) {} }
    }
  }

  /* ---------- 会诊码 → 加密密钥 + 主题名（PBKDF2-SHA256），AES-GCM 加密每条信令 ---------- */
  const SALT = te.encode("TelePulse/signal/v1");
  const roomCache = new Map();
  function roomKeys(room) {
    if (!roomCache.has(room)) {
      const p = (async () => {
        const base = await crypto.subtle.importKey("raw", te.encode(room), "PBKDF2", false, ["deriveBits"]);
        const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", salt: SALT, iterations: 120000, hash: "SHA-256" }, base, 384));
        const key = await crypto.subtle.importKey("raw", bits.slice(0, 32), { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
        let hex = ""; bits.slice(32, 48).forEach(b => { hex += b.toString(16).padStart(2, "0"); });
        return { key, topic: "tpx/v1/" + hex };
      })();
      p.catch(() => roomCache.delete(room));
      roomCache.set(room, p);
    }
    return roomCache.get(room);
  }
  async function seal(key, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, te.encode(JSON.stringify(obj))));
    return cat([iv, ct]);
  }
  async function unseal(key, bytes) {
    try {
      const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0, 12) }, key, bytes.slice(12));
      return JSON.parse(td.decode(pt));
    } catch (e) { return null; }
  }
  const ivKey = b => String.fromCharCode.apply(null, b.subarray(0, 12));

  class Signal {
    constructor(id, mode, opt) {
      this.id = id; this.mode = mode || "cloud"; this.opt = opt || {};
      this.status = "idle"; this.subs = new Set();
      this.token = TP.U.rid(12); this.closing = false;
      this.links = []; this.seen = new Set(); this.seenQ = []; this.alive = new Set();
      this.txq = Promise.resolve(); this.rxq = Promise.resolve();
    }
    on(fn) { this.subs.add(fn); return () => this.subs.delete(fn); }
    emit(m) { this.subs.forEach(f => { try { f(m); } catch (e) { console.error(e); } }); }
    open() {
      this.closing = false;
      if (this.mode === "local") return this.openLocal();
      if (this.mode === "memory") return this.openMemory();
      return this.openCloud();
    }

    /* ---------- 云端：公共 MQTT 服务器 ---------- */
    openCloud() {
      return new Promise((resolve, reject) => {
        if (!("WebSocket" in window) || !(window.crypto && crypto.subtle)) { reject(err("unsupported")); return; }
        this.status = "connecting";
        let settled = false;
        const settle = e => {
          if (settled) return;
          settled = true; clearTimeout(to); this.settle = null;
          if (!e) { resolve(); return; }
          this.status = "closed"; this.drop(); reject(e);
        };
        const to = setTimeout(() => settle(err(this.links.some(l => l.opened) ? "timeout" : "network")), OPEN_TIMEOUT);
        this.settle = settle;
        roomKeys(String(this.opt.room || this.id)).then(k => {
          if (settled) return;
          this.k = k;
          const hooks = { up: () => this.linkUp(), down: () => this.linkDown(), msg: b => this.rx(b) };
          this.links = BROKERS.map(u => new Mqtt(u, k.topic, hooks));
          this.links.forEach(l => l.connect());
        }, () => settle(err("unsupported")));
      });
    }
    linkUp() {
      if (this.status === "connecting") {
        if (this.opt.probe) { this.status = "open"; if (this.settle) this.settle(); return; }
        /* 先问一声：这个编号（会诊码）现在有人在用吗？ */
        this.status = "checking"; this.taken = false;
        this.pub({ t: "_WHO", i: this.id });
        setTimeout(() => {
          if (!this.settle || this.status !== "checking") return;
          if (this.taken) { this.settle(err("id-taken")); return; }
          this.status = "open"; this.settle(); this.emit({ type: "_OPEN" });
        }, WHO_WAIT);
        return;
      }
      if (this.status === "checking") { this.pub({ t: "_WHO", i: this.id }); return; }
      if (this.status === "reconnecting") { this.status = "open"; clearTimeout(this.lostT); this.emit({ type: "_OPEN" }); }
    }
    linkDown() {
      if (this.closing || this.status !== "open" || this.links.some(l => l.ready)) return;
      this.status = "reconnecting";
      this.emit({ type: "_CLOSED" });
      clearTimeout(this.lostT);
      this.lostT = setTimeout(() => { if (this.status === "reconnecting") this.emit({ type: "_ERROR", code: "network" }); }, 90000);
    }
    /* 同一份密文发给每台服务器；按顺序加密、按顺序发出 */
    pub(o) {
      const k = this.k;
      if (!k) return false;
      o.k = this.token; o.s = this.id;
      this.txq = this.txq.then(() => seal(k.key, o)).then(b => {
        this.mark(ivKey(b));
        this.links.forEach(l => l.publish(b));
      }, () => {});
      return true;
    }
    rx(b) {
      if (b.length < 29 || !this.k) return;
      const iv = ivKey(b);
      if (this.seen.has(iv)) return;          /* 同一条消息经多台服务器到达，只处理一次；自己发出的也在这里跳过 */
      this.mark(iv);
      const key = this.k.key;
      this.rxq = this.rxq.then(() => unseal(key, b)).then(m => { if (m) this.onCloud(m); }, () => {});
    }
    mark(iv) { this.seen.add(iv); this.seenQ.push(iv); if (this.seenQ.length > 600) this.seen.delete(this.seenQ.shift()); }
    onCloud(m) {
      if (this.closing || !m || typeof m !== "object" || m.k === this.token || typeof m.t !== "string" || typeof m.s !== "string") return;
      if (m.t === "_WHO") {
        if (m.i === this.id && (this.status === "open" || this.status === "reconnecting")) this.pub({ t: "_ME", d: m.s, i: this.id });
        return;
      }
      if (m.d !== this.id) return;
      if (m.t === "_ME") {
        if (m.i === this.id) { if (this.status === "checking") this.taken = true; }
        else if (typeof m.i === "string") this.alive.add(m.i);
        return;
      }
      if (m.t.charAt(0) === "_") return;
      this.emit({ type: m.t, src: m.s, payload: m.p });
    }
    /* 云端模式模拟 PeerJS 服务器的 EXPIRE：呼叫后诊室一直没有应答 → 告知「诊室不存在」 */
    probeCloud(dst) {
      this.alive.delete(dst);
      this.pub({ t: "_WHO", i: dst });
      clearTimeout(this.pt1); clearTimeout(this.pt2);
      this.pt1 = setTimeout(() => { if (!this.alive.has(dst)) this.pub({ t: "_WHO", i: dst }); }, PROBE_MS / 2);
      this.pt2 = setTimeout(() => { if (!this.closing && !this.alive.has(dst)) this.emit({ type: "EXPIRE", src: dst }); }, PROBE_MS);
    }
    drop() { this.links.forEach(l => l.close()); this.links = []; }

    /* ---------- 本机：BroadcastChannel ---------- */
    openLocal() {
      return new Promise((resolve, reject) => {
        if (!("BroadcastChannel" in window)) { reject(err("unsupported")); return; }
        this.status = "connecting";
        const bc = new BroadcastChannel(BC_NAME);
        this.bc = bc;
        let taken = false;
        bc.onmessage = ev => {
          const m = ev.data || {};
          if (m.type === "_WHO") { if (m.id === this.id && this.status === "open") bc.postMessage({ type: "_ME", id: this.id }); return; }
          if (m.type === "_ME") { if (m.id === this.id && this.status === "connecting") taken = true; return; }
          if (m.dst !== this.id) return;
          this.emit({ type: m.type, src: m.src, payload: m.payload });
        };
        bc.postMessage({ type: "_WHO", id: this.id });
        setTimeout(() => {
          if (this.closing) { reject(err("closed")); return; }
          if (taken) { this.status = "closed"; bc.close(); this.bc = null; reject(err("id-taken")); return; }
          this.status = "open"; resolve(); this.emit({ type: "_OPEN" });
        }, 350);
      });
    }
    /* ---------- 同页：内存总线 ---------- */
    openMemory() {
      if (memBus.has(this.id)) return Promise.reject(err("id-taken"));
      memBus.set(this.id, this);
      this.status = "open";
      return Promise.resolve();
    }

    send(dst, type, payload) {
      if (this.mode === "cloud") {
        if (!this.k || !this.links.some(l => l.ready)) return false;
        this.pub({ t: type, d: dst, p: payload });
        if (type === "OFFER" && !(payload && payload.restart)) this.probeCloud(dst);
        return true;
      }
      if (this.mode === "local") {
        if (!this.bc) return false;
        this.bc.postMessage({ type, src: this.id, dst, payload });
        if (type === "OFFER" && !(payload && payload.restart)) this.probe(dst);
        return true;
      }
      setTimeout(() => {
        const peer = memBus.get(dst);
        if (peer && peer.status === "open") peer.emit({ type, src: this.id, payload });
        else if (type === "OFFER") this.emit({ type: "EXPIRE", src: dst });
      }, 12);
      return true;
    }
    /* 本机模式模拟 EXPIRE：对方房间不存在时及时告知 */
    probe(dst) {
      const bc = this.bc; if (!bc) return;
      let seen = false;
      const h = ev => { const m = ev.data || {}; if (m.type === "_ME" && m.id === dst) seen = true; };
      bc.addEventListener("message", h);
      bc.postMessage({ type: "_WHO", id: dst });
      setTimeout(() => { bc.removeEventListener("message", h); if (!seen && this.status === "open") this.emit({ type: "EXPIRE", src: dst }); }, 900);
    }

    close() {
      this.closing = true;
      clearTimeout(this.lostT); clearTimeout(this.pt1); clearTimeout(this.pt2);
      if (this.settle) this.settle(err("closed"));
      this.status = "closed";
      this.drop();
      if (this.bc) { try { this.bc.close(); } catch (e) {} this.bc = null; }
      if (memBus.get(this.id) === this) memBus.delete(this.id);
      this.subs.clear();
    }
  }

  /* 连通性测试：连上（最快的一台）信令服务器所需时间（毫秒） */
  async function ping(mode) {
    const s = new Signal("tpx-probe-" + TP.U.rid(10), mode || "cloud", { room: "probe-" + TP.U.rid(16), probe: true });
    const t0 = performance.now();
    try { await s.open(); return Math.round(performance.now() - t0); }
    finally { s.close(); }
  }

  TP.Signal = Signal;
  TP.Signal.ping = ping;
  TP.Signal.BROKERS = BROKERS;
})();
