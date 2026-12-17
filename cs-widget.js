// Chat CS Indorebate langsung di situs (tanpa pindah ke Telegram).
// Pasang di tiap halaman dengan: <script src="/cs-widget.js?v=2" defer></script> sebelum </body>
// Memanggil API bot: POST https://indorebate-bot.vercel.app/api/cs-web
(function () {
  if (window.__csWidget) return;
  window.__csWidget = true;

  var API = "https://indorebate-bot.vercel.app/api/cs-web";
  var TG = "https://t.me/cs_indorebate_bot?start=";
  var AVATAR = "/images/cs-putri.webp"; // foto profil CS; bila file belum ada, otomatis kembali ke huruf "P"
  var KEY_SID = "iri_cs_sid", KEY_MSG = "iri_cs_msgs";
  var TTL = 24 * 3600 * 1000, MAX_MSGS = 40, MAX_CHARS = 1000;

  var pageLang = (/^\/ms(\/|$)/.test(location.pathname) || document.documentElement.lang === "ms") ? "ms" : ((/^\/id(\/|$)/.test(location.pathname) || document.documentElement.lang === "id") ? "id" : "en");
  var TXT = {
    id: {
      label: "Chat CS", title: "Chat dengan Customer Service Indorebate",
      name: "Putri", sub: "CS Indorebate · asisten AI", close: "Tutup chat", reset: "Mulai percakapan baru / ganti bahasa",
      ph: "Tulis pesan Anda…", send: "Kirim", typing: "Putri sedang mengetik",
      hi: "Halo! Saya Putri, asisten virtual CS Indorebate. Tanyakan seputar rebate, validasi akun, pindah mitra, atau tools gratis.",
      note: "Jangan kirim password trading atau kode OTP. Percakapan disimpan 24 jam.",
      tg: "Lebih suka Telegram?", tgGo: "Buka di Telegram",
      err: "Maaf, pesan belum terkirim. Periksa koneksi Anda lalu coba lagi, atau tulis ke support@indorebate.com.",
      tgStart: "web_id"
    },
    ms: {
      label: "Sembang CS", title: "Sembang dengan Khidmat Pelanggan Indorebate",
      name: "Putri", sub: "CS Indorebate · pembantu AI", close: "Tutup sembang", reset: "Mulakan perbualan baharu / tukar bahasa",
      ph: "Taip mesej anda…", send: "Hantar", typing: "Putri sedang menaip",
      hi: "Helo! Saya Putri, pembantu maya CS Indorebate. Tanya tentang rebat, pengesahan akaun, tukar rakan kongsi atau alat percuma.",
      note: "Jangan hantar kata laluan trading atau kod OTP. Perbualan disimpan selama 24 jam.",
      tg: "Lebih suka Telegram?", tgGo: "Buka di Telegram",
      err: "Maaf, mesej belum dihantar. Semak sambungan anda kemudian cuba lagi, atau tulis kepada support@indorebate.com.",
      tgStart: "web_ms"
    },
    en: {
      label: "Chat with CS", title: "Chat with Indorebate Customer Service",
      name: "Putri", sub: "Indorebate CS · AI assistant", close: "Close chat", reset: "Start a new conversation / change language",
      ph: "Type your message…", send: "Send", typing: "Putri is typing",
      hi: "Hello! I'm Putri, Indorebate's virtual support assistant. Ask me about rebates, account validation, switching partners, or the free tools.",
      note: "Never send your trading password or OTP codes. Conversations are kept for 24 hours.",
      tg: "Prefer Telegram?", tgGo: "Open in Telegram",
      err: "Sorry, your message was not sent. Please check your connection and try again, or email support@indorebate.com.",
      tgStart: "web_en"
    }
  };
  var PICK = { t: "Silakan pilih bahasa / Sila pilih bahasa / Please choose your language:", ph: "Pilih bahasa / Pilih bahasa / Choose language" };
  var lang = null; // dipilih pengguna: "id" | "ms" | "en"
  var T = TXT[pageLang];

  // ---------- penyimpanan (aman bila diblokir) ----------
  function sget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function sdel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  var memSid = null;
  function newSid() {
    var a = new Uint8Array(18), s = "";
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function getSid() {
    var s = sget(KEY_SID) || memSid;
    if (!s || !/^[A-Za-z0-9_-]{16,64}$/.test(s)) { s = newSid(); sset(KEY_SID, s); memSid = s; }
    return s;
  }
  function loadState() {
    try {
      var o = JSON.parse(sget(KEY_MSG) || "null");
      if (o && Date.now() - o.ts < TTL && Array.isArray(o.m)) return { m: o.m, l: (o.l === "id" || o.l === "en" || o.l === "ms") ? o.l : null };
    } catch (e) {}
    return { m: [], l: null };
  }
  var st0 = loadState();
  var msgs = st0.m;
  if (st0.l) { lang = st0.l; T = TXT[lang]; }
  function saveMsgs() { sset(KEY_MSG, JSON.stringify({ ts: Date.now(), m: msgs.slice(-MAX_MSGS), l: lang })); }

  // ---------- gaya ----------
  var css =
    ".csw{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:40;display:inline-flex;align-items:center;gap:8px;cursor:pointer;" +
    "padding:12px 18px;border-radius:999px;background:#0B1B3A;color:#fff;border:2px solid #C9973A;" +
    "font:600 14px/1 'Plus Jakarta Sans',Inter,system-ui,sans-serif;box-shadow:0 6px 20px rgba(11,27,58,.28);transition:background-color .15s}" +
    ".csw:hover{background:#14305e}.csw:focus-visible,.csp button:focus-visible,.csp a:focus-visible,.csp textarea:focus-visible{outline:3px solid #E8B84B;outline-offset:2px}" +
    ".csw svg{width:20px;height:20px;fill:none;stroke:#E8B84B;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}" +
    ".csp,.csp *{box-sizing:border-box}" +
    ".csp{margin:0;padding:0;position:fixed;right:16px;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:41;width:370px;max-width:calc(100vw - 32px);" +
    "height:min(560px,calc(100vh - 110px));height:min(560px,calc(100dvh - 110px));display:none;flex-direction:column;background:#fff;color:#1b2430;" +
    "border:1px solid #d9dee5;border-radius:16px;box-shadow:0 12px 40px rgba(11,27,58,.28);overflow:hidden;font:400 14.5px/1.5 'Plus Jakarta Sans',Inter,system-ui,sans-serif}" +
    ".csp.csp-on{display:flex}" +
    ".csp-h{display:flex;align-items:center;gap:10px;padding:12px 12px 12px 14px;background:#0B1B3A;color:#fff;flex:none;padding-top:calc(12px + env(safe-area-inset-top,0px))}" +
    ".csp-a{width:36px;height:36px;border-radius:50%;background:#C9973A;color:#0B1B3A;font-weight:800;display:flex;align-items:center;justify-content:center;flex:none}" +
    ".csp-a img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}" +
    ".csp-t{flex:1;min-width:0}.csp-t b{display:block;font-size:15px}.csp-t span{display:block;font-size:12px;color:#c8d2e4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".csp-h button{background:transparent;border:0;color:#fff;width:36px;height:36px;border-radius:8px;cursor:pointer;font-size:20px;line-height:1;display:flex;align-items:center;justify-content:center}" +
    ".csp-h button:hover{background:rgba(255,255,255,.12)}" +
    ".csp-m{flex:1;overflow-y:auto;padding:14px;background:#f5f7fa;display:flex;flex-direction:column;gap:10px;-webkit-overflow-scrolling:touch}" +
    ".csp-b{max-width:86%;padding:9px 13px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word;overflow-wrap:anywhere}" +
    ".csp-b.csp-bot{align-self:flex-start;background:#fff;border:1px solid #e2e7ee;border-bottom-left-radius:4px}" +
    ".csp-b.csp-usr{align-self:flex-end;background:#0B1B3A;color:#fff;border-bottom-right-radius:4px}" +
    ".csp-b a{color:#8a6500;font-weight:600;text-decoration:underline}" +
    ".csp-d{display:inline-flex;gap:4px;align-items:center;height:20px}.csp-d i{width:7px;height:7px;border-radius:50%;background:#9aa6b5;animation:cspd 1.2s infinite}" +
    ".csp-d i:nth-child(2){animation-delay:.2s}.csp-d i:nth-child(3){animation-delay:.4s}" +
    "@keyframes cspd{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}" +
    ".csp-f{flex:none;border-top:1px solid #e2e7ee;background:#fff;padding:10px 12px calc(8px + env(safe-area-inset-bottom,0px))}" +
    ".csp-r{display:flex;gap:8px;align-items:flex-end}" +
    ".csp textarea{box-sizing:border-box;flex:1;resize:none;border:1px solid #cfd6df;border-radius:12px;padding:9px 12px;font:inherit;font-size:16px;line-height:1.4;max-height:110px;min-height:40px;color:#1b2430;background:#fff}" +
    ".csp-s{flex:none;height:40px;padding:0 16px;border:0;border-radius:12px;background:#C9973A;color:#0B1B3A;font:700 14px 'Plus Jakarta Sans',Inter,system-ui,sans-serif;cursor:pointer}" +
    ".csp-s:disabled{opacity:.5;cursor:default}" +
    ".csp textarea:disabled{background:#eef1f5;cursor:not-allowed}" +
    ".csp-lg{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}" +
    ".csp-lg button{flex:1;min-width:130px;appearance:none;-webkit-appearance:none;padding:10px 12px;border-radius:10px;border:2px solid #C9973A;background:#fff;color:#0B1B3A;font:700 14px 'Plus Jakarta Sans',Inter,system-ui,sans-serif;cursor:pointer}" +
    ".csp-lg button:hover{background:#fff6e0}" +
    ".csp-n{margin:6px 2px 0;font-size:11.5px;color:#5b6675;line-height:1.4}.csp-n a{color:#5b6675;text-decoration:underline}" +
    "@media(max-width:520px){.csp{inset:0;width:auto;max-width:none;height:100vh;height:100dvh;border-radius:0;border:0;bottom:0;right:0}.csw.csw-hide{display:none}}" +
    "@media(max-width:360px){.csw span{display:none}.csw{padding:12px}}" +
    "@media(prefers-reduced-motion:reduce){.csp-d i{animation:none;opacity:.6}}" +
    "@media print{.csw,.csp{display:none}}";
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  // ---------- DOM ----------
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  var btn = el("button", "csw");
  btn.type = "button";
  btn.setAttribute("aria-label", TXT[pageLang].title);
  btn.setAttribute("aria-expanded", "false");
  btn.title = TXT[pageLang].title;
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/></svg><span></span>';
  btn.querySelector("span").textContent = TXT[pageLang].label;

  var panel = el("div", "csp");
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", TXT[pageLang].title);

  var head = el("div", "csp-h");
  var av = el("div", "csp-a", "P");
  var avImg = document.createElement("img");
  avImg.alt = "Putri"; avImg.width = 36; avImg.height = 36; avImg.decoding = "async";
  avImg.onload = function () { av.textContent = ""; av.appendChild(avImg); };
  avImg.src = AVATAR; // jika gagal dimuat, huruf "P" tetap tampil
  head.appendChild(av);
  var ht = el("div", "csp-t"), htName = el("b", "", T.name), htSub = el("span", "", T.sub); ht.appendChild(htName); ht.appendChild(htSub); head.appendChild(ht);
  var bReset = el("button", "", "↺"); bReset.type = "button";
  var bClose = el("button", "", "×"); bClose.type = "button";
  head.appendChild(bReset); head.appendChild(bClose);

  var list = el("div", "csp-m");
  list.setAttribute("role", "log"); list.setAttribute("aria-live", "polite");

  var foot = el("div", "csp-f");
  var row = el("div", "csp-r");
  var ta = el("textarea"); ta.rows = 1; ta.maxLength = MAX_CHARS;
  var bSend = el("button", "csp-s", T.send); bSend.type = "button";
  row.appendChild(ta); row.appendChild(bSend);
  var note = el("div", "csp-n");
  var noteTxt = document.createTextNode(""), tgTxt = document.createTextNode("");
  var tgA = el("a", ""); tgA.target = "_blank"; tgA.rel = "noopener";
  note.appendChild(noteTxt); note.appendChild(tgTxt); note.appendChild(tgA);
  foot.appendChild(row); foot.appendChild(note);

  panel.appendChild(head); panel.appendChild(list); panel.appendChild(foot);
  document.body.appendChild(btn);
  document.body.appendChild(panel);

  // ---------- render pesan (teks aman; hanya tautan indorebate.com & email dukungan yang diklik) ----------
  var LINK = /(https:\/\/(?:www\.)?indorebate\.com[^\s<>"']*|support@indorebate\.com)/g;
  function fill(node, text) {
    var last = 0, m;
    LINK.lastIndex = 0;
    while ((m = LINK.exec(text))) {
      var u = m[0], trail = (u.match(/[.,;:!?)\]]+$/) || [""])[0];
      if (trail) u = u.slice(0, -trail.length);
      if (m.index > last) node.appendChild(document.createTextNode(text.slice(last, m.index)));
      var a = document.createElement("a");
      a.textContent = u;
      a.href = u.indexOf("@") > 0 ? "mailto:" + u : u;
      if (u.indexOf("@") < 0) { a.target = "_blank"; a.rel = "noopener"; }
      node.appendChild(a);
      last = m.index + u.length;
      LINK.lastIndex = last;
    }
    if (last < text.length) node.appendChild(document.createTextNode(text.slice(last)));
  }
  function bubble(role, text) {
    var b = el("div", "csp-b " + (role === "u" ? "csp-usr" : "csp-bot"));
    fill(b, text);
    list.appendChild(b);
    scrollDown();
    return b;
  }
  function scrollDown() { list.scrollTop = list.scrollHeight; }
  var busy = false;
  function setBusy(v) { busy = v; bSend.disabled = v || !lang; }
  function applyTexts() {
    var asked = !!lang;
    var L = TXT[lang || pageLang];
    T = L;
    htName.textContent = L.name; htSub.textContent = L.sub;
    bReset.title = L.reset; bReset.setAttribute("aria-label", L.reset);
    bClose.title = L.close; bClose.setAttribute("aria-label", L.close);
    panel.setAttribute("aria-label", L.title);
    var ph = asked ? L.ph : PICK.ph;
    ta.placeholder = ph; ta.setAttribute("aria-label", ph);
    ta.disabled = !asked; bSend.disabled = !asked || busy;
    bSend.textContent = L.send;
    noteTxt.nodeValue = L.note + " "; tgTxt.nodeValue = L.tg + " ";
    tgA.textContent = L.tgGo; tgA.href = TG + L.tgStart;
  }
  function chooseLang(l) {
    lang = l; saveMsgs();
    applyTexts(); renderAll();
    ta.focus();
  }
  function renderAll() {
    list.textContent = "";
    if (!lang) {
      var b0 = bubble("b", PICK.t);
      var row0 = el("div", "csp-lg");
      [["id", "Bahasa Indonesia"], ["ms", "Bahasa Melayu"], ["en", "English"]].forEach(function (x) {
        var bt = el("button", "", x[1]); bt.type = "button";
        bt.addEventListener("click", function () { chooseLang(x[0]); });
        row0.appendChild(bt);
      });
      b0.appendChild(row0);
      return;
    }
    bubble("b", T.hi);
    for (var i = 0; i < msgs.length; i++) bubble(msgs[i].r, msgs[i].t);
  }
  var typingEl = null;
  function showTyping() {
    typingEl = el("div", "csp-b csp-bot");
    typingEl.setAttribute("role", "status");
    typingEl.setAttribute("aria-label", T.typing);
    typingEl.innerHTML = '<span class="csp-d"><i></i><i></i><i></i></span>';
    list.appendChild(typingEl); scrollDown();
  }
  function hideTyping() { if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl); typingEl = null; }

  // ---------- kirim ----------
  
  function autoGrow() { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 110) + "px"; }
  function send() {
    var text = ta.value.trim();
    if (!text || busy || !lang) return;
    setBusy(true);
    ta.value = ""; autoGrow();
    msgs.push({ r: "u", t: text }); saveMsgs();
    bubble("u", text);
    showTyping();

    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 28000);
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sid: getSid(), message: text, lang: lang, page: location.pathname }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok || !d.reply) throw new Error("bad");
      hideTyping();
      msgs.push({ r: "b", t: d.reply }); saveMsgs();
      bubble("b", d.reply);
    }).catch(function () {
      hideTyping();
      bubble("b", T.err);
    }).then(function () {
      clearTimeout(timer);
      setBusy(false);
      if (panel.classList.contains("csp-on") && lang) ta.focus();
    });
  }

  // ---------- buka / tutup ----------
  var isMobile = function () { return window.matchMedia && window.matchMedia("(max-width:520px)").matches; };
  function open() {
    panel.classList.add("csp-on");
    btn.setAttribute("aria-expanded", "true");
    if (isMobile()) { btn.classList.add("csw-hide"); document.documentElement.style.overflow = "hidden"; }
    scrollDown();
    setTimeout(function () { if (lang) ta.focus(); }, 50);
  }
  function close() {
    panel.classList.remove("csp-on");
    btn.classList.remove("csw-hide");
    btn.setAttribute("aria-expanded", "false");
    document.documentElement.style.overflow = "";
    btn.focus();
  }
  function reset() {
    msgs = []; lang = null; sdel(KEY_MSG);
    applyTexts(); renderAll();
    try {
      fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sid: getSid(), action: "reset" }) }).catch(function () {});
    } catch (e) {}
    if (lang) ta.focus();
  }

  btn.addEventListener("click", function () { panel.classList.contains("csp-on") ? close() : open(); });
  bClose.addEventListener("click", close);
  bReset.addEventListener("click", reset);
  bSend.addEventListener("click", send);
  ta.addEventListener("input", autoGrow);
  ta.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel.classList.contains("csp-on")) close(); });

  // Semua tautan lama ke bot Telegram di halaman membuka chat web (tautan tetap jadi cadangan bila JS gagal).
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href*="cs_indorebate_bot"]') : null;
    if (a && !panel.contains(a)) { e.preventDefault(); open(); }
  });

  window.openCsChat = open;
  applyTexts();
  renderAll();
})();
