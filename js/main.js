(() => {
  const dlg = document.getElementById('detalle');
  const sinMov = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let origen = null;
  const abrir = b => {
    origen = b; dlg.showModal(); b.setAttribute('aria-expanded', 'true');
    if (sinMov) return;
    const r = dlg.getBoundingClientRect(), q = b.getBoundingClientRect();
    dlg.style.transformOrigin = (q.left + q.width / 2 - r.left) + 'px ' + (q.top + q.height / 2 - r.top) + 'px';
    dlg.classList.remove('saliendo', 'entrando'); void dlg.offsetWidth; dlg.classList.add('entrando');
  };
  const cerrar = () => {
    if (!dlg.open || dlg.classList.contains('saliendo')) return;
    if (sinMov) { dlg.close(); return; }
    dlg.classList.remove('entrando'); dlg.classList.add('saliendo');
    const fin = e => { if (e.target !== dlg) return; dlg.removeEventListener('animationend', fin); dlg.classList.remove('saliendo'); dlg.close(); };
    dlg.addEventListener('animationend', fin);
  };
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => abrir(b)));
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) cerrar(); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
  dlg.addEventListener('close', () => { if (origen) origen.setAttribute('aria-expanded', 'false'); });

  const form = document.getElementById('form');
  const estado = document.getElementById('estado');
  const reglas = {
    nombre: v => v.trim().length >= 3 || 'Escribe tu nombre completo (mínimo 3 caracteres).',
    correo: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Escribe un correo válido, por ejemplo nombre@dominio.com.',
    mensaje: v => v.trim().length >= 10 || 'Escribe un mensaje de al menos 10 caracteres.'
  };
  const campos = [...form.querySelectorAll('input, textarea')].filter(el => reglas[el.name]);
  const validar = el => {
    const r = reglas[el.name](el.value);
    document.getElementById('e-' + el.name).textContent = r === true ? '' : r;
    el.setAttribute('aria-invalid', r !== true);
    return r === true;
  };
  campos.forEach(el => el.addEventListener('blur', () => validar(el)));

  const boton = form.querySelector('button[type="submit"]');
  const T = s => s; // i18n.js traduce automáticamente lo que se escribe en la página
  /* Envío del formulario, en este orden:
     1) contacto.php (en un hosting con PHP, como Hostinger)
     2) FormSubmit (formsubmit.co): funciona en GitHub Pages y otros sitios sin servidor.
        La PRIMERA vez que alguien envía un mensaje, FormSubmit manda un correo de activación a la
        dirección de data-to (en index.html). Hay que abrirlo y tocar "Activate Form" una sola vez.
     3) Si ninguno responde, se muestra el correo para escribir directo. */
  const destino = form.dataset.to;
  const enviarPHP = async () => {
    if (/github\.io$/i.test(location.hostname)) return null; // GitHub Pages no ejecuta PHP
    let r; try { r = await fetch('contacto.php', { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } }); } catch (x) { return null; }
    let j = null; try { j = await r.json(); } catch (x) {}
    if (!j || !('ok' in j)) return null; // no hay PHP en este hosting
    if (!r.ok || !j.ok) throw new Error(j.error || 'No se pudo enviar. Intenta de nuevo en un momento.');
    return true;
  };
  const enviarFormSubmit = async d => {
    const r = await fetch('https://formsubmit.co/ajax/' + destino, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        Nombre: d.nombre, Correo: d.correo, Mensaje: d.mensaje,
        _replyto: d.correo, _subject: 'Contacto desde tu portafolio: ' + d.nombre,
        _template: 'table', _captcha: 'false', _honey: (form.querySelector('#sitio') || {}).value || ''
      })
    });
    let j = {}; try { j = await r.json(); } catch (x) {}
    if (String(j.success) === 'true') return true;
    if (/activ/i.test(j.message || '')) throw new Error('El formulario se está activando. Mientras tanto, escríbeme directo a ' + destino + '.');
    throw new Error('No se pudo enviar. Escríbeme directo a ' + destino + '.');
  };
  const listo = () => {
    form.reset(); document.getElementById('cont').textContent = '0 / 500'; document.querySelector('.medidor').style.setProperty('--n', 0);
    estado.textContent = T('¡Mensaje enviado! Te responderé pronto a tu correo.');
    boton.classList.add('done'); boton.textContent = T('Enviado ✓');
    form.dispatchEvent(new Event('enviado'));
    setTimeout(() => { boton.classList.remove('done'); boton.textContent = T('Enviar mensaje'); boton.disabled = false; }, 3000);
  };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!campos.map(validar).every(Boolean)) { estado.textContent = T('Corrige los campos marcados y vuelve a enviar.'); form.dispatchEvent(new Event('invalido')); return; }
    const d = Object.fromEntries(campos.map(c => [c.name, c.value.trim()]));
    boton.disabled = true; boton.textContent = T('Enviando…'); estado.textContent = '';
    try {
      if (await enviarPHP()) return listo();
      if (await enviarFormSubmit(d)) return listo();
    } catch (x) {
      estado.textContent = x.message === 'Failed to fetch' ? 'No se pudo conectar. Revisa tu internet o escríbeme directo a ' + destino + '.' : x.message;
      boton.disabled = false; boton.textContent = T('Enviar mensaje');
    }
  });
})();

