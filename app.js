/* =========================================================
   app.js — منطق المنصة. ما تحتاج تعدّل فيه.
   كل شيء يشتغل في المتصفح، بدون أي اتصال بخادم.
   ========================================================= */

/* ---------- أدوات عامة ---------- */
const $ = id => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let lang = store.get("dir3-lang") === "en" ? "en" : "ar";
const T = (key, ...args) => {
  const v = I18N[lang][key];
  return typeof v === "function" ? v(...args) : (v ?? key);
};
const L = v => (v && typeof v === "object" && "ar" in v) ? v[lang] : v;

/* =========================================================
   النقاط والشارات والمستويات
   ========================================================= */
const PROGRESS_KEY = "dir3-progress";
let progress = loadProgress();

function loadProgress() {
  try {
    const p = JSON.parse(store.get(PROGRESS_KEY));
    if (p && p.pts) return { pts: p.pts, badges: p.badges || {}, links: p.links || [] };
  } catch (e) {}
  return { pts: {}, badges: {}, links: [] };
}
function saveProgress() {
  store.set(PROGRESS_KEY, JSON.stringify(progress));
  if (window.cloudSaveProgress) window.cloudSaveProgress(progress);
}

/* تسجيل النشاط (يشتغل لما يكون المستخدم مسجّل دخول) */
const track = (type, data) => { if (window.logEvent) window.logEvent(type, data); };

/* يستبدل التقدّم المحلي بتقدّم الحساب (يُستدعى من auth.js بعد الدخول) */
function replaceProgress(p) {
  progress = { pts: (p && p.pts) || {}, badges: (p && p.badges) || {}, links: (p && p.links) || [] };
  store.set(PROGRESS_KEY, JSON.stringify(progress));
  renderAll();
}

const flagCount = m => m.parts.filter(p => p.why).length + (m.fromWhy ? 1 : 0);
const MAX = {
  detector: MESSAGES.reduce((s, m) => s + 10 + flagCount(m) * 5, 0),
  links: 50,
  password: 15,
  scenarios: SCENARIOS.length * 30,
  quiz: QUESTIONS.length * 10
};
const MAX_TOTAL = Object.values(MAX).reduce((a, b) => a + b, 0);
const LEVEL_STEPS = [0, 0.15, 0.4, 0.65, 0.9];        // نسبة النقاط لكل مستوى
const LEVEL_ICONS = ["🌱", "🥉", "🥈", "🥇", "🛡️"];
const LEVEL_COLORS = ["var(--muted)", "#b06d36", "#8a9aa6", "var(--gold)", "var(--accent)"];
const BADGE_ICONS = { first: "👣", hawk: "🦅", links: "🔍", pw: "🔐", survivor: "🧭", quiz: "🎓" };

function sectionPoints(prefix) {
  return Object.entries(progress.pts).filter(([k]) => k.startsWith(prefix)).reduce((s, [, v]) => s + v, 0);
}
function pointsBySection() {
  return {
    detector: sectionPoints("m:"),
    links: Math.min(progress.links.length, 10) * 5,
    password: sectionPoints("pw"),
    scenarios: sectionPoints("s:"),
    quiz: sectionPoints("q:")
  };
}
function totalPoints() { return Object.values(pointsBySection()).reduce((a, b) => a + b, 0); }
function levelOf(pts) {
  let lvl = 0;
  LEVEL_STEPS.forEach((step, i) => { if (pts >= Math.round(step * MAX_TOTAL)) lvl = i; });
  return lvl;
}

function toast(text) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = text;
  const box = $("toasts");
  box.appendChild(el);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => el.remove(), 3000);
}

function afterGain(before, gained) {
  if (gained > 0) toast(T("toast_pts", gained));
  const lvBefore = levelOf(before), lvAfter = levelOf(totalPoints());
  if (lvAfter > lvBefore) {
    setTimeout(() => toast(T("toast_level", I18N[lang].levels[lvAfter])), 400);
    track("level", { level: lvAfter });
  }
  if (totalPoints() > 0) earnBadge("first");
  renderScoreChip(true);
  if (!$("progress").hidden) renderProgress();
}

/* يعطي نقاط لعنصر معيّن، ويحتفظ بأعلى نتيجة فقط (ما ينفع التكرار) */
function award(key, value) {
  const prev = progress.pts[key] || 0;
  if (value <= prev) return;
  const before = totalPoints();
  progress.pts[key] = value;
  saveProgress();
  afterGain(before, value - prev);
}

function earnBadge(id) {
  if (progress.badges[id]) return;
  progress.badges[id] = true;
  saveProgress();
  track("badge", { id });
  setTimeout(() => toast(T("toast_badge", I18N[lang].badges[id][0])), 700);
  if (!$("progress").hidden) renderProgress();
}

function renderScoreChip(bump) {
  const pts = totalPoints();
  const lvl = levelOf(pts);
  const chip = $("score-chip");
  chip.innerHTML = `<span>${LEVEL_ICONS[lvl]}</span><span>${pts}</span><span class="lvl">${I18N[lang].levels[lvl]}</span>`;
  if (bump) { chip.classList.remove("bump"); void chip.offsetWidth; chip.classList.add("bump"); }
}

/* =========================================================
   اللغة والوضع الليلي والتنقل
   ========================================================= */
function applyLanguage() {
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = T("brand");
  document.querySelectorAll("[data-i18n]").forEach(el => { el.innerHTML = T(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = T(el.dataset.i18nPh); });
  $("theme-btn").setAttribute("aria-label", T("theme_btn"));
  $("pw-toggle").textContent = $("pw").type === "password" ? T("pw_show") : T("pw_hide");
  renderAll();
}

$("lang-btn").onclick = () => {
  lang = lang === "ar" ? "en" : "ar";
  store.set("dir3-lang", lang);
  applyLanguage();
};

function isDark() {
  const t = document.documentElement.getAttribute("data-theme");
  if (t) return t === "dark";
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
}
function updateThemeIcon() { $("theme-btn").textContent = isDark() ? "☀️" : "🌙"; }
$("theme-btn").onclick = () => {
  const next = isDark() ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  store.set("dir3-theme", next);
  updateThemeIcon();
};

const TAB_IDS = ["detector", "links", "password", "scenarios", "quiz", "tips", "progress"];
function showTab() {
  const h = location.hash.slice(1);
  const id = TAB_IDS.includes(h) ? h : "detector";
  TAB_IDS.forEach(t => { $(t).hidden = t !== id; });
  document.querySelectorAll(".tabs a").forEach(a => {
    const on = a.dataset.tab === id;
    a.classList.toggle("active", on);
    if (on) { a.setAttribute("aria-current", "page"); a.scrollIntoView({ block: "nearest", inline: "nearest" }); }
    else a.removeAttribute("aria-current");
  });
  if (id === "progress") renderProgress();
}
window.addEventListener("hashchange", () => { showTab(); window.scrollTo(0, 0); });

/* =========================================================
   1) كاشف الرسائل: اضغط على العلامة المريبة
   ========================================================= */
const det = { index: 0, selected: new Set(), revealed: false, correct: 0 };

function renderDetector() {
  const box = $("detector-body");

  if (det.index >= MESSAGES.length) {
    box.innerHTML = `
      <div class="card">
        <h3>${T("det_done")}</h3>
        <p class="result-score">${det.correct} / ${MESSAGES.length}</p>
        <p>${T("det_done_score", det.correct, MESSAGES.length)}</p>
        <div class="row">
          <button class="btn" id="det-restart">${T("det_restart")}</button>
          <a class="ghost" href="#progress">${T("nav_progress")}</a>
        </div>
      </div>`;
    $("det-restart").onclick = () => { Object.assign(det, { index: 0, selected: new Set(), revealed: false, correct: 0 }); renderDetector(); };
    return;
  }

  const m = MESSAGES[det.index];
  const isScam = flagCount(m) > 0;

  // ترقيم العلامات المريبة بالترتيب
  let n = 0;
  const flagNo = {};
  if (m.fromWhy) flagNo.f = ++n;
  m.parts.forEach((p, i) => { if (p.why) flagNo[i] = ++n; });

  const seg = (key, text, isFlag, isLink) => {
    if (!isFlag && !String(text).trim()) return esc(text); // المسافات ما تنضغط
    const sel = det.selected.has(String(key));
    let cls = "seg" + (isLink ? " link" : "");
    let badge = "";
    if (det.revealed) {
      cls += " revealed";
      if (isFlag) { cls += sel ? " hit" : " miss"; badge = `<span class="flag-no ${sel ? "hit" : "miss"}">${flagNo[key]}</span>`; }
      else if (sel) cls += " false";
    } else if (sel) cls += " sel";
    const attrs = det.revealed ? "" : ` role="button" tabindex="0" aria-pressed="${sel}" data-k="${key}"`;
    const dir = isLink ? ' dir="ltr"' : "";
    return `<span class="${cls}"${attrs}${dir}>${esc(text)}</span>${badge}`;
  };

  const fromHtml = seg("f", L(m.from), !!m.fromWhy, false);
  const bodyHtml = m.parts.map((p, i) => p.t ? seg(i, L(p.t), true, !!p.link) : seg(i, L(p), false, false)).join("");

  let resultHtml = "";
  if (det.revealed) {
    const claimScam = det.selected.size > 0;
    const right = claimScam === isScam;
    const total = flagCount(m);
    const hits = Object.keys(flagNo).filter(k => det.selected.has(k)).length;
    const falseSel = [...det.selected].filter(k => !(k in flagNo)).length;
    const items = [];
    if (m.fromWhy) items.push(["f", L(m.fromWhy)]);
    m.parts.forEach((p, i) => { if (p.why) items.push([String(i), L(p.why)]); });

    resultHtml = `
      <div class="verdict ${right ? (isScam && hits < total ? "mid" : "good") : "bad"}">
        <h3>${right ? "✔️ " + T("det_correct") : "✖️ " + T("det_wrong")} · ${isScam ? T("det_is_scam") : T("det_is_safe")}</h3>
        ${isScam ? `
          <p><strong>${T("det_found", hits, total)}</strong></p>
          <p>${T("det_flags_title")}</p>
          <ul class="flag-list">
            ${items.map(([k, why]) => {
              const hit = det.selected.has(k);
              return `<li><span class="flag-no ${hit ? "hit" : "miss"}">${flagNo[k]}</span><span>${esc(why)}<span class="tag ${hit ? "hit" : "miss"}">${hit ? "✓ " + T("det_hit") : "✗ " + T("det_miss")}</span></span></li>`;
            }).join("")}
          </ul>` : `
          <p><strong>${T("det_safe_title")}</strong></p>
          <p>${esc(L(m.safeNote))}</p>`}
        ${falseSel ? `<p class="muted">${T("det_false")}</p>` : ""}
      </div>
      <div><button class="btn" id="det-next">${det.index + 1 < MESSAGES.length ? T("det_next") : T("det_see_result")}</button></div>`;
  }

  box.innerHTML = `
    <div class="card">
      <div class="progress-line">
        <span>${T("det_counter", det.index + 1, MESSAGES.length)}</span>
        <span>${det.correct} ✓</span>
      </div>
      <div class="phone">
        <div class="phone-top">
          <div class="avatar">${esc(L(m.from).trim().charAt(0))}</div>
          <div>
            <div class="sender">${fromHtml}</div>
            <div class="channel">${esc(L(m.channel))}</div>
          </div>
        </div>
        <div class="bubble">${bodyHtml}</div>
      </div>
      ${det.revealed ? resultHtml : `
        <p class="sel-hint" id="sel-hint">${T("det_selected", det.selected.size)}</p>
        <div class="row">
          <button class="btn" id="det-check">${T("det_check")}</button>
          <button class="ghost" id="det-clear"${det.selected.size ? "" : " hidden"}>${T("det_clear")}</button>
        </div>`}
    </div>`;

  if (det.revealed) {
    $("det-next").onclick = () => { det.index++; det.selected = new Set(); det.revealed = false; renderDetector(); };
    return;
  }

  box.querySelectorAll(".seg[data-k]").forEach(el => {
    const toggle = () => {
      const k = el.dataset.k;
      det.selected.has(k) ? det.selected.delete(k) : det.selected.add(k);
      el.classList.toggle("sel", det.selected.has(k));
      el.setAttribute("aria-pressed", det.selected.has(k));
      $("sel-hint").textContent = T("det_selected", det.selected.size);
      $("det-clear").hidden = det.selected.size === 0;
    };
    el.onclick = toggle;
    el.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } };
  });
  $("det-clear").onclick = () => { det.selected = new Set(); renderDetector(); };
  $("det-check").onclick = checkMessage;
}

function checkMessage() {
  const m = MESSAGES[det.index];
  const isScam = flagCount(m) > 0;
  const right = (det.selected.size > 0) === isScam;
  let hits = 0;
  if (isScam) {
    if (m.fromWhy && det.selected.has("f")) hits++;
    m.parts.forEach((p, i) => { if (p.why && det.selected.has(String(i))) hits++; });
  }
  if (right) det.correct++;
  det.revealed = true;
  track("detector", { msg: det.index + 1, correct: right, hits, total: flagCount(m) });
  renderDetector();
  award("m:" + det.index, (right ? 10 : 0) + hits * 5);
  if (det.index === MESSAGES.length - 1 && det.correct / MESSAGES.length >= 0.8) earnBadge("hawk");
}

/* =========================================================
   2) فاحص الروابط (تحليل محلي فقط، ما يفتح الرابط)
   ========================================================= */
