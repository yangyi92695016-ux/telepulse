/* ============================================================
   TelePulse · 远脉 — 本机数据层（localStorage，不上传）
   · 患者端：个人资料、当前康复处方、每日打卡、远程随访记录；训练记录沿用数据中心（tp-train）
   · 治疗师端：患者档案（由患者报告导入 / 手动建档）、处方、随访记录与提醒规则
   · 示例数据：5 位虚构患者，便于演示（均带 sample 标记，可一键清除）
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const U = TP.U;
  const K = { role: "tp-role", me: "tp-me", rx: "tp-rx", ci: "tp-checkin", ss: "tp-sessions", th: "tp-th", pts: "tp-patients" };
  const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const DAY = U.DAY;
  /* 红旗症状：胸痛气促 / 小腿肿痛（警惕血栓）/ 伤口红肿发热 / 新发麻木无力 / 跌倒 / 头晕晕厥 */
  const FLAGS = ["chest", "calf", "wound", "numb", "fall", "dizzy"];
  const toBits = arr => (arr || []).reduce((b, f) => (FLAGS.indexOf(f) >= 0 ? b | (1 << FLAGS.indexOf(f)) : b), 0);
  const fromBits = b => FLAGS.filter((f, i) => b & (1 << i));
  const noon = ts => U.startOfDay(ts) + DAY / 2;
  const sgn = exId => { const e = TP.REHAB.byId(exId); return e && e.dir === "decrease" ? -1 : 1; };

  const S = { FLAGS, toBits, fromBits, K };

  /* ============ 通用 ============ */
  S.role = () => get(K.role, "");
  S.setRole = r => set(K.role, r);

  /* ============ 患者端 ============ */
  S.me = () => get(K.me, null);
  S.saveMe = p => set(K.me, p);
  S.rx = () => get(K.rx, null);
  S.saveRx = rx => set(K.rx, rx);
  S.checkins = () => get(K.ci, []);
  S.addCheckin = rec => {
    const day = U.dayKey(rec.ts);
    const a = S.checkins().filter(c => U.dayKey(c.ts) !== day);
    a.push(rec); a.sort((x, y) => y.ts - x.ts);
    set(K.ci, a.slice(0, 400));
  };
  S.todayCheckin = () => S.checkins().find(c => U.dayKey(c.ts) === U.dayKey(Date.now())) || null;
  S.sessions = () => get(K.ss, []);
  S.addSession = rec => { const a = S.sessions(); a.unshift(rec); set(K.ss, a.slice(0, 100)); };
  S.train = () => (TP.dataCenter ? TP.dataCenter.load("train") : []);

  /* 某天处方完成情况：每个动作每天需完成 perDay 次（每次 = 全部组数） */
  S.rxProgress = (rx, ts) => {
    const day = U.dayKey(ts || Date.now()), per = Math.max(1, rx.perDay || 1);
    const recs = S.train().filter(r => r.rx === rx.id && U.dayKey(r.ts) === day);
    const items = rx.items.map((it, i) => ({ done: Math.min(per, recs.filter(r => r.item === i).length), per }));
    const need = items.length * per, got = items.reduce((a, x) => a + x.done, 0);
    return { items, got, need, pct: need ? got / need : 0, complete: need > 0 && got >= need };
  };
  /* 近 N 天每日统计（患者本机） */
  S.dayStats = days => {
    const tr = S.train(), ci = S.checkins(), out = [], today = U.startOfDay(Date.now());
    for (let i = days - 1; i >= 0; i--) {
      const ts = today - i * DAY, key = U.dayKey(ts + DAY / 2);
      const recs = tr.filter(r => U.dayKey(r.ts) === key);
      const c = ci.find(x => U.dayKey(x.ts) === key);
      const forms = recs.map(r => r.formScore).filter(v => v != null);
      out.push({ ts, key, n: recs.length, reps: recs.reduce((a, r) => a + (r.reps || 0), 0), form: forms.length ? Math.round(U.avg(forms)) : null, pain: c ? c.pain : null });
    }
    return out;
  };
  /* 连续打卡 / 训练天数（今天或昨天起往前数） */
  S.streak = () => {
    const days = new Set(S.train().map(r => U.dayKey(r.ts)).concat(S.checkins().map(c => U.dayKey(c.ts))));
    let n = 0, t = U.startOfDay(Date.now()) + DAY / 2;
    if (!days.has(U.dayKey(t))) t -= DAY;
    while (days.has(U.dayKey(t))) { n++; t -= DAY; }
    return n;
  };
  /* 当前处方周数 */
  S.rxWeek = rx => (rx ? Math.max(1, Math.min(rx.weeks || 1, Math.floor(U.daysBetween(rx.start || rx.issued, Date.now()) / 7) + 1)) : 0);
  /* 处方下近 7 天依从率（有训练的天数 / 计划天数） */
  S.myAdherence = () => {
    const rx = S.rx(), plan = rx ? Math.max(1, rx.days || 5) : 5;
    const st = S.dayStats(7).filter(d => d.n > 0).length;
    return Math.min(1, st / plan);
  };

  /* ---------- 患者 → 治疗师：康复报告（只含汇总，不含视频） ---------- */
  S.buildReport = () => {
    const me = S.me() || {}, rx = S.rx(), now = Date.now();
    const from = U.startOfDay(now) - 27 * DAY;
    const off = ts => Math.round((U.startOfDay(ts) - from) / DAY);
    const tr = S.train().filter(r => r.ts >= from && r.src !== "demo");
    const days = {};
    const slot = o => (days[o] = days[o] || [o, 0, 0, [], null]);
    tr.forEach(r => { const d = slot(off(r.ts)); d[1]++; d[2] += r.reps || 0; if (r.formScore != null) d[3].push(r.formScore); });
    S.checkins().filter(c => c.ts >= from).forEach(c => { slot(off(c.ts))[4] = c.pain; });
    const d = Object.values(days).sort((a, b) => a[0] - b[0]).map(x => [x[0], x[1], x[2], x[3].length ? Math.round(U.avg(x[3])) : null, x[4]]);
    const best = {}, trend = {};
    tr.forEach(r => {
      if (r.best == null) return;
      const s = sgn(r.ex), b = best[r.ex] = best[r.ex] || [r.best, [], 0];
      if (s * r.best > s * b[0]) b[0] = r.best;
      if (r.reachRate != null) b[1].push(r.reachRate);
      b[2]++;
      const t = trend[r.ex] = trend[r.ex] || {}, o = off(r.ts);
      if (t[o] == null || s * r.best > s * t[o]) t[o] = r.best;
    });
    const b = {}, t = {};
    Object.keys(best).forEach(k => { b[k] = [Math.round(best[k][0]), best[k][1].length ? Math.round(U.avg(best[k][1])) : null, best[k][2]]; });
    Object.keys(trend).forEach(k => { t[k] = Object.keys(trend[k]).map(o => [+o, Math.round(trend[k][o])]).sort((x, y) => x[0] - y[0]); });
    const ci = S.checkins().slice(0, 12).map(c => [c.ts, c.pain, c.swell, c.fatigue, c.sleep, c.mood, toBits(c.flags), String(U.tx(c.note) || "").slice(0, 140)]);
    const dc = TP.dataCenter;
    const adl = dc ? dc.load("adl")[0] : null, ch = dc ? dc.load("test").find(x => x.kind === "chair30") : null;
    const rom = {};
    if (dc) dc.load("rom").slice(0, 40).forEach(r => { if (!rom[r.move]) rom[r.move] = [r.angle, r.pct, r.ts]; });
    const ss = S.sessions().slice(0, 6).map(s => [s.ts, s.durSec || 0]);
    return { v: 1, pid: me.id || null, n: me.name || "", a: me.age || null, s: me.sex || "", c: me.cond || "", rx: rx ? rx.id : null, g: now, f: from, d, b, t, ci, as: { adl: adl ? [adl.ts, adl.total] : null, ch: ch ? [ch.ts, ch.reps] : null, rom }, ss };
  };

  /* ============ 治疗师端 ============ */
  S.th = () => get(K.th, {});
  S.saveTh = t => set(K.th, t);
  S.patients = () => get(K.pts, []);
  S.savePatients = a => set(K.pts, a);
  S.patient = id => S.patients().find(p => p.id === id) || null;
  S.upsertPatient = p => {
    const a = S.patients(), i = a.findIndex(x => x.id === p.id);
    if (i >= 0) a[i] = p; else a.unshift(p);
    S.savePatients(a);
    return p;
  };
  S.removePatient = id => S.savePatients(S.patients().filter(p => p.id !== id));
  S.newPatient = o => Object.assign({
    id: "p-" + U.rid(8), name: "", age: null, sex: "", cond: "", start: Date.now(), code: U.code6(),
    rx: null, days: {}, best: {}, trend: {}, checkins: [], sessions: [], notes: [], assess: null, synced: null
  }, o || {});
  S.findByCode = code => S.patients().find(p => p.code === String(code)) || null;

  /* 导入患者报告：按患者 ID 合并到档案（没有则新建） */
  S.mergeReport = rep => {
    let p = rep.pid ? S.patient(rep.pid) : null;
    const isNew = !p;
    if (!p) p = S.newPatient({ id: rep.pid || "p-" + U.rid(8) });
    if (rep.n) p.name = rep.n;
    if (rep.a) p.age = rep.a;
    if (rep.s) p.sex = rep.s;
    if (rep.c) p.cond = rep.c;
    p.days = p.days || {}; p.best = p.best || {}; p.trend = p.trend || {}; p.checkins = p.checkins || [];
    (rep.d || []).forEach(([o, n, reps, form, pain]) => { p.days[U.dayKey(rep.f + o * DAY + DAY / 2)] = [n, reps, form, pain]; });
    Object.keys(rep.b || {}).forEach(k => { p.best[k] = rep.b[k]; });
    Object.keys(rep.t || {}).forEach(k => {
      const t = p.trend[k] = p.trend[k] || {};
      rep.t[k].forEach(([o, v]) => { t[U.dayKey(rep.f + o * DAY + DAY / 2)] = v; });
    });
    const seen = new Set(p.checkins.map(c => c.ts));
    (rep.ci || []).forEach(c => {
      if (seen.has(c[0])) return;
      p.checkins.push({ ts: c[0], pain: c[1], swell: c[2], fatigue: c[3], sleep: c[4], mood: c[5], flags: fromBits(c[6] || 0), note: c[7] || "" });
    });
    p.checkins.sort((a, b) => b.ts - a.ts);
    p.checkins = p.checkins.slice(0, 120);
    if (rep.as) p.assess = rep.as;
    p.synced = rep.g || Date.now();
    S.upsertPatient(p);
    return { patient: p, isNew };
  };

  /* 档案中某天的统计：[次数, 总次数(reps), 动作质量, 疼痛] */
  S.pDays = (p, days) => {
    const out = [], today = U.startOfDay(Date.now());
    const ciByDay = {};
    (p.checkins || []).forEach(c => { const k = U.dayKey(c.ts); if (ciByDay[k] == null) ciByDay[k] = c.pain; });
    for (let i = days - 1; i >= 0; i--) {
      const ts = today - i * DAY, key = U.dayKey(ts + DAY / 2), d = (p.days || {})[key];
      out.push({ ts, key, n: d ? d[0] : 0, reps: d ? d[1] : 0, form: d ? d[2] : null, pain: d && d[3] != null ? d[3] : ciByDay[key] != null ? ciByDay[key] : null });
    }
    return out;
  };
  S.pAdherence = (p, days) => {
    days = days || 7;
    const plan = p.rx ? Math.max(1, p.rx.days || 5) : 5;
    const got = S.pDays(p, days).filter(d => d.n > 0).length;
    return Math.min(1, got / (plan * days / 7));
  };
  S.pLastActive = p => {
    const keys = Object.keys(p.days || {}).filter(k => p.days[k][0] > 0).sort();
    return keys.length ? U.parseDate(keys[keys.length - 1]) : null;
  };
  S.pLatestPain = p => {
    const c = (p.checkins || [])[0];
    if (c) return { v: c.pain, ts: c.ts };
    const keys = Object.keys(p.days || {}).filter(k => p.days[k][3] != null).sort();
    return keys.length ? { v: p.days[keys[keys.length - 1]][3], ts: U.parseDate(keys[keys.length - 1]) } : null;
  };

  /* ---------- 提醒规则 ---------- */
  S.alerts = p => {
    const out = [], now = Date.now();
    const ci = (p.checkins || []).slice().sort((a, b) => b.ts - a.ts);
    const recent = ci.filter(c => now - c.ts < 3 * DAY);
    const fl = new Set();
    recent.forEach(c => (c.flags || []).forEach(f => fl.add(f)));
    if (fl.size) out.push({ sev: "err", key: "flag", flags: Array.from(fl), ts: recent[0].ts });
    if (recent.length && recent[0].pain >= 7) out.push({ sev: "err", key: "pain", v: recent[0].pain, ts: recent[0].ts });
    else if (ci.length >= 4) {
      const a = U.avg(ci.slice(0, 2).map(c => c.pain)), b = U.avg(ci.slice(2, 5).map(c => c.pain));
      if (a - b >= 2) out.push({ sev: "warn", key: "painUp", v: U.round1(a - b), ts: ci[0].ts });
    }
    const last = S.pLastActive(p);
    const idle = last ? U.daysBetween(last, now) : null;
    if (idle != null && idle >= 3) out.push({ sev: "warn", key: "inactive", v: idle, ts: last });
    else if (S.pAdherence(p, 7) < 0.5 && (p.synced || last)) out.push({ sev: "warn", key: "adherence", v: Math.round(S.pAdherence(p, 7) * 100) });
    if (p.synced && now - p.synced > 7 * DAY) out.push({ sev: "info", key: "stale", v: U.daysBetween(p.synced, now), ts: p.synced });
    if (p.rx && p.rx.review && U.startOfDay(p.rx.review) <= U.startOfDay(now) + DAY) out.push({ sev: "info", key: "review", ts: p.rx.review });
    return out;
  };
  const SEV = { err: 0, warn: 1, info: 2 };
  S.allAlerts = () => {
    const out = [];
    S.patients().forEach(p => S.alerts(p).forEach(a => out.push(Object.assign({ p }, a))));
    return out.sort((a, b) => SEV[a.sev] - SEV[b.sev] || (b.ts || 0) - (a.ts || 0));
  };
  S.status = p => { const a = S.alerts(p); return a.some(x => x.sev === "err") ? "err" : a.some(x => x.sev === "warn") ? "warn" : "ok"; };

  /* ============ 处方 ============ */
  S.makeRx = o => ({
    id: "rx-" + U.rid(8), v: 1,
    pid: o.pid || null, pname: o.pname || "",
    th: o.th || { n: "", o: "" },
    issued: Date.now(), start: o.start || U.startOfDay(Date.now()), weeks: o.weeks || 4,
    perDay: o.perDay || 1, days: o.days || 5, code: o.code || U.code6(),
    items: o.items || [], note: o.note || "", warn: o.warn || "", review: o.review || null
  });
  S.rxFromPlan = (planId, stage) => {
    const plan = TP.REHAB.planById(planId);
    if (!plan) return [];
    return (plan.stages[stage] || []).map(it => {
      const ex = TP.REHAB.byId(it[0]);
      return { ex: it[0], sets: it[1], reps: it[2], tg: it[3] || ex.target, side: "auto", hold: ex.holdMs ? ex.holdMs / 1000 : 0 };
    });
  };

  /* ============ 外部数据清洗：处方 / 报告 / 备份都可能来自他人构造的链接或文件 ============ */
  const num = (v, lo, hi, d) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d; };
  const opt = (v, lo, hi) => (v == null || v === "" ? null : num(v, lo, hi, null));
  const tsOk = v => { v = Number(v); return Number.isFinite(v) && v > 946684800000 && v < 4102444800000 ? Math.round(v) : null; };
  const idOk = v => typeof v === "string" && /^[\w-]{1,48}$/.test(v);
  const txt = (v, n) => {
    if (typeof v === "string") return v.slice(0, n);
    if (v && typeof v === "object") { const o = {}; ["zh", "en", "ko"].forEach(k => { if (typeof v[k] === "string") o[k] = v[k].slice(0, n); }); return Object.keys(o).length ? o : ""; }
    return "";
  };
  const exOk = k => typeof k === "string" && !!TP.REHAB.byId(k);
  S.cleanRx = rx => {
    if (!rx || typeof rx !== "object" || !Array.isArray(rx.items)) return null;
    const items = rx.items.slice(0, 20).map(it => {
      const ex = it && exOk(it.ex) ? TP.REHAB.byId(it.ex) : null;
      if (!ex) return null;
      return { ex: ex.id, sets: num(it.sets, 1, 10, 3), reps: num(it.reps, 1, 60, 10), tg: num(it.tg, ex.targetRange[0], ex.targetRange[1], ex.target), side: ["auto", "L", "R"].indexOf(it.side) >= 0 ? it.side : "auto", hold: num(it.hold, 0, 30, 0) };
    }).filter(Boolean);
    if (!items.length) return null;
    const th = rx.th && typeof rx.th === "object" ? rx.th : {};
    return {
      id: idOk(rx.id) ? rx.id : "rx-" + U.rid(8), v: 1, pid: idOk(rx.pid) ? rx.pid : null, pname: txt(rx.pname, 60),
      th: { n: txt(th.n, 60), o: txt(th.o, 80) }, issued: tsOk(rx.issued) || Date.now(), start: tsOk(rx.start) || U.startOfDay(Date.now()),
      weeks: num(rx.weeks, 1, 52, 4), perDay: num(rx.perDay, 1, 3, 1), days: num(rx.days, 1, 7, 5), code: /^\d{6}$/.test(String(rx.code)) ? String(rx.code) : U.code6(),
      items, note: txt(rx.note, 800), warn: txt(rx.warn, 800), review: tsOk(rx.review)
    };
  };
  const cleanAs = as => {
    if (!as || typeof as !== "object") return null;
    const pair = (a, hi) => (Array.isArray(a) && tsOk(a[0]) ? [tsOk(a[0]), num(a[1], 0, hi, 0)] : null);
    const rom = {};
    if (as.rom && typeof as.rom === "object") Object.keys(as.rom).slice(0, 12).forEach(k => {
      const v = as.rom[k];
      if (/^[a-z_]{1,24}$/.test(k) && Array.isArray(v)) rom[k] = [num(v[0], -90, 360, 0), opt(v[1], 0, 200), tsOk(v[2])];
    });
    return { adl: pair(as.adl, 100), ch: pair(as.ch, 100), rom };
  };
  S.cleanReport = r => {
    if (!r || typeof r !== "object" || !Array.isArray(r.d)) return null;
    const f = tsOk(r.f);
    if (!f) return null;
    const arr = (a, n) => (Array.isArray(a) ? a.slice(0, n).filter(Array.isArray) : []);
    const d = arr(r.d, 40).map(x => [num(x[0], 0, 40, 0), num(x[1], 0, 200, 0), num(x[2], 0, 20000, 0), opt(x[3], 0, 100), opt(x[4], 0, 10)]);
    const b = {}, t = {};
    Object.keys(r.b && typeof r.b === "object" ? r.b : {}).filter(exOk).forEach(k => { const v = r.b[k]; if (Array.isArray(v)) b[k] = [num(v[0], -90, 360, 0), opt(v[1], 0, 100), num(v[2], 0, 10000, 0)]; });
    Object.keys(r.t && typeof r.t === "object" ? r.t : {}).filter(exOk).forEach(k => { t[k] = arr(r.t[k], 40).map(x => [num(x[0], 0, 40, 0), num(x[1], -90, 360, 0)]); });
    const ci = arr(r.ci, 30).filter(c => tsOk(c[0])).map(c => [tsOk(c[0]), num(c[1], 0, 10, 0), num(c[2], 0, 3, 0), opt(c[3], 1, 5), opt(c[4], 1, 5), opt(c[5], 1, 5), num(c[6], 0, 63, 0), typeof c[7] === "string" ? c[7].slice(0, 300) : ""]);
    const ss = arr(r.ss, 20).filter(x => tsOk(x[0])).map(x => [tsOk(x[0]), num(x[1], 0, 86400, 0)]);
    return { v: 1, pid: idOk(r.pid) ? r.pid : null, n: txt(r.n, 60), a: opt(r.a, 1, 120), s: r.s === "f" || r.s === "m" ? r.s : "", c: txt(r.c, 160), rx: idOk(r.rx) ? r.rx : null, g: tsOk(r.g) || Date.now(), f, d, b, t, ci, as: cleanAs(r.as), ss };
  };
  /* 备份文件中的患者档案 */
  S.cleanPatient = p => {
    if (!p || typeof p !== "object" || !idOk(p.id)) return null;
    const days = {}, trend = {}, best = {};
    const dk = k => /^\d{4}-\d{2}-\d{2}$/.test(k);
    Object.keys(p.days && typeof p.days === "object" ? p.days : {}).filter(dk).slice(0, 800).forEach(k => {
      const x = p.days[k];
      if (Array.isArray(x)) days[k] = [num(x[0], 0, 200, 0), num(x[1], 0, 20000, 0), opt(x[2], 0, 100), opt(x[3], 0, 10)];
    });
    Object.keys(p.trend && typeof p.trend === "object" ? p.trend : {}).filter(exOk).forEach(e => {
      const o = p.trend[e], out = trend[e] = {};
      if (o && typeof o === "object") Object.keys(o).filter(dk).slice(0, 800).forEach(k => { out[k] = num(o[k], -90, 360, 0); });
    });
    Object.keys(p.best && typeof p.best === "object" ? p.best : {}).filter(exOk).forEach(e => { const v = p.best[e]; if (Array.isArray(v)) best[e] = [num(v[0], -90, 360, 0), opt(v[1], 0, 100), num(v[2], 0, 10000, 0)]; });
    const list = (a, n) => (Array.isArray(a) ? a.slice(0, n).filter(x => x && typeof x === "object" && tsOk(x.ts)) : []);
    return {
      id: p.id, name: txt(p.name, 60), age: opt(p.age, 1, 120), sex: p.sex === "f" || p.sex === "m" ? p.sex : "", cond: txt(p.cond, 160),
      start: tsOk(p.start) || Date.now(), code: /^\d{6}$/.test(String(p.code)) ? String(p.code) : U.code6(), rx: p.rx ? S.cleanRx(p.rx) : null,
      days, best, trend,
      checkins: list(p.checkins, 200).map(c => ({ ts: tsOk(c.ts), pain: num(c.pain, 0, 10, 0), swell: num(c.swell, 0, 3, 0), fatigue: opt(c.fatigue, 1, 5), sleep: opt(c.sleep, 1, 5), mood: opt(c.mood, 1, 5), flags: Array.isArray(c.flags) ? c.flags.filter(x => FLAGS.indexOf(x) >= 0) : [], note: txt(c.note, 300) })),
      sessions: list(p.sessions, 60).map(x => ({ ts: tsOk(x.ts), durSec: num(x.durSec, 0, 86400, 0), notes: txt(x.notes, 1000), peer: txt(x.peer, 60), sim: !!x.sim,
        ex: Array.isArray(x.ex) ? x.ex.slice(0, 20).filter(e => e && exOk(e.ex)).map(e => ({ ex: e.ex, reps: num(e.reps, 0, 1000, 0), best: opt(e.best, -90, 360), reach: opt(e.reach, 0, 100), form: opt(e.form, 0, 100) })) : [] })),
      notes: list(p.notes, 300).map(n => ({ ts: tsOk(n.ts), text: txt(n.text, 1000) })),
      assess: cleanAs(p.assess), synced: tsOk(p.synced), sample: !!p.sample
    };
  };

  /* ============ 示例数据（虚构人物） ============ */
  const SAMPLES = [
    { id: "p-sample-wang", name: { zh: "王秀兰", en: "Wang Xiulan", ko: "왕수란" }, age: 68, sex: "f",
      cond: { zh: "右膝关节置换术后 · 康复第 3 周", en: "Right total knee replacement · week 3", ko: "오른쪽 무릎 인공관절 치환술 후 · 3주차" },
      plan: "post_op", stage: "mid", startAgo: 18, weeks: 6, adh: 0.92, pain: [6, 3], flag: null, idle: 0, code: "318206",
      trends: { knee_flex_stand: [128, 101], knee_ext_seated: [138, 158] } },
    { id: "p-sample-chen", name: { zh: "陈建国", en: "Chen Jianguo", ko: "천젠궈" }, age: 55, sex: "m",
      cond: { zh: "左肩周炎（冻结肩）· 恢复期", en: "Left frozen shoulder · recovery phase", ko: "왼쪽 오십견(동결견) · 회복기" },
      plan: "frozen_shoulder", stage: "mid", startAgo: 24, weeks: 8, adh: 0.7, pain: [5, 4], flag: null, idle: 1, code: "526417",
      trends: { shoulder_flex: [96, 121], shoulder_abd: [72, 92] } },
    { id: "p-sample-li", name: { zh: "李娜", en: "Li Na", ko: "리나" }, age: 34, sex: "f",
      cond: { zh: "右踝扭伤 · 功能恢复期", en: "Right ankle sprain · functional recovery", ko: "오른쪽 발목 염좌 · 기능 회복기" },
      plan: "fall_prev", stage: "late", startAgo: 15, weeks: 4, adh: 0.96, pain: [3, 1], flag: null, idle: 0, code: "740935",
      trends: { heel_raise: [17, 31] } },
    { id: "p-sample-zhang", name: { zh: "张伟", en: "Zhang Wei", ko: "장웨이" }, age: 63, sex: "m",
      cond: { zh: "脑卒中恢复期 · 平衡与下肢力量", en: "Post-stroke · balance and leg strength", ko: "뇌졸중 회복기 · 균형 및 하지 근력" },
      plan: "fall_prev", stage: "early", startAgo: 21, weeks: 12, adh: 0.82, pain: [2, 2], flag: null, idle: 4, code: "903152",
      trends: { march: [38, 52] } },
    { id: "p-sample-liu", name: { zh: "刘芳", en: "Liu Fang", ko: "류팡" }, age: 47, sex: "f",
      cond: { zh: "慢性腰痛 · 核心稳定训练", en: "Chronic low back pain · core stability", ko: "만성 요통 · 코어 안정화 운동" },
      plan: "low_back", stage: "mid", startAgo: 12, weeks: 6, adh: 0.6, pain: [4, 7], flag: "numb", idle: 1, code: "265841",
      trends: { glute_bridge: [150, 163] } }
  ];
  const TH_DEMO = { n: { zh: "林治疗师", en: "Therapist Lin", ko: "린 치료사" }, o: { zh: "远脉康复中心（示例）", en: "TelePulse Rehab Center (demo)", ko: "원맥 재활센터 (예시)" } };
  const NOTE = {
    "p-sample-wang": { zh: "屈膝角度进步明显，伸直末端仍差约 5°，下周加强股四头肌等长收缩。", en: "Knee flexion improving well; still ~5° short of full extension — add quad sets next week.", ko: "무릎 굽힘이 크게 좋아짐. 완전 신전까지 약 5° 부족, 다음 주 대퇴사두근 등척성 운동 추가." },
    "p-sample-chen": { zh: "前屈已过 120°，外展仍有疼痛弧，注意避免耸肩代偿。", en: "Flexion past 120°; painful arc remains in abduction — watch for shrugging.", ko: "굴곡 120° 돌파, 외전 시 통증 구간 남아 있음 — 어깨 으쓱 보상 주의." },
    "p-sample-li": { zh: "单腿提踵稳定，可逐步恢复慢跑。", en: "Single-leg heel raises are stable; can gradually return to jogging.", ko: "한 발 발뒤꿈치 들기 안정적, 점차 조깅 복귀 가능." },
    "p-sample-zhang": { zh: "家属反馈近几天外出复诊，暂停训练，需电话随访确认。", en: "Family says he was away for appointments — follow up by phone.", ko: "가족에 따르면 최근 외래 진료로 운동 중단 — 전화로 확인 필요." },
    "p-sample-liu": { zh: "久坐后疼痛加重，提醒每 30 分钟起身活动。", en: "Pain worse after long sitting — reminded to get up every 30 minutes.", ko: "오래 앉으면 통증 악화 — 30분마다 일어나 움직이도록 안내." }
  };

  function genSample(s, rnd, now) {
    const start = U.startOfDay(now) - s.startAgo * DAY;
    const items = S.rxFromPlan(s.plan, s.stage);
    const rx = S.makeRx({ pid: s.id, pname: s.name, th: TH_DEMO, start, weeks: s.weeks, perDay: 1, days: 6, code: s.code, items,
      note: { zh: "动作缓慢、在无痛范围内完成；每次训练前后记录疼痛评分。", en: "Move slowly within a pain-free range; log your pain before and after each session.", ko: "통증 없는 범위에서 천천히 움직이고, 운동 전후 통증 점수를 기록하세요." },
      warn: { zh: "出现胸闷气促、小腿红肿疼痛、伤口渗液发热时立即停止并就医。", en: "Stop and seek care at once for chest tightness, a red, swollen, painful calf, or a weeping, hot wound.", ko: "가슴 답답함·호흡곤란, 종아리 붓기·통증, 상처 진물·발열이 있으면 즉시 중단하고 진료를 받으세요." },
      review: U.startOfDay(now) + (s.id === "p-sample-wang" ? 1 : 5) * DAY });
    rx.issued = start; rx.id = "rx-" + s.id.slice(9);
    const p = S.newPatient({ id: s.id, name: s.name, age: s.age, sex: s.sex, cond: s.cond, start, code: s.code, rx, sample: true });
    const span = s.startAgo;
    for (let d = span; d >= 0; d--) {
      const k = 1 - d / span, ts = U.startOfDay(now) - d * DAY + DAY / 2, key = U.dayKey(ts);
      const idle = d < s.idle || (d === 0 && rnd() < 0.5);
      const trained = !idle && rnd() < s.adh;
      const pain = Math.max(0, Math.min(10, Math.round(s.pain[0] + (s.pain[1] - s.pain[0]) * k + (rnd() - 0.5) * 1.4)));
      const hasCi = !idle || d === 0 ? rnd() < 0.85 || d < 2 : false;
      if (trained) {
        const n = items.length;
        const reps = items.reduce((a, it) => a + it.sets * it.reps, 0);
        const form = Math.round(66 + 22 * k + (rnd() - 0.5) * 10);
        p.days[key] = [n, Math.round(reps * (0.85 + rnd() * 0.15)), Math.min(98, form), hasCi ? pain : null];
        Object.keys(s.trends).forEach(ex => {
          const [a, b] = s.trends[ex];
          const t = p.trend[ex] = p.trend[ex] || {};
          t[key] = Math.round(a + (b - a) * Math.pow(k, 0.8) + (rnd() - 0.5) * 4);
        });
      }
      if (hasCi) {
        const flags = s.flag && d === 1 ? [s.flag] : [];
        p.checkins.push({ ts: ts + 8 * 3600000 - DAY / 2 + Math.round(rnd() * 3600000), pain, swell: Math.max(0, Math.round((pain - 2) / 3)), fatigue: Math.round(2 + rnd() * 2), sleep: Math.round(3 + rnd() * 2), mood: Math.round(3 + rnd() * 2), flags, note: flags.length ? { zh: "早上起床后左腿外侧有点麻。", en: "Some numbness on the outside of my left leg after getting up.", ko: "아침에 일어나니 왼쪽 다리 바깥쪽이 조금 저려요." } : "" });
      }
    }
    p.checkins.sort((a, b) => b.ts - a.ts);
    Object.keys(s.trends).forEach(ex => {
      const vals = Object.values(p.trend[ex] || {});
      if (!vals.length) return;
      const sg = sgn(ex), best = vals.reduce((m, v) => (sg * v > sg * m ? v : m), vals[0]);
      p.best[ex] = [best, Math.round(60 + 30 * rnd()), vals.length];
    });
    p.sessions = [{ ts: U.startOfDay(now) - Math.min(7, span - 1) * DAY + 15 * 3600000, durSec: 1260 + Math.round(rnd() * 600), ex: items.slice(0, 2).map(it => ({ ex: it.ex, reps: it.reps * 2, best: null, form: Math.round(75 + rnd() * 15) })), notes: NOTE[s.id], sample: true }];
    p.notes = [{ ts: p.sessions[0].ts + 1800000, text: NOTE[s.id] }];
    p.synced = now - (s.id === "p-sample-zhang" ? 4 : s.id === "p-sample-chen" ? 1 : 0) * DAY - Math.round(rnd() * 5 * 3600000);
    p.assess = null;
    return p;
  }
  S.seedSamples = () => {
    const now = Date.now(), rnd = U.seeded(20261208);
    const keep = S.patients().filter(p => !p.sample);
    const samples = SAMPLES.map(s => genSample(s, rnd, now));
    S.savePatients(samples.concat(keep));
    const th = S.th();
    if (!th.n) S.saveTh(Object.assign({}, th, { n: TH_DEMO.n, o: TH_DEMO.o, demo: true }));
  };
  S.clearSamples = () => {
    S.savePatients(S.patients().filter(p => !p.sample));
    const th = S.th();
    if (th.demo) S.saveTh({});
  };
  S.hasSamples = () => S.patients().some(p => p.sample);
  S.SAMPLE_TH = TH_DEMO;

  /* 患者端示例：以「王秀兰」身份体验（处方 + 近两周训练与打卡，均为示例数据） */
  S.loadPatientDemo = () => {
    const now = Date.now(), rnd = U.seeded(77), s = SAMPLES[0];
    const mine = S.me();
    if (mine && !mine.sample) set("tp-bak", { me: mine, rx: S.rx() });
    const p = genSample(s, U.seeded(20261208), now);
    const rx = Object.assign({}, p.rx);
    S.saveMe({ id: s.id, name: s.name, age: s.age, sex: s.sex, cond: s.cond, sample: true });
    S.saveRx(rx);
    if (TP.dataCenter) {
      TP.dataCenter.clearSample();
      const tr = TP.dataCenter.load("train");
      for (let d = 13; d >= 1; d--) {
        if (rnd() > 0.88) continue;
        const k = 1 - d / 14;
        rx.items.forEach((it, i) => {
          const ex = TP.REHAB.byId(it.ex), sg = ex.dir === "decrease" ? -1 : 1;
          const tr0 = s.trends[it.ex];
          const best = tr0 ? Math.round(tr0[0] + (tr0[1] - tr0[0]) * k + (rnd() - 0.5) * 4) : Math.round(it.tg + sg * (rnd() * 10 - 4));
          const reps = it.sets * it.reps;
          tr.push({ ts: U.startOfDay(now) - d * DAY + (9 + i * 0.3) * 3600000, ex: it.ex, side: ex.side === "both" ? "B" : "R", sets: it.sets, reps, partials: Math.round(rnd() * 3),
            target: it.tg, best, reachRate: Math.round(62 + 28 * k + (rnd() - 0.5) * 10), formScore: Math.round(68 + 20 * k + (rnd() - 0.5) * 8), durationSec: Math.round(reps * 4.2), src: "camera", rx: rx.id, item: i, sample: true });
        });
      }
      tr.sort((a, b) => b.ts - a.ts);
      try { localStorage.setItem(TP.dataCenter.KEYS.train, JSON.stringify(tr.slice(0, 500))); } catch (e) {}
    }
    const ci = S.checkins().filter(c => !c.sample);
    for (let d = 13; d >= 1; d--) {
      if (rnd() > 0.9) continue;
      const k = 1 - d / 14;
      ci.push({ ts: U.startOfDay(now) - d * DAY + 8.5 * 3600000, pain: Math.max(0, Math.round(6 - 3 * k + (rnd() - 0.5) * 1.5)), swell: rnd() < 0.5 ? 1 : 0, fatigue: Math.round(2 + rnd() * 2), sleep: Math.round(3 + rnd() * 2), mood: Math.round(3 + rnd() * 2), meds: true, flags: [], note: "", sample: true });
    }
    ci.sort((a, b) => b.ts - a.ts);
    set(K.ci, ci);
    S.setRole("patient");
  };
  S.clearPatientDemo = () => {
    if (TP.dataCenter) TP.dataCenter.clearSample();
    set(K.ci, S.checkins().filter(c => !c.sample));
    const me = S.me();
    if (me && me.sample) { localStorage.removeItem(K.me); localStorage.removeItem(K.rx); }
    const bak = get("tp-bak", null);
    if (bak && bak.me) { S.saveMe(bak.me); if (bak.rx) S.saveRx(bak.rx); }
    localStorage.removeItem("tp-bak");
  };
  S.patientDemo = () => { const me = S.me(); return !!(me && me.sample); };

  TP.store = S;
})();
