/*
 * Arabic / Italian switch for patentina.it (download + library pages).
 * Arabic is the page's own HTML. Italian is applied on top from the tables below, and the
 * Arabic original is kept so switching back restores it exactly. The choice is remembered
 * (localStorage) and can be forced with ?lang=it or ?lang=ar. Other scripts can follow the
 * language through the `patentina:lang` event on window (offer.js does).
 */
(() => {
  const KEY = 'patentina-lang';
  const forced = new URLSearchParams(location.search).get('lang');
  let stored = null;
  try {
    if (forced === 'it' || forced === 'ar') localStorage.setItem(KEY, forced);
    stored = localStorage.getItem(KEY);
  } catch {}

  const toLatin = text => text.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const pagesOf = el => toLatin(el.textContent).match(/\d+/)?.[0] || '';
  const tail = text => ({ tail: text });
  const attr = (name, value) => ({ attr: name, value });

  const books = {
    'segnaletica-orizzontale': 'Come leggere le strisce e scegliere la corsia',
    'semafori-agenti': 'Le luci dei semafori e i gesti del vigile',
    'uso-luci': 'Quali luci scegliere di notte, con pioggia e nebbia',
    '100-trappole': 'Cento quesiti insidiosi con soluzioni spiegate',
    'italiano-patente': 'Negazioni, eccezioni e condizioni nei quiz',
    'distanza-arresto': 'Calcola i metri percorsi e distingui reazione e frenata',
    'sorpasso': 'Le fasi della manovra e le situazioni di divieto',
    'meccanica': 'Pneumatici, freni e manutenzione di base',
    'ripasso-finale': 'Ripassa le regole e mettiti alla prova con 30 domande',
    '100-parole': "Le 100 parole più importanti da conoscere per l'esame",
    '100-segnali': 'I 100 segnali stradali più importanti da conoscere',
    'domande-gemelle': 'Le domande simili e come distinguerle facilmente',
    'numeri-esame': "I numeri più importanti da memorizzare prima dell'esame",
    'guida-esame': "La tua guida per arrivare all'esame pronto e sicuro di te",
    'spie-cruscotto': 'Le spie e i simboli del cruscotto, spiegati',
    'fermata-sosta': 'Le regole di fermata e sosta e la differenza tra le due',
    'precedenza-incroci': 'La precedenza agli incroci: chi passa per primo',
    'punti-sanzioni': 'Punti della patente, infrazioni e sanzioni',
  };

  const download = [
    ['.skip-link', 'Vai al contenuto'],
    ['.header nav', attr('aria-label', 'Menu')],
    ['.footer nav', attr('aria-label', 'Supporto e termini')],
    ['.header nav a[href="#features"]', 'Funzioni'],
    ['.header nav a[href="/library/"]', 'Libri gratis'],
    ['.hero .eyebrow > span', 'Teoria della patente in Italia'],
    ['#hero-title', 'Studia la patente in arabo<br><span>e allenati in italiano</span>'],
    ['.hero-description', "Capisci le regole della strada nella tua lingua e rispondi alle domande nel formato dell'esame italiano. Dalla prima lezione all'ultima simulazione, tutto in un'unica app."],
    ['#get > p', 'Download gratuito su <bdi lang="en">iPhone</bdi> e <bdi lang="en">Android</bdi>'],
    ['[data-store-help]', 'Lo store non si apre?'],
    ['.stats > div:nth-child(1) dt', 'Lezioni di teoria per argomento'],
    ['.stats > div:nth-child(1) dd', '24'],
    ['.stats > div:nth-child(2) dt', 'Domande per allenarti'],
    ['.stats > div:nth-child(2) dd', '<bdi dir="ltr">+7.000</bdi>'],
    ['.stats > div:nth-child(3) dt', 'Esami simulati'],
    ['.stats > div:nth-child(3) dd', '476'],
    ['#features-title', "Dalla regola all'esame."],
    ['.features > .section-heading:first-child p', 'Studia la lezione, prova le sue domande e, quando sei pronto, mettiti alla prova a tempo.'],
    ['.feature-theory h3', 'Capisci la teoria con le immagini'],
    ['.feature-theory .feature-copy p', 'Ogni argomento è spiegato in arabo egiziano, con disegni che chiariscono la regola: dalle parti della strada ai segnali e alle precedenze. Il termine italiano è accanto al suo significato, così lo riconosci quando arriva nella domanda.'],
    ['.feature-quiz h3', 'Rispondi alle domande della lezione'],
    ['.feature-quiz .feature-copy p', 'Rispondi vero o falso alle domande della lezione che hai studiato. La domanda è in italiano, con la traduzione in arabo. Se sbagli, la spiegazione ti mostra perché la risposta giusta è vera o falsa.'],
    ['.feature-exam h3', "Prova l'esame a tempo"],
    ['.feature-exam .feature-copy p', 'Rispondi a 30 domande in italiano in 20 minuti. Alla fine vedi il risultato e rivedi le risposte, per capire cosa ripassare.'],
    ['.practice-heading h2', 'Altri modi per fissare quello che hai imparato.'],
    ['.feature-video h3', 'Un termine in un video breve'],
    ['.feature-video .feature-copy p', "Ascolta la parola in italiano e guarda il suo significato in arabo, in un'animazione che ti mostra quando si usa."],
    ['.feature-mistakes h3', 'Ripassa le domande sbagliate'],
    ['.feature-mistakes .feature-copy p', 'Torna alle domande a cui hai risposto male, leggi la spiegazione e riprova.'],
    ['.feature-game h3', 'Chi passa per primo?'],
    ['.feature-game .feature-copy p', 'Metti in ordine i veicoli in incroci diversi e allenati sulle regole di precedenza.'],
    ['#faq-title', 'Domande frequenti'],
    ['.faq-list details:nth-child(1) summary', 'Cosa posso provare gratis?'],
    ['.faq-list details:nth-child(1) p', "Il download è gratuito. Puoi iniziare con la teoria della prima lezione e i suoi quiz, le prime 5 simulazioni d'esame, i primi 5 livelli del gioco degli incroci e la prima lezione di vocabolario."],
    ['.faq-list details:nth-child(2) summary', "In che lingua sono le domande nell'app?"],
    ['.faq-list details:nth-child(2) p', "Nell'allenamento la domanda appare in italiano, con traduzione e spiegazione in arabo egiziano. La simulazione mostra le domande in italiano, per abituarti al formato dell'esame."],
    ['.faq-list details:nth-child(3) summary', 'Come sblocco il resto dei contenuti?'],
    ['.faq-list details:nth-child(3) p', "Premium sblocca tutte le lezioni e l'allenamento. Puoi scegliere un abbonamento mensile con rinnovo automatico oppure pagare una volta sola per l'accesso a vita. Il prezzo finale appare nello store prima di confermare l'acquisto."],
    ['.faq-list details:nth-child(4) summary', "L'app è disponibile su Android?"],
    ['.faq-list details:nth-child(4) p', 'Sì. Patentina è su <bdi lang="en">Google Play</bdi> per Android e su <bdi lang="en">App Store</bdi> per iPhone. Stessa app, stessi contenuti.'],
    ['#final-title', 'Inizia con la teoria e le prime domande.'],
    ['.download-qr figcaption', "Inquadra il codice con la fotocamera del telefono"],
    ['.footer nav a[href$="support.html"]', 'Supporto'],
    ['.footer nav a[href$="privacy.html"]', 'Privacy'],
    ['.footer nav a[href$="terms.html"]', 'Termini'],
    ['#store-dialog-title', 'Apri la pagina nel browser'],
    ['.store-dialog > p:not(.copy-status)', "Se lo store non si apre dall'app, apri il menu di condivisione o <bdi>···</bdi> e scegli <bdi lang=\"it\">Apri nel browser</bdi> o <bdi lang=\"en\">Open in Safari</bdi>. Poi tocca di nuovo il pulsante per scaricare."],
    ['label[for="download-url"]', 'Link per scaricare'],
    ['.store-dialog [data-copy]', 'Copia il link'],
    ['.dialog-actions a', "Apri l'<bdi lang=\"en\">App Store</bdi>"],
  ];

  const libraryCommon = [
    ['a.skip', 'Vai al contenuto'],
    ['header.top .btn', "Scarica l'app"],
    ['.foot a[href*="privacy"]', 'Privacy'],
    ['.foot a[href^="mailto"]', 'Supporto'],
    ['.foot-note', 'Contiamo visite e download solo come numeri aggregati, senza cookie e senza sapere chi sei.'],
    ['#share-title', 'Condividi il link'],
    ['label[for="share-url"]', 'Link da condividere'],
    ['#share-dialog [data-copy]', 'Copia il link'],
    ['#share-dialog .btn-text', 'Chiudi'],
    ['#share-dialog [data-whatsapp]', 'WhatsApp'],
    ['.help summary', 'Se il download non funziona'],
    ['.help > p', 'Apri la pagina in <bdi lang="en">Safari</bdi> o <bdi lang="en">Chrome</bdi> e scarica il libro senza problemi.'],
    ['.help li:nth-child(1)', 'Da TikTok, Instagram o Facebook tocca i tre puntini e scegli «Apri nel browser», se c’è. Se non c’è, copia il link e aprilo tu.'],
    ['.help li:nth-child(2)', '<bdi lang="en">iPhone</bdi>: se il libro si apre in anteprima, tocca «Condividi» e poi «Salva in File».'],
    ['.help li:nth-child(3)', '<bdi lang="en">Android</bdi>: se il libro si apre in anteprima, tocca il pulsante di download o scegli «Scarica» dal menu del browser. Lo trovi nei download.'],
    ['button[data-share]:not(.share-mini)', tail(' Condividi il link')],
    ['a[data-event="download_request"]', 'Scarica PDF'],
    ['.size > span:first-child', el => `${pagesOf(el)} pagine`],
    ['#app-heading', 'Continua a studiare con l’app <bdi lang="it">Patentina</bdi>'],
    ['.checks li:nth-child(1)', 'Il programma spiegato in arabo'],
    ['.checks li:nth-child(2)', 'Brevi video didattici'],
    ['.checks li:nth-child(3)', 'Domande d’esame con le risposte spiegate'],
    ['.checks li:nth-child(4)', 'Simulazione dell’esame ufficiale'],
    ['.checks li:nth-child(5)', 'Giochi didattici interattivi'],
    ['.checks li:nth-child(6)', 'I tuoi progressi sempre sotto controllo'],
    ['.app p', 'Tutti i libri della biblioteca sono gratis. Nell’app puoi fare tutta la prima lezione gratis e sbloccare il resto con <bdi lang="en">Premium</bdi> a pagamento.'],
    ['.app .btn-primary', 'Scarica l’app gratis'],
    ['.app .stores-note', 'Disponibile su <bdi lang="en">App Store</bdi> e <bdi lang="en">Google Play</bdi>'],
    ...Object.entries(books).flatMap(([slug, text]) => [
      [`.card[data-book="${slug}"] .card-copy > p`, text],
      [`body[data-book="${slug}"] .detail p`, text],
    ]),
  ];

  const libraryIndex = [
    ['.hero .eyebrow', () => `${document.querySelectorAll('.card').length} libri <bdi lang="en">PDF</bdi> · senza registrazione`],
    ['.hero h1', 'Riassunti della patente italiana <em>gratis</em>'],
    ['.hero-description', "Le parole, i segnali, le domande simili e i numeri dell'esame più importanti, spiegati in arabo egiziano. Leggili sul telefono o scaricali."],
    ['.hero a[href="#books"]', 'Vedi i libri'],
    ['#books-heading', 'Scegli il libro che ti serve'],
    ['.section-head > div > p:first-of-type', 'Leggi online o scarica il <bdi lang="en">PDF</bdi>. Tutti i libri sono gratis.'],
    ['a[data-event="download_all_request"]', 'Scarica tutti i libri · ZIP'],
    ['.search .sr-only', 'Cerca un libro in arabo o in italiano'],
    ['#search', attr('placeholder', 'Cerca un libro')],
    ['#search-empty', "Nessun libro trovato. Prova un'altra parola, in arabo o in italiano."],
    ['.card a[data-event="read_click"]', 'Leggi il libro'],
  ];

  const bookPage = [
    ['.crumb a', 'Biblioteca gratuita Patentina'],
    ['.free-label', 'Gratis'],
    ['.detail .btn-text', 'Apri il PDF nel browser'],
    ['[data-reader="prev"]', 'Precedente'],
    ['[data-reader="next"]', 'Successiva'],
    ['[data-reader="fit"]', 'Adatta alla larghezza'],
    ['.reader-tools .actions > span', el => `di ${pagesOf(el)}`],
    ['label[for="page-number"]', 'Numero di pagina'],
    ['[data-reader="minus"]', attr('aria-label', 'Rimpicciolisci la pagina')],
    ['[data-reader="plus"]', attr('aria-label', 'Ingrandisci la pagina')],
    ['[data-reader="fullscreen"]', attr('aria-label', 'Schermo intero')],
    ['.reader', attr('aria-label', 'Lettore del libro')],
    ['.crumb', attr('aria-label', 'Sei qui')],
    ['.reader-error', tail('Si è verificato un problema nell’apertura del libro. ')],
    ['[data-reader="retry"]', 'Riprova'],
  ];

  const isBook = Boolean(document.body.dataset.book);
  const isLibrary = location.pathname.startsWith('/library');
  const table = isLibrary ? [...libraryCommon, ...(isBook ? bookPage : libraryIndex)] : download;
  const titles = {
    ar: document.title,
    it: isBook
      ? `${document.querySelector('.detail h1')?.textContent.trim()} | Libro gratis di Patentina`
      : isLibrary ? 'Biblioteca gratuita Patentina | Patente B in arabo' : 'Patentina | La patente italiana spiegata in arabo',
  };
  const root = document.documentElement;
  const original = { lang: root.lang, dir: root.dir };
  const saved = new Map();

  const lastText = el => [...el.childNodes].reverse().find(node => node.nodeType === 3 && node.textContent.trim());

  function apply(lang) {
    for (const [selector, value] of table) {
      for (const el of document.querySelectorAll(selector)) {
        if (value && value.attr) {
          const key = el.getAttribute(value.attr);
          if (!saved.has(el)) saved.set(el, { attr: value.attr, value: key });
          el.setAttribute(value.attr, lang === 'it' ? value.value : saved.get(el).value);
        } else if (value && value.tail) {
          const node = lastText(el);
          if (!node) continue;
          if (!saved.has(el)) saved.set(el, { tail: node.textContent });
          node.textContent = lang === 'it' ? value.tail : saved.get(el).tail;
        } else {
          if (!saved.has(el)) saved.set(el, { html: el.innerHTML });
          el.innerHTML = lang === 'it' ? (typeof value === 'function' ? value(el) : value) : saved.get(el).html;
        }
      }
    }
    root.lang = lang === 'it' ? 'it' : original.lang;
    root.dir = lang === 'it' ? 'ltr' : original.dir;
    root.classList.toggle('lang-it', lang === 'it');
    document.title = titles[lang];
    for (const button of pill.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
    placePill(lang);
    window.patentinaLang = lang;
    window.dispatchEvent(new CustomEvent('patentina:lang', { detail: lang }));
  }

  const style = document.createElement('style');
  style.textContent = `
.lx{display:inline-flex;direction:ltr;border:1px solid #ffffff2e;border-radius:999px;padding:2px;background:#ffffff0f;flex:none}
.lx button{min-width:32px;min-height:30px;border:0;border-radius:999px;padding:4px 7px;background:none;color:#b9c3d2;font:800 13px/1 "Avenir Next",system-ui,sans-serif;letter-spacing:.04em;cursor:pointer}
.lx button[aria-pressed="true"]{background:#ff8a4f;color:#201218}
.lx-group{display:inline-flex;align-items:center;gap:8px;min-width:0}
@media (max-width:520px){.header{column-gap:10px}.header .brand{font-size:20px;gap:8px}.header .brand img{inline-size:30px;block-size:30px}.header nav{column-gap:12px}.header nav a{font-size:.85rem}}
@media (max-width:420px){.lx button{min-width:28px;padding:4px 6px;font-size:12px}.lx-group{gap:6px}}
html.lang-it body{font-family:"Avenir Next",system-ui,-apple-system,"Segoe UI",sans-serif}
html.lang-it .detail h1, html.lang-it .hero h1{letter-spacing:-.01em}`;
  document.head.append(style);

  const pill = document.createElement('div');
  pill.className = 'lx';
  pill.setAttribute('role', 'group');
  pill.setAttribute('aria-label', 'Lingua · اللغة');
  pill.innerHTML = '<button type="button" data-lang="ar" lang="ar" title="العربية">AR</button><button type="button" data-lang="it" lang="it" title="Italiano">IT</button>';
  pill.addEventListener('click', event => {
    const lang = event.target.closest('button')?.dataset.lang;
    if (!lang || lang === window.patentinaLang) return;
    try { localStorage.setItem(KEY, lang); } catch {}
    apply(lang);
  });

  // The switch always sits in the top-right corner: next to the logo in Arabic (right-to-left),
  // after the last header item in Italian (left-to-right).
  const header = document.querySelector('body > header');
  const wrap = el => {
    const group = document.createElement('span');
    group.className = 'lx-group';
    el.replaceWith(group);
    group.append(el);
    return group;
  };
  const brand = header?.querySelector(':scope > .brand');
  const end = brand?.nextElementSibling;
  const startGroup = brand && wrap(brand);
  const endGroup = end && wrap(end);
  function placePill(lang) {
    if (!startGroup || !endGroup) return;
    if (lang === 'it') endGroup.append(pill);
    else startGroup.prepend(pill);
  }

  // The PDF reader writes its status line itself (page N of M, loading…): translate it as it changes.
  const readerStatus = document.querySelector('.reader-status');
  if (readerStatus) {
    const translateStatus = () => {
      if (window.patentinaLang !== 'it') return;
      const raw = toLatin(readerStatus.textContent);
      if (!/[\u0600-\u06FF]/.test(raw)) return;
      const page = raw.match(/(\d+)\D+(\d+)/);
      readerStatus.textContent = page ? `Pagina ${page[1]} di ${page[2]}`
        : /بنفتح/.test(raw) ? 'Apertura della pagina…'
        : /بنحمّل/.test(raw) ? `Caricamento del libro… ${raw.replace(/[^\d%]/g, '')}`.trim()
        : /ملء الشاشة/.test(raw) ? 'Lo schermo intero non è disponibile in questo browser.'
        : raw;
    };
    new MutationObserver(translateStatus).observe(readerStatus, { childList: true, characterData: true, subtree: true });
    window.addEventListener('patentina:lang', translateStatus);
  }

  apply(stored === 'it' ? 'it' : 'ar');
})();
