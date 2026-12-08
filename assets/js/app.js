/* ============================================================
   TelePulse · 远脉 — 应用核心：路由 / 渲染 / 三语 / 交互
   （框架沿用 RehabPulse 康脉 / SafePulse-K：hash 路由 + 页面模板 + reveal 动画 + 三语切换）
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const T = () => TP.I18N[TP.LANG.current] || TP.I18N.zh;
  const tx = o => TP.REHAB.tx(o);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const $ = id => document.getElementById(id);
  const SISTER = "https://yangyi92695016-ux.github.io/rehabpulse/";

  /* ---------- 图标库 ---------- */
  const sv = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const IC = {
    pose: sv('<circle cx="12" cy="4.5" r="2"/><path d="M12 7v6M12 13l-3 7M12 13l3 7M12 9l6-4M12 9l-5 3"/>'),
    plan: sv('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>'),
    rom: sv('<path d="M4 18a8 8 0 0 1 16 0"/><path d="M12 18 16.5 11"/><path d="M4 18h16"/><circle cx="12" cy="18" r="1.2"/>'),
    assess: sv('<rect x="4" y="4" width="16" height="17" rx="2"/><path d="m8 10 2 2 4-4M8 16h8"/>'),
    dash: sv('<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'),
    heart: sv('<path d="M12 21C7 16.5 3 13 3 8.8 3 6 5.2 4 8 4c1.8 0 3.2.9 4 2.3C12.8 4.9 14.2 4 16 4c2.8 0 5 2 5 4.8 0 4.2-4 7.7-9 12.2z"/><path d="M6 13h2l1-3 2 5 1.5-3.5 1 2H18" stroke-width="1.4"/>'),
    book: sv('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 7h6"/>'),
    lock: sv('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    shield: sv('<path d="M12 3l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V6z"/><path d="M9 12l2 2 4-4.5"/>'),
    send: sv('<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>'),
    alert: sv('<path d="M12 3 2.5 20h19z"/><path d="M12 9v5M12 17h.01"/>'),
    wave: sv('<path d="M2 12h3l2.5-6 4 12 3-9 2.5 3H22"/>'),
    camera: sv('<path d="M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/>'),
    video: sv('<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="m15.5 10.5 6-3.5v10l-6-3.5"/>'),
    user: sv('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>'),
    users: sv('<circle cx="9" cy="8.5" r="3.2"/><path d="M2.8 20c.7-3.6 3.2-5.4 6.2-5.4s5.5 1.8 6.2 5.4"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 6.1M17.6 14.8c2 .7 3.3 2.4 3.7 5.2"/>'),
    link: sv('<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>'),
    qr: sv('<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h3v3M20.5 14v6.5H17M14 20.5v-3"/>'),
    chat: sv('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>'),
    shoulder: sv('<circle cx="9" cy="5" r="2"/><path d="M9 7v7l-2 7M9 14l2 7M9 9l9-4"/>'),
    knee: sv('<circle cx="10" cy="4" r="2"/><path d="M10 6v6l5 3-2 6M10 12l-3 9"/>'),
    back: sv('<path d="M4 17h16M6 17c1-4 4-6 6-6s5 2 6 6"/><circle cx="5" cy="14" r="1.8"/>'),
    neck: sv('<circle cx="13" cy="5" r="2.6"/><path d="M12 8 11 12M6 13h12M12 13v8"/>'),
    surgery: sv('<path d="M6 4v16M18 4v16M6 12h12"/><path d="M10 8h4M10 16h4"/>'),
    balance: sv('<circle cx="12" cy="4" r="2"/><path d="M12 6v8l-3 7M12 14l3 7M5 10h14"/>'),
    general: sv('<path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="8"/>')
  };
  const ico = k => IC[k] || "";

  const ROUTES = ["home", "patient", "therapist", "live", "train", "rx", "check", "plans", "library", "rom", "assess", "data", "health", "guide", "tech", "contact", "import"];

  /* ---------- 页面模板 ---------- */
  const PAGES = {
    home() {
      const h = T(), H = h.home;
      const metrics = H.metric.map(m => `
        <div class="card metric-card reveal">
          <div class="metric-num"><span class="cv" data-target="${m.v}">0</span><span class="unit">${m.suffix || ""}</span></div>
          <div class="metric-label">${m.label}</div>
        </div>`).join("");
      const cards = H.interact.map((x, i) => `
        <div class="card card-hover-glow interact-card reveal reveal-d${i % 3}" data-goto="${x.r}" role="link" tabindex="0">
          <div class="ic-num">0${i + 1}</div>
          <div class="icon-badge">${ico(x.i)}</div>
          <h3>${x.t}</h3><p>${x.d}</p><span class="go">${h.common.go} →</span>
        </div>`).join("");
      const flow = H.flow.map((f, i) => `
        <div class="card flow-step reveal reveal-d${i % 3}">
          <div class="step-num">${i + 1}</div><h3>${f.t}</h3><p>${f.d}</p>
          ${i < H.flow.length - 1 ? '<span class="flow-arrow">→</span>' : ""}
        </div>`).join("");
      const faq = H.faq.map(f => `
        <div class="faq-item"><button class="faq-q">${f.q}<span class="faq-ico">+</span></button><div class="faq-a"><p>${f.a}</p></div></div>`).join("");
      return `
      <div class="page" data-page="home">
        <section class="hero">
          <div class="hero-inner wrap">
            <span class="kicker">${H.kicker}</span>
            <h1 class="hero-title"><span class="line">${H.t1}</span><span class="line grad">${H.t2}</span></h1>
            <p class="hero-sub">${H.sub}</p>
            <div class="hero-cta">
              <a class="btn btn-primary btn-lg" href="#/patient">${ico("user")} ${H.cta1}</a>
              <a class="btn btn-primary btn-lg btn-alt" href="#/therapist">${ico("users")} ${H.cta2}</a>
              <a class="btn btn-ghost" href="#/live">${ico("video")} ${H.cta3}</a>
              <a class="btn btn-ghost" href="#/live?demo=1">✦ ${H.cta4}</a>
            </div>
          </div>
          <div class="wrap">
            <div class="hero-pulse hero-pose hero-call">
              <div class="hero-pulse-label">${H.heroLabel}</div>
              <canvas id="heroPose"></canvas>
              <div class="hc-top"><span class="hc-live"><i></i>LIVE</span><span class="mono" id="hcClock">12:34</span></div>
              <div class="hc-sec">🔒 P2P · DTLS-SRTP</div>
              <div class="hc-pip">${TP.U.avatar(H.heroTh)}<small>${esc(H.heroTh)}</small></div>
              <div class="hc-net mono"><span class="hc-bars"><i></i><i></i><i></i><i></i></span>RTT <b id="hcRtt">42</b> ms · ${H.heroSkel}</div>
            </div>
            <div class="hero-badges">${H.badges.map(b => `<span class="chip">${b}</span>`).join("")}</div>
          </div>
        </section>
        <section class="wrap" style="margin-top:-14px"><div class="metrics">${metrics}</div></section>
        <section class="section wrap">
          <div class="section-head"><span class="kicker">FEATURES</span><h2 class="section-title">${H.interactTitle}</h2></div>
          <div class="interact-grid">${cards}</div>
        </section>
        <section class="section wrap">
          <div class="section-head"><span class="kicker">HOW IT WORKS</span><h2 class="section-title">${H.flowTitle}</h2></div>
          <div class="flow">${flow}</div>
        </section>
        <section class="wrap" style="margin-top:34px">
          <div class="uni-strip reveal"><span class="chip"><b>${ico("lock").replace("viewBox", 'width="14" height="14" style="display:inline;vertical-align:-2px" viewBox')} PRIVACY</b></span><span class="uni-strip-t">${H.privacy}</span><a class="btn btn-ghost btn-sm" href="#/tech">${H.privacyCta}</a></div>
        </section>
        <section class="section wrap">
          <div class="section-head"><span class="kicker">FAQ</span><h2 class="section-title">${H.faqTitle}</h2></div>
          <div class="faq-list">${faq}</div>
          <p class="disclaimer-line">${h.common.disclaimer}</p>
        </section>
      </div>`;
    },

    patient() { return TP.patient.pageHTML(); },
    therapist() { return TP.therapist.pageHTML(); },
    live() { return TP.live.pageHTML(); },
    train() { return TP.trainer.pageHTML(); },
    rx() { return TP.rx.pageHTML(); },
    check() { return TP.check.pageHTML(); },
    rom() { return TP.rom.pageHTML(); },
    assess() { return TP.assess.pageHTML(); },

    plans() {
      const h = T().plans;
      const chips = TP.REHAB.PLANS.map((p, i) => `<button class="plan-chip" data-plan="${i}">${ico(p.icon)}<span>${esc(tx(p.name))}</span></button>`).join("");
      return `
      <div class="page" data-page="plans">
        <section class="section wrap">
          <div class="section-head compact">
            <span class="kicker">${h.kicker}</span>
            <h2 class="section-title"><span class="grad">${h.title}</span></h2>
            <p class="section-sub">${h.sub}</p>
          </div>
          <div class="plan-chips" id="planChips">${chips}</div>
          <div id="planBody"></div>
          <p class="disclaimer-line">${h.credit}</p>
        </section>
      </div>`;
    },

    library() {
      const h = T().library, parts = T().parts;
      const filters = ["all"].concat(Object.keys(parts)).map(k => `<button class="opt-pill${k === "all" ? " on" : ""}" data-f="${k}">${k === "all" ? h.all : parts[k]}</button>`).join("");
      const cards = TP.REHAB.EX.map((e, i) => {
        const tr = T().train;
        return `
        <div class="card ex-card reveal reveal-d${i % 3}" data-part="${e.part}">
          <div class="ex-top"><span class="tag-view">${tr.views[e.view]}</span><span class="tag-part">${parts[e.part]}</span><span class="diff" title="${tr.difficulty}">${"●".repeat(e.difficulty)}${"○".repeat(3 - e.difficulty)}</span></div>
          <h3>${esc(tx(e.name))}</h3>
          <p class="ex-muscle">${tr.guide.muscles}${esc(tx(e.muscles))}</p>
          <ol>${tx(e.steps).map(s => `<li>${esc(s)}</li>`).join("")}</ol>
          <div class="ex-caution">⚠ ${tx(e.caution).map(esc).join("；")}</div>
          <div class="ex-foot"><span class="mono">${e.dir === "decrease" ? "≤" : "≥"} ${e.target}°${e.holdMs ? " · " + tr.holdTag.replace("{s}", e.holdMs / 1000) : ""}</span><a class="btn btn-primary btn-sm" href="#/train?ex=${e.id}">▶ ${h.follow}</a></div>
        </div>`;
      }).join("");
      return `
      <div class="page" data-page="library">
        <section class="section wrap">
          <div class="section-head compact">
            <span class="kicker">${h.kicker}</span>
            <h2 class="section-title"><span class="grad">${h.title}</span></h2>
            <p class="section-sub">${h.sub}</p>
          </div>
          <div class="rom-moves" id="libFilter">${filters}</div>
          <div class="lib-grid" id="libGrid">${cards}</div>
        </section>
      </div>`;
    },

    data() {
      const h = T().data;
      return `
      <div class="page" data-page="data">
        <section class="section wrap">
          <div class="section-head compact">
            <span class="kicker">${h.kicker}</span>
            <h2 class="section-title"><span class="grad">${h.title}</span></h2>
            <p class="section-sub">${h.sub}</p>
          </div>
          <div id="dataWrap"></div>
        </section>
      </div>`;
    },

    health() {
      const h = T().health;
      return `
      <div class="page" data-page="health">
        <section class="section wrap">
          <div class="section-head compact">
            <span class="kicker">${h.kicker}</span>
            <h2 class="section-title"><span class="grad">${h.title}</span></h2>
            <p class="section-sub">${h.sub}</p>
          </div>
          <div class="health-connect card">
            <div><span class="ph-device-l" id="phDevice">—</span><span class="ph-status sim" id="phStatus">${h.sim}</span></div>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
              <span class="ph-limit">${h.limit}：<b id="phLimit">—</b> <button class="btn btn-ghost btn-sm" id="phLimitEdit" aria-label="${esc(h.setLimit)}" title="${esc(h.setLimit)}">✎</button></span>
              <span class="heart-dot" data-heart-dot></span>
              <button class="btn btn-primary" data-heart-btn>♥ ${h.connect}</button>
            </div>
          </div>
          <div class="health-grid">
            <div class="card health-main">
              <div class="ph-hr-wrap"><span class="ph-hr" id="phHr">—</span><span class="ph-hr-unit">bpm</span></div>
              <div class="ph-wave"><canvas id="phWave"></canvas></div>
              <div class="ph-mini">
                <div class="ph-mini-item"><b id="phSDNN">—</b><span>${h.sdnn}</span></div>
                <div class="ph-mini-item"><b id="phRMSSD">—</b><span>${h.rmssd}</span></div>
                <div class="ph-mini-item"><b id="phRHR">—</b><span>${h.rhr}</span></div>
              </div>
            </div>
            <div class="card health-side">
              <h3>${h.thTitle}</h3>
              <ul class="ph-rules"><li>${h.th.tach.replace("{n}", TP.heart ? TP.heart.limit : 120)}</li><li>${h.th.brady}</li><li>${h.th.spike}</li><li>${h.th.lowHRV}</li><li>${h.th.dis}</li></ul>
              <h3 style="margin-top:18px">${h.alerts}</h3>
              <div class="ph-log" id="phLog"><div class="m-empty">${h.noAlerts}</div></div>
            </div>
          </div>
          <div class="card health-tip reveal">${ico("heart")} <span>${h.tip}</span></div>
        </section>
      </div>`;
    },

    guide() {
      const g = T().guide;
      const demos = g.demos.map((d, i) => `
        <div class="card card-hover-glow guide-demo reveal reveal-d${i % 3}">
          <div class="icon-badge">${ico(d.i)}</div>
          <h3>${d.t}</h3><p>${d.d}</p>
          <button class="btn ${i === 2 ? "btn-primary" : "btn-ghost"} btn-sm" data-demo="${d.act}">${d.b} →</button>
        </div>`).join("");
      const steps = (title, arr, icon) => `
        <div class="card guide-col reveal">
          <h3><span class="icon-badge sm">${ico(icon)}</span>${title}</h3>
          <ol class="guide-steps">${arr.map((x, i) => `<li><span>${i + 1}</span><div><b>${x.t}</b><p>${x.d}</p></div></li>`).join("")}</ol>
        </div>`;
      return `
      <div class="page" data-page="guide">
        <section class="section wrap">
          <div class="section-head compact">
            <span class="kicker">${g.kicker}</span>
            <h2 class="section-title"><span class="grad">${g.title}</span></h2>
            <p class="section-sub">${g.sub}</p>
          </div>
          <h3 class="guide-h">✦ ${g.demoTitle}</h3>
          <div class="guide-demos">${demos}</div>
          <div class="guide-two">${steps(g.thTitle, g.th, "users")}${steps(g.ptTitle, g.pt, "user")}</div>
          <div class="guide-two">
            <div class="card guide-col reveal"><h3><span class="icon-badge sm">${ico("video")}</span>${g.tipsTitle}</h3><ul class="guide-tips">${g.tips.map(t => `<li>${t}</li>`).join("")}</ul>
              <a class="btn btn-ghost btn-sm" href="#/check">${ico("camera")} ${g.checkCta} →</a></div>
            <div class="card redflag reveal">
              <div class="icon-badge" style="margin:0;color:var(--red)">${ico("alert")}</div>
              <div><h3>${g.safeTitle}</h3><p>${g.safe}</p></div>
            </div>
          </div>
        </section>
      </div>`;
    },

    tech() {
      const h = T().tech;
      const cards = h.cards.map((c, i) => `
        <div class="card card-hover-glow tech-card reveal reveal-d${i % 3}">
          <div class="icon-badge" style="width:44px;height:44px;margin-bottom:14px">${ico(["video", "link", "pose", "send", "qr", "lock"][i])}</div>
          <div class="tag">${c.tag}</div><h3>${c.t}</h3><p>${c.d}</p>
          <canvas class="spark" data-spark="${["packet", "imu", "angle", "bars", "filter", "reba"][i]}"></canvas>
        </div>`).join("");
      const arch = h.pipe.map((a, i) => `
        <div class="card flow-step reveal reveal-d${i % 3}"><div class="step-num">${i + 1}</div><h3>${a.t}</h3><p>${a.d}</p>${i < h.pipe.length - 1 ? '<span class="flow-arrow">→</span>' : ""}</div>`).join("");
      const credits = h.credits.map(c => `<tr><td><b>${c.n}</b></td><td>${c.u}</td><td><code>${c.l}</code></td><td>${c.d}</td></tr>`).join("");
      return `
      <div class="page" data-page="tech">
        <section class="section wrap">
          <div class="section-head compact"><span class="kicker">TECHNOLOGY</span><h2 class="section-title"><span class="grad">${h.title}</span></h2><p class="section-sub">${h.sub}</p></div>
          <div class="tech-grid">${cards}</div>
        </section>
        <section class="section wrap">
          <div class="section-head"><span class="kicker">PIPELINE</span><h2 class="section-title">${h.pipeTitle}</h2></div>
          <div class="flow">${arch}</div>
        </section>
        <section class="section wrap">
          <div class="section-head"><span class="kicker">ONE EURO FILTER</span><h2 class="section-title">${h.filterTitle}</h2><p class="section-sub">${h.filterSub}</p></div>
          <div class="filter-compare">
            <div class="card filter-panel raw reveal"><h3><span class="dot"></span>${h.filterBefore}</h3><canvas id="filterRaw"></canvas></div>
            <div class="card filter-panel smart reveal reveal-d1"><h3><span class="dot"></span>${h.filterAfter}</h3><canvas id="filterSmart"></canvas></div>
          </div>
        </section>
        <section class="section wrap">
          <div class="card data-table reveal">
            <div class="data-head"><h3>${h.creditTitle}</h3></div>
            <div class="data-scroll"><table class="credit-table"><thead><tr><th>${h.col[0]}</th><th>${h.col[1]}</th><th>${h.col[2]}</th><th>${h.col[3]}</th></tr></thead><tbody>${credits}</tbody></table></div>
            <p class="rom-src">${h.creditNote}</p>
          </div>
        </section>
      </div>`;
    },

    contact() {
      const h = T().contact;
      const info = h.info.map((x, i) => `
        <div class="info-item"><span class="info-ico">${ico(["video", "lock", "book", "users"][i])}</span><div><b>${x.t}</b><span>${x.d}</span></div></div>`).join("");
      return `
      <div class="page" data-page="contact">
        <section class="section wrap">
          <div class="section-head compact"><span class="kicker">CONTACT</span><h2 class="section-title"><span class="grad">${h.title}</span></h2><p class="section-sub">${h.sub}</p></div>
          <div class="contact-grid">
            <div class="card contact-form reveal">
              <div class="field"><label>${h.formName}</label><input type="text" id="fName"></div>
              <div class="field"><label>${h.formRole}</label><input type="text" id="fOrg"></div>
              <div class="field"><label>${h.formEmail}</label><input type="email" id="fEmail"></div>
              <div class="field"><label>${h.formMsg}</label><textarea id="fMsg"></textarea></div>
              <button class="btn btn-primary" id="btnContactSend">${ico("send")} ${h.formSend}</button>
              <p class="form-note">${h.formNote}</p>
            </div>
            <div>
              <div class="card contact-info reveal reveal-d1"><h3>${h.infoTitle}</h3>${info}</div>
              <div class="card about-card reveal reveal-d2"><h3>${h.aboutTitle}</h3><p>${h.aboutDesc}</p>
                <a class="btn btn-ghost btn-sm sister-link" href="${SISTER}" target="_blank" rel="noopener">${ico("link")} ${h.sister} ↗</a>
                <p class="disclaimer">${T().common.disclaimer}</p></div>
            </div>
          </div>
        </section>
      </div>`;
    },

    import() {
      const h = T().imp;
      return `
      <div class="page" data-page="import">
        <section class="section wrap">
          <div class="section-head compact"><span class="kicker">${h.kicker}</span><h2 class="section-title"><span class="grad">${h.title}</span></h2></div>
          <div class="card imp-card reveal" id="impBody"><p><span class="spin"></span> ${h.loading}</p></div>
        </section>
      </div>`;
    }
  };

  /* ---------- 康复方案页渲染 ---------- */
  let planIdx = 0;
  function renderPlan() {
    const h = T().plans, p = TP.REHAB.PLANS[planIdx], body = $("planBody");
    if (!body) return;
    document.querySelectorAll("#planChips [data-plan]").forEach(b => b.classList.toggle("on", +b.dataset.plan === planIdx));
    const stage = k => {
      const st = h.stages[k], items = p.stages[k];
      const rows = items.map((it, i) => {
        const e = TP.REHAB.byId(it[0]);
        return `<a class="pl-item" href="#/train?plan=${p.id}&stage=${k}&item=${i}"><span class="pl-n">${i + 1}</span><span class="pl-t">${esc(tx(e.name))}<small>${T().train.views[e.view]} · ${T().parts[e.part]}</small></span><span class="pl-d">${it[1]} × ${it[2]}${it[3] ? `<small>${e.dir === "decrease" ? "≤" : "≥"} ${it[3]}°</small>` : ""}</span></a>`;
      }).join("");
      return `
        <div class="card stage-card ${k}">
          <div class="stage-top"><span class="stage-tag">${st.tag}</span><h3>${st.title}</h3></div>
          <p class="stage-aud">${st.audience}</p>
          ${k === "late" ? `<div class="stage-warn">⚠ ${h.warning}</div>` : ""}
          <div class="pl-list">${rows}</div>
          <a class="btn ${k === "early" ? "btn-primary" : "btn-ghost"} btn-sm stage-go" href="#/train?plan=${p.id}&stage=${k}&item=0">▶ ${h.startStage}</a>
        </div>`;
    };
    body.innerHTML = `
      <div class="card plan-head">
        <div class="icon-badge" style="margin:0">${ico(p.icon)}</div>
        <div><h3>${esc(tx(p.name))} <small>${esc(tx(p.disease))}</small></h3><p>${esc(tx(p.tip))}</p></div>
      </div>
      <div class="stage-grid">${TP.REHAB.STAGES.map(stage).join("")}</div>`;
  }

  /* ---------- 页脚 ---------- */
  function footerHTML() {
    const h = T(), f = h.footer, n = h.nav;
    return `
    <div class="footer-inner">
      <div class="footer-brand">
        <a class="brand" href="#/home"><img class="brand-logo" src="icon.svg" alt="" style="width:36px;height:36px"><span class="brand-text"><span class="brand-name">${h.brand}</span></span></a>
        <p>${f.desc}</p>
      </div>
      <div class="footer-col"><h4>${f.cols[0]}</h4><a href="#/patient">${n.patient}</a><a href="#/therapist">${n.therapist}</a><a href="#/live">${n.live}</a><a href="#/rx">${n.rx}</a><a href="#/check">${n.check}</a></div>
      <div class="footer-col"><h4>${f.cols[1]}</h4><a href="#/train">${n.train}</a><a href="#/plans">${n.plans}</a><a href="#/library">${n.library}</a><a href="#/rom">${n.rom}</a><a href="#/assess">${n.assess}</a></div>
      <div class="footer-col"><h4>${f.cols[2]}</h4><a href="#/guide">${n.guide}</a><a href="#/data">${n.data}</a><a href="#/health">${n.health}</a><a href="#/tech">${n.tech}</a><a href="#/contact">${n.contact}</a><a href="${SISTER}" target="_blank" rel="noopener">${n.sister} · RehabPulse ↗</a></div>
    </div>
    <div class="footer-bottom">${f.bottom}</div>`;
  }

  /* ---------- 交互绑定 ---------- */
  const app = {
    route: "home",
    revealObs: null,

    currentRoute() {
      const r = (location.hash || "").replace(/^#\/?/, "").split("?")[0];
      return ROUTES.includes(r) ? r : "home";
    },

    render() {
      const route = this.currentRoute();
      this.route = route;
      /* 清理上一页的摄像头 / 连线 / 动画 / 语音 / 弹窗 */
      if (TP.trainer) TP.trainer.cleanup();
      if (TP.rom) TP.rom.cleanup();
      if (TP.live) TP.live.cleanup(false);
      if (TP.check) TP.check.cleanup();
      if (TP.Voice) TP.Voice.stop();
      if (TP.anim) TP.anim.clearLoops();
      TP.U.closeModal();
      const tip = $("tpTip"); if (tip) tip.classList.remove("show");
      const main = $("app");
      main.innerHTML = PAGES[route]();
      const pg = main.querySelector(".page");
      if (pg) pg.classList.add("active");
      $("siteFooter").innerHTML = footerHTML();

      /* 导航：三语文案 + 高亮 */
      document.querySelectorAll("#mainNav [data-nav]").forEach(a => {
        const key = a.dataset.nav.split(".").reduce((o, k) => (o == null ? undefined : o[k]), T());
        if (key) a.textContent = key;
        const link = a.closest("a");
        if (link) link.classList.toggle("active", link.dataset.route === route);
      });
      const group = document.querySelector(".nav-group");
      if (group) {
        group.classList.remove("open");
        group.querySelector(":scope > button").classList.toggle("has-active", !!group.querySelector(`[data-route="${route}"]`));
      }
      $("mainNav").classList.remove("open");
      $("navToggle").setAttribute("aria-expanded", "false");
      window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
      this.afterRender(route);
    },

    /* partial = 页面内局部重绘后只补做 reveal 动画，不重新初始化页面 */
    afterRender(route, partial) {
      if (!partial) {
        if (route === "home") { TP.Hero.init($("heroPose")); this.heroCall(); this.bindFaq(); this.bindGoto(); }
        if (route === "patient") TP.patient.init();
        if (route === "therapist") TP.therapist.init();
        if (route === "live") TP.live.init();
        if (route === "train") TP.trainer.init();
        if (route === "rx") TP.rx.init();
        if (route === "check") TP.check.init();
        if (route === "plans") this.bindPlans();
        if (route === "library") this.bindLibrary();
        if (route === "rom") TP.rom.init();
        if (route === "assess") TP.assess.init();
        if (route === "data") TP.dataCenter.render();
        if (route === "health") this.bindHealth();
        if (route === "guide") this.bindGuide();
        if (route === "tech") TP.anim.initFilterCompare();
        if (route === "contact") this.bindContact();
        if (route === "import") this.bindImport();
      }
      if (!this.revealObs) {
        this.revealObs = new IntersectionObserver(entries => {
          entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); this.revealObs.unobserve(e.target); } });
        }, { threshold: 0.08 });
      }
      document.querySelectorAll(".reveal:not(.in)").forEach(el => this.revealObs.observe(el));
      if (!partial) {
        document.querySelectorAll(".cv").forEach(el => TP.anim.countUp(el, +el.dataset.target));
        TP.anim.initSparks();
        if (TP.heart) TP.heart.refreshUI();
      }
    },

    /* 首页通话窗口：计时器 + 网络延迟（装饰动画） */
    heroCall() {
      const t0 = performance.now();
      let rtt = 42;
      TP.anim.raf(now => {
        const c = $("hcClock"), r = $("hcRtt");
        if (!c || !r) return;
        const s = Math.floor((now - t0) / 1000) + 754;
        c.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
        rtt = Math.max(24, Math.min(78, rtt + (Math.random() - 0.5) * 6));
        r.textContent = Math.round(rtt);
      }, 2);
    },
    bindFaq() {
      document.querySelectorAll(".faq-item").forEach(item => {
        const q = item.querySelector(".faq-q");
        q.addEventListener("click", () => {
          const open = item.classList.contains("open");
          document.querySelectorAll(".faq-item.open").forEach(i => { i.classList.remove("open"); i.querySelector(".faq-a").style.maxHeight = null; });
          if (!open) { item.classList.add("open"); const a = item.querySelector(".faq-a"); a.style.maxHeight = a.scrollHeight + "px"; }
        });
      });
    },
    bindGoto() {
      document.querySelectorAll("[data-goto]").forEach(el => {
        const go = () => { location.hash = "#/" + el.dataset.goto; };
        el.addEventListener("click", go);
        el.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
      });
    },
    bindPlans() {
      const q = new URLSearchParams(location.hash.split("?")[1] || "");
      const i = TP.REHAB.PLANS.findIndex(p => p.id === q.get("c"));
      if (i >= 0) planIdx = i;
      document.querySelectorAll("#planChips [data-plan]").forEach(b => b.addEventListener("click", () => { planIdx = +b.dataset.plan; renderPlan(); }));
      renderPlan();
    },
    bindLibrary() {
      document.querySelectorAll("#libFilter [data-f]").forEach(b => b.addEventListener("click", () => {
        document.querySelectorAll("#libFilter [data-f]").forEach(x => x.classList.toggle("on", x === b));
        document.querySelectorAll("#libGrid [data-part]").forEach(c => { c.style.display = b.dataset.f === "all" || c.dataset.part === b.dataset.f ? "" : "none"; });
      }));
    },
    bindHealth() {
      const b = $("phLimitEdit");
      if (!b || !TP.heart) return;
      b.addEventListener("click", () => {
        const h = T().health;
        const m = TP.U.modal(`<h3>♥ ${esc(h.setLimit)}</h3><div class="field"><label>${esc(h.limit)} (bpm)</label><input type="number" id="phLimIn" class="rp-num" min="80" max="200" value="${TP.heart.limit}"></div><div class="m-btns"><button class="btn btn-primary" id="phLimOk">✓ OK</button></div>`);
        if (!m) return;
        $("phLimOk").onclick = () => { TP.heart.setLimit(+$("phLimIn").value); TP.U.closeModal(); this.render(); };
      });
    },
    bindGuide() {
      document.querySelectorAll("[data-demo]").forEach(b => b.addEventListener("click", () => {
        const a = b.dataset.demo;
        if (a === "th") { TP.store.seedSamples(); location.hash = "#/therapist"; }
        else if (a === "pt") { TP.store.loadPatientDemo(); location.hash = "#/patient"; }
        else if (a === "sim") location.hash = "#/live?demo=1";
        else location.hash = "#/live";
      }));
    },
    bindContact() {
      const send = $("btnContactSend");
      if (send) send.addEventListener("click", () => {
        const h = T().contact, v = id => ($(id).value || "").trim();
        if (!v("fName") || !v("fMsg")) { TP.app.toast("⚠ " + h.formNeed); return; }
        try {
          const arr = JSON.parse(localStorage.getItem("tp-feedback") || "[]");
          arr.unshift({ ts: Date.now(), name: v("fName"), role: v("fOrg"), email: v("fEmail"), msg: v("fMsg") });
          localStorage.setItem("tp-feedback", JSON.stringify(arr.slice(0, 50)));
        } catch (e) {}
        ["fName", "fOrg", "fEmail", "fMsg"].forEach(id => { $(id).value = ""; });
        TP.app.toast("✓ " + h.formSaved);
      });
    },

    /* #/import?d=…：处方 → 患者端导入；报告 → 治疗师端导入（数据只在本机解码） */
    bindImport() {
      const h = T().imp, box = $("impBody");
      const code = new URLSearchParams(location.hash.split("?")[1] || "").get("d") || "";
      const alive = () => $("impBody") === box;
      const after = (msg, href, label) => {
        if (!alive()) return;
        box.innerHTML = `<p>${msg}</p><div class="m-btns"><a class="btn btn-primary" href="${href}">${label} →</a></div>`;
      };
      const fail = () => {
        if (!alive()) return;
        box.innerHTML = `<p class="imp-bad">⚠ ${h.bad}</p><textarea id="impIn" class="lv-notes sm" placeholder="${esc(h.ph)}"></textarea><div class="m-btns"><button class="btn btn-primary" id="impGo">${h.go}</button></div>`;
        $("impGo").onclick = () => { const v = $("impIn").value.trim(); if (v) handle(v); };
      };
      const handle = async c => {
        let res;
        try { res = await TP.share.unpack(c); } catch (e) { fail(); return; }
        if (!alive()) return;
        if (res.kind === "rx") {
          box.innerHTML = `<div class="imp-kind">${ico("plan")}<div><b>${h.rxT}</b><p>${h.rxDesc}</p></div></div>`;
          const ok = await TP.patient.importRx(res.data);
          if (ok) location.hash = "#/patient";
          else after(h.cancelled, "#/patient", h.toPatient);
        } else if (res.kind === "report") {
          box.innerHTML = `<div class="imp-kind">${ico("dash")}<div><b>${h.repT}</b><p>${h.repDesc}</p></div></div>`;
          const ok = await TP.therapist.importReport(res.data);
          if (!ok) after(h.cancelled, "#/therapist", h.toTh);
        } else fail();
      };
      if (!code) { fail(); return; }
      handle(code);
    },

    toast(msg) {
      const t = $("toast");
      t.textContent = msg;
      t.classList.add("show");
      clearTimeout(this._tt);
      this._tt = setTimeout(() => t.classList.remove("show"), 2800);
    },

    bindGlobal() {
      document.querySelectorAll("[data-lang]").forEach(b => b.addEventListener("click", () => {
        TP.LANG.set(b.dataset.lang);
        /* 随访进行中切换语言不重绘页面，避免挂断 */
        if (TP.live && TP.live.room) { this.toast("✓ " + b.title); return; }
        this.render();
      }));
      window.addEventListener("hashchange", () => this.render());
      const nav = $("mainNav"), tg = $("navToggle");
      tg.addEventListener("click", () => { const open = nav.classList.toggle("open"); tg.setAttribute("aria-expanded", String(open)); });
      nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
      const group = document.querySelector(".nav-group");
      if (group) {
        const btn = group.querySelector(":scope > button");
        btn.addEventListener("click", e => { e.stopPropagation(); group.classList.toggle("open"); });
        document.addEventListener("click", () => group.classList.remove("open"));
        group.addEventListener("click", e => e.stopPropagation());
        group.querySelectorAll("a").forEach(a => a.addEventListener("click", () => group.classList.remove("open")));
      }
      /* 全局弹窗：点遮罩 / Esc 关闭（等候室确认等锁定弹窗除外） */
      const mask = $("tpModal");
      mask.addEventListener("click", e => { if (e.target === mask && mask.dataset.lock !== "1") TP.U.closeModal(); });
      document.addEventListener("keydown", e => { if (e.key === "Escape" && mask.classList.contains("show") && mask.dataset.lock !== "1") TP.U.closeModal(); });
      window.addEventListener("scroll", () => {
        $("siteHeader").classList.toggle("scrolled", window.scrollY > 10);
      }, { passive: true });
    },

    boot() {
      if (this._booted) return;
      this._booted = true;
      TP.LANG.init();
      this.bindGlobal();
      this.render();
      TP.anim.initBackground();
      if (TP.heart) TP.heart.init();
    }
  };

  TP.app = app;
  TP.__PAGES = PAGES;
  document.addEventListener("DOMContentLoaded", () => app.boot());
})();
