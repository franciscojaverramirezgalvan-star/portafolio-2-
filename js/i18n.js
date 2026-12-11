/* Español / English. Traduce textos y atributos de la página sin tocar el HTML original:
   guarda el texto en español de cada nodo y lo cambia por su traducción del diccionario EN.
   También traduce lo que los scripts escriben después (avisos, errores, contadores). */
(() => {
  const EN = window.I18N_EN || {};
  const REGLAS = window.I18N_REGLAS || [];
  const ATRS = ['aria-label', 'placeholder', 'alt', 'title', 'data-t', 'data-d', 'content'];
  const ES = {}; Object.keys(EN).forEach(k => { ES[EN[k]] = k; });
  const raiz = document.documentElement;
  const original = new WeakMap(), originalAtr = new WeakMap();
  let lang = 'es', ocupado = false;

  const traducir = s => {
    const k = s.trim(); if (!k) return null;
    if (EN[k] != null) return s.replace(k, EN[k]);
    for (const [re, f] of REGLAS) { const m = k.match(re); if (m) return s.replace(k, f(m)); }
    return null;
  };
  // Si un script escribió un texto ya traducido, se recupera su versión en español
  const aEspanol = s => { const k = s.trim(); return ES[k] != null ? s.replace(k, ES[k]) : s; };
  const omitir = n => { const p = n.nodeType === 3 ? n.parentElement : n; return !p || p.closest('script,style,[data-noi18n]'); };

  const texto = n => {
    if (omitir(n)) return;
    if (!original.has(n)) original.set(n, aEspanol(n.data));
    const es = original.get(n), v = lang === 'en' ? (traducir(es) || es) : es;
    if (n.data !== v) n.data = v;
  };
  const atributos = el => {
    if (omitir(el)) return;
    let o = originalAtr.get(el);
    ATRS.forEach(a => {
      if (!el.hasAttribute(a)) return;
      if (a === 'content' && !(el.matches('meta[name="description"],meta[property^="og:"]') && !/og:(image|type|locale|url|site_name)/.test(el.getAttribute('property') || ''))) return;
      if (!o) { o = {}; originalAtr.set(el, o); }
      if (!(a in o)) o[a] = aEspanol(el.getAttribute(a));
      const v = lang === 'en' ? (traducir(o[a]) || o[a]) : o[a];
      if (el.getAttribute(a) !== v) el.setAttribute(a, v);
    });
  };
  const recorrer = r => {
    if (r.nodeType === 3) { texto(r); return; }
    if (r.nodeType !== 1) return;
    atributos(r);
    const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n; while ((n = w.nextNode())) n.nodeType === 3 ? texto(n) : atributos(n);
  };

  // Lo que los scripts cambian después también se traduce
  const vigia = new MutationObserver(ms => {
    if (ocupado) return; ocupado = true;
    for (const m of ms) {
      if (m.type === 'childList') m.addedNodes.forEach(recorrer);
      else if (m.type === 'characterData') { const n = m.target; if (!omitir(n)) { original.set(n, aEspanol(n.data)); texto(n); } }
      else if (m.type === 'attributes') { const o = originalAtr.get(m.target), v = m.target.getAttribute(m.attributeName); if (o && v != null) o[m.attributeName] = aEspanol(v); atributos(m.target); }
    }
    vigia.takeRecords(); ocupado = false;
  });

  const TITULO = { es: document.title, en: EN[document.title] || document.title };
  const boton = () => document.querySelector('.idioma');
  const poner = (l, animar) => {
    lang = l; ocupado = true;
    raiz.lang = l; document.title = TITULO[l];
    recorrer(raiz);
    vigia.takeRecords(); ocupado = false;
    const b = boton(); if (b) { b.setAttribute('aria-label', l === 'en' ? 'Leer en español' : 'Read in English'); b.title = b.getAttribute('aria-label'); b.setAttribute('aria-pressed', String(l === 'en')); }
    try { localStorage.setItem('idioma', l); } catch (e) {}
    if (animar) { raiz.classList.add('traduciendo'); setTimeout(() => raiz.classList.remove('traduciendo'), 400); }
    document.dispatchEvent(new CustomEvent('idioma', { detail: l }));
  };

  window.i18n = { t: s => (lang === 'en' && traducir(s)) || s, get lang() { return lang; }, poner };

  let inicial = null; try { inicial = localStorage.getItem('idioma'); } catch (e) {}
  if (inicial !== 'en' && inicial !== 'es') inicial = /^en\b/i.test(navigator.language || '') ? 'en' : 'es';
  poner(inicial);
  vigia.observe(raiz, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRS });
  const b = boton(); if (b) b.addEventListener('click', () => poner(lang === 'en' ? 'es' : 'en', true));
})();
