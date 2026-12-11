/* Arquitectura interactiva de OpenStack y tarjetas de certificados */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sinMov = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Diálogo de la nube ---------- */
  const d = $('#nube');
  if (d) {
    [...d.querySelectorAll('.dlg > *')].forEach((el, i) => el.style.setProperty('--d', i));
    $$('.serv', d).forEach((b, i) => b.style.setProperty('--s', i));
    const info = $('.serv-info', d), servs = $$('.serv', d);
    const elegir = b => {
      servs.forEach(o => o.setAttribute('aria-pressed', String(o === b)));
      info.querySelector('b').textContent = b.textContent;
      info.querySelector('p').textContent = b.dataset.d;
      info.classList.remove('entra'); void info.offsetWidth; info.classList.add('entra');
    };
    servs.forEach(b => { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => elegir(b)); });
    // Si cambia el idioma, el texto del panel se vuelve a tomar del botón activo
    document.addEventListener('idioma', () => { const a = servs.find(b => b.getAttribute('aria-pressed') === 'true'); if (a) elegir(a); });

    let origen = null;
    const abrir = b => {
      origen = b; d.showModal(); elegir(servs[0]);
      if (sinMov) return;
      const r = d.getBoundingClientRect(), q = b.getBoundingClientRect();
      d.style.transformOrigin = (q.left + q.width / 2 - r.left) + 'px ' + (q.top + q.height / 2 - r.top) + 'px';
      d.classList.remove('saliendo', 'entrando'); void d.offsetWidth; d.classList.add('entrando');
    };
    const cerrar = () => {
      if (!d.open || d.classList.contains('saliendo')) return;
      if (sinMov) { d.close(); return; }
      d.classList.remove('entrando'); d.classList.add('saliendo');
      const fin = e => { if (e.target !== d) return; d.removeEventListener('animationend', fin); d.classList.remove('saliendo'); d.close(); };
      d.addEventListener('animationend', fin);
    };
    $$('[data-nube]').forEach(b => b.addEventListener('click', () => abrir(b)));
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) cerrar(); });
    d.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
    d.addEventListener('close', () => { if (origen) origen.focus(); });
  }

  /* ---------- Certificados ---------- */
  const certs = $$('.cert');
  certs.forEach((c, i) => c.style.setProperty('--i', i % 3));
  if (!sinMov) {
    const io = new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }), { threshold: .2 });
    certs.forEach(c => { c.classList.add('rv'); io.observe(c); });
  }
  // Sin documento: la tarjeta se voltea
  certs.filter(c => !c.classList.contains('con-doc')).forEach(c =>
    c.addEventListener('click', () => c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true'))));

  const docs = certs.filter(c => c.classList.contains('con-doc'));
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // 1) Al acercar el cursor, el certificado se asoma desde la tarjeta
  if (fino && !sinMov && docs.length) {
    let raf = 0, px = 0, py = 0;
    const medir = () => {
      raf = 0;
      docs.forEach(c => {
        const r = c.getBoundingClientRect();
        const dx = Math.max(r.left - px, 0, px - r.right), dy = Math.max(r.top - py, 0, py - r.bottom);
        const k = Math.max(0, 1 - Math.hypot(dx, dy) / 180);
        c.style.setProperty('--cerca', k.toFixed(3));
      });
    };
    addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(medir); }, { passive: true });
  }

  // 2) Al pasar el cursor encima, se abre la vista previa grande
  const vista = document.createElement('div');
  vista.className = 'vista-cert'; vista.setAttribute('aria-hidden', 'true');
  vista.innerHTML = '<img alt=""><span></span>';
  document.body.append(vista);
  const vImg = vista.querySelector('img'), vTxt = vista.querySelector('span');
  let actual = null, tEntrar = 0;
  const colocar = c => {
    const r = c.getBoundingClientRect(), W = innerWidth, H = innerHeight, m = 16;
    const prop = +vImg.dataset.h / +vImg.dataset.w || .75;
    const ancho = Math.min(560, W * .46, (H - 2 * m - 46) / prop), alto = ancho * prop + 46;
    const derecha = W - r.right - m > ancho || r.left < W / 2;
    const x = derecha ? Math.min(r.right + m, W - ancho - m) : Math.max(m, r.left - ancho - m);
    const y = Math.min(Math.max(m, r.top + r.height / 2 - alto / 2), H - alto - m);
    vista.style.width = ancho + 'px'; vista.style.left = x + 'px'; vista.style.top = y + 'px';
    vista.style.transformOrigin = (derecha ? 'left' : 'right') + ' center';
  };
  const mostrar = c => {
    actual = c; const img = c.querySelector('.mini img');
    vImg.dataset.w = img.getAttribute('width'); vImg.dataset.h = img.getAttribute('height');
    vImg.src = c.dataset.img; vTxt.textContent = window.i18n && i18n.lang === 'en' ? 'Click to view full size' : 'Haz clic para verlo en grande';
    colocar(c); vista.classList.add('on');
  };
  const ocultar = () => { clearTimeout(tEntrar); actual = null; vista.classList.remove('on'); };
  if (fino) docs.forEach(c => {
    c.addEventListener('pointerenter', () => { clearTimeout(tEntrar); tEntrar = setTimeout(() => mostrar(c), 120); });
    c.addEventListener('pointerleave', ocultar);
    // Precarga la imagen grande cuando el cursor se acerca
    c.addEventListener('pointerenter', () => { const i = new Image(); i.src = c.dataset.img; }, { once: true });
  });
  addEventListener('scroll', () => { if (actual) colocar(actual); }, { passive: true });
  addEventListener('resize', ocultar);

  // 3) Al hacer clic (o tocar en el celular), el certificado se abre en grande
  const cd = $('#certdlg');
  if (cd) {
    [...cd.querySelectorAll('.dlg > *')].forEach((el, i) => el.style.setProperty('--d', i));
    let origen = null;
    const abrirCert = c => {
      ocultar(); origen = c;
      const img = $('.cd-img img', cd);
      $('#ct', cd).textContent = c.querySelector('b').textContent;
      $('.cd-meta', cd).textContent = c.querySelector('small').textContent;
      $('.cd-desc', cd).textContent = c.dataset.d;
      img.src = c.dataset.img; img.alt = (window.i18n && i18n.lang === 'en' ? 'Certificate: ' : 'Certificado: ') + c.querySelector('b').textContent;
      const pdf = $('.cd-pdf', cd); pdf.href = c.dataset.pdf; pdf.textContent = /\.pdf$/i.test(c.dataset.pdf) ? 'Abrir PDF' : 'Abrir imagen';
      const ver = $('.cd-ver', cd); ver.hidden = !c.dataset.verifica; if (c.dataset.verifica) ver.href = c.dataset.verifica;
      if (cd.open) return;
      cd.showModal();
      if (sinMov) return;
      const r = cd.getBoundingClientRect(), q = c.getBoundingClientRect();
      cd.style.transformOrigin = (q.left + q.width / 2 - r.left) + 'px ' + (q.top + q.height / 2 - r.top) + 'px';
      cd.classList.remove('saliendo', 'entrando'); void cd.offsetWidth; cd.classList.add('entrando');
    };
    const cerrarCert = () => {
      if (!cd.open || cd.classList.contains('saliendo')) return;
      if (sinMov) { cd.close(); return; }
      cd.classList.remove('entrando'); cd.classList.add('saliendo');
      const fin = e => { if (e.target !== cd) return; cd.removeEventListener('animationend', fin); cd.classList.remove('saliendo'); cd.close(); };
      cd.addEventListener('animationend', fin);
    };
    docs.forEach(c => c.addEventListener('click', () => abrirCert(c)));
    cd.addEventListener('click', e => { if (e.target === cd || e.target.closest('[data-close]')) cerrarCert(); });
    cd.addEventListener('cancel', e => { e.preventDefault(); cerrarCert(); });
    cd.addEventListener('close', () => { if (origen) origen.focus({ preventScroll: true }); });
    // Si cambia el idioma con el visor abierto, se actualizan sus textos
    document.addEventListener('idioma', () => { if (cd.open && origen) abrirCert(origen); });
  }
})();
