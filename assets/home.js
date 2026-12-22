/* patentina.it/download: language switch, offer countdown, course picker, feature player, reveals. */
(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PLAY = 'https://play.google.com/store/apps/details?id=com.patentina.app';

  // Android: the single "get the app" buttons go to Google Play (landing.js then skips them).
  if (root.classList.contains('android')) {
    for (const a of $$('[data-get]')) { a.href = PLAY; a.removeAttribute('data-store'); }
  }

  /* ---- language: Arabic is the HTML, Italian is in data-it ---- */
  const KEY = 'patentina-lang';
  let lang = 'ar';
  const number = (n, digits = 1) => new Intl.NumberFormat(lang === 'it' ? 'it-IT' : 'ar-EG', { minimumIntegerDigits: digits }).format(n);
  const counts = $$('[data-count]');
  const showCount = (el, n) => { el.firstElementChild.textContent = ('plus' in el.dataset ? '+' : '') + number(n); };
  const titleAr = document.title;
  function setLang(next) {
    const swap = next !== lang;
    lang = next;
    if (swap) {
      for (const el of $$('[data-it]')) {
        el.dataset.ar ??= el.innerHTML;
        el.innerHTML = lang === 'it' ? el.dataset.it : el.dataset.ar;
      }
      units = null;
      tick();
    }
    root.lang = lang === 'it' ? 'it' : 'ar-EG';
    root.dir = lang === 'it' ? 'ltr' : 'rtl';
    root.classList.toggle('lang-it', lang === 'it');
    document.title = lang === 'it' ? 'Patentina | La patente italiana spiegata in arabo' : titleAr;
    for (const el of counts) showCount(el, +el.dataset.count);
    for (const b of $$('.langs button')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  }
  $('.langs').addEventListener('click', e => {
    const next = e.target.closest('button')?.dataset.lang;
    if (!next || next === lang) return;
    try { localStorage.setItem(KEY, next); } catch {}
    setLang(next);
  });

  /* ---- offer countdown; the end date is also in <head> ---- */
  const ENDS = Date.parse('2026-12-31T22:59:00Z');
  let units, timer = 0;
  function tick() {
    if (!root.classList.contains('offer')) return;
    const s = Math.floor((ENDS - Date.now()) / 1000);
    if (s <= 0) { root.classList.remove('offer'); clearInterval(timer); return; }
    units ||= Object.fromEntries($$('[data-u]').map(el => [el.dataset.u, el]));
    const parts = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in parts) {
      const v = number(parts[k], 2);
      if (units[k].textContent !== v) units[k].textContent = v;
    }
  }
  const forced = new URLSearchParams(location.search).get('lang');
  let start = forced;
  try {
    if (forced === 'it' || forced === 'ar') localStorage.setItem(KEY, forced);
    start = localStorage.getItem(KEY) || forced;
  } catch {}
  if (start === 'it') setLang('it');
  tick();
  timer = setInterval(tick, 1000);

  /* ---- course picker ---- */
  const tabs = $$('[role=tab]');
  let current = 'AB';
  function pick(tab, focus) {
    const id = tab.dataset.course;
    if (focus) tab.focus();
    if (id === current) return;
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(`panel-${t.dataset.course}`).hidden = !on;
    }
    for (const v of $$('.vehicle')) {
      const { vehicle } = v.dataset;
      v.classList.remove('in', 'out');
      if (vehicle === current) { v.classList.remove('on'); if (!calm) v.classList.add('out'); }
      if (vehicle === id) {
        // place it off-screen on the left without a transition, then let it drive in
        v.classList.add('in');
        v.getBoundingClientRect();
        v.classList.remove('in');
        v.classList.add('on');
      }
    }
    current = id;
  }
  for (const [i, tab] of tabs.entries()) {
    tab.addEventListener('click', () => pick(tab));
    tab.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      const to = step ? i + (root.dir === 'rtl' ? -step : step) : { Home: 0, End: tabs.length - 1 }[e.key];
      if (to == null) return;
      e.preventDefault();
      pick(tabs[(to + tabs.length) % tabs.length], true);
    });
  }

  /* ---- feature player: moves on by itself until the reader takes over ---- */
  const list = $('.feature-list');
  const items = $$('li', list);
  const show = li => {
    for (const el of items) {
      const on = el === li;
      el.classList.toggle('on', on);
      $('button', el).setAttribute('aria-expanded', String(on));
    }
    const name = $('button', li).dataset.shot;
    for (const img of $$('.player-phone img')) {
      if (img.dataset.shot === name) img.loading = 'eager';
      img.classList.toggle('on', img.dataset.shot === name);
    }
  };
  let auto = !calm;
  list.addEventListener('click', e => {
    const li = e.target.closest('button')?.closest('li');
    if (!li) return;
    auto = false;
    list.classList.remove('playing');
    show(li);
  });
  list.addEventListener('animationend', e => {
    if (auto && e.animationName === 'fill') show(items[(items.indexOf(e.target.closest('li')) + 1) % items.length]);
  });

  if (!('IntersectionObserver' in window)) { root.classList.remove('js'); return; }

  /* ---- run loops only while they are on screen ---- */
  const loops = new IntersectionObserver(entries => {
    for (const e of entries) e.target.classList.toggle('idle', !e.isIntersecting);
  }, { rootMargin: '60px' });
  for (const el of $$('.hero, .stage, .shelves')) loops.observe(el);
  const player = new IntersectionObserver(([e]) => {
    list.classList.toggle('playing', auto && e.isIntersecting);
  }, { threshold: .35 });
  player.observe($('.player'));

  /* ---- reveals and counting numbers ---- */
  const count = el => {
    if (calm) return;
    const end = +el.dataset.count;
    const t0 = performance.now();
    const step = now => {
      const p = Math.min((now - t0) / 1100, 1);
      showCount(el, Math.round(end * (1 - (1 - p) ** 4)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const seen = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      seen.unobserve(e.target);
      e.target.classList.add('seen');
      $$('[data-count]', e.target).forEach(count);
    }
  }, { threshold: .12 });
  for (const el of $$('.head, .garage, .player, .price, .final, .faq-list, .stats')) {
    el.classList.add('rv');
    if (el.matches('.price')) el.style.setProperty('--d', `${$$('.price').indexOf(el) * .09}s`);
    seen.observe(el);
  }

  /* ---- header car + phone dock ---- */
  const dock = $('.dock');
  let queued = false;
  const onScroll = () => {
    queued = false;
    const y = scrollY;
    const end = root.scrollHeight - innerHeight;
    root.style.setProperty('--read', end > 0 ? Math.min(Math.max(y / end, 0), 1).toFixed(4) : 0);
    root.classList.toggle('scrolled', y > 40);
    const last = $('.final').getBoundingClientRect();
    dock.classList.toggle('show', $('#get').getBoundingClientRect().bottom < 0 && last.top > innerHeight);
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---- the hero phones lean a little towards the mouse ---- */
  if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const hero = $('.hero');
    const art = $('.hero-art');
    hero.addEventListener('pointermove', e => {
      art.style.setProperty('--px', `${((e.clientX / innerWidth - .5) * 18).toFixed(1)}px`);
      art.style.setProperty('--py', `${((e.clientY / innerHeight - .5) * 12).toFixed(1)}px`);
    });
  }
})();
