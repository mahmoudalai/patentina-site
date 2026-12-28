/*
 * patentina.it/patente-estera/ : does a foreign licence work in Italy?
 * Rules checked on 28 Dec 2026: ministry page "Conversione patente estera", circulars 15008/2025 (Morocco),
 * 18606/2025 (Tunisia), 11782/2026 (Algeria), 31762/2023 (Lebanon: no limit in the agreement).
 * When a rule changes: edit RULES or decide(), the date in checker.py, and run checker-test.mjs.
 * Links: /patente-estera/ or /patente-estera/?c=ma (country already chosen). Answers never leave the page.
 */
(() => {
  // rule: exam = not on the ministry's list | strict = refused from 6 years | soft = after 6 years with a revision exam | eu
  const RULES = {
    eg: ['مصر', 'المصرية', 'exam'], ma: ['المغرب', 'المغربية', 'strict'], tn: ['تونس', 'التونسية', 'strict'],
    dz: ['الجزائر', 'الجزائرية', 'strict'], sy: ['سوريا', 'السورية', 'exam'], iq: ['العراق', 'العراقية', 'exam'],
    jo: ['الأردن', 'الأردنية', 'exam'], lb: ['لبنان', 'اللبنانية', 'soft'], ly: ['ليبيا', 'الليبية', 'exam'],
    sd: ['السودان', 'السودانية', 'exam'], ps: ['فلسطين', 'الفلسطينية', 'exam'], ye: ['اليمن', 'اليمنية', 'exam'],
    sa: ['السعودية', 'السعودية', 'exam'], ae: ['الإمارات', 'الإماراتية', 'exam'], kw: ['الكويت', 'الكويتية', 'exam'],
    qa: ['قطر', 'القطرية', 'exam'], bh: ['البحرين', 'البحرينية', 'exam'], om: ['عُمان', 'العُمانية', 'exam'],
    mr: ['موريتانيا', 'الموريتانية', 'exam'], so: ['الصومال', 'الصومالية', 'exam'],
    eu: ['بلد في الاتحاد الأوروبي', 'الأوروبية', 'eu'], xx: ['بلد تاني', '', 'other'],
  };
  const FIRST = ['eg', 'ma', 'tn', 'dz', 'sy', 'iq', 'jo', 'lb', 'ly', 'sd'];

  /** Next question ('years' | 'before' | 'valid') or a result code. */
  function decide(c, a) {
    const rule = RULES[c][2];
    if (rule === 'eu' || rule === 'other') return { result: rule };
    if (!a.years) return { ask: 'years' };
    if (rule === 'exam') return { result: 'exam' };
    if (rule === 'strict' && a.years === '6+') return { result: 'late' };
    if (a.years !== 'none') {
      if (!a.before) return { ask: 'before' };
      if (a.before === 'no') return { result: 'after' };
    }
    if (!a.valid) return { ask: 'valid' };
    if (a.valid === 'no') return { result: 'expired' };
    if (a.years === '6+') return { result: 'revision' };
    return { result: a.years === 'none' ? 'soon' : 'yes' };
  }
  window.PATENTINA_CHECK = { RULES, decide };

  const IT = s => `<bdi lang="it">${s}</bdi>`;
  const ASK = {
    years: () => ['مسجّل إقامتك في إيطاليا من قد إيه؟',
      `احسب من يوم تسجيل عنوانك في البلدية (${IT('residenza')})، مش من يوم ما دخلت إيطاليا ولا من تاريخ ${IT('permesso di soggiorno')}.`,
      [['none', 'لسه مسجّلتش'], ['1-', 'أقل من سنة'], ['1-6', 'من سنة لأقل من ٦ سنين'], ['6+', '٦ سنين أو أكتر']]],
    before: c => c === 'ma'
      ? ['رخصتك كانت نهائية قبل ما تسجّل إقامتك؟', 'يعني طلّعتها وبقت نهائية، مش مؤقتة، قبل تاريخ تسجيل عنوانك في إيطاليا.', [['yes', 'أيوه، قبلها'], ['no', 'لأ، بعدها']]]
      : ['طلّعت الرخصة قبل ما تسجّل إقامتك؟', 'قارن تاريخ إصدار الرخصة بتاريخ تسجيل عنوانك في إيطاليا.', [['yes', 'أيوه، قبلها'], ['no', 'لأ، بعدها']]],
    valid: () => ['الرخصة لسه سارية؟', 'بُص على تاريخ الانتهاء المكتوب عليها.', [['yes', 'أيوه، سارية'], ['no', 'لأ، انتهت']]],
  };

  const DOCS = 'لازم معاها رخصة دولية طالعة من بلدك، أو ترجمة رسمية للإيطالي.';
  function driving(years) {
    if (years === 'none' || years === '1-') return ['ok', `تقدر تسوق بيها لحد سنة من يوم تسجيل الإقامة، طول ما هي سارية. ${DOCS}`];
    return ['no', 'عدّت سنة على إقامتك، فمينفعش تسوق بيها في إيطاليا دلوقتي، حتى لو لسه سارية.'];
  }
  const ORIGINAL = 'الرخصة تكون أصلية، مش متحوّلة من رخصة بلد إيطاليا مبتحوّلش رخصته.';
  const EMBASSY = 'هتحتاج إقرار بصحة الرخصة وترجمة ليها من السفارة أو القنصلية اللبنانية.';
  const EXAM = 'محتاج تنجح في امتحان الرخصة الإيطالية: نظري وعملي.';

  // tone, title, lead, points. Points are [mark, text]; mark: ok | no | do
  function answer(c, a, result) {
    const [, adj] = RULES[c], drive = a.years && driving(a.years), lb = c === 'lb' ? [['do', EMBASSY]] : [];
    switch (result) {
      case 'exam': return ['no', `الرخصة ${adj} مبتتحوّلش`, `بلدك مش في قائمة وزارة النقل الإيطالية. ${EXAM}`, [drive]];
      case 'late': return ['no', 'فات وقت التحويل', `الرخصة ${adj} بتتحوّل بس لو مسجّل إقامتك من أقل من ٦ سنين. ${EXAM}`, [drive]];
      case 'after': return ['no', 'مينفعش تتحوّل من غير امتحان', `لازم الرخصة ${adj} تكون ${c === 'ma' ? 'طالعة ونهائية' : 'طالعة'} قبل تسجيل الإقامة. ${EXAM}`, [drive]];
      case 'expired': return ['wait', 'مش بالشكل ده', 'التحويل محتاج رخصة سارية يوم ما تقدّم الطلب.',
        [['do', `اسأل مكتب ${IT('Motorizzazione')} قبل ما تجدّدها في بلدك، واتأكد إنهم هيقبلوها بعد التجديد.`], ['no', 'مينفعش تسوق برخصة منتهية.'],
          ...(c === 'lb' ? [] : [['do', 'التقديم لازم يكون قبل ما تكمّل ٦ سنين إقامة.']])]];
      case 'revision': return ['wait', 'ينفع، بس بامتحان مراجعة', 'عدّيت ٦ سنين إقامة. تقدر تقدّم على التحويل، بس هيطلبوا منك امتحان مراجعة.',
        [['no', 'لو منجحتش، الرخصة الإيطالية بتتلغي، ورخصتك اللبنانية مبترجعش ليك.'], ...lb, drive]];
      case 'soon': return ['yes', 'ينفع، بعد ما تسجّل إقامتك', `الرخصة ${adj} بتتحوّل من غير امتحان. أول خطوة تسجّل عنوانك في البلدية.`,
        [['do', c === 'ma' ? 'اتأكد إنها بقت نهائية، مش مؤقتة، قبل ما تسجّل.' : 'لازم تكون طلّعتها قبل يوم التسجيل.'],
          ['do', c === 'lb' ? 'قدّم قبل ما تكمّل ٦ سنين إقامة، عشان ميطلبوش امتحان مراجعة.' : 'قدّم قبل ما تكمّل ٦ سنين إقامة. بعدها الطلب بيترفض.'], ['do', ORIGINAL], ...lb, drive]];
      case 'yes': return ['yes', 'أيوه، ينفع تتحوّل', `الرخصة ${adj} بتتحوّل لرخصة إيطالية من غير امتحان.`,
        [['do', c === 'lb' ? 'قدّم قبل ما تكمّل ٦ سنين إقامة، عشان ميطلبوش امتحان مراجعة.' : 'قدّم قبل ما تكمّل ٦ سنين إقامة. بعدها الطلب بيترفض.'], ['do', ORIGINAL], ...lb, drive]];
      case 'eu': return ['yes', 'أيوه، تنفع', 'رخصة الاتحاد الأوروبي بتتعامل زي الرخصة الإيطالية طول ما هي سارية.',
        [['do', 'لو ملهاش تاريخ انتهاء، أو مدتها أطول من المدة الأوروبية، لازم تحوّلها بعد سنتين إقامة.'],
          ['no', 'لو هي أصلًا متحوّلة من رخصة بلد إيطاليا مبتحوّلش رخصته، زي مصر، مينفعش تتجدّد أو تتحوّل هنا.']]];
      default: return ['wait', 'بُص على القائمة الرسمية', 'لو بلدك في قائمة وزارة النقل، رخصتك ممكن تتحوّل بشروط. لو مش فيها، محتاج الامتحان الإيطالي.', []];
    }
  }
  const NEEDS_EXAM = ['exam', 'late', 'after'];
  const shareText = (c, result) => {
    const [, adj, rule] = RULES[c];
    if (rule === 'exam') return `الرخصة ${adj} مبتتحوّلش في إيطاليا، لازم امتحان. شوف رخصة بلدك تنفع ولا لأ 👇`;
    if (rule === 'strict' || rule === 'soft') return `الرخصة ${adj} بتتحوّل في إيطاليا من غير امتحان، بس بشروط ومدة محدودة. شوف حالتك 👇`;
    return 'رخصة بلدك تنفع في إيطاليا ولا لأ؟ اعرف في نص دقيقة 👇';
  };

  // ---- page
  const $ = s => document.querySelector(s);
  const box = $('[data-check]');
  if (!box) return;
  const params = new URLSearchParams(location.search);

  // Anonymous totals only, same rules as the library: no cookie, no person id. The server ignores names it does not know.
  const SOURCES = ['tiktok', 'instagram', 'facebook', 'messenger', 'whatsapp', 'youtube'];
  const src = (params.get('utm_source') || '').toLowerCase();
  const tags = { source: !src ? 'direct' : SOURCES.includes(src) ? src : 'other' };
  for (const key of ['utm_medium', 'utm_campaign', 'utm_content']) {
    const v = params.get(key)?.toLowerCase();
    if (v && /^[a-z][a-z0-9_-]{0,39}$/.test(v) && !/\d{7}/.test(v)) tags[key] = v;
  }
  const quiet = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || location.hostname !== 'patentina.it';
  function track(event, detail) {
    if (quiet) return;
    try {
      fetch('https://iqtdjkmtvyfmpiirvqnn.supabase.co/functions/v1/free-library', {
        method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
        body: JSON.stringify({ event, book: '', ...tags, utm_term: detail, id: crypto.randomUUID() }),
      }).catch(() => {});
    } catch { /* counting must never break the page */ }
  }

  let country = '', answers = {}, order = [];
  const button = (value, label) => `<button type="button" data-pick="${value}">${label}</button>`;
  function paint(html, focus = true) {
    box.innerHTML = html;
    if (!focus) return;
    box.querySelector('h2').focus({ preventScroll: true });
    const top = box.getBoundingClientRect().top;
    if (top < 70 || top > innerHeight * .4) scrollTo({ top: scrollY + top - 84, behavior: 'instant' });
  }
  const back = '<button type="button" class="text-button" data-back>رجوع</button>';

  function countries(focus) {
    const list = codes => `<div class="ck-grid">${codes.map(c => button(c, RULES[c][0])).join('')}</div>`;
    const rest = Object.keys(RULES).filter(c => !FIRST.includes(c));
    paint(`<h2 tabindex="-1">رخصتك طالعة من أنهي بلد؟</h2><p class="ck-hint">البلد اللي طلّعت الرخصة، حتى لو جنسيتك حاجة تانية.</p>
${list(FIRST)}<details class="ck-more"><summary>بلد تاني</summary>${list(rest)}</details>`, focus);
  }
  function step() {
    const next = decide(country, answers);
    if (next.ask) {
      const [title, hint, options] = ASK[next.ask](country);
      box.dataset.ask = next.ask;
      return paint(`<p class="ck-tag">${country === 'eu' || country === 'xx' ? '' : `الرخصة ${RULES[country][1]}`}</p><h2 tabindex="-1">${title}</h2><p class="ck-hint">${hint}</p>
<div class="ck-list">${options.map(o => button(...o)).join('')}</div>${back}`);
    }
    const [tone, title, lead, points] = answer(country, answers, next.result);
    const exam = NEEDS_EXAM.includes(next.result), text = `${shareText(country, next.result)}\nhttps://patentina.it/patente-estera/?utm_source=whatsapp&utm_medium=friend`;
    const tpl = $('#ck-actions').content.cloneNode(true);
    tpl.querySelector('[data-exam]').hidden = !exam;
    tpl.querySelector('[data-guide]').hidden = exam || next.result === 'eu' || next.result === 'other';
    tpl.querySelector('[data-official]').hidden = next.result !== 'other';
    tpl.querySelector('[data-whatsapp]').href = `https://wa.me/?text=${encodeURIComponent(text)}`;
    delete box.dataset.ask;
    paint(`<div class="ck-result ${tone}"><h2 tabindex="-1">${title}</h2><p>${lead}</p></div>
${points.length ? `<ul class="ck-points">${points.map(([m, t]) => `<li class="${m}">${t}</li>`).join('')}</ul>` : ''}<div class="ck-actions"></div>
<p class="ck-again">${back}<button type="button" class="text-button" data-restart>ابدأ من الأول</button></p>`);
    box.querySelector('.ck-actions').append(tpl);
    track('checker_result', `${country}-${next.result}`);
  }

  box.addEventListener('click', e => {
    const b = e.target.closest('button,a'); if (!b) return;
    if (b.dataset.pick) {
      if (!country) { country = b.dataset.pick; track('checker_start', country); }
      else { answers[box.dataset.ask] = b.dataset.pick; order.push(box.dataset.ask); }
      step();
    } else if ('back' in b.dataset) {
      if (order.length) { delete answers[order.pop()]; step(); } else { country = ''; countries(); }
    } else if ('restart' in b.dataset) { country = ''; answers = {}; order = []; countries(); }
    else if ('whatsapp' in b.dataset) track('checker_share', 'whatsapp');
  });

  const asked = params.get('c');
  if (asked && Object.hasOwn(RULES, asked)) { country = asked; step(); scrollTo(0, 0); } else countries(false);
  track('checker_view', params.get('utm_medium') === 'friend' ? 'friend' : 'new');
})();