(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = s => [...document.querySelectorAll(s)];

  // Cifras del modal: cuentan desde 0 al abrirse
  $$('[data-open]').forEach(b => b.addEventListener('click', () => $$('[data-count]').forEach(el => {
    const n = +el.dataset.count, t0 = performance.now();
    if (reduce) { el.textContent = n; return; }
    const paso = t => { const k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  })));

  // Barra de progreso de lectura y línea de la trayectoria
  const bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true'); document.body.prepend(bar);
  const tl = document.querySelector('.timeline');
  const alDesplazar = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
    if (tl && !reduce) { const r = tl.getBoundingClientRect(); tl.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / r.height)).toFixed(3)); }
  };
  addEventListener('scroll', alDesplazar, { passive: true }); alDesplazar();

  // Enlace activo del menú según la sección visible
  const enlaces = $$('.top nav a');
  const vigia = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) enlaces.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  enlaces.forEach(a => { const s = document.querySelector(a.hash); if (s) vigia.observe(s); });

  if (reduce) return;

  // Rol con efecto de escritura (el texto completo queda para lectores de pantalla)
  const rol = document.querySelector('.role'), full = rol.textContent.trim();
  rol.innerHTML = '<span class="sr">' + full + '</span><span class="ty caret" aria-hidden="true"></span>';
  const ty = rol.querySelector('.ty'); let i = 0;
  setTimeout(() => { const t = setInterval(() => { ty.textContent = full.slice(0, ++i); if (i >= full.length) { clearInterval(t); setTimeout(() => ty.classList.remove('caret'), 2000); } }, 30); }, 500);

  // Aparición escalonada al hacer scroll
  const rv = new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }), { threshold: .15 });
  $$('main h2, .card, .stack > div, .timeline li, .contact > *, .filtros, .metodo > *, .sobre > *').forEach(el => {
    el.classList.add('rv');
    el.style.setProperty('--i', [...el.parentElement.children].indexOf(el) % 4);
    el.querySelectorAll('.tags li').forEach((li, k) => li.style.setProperty('--k', k));
    rv.observe(el);
  });

  // Paquetes que viajan por el diagrama del hero
  const NS = 'http://www.w3.org/2000/svg';
  $$('.wire path').forEach((p, k) => {
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', '5'); c.setAttribute('class', 'pkt'); c.setAttribute('opacity', '0');
    const ini = (k * 1.1) + 's', dur = '2.2s';
    const m = document.createElementNS(NS, 'animateMotion'); [['dur', dur], ['begin', ini], ['repeatCount', 'indefinite'], ['path', p.getAttribute('d')]].forEach(([a, v]) => m.setAttribute(a, v));
    const o = document.createElementNS(NS, 'animate'); [['attributeName', 'opacity'], ['values', '0;1;1;0'], ['keyTimes', '0;.1;.9;1'], ['dur', dur], ['begin', ini], ['repeatCount', 'indefinite']].forEach(([a, v]) => o.setAttribute(a, v));
    c.append(m, o); p.parentNode.appendChild(c);
  });

  if (fine) {
    // Inclinación 3D y brillo en las tarjetas
    $$('.card').forEach(c => {
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', ((x - .5) * 6).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 6).toFixed(2) + 'deg');
        c.style.setProperty('--gx', x * 100 + '%'); c.style.setProperty('--gy', y * 100 + '%'); });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
    // Botones del hero atraídos por el cursor
    $$('.cta .btn').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * .2 + 'px,' + (e.clientY - r.top - r.height / 2) * .3 + 'px)'; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    // Luz que sigue al cursor en el hero
    const hero = document.querySelector('.hero');
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); hero.style.setProperty('--mx', e.clientX - r.left + 'px'); hero.style.setProperty('--my', e.clientY - r.top + 'px'); });
  }

  // Formulario: sacudida en campos inválidos
  document.getElementById('form').addEventListener('invalido', () => {
    $$('#form [aria-invalid="true"]').forEach(el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); });
  });
})();

