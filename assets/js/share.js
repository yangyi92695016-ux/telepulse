/* ============================================================
   TelePulse · 远脉 — 无服务器数据交换：分享码 / 链接 / 二维码 / 文件
   · 康复处方（治疗师 → 患者）、康复报告（患者 → 治疗师）压缩后放进链接的 # 之后
     浏览器不会把 # 后面的内容发给任何服务器（包括 GitHub Pages），只在打开链接的设备上解码
   · 格式：类型字母 + 版本号 + base64url( deflate-raw( JSON ) )；不支持压缩的浏览器退回 J 前缀明文
   ============================================================ */
window.TP = window.TP || {};
(function () {
  "use strict";
  const U = TP.U;
  const KIND = { rx: "R", report: "P", session: "S" };
  const KIND_R = { R: "rx", P: "report", S: "session" };

  const b64u = bytes => {
    let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  const unb64u = str => {
    const s = atob(str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4));
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  };
  async function through(bytes, stream) {
    const res = new Response(new Blob([bytes]).stream().pipeThrough(stream));
    return new Uint8Array(await res.arrayBuffer());
  }
  const canZip = () => typeof CompressionStream === "function" && typeof DecompressionStream === "function";

  async function pack(kind, obj) {
    const raw = new TextEncoder().encode(JSON.stringify(obj));
    const k = KIND[kind] || "S";
    if (canZip()) {
      try { return k + "1" + b64u(await through(raw, new CompressionStream("deflate-raw"))); } catch (e) {}
    }
    return k + "J" + b64u(raw);
  }
  async function unpack(code) {
    code = String(code || "").trim();
    /* 允许直接粘贴整条链接 */
    const m = /[?&#]d=([A-Za-z0-9_\-]+)/.exec(code);
    if (m) code = m[1];
    code = code.replace(/[^A-Za-z0-9_\-]/g, "");
    if (code.length < 4) throw new Error("empty");
    const kind = KIND_R[code[0]], ver = code[1];
    if (!kind) throw new Error("kind");
    let bytes = unb64u(code.slice(2));
    if (ver === "1") {
      if (!canZip()) throw new Error("nozip");
      bytes = await through(bytes, new DecompressionStream("deflate-raw"));
    } else if (ver !== "J") throw new Error("ver");
    return { kind, data: JSON.parse(new TextDecoder().decode(bytes)) };
  }

  /* 站点根地址（兼容 GitHub Pages 子路径） */
  const base = () => location.origin + location.pathname;
  const importLink = code => base() + "#/import?d=" + code;
  const joinLink = roomCode => base() + "#/live?join=" + roomCode;

  /* 二维码（数据太长时返回 null，由调用方提示改用复制 / 文件） */
  function qr(text, o) {
    try {
      if (new TextEncoder().encode(text).length > 1800) return null;
      return TP.QR.svg(text, Object.assign({ ecl: "L", margin: 3 }, o || {}));
    } catch (e) { return null; }
  }

  /* ---------- 统一的「分享面板」弹窗 ---------- */
  const STR = U.dict({
    zh: {
      copyLink: "复制链接", copyCode: "复制分享码", download: "下载文件", copied: "已复制",
      tooLong: "内容较多，二维码无法容纳，请复制链接或下载文件发送。",
      privacy: "数据在链接 # 之后，打开链接时只在对方的浏览器里解码，不会上传到任何服务器。",
      scan: "用手机相机或微信扫一扫",
      codeLen: "分享码 {n} 字符"
    },
    en: {
      copyLink: "Copy link", copyCode: "Copy share code", download: "Download file", copied: "Copied",
      tooLong: "Too much data for a QR code — copy the link or send the file instead.",
      privacy: "The data lives after the # in the link and is decoded only in the recipient's browser — it is never uploaded to a server.",
      scan: "Scan with your phone camera",
      codeLen: "Share code · {n} characters"
    },
    ko: {
      copyLink: "링크 복사", copyCode: "공유 코드 복사", download: "파일 다운로드", copied: "복사됨",
      tooLong: "QR 코드에 담기에는 데이터가 많습니다. 링크를 복사하거나 파일로 보내 주세요.",
      privacy: "데이터는 링크의 # 뒤에 있어 받는 사람의 브라우저에서만 해독되며, 어떤 서버에도 업로드되지 않습니다.",
      scan: "휴대폰 카메라로 스캔하세요",
      codeLen: "공유 코드 {n}자"
    }
  });

  function panel(o) {
    /* o: { title, desc, link, code, file:{name, data}, extra } */
    const s = STR(), q = qr(o.link);
    const body = U.modal(`
      <h3>${U.esc(o.title)}</h3>
      ${o.desc ? `<p class="tp-m-desc">${o.desc}</p>` : ""}
      <div class="share-box">
        <div class="share-qr">${q ? q + `<span>${s.scan}</span>` : `<p class="share-long">${s.tooLong}</p>`}</div>
        <div class="share-main">
          <div class="share-link mono" title="${U.esc(o.link)}">${U.esc(o.link)}</div>
          ${o.code ? `<div class="share-meta">${U.fmt(s.codeLen, { n: o.code.length })}</div>` : ""}
          <div class="share-btns">
            <button class="btn btn-primary btn-sm" data-act="link">⧉ ${s.copyLink}</button>
            ${o.code ? `<button class="btn btn-ghost btn-sm" data-act="code">⧉ ${s.copyCode}</button>` : ""}
            ${o.file ? `<button class="btn btn-ghost btn-sm" data-act="file">⇩ ${s.download}</button>` : ""}
          </div>
          ${o.extra || ""}
          <p class="share-privacy">🔒 ${s.privacy}</p>
        </div>
      </div>`, { wide: true });
    if (!body) return;
    const act = async a => {
      if (a === "link") U.toast((await U.copy(o.link)) ? "✓ " + s.copied : o.link);
      if (a === "code") U.toast((await U.copy(o.code)) ? "✓ " + s.copied : o.code);
      if (a === "file" && o.file) U.download(o.file.name, o.file.data, "application/json");
    };
    body.querySelectorAll("[data-act]").forEach(b => b.addEventListener("click", () => act(b.dataset.act)));
    return body;
  }

  TP.share = { pack, unpack, importLink, joinLink, qr, panel, canZip };
})();
