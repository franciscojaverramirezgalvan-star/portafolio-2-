/* Capa extra de animación e interacción. Todo respeta prefers-reduced-motion. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const raiz = document.documentElement;
  const css = v => getComputedStyle(raiz).getPropertyValue(v).trim();
  const avisar = t => { const el = $('.toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(avisar.t); avisar.t = setTimeout(() => el.classList.remove('on'), 2200); };

  /* ---------- Confeti ---------- */
  const confeti = (x = innerWidth / 2, y = innerHeight / 3) => {
    if (reduce) { avisar('¡Listo!'); return; }
    const cv = document.createElement('canvas'); cv.className = 'confeti'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv);
    const dpr = Math.min(2, devicePixelRatio || 1), ctx = cv.getContext('2d');
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.scale(dpr, dpr);
    const cols = [css('--acc'), css('--signal'), '#E8505B', '#2BB673', '#9B6BFF'];
    const ps = Array.from({ length: 150 }, () => ({ x, y, vx: (Math.random() - .5) * 16, vy: -Math.random() * 13 - 4, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4, w: 6 + Math.random() * 6, h: 4 + Math.random() * 4, c: cols[Math.random() * cols.length | 0] }));
    const t0 = performance.now(), dur = 2600;
    const paso = t => {
      const k = (t - t0) / dur; ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.globalAlpha = k > .75 ? (1 - k) / .25 : 1;
      ps.forEach(p => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); ctx.restore(); });
      if (k < 1) requestAnimationFrame(paso); else cv.remove();
    };
    requestAnimationFrame(paso);
  };
  window.confeti = confeti;

  /* ---------- Cifras del hero (se cuentan desde el DOM) ---------- */
  const kp = { proyectos: $$('#proyectos .card').length, tecnologias: $$('.stack .tags li').length };
  $$('.kpis b').forEach(b => {
    if (kp[b.dataset.k]) b.dataset.n = kp[b.dataset.k];
    const n = +b.dataset.n, dec = +(b.dataset.dec || 0), suf = b.dataset.suf || '';
    const fmt = v => v.toFixed(dec) + suf;
    b.textContent = fmt(n);
    if (reduce) return;
    b.textContent = fmt(0);
    setTimeout(() => { const t0 = performance.now(); const paso = t => { const k = Math.min(1, (t - t0) / 1400); b.textContent = fmt(n * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); }, 900);
  });

  /* ---------- Onda al hacer clic ---------- */
  if (!reduce) document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn,.filtros button,.chips button,.pasos button,.disp button,.copiar,.term-sug button'); if (!b) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, o = document.createElement('span');
    o.className = 'onda'; o.setAttribute('aria-hidden', 'true');
    o.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.append(o); o.addEventListener('animationend', () => o.remove());
  });

  /* ---------- Títulos que se decodifican al aparecer ---------- */
  const signos = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}#$%&*';
  $$('main h2').forEach(h => {
    const t = h.textContent.trim(); if (reduce) return;
    h.textContent = '';
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = t;
    const vis = document.createElement('span'); vis.className = 'scr'; vis.setAttribute('aria-hidden', 'true'); vis.textContent = t;
    h.append(sr, vis); h._t = t; h._v = vis;
  });
  const decodificar = h => {
    const t = h.querySelector('.sr').textContent, v = h._v, t0 = performance.now(), dur = 650 + t.length * 18;
    const paso = now => {
      const k = Math.min(1, (now - t0) / dur), hasta = Math.floor(k * t.length);
      v.textContent = '';
      v.append(t.slice(0, hasta));
      if (k < 1) {
        const x = document.createElement('span'); x.className = 'x';
        x.textContent = [...t.slice(hasta)].map(c => c === ' ' ? ' ' : signos[Math.random() * signos.length | 0]).join('');
        v.append(x); requestAnimationFrame(paso);
      }
    };
    requestAnimationFrame(paso);
  };
  if (!reduce) {
    const io = new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.unobserve(e.target); setTimeout(() => decodificar(e.target), 150); } }), { threshold: .6 });
    $$('main h2').forEach(h => { if (h._v) io.observe(h); });
  }

  /* ---------- Red de nodos interactiva en el hero ---------- */
  const hero = $('.hero');
  if (hero && !reduce) {
    const cv = document.createElement('canvas'); cv.className = 'red'; cv.setAttribute('aria-hidden', 'true'); hero.prepend(cv);
    const ctx = cv.getContext('2d'); let W = 0, H = 0, base = 0, color = css('--acc'), activo = true, raf = 0;
    const pts = [], m = { x: -1e4, y: -1e4 };
    const nuevo = (x = Math.random() * W, y = Math.random() * H, v = .35, vida = Infinity) => ({ x, y, vx: (Math.random() - .5) * v * 2, vy: (Math.random() - .5) * v * 2, r: Math.random() * 1.5 + 1.2, vida });
    const medir = () => {
      const dpr = Math.min(2, devicePixelRatio || 1); W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      base = Math.round(Math.min(70, Math.max(24, W * H / 13000)));
      const fijos = pts.filter(p => p.vida === Infinity);
      while (fijos.length < base) { const p = nuevo(); pts.push(p); fijos.push(p); }
    };
    new ResizeObserver(medir).observe(hero);
    new MutationObserver(() => { color = css('--acc'); }).observe(raiz, { attributes: true, attributeFilter: ['data-theme'] });
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { m.x = m.y = -1e4; });
    hero.addEventListener('click', e => {
      if (e.target.closest('a,button,svg')) return;
      const r = hero.getBoundingClientRect();
      for (let i = 0; i < 8; i++) pts.push(nuevo(e.clientX - r.left, e.clientY - r.top, 2.2, 180));
    });
    const D = 115, DM = 160;
    const dibujar = () => {
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = ctx.strokeStyle = color;
      for (let i = pts.length - 1; i >= 0; i--) {
        const p = pts[i];
        const dx = p.x - m.x, dy = p.y - m.y, d2 = dx * dx + dy * dy;
        if (d2 < 90 * 90 && d2 > 1) { const f = (1 - Math.sqrt(d2) / 90) * .6; p.vx += dx / Math.sqrt(d2) * f * .2; p.vy += dy / Math.sqrt(d2) * f * .2; }
        const sp = Math.hypot(p.vx, p.vy), lim = p.vida === Infinity ? .6 : 3;
        if (sp > lim) { p.vx *= .96; p.vy *= .96; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        p.x = Math.max(0, Math.min(W, p.x)); p.y = Math.max(0, Math.min(H, p.y));
        if (p.vida !== Infinity && --p.vida <= 0) { pts.splice(i, 1); continue; }
      }
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], fa = a.vida === Infinity ? 1 : a.vida / 180;
        ctx.globalAlpha = .55 * fa; ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283); ctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
          if (d < D * D) { ctx.globalAlpha = (1 - Math.sqrt(d) / D) * .28 * fa; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        const dx = a.x - m.x, dy = a.y - m.y, d = dx * dx + dy * dy;
        if (d < DM * DM) { ctx.globalAlpha = (1 - Math.sqrt(d) / DM) * .6; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(m.x, m.y); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
      raf = activo ? requestAnimationFrame(dibujar) : 0;
    };
    const encender = on => { activo = on; if (on && !raf) raf = requestAnimationFrame(dibujar); };
    new IntersectionObserver(es => encender(es[0].isIntersecting && !document.hidden)).observe(hero);
    document.addEventListener('visibilitychange', () => encender(!document.hidden && hero.getBoundingClientRect().bottom > 0));
    medir(); encender(true);
  }

  /* ---------- Cursor con anillo ---------- */
  if (fine && !reduce) {
    const a = document.createElement('div'); a.className = 'anillo'; a.setAttribute('aria-hidden', 'true'); document.body.append(a);
    let x = -100, y = -100, ax = -100, ay = -100, mov = false;
    const seguir = () => { ax += (x - ax) * .2; ay += (y - ay) * .2; a.style.transform = `translate(${ax}px,${ay}px)`; if (Math.abs(x - ax) + Math.abs(y - ay) > .3) requestAnimationFrame(seguir); else mov = false; };
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; a.classList.add('vivo'); if (!mov) { mov = true; requestAnimationFrame(seguir); } }, { passive: true });
    document.addEventListener('pointerover', e => {
      const t = e.target;
      a.classList.toggle('txt', !!t.closest('input,textarea'));
      a.classList.toggle('big', !t.closest('input,textarea') && !!t.closest('a,button,[role="button"],[role="tab"],.card,label'));
    });
    document.addEventListener('mouseleave', () => a.classList.remove('vivo'));
    addEventListener('pointerdown', () => a.classList.add('clic'));
    addEventListener('pointerup', () => a.classList.remove('clic'));
  }

  /* ---------- Logo que gira ---------- */
  const logo = $('.logo');
  if (logo && !reduce) logo.addEventListener('pointerenter', () => { logo.classList.remove('gira'); void logo.offsetWidth; logo.classList.add('gira'); });

  /* ---------- "Cómo trabajo" avanza solo hasta que el usuario interactúa ---------- */
  const pasos = $('.pasos'), tabs = $$('.pasos [role="tab"]');
  if (pasos && tabs.length && !reduce) {
    pasos.classList.add('auto');
    let prog = 0, ult = 0, visible = false, pausa = false, vivo = true;
    const DUR = 5200;
    const activo = () => tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
    const tick = t => {
      if (!vivo) return;
      if (ult && visible && !pausa && !document.hidden) prog += (t - ult) / DUR;
      ult = t;
      if (prog >= 1) { prog = 0; tabs.forEach(b => b.style.setProperty('--prog', 0)); tabs[(activo() + 1) % tabs.length].click(); }
      const t0 = tabs[activo()]; if (t0) t0.style.setProperty('--prog', prog.toFixed(3));
      requestAnimationFrame(tick);
    };
    const parar = () => { vivo = false; pasos.classList.remove('auto'); tabs.forEach(b => b.style.setProperty('--prog', 0)); };
    pasos.addEventListener('pointerdown', parar); pasos.addEventListener('keydown', parar);
    $('.metodo').addEventListener('pointerenter', () => pausa = true); $('.metodo').addEventListener('pointerleave', () => pausa = false);
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: .4 }).observe($('.metodo'));
    requestAnimationFrame(tick);
  }

  /* ---------- Formulario: confeti al enviar sin errores ---------- */
  const form = $('#form');
  if (form) form.addEventListener('enviado', () => {
    const b = form.querySelector('button[type="submit"]').getBoundingClientRect();
    confeti(b.left + b.width / 2, b.top);
  });

  /* ---------- Código Konami ---------- */
  const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let kk = 0;
  addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input,textarea,[role="tab"]')) return; kk = e.key === konami[kk] ? kk + 1 : (e.key === konami[0] ? 1 : 0); if (kk === konami.length) { kk = 0; confeti(); avisar('Código secreto desbloqueado'); } });

  /* ---------- Terminal ---------- */
  const out = $('#term-out'), inp = $('#term-cmd'), tf = $('.term-in');
  if (!out || !inp) return;
  const secciones = $$('.top nav a').map(a => a.hash.slice(1)).concat('inicio');
  const correo = ($('.enlaces a[href^="mailto:"]') || {}).textContent || '';
  const el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; };
  const linea = (partes, cls) => { const d = el('div', null, 'tl' + (cls ? ' ' + cls : '')); [].concat(partes).forEach(p => d.append(typeof p === 'string' ? p : p)); out.append(d); out.scrollTop = out.scrollHeight; return d; };
  const enlace = (txt, fn) => { const a = el('a', txt); a.href = '#'; a.addEventListener('click', e => { e.preventDefault(); fn(); }); return a; };
  const irA = id => { const s = document.getElementById(id); if (!s) return false; s.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return true; };
  const espera = ms => new Promise(r => setTimeout(r, ms));
  let ocupado = false, cancelar = false;

  const cmds = {
    ayuda: { d: 'muestra esta lista', f: () => { linea('Comandos disponibles:', 'dim'); Object.entries(cmds).forEach(([k, v]) => { if (!v.oculto) linea([el('span', k, 'k'), v.d]); }); linea('Tab autocompleta · ↑ ↓ historial · Ctrl+C cancela', 'dim'); } },
    whoami: { d: 'quién soy', f: () => { linea($('h1').getAttribute('aria-label') || 'Francisco', 'ok'); linea('Estudiante de Ingeniería en Sistemas Computacionales · ITESI, Irapuato'); linea('Enfoque: desarrollo full stack, bases de datos y cloud.'); } },
    neofetch: { d: 'ficha del sistema', f: () => {
      const art = ['███████      ██', '██           ██', '█████        ██', '██      ██   ██', '██       █████ '];
      const info = [['', 'francisco@itesi'], ['', '───────────────'], ['Carrera', 'Ing. en Sistemas (ITESI)'], ['Ubicación', 'Irapuato, Gto.'], ['Shell', 'Python · JS · PHP · SQL'], ['Cloud', 'OpenStack · Ubuntu Server'], ['Idiomas', 'Español · Inglés (en curso)']];
      for (let i = 0; i < info.length; i++) { const d = linea([el('span', (art[i] || '').padEnd(18, ' '), 'y')]); if (info[i][0]) d.append(el('span', info[i][0] + ': ', 'k'), info[i][1]); else d.append(el('span', info[i][1], i ? 'dim' : 'ok')); }
    } },
    ls: { d: 'lista las secciones', f: () => linea(secciones.map(s => { const a = enlace(s + '/', () => irA(s)); return [a, '  ']; }).flat()) },
    cd: { d: 'cd <sección> · te lleva a esa sección', f: a => { if (!a) { linea('uso: cd <sección>  (prueba ls)', 'dim'); return; } const s = a.replace(/\/$/, ''); if (irA(s)) linea('→ ' + s, 'ok'); else linea('cd: ' + a + ': no existe la sección', 'err'); } },
    proyectos: { d: 'proyectos [web|cloud]', f: a => {
      const f = ['web', 'cloud'].includes(a) ? a : 'todos';
      const bt = $(`.filtros [data-f="${f}"]`); if (bt) bt.click();
      $$('#proyectos .card').forEach(c => { if (f === 'todos' || c.dataset.cat === f) linea([el('span', '[' + c.dataset.cat + ']', 'y'), ' ', c.querySelector('h3').textContent]); });
      linea([enlace('cd proyectos', () => irA('proyectos')), ' para verlos'], 'dim');
    } },
    stack: { d: 'tecnologías por área', f: () => $$('.stack > div').forEach(d => linea([el('span', d.querySelector('h3').textContent, 'k'), [...d.querySelectorAll('li')].map(l => l.textContent).join(', ')])) },
    demo: { d: 'abre la demo de Sabores', f: () => { const a = $('[data-demo]'); if (a) { linea('Abriendo demo de Sabores…', 'ok'); setTimeout(() => a.click(), 300); } } },
    arquitectura: { d: 'abre la arquitectura de Sabores', f: () => { const b = $('[data-open]'); if (b) { linea('Abriendo arquitectura…', 'ok'); setTimeout(() => b.click(), 300); } } },
    ping: { d: 'ping <host> · prueba de red', f: async a => {
      const h = a || 'api.sabores'; linea(`PING ${h} (10.0.0.${(h.length * 17) % 250 + 2}) 56(84) bytes de datos.`);
      let ok = 0; const ts = [];
      for (let i = 1; i <= 4 && !cancelar; i++) { await espera(reduce ? 0 : 550); if (cancelar) break; const t = (8 + Math.random() * 14).toFixed(1); ts.push(+t); ok++; linea(`64 bytes de ${h}: icmp_seq=${i} ttl=64 tiempo=${t} ms`, 'ok'); }
      linea(`--- ${h} estadísticas ---`, 'dim');
      linea(`${ok} paquetes transmitidos, ${ok} recibidos, 0% perdidos` + (ts.length ? `, prom ${(ts.reduce((x, y) => x + y) / ts.length).toFixed(1)} ms` : ''), 'dim');
    } },
    contacto: { d: 'cómo escribirme', f: () => { linea(['correo: ', el('span', correo, 'y')]); linea([enlace('cd contacto', () => irA('contacto')), ' · ', enlace('copiar correo', () => cmds.correo.f())], 'dim'); } },
    correo: { d: 'copia mi correo', f: async () => { try { await navigator.clipboard.writeText(correo); linea('Correo copiado al portapapeles ✓', 'ok'); avisar('Correo copiado'); } catch (e) { linea(correo); } } },
    cv: { d: 'descarga mi CV', f: () => { const a = $('a[download]'); if (a) { linea('Descargando CV…', 'ok'); a.click(); } } },
    tema: { d: 'cambia entre claro y oscuro', f: () => { $('.tema').click(); linea('Tema: ' + (raiz.dataset.theme === 'dark' ? 'oscuro' : 'claro'), 'ok'); } },
    fecha: { d: 'fecha y hora', f: () => linea(new Date().toLocaleString('es-MX', { dateStyle: 'full', timeStyle: 'short' })) },
    confeti: { d: 'celebra 🎉', f: () => { const r = out.getBoundingClientRect(); confeti(r.left + r.width / 2, r.top + r.height / 2); linea('¡Fiesta!', 'ok'); } },
    historial: { d: 'comandos usados', f: () => hist.forEach((h, i) => linea([el('span', String(i + 1).padStart(3, ' ') + '  ', 'dim'), h])) },
    limpiar: { d: 'limpia la pantalla', f: () => { out.textContent = ''; } },
    sudo: { oculto: true, f: () => linea('francisco no está en el archivo sudoers. Este incidente será reportado. 😉', 'err') },
    rm: { oculto: true, f: a => linea(/-rf/.test(a || '') ? 'Buen intento. El portafolio se queda. 😄' : 'rm: operación no permitida', 'err') },
    hola: { oculto: true, f: () => linea('¡Hola! Gracias por pasar. Escribe contacto si quieres platicar.', 'ok') },
  };
  const alias = { help: 'ayuda', clear: 'limpiar', cls: 'limpiar', projects: 'proyectos', date: 'fecha', history: 'historial', theme: 'tema', dir: 'ls', hi: 'hola', hello: 'hola' };
  const hist = []; let hi = 0;

  const correr = async txt => {
    const raw = txt.trim(); linea([el('span', '~$ ', 'p'), raw]);
    if (!raw) return;
    hist.push(raw); hi = hist.length;
    let [c, ...args] = raw.split(/\s+/); c = c.toLowerCase(); c = alias[c] || c;
    const cmd = cmds[c];
    if (!cmd) { linea(`bash: ${c}: orden no encontrada. Escribe ayuda.`, 'err'); return; }
    ocupado = true; cancelar = false;
    try { await cmd.f(args.join(' ').toLowerCase()); } finally { ocupado = false; }
  };

  tf.addEventListener('submit', e => { e.preventDefault(); if (ocupado) return; const v = inp.value; inp.value = ''; correr(v); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'c' && e.ctrlKey) { if (ocupado) { cancelar = true; linea('^C', 'dim'); } else if (!inp.value) return; else { linea([el('span', '~$ ', 'p'), inp.value + '^C']); inp.value = ''; } e.preventDefault(); }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); out.textContent = ''; }
    else if (e.key === 'ArrowUp') { if (hi > 0) { hi--; inp.value = hist[hi]; } e.preventDefault(); }
    else if (e.key === 'ArrowDown') { if (hi < hist.length - 1) { hi++; inp.value = hist[hi]; } else { hi = hist.length; inp.value = ''; } e.preventDefault(); }
    else if (e.key === 'Tab') {
      const v = inp.value; if (!v) return; e.preventDefault();
      const [c, a] = v.split(/\s+/);
      const ops = a !== undefined ? ((c === 'cd' ? secciones : c === 'proyectos' ? ['web', 'cloud'] : []).filter(s => s.startsWith(a)).map(s => c + ' ' + s))
        : Object.keys(cmds).filter(k => !cmds[k].oculto && k.startsWith(c.toLowerCase()));
      if (ops.length === 1) inp.value = ops[0] + ' ';
      else if (ops.length > 1) { linea([el('span', '~$ ', 'p'), v]); linea(ops.map(o => o.split(' ').pop()).join('   '), 'dim'); }
    }
  });
  $('.term').addEventListener('click', e => { if (!e.target.closest('a') && !getSelection().toString()) inp.focus({ preventScroll: true }); });
  $$('.term-sug button').forEach(b => b.addEventListener('click', () => { if (!ocupado) correr(b.textContent); }));

  // Bienvenida: escribe "whoami" solo, la primera vez que la terminal se ve
  linea('Último inicio de sesión: ' + new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }) + ' desde portafolio', 'dim');
  linea(['Bienvenido. Escribe ', el('span', 'ayuda', 'y'), ' para ver los comandos.']);
  new IntersectionObserver(async (es, o) => {
    if (!es[0].isIntersecting) return; o.disconnect();
    if (inp.value || hist.length) return;
    if (reduce) { correr('whoami'); return; }
    await espera(500); ocupado = true;
    for (const ch of 'whoami') { if (document.activeElement === inp) break; inp.value += ch; await espera(90); }
    ocupado = false;
    if (inp.value === 'whoami') { inp.value = ''; correr('whoami'); }
  }, { threshold: .5 }).observe($('.term'));
})();
