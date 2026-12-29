/* patentina.it: menu, language, countdown, live quiz, licence picker, phone deck, "try it" tiles. */
(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PLAY = 'https://play.google.com/store/apps/details?id=com.patentina.app';

  // Android: the single "get the app" buttons go to Google Play (landing.js then skips them).
  if (root.classList.contains('android')) for (const a of $$('[data-get]')) { a.href = PLAY; a.removeAttribute('data-store'); }

  // Android has the A/B questions only until the other licences reach Google Play (PLAY_COURSES in parts.py).
  if (root.classList.contains('android')) for (const el of $$('[data-play]')) {
    el.dataset.to = el.dataset.play;
    el.firstElementChild.textContent = '+' + new Intl.NumberFormat('ar-EG').format(+el.dataset.play);
  }

  /* ---- menu on small screens ---- */
  const menu = $('.menu-button');
  const openMenu = on => { root.classList.toggle('menu-open', on); menu.setAttribute('aria-expanded', String(on)); };
  menu.addEventListener('click', () => openMenu(!root.classList.contains('menu-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { openMenu(false); menu.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.top') || e.target.closest('.top nav a')) openMenu(false); });

  /* ---- language: Arabic is the HTML, Italian is in data-it. The guide exists in Arabic only. ---- */
  const KEY = 'patentina-lang';
  const arabicOnly = 'arOnly' in root.dataset;
  let lang = 'ar';
  const onLang = [];
  const number = (n, digits = 1) => new Intl.NumberFormat(lang === 'it' ? 'it-IT' : 'ar-EG', { minimumIntegerDigits: digits }).format(n);
  const counts = $$('[data-count]');
  const showCount = (el, n) => { el.firstElementChild.textContent = ('plus' in el.dataset ? '+' : '') + number(n); };
  const titleAr = document.title;
  function setLang(next) {
    if (next !== lang) {
      lang = next;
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
    document.title = lang === 'it' ? root.dataset.titleIt || titleAr : titleAr;
    for (const el of counts) showCount(el, +el.dataset.count);
    for (const b of $$('.langs button')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    for (const fn of onLang) fn();
  }
  $('.langs')?.addEventListener('click', e => {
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
    units ||= $$('[data-u]');
    const parts = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const el of units) {
      const v = number(parts[el.dataset.u], 2);
      if (el.textContent !== v) el.textContent = v;
    }
  }

  /* ---- first screen: a real question, its translation, a tap, right ---- */
  const quiz = $('.quiz-stage');
  if (quiz) {
    const QUESTIONS = [
      ['18878', 'Il segnale raffigurato preannuncia un dosso', 'الإشارة اللي في الصورة بتنبهك لمطب', true],
      ['19470', 'Il segnale raffigurato preannuncia una salita ripida', 'الإشارة اللي في الصورة بتنبهك لطلعة شديدة', false],
      ['19591', 'Il segnale raffigurato vieta l’uso del clacson', 'الإشارة اللي في الصورة بتمنع استخدام الكلاكس', true],
    ];
    const card = $('.q-card', quiz);
    const set = i => {
      const [img, it, ar, answer] = QUESTIONS[i];
      $('.q-img img', quiz).src = `/assets/signs/${img}.webp`;
      $('.q-it', quiz).textContent = it;
      $('.q-ar', quiz).textContent = ar;
      $('.v', quiz).classList.toggle('pick', answer);
      $('.f', quiz).classList.toggle('pick', !answer);
      $('.q-n', quiz).textContent = `${i + 5}/30`;
    };
    const phase = (p, i) => {
      card.classList.remove('p0', 'p1', 'p2', 'p3');
      card.classList.add(`p${p}`);
      $('.q-bar i', quiz).style.transform = `scaleX(${(i + (p === 3 ? 5 : 4)) / 12})`;
    };
    phase(3, 0);
    if (!calm) {
      const BEATS = [900, 1700, 600, 1900];
      let beat = 0;
      phase(0, 0);
      const next = () => {
        if (document.hidden || quiz.classList.contains('idle')) { setTimeout(next, 700); return; }
        beat++;
        const p = beat % 4, i = Math.floor(beat / 4) % QUESTIONS.length;
        if (p === 0) {
          card.classList.add('swap');
          setTimeout(() => { set(i); phase(0, i); card.classList.remove('swap'); }, 240);
        } else phase(p, i);
        setTimeout(next, BEATS[p]);
      };
      setTimeout(next, 1700);
      addEventListener('load', () => { for (const q of QUESTIONS) new Image().src = `/assets/signs/${q[0]}.webp`; });
    }
  }

  /* ---- arrow keys for a row of choices ---- */
  const arrows = (tiles, pick) => tiles.forEach((tile, i) => {
    tile.addEventListener('click', () => pick(tile));
    tile.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      const to = step ? i + (root.dir === 'rtl' ? -step : step) : { Home: 0, End: tiles.length - 1 }[e.key];
      if (to == null) return;
      e.preventDefault();
      const next = tiles[(to + tiles.length) % tiles.length];
      next.focus();
      pick(next);
    });
  });

  /* ---- licence picker ---- */
  const tabs = $$('[role=tab]');
  let current = 'AB';
  if (tabs.length) arrows(tabs, tab => {
    const id = tab.dataset.course;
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
  });

  /* ---- the deck: fanned out, then one lap by itself, then it waits for the visitor ---- */
  const deck = $('.deck');
  let startDeck = () => {};
  if (deck) {
    const cards = $$('button', deck);
    const dots = $$('.dots button');
    const captions = $$('.caption>div');
    const middle = (cards.length - 1) / 2;
    let front = null, touched = false, timer;
    const lay = () => {
      const sign = root.dir === 'rtl' ? -1 : 1;
      const w = cards[0].offsetWidth, room = deck.clientWidth;
      cards.forEach((c, i) => {
        const spread = i - middle, off = i - front;
        c.style.zIndex = front === null ? 10 - Math.abs(spread) : 10 - Math.abs(off);
        c.style.setProperty('--t', front === null
          ? `translate(${spread * Math.min(w * .5, room * .15) * sign}px,${spread * spread * w * .04}px) rotate(${spread * 7 * sign}deg) scale(.8)`
          : `translateX(${off * w * .82 * sign}px) rotateY(${calm ? 0 : off * -20 * sign}deg) scale(${off ? .84 : 1})`);
        const shown = front === null || Math.abs(off) < (room > 760 ? 3 : 2);
        c.style.setProperty('--o', !shown ? 0 : front === null || !off ? 1 : Math.abs(off) === 1 ? .6 : .3);
        c.style.pointerEvents = shown ? '' : 'none';
      });
      captions.forEach((el, i) => { el.hidden = i !== (front === null ? 0 : front + 1); });
      dots.forEach((d, i) => d.setAttribute('aria-current', String(i === front)));
    };
    const go = i => { front = Math.max(0, Math.min(cards.length - 1, i)); lay(); };
    const take = i => { touched = true; clearTimeout(timer); go(i); };
    const auto = () => {
      if (touched || front === cards.length - 1) return;
      if (deck.classList.contains('idle') || document.hidden) { timer = setTimeout(auto, 900); return; }
      go(front === null ? 0 : front + 1);
      timer = setTimeout(auto, 3000);
    };
    startDeck = () => { deck.classList.add('landed'); if (!calm) timer = setTimeout(auto, 2100); };
    let x0 = null, swiped = false;
    deck.addEventListener('pointerdown', e => { x0 = e.clientX; swiped = false; });
    addEventListener('pointerup', e => {
      if (x0 === null) return;
      const dx = (e.clientX - x0) * (root.dir === 'rtl' ? -1 : 1);
      x0 = null;
      if (Math.abs(dx) > 40) { swiped = true; take((front ?? middle) + (dx < 0 ? 1 : -1)); }
    });
    addEventListener('pointercancel', () => { x0 = null; });
    cards.forEach((c, i) => c.addEventListener('click', () => { if (!swiped) take(i); }));
    dots.forEach((d, i) => d.addEventListener('click', () => take(i)));
    const shots = () => { for (const img of $$('img[data-shot]', deck)) img.src = `/assets/app/${img.dataset.shot.replace('*', lang === 'it' ? 'it' : 'both')}.webp`; };
    onLang.push(shots, lay);
    if (calm) front = 0;
    lay();
    addEventListener('resize', lay);
  }

  /* ---- "make it yours": the same three choices as the app's first start ---- */
  const tryIt = $('.try-it');
  if (tryIt) {
    const img = $('.try-phone img', tryIt);
    const state = { lang: 'both', size: 'standard', theme: 'night' };
    for (const group of $$('[role=radiogroup]', tryIt)) {
      const tiles = $$('[role=radio]', group);
      arrows(tiles, tile => {
        for (const t of tiles) { t.setAttribute('aria-checked', String(t === tile)); t.tabIndex = t === tile ? 0 : -1; }
        state[group.dataset.set] = tile.dataset.value;
        const next = new Image();
        next.src = `/assets/app/quiz-${state.lang}-${state.size}-${state.theme}.webp`;
        const want = next.src;
        next.decode().catch(() => {}).then(() => {
          if (!want.endsWith(`quiz-${state.lang}-${state.size}-${state.theme}.webp`)) return;
          img.src = want;
          if (!calm) img.animate([{ opacity: .3, scale: 1.03 }, { opacity: 1, scale: 1 }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
        });
      });
    }
  }

  /* ---- figures that follow the scroll ---- */
  const clamp = (n, a = 0, b = 1) => Math.min(Math.max(n, a), b);
  // Smoothed progress of a pinned scene: -1..0 while it slides in, 0..1 while it is pinned, null when far away.
  const pinned = el => {
    let now = null;
    return () => {
      const box = el.getBoundingClientRect(), vh = innerHeight;
      if (now !== null && (box.top > vh * 1.5 || box.bottom < -vh * .5)) { now = null; return null; }
      const goal = box.top > 0 ? -clamp(box.top / vh) : clamp(-box.top / (box.height - vh));
      now = now === null || Math.abs(goal - now) > .5 ? goal : now + (goal - now) * .2;
      if (Math.abs(goal - now) < .0004) now = goal;
      return { now, more: now !== goal };
    };
  };
  const scrubs = calm ? [] : $$('.scrub');
  const drive = calm ? null : $('.drive');
  let moveDrive = () => false;
  if (drive) {
    drive.classList.add('live');
    const [city, trees, lamps, front, dash, car, bike, walkers] = ['.city', '.trees', '.lamps', '.front', '.asphalt i', '.ride.car', '.ride.bike', '.walkers'].map(s => $(s, drive));
    const worlds = $$('.world', drive), far = $$('.far svg', drive);
    const [word, ask, won] = ['.word', '.ask', '.won'].map(s => $(s, drive));
    const says = $$('.says li', drive), legs = $$('.leg', drive);
    // [scroll progress, place on the road]: the car stops at the crossing
    const ROUTE = [[0, 0], [.42, 1050], [.66, 1050], [.86, 1760], [1, 1760]];
    const place = p => {
      let i = 1;
      while (i < ROUTE.length - 1 && p > ROUTE[i][0]) i++;
      const [p0, x0] = ROUTE[i - 1], [p1, x1] = ROUTE[i], t = clamp((p - p0) / (p1 - p0));
      return x0 + (x1 - x0) * t * t * (3 - 2 * t);
    };
    const hump = x => 14 * Math.exp(-(((x - 640) / 30) ** 2));
    const hop = (x, rear, front) => { const a = hump(x + rear), b = hump(x + front); return [-(a + b) / 2, Math.atan((a - b) / (front - rear)) * 57.3]; };
    const follow = pinned(drive);
    let unit = 1, scene = -1;
    const measure = () => { unit = lamps.offsetHeight / 210; };
    addEventListener('resize', measure);
    measure();
    moveDrive = () => {
      const state = follow();
      if (!state) return false;
      const { now } = state;
      const p = Math.max(now, 0), x = place(p), enter = Math.min(now, 0) * 330, k = unit;
      city.style.transform = `translate3d(${-(x * .16 % 1200) * k}px,0,0)`;
      trees.style.transform = `translate3d(${-(x * .5 % 1200) * k}px,0,0)`;
      dash.style.transform = `translate3d(${-(x % 120) * k}px,0,0)`;
      lamps.style.transform = `translate3d(${-(x % 420) * k}px,0,0)`;
      front.style.transform = `translate3d(${-(x * 1.6 % 1100) * k}px,0,0)`;
      for (const w of worlds) w.style.transform = `translate3d(${-x * k}px,0,0)`;
      for (const v of far) { // oncoming traffic, in the far lane
        const at = (v.dataset.at - x) * 2.2, on = Math.abs(at) * k < innerWidth / 2 + 300 * k;
        v.style.visibility = on ? 'visible' : 'hidden';
        if (on) v.style.transform = `translateX(${(at - 145) * k}px) scaleX(-1)`;
      }
      drive.style.setProperty('--d', clamp((p - .25) / .6).toFixed(3));
      const [cy, cr] = hop(x, -52, 55), [by, br] = hop(x, -172, -119);
      car.style.transform = `translate(${enter * k}px,${cy * k}px) rotate(${cr}deg)`;
      bike.style.transform = `translate(${enter * 1.25 * k}px,${by * k}px) rotate(${br}deg)`;
      drive.style.setProperty('--rot', `${((x + enter) * 3.37).toFixed(1)}deg`);
      const w = clamp((p - .4) / .24);
      walkers.style.transform = `translate(${w * -14 * k}px,${(w * 106 - 2) * k}px) scale(${-(.7 + w * .34)},${.7 + w * .34})`;
      walkers.style.opacity = clamp((1 - w) * 9);
      legs.forEach((leg, i) => { leg.style.transform = `rotate(${Math.sin(w * 26) * (i % 3 ? -23 : 23)}deg)`; });
      word.classList.toggle('on', p > .05 && p < .29);
      ask.classList.toggle('on', p > .36 && p < .72);
      ask.classList.toggle('right', p > .53);
      won.classList.toggle('on', p > .8);
      won.style.setProperty('--c', clamp((p - .8) / .12).toFixed(3));
      drive.classList.toggle('over', p > .8);
      const s = p < .32 ? 0 : p < .76 ? 1 : 2;
      if (s !== scene) { scene = s; says.forEach((el, i) => { el.className = i === s ? 'on' : i < s ? 'past' : ''; }); }
      return state.more;
    };
  }
  const inside = $('.inside');
  let moveInside = () => false;
  if (inside) onLang.push(() => { for (const img of $$('img[data-shot]', inside)) img.src = `/assets/app/${img.dataset.shot.replace('*', lang === 'it' ? 'it' : 'both')}.webp`; });
  // Load the scene's pictures two screens early, so the phone is never empty when it arrives.
  if (inside && 'IntersectionObserver' in window) new IntersectionObserver((seen, watch) => {
    if (!seen.some(e => e.isIntersecting)) return;
    for (const img of $$('img', inside)) img.loading = 'eager';
    watch.disconnect();
  }, { rootMargin: '200% 0px' }).observe(inside);
  if (inside) {
    const items = $$('.counts li', inside), nums = items.map(li => $('[data-to]', li));
    const write = (el, n) => { el.firstElementChild.textContent = ('plus' in el.dataset ? '+' : '') + number(n); };
    let shown = [];
    onLang.push(() => { shown = []; for (const el of nums) if (el) write(el, +el.dataset.to); });
    if (!calm) {
      inside.classList.add('live');
      const follow = pinned(inside), main = $('.main', inside), shots = $$('img', main), space = $('.space', inside);
      const groups = $$('.flies', inside).map(g => [...g.children]);
      const CUTS = [0, .34, .67, 1];
      let stage = -1;
      moveInside = () => {
        const state = follow();
        if (!state) return false;
        const p = Math.max(state.now, 0), slide = Math.min(state.now, 0);
        let at = 0;
        while (at < 2 && p >= CUTS[at + 1]) at++;
        if (at !== stage) {
          stage = at;
          items.forEach((li, i) => { li.classList.toggle('on', i === at); li.classList.toggle('past', i < at); });
          shots.forEach((img, i) => img.classList.toggle('on', i === at));
        }
        const X = Math.min(innerWidth, innerHeight * 1.7) / 2 + 110, Y = innerHeight / 2 + 110;
        let gulp = 0;
        groups.forEach((group, g) => {
          // the first group is already on its way while the scene slides in
          const s = (p - CUTS[g]) / (CUTS[g + 1] - CUTS[g]) + (g ? 0 : .2 * (1 + slide));
          group.forEach((el, i) => {
            const t = (s - i / group.length * .52) / .46;
            const on = t > 0 && t < 1;
            el.style.visibility = on ? 'visible' : 'hidden';
            if (!on) return;
            const a = i * 2.4 + g, far = (1 - t) ** 1.15;
            const up = Math.sin(a) < 0; // never over the number: those come in from the sides
            const near = t > .8 ? (1 - t) / .2 : 1;
            if (t > .8) gulp = Math.max(gulp, 1 - Math.abs(t - .9) * 10);
            el.style.transform = `translate(${(up ? Math.sign(Math.cos(a)) : Math.cos(a)) * far * X}px,${Math.max(Math.sin(a) * far * Y, -innerHeight * .11 * Math.min(1, far * 3))}px) rotate(${Math.sin(i * 5) * 26 * far}deg) scale(${.3 + .75 * near})`;
            el.style.opacity = Math.min(1, near * 1.6);
          });
          const el = nums[g];
          const n = Math.round(+el.dataset.to * (1 - (1 - clamp(s / .92)) ** 2));
          if (g === at && shown[g] !== n) { shown[g] = n; write(el, n); }
        });
        const f = clamp((p - .88) / .12), turn = Math.sin(p * 7) * 11;
        inside.classList.toggle('over', p > .88);
        space.style.setProperty('--f', (f * f * (3 - 2 * f)).toFixed(3));
        main.style.transform = `translateY(${-slide * 90}px) rotateY(${turn * (1 - f)}deg) scale(${1 + gulp * .025})`;
        return state.more;
      };
    }
  }
  /* ---- licences: every vehicle drives into its lane ---- */
  const lanes = calm ? null : $('.lanes');
  let moveLanes = () => false;
  if (lanes) {
    lanes.classList.add('live');
    const follow = pinned(lanes), rows = $$('li', lanes).map(li => [li, $('svg', li)]);
    moveLanes = () => {
      const state = follow();
      if (!state) return false;
      const q = (state.now + .7) / 1.4; // the first ones are already driving while the scene slides in
      rows.forEach(([li, svg], i) => {
        const t = clamp((q - i * .15) / .4), left = (1 - t) ** 3 * 420;
        svg.style.transform = `translateX(${-left}px)`;
        svg.style.setProperty('--rot', `${(-left * 2.4).toFixed(1)}deg`);
        li.classList.toggle('in', t > .5);
      });
      lanes.classList.toggle('over', q > .95);
      return state.more;
    };
  }
  const moveScrubs = () => {
    for (const el of scrubs) {
      const box = el.getBoundingClientRect();
      if (box.top > innerHeight + 200 || box.bottom < -200) continue;
      const v = clamp((innerHeight - box.top) / (innerHeight + box.height));
      el.style.setProperty('--v', v.toFixed(4));
      if (el.classList.contains('convoy')) el.style.setProperty('--rot', `${(v * 2600).toFixed(0)}deg`);
    }
  };

  const forced = new URLSearchParams(location.search).get('lang');
  let start = forced;
  try {
    if (forced === 'it' || forced === 'ar') localStorage.setItem(KEY, forced);
    start = localStorage.getItem(KEY) || forced;
  } catch {}
  if (start === 'it' && !arabicOnly) setLang('it');
  tick();
  timer = setInterval(tick, 1000);

  /* ---- step bars: one per section, filled as you read ---- */
  const main = $('main');
  const sections = $$(':scope > section', main);
  const bars = $('.bars');
  if (sections.length > 1) bars.append(...sections.map(() => document.createElement('i')));
  const fills = [...bars.children];
  const dock = $('.dock');
  const get = $('#get') || $('.page-hero');
  const last = $('.final') || $('.cta');
  let queued = false;
  const onScroll = () => {
    queued = false;
    root.classList.toggle('scrolled', scrollY > 30);
    const line = innerHeight * .75;
    const bottom = scrollY + innerHeight >= root.scrollHeight - 4;
    const boxes = sections.map(s => s.getBoundingClientRect());
    const gone = get && get.getBoundingClientRect().bottom < 60;
    const end = last && last.getBoundingClientRect().top < innerHeight;
    fills.forEach((f, i) => f.style.setProperty('--f', bottom ? 1 : Math.min(Math.max((line - boxes[i].top) / boxes[i].height, 0), 1).toFixed(3)));
    dock?.classList.toggle('show', !!gone && !end);
    moveScrubs();
    const a = moveDrive(), b = moveInside(), c = moveLanes();
    if (a || b || c) { queued = true; requestAnimationFrame(onScroll); }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  if (!('IntersectionObserver' in window)) { root.classList.remove('js'); startDeck(); return; }
  const loops = new IntersectionObserver(entries => { for (const e of entries) e.target.classList.toggle('idle', !e.isIntersecting); }, { rootMargin: '60px' });
  for (const el of $$('.quiz-stage, .stage, .shelves, .deck, .offer-strip')) loops.observe(el);

  const count = el => {
    if (calm) return;
    const end = +el.dataset.count, t0 = performance.now();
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
      if (e.target === deck) startDeck();
      $$('[data-count]', e.target).forEach(count);
    }
  }, { threshold: .1, rootMargin: '100000px 0px 0px' }); // parts above the screen count as seen: a fast scroll never leaves a blank section
  if (deck) seen.observe(deck);
  for (const el of $$('.head, .tabs, .try-it, .price, .final, .faq-list, .stats, .row, .licence, .topics, .steps, .cmp')) { el.classList.add('rv'); seen.observe(el); }
})();

