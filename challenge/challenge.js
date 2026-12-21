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

  let index = 0, score = 0, elapsed = 0, startedAt = 0, ticker = 0;
  const show = (id) => { for (const v of views) v.hidden = v.id !== id; scrollTo(0, 0); };
  const seconds = () => Math.min(5999, Math.round((elapsed + (startedAt ? performance.now() - startedAt : 0)) / 1000));
  const paintClock = () => { $("[data-clock]").textContent = clock(seconds()); };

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
    $("[data-lead]").textContent = "نفس الـ ٥ أسئلة من امتحان الرخصة الإيطالية. تقدر تكسب؟";
  }
  track("challenge_view", rival ? "friend" : "new");

  function start() {
    index = score = elapsed = 0;
    $("[data-dots]").replaceChildren(...SETS[set - 1].map(() => document.createElement("li")));
    for (const q of SETS[set - 1]) if (q.img) new Image().src = `/challenge/img/${q.img}`;
    show("play");
    track("challenge_start", `set-${set}`);
    ask();
  }

  function ask() {
    const q = SETS[set - 1][index];
    $("[data-dots]").children[index].className = "now";
    $("[data-count]").textContent = `سؤال ${ar(index + 1)} من ٥`;
    const fig = $("[data-fig]"), img = $("[data-img]");
    fig.hidden = !q.img;
    if (q.img) { img.width = q.w; img.height = q.h; img.src = `/challenge/img/${q.img}`; img.alt = "صورة السؤال"; }
    else img.removeAttribute("src");
    $("[data-it]").textContent = q.it;
    $("[data-ar]").textContent = q.ar;
    for (const b of document.querySelectorAll("[data-answer]")) { b.disabled = false; b.classList.remove("picked"); }
    $("[data-feedback]").hidden = true;
    scrollTo(0, 0);
    $("[data-count]").focus({ preventScroll: true });
    startedAt = performance.now();
    paintClock();
    clearInterval(ticker);
    ticker = setInterval(paintClock, 250);
  }

  function answer(button) {
    if (!startedAt) return;
    // The clock only runs while a question is open, so reading the explanation costs nothing.
    elapsed += performance.now() - startedAt;
    startedAt = 0;
    clearInterval(ticker);
    paintClock();
    const q = SETS[set - 1][index];
    const right = (button.dataset.answer === "1") === q.ok;
    if (right) score += 1;
    for (const b of document.querySelectorAll("[data-answer]")) b.disabled = true;
    button.classList.add("picked");
    $("[data-dots]").children[index].className = right ? "good" : "bad";
    const box = $("[data-feedback]");
    box.classList.toggle("bad", !right);
    const word = document.createElement("bdi");
    word.lang = "it";
    word.textContent = q.ok ? "VERO" : "FALSO";
    $("[data-verdict]").replaceChildren(right ? "برافو! الإجابة " : "وقعت في الفخ! الإجابة ", word);
    $("[data-why]").textContent = q.why;
    $("[data-next]").textContent = index === 4 ? "شوف نتيجتك" : "السؤال اللي بعده";
    box.hidden = false;
    $("[data-next]").focus({ preventScroll: true });
    box.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  function finish() {
    remember(set);
    const time = seconds();
    $("[data-points]").textContent = score;
    $("[data-time]").textContent = clock(time);
    const lines = [
      ["الأسئلة دي خدعتك كلها!", "ولا يهمك، دي أسئلة فخاخ. شوف صاحبك هيعمل إيه."],
      ["محتاج مراجعة قبل الامتحان", "شوف صاحبك هيعمل أحسن منك ولا لأ."],
      ["مش بطّال، بس الفخاخ مسكتك", "شوف صاحبك هيعمل أحسن منك ولا لأ."],
      ["كويس! قرّبت", "شوف صاحبك يقدر يعدّيك ولا لأ."],
      ["جامد! غلطة واحدة بس", "شوف صاحبك يقدر يعدّيك ولا لأ."],
      ["سواق بجد! ولا غلطة", "ابعتها لصاحبك اللي فاكر نفسه سواق."],
    ];
    let [headline, sub] = lines[score];
    let outcome = "نتيجتك";
    if (rival) {
      const diff = score - rival.score || rival.seconds - time;
      const name = rival.name || "صاحبك";
      outcome = diff > 0 ? "كسبت التحدي 🏆" : diff < 0 ? "المرة دي مش ليك" : "تعادل!";
      headline = diff > 0 ? `غلبت ⁨${name}⁩!` : diff < 0 ? `التحدي راح لـ ⁨${name}⁩` : `إنت و⁨${name}⁩ زي بعض`;
      sub = `نتيجة ⁨${name}⁩: ${ar(rival.score)} من ٥ في ⁨${ar(clock(rival.seconds))}⁩. ${diff > 0 ? "ابعت نتيجتك ورد على التحدي!" : "ابعت التحدي لحد تاني وشوف هيعمل إيه."}`;
    }
    $("[data-outcome]").textContent = outcome;
    $("[data-headline]").textContent = headline;
    $("[data-sub]").textContent = sub;
    $("[data-status]").textContent = "";
    result = { set, score, time };
    paintShare();
    show("result");
    $("[data-headline]").focus({ preventScroll: true });
    track("challenge_finish", `set-${set}-score-${score}`);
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
  const shareText = () => `جبت ${ar(result.score)} من ٥ في أسئلة الرخصة الإيطالية 🚗\nفاكر نفسك سواق؟ ورّيني 😏\nمن غير تسجيل، دوس والعب:`;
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
      status.textContent = "اتنسخ التحدي. الزقه في أي مكان.";
    } catch { status.textContent = "المشاركة مش شغّالة هنا. استخدم زرار واتساب."; }
  }

  $("[data-start]").addEventListener("click", start);
  $("[data-answers]").addEventListener("click", (e) => { const b = e.target.closest("[data-answer]"); if (b && !b.disabled) answer(b); });
  $("[data-next]").addEventListener("click", () => { index += 1; if (index < 5) ask(); else finish(); });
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
