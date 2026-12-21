/*
 * Christmas / 1K-users offer banner (Arabic + Italian, follows lang.js) for patentina.it (download + library).
 * Mirrors the app's LAUNCH_OFFER (src/app/lib/launch-offer.ts): Lifetime 24,99 € instead of
 * 49,99 €, Monthly 14,99 € instead of 19,99 €, until 31 Dec 2026 23:59 Italy time (extended 17 Dec).
 * The App Store charges these prices until then. Since 21 Dec Google Play charges 24,99 € for
 * Lifetime too, but Monthly stays 19,99 € there, so Android sees a Lifetime-only version that
 * links to Google Play. It removes itself when the offer ends.
 */
(() => {
  const ENDS_AT = Date.parse('2026-12-31T22:59:00Z');
  const APP_STORE = 'https://apps.apple.com/it/app/patentina/id6827443573';
  if (Date.now() >= ENDS_AT) return;
  const PLAY = 'https://play.google.com/store/apps/details?id=com.patentina.app';
  const android = /android/i.test(navigator.userAgent);

  const formats = {
    ar: new Intl.NumberFormat('ar-EG', { minimumIntegerDigits: 2, useGrouping: false }),
    it: new Intl.NumberFormat('it-IT', { minimumIntegerDigits: 2, useGrouping: false }),
  };
  const isLibrary = location.pathname.startsWith('/library');
  const langNow = () => (window.patentinaLang === 'it' ? 'it' : 'ar');
  const css = `
.xo{container-type:inline-size;--xo-orange:#ff8a4f;--xo-gold:#ffd27a;position:relative;overflow:hidden;margin:clamp(14px,3vw,22px) auto;max-inline-size:640px;border:1px solid #ff8a4f55;border-radius:20px;padding:clamp(14px,3.6vw,26px);background:radial-gradient(ellipse 70% 120% at 100% 0%,#ff8a4f2e,transparent 65%),radial-gradient(ellipse 60% 100% at 0% 100%,#c0392b26,transparent 70%),linear-gradient(160deg,#1a2338,#0f1626);color:#fcf7f1;text-align:start;box-shadow:0 18px 48px -24px #ff8a4f66}
.xo::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,#ffffff12 45%,transparent 60%);transform:translateX(120%);animation:xo-sweep 5s ease-in-out 1.2s infinite;pointer-events:none}
@keyframes xo-sweep{0%{transform:translateX(120%)}35%,100%{transform:translateX(-120%)}}
.xo-tag{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:3px 12px;background:#ff8a4f24;color:var(--xo-gold);font-size:.85rem;font-weight:800}
.xo-grid{display:grid;gap:10px 24px;align-items:center;margin-block-start:10px}
@container (min-width:560px){.xo-grid{grid-template-columns:1fr auto}}
.xo h2{margin:0;font-size:clamp(1.3rem,4.6vw,1.9rem);line-height:1.3;font-weight:800}
.xo-price{color:var(--xo-orange);white-space:nowrap}
.xo s{color:#b9c3d2;font-weight:600;font-size:.7em;text-decoration-thickness:2px;text-decoration-color:#ff8a4fcc;white-space:nowrap}
.xo-sub{margin:2px 0 0;color:#d5dce8;font-size:.95rem;line-height:1.6}
.xo-proof{margin:4px 0 0;color:#b9c3d2;font-size:.85rem;line-height:1.6}
.xo-side{display:grid;gap:8px;justify-items:stretch}
.xo-label{margin:0;color:#b9c3d2;font-size:.82rem;text-align:center;line-height:1.4}
.xo-clock{display:flex;gap:6px;justify-content:center}
.xo-unit{display:grid;justify-items:center;min-width:54px;border:1px solid #ffffff1f;border-radius:12px;padding:3px 4px;background:#0a101bcc}
.xo-unit b{font-size:1.25rem;line-height:1.3;font-variant-numeric:tabular-nums}
.xo-unit small{color:#9eaac0;font-size:.7rem;line-height:1.3}
.xo-cta{display:flex;min-height:48px;align-items:center;justify-content:center;border-radius:14px;padding:10px 18px;background:linear-gradient(180deg,#ffb181,#ff8a4f);color:#201218!important;font-weight:800;font-size:1.05rem;text-decoration:none;box-shadow:0 10px 24px -10px #ff8a4f;transition:transform .15s ease}
.xo-cta:active{transform:scale(.97)}
.xo-note{margin:8px 0 0;color:#9eaac0;font-size:.75rem;line-height:1.6}
.xo-free{margin:0 0 12px;border-radius:12px;padding:8px 12px;background:#2ecc7114;border:1px solid #2ecc7155;color:#d9f7e6;font-size:.88rem;line-height:1.55;text-align:center}
.xo-free b{color:#5fe39a}
.xo-milestone{position:relative;display:block;text-wrap:balance;margin:0 0 12px;border-radius:14px;padding:10px 14px;background:linear-gradient(90deg,#ffd27a1f,#ff8a4f2e,#ffd27a1f);border:1px solid #ffd27a80;font-weight:900;font-size:clamp(1.02rem,3.8vw,1.25rem);line-height:1.4;text-align:center;animation:xo-glow 2.4s ease-in-out infinite}
.xo-milestone b{background:linear-gradient(90deg,#ffe7a3,#ffb36b,#ffe7a3);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:xo-shine 3s linear infinite;white-space:nowrap}
.xo-milestone span{color:#fff3d6;text-shadow:0 0 12px #ffd27a99}
@keyframes xo-glow{0%,100%{box-shadow:0 0 0 0 #ffd27a00,0 0 18px -4px #ffd27a66}50%{box-shadow:0 0 0 3px #ffd27a26,0 0 32px 2px #ffb36b88}}
@keyframes xo-shine{to{background-position:-200% 0}}
@media (prefers-reduced-motion:reduce){.xo::after{animation:none;display:none}.xo-milestone,.xo-milestone b{animation:none}}`;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);

  const banner = document.createElement('section');
  banner.className = 'xo';
  banner.setAttribute('aria-labelledby', 'xo-title');
  const text = {
    ar: {
      free: '📚 الكتب كلها <b>ببلاش ١٠٠٪</b> ومن غير تسجيل · العرض ده على تطبيق <bdi lang="it">Patentina</bdi> بس',
      milestone: '🎉 <span>وصلنا</span> <b>١٬٠٠٠ مستخدم</b> <span>في أسبوعين بس!</span>',
      tag: '🎄 وعشان كده: عرض الكريسماس · خصم ٥٠٪',
      title: 'بريميوم مدى الحياة',
      monthly: 'أو شهري <bdi dir="ltr">14,99 €</bdi> بدل <s><bdi dir="ltr">19,99 €</bdi></s> · كل الدروس والامتحانات مفتوحة',
      proof: 'الأوتوسكولا بحوالي <bdi dir="ltr">300 €</bdi>',
      label: 'العرض بيخلص بعد',
      units: ['يوم', 'ساعة', 'دقيقة', 'ثانية'],
      cta: 'اشترك بسعر العرض',
      note: 'على <bdi lang="en">iPhone</bdi> لحد ٣١ ديسمبر ١١:٥٩ بالليل (توقيت إيطاليا). السعر النهائي بيظهر في الـ <bdi lang="en">App Store</bdi> قبل الشراء.',
      androidSub: 'دفعة واحدة ومن غير اشتراك · كل الدروس والامتحانات مفتوحة على طول',
      androidNote: 'على <bdi lang="en">Android</bdi> لحد ٣١ ديسمبر ١١:٥٩ بالليل (توقيت إيطاليا). السعر النهائي بيظهر في <bdi lang="en">Google Play</bdi> قبل الشراء.',
    },
    it: {
      free: '📚 I libri sono <b>gratis al 100%</b>, senza registrazione · questa offerta riguarda solo l’app <bdi lang="it">Patentina</bdi>',
      milestone: '🎉 <span>Abbiamo raggiunto</span> <b>1.000 utenti</b> <span>in sole due settimane!</span>',
      tag: '🎄 Per festeggiare: offerta di Natale · −50%',
      title: 'Premium a vita',
      monthly: 'oppure mensile <bdi dir="ltr">14,99 €</bdi> invece di <s><bdi dir="ltr">19,99 €</bdi></s> · tutte le lezioni e gli esami sbloccati',
      proof: 'Un’autoscuola costa circa <bdi dir="ltr">300 €</bdi>',
      label: 'L’offerta finisce tra',
      units: ['giorni', 'ore', 'min', 'sec'],
      cta: 'Abbonati al prezzo dell’offerta',
      note: 'Su <bdi lang="en">iPhone</bdi> fino al 31 dicembre alle 23:59 (ora italiana). Il prezzo finale appare nell’<bdi lang="en">App Store</bdi> prima dell’acquisto.',
      androidSub: 'Un solo pagamento, senza abbonamento · tutte le lezioni e gli esami sbloccati per sempre',
      androidNote: 'Su <bdi lang="en">Android</bdi> fino al 31 dicembre alle 23:59 (ora italiana). Il prezzo finale appare su <bdi lang="en">Google Play</bdi> prima dell’acquisto.',
    },
  };
  let units = {};
  const render = lang => {
    const t = text[lang];
    banner.lang = lang === 'it' ? 'it' : 'ar-EG';
    banner.innerHTML = `
  ${isLibrary ? `<p class="xo-free">${t.free}</p>` : ''}
  <p class="xo-milestone">${t.milestone}</p>
  <span class="xo-tag">${t.tag}</span>
  <div class="xo-grid">
    <div>
      <h2 id="xo-title">${t.title} <span class="xo-price"><bdi dir="ltr">24,99 €</bdi></span> <s><bdi dir="ltr">49,99 €</bdi></s></h2>
      <p class="xo-sub">${android ? t.androidSub : t.monthly}</p>
      <p class="xo-proof">${t.proof}</p>
    </div>
    <div class="xo-side">
      <p class="xo-label">${t.label}</p>
      <div class="xo-clock" role="timer" aria-live="off" dir="${lang === 'it' ? 'ltr' : 'rtl'}">
        ${['d', 'h', 'm', 's'].map((u, i) => `<span class="xo-unit"><b data-u="${u}"></b><small>${t.units[i]}</small></span>`).join('')}
      </div>
      <a class="xo-cta" href="${android ? PLAY : APP_STORE}" data-event="app_cta">${t.cta}</a>
    </div>
  </div>
  <p class="xo-note">${android ? t.androidNote : t.note}</p>`;
    units = Object.fromEntries([...banner.querySelectorAll('[data-u]')].map(el => [el.dataset.u, el]));
    tick();
  };

  let timer = 0;
  const tick = () => {
    const left = ENDS_AT - Date.now();
    if (left <= 0) { clearInterval(timer); banner.remove(); return; }
    const s = Math.floor(left / 1000);
    const parts = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const key in parts) {
      const value = formats[langNow()].format(parts[key]);
      if (units[key] && units[key].textContent !== value) units[key].textContent = value;
    }
  };

  const mount = () => {
    const main = document.querySelector('main');
    if (!main) return;
    // Download page: right under the title. Library pages are about FREE books, so the paid
    // offer never sits near them: both go after the books (index: book list + help;
    // book page: reader + help), just above the app promo, and the card says first that the books are free.
    const title = main.querySelector('h1');
    const afterBooks = isLibrary ? (main.querySelector('section.app') || main.querySelector('#books')) : null;
    if (afterBooks?.matches('section.app')) afterBooks.before(banner);
    else if (afterBooks) afterBooks.after(banner);
    else if (title) title.after(banner);
    else main.prepend(banner);
    render(langNow());
    window.addEventListener('patentina:lang', event => render(event.detail === 'it' ? 'it' : 'ar'));
    timer = setInterval(tick, 1000);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
