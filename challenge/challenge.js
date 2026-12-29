/*
 * تحدي Patentina: 5 exam questions, playable in the browser without an account.
 *
 * Links
 *   /challenge/                      a set this visitor has not played yet
 *   /challenge/?s=3                  set 3 (use this in a reel about that set)
 *   /challenge/?s=3#4-32-Ahmed       a friend's challenge: 4/5 in 32 seconds, from Ahmed
 * The friend's result and name stay in the #fragment, so they never reach a server.
 * Not under /sfida/, because the installed app opens every /sfida/ link itself.
 */
(() => {
  const SETS = window.PATENTINA_SETS;
  const ENDPOINT = "https://iqtdjkmtvyfmpiirvqnn.supabase.co/functions/v1/free-library";
  const PLAYED = "patentina_challenge_played";
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const views = ["intro", "play", "result"].map((id) => document.getElementById(id));
  const ar = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const cleanName = (n) => Array.from(n.replace(/[\p{C}\s]+/gu, " ").trim()).slice(0, 16).join("").trim();

  // ---- anonymous totals only: no cookie, no person id (same rules as the library)
  const SOURCES = ["tiktok", "instagram", "facebook", "messenger", "whatsapp", "youtube"];
  const src = (params.get("utm_source") || "").toLowerCase();
  const tags = { source: !src ? "direct" : SOURCES.includes(src) ? src : "other" };
  for (const key of ["utm_medium", "utm_campaign", "utm_content"]) {
    const v = params.get(key)?.toLowerCase();
    if (v && /^[a-z][a-z0-9_-]{0,39}$/.test(v) && !/\d{7}/.test(v)) tags[key] = v;
  }
  const quiet = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1" || location.hostname !== "patentina.it";
  function track(event, detail) {
    if (quiet) return;
    try {
      fetch(ENDPOINT, {
        method: "POST", keepalive: true, credentials: "omit", referrerPolicy: "no-referrer",
        body: JSON.stringify({ event, book: "", ...tags, utm_term: detail, id: crypto.randomUUID() }),
      }).catch(() => {});
    } catch { /* counting must never break the game */ }
  }

  // ---- which set, and who is challenging
  const played = () => { try { return JSON.parse(localStorage.getItem(PLAYED)) || []; } catch { return []; } };
  function remember(n) {
    try { localStorage.setItem(PLAYED, JSON.stringify([...new Set([...played(), n])])); } catch { /* private mode */ }
  }
  function freshSet(not) {
    const all = SETS.map((_, i) => i + 1).filter((n) => n !== not);
    const done = played();
    const open = all.filter((n) => !done.includes(n));
    const from = open.length ? open : all;
    return from[Math.floor(Math.random() * from.length)];
  }
  const asked = Number(params.get("s"));
  const validSet = Number.isInteger(asked) && asked >= 1 && asked <= SETS.length;
  let set = validSet ? asked : freshSet();
  let rival = null;
  if (validSet) {
    const m = location.hash.match(/^#([0-5])-(\d{1,4})(?:-(.*))?$/);
    if (m) {
      let name = "";
      try { name = cleanName(decodeURIComponent(m[3] || "")); } catch { /* broken link: play without a name */ }
      rival = { score: Number(m[1]), seconds: Number(m[2]), name };
    }
  }

  // ---- the quiz, built like the app's own quiz screen (src/app/components/QuizModule.tsx, Arabic, dark mode)
  const svg = (d, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICON = {
    arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    volume: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',
    square: '<rect width="18" height="18" x="3" y="3" rx="2"/>',
    languages: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
    book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M15.8 9.2a2.5 2.5 0 0 0-3.5 0l-.3.4-.35-.3a2.42 2.42 0 1 0-3.2 3.6l3.6 3.5 3.6-3.5c1.2-1.2 1.1-2.7.2-3.7"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    alert: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>',
    again: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  };
  const icon = (name, cls) => svg(ICON[name], cls);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /** Italian words inside an Arabic line keep their own direction. */
  const bidi = (s) => esc(s).replace(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9'’ .…/-]*[A-Za-zÀ-ÿ0-9…]|[A-Za-zÀ-ÿ]/g, (m) => `<bdi dir="ltr">${m}</bdi>`);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tap = () => { try { navigator.vibrate?.(8); } catch { /* not on this phone */ } };
  // ---- the visitor's country decides the Arabic: Egyptian is in the page, the others are fetched when chosen
  const COUNTRY = "patentina_country";
  const DIALECTS = { ma: "ar-MA", tn: "ar-TN", dz: "ar-DZ", sy: "ar-SY" };
  /** These dialects have their own recordings; the others are read by the Egyptian voice. */
  const VOICED = ["sy"];
  let dialect = null;
  /** An Egyptian text of this page in the chosen dialect. */
  const T = (text, values = {}) => (dialect?.t[text] ?? text).replace(/\{(\w+)\}/g, (_, k) => values[k]);
  /** The meaning of a word in the chosen dialect. */
  const wordIn = (meaning) => dialect?.w[meaning] ?? meaning;
  /** [translation, explanation] of a question in the chosen dialect. */
  const inArabic = (q) => dialect?.q[q.id] ?? [q.ar, q.exAr];
  const lined = (recordings) => recordings.map((name) => ["", name]);
  function speakLike(code, texts) {
    dialect = texts && { code, ...texts };
    for (const el of document.querySelectorAll("[data-t]")) el.textContent = T((el.dataset.t ||= el.textContent));
    for (const id of ["play", "result", "ask", "buddy", "theory"]) document.getElementById(id).lang = DIALECTS[code] || "ar-EG";
  }

  const app = $("#play"), scroller = $("[data-scroll]");

  let index = 0, answers = [], elapsed = 0, startedAt = 0, ticker = 0, finished = false;
  let translated = true, hinted = false;
  try { hinted = localStorage.getItem("patentina_word_hint") === "1"; } catch { /* private mode */ }
  const questions = () => SETS[set - 1];
  const right = (i) => answers[i] === questions()[i].ok;
  /** Answered, or handed in empty: the right answer may be shown. */
  const known = (i) => finished || answers[i] !== undefined;
  const score = () => questions().filter((_, i) => right(i)).length;
  const blanks = () => questions().filter((_, i) => answers[i] === undefined).length;
  const show = (id) => {
    for (const v of views) v.hidden = v.id !== id;
    document.documentElement.classList.toggle("playing", id === "play");
    if (id !== "play") scrollTo(0, 0);
  };
  const seconds = () => Math.min(5999, Math.round((elapsed + (startedAt ? performance.now() - startedAt : 0)) / 1000));
  const paintClock = () => { $("[data-clock]").textContent = clock(seconds()); };
  // The clock only runs while a question is open, so reading the explanation costs nothing.
  function runClock(on) {
    if (startedAt) elapsed += performance.now() - startedAt;
    startedAt = on ? performance.now() : 0;
    clearInterval(ticker);
    if (on) ticker = setInterval(paintClock, 250);
    paintClock();
  }

  // ---- one voice at a time: Italian from the phone, Arabic from the app's recordings
  const audioBase = window.PATENTINA_VOICE;
  const synth = "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function" ? speechSynthesis : null;
  let voice = null;
  function hush() {
    const old = voice;
    voice = null;
    if (!old) return;
    old.stop?.();
    old.paint(false);
    old.section?.(null);
  }
  /** lines: [section, text or recording]. The button that started it stops it. */
  function speak(button, lang, lines, { paint, section, problem }) {
    const again = voice?.button === button;
    hush();
    problem?.("");
    if (again || !lines.length) return;
    const mine = voice = { button, paint, section };
    paint(true);
    const fail = () => { if (voice !== mine) return; hush(); problem?.(T("الصوت مش متاح دلوقتي. جرّب تاني.")); };
    // One player for all lines: a phone lets a page go on playing only the player that was tapped.
    const player = lang === "ar" ? new Audio() : null;
    const next = (i) => {
      if (voice !== mine) return;
      if (i >= lines.length) { hush(); return; }
      const [part, line] = lines[i];
      section?.(part);
      if (player) {
        player.onended = () => next(i + 1);
        player.onerror = fail;
        player.src = /\.mp3$/.test(line) ? `/challenge/audio/${line}` : `${audioBase}/${line}.mp3`;
        player.play().catch(fail);
        return;
      }
      const say = new SpeechSynthesisUtterance(line);
      const it = synth.getVoices().find((v) => /^it\b/i.test(v.lang.replace("_", "-")));
      say.lang = "it-IT";
      if (it) say.voice = it;
      say.rate = 0.9;
      say.onend = () => next(i + 1);
      say.onerror = fail;
      mine.keep = say; // some browsers drop an utterance nobody holds, and its end is never reported
      synth.speak(say);
    };
    mine.stop = () => {
      if (player) { player.onended = player.onerror = null; player.pause(); player.removeAttribute("src"); }
      else { if (mine.keep) mine.keep.onend = mine.keep.onerror = null; synth.cancel(); }
    };
    if (!player && !synth) { fail(); return; }
    next(0);
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) hush(); });
  addEventListener("pagehide", hush);

  /** The app's "Italiano / بالمصري" pair. */
  function listenPair(box, it, arabic, { wide = false, section } = {}) {
    box.innerHTML = `<div class="listen${wide ? " wide" : ""}"></div><p class="voice-note" role="status" hidden></p>`;
    const note = box.lastChild;
    const problem = (text) => { note.textContent = text; note.hidden = !text; };
    const add = (lang, lines) => {
      if (!lines.length || (lang === "it" && !synth)) return;
      const b = document.createElement("button");
      b.type = "button";
      b.lang = lang === "it" ? "it" : dialect?.a ? DIALECTS[dialect.code] : "ar-EG";
      const paint = (on) => {
        b.setAttribute("aria-pressed", String(on));
        b.setAttribute("aria-label", T(on ? "وقّف القراءة" : lang === "it" ? "اسمع بالإيطالي" : "اسمع بالمصري"));
        b.innerHTML = icon(on ? "square" : "volume", on ? "on-square" : "") + `<span>${lang === "it" ? (on ? "Stop" : "Italiano") : T(on ? "وقّف" : "بالمصري")}</span>`;
      };
      paint(false);
      b.addEventListener("click", () => { tap(); speak(b, lang, lines, { paint, section, problem }); });
      box.firstChild.append(b);
    };
    add("it", it);
    add("ar", arabic);
  }

  // ---- sheets and dialogs
  function openSheet(dialog) {
    hush();
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }
  function closeSheet(dialog) {
    hush();
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }
  for (const id of ["theory", "buddy", "ask"]) {
    const dialog = document.getElementById(id);
    dialog.addEventListener("close", hush);
    // A tap outside the sheet closes it.
    dialog.addEventListener("click", (e) => { if (e.target === dialog && e.clientY < dialog.getBoundingClientRect().top) closeSheet(dialog); });
    // So does pulling it down by its top.
    let from = null;
    dialog.addEventListener("pointerdown", (e) => { from = e.target.closest(".grip, .sb-head, .th-top") && !e.target.closest("button") ? e.clientY : null; });
    dialog.addEventListener("pointermove", (e) => { if (from !== null) dialog.style.transform = `translateY(${Math.max(0, e.clientY - from)}px)`; });
    for (const type of ["pointerup", "pointercancel"]) dialog.addEventListener(type, (e) => {
      if (from === null) return;
      const far = e.clientY - from > 90;
      from = null;
      dialog.style.transform = "";
      if (far && type === "pointerup") closeSheet(dialog);
    });
  }
  function ask(title, text, buttons) {
    const dialog = $("#ask");
    $("[data-ask-title]").textContent = title;
    $("[data-ask-text]").textContent = text;
    $("[data-ask-buttons]").replaceChildren(...buttons.map(([label, run]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", () => { closeSheet(dialog); run?.(); });
      return b;
    }));
    openSheet(dialog);
  }
  const files = new Map();
  /** Explanations are fetched when somebody opens them; a failed load can be tried again. */
  function load(url) {
    if (!files.has(url)) files.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { files.delete(url); throw e; }));
    return files.get(url);
  }
  let figures;
  const loadFigures = () => (figures ??= new Promise((done, fail) => {
    const s = document.createElement("script");
    s.src = "/challenge/figures.js";
    s.onload = () => done(window.PATENTINA_FIGURES);
    s.onerror = () => { figures = undefined; s.remove(); fail(new Error("figures")); };
    document.head.append(s);
  }));
  function sheetMessage(dialog, text, retry) {
    dialog.innerHTML = `<div class="grip"></div><div class="sheet-load"><p>${text}</p></div><div class="th-foot"><button type="button">${T(retry ? "جرّب تاني" : "ارجع للاختبار")}</button></div>`;
    dialog.querySelector("button").addEventListener("click", retry || (() => closeSheet(dialog)));
  }

  async function openTheory(q) {
    const dialog = $("#theory");
    sheetMessage(dialog, T("ثانية واحدة…"));
    if (!dialog.open) openSheet(dialog);
    let page, lines;
    try { [page, lines] = await Promise.all([load(`/challenge/theory/${q.t}.json`), dialect && load(`/challenge/dialects/${dialect.code}-theory.json?v=1`)]); }
    catch { sheetMessage(dialog, T("الشرح ما فتحش. شوف الإنترنت وجرّب تاني."), () => openTheory(q)); return; }
    if (!dialog.open) return;
    dialog.innerHTML = `<div class="grip"></div>
      <div class="th-top"><button type="button" class="back">${icon("arrowLeft")}<span dir="rtl">${T("ارجع للاختبار")}</span></button></div>
      <div class="th-body">${page.html}</div>
      <div class="th-foot"><button type="button">${icon("check")}<span dir="rtl">${T("ارجع للاختبار")}</span></button></div>`;
    if (lines) for (const el of dialog.querySelectorAll(".th-body :is(h1, h2, h3, p, .tp-badge, .lbl > b)")) {
      const text = lines[el.textContent.trim()];
      if (text) el.innerHTML = el.matches(".tp-badge") ? esc(text).replace(/\d+/, "<b>$&</b>") : bidi(text).replaceAll("<bdi ", '<bdi class="tp-it" ');
    }
    for (const b of dialog.querySelectorAll(".back, .th-foot button")) b.addEventListener("click", () => { tap(); closeSheet(dialog); });
    listenPair(dialog.querySelector("[data-theory-voice]"), page.say, dialect?.a?.theory[q.t] ?? page.v, {
      wide: true,
      section: (name) => {
        for (const el of dialog.querySelectorAll("[data-voice-section]")) {
          const on = el.dataset.voiceSection === name;
          if (on && !el.classList.contains("tp-reading")) el.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
          el.classList.toggle("tp-reading", on);
        }
      },
    });
    dialog.querySelector(".back").focus({ preventScroll: true });
  }

  // ---- Spiegami
  const FACE = (n) => `<svg width="${n}" height="${n}" viewBox="0 0 40 40" class="sb-avatar" style="flex:none" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="url(#sb-g)"/><ellipse cx="14.5" cy="17.5" rx="2.2" ry="2.8" fill="#fff"/><ellipse cx="25.5" cy="17.5" rx="2.2" ry="2.8" fill="#fff"/><circle cx="15" cy="18.2" r="1.15" fill="#1e293b"/><circle cx="26" cy="18.2" r="1.15" fill="#1e293b"/><path d="M13.5 24.5q6.5 5.5 13 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="10.5" cy="23.5" r="1.6" fill="#ffb27d" opacity=".8"/><circle cx="29.5" cy="23.5" r="1.6" fill="#ffb27d" opacity=".8"/><rect x="27" y="2" width="11" height="11" rx="2.5" fill="#fff"/><text x="32.5" y="11" text-anchor="middle" font-size="9" font-weight="900" fill="#ff5100" font-family="system-ui,sans-serif">P</text></svg>`;
  /** One of the app's animated drawings; it runs only while it is on screen. */
  async function drawFigure(box, id, captions) {
    try {
      const F = await loadFigures(), scene = F.get(id);
      box.innerHTML = `<svg viewBox="0 0 ${F.VIEW_W} ${F.VIEW_H}" direction="ltr" style="display:block;width:100%;aspect-ratio:338/200" role="img" aria-label="${T("رسم متحرك")}">${F.DEFS}<rect width="${F.VIEW_W}" height="${F.VIEW_H}" fill="#111b2e"/><g id="tf-all">${captions ? scene.svg.replace(/>([^<>]+)</g, (all, text) => (captions[text] ? `>${captions[text]}<` : all)) : scene.svg}</g><rect width="${F.VIEW_W}" height="${F.VIEW_H}" fill="url(#tf-vignette)" pointer-events="none"/></svg>`;
      const root = box.firstChild, kit = F.createKit(root);
      if (calm) { scene.render(scene.still ?? scene.duration * 0.6, kit); return; }
      const from = performance.now() - 350;
      const frame = (now) => {
        if (!root.isConnected || !$("#buddy").open) return;
        if (!document.hidden) {
          const t = ((now - from) / 1000) % scene.duration;
          scene.render(t, kit);
          kit.op("tf-all", F.win(t, 0, scene.duration, 0.35, 0.35));
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    } catch { box.remove(); }
  }
  async function openBuddy(q, i) {
    const dialog = $("#buddy");
    sheetMessage(dialog, T("ثانية واحدة…"));
    if (!dialog.open) openSheet(dialog);
    let chat, fig, mine, captions;
    try { chat = await load(`/challenge/more/${q.id}.json`); fig = q.t && (await load(`/challenge/theory/${q.t}.json`)).fig; if (dialect) { const all = await load(`/challenge/dialects/${dialect.code}-chat.json?v=2`); mine = all[q.id]; captions = all.f; } }
    catch { sheetMessage(dialog, T("صاحبك مش بيرد. شوف الإنترنت وجرّب تاني."), () => openBuddy(q, i)); return; }
    if (!dialog.open) return;
    const open = known(i);
    const why = open && (right(i) ? chat.good : chat.bad);
    const chips = chat.chips.slice();
    if (why) chips.splice(chat.whyAt, 0, why);
    const straight = open && chat.opens;
    let used = new Set(straight ? ["why", "ask"] : []);
    dialog.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><linearGradient id="sb-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a3d"/><stop offset="1" stop-color="#ff5100"/></linearGradient></svg>
      <div class="sb-head"><div class="sb-grip"></div><div class="sb-bar" dir="ltr">${FACE(40)}<div><p class="sb-title"><span lang="it">Il tuo amico</span> <span class="sb-dot">·</span> <span dir="rtl" class="sb-ar-inline">${T("صاحبك")}</span></p><p class="sb-topic" lang="it">${esc(chat.topic)}</p></div><button type="button" class="sb-close" aria-label="${T("اقفل")}">${icon("x")}</button></div></div>
      <div class="sb-thread" dir="ltr" aria-live="polite"></div><div class="sb-foot" dir="ltr"></div>`;
    const thread = dialog.querySelector(".sb-thread"), foot = dialog.querySelector(".sb-foot");
    dialog.querySelector(".sb-close").addEventListener("click", () => { tap(); closeSheet(dialog); });
    const row = (cls, html) => { const el = document.createElement("div"); el.className = `sb-row ${cls}`; el.innerHTML = html; thread.append(el); return el; };
    function answerRow(r, key) {
      const st = r.st, [says, truth, pic] = st ? mine?.st ?? [st.says, st.truth, st.pic] : [];
      const text = st
        ? `<div class="sb-statement"><div dir="rtl"><p class="sb-says"><b>${T("السؤال بيقول:")}</b> ${bidi(says)}</p><p class="sb-truth ${st.correct ? "sb-true" : "sb-false"}">${bidi(truth)}</p><p class="sb-pic">${bidi(pic)}</p></div>${st.fix ? `<p class="sb-it sb-fix" lang="it"><b>Frase corretta:</b> ${esc(st.fix)}</p>` : ""}</div>`
        : `<div class="sb-text sb-ar-first"><p class="sb-ar" dir="rtl">${bidi(mine?.[key] ?? r.ar)}</p><p class="sb-it" lang="it">${esc(r.it)}</p></div>`;
      const words = r.words ? `<ul class="sb-words">${r.words.map(([a, b]) => `<li><b lang="it">${esc(a)}</b><span dir="rtl">${bidi(wordIn(b))}</span></li>`).join("")}</ul>` : "";
      const el = row("sb-row-buddy", `${FACE(28)}<div class="sb-bubble sb-buddy">${r.fig ? `<div class="sb-figure${r.fig === "q" ? " sb-figure-img" : ""}"></div>` : ""}${text}${words}<div class="sb-voice"></div></div>`);
      const box = el.querySelector(".sb-figure");
      if (r.fig === "q") box.innerHTML = `<img src="/challenge/img/${q.img[0]}" width="${q.img[1]}" height="${q.img[2]}" alt="${T("صورة السؤال")}">`;
      else if (box) drawFigure(box, fig, captions);
      listenPair(el.querySelector(".sb-voice"), r.say ? [["", r.say]] : [], lined(dialect?.a?.chat[q.id][key] ?? r.v));
      return el;
    }
    function paintChips() {
      const open = chips.filter((c) => !used.has(c.id)).slice(0, 4);
      foot.innerHTML = open.length ? '<div class="sb-chips"></div>' : `<button type="button" class="sb-again">${icon("again")}<span dir="rtl">${T("شوف الأسئلة تاني")}</span></button>`;
      if (!open.length) { foot.firstChild.addEventListener("click", () => { used = new Set(); paintChips(); }); return; }
      for (const c of open) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "sb-chip";
        b.innerHTML = `<span lang="it">${esc(c.it)}</span><span dir="rtl" class="sb-chip-ar">${esc(T(c.ar))}</span>`;
        b.addEventListener("click", () => {
          tap();
          hush();
          row("sb-row-user", `<div class="sb-bubble sb-user"><span class="sb-user-it" lang="it">${esc(c.it)}</span><span class="sb-user-ar" dir="rtl">${esc(T(c.ar))}</span></div>`);
          const el = answerRow(c.r, c === why ? (right(i) ? "good" : "bad") : c.id);
          used.add(c.id);
          paintChips();
          thread.scrollTo({ top: thread.scrollTop + el.getBoundingClientRect().top - thread.getBoundingClientRect().top - 12, behavior: calm ? "auto" : "smooth" });
        });
        foot.firstChild.append(b);
      }
    }
    answerRow(...(straight ? [why.r, right(i) ? "good" : "bad"] : open ? [chat.hi2, "hi2"] : [chat.hi, "hi"]));
    paintChips();
    dialog.querySelector(".sb-close").focus({ preventScroll: true });
  }

  // ---- the first screen
  if (rival) {
    const title = $("[data-title]");
    if (rival.name) {
      const who = document.createElement("bdi");
      who.textContent = rival.name;
      title.replaceChildren(who, " بيتحدّاك!");
    } else title.textContent = "صاحبك بيتحدّاك!";
    $("[data-rival-score]").textContent = `${rival.score}/5`;
    $("[data-rival-time]").textContent = clock(rival.seconds);
    $("[data-rival]").hidden = false;
    $("[data-lead]").textContent = "نفس الـ ٥ أسئلة، والترجمة بلهجة بلدك. تقدر تكسب؟";
  }
  track("challenge_view", rival ? "friend" : "new");

  // ---- the question card
  function paintHead() {
    const all = questions();
    $("[data-quiz]").textContent = `Quiz ${set}`;
    $("[data-answered]").textContent = T("{n} إجابات", { n: `${all.length - blanks()}/${all.length}` });
    $("[data-count]").innerHTML = T("السؤال <b>{n}</b> من {all}", { n: index + 1, all: all.length });
    $("[data-nums]").innerHTML = all.map((_, i) => {
      const state = answers[i] === undefined ? "" : right(i) ? "ok" : "ko";
      return `<button type="button" class="${state}" data-go="${i}"${i === index ? ' aria-current="step"' : ""} aria-label="السؤال ${i + 1}، ${T(state === "ok" ? "إجابة صح" : state ? "إجابة غلط" : "لسه من غير إجابة")}"><i>${i + 1}</i></button>`;
    }).join("");
  }
  function paintFoot(fresh) {
    const q = questions()[index], given = answers[index];
    const box = $("[data-answers]");
    box.classList.toggle("fresh", !!fresh);
    box.innerHTML = [true, false].map((v) => {
      const isRight = q.ok === v;
      const state = !known(index) ? "" : given === undefined ? (isRight ? " right" : " off") : isRight ? ` right${given !== v ? " late" : ""}` : given === v ? " wrong" : " off";
      return `<button type="button" class="quiz-answer ${v ? "vero" : "falso"}${state}" data-answer="${v ? 1 : 0}"${known(index) ? " disabled" : ""}>${icon((known(index) ? isRight : v) ? "check" : "x")}${v ? "VERO" : "FALSO"}</button>`;
    }).join("");
    const prev = $("[data-prev]"), next = $("[data-next]"), last = index === questions().length - 1;
    prev.disabled = index === 0;
    prev.innerHTML = `${icon("left")}<span>${T("اللي قبله")}</span>`;
    next.className = last ? "send" : known(index) ? "go" : "";
    next.innerHTML = last ? `${icon("sparkles")}<span>${T(finished ? "ارجع لنتيجتك" : "سلّم الاختبار")}</span>` : `<span>${T("اللي بعده")}</span>${icon("right")}`;
  }
  function paintCard(direction) {
    const q = questions()[index];
    hush();
    scroller.innerHTML = `<div class="quiz-card${direction && !calm ? " in" : ""}" style="--from:${direction * 300}px">
      ${q.img ? `<div class="quiz-figure"><img src="/challenge/img/${q.img[0]}" width="${q.img[1]}" height="${q.img[2]}" alt="صورة السؤال"></div>` : ""}
      <div class="quiz-pin"><p class="quiz-text" lang="it" dir="ltr" data-it>${q.w.map((w, i) => (w[1] ? `<span role="button" tabindex="0" aria-expanded="false" data-word="${i}"${w.length > 2 ? ' class="term"' : ""}>${esc(w[0])}</span>` : esc(w[0]))).join("")}</p>
        <p class="quiz-hint" data-hint${hinted ? " hidden" : ""}>${T("دوس على أي كلمة تعرف معناها.")}</p>
        <div data-meaning></div>
        <p class="quiz-tr" data-ar${translated ? "" : " hidden"}>${bidi(inArabic(q)[0])}</p></div>
      <div class="quiz-tools">
        <div data-listen><button type="button" class="pill p-listen" aria-haspopup="menu"></button></div>
        <div><button type="button" class="pill p-tr" data-translate aria-expanded="${translated}">${icon("languages")}<span lang="it">Traduci</span></button></div>
        <div><button type="button" class="pill p-th" data-theory aria-haspopup="dialog">${icon("book")}<span>${T("النظرية")}</span></button></div>
        <div><button type="button" class="pill p-sp" data-buddy aria-haspopup="dialog">${icon("chat")}<span>${T("اشرحلي")}</span></button></div>
      </div>
      <p class="voice-note" role="status" data-voice-note hidden></p>
      <div data-fb></div>
      <div class="report"><a href="mailto:support@patentina.it?subject=${encodeURIComponent(`Domanda ${q.id} (sfida)`)}" aria-label="${T("بلّغ عن مشكلة في السؤال")}"><span>${icon("flag")}بلغ</span></a></div>
    </div>`;
    scroller.scrollTop = 0;
    paintListen();
    paintFeedback();
    fitFigure();
  }
  /** As in the app: the figure gives way first, so the whole question fits above the answers. */
  function fitFigure() {
    const figure = scroller.querySelector(".quiz-figure");
    if (!figure || known(index)) return;
    const card = figure.parentElement, tools = card.querySelector(".quiz-tools"), box = getComputedStyle(card);
    const room = scroller.clientHeight;
    const padding = parseFloat(box.paddingTop) + parseFloat(box.paddingBottom) + 2;
    const others = tools.offsetTop + tools.offsetHeight - figure.offsetTop - figure.offsetHeight + padding;
    const max = Math.min(208, room - padding);
    figure.style.setProperty("--figure-max", `${Math.round(Math.min(max, Math.max(Math.min(96, room / 4), room - others)))}px`);
  }
  addEventListener("resize", () => { if (!app.hidden) fitFigure(); });

  function paintListen(on) {
    const b = scroller.querySelector(".p-listen");
    if (b) b.innerHTML = icon(on ? "square" : "volume", on ? "on-square" : "") + `<span>${T(on ? "وقّف" : "اسمع")}</span>`;
  }
  function closeMenu() { scroller.querySelector(".menu")?.remove(); }
  function listen(button) {
    if (voice?.button === button) { hush(); return; }
    if (scroller.querySelector(".menu")) { closeMenu(); return; }
    const q = questions()[index];
    const note = scroller.querySelector("[data-voice-note]");
    const play = (lang) => speak(button, lang, lang === "it" ? [["", q.it]] : lined(dialect?.a?.q[q.id][0] ?? q.vq), { paint: paintListen, problem: (t) => { note.textContent = t; note.hidden = !t; } });
    if (!synth) { play("ar"); return; }
    const menu = document.createElement("div");
    menu.className = "menu";
    menu.setAttribute("role", "menu");
    menu.innerHTML = `<button type="button" role="menuitem">${icon("volume")}<span lang="it">Italiano</span></button><button type="button" role="menuitem">${icon("volume")}<span>${T("بالمصري")}</span></button>`;
    if (scroller.getBoundingClientRect().bottom - button.getBoundingClientRect().bottom < 124) menu.classList.add("up");
    [...menu.children].forEach((b, i) => b.addEventListener("click", () => { tap(); closeMenu(); button.focus(); play(i ? "ar" : "it"); }));
    button.after(menu);
  }
  document.addEventListener("click", (e) => { if (!e.target.closest("[data-listen]")) closeMenu(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  function openWord(el) {
    const box = scroller.querySelector("[data-meaning]"), open = el?.getAttribute("aria-expanded") === "false";
    hush();
    for (const w of scroller.querySelectorAll("[data-word]")) w.setAttribute("aria-expanded", "false");
    box.replaceChildren();
    if (!open) { fitFigure(); return; }
    const [text, meaning, sound, parts] = questions()[index].w[el.dataset.word];
    el.setAttribute("aria-expanded", "true");
    hinted = true;
    scroller.querySelector("[data-hint]").hidden = true;
    try { localStorage.setItem("patentina_word_hint", "1"); } catch { /* private mode */ }
    box.innerHTML = `<section class="w-card"><header><h3 lang="it">${esc(text)}</h3><button type="button" aria-label="${T("اقفل معنى الكلمة")}">${icon("x")}</button></header><p>${bidi(wordIn(meaning))}</p>${parts?.length ? `<dl>${parts.map(([a, b]) => `<div><dt lang="it" dir="ltr">${esc(a)}</dt><dd>${bidi(wordIn(b))}</dd></div>`).join("")}</dl>` : ""}<div data-sound></div></section>`;
    listenPair(box.querySelector("[data-sound]"), [["", text]], lined(sound ? dialect?.a?.w[meaning] ?? [sound] : []));
    box.querySelector(".listen").className = "w-row";
    box.querySelector("header button").addEventListener("click", () => { openWord(null); el.focus({ preventScroll: true }); });
    fitFigure();
    const pin = scroller.querySelector(".quiz-pin.pinned");
    if (pin) pin.scrollTop = box.offsetTop - pin.offsetTop;
  }

  function paintFeedback(fresh) {
    const q = questions()[index], given = answers[index], box = scroller.querySelector("[data-fb]");
    if (!known(index)) return;
    const good = right(index);
    scroller.querySelector(".quiz-pin").classList.add("pinned");
    box.innerHTML = `<div class="quiz-fb${good ? "" : " bad"}" data-feedback><div class="fb-head"><i>${icon(good ? "check" : "alert")}</i><span role="status" data-verdict>${T(good ? "إجابة صح" : given === undefined ? "ما جاوبتش السؤال ده" : "إجابة غلط")}</span></div>${good ? "" : `<p class="fb-right" dir="ltr"><span dir="rtl">${T("الإجابة الصح:")} <bdi lang="it" data-right>${q.ok ? "VERO" : "FALSO"}</bdi></span></p><p class="fb-it" lang="it" dir="ltr">${esc(q.ex)}</p><p class="fb-ar">${bidi(inArabic(q)[1])}</p><div data-read></div>`}</div>`;
    if (!good) listenPair(box.querySelector("[data-read]"), [["", q.ex]], lined(dialect?.a?.q[q.id][1] ?? q.va));
    if (!fresh) return;
    const fb = box.firstChild, pin = scroller.querySelector(".quiz-pin");
    const covered = (getComputedStyle(pin).position === "sticky" ? pin.offsetHeight : 0) + 8;
    fb.style.scrollMarginTop = `${covered}px`;
    // A long explanation starts at its first line.
    fb.scrollIntoView({ block: fb.offsetHeight + covered > scroller.clientHeight ? "start" : "nearest", behavior: calm ? "auto" : "smooth" });
  }

  function go(to) {
    const direction = Math.sign(to - index);
    index = to;
    runClock(!known(index));
    paintHead();
    paintCard(direction);
    paintFoot();
    if (direction) $("[data-count]").focus({ preventScroll: true });
  }
  function start() {
    if (!answers.length || finished) {
      index = elapsed = startedAt = 0;
      answers = [];
      finished = false;
      for (const q of questions()) if (q.img) new Image().src = `/challenge/img/${q.img[0]}`;
      track("challenge_start", `set-${set}`);
    }
    show("play");
    go(index);
    $("[data-count]").focus({ preventScroll: true });
  }
  function answer(value) {
    if (known(index)) return;
    tap();
    hush();
    openWord(null);
    answers[index] = value;
    runClock(false);
    paintHead();
    paintFeedback(true);
    paintFoot(true);
    $("[data-next]").focus({ preventScroll: true });
  }
  const blankWords = (n) => T(n === 1 ? "لسه فيه سؤال واحد فاضي" : n === 2 ? "لسه فيه سؤالين فاضيين" : "لسه فيه {n} أسئلة فاضية", { n });
  function submit() {
    const left = blanks();
    if (!left) { finish(); return; }
    ask(blankWords(left), T("السؤال الفاضي بيتحسب غلطة."), [
      [T("كمّل الأسئلة الفاضية"), () => go(questions().findIndex((_, i) => answers[i] === undefined))],
      [T("سلّم كده"), finish],
    ]);
  }
  function leave() {
    hush();
    if (finished) { show("result"); return; }
    const out = () => { runClock(false); show("intro"); $("[data-start]").hidden = !answers.length; $("[data-start]").textContent = T("كمّل التحدي"); };
    if (!answers.length) { out(); return; }
    ask(T("عايز تخرج من الاختبار؟"), T("إجاباتك مستنياك هنا طول ما الصفحة مفتوحة."), [[T("كمّل الاختبار")], [T("اخرج وكمّل بعدين"), out]]);
  }

  function finish() {
    hush();
    runClock(false);
    finished = true;
    remember(set);
    const time = seconds(), points = score();
    $("[data-points]").textContent = points;
    $("[data-time]").textContent = clock(time);
    const lines = [
      ["الأسئلة دي خدعتك كلها!", "ولا يهمك، دي أسئلة فخاخ. شوف صاحبك هيعمل إيه."],
      ["محتاج مراجعة قبل الامتحان", "شوف صاحبك هيعمل أحسن منك ولا لأ."],
      ["مش بطّال، بس الفخاخ مسكتك", "شوف صاحبك هيعمل أحسن منك ولا لأ."],
      ["كويس! قرّبت", "شوف صاحبك يقدر يعدّيك ولا لأ."],
      ["جامد! غلطة واحدة بس", "شوف صاحبك يقدر يعدّيك ولا لأ."],
      ["سواق بجد! ولا غلطة", "ابعتها لصاحبك اللي فاكر نفسه سواق."],
    ];
    let [headline, sub] = lines[points].map((l) => T(l));
    let outcome = T("نتيجتك");
    if (rival) {
      const diff = points - rival.score || rival.seconds - time;
      const name = rival.name || T("صاحبك");
      outcome = T(diff > 0 ? "كسبت التحدي 🏆" : diff < 0 ? "المرة دي مش ليك" : "تعادل!");
      headline = T(diff > 0 ? "غلبت ⁨{name}⁩!" : diff < 0 ? "التحدي راح لـ ⁨{name}⁩" : "إنت و⁨{name}⁩ زي بعض", { name });
      sub = `${T("نتيجة ⁨{name}⁩: {score} من ٥ في ⁨{time}⁩.", { name, score: ar(rival.score), time: ar(clock(rival.seconds)) })} ${T(diff > 0 ? "ابعت نتيجتك ورد على التحدي!" : "ابعت التحدي لحد تاني وشوف هيعمل إيه.")}`;
    }
    $("[data-outcome]").textContent = outcome;
    $("[data-headline]").textContent = headline;
    $("[data-sub]").textContent = sub;
    $("[data-status]").textContent = "";
    result = { set, score: points, time };
    paintMarks(points);
    paintShare();
    show("result");
    $("[data-headline]").focus({ preventScroll: true });
    track("challenge_finish", `set-${set}-score-${points}`);
  }
  /** The ring fills to the score, and every circle opens its question again with the explanation. */
  function paintMarks(points) {
    const ring = $("[data-ring]");
    ring.className = `ch-ring${points >= 4 ? " pass" : ""}${points ? "" : " zero"}`;
    ring.style.setProperty("--off", 276.46);
    ring.getBoundingClientRect();
    requestAnimationFrame(() => { ring.classList.add("go"); ring.style.setProperty("--off", 276.46 * (1 - points / 5)); });
    $("[data-marks]").innerHTML = questions().map((_, i) => {
      const none = answers[i] === undefined, ok = right(i);
      return `<button type="button" class="${none ? "none" : ok ? "ok" : "ko"}" data-review="${i}" aria-label="السؤال ${i + 1}، ${T(none ? "فاضي" : ok ? "إجابة صح" : "إجابة غلط")}. ${T("شوف الشرح")}"><i>${none ? i + 1 : icon(ok ? "check" : "x")}</i></button>`;
    }).join("");
  }

  // ---- sharing
  let result = null;
  function shareLink(medium) {
    const name = cleanName($("#player").value);
    const url = new URL("https://patentina.it/challenge/");
    url.searchParams.set("s", result.set);
    if (medium) url.searchParams.set("utm_source", medium);
    url.searchParams.set("utm_medium", "friend");
    // Dots, brackets and dashes at the end of a link are dropped by some chat apps.
    const safe = encodeURIComponent(name).replace(/[!'()*.~]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
    url.hash = `${result.score}-${result.time}${safe ? "-" + safe : ""}`;
    return url.href;
  }
  const shareText = () => [T("جبت {score} من ٥ في أسئلة الرخصة الإيطالية 🚗", { score: ar(result.score) }), T("فاكر نفسك سواق؟ ورّيني 😏"), T("من غير تسجيل، دوس والعب:")].join("\n");
  function paintShare() {
    $("[data-whatsapp]").href = `https://wa.me/?text=${encodeURIComponent(`${shareText()}\n${shareLink("whatsapp")}`)}`;
  }
  async function shareElsewhere() {
    const url = shareLink("");
    track("challenge_share", "other");
    if (navigator.share) {
      try { await navigator.share({ text: `${shareText()}\n${url}` }); return; }
      catch (error) { if (error?.name === "AbortError") return; }
    }
    const status = $("[data-status]");
    try {
      await navigator.clipboard.writeText(`${shareText()}\n${url}`);
      status.textContent = T("اتنسخ التحدي. الزقه في أي مكان.");
    } catch { status.textContent = T("المشاركة مش شغّالة هنا. استخدم زرار واتساب."); }
  }

  $("[data-exit]").innerHTML = icon("arrowLeft");
  $("[data-start]").addEventListener("click", start);

  // ---- choosing a country starts the questions
  const countries = [...document.querySelectorAll("[data-country]")];
  const mark = (code) => { for (const b of countries) b.setAttribute("aria-pressed", String(b.dataset.country === code)); };
  try { mark(localStorage.getItem(COUNTRY)); } catch { /* private mode */ }
  let choosing = 0;
  async function choose(code) {
    const mine = ++choosing, note = $("[data-pick-note]");
    tap();
    mark(code);
    note.textContent = "";
    let texts = null;
    if (DIALECTS[code]) {
      try {
        const [words, a] = await Promise.all([load(`/challenge/dialects/${code}.json?v=3`), VOICED.includes(code) ? load(`/challenge/dialects/${code}-voice.json?v=1`) : null]);
        texts = { ...words, a };
      }
      catch { if (mine === choosing) note.textContent = "الإنترنت ضعيف. جرّب تاني."; return; }
    }
    if (mine !== choosing) return;
    try { localStorage.setItem(COUNTRY, code); } catch { /* private mode */ }
    speakLike(code, texts);
    start();
  }
  for (const b of countries) b.addEventListener("click", () => choose(b.dataset.country));
  $("[data-exit]").addEventListener("click", leave);
  $("[data-nums]").addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) { tap(); go(Number(b.dataset.go)); } });
  $("[data-answers]").addEventListener("click", (e) => { const b = e.target.closest("[data-answer]"); if (b && !b.disabled) answer(b.dataset.answer === "1"); });
  $("[data-prev]").addEventListener("click", () => { tap(); go(index - 1); });
  $("[data-next]").addEventListener("click", () => {
    tap();
    if (index < questions().length - 1) go(index + 1);
    else if (finished) show("result");
    else submit();
  });
  $("[data-marks]").addEventListener("click", (e) => { const b = e.target.closest("[data-review]"); if (b) { index = Number(b.dataset.review); show("play"); go(index); } });
  scroller.addEventListener("click", (e) => {
    const word = e.target.closest("[data-word]"), q = questions()[index];
    if (word) { tap(); openWord(word); return; }
    const button = e.target.closest(".pill");
    if (!button) return;
    tap();
    if (button.matches(".p-listen")) listen(button);
    else if (button.matches("[data-theory]")) openTheory(q);
    else if (button.matches("[data-buddy]")) openBuddy(q, index);
    else {
      translated = !translated;
      button.setAttribute("aria-expanded", String(translated));
      scroller.querySelector("[data-ar]").hidden = !translated;
      fitFigure();
    }
  });
  scroller.addEventListener("keydown", (e) => {
    const word = e.target.closest("[data-word]");
    if (word && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openWord(word); }
  });
  $("#player").addEventListener("input", paintShare);
  $("[data-whatsapp]").addEventListener("click", () => { paintShare(); track("challenge_share", "whatsapp"); });
  $("[data-share]").addEventListener("click", shareElsewhere);
  $("[data-again]").addEventListener("click", () => { rival = null; set = freshSet(set); start(); });
  // A friend's link opened in a tab that already shows the page only changes the #fragment.
  addEventListener("hashchange", () => location.reload());

  // ---- store buttons
  const play = $("[data-play]");
  const ref = new URLSearchParams({ utm_source: tags.source, utm_medium: "challenge", utm_campaign: tags.utm_campaign || "web_challenge" });
  play.href += `&referrer=${encodeURIComponent(ref)}`;
  play.addEventListener("click", () => track("challenge_store", "google-play"));
  $("[data-store]").addEventListener("click", () => track("challenge_store", "app-store"));
  $("#download-url").value = "https://patentina.it/download/";
})();