(() => {
  const dlg = document.getElementById('detalle');
  [...dlg.querySelectorAll('.dlg > *')].forEach((el, i) => el.style.setProperty('--d', i));
  dlg.querySelectorAll('.capas li').forEach((li, n) => li.style.setProperty('--n', n));
  const caps = [...dlg.querySelectorAll('.capa')];
  caps.forEach(c => c.addEventListener('click', () => {
    const abrir = c.getAttribute('aria-expanded') !== 'true';
    caps.forEach(o => o.setAttribute('aria-expanded', 'false'));
    c.setAttribute('aria-expanded', String(abrir));
  }));
  dlg.addEventListener('close', () => caps.forEach(o => o.setAttribute('aria-expanded', 'false')));
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => b.classList.add('vista')));
})();

(() => {
  const sinMov = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  // Filtros de proyectos
  const btns = $$('.filtros button'), cards = $$('#proyectos .card'), cuenta = $('.cuenta');
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(o => o.setAttribute('aria-pressed', String(o === b)));
    let n = 0;
    cards.forEach(c => {
      const ok = b.dataset.f === 'todos' || c.dataset.cat === b.dataset.f; c._ok = ok; if (ok) n++;
      if (ok) { c.classList.remove('sale'); if (c.hidden) { c.hidden = false; c.classList.add('in'); c.classList.remove('entra'); void c.offsetWidth; c.classList.add('entra'); } }
      else if (!c.hidden) {
        if (sinMov) { c.hidden = true; return; }
        c.classList.add('sale');
        setTimeout(() => { if (!c._ok) { c.hidden = true; c.classList.remove('sale'); } }, 220);
      }
    });
    cuenta.textContent = n + (n === 1 ? ' proyecto' : ' proyectos');
  }));
  cuenta.textContent = cards.length + ' proyectos';

  // Demo incrustada con selector de tamaño de pantalla
  const d = $('#demo'), f = d.querySelector('iframe'), marco = d.querySelector('.marco'), tam = $$('.disp button');
  const abrir = b => {
    d.showModal(); if (!f.getAttribute('src') && !f.hasAttribute('srcdoc')) f.src = f.dataset.src;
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
  $$('[data-demo]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); abrir(a); }));
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-cerrar]')) cerrar(); });
  d.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
  tam.forEach(b => b.addEventListener('click', () => { tam.forEach(o => o.setAttribute('aria-pressed', String(o === b))); marco.style.setProperty('--w', b.dataset.w); }));

  // Pestañas de "Cómo trabajo" (con flechas del teclado)
  const tabs = $$('[role="tab"]'), paneles = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
  const ir = (i, foco) => {
    tabs.forEach((t, k) => { const on = k === i; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; paneles[k].hidden = !on;
      if (on) { paneles[k].classList.remove('entra'); void paneles[k].offsetWidth; paneles[k].classList.add('entra'); } });
    if (foco) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.tabIndex = i ? -1 : 0;
    t.addEventListener('click', () => ir(i));
    t.addEventListener('keydown', e => { const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); ir((i + k + tabs.length) % tabs.length, true); } });
  });
})();

