/* Library pages: filter tiles, Italian for attributes and for texts written by library.mjs / reader.mjs, dock hidden while reading. */
(() => {
  const root = document.documentElement;
  const $$ = s => [...document.querySelectorAll(s)];
  const list = document.querySelector('.books');
  const chips = $$('.chips .choice');
  const search = document.querySelector('#search');
  const show = cat => { list.dataset.show = cat; for (const c of chips) c.setAttribute('aria-pressed', String(c.dataset.cat === cat)); };
  for (const chip of chips) chip.addEventListener('click', () => {
    if (search.value) { search.value = ''; search.dispatchEvent(new Event('input')); }
    show(chip.dataset.cat);
  });
  search?.addEventListener('input', () => { if (search.value) show('all'); });

  const latin = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const italian = [
    [/^صفحة (\d+) من (\d+)/, 'Pagina $1 di $2'], [/^بنفتح الصفحة.*/, 'Apro la pagina…'], [/^بنحمّل الكتاب… ?(\d+)?.*/, (_, n) => n ? `Carico il libro… ${n}%` : 'Carico il libro…'],
    [/^ملء الشاشة.*/, 'Lo schermo intero non è disponibile in questo browser.'], [/^عدد النتائج (\d+)/, 'Risultati: $1'], [/^مفيش كتب.*/, 'Nessun libro trovato'],
    [/^اتنسخ اللينك.*/, 'Link copiato.'], [/^اختار «نسخ».*/, 'Scegli «Copia» dal menu del browser.'], [/^اللينك متحدّد.*/, 'Il link è selezionato: tienilo premuto e scegli Copia.'],
  ];
  const live = $$('.reader-status, #search-status, .copy-status');
  const translate = () => {
    if (root.lang !== 'it') return;
    for (const el of live) {
      const raw = latin(el.textContent.trim());
      const hit = /[\u0600-\u06ff]/.test(raw) && italian.find(([rx]) => rx.test(raw));
      if (hit) el.textContent = raw.replace(hit[0], hit[1]);
    }
  };
  const seen = new MutationObserver(translate);
  for (const el of live) seen.observe(el, { childList: true, characterData: true, subtree: true });
  const attributes = () => {
    for (const el of $$('[data-it-placeholder]')) { el.dataset.arPlaceholder ??= el.placeholder; el.placeholder = root.lang === 'it' ? el.dataset.itPlaceholder : el.dataset.arPlaceholder; }
    translate();
  };
  new MutationObserver(attributes).observe(root, { attributes: true, attributeFilter: ['lang'] });
  attributes();

  const reader = document.querySelector('.reader');
  if (reader) new IntersectionObserver(([x]) => root.classList.toggle('reading', x.isIntersecting)).observe(reader);
})();