/* Anonymous totals for / and /download/: visits, store taps, challenge taps, per link tag.
   No cookie, no visitor id, nothing stored in the browser (same rules as /challenge/ and /library/). */
(() => {
  const page = { '/': 'home', '/index.html': 'home', '/download/': 'download', '/download/index.html': 'download' }[location.pathname];
  if (!page || location.hostname !== 'patentina.it' || navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return;
  const params = new URLSearchParams(location.search);
  const src = (params.get('utm_source') || '').toLowerCase();
  const known = ['tiktok', 'instagram', 'facebook', 'messenger', 'whatsapp', 'youtube'];
  const tags = { source: !src ? 'direct' : known.includes(src) ? src : 'other' };
  for (const key of ['utm_medium', 'utm_campaign', 'utm_content']) {
    const v = params.get(key)?.toLowerCase();
    if (v && /^[a-z][a-z0-9_-]{0,39}$/.test(v) && !/\d{7}/.test(v)) tags[key] = v;
  }
  const track = (event, detail) => {
    try {
      fetch('https://iqtdjkmtvyfmpiirvqnn.supabase.co/functions/v1/free-library', {
        method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
        body: JSON.stringify({ event, book: '', ...tags, utm_term: detail, id: crypto.randomUUID() }),
      }).catch(() => {});
    } catch { /* counting must never break the page */ }
  };
  // Count a visit once, when the page is really on screen (not while it is preloaded in the background).
  const visit = () => { if (document.visibilityState !== 'visible') return; document.removeEventListener('visibilitychange', visit); track('site_view', page); };
  document.addEventListener('visibilitychange', visit);
  visit();
  const once = new Set();
  document.addEventListener('click', e => {
    const href = e.target.closest?.('a[href]')?.href || '';
    const what = href.startsWith('https://apps.apple.com/') ? 'apple' : href.startsWith('https://play.google.com/') ? 'google' : href.startsWith('https://patentina.it/challenge/') ? 'challenge' : '';
    if (!what || once.has(what)) return; // one tap per visit, so the numbers compare with visits
    once.add(what);
    if (what === 'challenge') track('site_challenge', page); else track('site_store', `${page}-${what}`);
  }, true);
})();