(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const sinMov = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raiz = document.documentElement;

  // Tema claro u oscuro, recordado entre visitas
  const tb = $('.tema');
  const pintar = () => { const o = raiz.dataset.theme === 'dark'; tb.setAttribute('aria-pressed', String(o)); tb.setAttribute('aria-label', o ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'); };
  tb.addEventListener('click', () => {
    const nuevo = raiz.dataset.theme === 'dark' ? 'light' : 'dark';
    raiz.classList.add('cambio'); raiz.dataset.theme = nuevo; pintar();
    try { localStorage.setItem('tema', nuevo); } catch (e) {}
    setTimeout(() => raiz.classList.remove('cambio'), 500);
  });
  pintar();

  // Aviso flotante
  const toast = document.createElement('div'); toast.className = 'toast'; toast.setAttribute('role', 'status'); document.body.append(toast);
  let tt; const avisar = t => { toast.textContent = t; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2200); };

  // Copiar correo y medidor del mensaje
  $$('.copiar').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.previousElementSibling.textContent.trim()); avisar('Correo copiado'); } catch (e) { avisar('No se pudo copiar, selecciónalo a mano'); }
  }));
  const ta = $('#mensaje'), cont = $('#cont'), med = $('.medidor');
  ta.addEventListener('input', () => { const n = ta.value.length; cont.textContent = n + ' / 500'; med.style.setProperty('--n', n / 500); med.classList.toggle('casi', n > 430); });

  // Resaltado cruzado: toca una tecnología y se iluminan los proyectos que la usan
  const norm = s => s.toLowerCase().replace(/apis/g, 'api').trim();
  const cruce = $('#cruce'), base = cruce.textContent, cards = $$('#proyectos .card'), tags = $$('.stack .tags li');
  tags.forEach(li => { li.tabIndex = 0; li.setAttribute('role', 'button'); li.setAttribute('aria-pressed', 'false'); });
  const marcar = li => {
    const ya = li.getAttribute('aria-pressed') === 'true';
    tags.forEach(o => o.setAttribute('aria-pressed', 'false'));
    cards.forEach(c => c.classList.remove('match', 'dim'));
    if (ya) { cruce.textContent = base; return; }
    li.setAttribute('aria-pressed', 'true');
    const t = norm(li.textContent); let n = 0;
    cards.forEach(c => {
      const ok = [...c.querySelectorAll('.tags li')].some(x => { const y = norm(x.textContent); return y === t || y.startsWith(t + ' ') || t.startsWith(y + ' '); });
      if (ok) { c.classList.add('match'); n++; }
    });
    if (n) { cards.forEach(c => { if (!c.classList.contains('match')) c.classList.add('dim'); }); cruce.textContent = li.textContent + ' aparece en ' + n + (n === 1 ? ' proyecto. ' : ' proyectos. '); const a = document.createElement('a'); a.href = '#proyectos'; a.textContent = 'Ver proyectos'; cruce.append(a); }
    else cruce.textContent = li.textContent + ': la usé en prácticas y cursos, todavía sin proyecto publicado.';
  };
  tags.forEach(li => { li.addEventListener('click', () => marcar(li)); li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); marcar(li); } }); });

  // Nombre letra por letra (el texto completo queda para lectores de pantalla)
  const h1 = $('h1'), nombre = h1.textContent.trim(); let c = 0;
  h1.setAttribute('aria-label', nombre); h1.textContent = '';
  nombre.split(' ').forEach((w, i) => {
    if (i) h1.append(' ');
    const s = document.createElement('span'); s.className = 'pal'; s.setAttribute('aria-hidden', 'true');
    [...w].forEach(ch => { const l = document.createElement('span'); l.className = 'ch'; l.textContent = ch; l.style.setProperty('--c', c++); s.append(l); });
    h1.append(s);
  });

  // Botón para volver arriba con anillo de progreso
  const sub = document.createElement('button'); sub.className = 'subir'; sub.type = 'button'; sub.setAttribute('aria-label', 'Volver arriba');
  sub.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20"/></svg>'; document.body.append(sub);
  const anillo = sub.querySelector('circle');
  const act = () => { const max = raiz.scrollHeight - innerHeight; sub.classList.toggle('on', scrollY > 500); anillo.style.strokeDashoffset = 126 * (1 - (max > 0 ? scrollY / max : 0)); };
  addEventListener('scroll', act, { passive: true }); act();
  sub.addEventListener('click', () => scrollTo({ top: 0, behavior: sinMov ? 'auto' : 'smooth' }));
})();

(() => {
  const chips = [...document.querySelectorAll('.chips button')], txt = document.getElementById('chip-txt');
  const poner = b => { chips.forEach(o => o.setAttribute('aria-pressed', String(o === b))); txt.textContent = b.dataset.t; txt.classList.remove('entra'); void txt.offsetWidth; txt.classList.add('entra'); };
  chips.forEach(b => b.addEventListener('click', () => poner(b)));
  poner(chips[0]);
})();