const SECOND_LEVEL = ["com", "net", "org", "gov", "edu", "co", "ac", "sch", "med", "ltd", "plc"];
const SUS_TLDS = ["xyz", "top", "online", "site", "click", "buzz", "tk", "ml", "ga", "cf", "gq", "icu", "rest", "cam", "monster", "support", "live", "win", "loan", "work", "zip", "mov", "quest", "cfd", "sbs"];
const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "cutt.ly", "is.gd", "rebrand.ly", "shorturl.at", "ow.ly", "t.ly", "s.id", "rb.gy", "tiny.cc", "v.gd"];
const BRANDS = ["paypal", "google", "apple", "microsoft", "amazon", "netflix", "facebook", "instagram", "whatsapp", "snapchat", "tiktok", "outlook", "icloud", "linkedin", "twitter"];
const LURE_WORDS = ["login", "signin", "verify", "secure", "update", "account", "wallet", "confirm", "unlock", "suspend", "reward", "prize", "gift", "free", "bonus"];

function deleet(s) {
  return s.replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/7/g, "t").replace(/rn/g, "m").replace(/vv/g, "w");
}

function analyzeURL(raw) {
  const input = raw.trim();
  if (!input) return null;
  const hadScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(input);
  let u;
  try { u = new URL(hadScheme ? input : "http://" + input); } catch (e) { return { error: true }; }
  const host = u.hostname.toLowerCase().replace(/\.$/, "");
  if (!host || (!host.includes(".") && !host.startsWith("["))) return { error: true };

  // المضيف كما كتبه المستخدم (قبل التحويل لـ punycode)
  const rawHost = input.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "").split(/[\/?#]/)[0].split("@").pop().split(":")[0];

  const isIP = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith("[");
  const labels = host.split(".");
  let regLen = 2;
  if (!isIP && labels.length >= 3 && SECOND_LEVEL.includes(labels[labels.length - 2]) && labels[labels.length - 1].length === 2) regLen = 3;
  const registrable = isIP ? host : labels.slice(-regLen).join(".");
  const subLabels = isIP ? [] : labels.slice(0, -regLen);
  const sub = subLabels.join(".");
  const tld = labels[labels.length - 1];
  const regName = isIP ? "" : labels[labels.length - regLen];

  const F = []; // [level, text]
  const userinfo = u.username || u.password || /^[^\/?#]*@/.test(input.replace(/^[a-z][a-z0-9+.-]*:\/\//i, ""));
  if (userinfo) F.push(["danger", T("f_at")]);
  if (isIP) F.push(["danger", T("f_ip")]);
  if (host.includes("xn--") || /[^\x00-\x7F]/.test(rawHost)) F.push(["danger", T("f_puny")]);
  if (SHORTENERS.includes(registrable) || SHORTENERS.includes(host)) F.push(["warn", T("f_short")]);
  if (!isIP && SUS_TLDS.includes(tld)) F.push(["warn", T("f_tld", tld)]);

  if (!isIP) {
    const brandInSub = BRANDS.find(b => sub.includes(b) && !regName.includes(b));
    if (brandInSub) F.push(["danger", T("f_brandSub", brandInSub, registrable)]);
    const plain = regName.replace(/-/g, "");
    const look = BRANDS.find(b => !plain.includes(b) && deleet(plain).includes(b));
    if (look) F.push(["danger", T("f_lookalike", look)]);
    const extra = BRANDS.find(b => regName.includes(b) && regName !== b);
    if (extra && !look) F.push(["warn", T("f_brandExtra", extra, registrable)]);
    const lures = LURE_WORDS.filter(w => host.includes(w));
    if (lures.length) F.push(["warn", T("f_lure", lures.join(lang === "ar" ? "، " : ", "))]);
    if ((regName.match(/-/g) || []).length >= 2) F.push(["warn", T("f_hyphen")]);
    if (subLabels.filter(s => s !== "www").length >= 3) F.push(["warn", T("f_deep")]);
  }
  if (hadScheme && u.protocol === "http:") F.push(["warn", T("f_http")]);
  if (u.port) F.push(["warn", T("f_port")]);
  if (input.length > 90) F.push(["warn", T("f_long")]);

  const dangers = F.filter(f => f[0] === "danger").length;
  const warns = F.filter(f => f[0] === "warn").length;
  if (hadScheme && u.protocol === "https:") F.push(["info", T("f_https")]);
  if (!dangers && !warns) F.unshift(["good", T("f_clean")]);
  const verdict = dangers || warns >= 3 ? "danger" : warns ? "caution" : "ok";

  // تشريح الرابط للعرض
  const schemePart = hadScheme ? u.protocol + "//" : "";
  const userPart = userinfo ? input.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "").split("@")[0] + "@" : "";
  const shownHost = rawHost.toLowerCase();
  const shownLabels = shownHost.split(".");
  const shownReg = isIP ? shownHost : shownLabels.slice(-regLen).join(".");
  const shownSub = isIP ? "" : shownLabels.slice(0, -regLen).join(".");
  const restIdx = input.indexOf(rawHost) + rawHost.length;
  const rest = restIdx > 0 ? input.slice(restIdx) : "";

  return { verdict, findings: F, registrable, anatomy: { schemePart, userPart, sub: shownSub, reg: shownReg, rest } };
}

let lastLink = "";
function renderLinkResult() {
  const box = $("link-result");
  if (!lastLink) { box.innerHTML = ""; return; }
  const r = analyzeURL(lastLink);
  if (!r) { box.innerHTML = ""; return; }
  if (r.error) { box.innerHTML = `<div class="verdict mid"><p>${T("links_invalid")}</p></div>`; return; }

  const v = { ok: ["good", "✅", T("links_ok")], caution: ["mid", "⚠️", T("links_caution")], danger: ["bad", "⛔", T("links_danger")] }[r.verdict];
  const icons = { danger: "⛔", warn: "⚠️", good: "✅", info: "ℹ️" };
  const a = r.anatomy;
  box.innerHTML = `
    <div class="link-result">
      <div class="verdict ${v[0]}"><h3>${v[1]} ${v[2]}</h3></div>
      <div class="anatomy-wrap">
        <span class="label">${T("links_anatomy")}</span>
        <div class="anatomy"><span class="a-scheme">${esc(a.schemePart)}</span><span class="a-user">${esc(a.userPart)}</span><span class="a-sub">${esc(a.sub)}${a.sub ? "." : ""}</span><span class="a-domain">${esc(a.reg)}</span><span class="a-rest">${esc(a.rest)}</span></div>
        <p class="real-domain">${T("links_real")}: <b>${esc(r.registrable)}</b></p>
      </div>
      <ul class="findings">${r.findings.map(([lv, t]) => `<li class="${lv}"><span class="ic">${icons[lv]}</span><span>${esc(t)}</span></li>`).join("")}</ul>
      <p class="privacy-note">${T("links_note")}</p>
    </div>`;
}

function checkLink(value) {
  lastLink = value;
  renderLinkResult();
  const r = analyzeURL(value);
  if (r && !r.error) {
    track("link", { domain: r.registrable, verdict: r.verdict });
    const key = value.trim().toLowerCase();
    if (!progress.links.includes(key) && progress.links.length < 50) {
      const before = totalPoints();
      progress.links.push(key);
      saveProgress();
      afterGain(before, progress.links.length <= 10 ? 5 : 0);
    }
    if (progress.links.length >= 5) earnBadge("links");
  }
}

$("link-form").onsubmit = e => { e.preventDefault(); checkLink($("link-input").value); };
$("link-examples").innerHTML = LINK_EXAMPLES.map(x => `<button type="button" class="chip">${esc(x)}</button>`).join("");
$("link-examples").querySelectorAll(".chip").forEach(c => {
  c.onclick = () => { $("link-input").value = c.textContent; checkLink(c.textContent); };
});

/* =========================================================
   3) مقيّم قوة كلمة المرور (محلي بالكامل)
   ========================================================= */
const pwInput = $("pw");
$("pw-toggle").onclick = () => {
  const hidden = pwInput.type === "password";
  pwInput.type = hidden ? "text" : "password";
  $("pw-toggle").textContent = hidden ? T("pw_hide") : T("pw_show");
};

function hasSequence(p) {
  const s = p.toLowerCase();
  const seqs = ["0123456789", "abcdefghijklmnopqrstuvwxyz", "qwertyuiop", "asdfghjkl", "zxcvbnm"];
  for (const seq of seqs) {
    for (let i = 0; i <= seq.length - 4; i++) {
      const part = seq.slice(i, i + 4);
      if (s.includes(part) || s.includes([...part].reverse().join(""))) return true;
    }
  }
  return false;
}

function crackTimeText(seconds) {
  if (seconds < 1) return T("t_less");
  const divs = [60, 60, 24, 30, 12, 100];
  const units = I18N[lang].t_units;
  let v = seconds;
  for (let i = 0; i < divs.length; i++) {
    if (v < divs[i]) return T("t_about", Math.round(v), units[i]);
    v /= divs[i];
  }
  return T("t_more");
}

function evaluatePassword(p) {
  const checks = {
    length: p.length >= 12,
    lower: /[a-z]/.test(p),
    upper: /[A-Z]/.test(p),
    digit: /\d/.test(p),
    symbol: /[^A-Za-z0-9]/.test(p)
  };
  const isCommon = COMMON_PASSWORDS.includes(p.toLowerCase());
  const repeated = /(.)\1{2,}/.test(p);
  const sequence = hasSequence(p);
  const hasYear = /(19|20)\d{2}/.test(p);
  const normalized = p.toLowerCase().replace(/@/g, "a").replace(/0/g, "o").replace(/1/g, "i").replace(/\$/g, "s");
  const commonPart = !isCommon && ["password", "passwort", "qwerty", "admin", "welcome", "iloveyou", "letmein", "monkey", "dragon"]
    .some(w => normalized.includes(w) || p.toLowerCase().includes(w));

  let pool = 0;
  if (checks.lower) pool += 26;
  if (checks.upper) pool += 26;
  if (checks.digit) pool += 10;
  if (checks.symbol) pool += 33;
  let bits = p.length * Math.log2(Math.max(pool, 1));
  if (repeated) bits -= 10;
  if (sequence) bits -= 12;
  if (hasYear) bits -= 6;
  if (commonPart) bits = Math.min(bits - 30, 38);
  if (isCommon) bits = 0;
  bits = Math.max(bits, 0);

  // افتراض: مهاجم يجرب 10 مليار محاولة في الثانية
  const seconds = Math.pow(2, bits) / 2 / 1e10;
  let level;
  if (isCommon || bits < 28) level = 0;
  else if (bits < 40) level = 1;
  else if (bits < 55) level = 2;
  else if (bits < 70) level = 3;
  else level = 4;
  return { checks, isCommon, commonPart, repeated, sequence, hasYear, level, seconds };
}

const PW_STYLE = [
  ["var(--danger)", "12%"], ["var(--danger)", "32%"], ["var(--warn)", "55%"], ["var(--safe)", "80%"], ["var(--safe)", "100%"]
];

function renderPassword() {
  const p = pwInput.value;
  const bar = $("meter-bar"), levelEl = $("pw-level"), timeEl = $("pw-time"), list = $("pw-checks");
  if (!p) {
    bar.style.width = "0";
    levelEl.textContent = T("pw_start");
    levelEl.style.color = "";
    timeEl.textContent = "";
    list.innerHTML = "";
    return;
  }
  const r = evaluatePassword(p);
  const [color, width] = PW_STYLE[r.level];
  bar.style.width = width;
  bar.style.background = color;
  levelEl.textContent = I18N[lang].pw_levels[r.level];
  levelEl.style.color = color;
  timeEl.textContent = T("pw_time", crackTimeText(r.seconds));

  const items = [];
  if (r.isCommon) items.push(["alert", "⚠️ " + T("pw_common")]);
  if (r.commonPart) items.push(["alert", "⚠️ " + T("pw_commonPart")]);
  items.push([r.checks.length ? "ok" : "no", (r.checks.length ? "✓ " : "○ ") + T("pw_len", p.length)]);
  items.push([r.checks.lower ? "ok" : "no", (r.checks.lower ? "✓ " : "○ ") + T("pw_lower")]);
  items.push([r.checks.upper ? "ok" : "no", (r.checks.upper ? "✓ " : "○ ") + T("pw_upper")]);
  items.push([r.checks.digit ? "ok" : "no", (r.checks.digit ? "✓ " : "○ ") + T("pw_digit")]);
  items.push([r.checks.symbol ? "ok" : "no", (r.checks.symbol ? "✓ " : "○ ") + T("pw_symbol")]);
  if (r.repeated) items.push(["alert", "⚠️ " + T("pw_repeat")]);
  if (r.sequence) items.push(["alert", "⚠️ " + T("pw_seq")]);
  if (r.hasYear) items.push(["alert", "⚠️ " + T("pw_year")]);
  list.innerHTML = items.map(([c, t]) => `<li class="${c}">${esc(t)}</li>`).join("");

  if (r.level === 4) { award("pw", 15); earnBadge("pw"); }

  // نسجّل مستوى القوة فقط بعد ما يوقف الكتابة. كلمة المرور نفسها ما تُسجَّل أبداً
  clearTimeout(pwLogTimer);
  pwLogTimer = setTimeout(() => { if (pwInput.value) track("password", { level: r.level }); }, 2000);
}
let pwLogTimer = null;
pwInput.addEventListener("input", renderPassword);

/* =========================================================
   4) سيناريوهات «اختر مسارك»
   ========================================================= */
const sc = { id: null, node: null, path: [] };

function renderScenarios() {
  const box = $("scenarios-body");

  if (!sc.id) {
    box.innerHTML = `<div class="sc-grid">${SCENARIOS.map(s => {
      const best = progress.pts["s:" + s.id];
      const res = best === 30 ? "good" : best === 15 ? "ok" : best === 5 ? "bad" : null;
      return `
        <div class="card sc-card">
          <div class="sc-icon" aria-hidden="true">${s.icon}</div>
          <h3>${esc(L(s.title))}</h3>
          <p class="muted">${esc(L(s.intro))}</p>
          <p class="sc-status ${res || ""}">${res ? T("sc_best")[res] : T("sc_new")}</p>
          <div><button class="btn" data-sc="${s.id}">${res ? T("sc_replay") : T("sc_start")}</button></div>
        </div>`;
    }).join("")}</div>`;
    box.querySelectorAll("[data-sc]").forEach(b => {
      b.onclick = () => {
        const s = SCENARIOS.find(x => x.id === b.dataset.sc);
        Object.assign(sc, { id: s.id, node: s.start, path: [] });
        renderScenarios();
        box.scrollIntoView({ block: "start" });
      };
    });
    return;
  }

  const s = SCENARIOS.find(x => x.id === sc.id);
  const node = s.nodes[sc.node];
  const trail = sc.path.length
    ? `<div class="trail"><span>${T("sc_path")}</span>${sc.path.map(p => `<span>${esc(L(p))}</span>`).join("")}</div>` : "";

  if (node.end) {
    box.innerHTML = `
      <div class="card story">
        <div class="row"><span class="sc-icon" aria-hidden="true">${s.icon}</span><h3>${esc(L(s.title))}</h3></div>
        ${trail}
        <div class="ending ${node.end}">
          <h3>${node.end === "good" ? "✅" : node.end === "ok" ? "⚠️" : "❌"} ${T("sc_end")[node.end]}</h3>
          <p>${esc(L(node.text))}</p>
          <div class="lesson"><strong>${T("sc_lesson")}:</strong> ${esc(L(node.lesson))}</div>
        </div>
        <div class="row">
          <button class="btn" id="sc-replay">${T("sc_replay")}</button>
          <button class="ghost" id="sc-back">${T("sc_back")}</button>
        </div>
      </div>`;
    $("sc-replay").onclick = () => { Object.assign(sc, { node: s.start, path: [] }); renderScenarios(); };
    $("sc-back").onclick = () => { sc.id = null; renderScenarios(); };
    return;
  }

  box.innerHTML = `
    <div class="card story">
      <div class="row"><span class="sc-icon" aria-hidden="true">${s.icon}</span><h3>${esc(L(s.title))}</h3><span class="spacer"></span><button class="ghost" id="sc-back">${T("sc_back")}</button></div>
      ${trail}
      <span class="story-step">${T("sc_step", sc.path.length + 1)}</span>
      <p class="story-text">${esc(L(node.text))}</p>
      <div class="options">
        ${node.choices.map((c, i) => `<button class="option" data-c="${i}">${esc(L(c.label))}</button>`).join("")}
      </div>
    </div>`;
  $("sc-back").onclick = () => { sc.id = null; renderScenarios(); };
  box.querySelectorAll("[data-c]").forEach(b => {
    b.onclick = () => {
      const c = node.choices[Number(b.dataset.c)];
      sc.path.push(c.label);
      sc.node = c.next;
      renderScenarios();
      const end = s.nodes[sc.node].end;
      if (end) {
        track("scenario", { id: s.id, end, steps: sc.path.length });
        award("s:" + s.id, { good: 30, ok: 15, bad: 5 }[end]);
        if (SCENARIOS.every(x => progress.pts["s:" + x.id] === 30)) earnBadge("survivor");
      }
    };
  });
}

/* =========================================================
   5) اختبار الوعي
   ========================================================= */
const qz = { index: 0, picked: null, score: 0, byCat: {} };

function renderQuiz() {
  const box = $("quiz-body");

  if (qz.index >= QUESTIONS.length) {
    const pct = Math.round((qz.score / QUESTIONS.length) * 100);
    box.innerHTML = `
      <div class="card">
        <h3>${T("quiz_final")}</h3>
        <p class="result-score">${pct}%</p>
        <p>${pct >= 85 ? T("quiz_hi") : pct >= 60 ? T("quiz_mid") : T("quiz_lo")}</p>
        <div class="breakdown">
          ${Object.entries(qz.byCat).map(([cat, v]) => `<div><span class="muted">${T("cat_" + cat)}</span><strong>${v.right} / ${v.total}</strong></div>`).join("")}
        </div>
        <div class="row">
          <button class="btn" id="quiz-restart">${T("quiz_retry")}</button>
          <a class="ghost" href="#tips">${T("nav_tips")}</a>
        </div>
      </div>`;
    $("quiz-restart").onclick = () => { Object.assign(qz, { index: 0, picked: null, score: 0, byCat: {} }); renderQuiz(); };
    return;
  }

  const item = QUESTIONS[qz.index];
  const answered = qz.picked !== null;
  const right = qz.picked === item.correct;
  box.innerHTML = `
    <div class="card">
      <div class="q-meta">
        <span class="q-cat">${T("cat_" + item.cat)}</span>
        <span>${T("quiz_counter", qz.index + 1, QUESTIONS.length)}</span>
      </div>
      <div class="q-bar"><div style="width:${((qz.index + (answered ? 1 : 0)) / QUESTIONS.length) * 100}%"></div></div>
      <p class="q-text">${esc(L(item.q))}</p>
      <div class="options">
        ${item.options.map((o, i) => {
          let cls = "option";
          if (answered && i === item.correct) cls += " correct";
          else if (answered && i === qz.picked) cls += " wrong";
          const d = /^[\x00-\x7F]+$/.test(L(o)) ? ' dir="ltr"' : "";
          return `<button class="${cls}" data-i="${i}"${answered ? " disabled" : ""}><span${d}>${esc(L(o))}</span></button>`;
        }).join("")}
      </div>
      ${answered ? `
        <div class="verdict ${right ? "good" : "bad"}">
          <h3>${right ? "✔️ " + T("quiz_right") : "✖️ " + T("quiz_wrong")}</h3>
          <p>${esc(L(item.why))}</p>
        </div>
        <div><button class="btn" id="quiz-next">${qz.index + 1 < QUESTIONS.length ? T("quiz_next") : T("quiz_see")}</button></div>` : ""}
    </div>`;

  if (answered) {
    $("quiz-next").onclick = () => {
      qz.index++;
      qz.picked = null;
      renderQuiz();
      if (qz.index >= QUESTIONS.length) {
        const cats = {};
        Object.entries(qz.byCat).forEach(([c, v]) => { cats[c] = v.right + "/" + v.total; });
        track("quiz", { score: Math.round((qz.score / QUESTIONS.length) * 100), cats });
        if (qz.score / QUESTIONS.length >= 0.85) earnBadge("quiz");
      }
    };
    return;
  }
  box.querySelectorAll(".option").forEach(b => {
    b.onclick = () => {
      const i = Number(b.dataset.i);
      qz.picked = i;
      const ok = i === item.correct;
      if (ok) qz.score++;
      qz.byCat[item.cat] = qz.byCat[item.cat] || { right: 0, total: 0 };
      qz.byCat[item.cat].total++;
      if (ok) qz.byCat[item.cat].right++;
      renderQuiz();
      award("q:" + qz.index, ok ? 10 : 0);
    };
  });
}

/* =========================================================
   6) مركز الحماية
   ========================================================= */
function renderTips() {
  const openOnes = [...document.querySelectorAll("details.tip")].map(d => d.open);
  $("tips-body").innerHTML = TIPS.map((t, i) => `
    <details class="tip"${(openOnes.length ? openOnes[i] : i === 0) ? " open" : ""}>
      <summary><span class="tip-icon" aria-hidden="true">${t.icon}</span>${esc(L(t.title))}</summary>
      <ul class="tip-list">${t.items.map(x => `<li>${L(x)}</li>`).join("")}</ul>
    </details>`).join("");
}

/* =========================================================
   7) الإنجازات
   ========================================================= */
let confirmReset = false;
function renderProgress() {
  const pts = totalPoints();
  const lvl = levelOf(pts);
  const names = I18N[lang].levels;
  const nextAt = lvl < LEVEL_STEPS.length - 1 ? Math.round(LEVEL_STEPS[lvl + 1] * MAX_TOTAL) : null;
  const curAt = Math.round(LEVEL_STEPS[lvl] * MAX_TOTAL);
  const pct = nextAt ? Math.round(((pts - curAt) / (nextAt - curAt)) * 100) : 100;
  const secs = pointsBySection();
  const secNames = { detector: "nav_detector", links: "nav_links", password: "nav_password", scenarios: "nav_scenarios", quiz: "nav_quiz" };

  $("progress-body").innerHTML = `
    <div class="card level-card" style="--lvl:${LEVEL_COLORS[lvl]}">
      <div class="level-medal" aria-hidden="true">${LEVEL_ICONS[lvl]}</div>
      <div class="level-info">
        <span class="level-name">${names[lvl]}</span>
        <span>${T("pr_points", pts)} <span class="muted">/ ${MAX_TOTAL}</span></span>
        <div class="level-bar"><div style="width:${pct}%"></div></div>
        <span class="muted">${nextAt ? T("pr_next", nextAt - pts, names[lvl + 1]) : T("pr_max")}</span>
      </div>
    </div>

    <div class="card">
      <h3>${T("pr_badges")}</h3>
      <div class="badges-grid">
        ${Object.keys(BADGE_ICONS).map(id => {
          const on = !!progress.badges[id];
          const [name, desc] = I18N[lang].badges[id];
          return `<div class="badge ${on ? "on" : "locked"}"><span class="b-ic" aria-hidden="true">${BADGE_ICONS[id]}</span><span><strong>${name}</strong><small>${on ? desc : "🔒 " + T("pr_locked") + " · " + desc}</small></span></div>`;
        }).join("")}
      </div>
    </div>

    <div class="card">
      <h3>${T("pr_sections")}</h3>
      <div class="sec-bars">
        ${Object.keys(MAX).map(k => `
          <div class="sec-bar">
            <div class="row"><a href="#${k}">${T(secNames[k])}</a><span>${secs[k]} / ${MAX[k]}</span></div>
            <div class="level-bar"><div style="width:${Math.round((secs[k] / MAX[k]) * 100)}%"></div></div>
          </div>`).join("")}
      </div>
    </div>

    <div class="reset-box">
      ${confirmReset ? `
        <p>${T("pr_reset_q")}</p>
        <div class="row"><button class="danger-btn" id="reset-yes">${T("pr_yes")}</button><button class="ghost" id="reset-no">${T("pr_no")}</button></div>` : `
        <div><button class="ghost" id="reset-btn">${T("pr_reset")}</button></div>`}
    </div>`;

  if (confirmReset) {
    $("reset-yes").onclick = () => {
      progress = { pts: {}, badges: {}, links: [] };
      store.del(PROGRESS_KEY);
      if (window.cloudSaveProgress) window.cloudSaveProgress(progress);
      track("reset");
      confirmReset = false;
      renderScoreChip(false);
      renderProgress();
      renderScenarios();
    };
    $("reset-no").onclick = () => { confirmReset = false; renderProgress(); };
  } else {
    $("reset-btn").onclick = () => { confirmReset = true; renderProgress(); };
  }
}

/* ---------- تشغيل كل شيء ---------- */
function renderAll() {
  renderScoreChip(false);
  renderDetector();
  renderLinkResult();
  renderPassword();
  renderScenarios();
  renderQuiz();
  renderTips();
  if (!$("progress").hidden) renderProgress();
}

updateThemeIcon();
if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", updateThemeIcon);
showTab();
applyLanguage();
(function initBrowserAuth() {
    const USERS_KEY = "cyber_platform_users_v1";
    const SESSION_KEY = "cyber_platform_session_v1";

    const config = typeof DEFAULT_AUTH_CONFIG !== "undefined"
        ? DEFAULT_AUTH_CONFIG
        : {
            admin: { username: "admin", password: "123456", role: "admin", name: "الأدمن" },
            users: []
        };

    function getStoredUsers() {
        const saved = localStorage.getItem(USERS_KEY);
        if (saved) return JSON.parse(saved);
        localStorage.setItem(USERS_KEY, JSON.stringify(config.users));
        return [...config.users];
    }

    function saveStoredUsers(list) {
        localStorage.setItem(USERS_KEY, JSON.stringify(list));
    }

    const modal = document.getElementById("auth-modal");
    const openBtn = document.getElementById("auth-open-btn");
    const closeBtn = document.getElementById("auth-close-btn");
    const tabLogin = document.getElementById("switch-login");
    const tabSignup = document.getElementById("switch-signup");
    const loginForm = document.getElementById("login-form-box");
    const signupForm = document.getElementById("signup-form-box");
    const loginFeedback = document.getElementById("login-feedback");
    const signupFeedback = document.getElementById("signup-feedback");

    if (!modal || !openBtn) return;

    function updateHeaderSession() {
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw) {
            openBtn.textContent = "تسجيل دخول / حساب جديد";
            return;
        }
        const session = JSON.parse(raw);
        openBtn.textContent = session.name || "حسابي";
    }

    function setMode(mode) {
        const isLogin = mode === "login";
        tabLogin.classList.toggle("active", isLogin);
        tabSignup.classList.toggle("active", !isLogin);
        loginForm.style.display = isLogin ? "block" : "none";
        signupForm.style.display = isLogin ? "none" : "block";
        loginFeedback.textContent = "";
        loginFeedback.className = "auth-feedback";
        signupFeedback.textContent = "";
        signupFeedback.className = "auth-feedback";
    }

    function openModal(mode = "login") {
        setMode(mode);
        modal.classList.add("open");
        modal.setAttribute("aria-hidden", "false");
    }

    function closeModal() {
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
    }

    openBtn.addEventListener("click", () => openModal("login"));
    closeBtn.addEventListener("click", closeModal);
    tabLogin.addEventListener("click", () => setMode("login"));
    tabSignup.addEventListener("click", () => setMode("signup"));

    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });

    signupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("signup-name").value.trim();
        const email = document.getElementById("signup-email").value.trim().toLowerCase();
        const password = document.getElementById("signup-password").value;

        const users = getStoredUsers();
        if (users.some((u) => u.email === email)) {
            signupFeedback.textContent = "هذا البريد الإلكتروني مسجل مسبقاً.";
            signupFeedback.className = "auth-feedback error";
            return;
        }

        users.push({ name, email, password, role: "user" });
        saveStoredUsers(users);
        signupForm.reset();
        signupFeedback.textContent = "تم إنشاء الحساب بنجاح. يمكنك الآن تسجيل الدخول.";
        signupFeedback.className = "auth-feedback success";
    });

    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const identifier = document.getElementById("login-identifier").value.trim();
        const password = document.getElementById("login-password").value;

        if (identifier === config.admin.username && password === config.admin.password) {
            localStorage.setItem(SESSION_KEY, JSON.stringify({
                name: config.admin.name,
                role: "admin"
            }));
            updateHeaderSession();
            closeModal();
            window.location.href = "admin.html";
            return;
        }

        const users = getStoredUsers();
        const matched = users.find(
            (u) => (u.email === identifier.toLowerCase() || u.name === identifier) && u.password === password
        );

        if (matched) {
            localStorage.setItem(SESSION_KEY, JSON.stringify({
                name: matched.name,
                email: matched.email,
                role: "user"
            }));
            updateHeaderSession();
            closeModal();
        } else {
            loginFeedback.textContent = "بيانات الدخول غير صحيحة.";
            loginFeedback.className = "auth-feedback error";
        }
    });

    updateHeaderSession();
})();
document.addEventListener("DOMContentLoaded", function () {
  const btn = document.getElementById("auth-open-btn");
  const modal = document.getElementById("auth-modal");
  const closeBtn = document.getElementById("auth-close-btn");

  if (!btn || !modal) {
    alert("تأكد إن الزر اسمه auth-open-btn والنافذة اسمها auth-modal داخل index.html");
    return;
  }

  btn.addEventListener("click", function () {
    modal.style.display = "flex";
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", function () {
      modal.style.display = "none";
    });
  }
});
document.addEventListener("DOMContentLoaded", function () {
  const USERS_KEY = "cyber_platform_users_v1";

  const tabLogin =
    document.getElementById("switch-login") ||
    document.getElementById("modal-tab-login");
  const tabSignup =
    document.getElementById("switch-signup") ||
    document.getElementById("modal-tab-signup");

  const loginForm =
    document.getElementById("login-form-box") ||
    document.getElementById("modal-login-form") ||
    document.querySelector("#login-view form");

  const signupForm =
    document.getElementById("signup-form-box") ||
    document.getElementById("modal-signup-form") ||
    document.querySelector("#signup-view form");

  function showAuthTab(mode) {
    const isSignup = mode === "signup";
    if (tabLogin) tabLogin.classList.toggle("active", !isSignup);
    if (tabSignup) tabSignup.classList.toggle("active", isSignup);
    if (loginForm) loginForm.style.display = isSignup ? "none" : "block";
    if (signupForm) signupForm.style.display = isSignup ? "block" : "none";
  }

  if (tabLogin) {
    tabLogin.addEventListener("click", function (e) {
      e.preventDefault();
      showAuthTab("login");
    });
  }

  if (tabSignup) {
    tabSignup.addEventListener("click", function (e) {
      e.preventDefault();
      showAuthTab("signup");
    });
  }

  if (!signupForm) return;
  signupForm.setAttribute("novalidate", "true");

  signupForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const inputs = Array.from(signupForm.querySelectorAll("input"));
    const nameInput =
      document.getElementById("signup-name") ||
      document.getElementById("modal-signup-name") ||
      inputs.find((i) => i.type === "text") ||
      inputs[0];

    const emailInput =
      document.getElementById("signup-email") ||
      document.getElementById("modal-signup-email") ||
      inputs.find((i) => i.type === "email") ||
      inputs[1];

    const passInput =
      document.getElementById("signup-password") ||
      document.getElementById("modal-signup-pass") ||
      inputs.find((i) => i.type === "password") ||
      inputs[2];

    const name = nameInput ? nameInput.value.trim() : "";
    const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
    const password = passInput ? passInput.value : "";

    if (!name || !email || !password) {
      alert("عبّي الاسم والبريد الإلكتروني وكلمة المرور أولاً.");
      return;
    }

    if (password.length < 6) {
      alert("كلمة المرور لازم تكون 6 أحرف أو أرقام على الأقل.");
      return;
    }

    let users = [];
    try {
      users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
      if (!Array.isArray(users)) users = [];
    } catch (_) {
      users = [];
    }

    if (users.some((u) => u.email === email)) {
      alert("هذا البريد مسجل مسبقاً في نفس المتصفح.");
      return;
    }

    users.push({ name, email, password, role: "user" });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    signupForm.reset();
    alert("تم إنشاء الحساب بنجاح! تقدر الآن تسجل دخول فيه.");
    showAuthTab("login");
  });
});
document.addEventListener("DOMContentLoaded", function () {
  const USERS_KEY = "cyber_platform_users_v1";

  const signupForm =
    document.getElementById("signup-form-box") ||
    document.getElementById("modal-signup-form") ||
    document.querySelector("#signup-view form");

  if (!signupForm) return;

  signupForm.setAttribute("novalidate", "true");

  const inputs = Array.from(signupForm.querySelectorAll("input"));
  const nameInput =
    document.getElementById("signup-name") ||
    document.getElementById("modal-signup-name") ||
    inputs.find((i) => i.type === "text") ||
    inputs[0];

  const emailInput =
    document.getElementById("signup-email") ||
    document.getElementById("modal-signup-email") ||
    inputs.find((i) => i.type === "email") ||
    inputs[1];

  const passInput =
    document.getElementById("signup-password") ||
    document.getElementById("modal-signup-pass") ||
    inputs.find((i) => i.type === "password") ||
    inputs[2];

  const submitBtn = signupForm.querySelector('button[type="submit"]');

  // إنشاء منطقة رمز التحقق تلقائياً داخل نموذج إنشاء الحساب
  const otpBox = document.createElement("div");
  otpBox.id = "otp-verification-box";
  otpBox.style.cssText =
    "display:none; margin-top:12px; padding:12px; border-radius:8px; background:#0f172a; border:1px solid rgba(59,130,246,0.4);";

  otpBox.innerHTML = `
    <label for="signup-otp-input" style="display:block; font-size:13px; color:#94a3b8; margin-bottom:6px;">
      رمز التحقق (6 أرقام)
    </label>
    <input
      type="text"
      id="signup-otp-input"
      maxlength="6"
      placeholder="أدخل رمز التحقق"
      style="width:100%; padding:10px 12px; border-radius:8px; border:1px solid rgba(148,163,184,0.25); background:#162033; color:#f1f5f9; font-size:14px; margin-bottom:8px;"
    />
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:12px; color:#94a3b8;">
      <span id="otp-demo-hint"></span>
      <button type="button" id="resend-otp-btn" style="background:none; border:none; color:#60a5fa; cursor:pointer; text-decoration:underline; font-size:12px;">
        إعادة إرسال الرمز
      </button>
    </div>
  `;

  if (submitBtn) {
    signupForm.insertBefore(otpBox, submitBtn);
    submitBtn.textContent = "إرسال رمز التحقق";
  }

  let pendingSignup = null;
  let generatedOtp = "";

  function sendOtpCode() {
    generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
    otpBox.style.display = "block";
    const otpInput = document.getElementById("signup-otp-input");
    const hintEl = document.getElementById("otp-demo-hint");
    if (otpInput) {
      otpInput.value = "";
      otpInput.focus();
    }
    if (hintEl) {
      hintEl.textContent = "رمز التحقق التجريبي: " + generatedOtp;
    }
    if (submitBtn) {
      submitBtn.textContent = "تأكيد وإنشاء الحساب";
    }
    alert("تم إرسال رمز التحقق إلى بريدك (محاكاة محلية): " + generatedOtp);
  }

  const resendBtn = document.getElementById("resend-otp-btn");
  if (resendBtn) {
    resendBtn.addEventListener("click", function () {
      if (!pendingSignup) return;
      sendOtpCode();
    });
  }

  signupForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = nameInput ? nameInput.value.trim() : "";
    const email = emailInput ? emailInput.value.trim().toLowerCase() : "";
    const password = passInput ? passInput.value : "";

    if (!pendingSignup) {
      if (!name || !email || !password) {
        alert("عبّي الاسم والبريد الإلكتروني وكلمة المرور أولاً.");
        return;
      }

      if (password.length < 6) {
        alert("كلمة المرور لازم تكون 6 أحرف أو أرقام على الأقل.");
        return;
      }

      let users = [];
      try {
        users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
        if (!Array.isArray(users)) users = [];
      } catch (_) {
        users = [];
      }

      if (users.some((u) => u.email === email)) {
        alert("هذا البريد مسجل مسبقاً في نفس المتصفح.");
        return;
      }

      pendingSignup = { name, email, password, role: "user" };
      sendOtpCode();
      return;
    }

    const otpInput = document.getElementById("signup-otp-input");
    const enteredOtp = otpInput ? otpInput.value.trim() : "";

    if (enteredOtp !== generatedOtp) {
      alert("رمز التحقق غير صحيح. حاول مرة أخرى.");
      return;
    }

    let users = [];
    try {
      users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
      if (!Array.isArray(users)) users = [];
    } catch (_) {
      users = [];
    }

    users.push(pendingSignup);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    pendingSignup = null;
    generatedOtp = "";
    otpBox.style.display = "none";
    signupForm.reset();
    if (submitBtn) {
      submitBtn.textContent = "إرسال رمز التحقق";
    }

    alert("تم التحقق من البريد وإنشاء الحساب بنجاح!");
  });
});
(function initDigitalShieldAuth() {
  const USERS_KEY = "cyber_platform_users_v1";
  const SESSION_KEY = "cyber_platform_session_v1";

  const ADMIN_CREDENTIALS = {
    username: "admin",
    password: "123456",
    name: "الأدمن",
    email: "admin@digitalshield.local"
  };

  function readUsers() {
    try {
      const list = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (_) {
      return [];
    }
  }

  function readSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch (_) {
      return null;
    }
  }

  function writeSession(data) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(data));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  function findLoginForm() {
    return (
      document.getElementById("login-form-box") ||
      document.getElementById("modal-login-form") ||
      document.querySelector("#login-view form") ||
      document.querySelector('form[id*="login"]')
    );
  }

  function showRedLoginError(form, message) {
    let errBox =
      document.getElementById("login-feedback") ||
      document.getElementById("modal-login-error") ||
      (form ? form.querySelector(".auth-red-error") : null);

    if (!errBox && form) {
      errBox = document.createElement("div");
      errBox.className = "auth-red-error";
      form.appendChild(errBox);
    }

    if (errBox) {
      errBox.textContent = message || "البيانات غير صحيحة، حاول مرة أخرى.";
      errBox.style.cssText =
        "display:block; margin-top:10px; padding:10px 12px; border-radius:8px; background:rgba(239,68,68,0.16); border:1px solid #ef4444; color:#ff6b6b; font-size:13.5px; font-weight:700; text-align:center;";
    }
  }

  function hideRedLoginError(form) {
    const errBox =
      document.getElementById("login-feedback") ||
      document.getElementById("modal-login-error") ||
      (form ? form.querySelector(".auth-red-error") : null);

    if (errBox) {
      errBox.style.display = "none";
      errBox.textContent = "";
    }
  }

  function ensureAccountSection() {
    let sec = document.getElementById("account-section");
    if (sec) return sec;

    sec = document.createElement("section");
    sec.id = "account-section";
    sec.style.cssText =
      "display:none; max-width:920px; margin:24px auto; padding:0 16px; color:#f1f5f9;";

    sec.innerHTML = `
      <div style="background:#162033; border:1px solid rgba(148,163,184,0.2); border-radius:14px; padding:22px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; padding-bottom:16px; border-bottom:1px solid rgba(148,163,184,0.16);">
          <div>
            <h2 id="acc-display-name" style="margin:0; font-size:22px;">حسابي</h2>
            <p id="acc-display-email" style="margin:6px 0 0; color:#94a3b8; font-size:13.5px;"></p>
          </div>
          <button type="button" id="acc-logout-btn" style="padding:9px 14px; border-radius:8px; border:1px solid rgba(239,68,68,0.45); background:rgba(239,68,68,0.14); color:#fca5a5; font-weight:700; cursor:pointer;">
            تسجيل خروج
          </button>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:14px; margin:18px 0;">
          <div style="background:#0f172a; border:1px solid rgba(148,163,184,0.16); border-radius:10px; padding:14px;">
            <div style="font-size:12.5px; color:#94a3b8;">المستوى الحالي</div>
            <div id="acc-level-text" style="margin-top:6px; font-weight:700;">🌱 0 مبتدئ</div>
          </div>
          <div style="background:#0f172a; border:1px solid rgba(148,163,184,0.16); border-radius:10px; padding:14px;">
            <div style="font-size:12.5px; color:#94a3b8;">حالة الحساب</div>
            <div style="margin-top:6px; font-weight:700;">نشط في هذا المتصفح</div>
          </div>
        </div>

        <div>
          <h3 style="margin:0 0 10px; font-size:16px;">إنجازاتي</h3>
          <ul style="list-style:none; padding:0; margin:0; display:grid; gap:8px;">
            <li style="background:#0f172a; border:1px solid rgba(148,163,184,0.14); border-radius:8px; padding:10px 12px; font-size:13.5px;">بدء الرحلة في منصة درعك الرقمي</li>
            <li style="background:#0f172a; border:1px solid rgba(148,163,184,0.14); border-radius:8px; padding:10px 12px; font-size:13.5px;">استخدام أدوات كاشف الرسائل وفحص الروابط</li>
          </ul>
        </div>
      </div>
    `;

    const main = document.querySelector("main") || document.body;
    main.appendChild(sec);

    const logoutBtn = document.getElementById("acc-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        clearSession();
        window.location.hash = "#detector";
        syncUI();
      });
    }

    return sec;
  }

  function findAccountNavElement() {
    return Array.from(document.querySelectorAll("a, button")).find((el) => {
      const txt = (el.textContent || "").trim();
      return txt === "إنجازاتي" || txt === "حسابي";
    });
  }

  function openAccountPanel() {
    const session = readSession();
    if (!session) return;
    const sec = ensureAccountSection();

    document.querySelectorAll("main > section, section").forEach((s) => {
      if (s.id !== "account-section" && s.id !== "auth-modal") {
        s.style.setProperty("display", "none", "important");
      }
    });

    sec.style.setProperty("display", "block", "important");

    const nameEl = document.getElementById("acc-display-name");
    const emailEl = document.getElementById("acc-display-email");
    const levelEl = document.getElementById("acc-level-text");
    const levelSource = Array.from(document.querySelectorAll("a, button, span")).find(
      (el) => el.textContent && el.textContent.includes("مبتدئ")
    );

    if (nameEl) nameEl.textContent = session.name || "حسابي";
    if (emailEl) {
      emailEl.textContent = session.email ? "البريد الإلكتروني: " + session.email : "حساب مسجل";
    }
    if (levelEl && levelSource) {
      levelEl.textContent = levelSource.textContent.trim();
    }
  }

  function syncUI() {
    const session = readSession();
    const openBtn = document.getElementById("auth-open-btn");
    const navEl = findAccountNavElement();
    const sec = document.getElementById("account-section");

    if (session) {
      if (openBtn) openBtn.style.setProperty("display", "none", "important");
      if (navEl) {
        navEl.textContent = "حسابي";
        navEl.setAttribute("href", "#account");
        navEl.onclick = function (e) {
          e.preventDefault();
          openAccountPanel();
        };
      }
      if (window.location.hash === "#account") {
        openAccountPanel();
      }
    } else {
      if (openBtn) openBtn.style.removeProperty("display");
      if (navEl) {
        navEl.textContent = "إنجازاتي";
        navEl.setAttribute("href", "#progress");
        navEl.onclick = null;
      }
      if (sec) sec.style.setProperty("display", "none", "important");
      document.querySelectorAll("main > section, section").forEach((s) => {
        if (s.id !== "account-section" && s.id !== "auth-modal") {
          s.style.removeProperty("display");
        }
      });
    }
  }

  function bindLoginForm() {
    const loginForm = findLoginForm();
    if (!loginForm || loginForm.dataset.shieldAuthBound === "1") return;
    loginForm.dataset.shieldAuthBound = "1";
    loginForm.setAttribute("novalidate", "true");

    loginForm.addEventListener(
      "submit",
      function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();

        const inputs = Array.from(loginForm.querySelectorAll("input"));
        const idInput =
          document.getElementById("login-identifier") ||
          document.getElementById("modal-login-user") ||
          inputs.find((i) => i.type !== "password") ||
          inputs[0];

        const passInput =
          document.getElementById("login-password") ||
          document.getElementById("modal-login-pass") ||
          inputs.find((i) => i.type === "password") ||
          inputs[1];

        const identifier = idInput ? idInput.value.trim() : "";
        const password = passInput ? passInput.value : "";

        if (!identifier || !password) {
          showRedLoginError(loginForm, "أدخل اسم المستخدم أو البريد وكلمة المرور، حاول مرة أخرى.");
          return;
        }

        if (
          identifier === ADMIN_CREDENTIALS.username &&
          password === ADMIN_CREDENTIALS.password
        ) {
          hideRedLoginError(loginForm);
          writeSession({
            name: ADMIN_CREDENTIALS.name,
            email: ADMIN_CREDENTIALS.email,
            role: "admin"
          });
          const modal = document.getElementById("auth-modal");
          if (modal) modal.style.display = "none";
          syncUI();
          window.location.href = "admin.html";
          return;
        }

        const users = readUsers();
        const found = users.find(
          (u) =>
            ((u.email && u.email.toLowerCase() === identifier.toLowerCase()) ||
              (u.name && u.name.toLowerCase() === identifier.toLowerCase())) &&
            u.password === password
        );

        if (found) {
          hideRedLoginError(loginForm);
          writeSession({
            name: found.name,
            email: found.email,
            role: "user"
          });
          const modal = document.getElementById("auth-modal");
          if (modal) modal.style.display = "none";
          loginForm.reset();
          syncUI();
          openAccountPanel();
        } else {
          showRedLoginError(loginForm, "اسم المستخدم أو البريد أو كلمة المرور غلط، حاول مرة أخرى.");
        }
      },
      true
    );
  }

  function start() {
    ensureAccountSection();
    bindLoginForm();
    syncUI();

    const observer = new MutationObserver(function () {
      bindLoginForm();
      if (readSession()) {
        const openBtn = document.getElementById("auth-open-btn");
        const navEl = findAccountNavElement();
        if (openBtn && openBtn.style.display !== "none") {
          openBtn.style.setProperty("display", "none", "important");
        }
        if (navEl && navEl.textContent.trim() === "إنجازاتي") {
          navEl.textContent = "حسابي";
        }
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
(function fixAccountAndCategoryNavigation() {
  function hideAccountAndRestoreCategories() {
    const accountSec = document.getElementById("account-section");
    if (accountSec) {
      accountSec.style.setProperty("display", "none", "important");
    }

    document.querySelectorAll("main > section, section").forEach((sec) => {
      if (sec.id !== "account-section" && sec.id !== "auth-modal") {
        sec.style.removeProperty("display");
      }
    });
  }

  document.addEventListener(
    "click",
    function (e) {
      const clickedNav = e.target.closest("a, button");
      if (!clickedNav) return;

      const label = (clickedNav.textContent || "").trim();
      const href = clickedNav.getAttribute("href") || "";

      // إذا ضغط على زر أو رابط «حسابي» لا نغلقه هنا
      if (
        clickedNav.id === "acc-logout-btn" ||
        label === "حسابي" ||
        href === "#account"
      ) {
        return;
      }

      // لأي تصنيف أو قسم آخر (كاشف الرسائل، فاحص الروابط، كلمة المرور، وغيرها)
      hideAccountAndRestoreCategories();
    },
    true
  );

  window.addEventListener("hashchange", function () {
    if (window.location.hash !== "#account") {
      hideAccountAndRestoreCategories();
    }
  });
})();
(function initAccountLevelAndLogout() {
  const SESSION_KEY = "cyber_platform_session_v1";
  const LEVELS_KEY = "cyber_platform_user_levels_v1";
  const DEFAULT_LEVEL = "🌱 0 مبتدئ";

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch (_) {
      return null;
    }
  }

  function getLevelsMap() {
    try {
      const data = JSON.parse(localStorage.getItem(LEVELS_KEY) || "{}");
      return data && typeof data === "object" ? data : {};
    } catch (_) {
      return {};
    }
  }

  function saveLevelsMap(map) {
    try {
      localStorage.setItem(LEVELS_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  function getAccountKey(session) {
    if (!session) return null;
    return (session.email || session.name || "").trim().toLowerCase() || null;
  }

  function findLevelBadgeElement() {
    return Array.from(document.querySelectorAll("a, button, span")).find((el) => {
      const t = (el.textContent || "").trim();
      return t.includes("مبتدئ") || /^🌱/.test(t);
    });
  }

  function readCurrentDisplayedLevel() {
    const badge = findLevelBadgeElement();
    const txt = badge ? (badge.textContent || "").trim() : "";
    return txt || DEFAULT_LEVEL;
  }

  function applyLevelText(textToShow) {
    const badge = findLevelBadgeElement();
    if (badge) {
      badge.textContent = textToShow;
    }
    const accLevel = document.getElementById("acc-level-text");
    if (accLevel) {
      accLevel.textContent = textToShow;
    }
  }

  function saveCurrentSessionLevel() {
    const session = getSession();
    const key = getAccountKey(session);
    if (!key) return;
    const map = getLevelsMap();
    map[key] = readCurrentDisplayedLevel();
    saveLevelsMap(map);
  }

  function restoreSessionLevel() {
    const session = getSession();
    const key = getAccountKey(session);
    if (!key) {
      applyLevelText(DEFAULT_LEVEL);
      return;
    }
    const map = getLevelsMap();
    const savedLevel = map[key] || DEFAULT_LEVEL;
    map[key] = savedLevel;
    saveLevelsMap(map);
    applyLevelText(savedLevel);
  }

  function showLogoutBanner(message) {
    let banner = document.getElementById("logout-toast-banner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "logout-toast-banner";
      banner.style.cssText =
        "position:fixed; top:18px; left:50%; transform:translateX(-50%); z-index:10000; padding:11px 20px; border-radius:10px; background:#162033; color:#6ee7b7; border:1px solid rgba(16,185,129,0.5); box-shadow:0 12px 28px rgba(0,0,0,0.45); font-size:14px; font-weight:700; display:none;";
      document.body.appendChild(banner);
    }
    banner.textContent = message || "تم تسجيل خروجك";
    banner.style.display = "block";

    clearTimeout(banner._hideTimer);
    banner._hideTimer = setTimeout(function () {
      banner.style.display = "none";
    }, 3000);
  }

  function handleLogoutAction() {
    // حفظ مستوى المستخدم الحالي قبل تسجيل الخروج
    saveCurrentSessionLevel();

    // حذف الجلسة الحالية
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (_) {}

    // إعادة المستوى الظاهر للبداية
    applyLevelText(DEFAULT_LEVEL);

    // إخفاء قسم حسابي وإعادة إظهار الأقسام
    const accSec = document.getElementById("account-section");
    if (accSec) {
      accSec.style.setProperty("display", "none", "important");
    }
    document.querySelectorAll("main > section, section").forEach((s) => {
      if (s.id !== "account-section" && s.id !== "auth-modal") {
        s.style.removeProperty("display");
      }
    });

    // إرجاع زر الدخول وإرجاع «حسابي» إلى «إنجازاتي»
    const openBtn = document.getElementById("auth-open-btn");
    if (openBtn) {
      openBtn.style.removeProperty("display");
      openBtn.textContent = "تسجيل دخول / حساب جديد";
    }

    const navEl = Array.from(document.querySelectorAll("a, button")).find((el) => {
      const t = (el.textContent || "").trim();
      return t === "حسابي" || t === "إنجازاتي";
    });
    if (navEl) {
      navEl.textContent = "إنجازاتي";
      navEl.setAttribute("href", "#progress");
      navEl.onclick = null;
    }

    // الرجوع للبداية
    window.location.hash = "#detector";
    window.scrollTo({ top: 0, behavior: "smooth" });

    // إظهار رسالة «تم تسجيل خروجك»
    showLogoutBanner("تم تسجيل خروجك");
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (getSession()) {
      restoreSessionLevel();
    } else {
      applyLevelText(DEFAULT_LEVEL);
    }

    // مراقبة أي تقدم جديد أثناء الجلسة وحفظه تلقائياً لحساب المستخدم
    const levelObserver = new MutationObserver(function () {
      if (getSession()) {
        saveCurrentSessionLevel();
      }
    });
    levelObserver.observe(document.body, { childList: true, subtree: true, characterData: true });

    // استعادة مستوى الحساب مباشرة بعد تسجيل الدخول
    const loginForm =
      document.getElementById("login-form-box") ||
      document.getElementById("modal-login-form") ||
      document.querySelector("#login-view form");

    if (loginForm) {
      loginForm.addEventListener("submit", function () {
        setTimeout(function () {
          restoreSessionLevel();
        }, 120);
      });
    }

    // ربط أي زر تسجيل خروج
    document.addEventListener(
      "click",
      function (e) {
        const target = e.target.closest("button, a");
        if (!target) return;
        const txt = (target.textContent || "").trim();
        if (target.id === "acc-logout-btn" || txt === "تسجيل خروج") {
          e.preventDefault();
          e.stopImmediatePropagation();
          handleLogoutAction();
        }
      },
      true
    );
  });
})();
(function syncAllAchievementsAndCleanAccountUnderline() {
  const SESSION_KEY = "cyber_platform_session_v1";

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch (_) {
      return null;
    }
  }

  function findAccountNavLink() {
    return Array.from(document.querySelectorAll("a, button")).find((el) => {
      const txt = (el.textContent || "").trim();
      return txt === "حسابي" || txt === "إنجازاتي";
    });
  }

  function clearAccountBlueBar(el) {
    if (!el) return;
    el.classList.remove("active", "is-active", "current", "selected");
    el.removeAttribute("aria-current");
    el.style.setProperty("border-bottom", "none", "important");
    el.style.setProperty("box-shadow", "none", "important");
    el.style.setProperty("text-decoration", "none", "important");
    el.style.setProperty("background-image", "none", "important");
  }

  function collectAllAchievementsFromPage() {
    const sourceProgress =
      document.getElementById("progress") ||
      document.querySelector('[data-section="progress"], [id*="progress"], [class*="progress"]');

    const collected = [];

    if (sourceProgress) {
      // جمع البطاقات أو الإشارات أو العناصر الموجودة في قسم الإنجازات
      const items = sourceProgress.querySelectorAll(
        ".badge, .achievement, .ach-card, .milestone, .card, li, [class*='badge'], [class*='ach']"
      );

      items.forEach((node) => {
        // تجنب أخذ حاوية كبيرة تحتوي عناصر فرعية مكررة
        const hasSubCards = node.querySelector(".badge, .achievement, .ach-card, .milestone, .card");
        if (hasSubCards) return;

        const text = (node.textContent || "").replace(/\s+/g, " ").trim();
        if (!text || text.length < 2) return;

        // استخراج الإشارة/الأيقونة إن وجدت
        const iconEl = node.querySelector("span, i, svg, img");
        const iconText = iconEl ? (iconEl.textContent || "").trim() : "";

        collected.push({
          icon: iconText || "🏅",
          text: text
        });
      });
    }

    // إزالة التكرار إن وجد
    const unique = [];
    const seen = new Set();
    collected.forEach((entry) => {
      const key = entry.icon + "|" + entry.text;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(entry);
      }
    });

    return unique;
  }

  function renderAchievementsInsideAccount(container) {
    if (!container) return;
    const list = collectAllAchievementsFromPage();
    container.innerHTML = "";

    if (list.length === 0) {
      container.innerHTML =
        '<div style="background:#0f172a; border:1px solid rgba(148,163,184,0.16); border-radius:10px; padding:12px; color:#94a3b8; font-size:13.5px;">لا توجد إشارات مسجلة حالياً في قسم الإنجازات.</div>';
      return;
    }

    list.forEach((item) => {
      const card = document.createElement("div");
      card.style.cssText =
        "display:flex; align-items:center; gap:10px; background:#0f172a; border:1px solid rgba(148,163,184,0.18); border-radius:10px; padding:12px 14px; font-size:13.5px; color:#f1f5f9;";

      const badge = document.createElement("span");
      badge.textContent = item.icon;
      badge.style.cssText =
        "display:inline-flex; align-items:center; justify-content:center; min-width:30px; height:30px; border-radius:8px; background:rgba(59,130,246,0.14); font-size:15px;";

      const label = document.createElement("span");
      label.textContent = item.text;

      card.appendChild(badge);
      card.appendChild(label);
      container.appendChild(card);
    });
  }

  function ensureAccountSection() {
    let sec = document.getElementById("account-section");
    if (!sec) {
      sec = document.createElement("section");
      sec.id = "account-section";
      sec.style.cssText =
        "display:none; max-width:920px; margin:24px auto; padding:0 16px; color:#f1f5f9;";

      sec.innerHTML = `
        <div style="background:#162033; border:1px solid rgba(148,163,184,0.2); border-radius:14px; padding:22px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; padding-bottom:16px; border-bottom:1px solid rgba(148,163,184,0.16);">
            <div>
              <h2 id="acc-display-name" style="margin:0; font-size:22px; border-bottom:none !important; box-shadow:none !important; text-decoration:none !important;">حسابي</h2>
              <p id="acc-display-email" style="margin:6px 0 0; color:#94a3b8; font-size:13.5px;"></p>
            </div>
            <button type="button" id="acc-logout-btn" style="padding:9px 14px; border-radius:8px; border:1px solid rgba(239,68,68,0.45); background:rgba(239,68,68,0.14); color:#fca5a5; font-weight:700; cursor:pointer;">
              تسجيل خروج
            </button>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:14px; margin:18px 0;">
            <div style="background:#0f172a; border:1px solid rgba(148,163,184,0.16); border-radius:10px; padding:14px;">
              <div style="font-size:12.5px; color:#94a3b8;">المستوى الحالي</div>
              <div id="acc-level-text" style="margin-top:6px; font-weight:700;">🌱 0 مبتدئ</div>
            </div>
            <div style="background:#0f172a; border:1px solid rgba(148,163,184,0.16); border-radius:10px; padding:14px;">
              <div style="font-size:12.5px; color:#94a3b8;">حالة الحساب</div>
              <div style="margin-top:6px; font-weight:700;">نشط في هذا المتصفح</div>
            </div>
          </div>

          <div>
            <h3 style="margin:0 0 12px; font-size:16px;">إنجازاتي وإشاراتي</h3>
            <div id="acc-all-badges-grid" style="display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:10px;"></div>
          </div>
        </div>
      `;

      const main = document.querySelector("main") || document.body;
      main.appendChild(sec);
    }

    renderAchievementsInsideAccount(document.getElementById("acc-all-badges-grid"));
    clearAccountBlueBar(document.getElementById("acc-display-name"));
    return sec;
  }

  function openAccountPage() {
    const session = getSession();
    if (!session) return;

    const sec = ensureAccountSection();
    const navLink = findAccountNavLink();

    document.querySelectorAll("main > section, section").forEach((s) => {
      if (s.id !== "account-section" && s.id !== "auth-modal") {
        s.style.setProperty("display", "none", "important");
      }
    });

    sec.style.setProperty("display", "block", "important");

    const nameEl = document.getElementById("acc-display-name");
    const emailEl = document.getElementById("acc-display-email");
    const levelEl = document.getElementById("acc-level-text");
    const levelSource = Array.from(document.querySelectorAll("a, button, span")).find(
      (el) => el.textContent && el.textContent.includes("مبتدئ")
    );

    if (nameEl) {
      nameEl.textContent = session.name || "حسابي";
      clearAccountBlueBar(nameEl);
    }
    if (emailEl) {
      emailEl.textContent = session.email ? "البريد الإلكتروني: " + session.email : "حساب مسجل";
    }
    if (levelEl && levelSource) {
      levelEl.textContent = levelSource.textContent.trim();
    }

    if (navLink) {
      navLink.textContent = "حسابي";
      clearAccountBlueBar(navLink);
    }
  }

  function syncNavAccountState() {
    const session = getSession();
    const openBtn = document.getElementById("auth-open-btn");
    const navLink = findAccountNavLink();

    if (session) {
      if (openBtn) openBtn.style.setProperty("display", "none", "important");
      if (navLink) {
        navLink.textContent = "حسابي";
        clearAccountBlueBar(navLink);
        navLink.onclick = function (e) {
          e.preventDefault();
          openAccountPage();
        };
      }
      if (window.location.hash === "#account") {
        openAccountPage();
      }
    } else {
      if (openBtn) openBtn.style.removeProperty("display");
      if (navLink) {
        navLink.textContent = "إنجازاتي";
        navLink.onclick = null;
      }
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    ensureAccountSection();
    syncNavAccountState();

    const observer = new MutationObserver(function () {
      const navLink = findAccountNavLink();
      if (getSession() && navLink && navLink.textContent.trim() === "حسابي") {
        clearAccountBlueBar(navLink);
      }
      renderAchievementsInsideAccount(document.getElementById("acc-all-badges-grid"));
    });

    observer.observe(document.body, { childList: true, subtree: true, attributes: true });
  });
})();
(function syncActiveSectionWithAccount() {
  function showPlatformSections() {
    const accSec = document.getElementById("account-section");
    if (accSec) {
      accSec.style.setProperty("display", "none", "important");
    }

    document.querySelectorAll("main > section, main > div, section").forEach((el) => {
      if (el.id && el.id !== "account-section" && el.id !== "auth-modal") {
        el.style.removeProperty("display");
      }
    });
  }

  document.addEventListener(
    "click",
    function (e) {
      const btnOrLink = e.target.closest("a, button");
      if (!btnOrLink) return;

      const text = (btnOrLink.textContent || "").trim();
      const href = btnOrLink.getAttribute("href") || "";

      // إذا ضغط على «حسابي» نترك واجهة الحساب تفتح
      if (text === "حسابي" || href === "#account" || btnOrLink.id === "acc-logout-btn") {
        return;
      }

      // لأي قسم آخر مثل كاشف الرسائل أو فاحص الروابط أو غيرها
      setTimeout(showPlatformSections, 20);
    },
    true
  );

  window.addEventListener("hashchange", function () {
    if (window.location.hash !== "#account") {
      showPlatformSections();
    }
  });
})();
(function safeAccountOpen() {
  const SESSION_KEY = "cyber_platform_session_v1";
  let isOpeningAccount = false;

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch (_) {
      return null;
    }
  }

  function getAccountSection() {
    let sec = document.getElementById("account-section");
    if (sec) return sec;

    sec = document.createElement("section");
    sec.id = "account-section";
    sec.style.cssText =
      "display:none; max-width:920px; margin:24px auto; padding:0 16px; color:#f1f5f9;";

    sec.innerHTML = `
      <div style="background:#162033; border:1px solid rgba(148,163,184,0.2); border-radius:14px; padding:22px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; padding-bottom:16px; border-bottom:1px solid rgba(148,163,184,0.16);">
          <div>
            <h2 id="acc-title-name" style="margin:0; font-size:22px;">حسابي</h2>
            <p id="acc-title-email" style="margin:6px 0 0; color:#94a3b8; font-size:13.5px;"></p>
          </div>
          <button type="button" id="acc-signout-btn" style="padding:9px 14px; border-radius:8px; border:1px solid rgba(239,68,68,0.45); background:rgba(239,68,68,0.14); color:#fca5a5; font-weight:700; cursor:pointer;">
            تسجيل خروج
          </button>
        </div>

        <div style="margin-top:16px;">
          <h3 style="margin:0 0 10px; font-size:16px;">إنجازاتي</h3>
          <div id="acc-badges-container" style="display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:10px;"></div>
        </div>
      </div>
    `;

    const main = document.querySelector("main") || document.body;
    main.appendChild(sec);
    return sec;
  }

  function copyBadgesOnce() {
    const target = document.getElementById("acc-badges-container");
    if (!target || target.dataset.filled === "1") return;

    const source =
      document.getElementById("progress") ||
      document.querySelector('[id*="progress"], [class*="progress"]');

    target.innerHTML = "";
    if (source) {
      const nodes = Array.from(
        source.querySelectorAll(".badge, .achievement, .ach-card, .card, li")
      ).filter((n) => !n.querySelector(".badge, .achievement, .ach-card, .card"));

      nodes.forEach((n) => {
        const txt = (n.textContent || "").replace(/\s+/g, " ").trim();
        if (!txt) return;
        const box = document.createElement("div");
        box.style.cssText =
          "background:#0f172a; border:1px solid rgba(148,163,184,0.16); border-radius:10px; padding:10px 12px; font-size:13.5px;";
        box.textContent = txt;
        target.appendChild(box);
      });
    }

    if (!target.children.length) {
      const empty = document.createElement("div");
      empty.style.cssText =
        "background:#0f172a; border:1px solid rgba(148,163,184,0.16); border-radius:10px; padding:10px 12px; color:#94a3b8; font-size:13px;";
      empty.textContent = "لا توجد إشارات محفوظة بعد.";
      target.appendChild(empty);
    }

    target.dataset.filled = "1";
  }

  function openAccountSafely() {
    if (isOpeningAccount) return;
    isOpeningAccount = true;

    try {
      const session = getSession();
      if (!session) return;

      const sec = getAccountSection();
      copyBadgesOnce();

      document.querySelectorAll("main > section, section").forEach((s) => {
        if (s.id !== "account-section" && s.id !== "auth-modal") {
          s.style.display = "none";
        }
      });

      sec.style.display = "block";

      const nameEl = document.getElementById("acc-title-name");
      const emailEl = document.getElementById("acc-title-email");
      if (nameEl) nameEl.textContent = session.name || "حسابي";
      if (emailEl) emailEl.textContent = session.email || "";

      const navBtn = Array.from(document.querySelectorAll("a, button")).find((el) => {
        const t = (el.textContent || "").trim();
        return t === "حسابي" || t === "إنجازاتي";
      });
      if (navBtn) {
        navBtn.textContent = "حسابي";
        navBtn.style.borderBottom = "3px solid #38bdf8";
      }
    } finally {
      setTimeout(() => {
        isOpeningAccount = false;
      }, 150);
    }
  }

  document.addEventListener("click", function (e) {
    const el = e.target.closest("a, button");
    if (!el) return;

    const txt = (el.textContent || "").trim();
    if (txt === "حسابي") {
      e.preventDefault();
      openAccountSafely();
      return;
    }

    // عند الضغط على أي قسم آخر، أعد إظهار الأقسام وأخفِ «حسابي»
    const sec = document.getElementById("account-section");
    if (sec && sec.style.display !== "none") {
      sec.style.display = "none";
      document.querySelectorAll("main > section, section").forEach((s) => {
        if (s.id !== "account-section" && s.id !== "auth-modal") {
          s.style.display = "";
        }
      });
    }

    const navBtn = Array.from(document.querySelectorAll("a, button")).find(
      (item) => (item.textContent || "").trim() === "حسابي"
    );
    if (navBtn) {
      navBtn.style.borderBottom = "";
    }
  });
})();
(function autoUnlockBadgesOnTaskCompletion() {
  const SESSION_KEY = "cyber_platform_session_v1";
  const BADGES_STORAGE_KEY = "cyber_platform_unlocked_badges_v1";

  const BADGE_DEFS = [
    {
      id: "phishing-hunter",
      icon: "🛡️",
      title: "صياد التصيد",
      task: "تحقّق من رسالة واحدة في كاشف الرسائل المشبوهة.",
      goHash: "#detector"
    },
    {
      id: "link-inspector",
      icon: "🔗",
      title: "فاحص الروابط",
      task: "افحص رابطاً واحداً في فاحص الروابط.",
      goHash: "#links"
    },
    {
      id: "password-guardian",
      icon: "🔐",
      title: "حارس كلمات المرور",
      task: "اختبر أو أنشئ كلمة مرور في قسم كلمة المرور.",
      goHash: "#password"
    },
    {
      id: "awareness-hero",
      icon: "🏆",
      title: "بطل الوعي الرقمي",
      task: "تفاعل مع سؤال أو مسار في اختبار الوعي أو اختر مسارك.",
      goHash: "#quiz"
    }
  ];

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch (_) {
      return null;
    }
  }

  function getUserKey() {
    const s = getSession();
    if (!s) return null;
    return (s.email || s.name || "").trim().toLowerCase() || null;
  }

  function getUnlockedMap() {
    try {
      const data = JSON.parse(localStorage.getItem(BADGES_STORAGE_KEY) || "{}");
      return data && typeof data === "object" ? data : {};
    } catch (_) {
      return {};
    }
  }

  function getUnlockedList() {
    const key = getUserKey();
    if (!key) return [];
    const map = getUnlockedMap();
    return Array.isArray(map[key]) ? map[key] : [];
  }

  function showBadgeToast(badgeTitle) {
    let toast = document.getElementById("badge-unlocked-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "badge-unlocked-toast";
      toast.style.cssText =
        "position:fixed; top:20px; left:50%; transform:translateX(-50%); z-index:10001; padding:12px 20px; border-radius:10px; background:#0f172a; color:#6ee7b7; border:1px solid #10b981; box-shadow:0 12px 30px rgba(0,0,0,0.5); font-size:14px; font-weight:700; display:none; text-align:center;";
      document.body.appendChild(toast);
    }

    toast.textContent = "🎉 تنبيه: لقد فتحت شارة «" + badgeTitle + "»!";
    toast.style.display = "block";

    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.style.display = "none";
    }, 3500);
  }

  function unlockBadgeAutomatically(badgeId) {
    const key = getUserKey();
    if (!key) return;

    const map = getUnlockedMap();
    const list = Array.isArray(map[key]) ? map[key] : [];
    if (list.includes(badgeId)) return;

    list.push(badgeId);
    map[key] = list;
    try {
      localStorage.setItem(BADGES_STORAGE_KEY, JSON.stringify(map));
    } catch (_) {}

    const badgeInfo = BADGE_DEFS.find((b) => b.id === badgeId);
    if (badgeInfo) {
      showBadgeToast(badgeInfo.title);
    }

    renderAccountBadges();
  }

  function ensureBadgesContainer() {
    const accSec = document.getElementById("account-section");
    if (!accSec) return null;

    let box = document.getElementById("acc-badge-tasks-grid");
    if (!box) {
      box = document.createElement("div");
      box.id = "acc-badge-tasks-grid";
      box.style.cssText =
        "display:grid; grid-template-columns:repeat(auto-fit,minmax(230px,1fr)); gap:14px; margin-top:16px;";
      const card = accSec.firstElementChild || accSec;
      card.appendChild(box);
    }
    return box;
  }

  function renderAccountBadges() {
    const box = ensureBadgesContainer();
    if (!box) return;

    const unlocked = getUnlockedList();
    box.innerHTML = "";

    BADGE_DEFS.forEach((item) => {
      const isUnlocked = unlocked.includes(item.id);

      const card = document.createElement("div");
      card.style.cssText =
        "background:#0f172a; border:1px solid " +
        (isUnlocked ? "rgba(16,185,129,0.55)" : "rgba(148,163,184,0.22)") +
        "; border-radius:12px; padding:14px; display:flex; flex-direction:column; justify-content:space-between; gap:10px;";

      const top = document.createElement("div");
      top.style.cssText =
        "display:flex; justify-content:space-between; align-items:center; gap:8px;";

      const titleEl = document.createElement("div");
      titleEl.textContent = item.icon + " " + item.title;
      titleEl.style.cssText =
        "font-weight:700; font-size:14.5px; color:#f1f5f9;";

      const statusEl = document.createElement("span");
      statusEl.textContent = isUnlocked ? "مفتوحة ✓" : "مقفلة 🔒";
      statusEl.style.cssText =
        "font-size:11.5px; padding:3px 8px; border-radius:999px; font-weight:700; " +
        (isUnlocked
          ? "background:rgba(16,185,129,0.16); color:#6ee7b7;"
          : "background:rgba(245,158,11,0.15); color:#fcd34d;");

      top.appendChild(titleEl);
      top.appendChild(statusEl);

      const taskEl = document.createElement("p");
      taskEl.textContent = "المهمة: " + item.task;
      taskEl.style.cssText =
        "margin:0; font-size:12.5px; color:#94a3b8; line-height:1.5;";

      const actionWrap = document.createElement("div");

      if (!isUnlocked) {
        const goBtn = document.createElement("button");
        goBtn.type = "button";
        goBtn.textContent = "اذهب لتنفيذ المهمة";
        goBtn.style.cssText =
          "padding:7px 12px; border-radius:8px; border:1px solid rgba(56,189,248,0.45); background:rgba(56,189,248,0.14); color:#7dd3fc; font-size:12px; font-weight:700; cursor:pointer;";
        goBtn.addEventListener("click", function () {
          const accSec = document.getElementById("account-section");
          if (accSec) accSec.style.display = "none";
          document.querySelectorAll("main > section, section").forEach((s) => {
            if (s.id !== "account-section" && s.id !== "auth-modal") {
              s.style.display = "";
            }
          });
          window.location.hash = item.goHash;
        });
        actionWrap.appendChild(goBtn);
      } else {
        const doneEl = document.createElement("span");
        doneEl.textContent = "تم فتح الشارة تلقائياً";
        doneEl.style.cssText =
          "font-size:12px; color:#6ee7b7; font-weight:600;";
        actionWrap.appendChild(doneEl);
      }

      card.appendChild(top);
      card.appendChild(taskEl);
      card.appendChild(actionWrap);
      box.appendChild(card);
    });
  }

  // رصد إتمام المهام تلقائياً داخل الأقسام
  document.addEventListener("click", function (e) {
    if (!getSession()) return;

    const btn = e.target.closest("button");
    const clickedText = btn ? (btn.textContent || "").trim() : "";

    // 1) مهمة كاشف الرسائل: الضغط على «تحقّق»
    if (clickedText.includes("تحقّق")) {
      unlockBadgeAutomatically("phishing-hunter");
      return;
    }

    // 2) مهمة فاحص الروابط: أي زر فحص/تحليل داخل قسم الروابط
    const inLinksSection = e.target.closest('#links, [id*="link"], [class*="link-checker"]');
    if (btn && inLinksSection && (clickedText.includes("فحص") || clickedText.includes("تحليل") || clickedText.includes("اختبار"))) {
      unlockBadgeAutomatically("link-inspector");
      return;
    }

    // 3) مهمة كلمة المرور: أي زر توليد/فحص داخل قسم كلمة المرور
    const inPasswordSection = e.target.closest('#password, [id*="password"], [class*="password"]');
    if (btn && inPasswordSection && (clickedText.includes("توليد") || clickedText.includes("فحص") || clickedText.includes("اختبار") || clickedText.includes("إنشاء"))) {
      unlockBadgeAutomatically("password-guardian");
      return;
    }

    // 4) مهمة اختبار الوعي أو اختر مسارك: الضغط على خيار أو إجابة
    const inQuizOrScenario = e.target.closest('#quiz, #scenarios, [id*="quiz"], [id*="scenario"]');
    if (inQuizOrScenario && (btn || e.target.closest('[role="button"], .option, .choice'))) {
      unlockBadgeAutomatically("awareness-hero");
      return;
    }

    // تحديث عرض الشارات عند فتح «حسابي»
    const navEl = e.target.closest("a, button");
    if (navEl && (navEl.textContent || "").trim() === "حسابي") {
      setTimeout(renderAccountBadges, 60);
    }
  });
})();
(function addDiverseSecurityQuestions() {
  const EXTRA_QUESTIONS = [
    {
      type: "رسائل مشبوهة",
      title: "رسالة إشعار شحنة متوقفة",
      sender: "شحن سريع",
      body: "تعذر تسليم طردك اليوم. ادفع رسوم إعادة الجدولة خلال 12 ساعة عبر: parcel-track-pay.example/fee",
      isSuspicious: true,
      explanation: "استعجال الدفع ورابط غير رسمي لرسوم بسيطة علامة شائعة على تصيد الشحنات."
    },
    {
      type: "رسائل مشبوهة",
      title: "تأكيد موعد مراجعة عيادة",
      sender: "عيادة الحي الطبية",
      body: "نذكّرك بموعدك يوم الثلاثاء الساعة 4:30 عصراً في الفرع الرئيسي. للغاء أو تأكيد الموعد تواصل مع رقم الاستقبال المعتمد.",
      isSuspicious: false,
      explanation: "رسالة تذكير واضحة بدون روابط مشبوهة أو طلب بيانات سرية أو استعجال غير مبرر."
    },
    {
      type: "روابط ومواقع",
      title: "رابط شبيه ببوابة دفع معروفة",
      url: "https://pay-secure-portal-verify.example/auth",
      isSuspicious: true,
      explanation: "إضافة كلمات مثل verify أو portal لنطاق غريب يهدف لانتحال صفحة تسجيل الدخول."
    },
    {
      type: "روابط ومواقع",
      title: "رابط توثيق رسمي مباشر",
      url: "https://help.example.org/security/2fa",
      isSuspicious: false,
      explanation: "نطاق واضح ومباشر لصفحة تعليمات أمنية دون إعادة توجيه مريبة."
    },
    {
      type: "كلمات المرور والتحقق",
      question: "أي من الخيارات التالية يُعدّ الأكثر أماناً لحماية حسابك الأساسي؟",
      options: [
        "كلمة مرور طويلة ومختلفة لكل حساب مع تفعيل التحقق بخطوتين (2FA)",
        "نفس كلمة المرور في البريد والبنك والتواصل لتسهيل تذكرها",
        "كلمة مرور مكونة من تاريخ الميلاد ورقم الجوال"
      ],
      correctIndex: 0,
      explanation: "عزل كلمات المرور لكل حساب وتفعيل التحقق بخطوتين يقلل خطر اختراق باقي الحسابات حتى لو تسرّبت إحداها."
    },
    {
      type: "كلمات المرور والتحقق",
      question: "اتصل بك شخص يدّعي أنه من الدعم الفني ويطلب رمز التحقق الذي وصلك للتو، ماذا تفعل؟",
      options: [
        "أعطيه الرمز فوراً لأنه من الدعم الفني",
        "أرفض وأنهي المكالمة لأن رمز التحقق سري ولا يُشارك",
        "أعطيه نصف الرمز فقط للتأكد"
      ],
      correctIndex: 1,
      explanation: "الجهات الموثوقة لا تطلب رمز التحقق المؤقت منك عبر الهاتف أو الرسائل."
    },
    {
      type: "الهندسة الاجتماعية",
      question: "وصلك عرض وظيفي براتب مرتفع جداً مع طلب دفع رسوم فحص أو ملفات قبل المقابلة، كيف تتصرف؟",
      options: [
        "أحوّل المبلغ سريعاً قبل انتهاء العرض",
        "أتحقق من الجهة عبر قنواتها الرسمية ولا أدفع أي مبالغ مقدماً",
        "أرسل صورة الهوية والبطاقة البنكية لتأكيد الجدية"
      ],
      correctIndex: 1,
      explanation: "الوعود المبالغ فيها مع طلب رسوم أو مستندات حساسة مبكراً مؤشر قوي على الاحتيال."
    },
    {
      type: "أمن الأجهزة والشبكات",
      question: "أنت في مقهى وتحتاج للدخول إلى حسابك البنكي، ما التصرف الأسلم؟",
      options: [
        "الدخول عبر شبكة Wi-Fi العامة المفتوحة بدون حماية",
        "استخدام بيانات الجوال (أو شبكة موثوقة) وتجنب العمليات الحساسة على الشبكات العامة",
        "حفظ كلمة المرور تلقائياً على جهاز مشترك"
      ],
      correctIndex: 1,
      explanation: "الشبكات العامة المفتوحة قد تكون غير مشفرة أو مراقبة، لذا يُفضّل تجنب المعاملات الحساسة عليها."
    }
  ];

  // إرفاق الأسئلة الإضافية بأي مصفوفات أسئلة معروفة في النطاق العام إن وُجدت
  const candidateArrays = ["QUESTIONS", "QUIZ_QUESTIONS", "DETECTOR_MESSAGES", "SCENARIOS", "EXTRA_SECURITY_QUESTIONS"];
  candidateArrays.forEach((varName) => {
    if (Array.isArray(window[varName])) {
      EXTRA_QUESTIONS.forEach((q) => {
        if (!window[varName].some((item) => item && item.title === q.title && item.question === q.question)) {
          window[varName].push(q);
        }
      });
    }
  });

  window.EXTRA_SECURITY_QUESTIONS = EXTRA_QUESTIONS;
})();
(function customAdminAndUsersViewer() {
  const ADMIN_USER = "r_ki16";
  const ADMIN_PASS = "MAZEN@2010";
  const USERS_KEY = "cyber_platform_users_v1";
  const SESSION_KEY = "cyber_platform_session_v1";

  function readUsers() {
    try {
      const list = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (_) {
      return [];
    }
  }

  function saveSession(sessionObj) {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
    } catch (_) {}
  }

  function renderAdminUsersPanel() {
    let panel = document.getElementById("admin-accounts-viewer");
    if (!panel) {
      panel = document.createElement("section");
      panel.id = "admin-accounts-viewer";
      panel.style.cssText =
        "max-width:920px; margin:24px auto; padding:20px; background:#162033; border:1px solid rgba(148,163,184,0.25); border-radius:14px; color:#f1f5f9;";
      const main = document.querySelector("main") || document.body;
      main.appendChild(panel);
    }

    const users = readUsers();
    const rowsHtml = users.length
      ? users
          .map(
            (u, idx) =>
              `<tr>
                <td style="padding:10px; border-bottom:1px solid rgba(148,163,184,0.14);">${idx + 1}</td>
                <td style="padding:10px; border-bottom:1px solid rgba(148,163,184,0.14);">${u.name || "-"}</td>
                <td style="padding:10px; border-bottom:1px solid rgba(148,163,184,0.14);">${u.email || "-"}</td>
                <td style="padding:10px; border-bottom:1px solid rgba(148,163,184,0.14);">${u.password || "-"}</td>
              </tr>`
          )
          .join("")
      : `<tr><td colspan="4" style="padding:14px; text-align:center; color:#94a3b8;">لا توجد حسابات مستخدمين مسجلة حالياً في هذا المتصفح.</td></tr>`;

    panel.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:14px;">
        <h2 style="margin:0; font-size:20px;">لوحة الأدمن — الحسابات المسجلة (${users.length})</h2>
        <button type="button" id="close-admin-viewer-btn" style="padding:7px 12px; border-radius:8px; border:1px solid rgba(148,163,184,0.3); background:#0f172a; color:#e2e8f0; cursor:pointer;">إخفاء اللوحة</button>
      </div>
      <div style="overflow-x:auto;">
        <table style="width:100%; border-collapse:collapse; font-size:13.5px; text-align:right;">
          <thead>
            <tr style="background:#0f172a; color:#93c5fd;">
              <th style="padding:10px;">#</th>
              <th style="padding:10px;">الاسم</th>
              <th style="padding:10px;">البريد الإلكتروني</th>
              <th style="padding:10px;">كلمة المرور</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;

    panel.style.display = "block";
    const closeBtn = document.getElementById("close-admin-viewer-btn");
    if (closeBtn) {
      closeBtn.onclick = function () {
        panel.style.display = "none";
      };
    }
  }

  document.addEventListener(
    "submit",
    function (e) {
      const form = e.target;
      if (!form || form.tagName !== "FORM") return;

      const inputs = Array.from(form.querySelectorAll("input"));
      if (inputs.length < 2) return;

      const userInput = inputs.find((i) => i.type !== "password") || inputs[0];
      const passInput = inputs.find((i) => i.type === "password") || inputs[1];

      const enteredUser = (userInput ? userInput.value : "").trim();
      const enteredPass = passInput ? passInput.value : "";

      if (enteredUser === ADMIN_USER && enteredPass === ADMIN_PASS) {
        e.preventDefault();
        e.stopImmediatePropagation();

        saveSession({
          name: "الأدمن",
          username: ADMIN_USER,
          role: "admin"
        });

        const modal = document.getElementById("auth-modal");
        if (modal) {
          modal.style.display = "none";
          modal.classList.remove("open");
        }

        renderAdminUsersPanel();
      }
    },
    true
  );
})();
(function strictAdminOnlyAccess() {
  const ADMIN_USERNAME = "r_ki16";
  const ADMIN_PASSWORD = "MAZEN@2010";
  const USERS_KEY = "cyber_platform_users_v1";
  const SESSION_KEY = "cyber_platform_session_v1";

  function readSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch (_) {
      return null;
    }
  }

  function writeSession(data) {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function isCurrentUserVerifiedAdmin() {
    const s = readSession();
    return Boolean(
      s &&
        s.role === "admin" &&
        s.username === ADMIN_USERNAME &&
        s.verified === true
    );
  }

  function readUsersList() {
    try {
      const list = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (_) {
      return [];
    }
  }

  function hideAdminPanelForNonAdmins() {
    const panel = document.getElementById("admin-accounts-viewer");
    if (panel) {
      panel.style.display = "none";
      panel.remove();
    }
  }

  function showAdminOnlyAccountsPanel() {
    if (!isCurrentUserVerifiedAdmin()) {
      hideAdminPanelForNonAdmins();
      return;
    }

    let panel = document.getElementById("admin-accounts-viewer");
    if (!panel) {
      panel = document.createElement("section");
      panel.id = "admin-accounts-viewer";
      panel.style.cssText =
        "max-width:920px; margin:24px auto; padding:20px; background:#162033; border:1px solid rgba(148,163,184,0.25); border-radius:14px; color:#f1f5f9;";
      const main = document.querySelector("main") || document.body;
      main.appendChild(panel);
    }

    const users = readUsersList();
    const rowsHtml = users.length
      ? users
          .map(
            (u, idx) =>
              `<tr>
                <td style="padding:10px; border-bottom:1px solid rgba(148,163,184,0.14);">${idx + 1}</td>
                <td style="padding:10px; border-bottom:1px solid rgba(148,163,184,0.14);">${u.name || "-"}</td>
                <td style="padding:10px; border-bottom:1px solid rgba(148,163,184,0.14);">${u.email || "-"}</td>
                <td style="padding:10px; border-bottom:1px solid rgba(148,163,184,0.14);">${u.password || "-"}</td>
              </tr>`
          )
          .join("")
      : `<tr><td colspan="4" style="padding:14px; text-align:center; color:#94a3b8;">لا توجد حسابات مستخدمين مسجلة حالياً.</td></tr>`;

    panel.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:14px;">
        <h2 style="margin:0; font-size:20px;">لوحة الأدمن الخاصة (${ADMIN_USERNAME}) — الحسابات (${users.length})</h2>
        <button type="button" id="hide-admin-panel-btn" style="padding:7px 12px; border-radius:8px; border:1px solid rgba(148,163,184,0.3); background:#0f172a; color:#e2e8f0; cursor:pointer;">إخفاء اللوحة</button>
      </div>
      <div style="overflow-x:auto;">
        <table style="width:100%; border-collapse:collapse; font-size:13.5px; text-align:right;">
          <thead>
            <tr style="background:#0f172a; color:#93c5fd;">
              <th style="padding:10px;">#</th>
              <th style="padding:10px;">الاسم</th>
              <th style="padding:10px;">البريد الإلكتروني</th>
              <th style="padding:10px;">كلمة المرور</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;

    panel.style.display = "block";
    const hideBtn = document.getElementById("hide-admin-panel-btn");
    if (hideBtn) {
      hideBtn.onclick = function () {
        panel.style.display = "none";
      };
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (isCurrentUserVerifiedAdmin()) {
      showAdminOnlyAccountsPanel();
    } else {
      hideAdminPanelForNonAdmins();
    }
  });

  document.addEventListener(
    "submit",
    function (e) {
      const form = e.target;
      if (!form || form.tagName !== "FORM") return;

      const inputs = Array.from(form.querySelectorAll("input"));
      if (inputs.length < 2) return;

      const userInput = inputs.find((i) => i.type !== "password") || inputs[0];
      const passInput = inputs.find((i) => i.type === "password") || inputs[1];

      const enteredUser = (userInput ? userInput.value : "").trim();
      const enteredPass = passInput ? passInput.value : "";

      if (enteredUser === ADMIN_USERNAME && enteredPass === ADMIN_PASSWORD) {
        e.preventDefault();
        e.stopImmediatePropagation();

        writeSession({
          name: "الأدمن",
          username: ADMIN_USERNAME,
          role: "admin",
          verified: true
        });

        const modal = document.getElementById("auth-modal");
        if (modal) {
          modal.style.display = "none";
          modal.classList.remove("open");
        }

        showAdminOnlyAccountsPanel();
      } else {
        hideAdminPanelForNonAdmins();
      }
    },
    true
  );
})();
(function gateProgressSectionByLogin() {
  const SESSION_KEY = "cyber_platform_session_v1";

  function isLoggedIn() {
    try {
      const session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      return Boolean(session && (session.email || session.name || session.username));
    } catch (_) {
      return false;
    }
  }

  function findProgressContainers() {
    const matches = new Set();

    const byId = document.getElementById("progress");
    if (byId) matches.add(byId);

    document.querySelectorAll("section, div, article, aside").forEach((el) => {
      const idOrClass = `${el.id || ""} ${el.className || ""}`.toLowerCase();
      if (idOrClass.includes("progress")) {
        matches.add(el);
      }
    });

    document.querySelectorAll("h1, h2, h3").forEach((heading) => {
      if ((heading.textContent || "").trim() === "إنجازاتي") {
        const container = heading.closest("section, div, article");
        if (container) matches.add(container);
      }
    });

    return Array.from(matches);
  }

  function syncProgressVisibility() {
    const loggedIn = isLoggedIn();
    const targets = findProgressContainers();

    targets.forEach((el) => {
      // تجنب إخفاء حاوية رئيسية تضم عدة أقسام مستقلة إذا كانت تحتوي على أقسام أخرى
      const containsOtherSections = el.querySelectorAll("section").length > 1;
      if (containsOtherSections) return;

      if (loggedIn) {
        el.style.removeProperty("display");
        el.setAttribute("data-hidden-guest", "0");
      } else {
        el.style.setProperty("display", "none", "important");
        el.setAttribute("data-hidden-guest", "1");
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncProgressVisibility);
  } else {
    syncProgressVisibility();
  }

  window.addEventListener("hashchange", function () {
    setTimeout(syncProgressVisibility, 20);
  });

  document.addEventListener("click", function () {
    setTimeout(syncProgressVisibility, 60);
  });

  document.addEventListener("submit", function () {
    setTimeout(syncProgressVisibility, 120);
  });
})();
(function requireLoginForProgressTab() {
  const SESSION_KEY = "cyber_platform_session_v1";

  function hasActiveAccount() {
    try {
      const session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      return Boolean(session && (session.email || session.name || session.username));
    } catch (_) {
      return false;
    }
  }

  function openAuthModalIfExists() {
    const modal =
      document.getElementById("auth-modal") ||
      document.querySelector('[id*="auth"], [class*="auth-modal"], [class*="login-modal"]');

    if (modal) {
      modal.style.setProperty("display", "flex", "important");
      modal.classList.add("open", "active", "show");
      modal.removeAttribute("hidden");
      return;
    }

    // في حال لم يوجد مودال جاهز بالـ ID، نضغط على زر «تسجيل دخول / حساب جديد» في الصفحة
    const loginTrigger = Array.from(document.querySelectorAll("a, button")).find((el) => {
      const t = (el.textContent || "").replace(/\s+/g, " ").trim();
      return t.includes("تسجيل دخول") || t.includes("حساب جديد");
    });

    if (loginTrigger) {
      loginTrigger.click();
    }
  }

  function hideProgressWhenLoggedOut() {
    const progressEl =
      document.getElementById("progress") ||
      document.querySelector('[data-section="progress"], [data-tab="progress"]');

    if (progressEl && progressEl.querySelectorAll("section").length <= 1) {
      progressEl.style.setProperty("display", "none", "important");
    }
  }

  function guardProgressAccess(e) {
    if (hasActiveAccount()) return;

    if (e) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }

    hideProgressWhenLoggedOut();
    openAuthModalIfExists();
  }

  document.addEventListener(
    "click",
    function (e) {
      const linkOrBtn = e.target.closest("a, button");
      if (!linkOrBtn) return;

      const text = (linkOrBtn.textContent || "").trim();
      const href = (linkOrBtn.getAttribute("href") || "").trim();

      if (text === "إنجازاتي" || href === "#progress" || href.endsWith("#progress")) {
        guardProgressAccess(e);
      }
    },
    true
  );

  window.addEventListener("hashchange", function () {
    if (window.location.hash === "#progress" && !hasActiveAccount()) {
      hideProgressWhenLoggedOut();
      openAuthModalIfExists();
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    if (window.location.hash === "#progress" && !hasActiveAccount()) {
      hideProgressWhenLoggedOut();
      openAuthModalIfExists();
    }
  });
})();