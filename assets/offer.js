/*
 * Christmas / 1K-users offer banner for patentina.it (download + library).
 * Mirrors the app's LAUNCH_OFFER (src/app/lib/launch-offer.ts): Lifetime 24,99 € instead of
 * 49,99 €, Monthly 14,99 € instead of 19,99 €, until 19 Dec 2026 23:59 Italy time.
 * The App Store charges these prices until then. Play prices are unchanged and the app is not
 * public on Play, so the banner never shows on Android. It removes itself when the offer ends.
 */
(() => {
  const ENDS_AT = Date.parse('2026-12-19T22:59:00Z');
  const APP_STORE = 'https://apps.apple.com/it/app/patentina/id6827443573';
  if (Date.now() >= ENDS_AT) return;
  if (/android/i.test(navigator.userAgent)) return;

  const digits = new Intl.NumberFormat('ar-EG', { minimumIntegerDigits: 2, useGrouping: false });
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
.xo-clock{display:flex;gap:6px;justify-content:center;direction:rtl}
.xo-unit{display:grid;justify-items:center;min-width:54px;border:1px solid #ffffff1f;border-radius:12px;padding:3px 4px;background:#0a101bcc}
.xo-unit b{font-size:1.25rem;line-height:1.3;font-variant-numeric:tabular-nums}
.xo-unit small{color:#9eaac0;font-size:.7rem;line-height:1.3}
.xo-cta{display:flex;min-height:48px;align-items:center;justify-content:center;border-radius:14px;padding:10px 18px;background:linear-gradient(180deg,#ffb181,#ff8a4f);color:#201218!important;font-weight:800;font-size:1.05rem;text-decoration:none;box-shadow:0 10px 24px -10px #ff8a4f;transition:transform .15s ease}
.xo-cta:active{transform:scale(.97)}
.xo-note{margin:8px 0 0;color:#9eaac0;font-size:.75rem;line-height:1.6}
@media (prefers-reduced-motion:reduce){.xo::after{animation:none;display:none}}`;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);

  const banner = document.createElement('section');
  banner.className = 'xo';
  banner.setAttribute('aria-labelledby', 'xo-title');
  banner.innerHTML = `
  <span class="xo-tag">🎄 عرض الكريسماس · خصم ٥٠٪</span>
  <div class="xo-grid">
    <div>
      <h2 id="xo-title">بريميوم مدى الحياة <span class="xo-price"><bdi dir="ltr">24,99 €</bdi></span> <s><bdi dir="ltr">49,99 €</bdi></s></h2>
      <p class="xo-sub">أو شهري <bdi dir="ltr">14,99 €</bdi> بدل <s><bdi dir="ltr">19,99 €</bdi></s> · كل الدروس والامتحانات مفتوحة</p>
      <p class="xo-proof">بمناسبة أول <bdi dir="ltr">١٬٠٠٠</bdi> مستخدم · الأوتوسكولا بحوالي <bdi dir="ltr">300 €</bdi></p>
    </div>
    <div class="xo-side">
      <p class="xo-label">العرض بيخلص بعد</p>
      <div class="xo-clock" role="timer" aria-live="off">
        <span class="xo-unit"><b data-u="d">٠٠</b><small>يوم</small></span>
        <span class="xo-unit"><b data-u="h">٠٠</b><small>ساعة</small></span>
        <span class="xo-unit"><b data-u="m">٠٠</b><small>دقيقة</small></span>
        <span class="xo-unit"><b data-u="s">٠٠</b><small>ثانية</small></span>
      </div>
      <a class="xo-cta" href="${APP_STORE}" data-event="app_cta">اشترك بسعر العرض</a>
    </div>
  </div>
  <p class="xo-note">على <bdi lang="en">iPhone</bdi> لحد ١٩ ديسمبر ١١:٥٩ بالليل (توقيت إيطاليا). السعر النهائي بيظهر في الـ <bdi lang="en">App Store</bdi> قبل الشراء.</p>`;

  const units = Object.fromEntries([...banner.querySelectorAll('[data-u]')].map(el => [el.dataset.u, el]));
  let timer = 0;
  const tick = () => {
    const left = ENDS_AT - Date.now();
    if (left <= 0) { clearInterval(timer); banner.remove(); return; }
    const s = Math.floor(left / 1000);
    const parts = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const key in parts) {
      const text = digits.format(parts[key]);
      if (units[key].textContent !== text) units[key].textContent = text;
    }
  };

  const mount = () => {
    const main = document.querySelector('main');
    if (!main) return;
    // Under the page title. Book pages: under the title block (cover, title, download button),
    // because the title itself sits in a narrow column next to the cover.
    const bookHeader = document.body.dataset.book && main.querySelector('section.detail');
    const title = main.querySelector('h1');
    if (bookHeader) bookHeader.after(banner);
    else if (title) title.after(banner);
    else main.prepend(banner);
    tick();
    timer = setInterval(tick, 1000);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
