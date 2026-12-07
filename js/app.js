
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const celu = () => innerWidth < 768;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => n == null ? null : '$' + Math.round(n).toLocaleString('es-AR');

  /* ---------- 1 · paneles de la ventana ---------- */
  const fotos = ['p010', 'p002', 'p064', 'p017', 'p052', 'p075', 'p060', 'p018', 'p026', 'p012', 'p014'];
  const vidrio = $('#vidrio');
  const esCelu = celu();
  const nPan = esCelu ? 4 : 8;
  const paneles = [];
  const fotoImg = (nombre, prioridad) => {
    const img = new Image();
    img.alt = ''; img.decoding = 'async'; img.width = 720; img.height = 960;
    img.srcset = `img/${nombre}-s.webp 420w, img/${nombre}.webp 720w`;
    img.sizes = '(max-width: 767px) 45vw, 20vw';
    if (prioridad) img.fetchPriority = 'high';
    img.src = `img/${nombre}.webp`;
    return img;
  };
  for (let i = 0; i < nPan; i++) {
    if (i === (esCelu ? 2 : 4)) {
      const n = document.createElement('div');
      n.className = 'panel panel--neon';
      n.appendChild($('#tNeon').content.cloneNode(true));
      vidrio.appendChild(n);
    }
    const p = document.createElement('div');
    p.className = 'panel';
    p.appendChild(fotoImg(fotos[i], i < 2));
    vidrio.appendChild(p); paneles.push(p);
  }
  let prox = nPan, turno = 0;
  function cambiarPanel() {
    if (document.hidden || scrollY > innerHeight) return;
    const p = paneles[turno % paneles.length]; turno += 3;
    const vieja = p.querySelector('img');
    const nueva = fotoImg(fotos[prox % fotos.length]); prox++;
    nueva.classList.add('sale');
    nueva.decode().catch(() => {}).then(() => {
      p.classList.add('cosiendo'); p.appendChild(nueva);
      requestAnimationFrame(() => requestAnimationFrame(() => nueva.classList.remove('sale')));
      setTimeout(() => { vieja.remove(); p.classList.remove('cosiendo'); }, 900);
    });
  }

  /* ---------- intro: el logo se borda y viaja a la etiqueta ---------- */
  const intro = $('#intro');
  function arrancarHero() {
    html.classList.add('listo');
    $$('.hero__texto > *').forEach((el, i) => el.style.setProperty('--d', i));
    setTimeout(() => $$('.neon').forEach(n => n.classList.add('prendido')), reduce ? 0 : 500);
    if (!reduce) setInterval(cambiarPanel, 2600);
  }
  if (html.classList.contains('con-intro')) {
    const tc = esCelu ? 0.8 : 1.15;
    intro.style.setProperty('--tc', tc + 's');
    const fuentes = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.race([fuentes, new Promise(r => setTimeout(r, 600))]).then(() => {
      intro.classList.add('cose');
      setTimeout(() => {
        const a = $('#introLogo').getBoundingClientRect(), b = $('#navLogo').getBoundingClientRect();
        const clon = $('#introLogo .intro__svg').cloneNode(true);
        Object.assign(clon.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px',
          zIndex: 101, clipPath: 'none', color: '#F4E7CB', transition: 'all .55s cubic-bezier(.6,0,.2,1)', pointerEvents: 'none' });
        document.body.appendChild(clon);
        intro.classList.add('abre');
        html.classList.remove('con-intro');
        arrancarHero();
        requestAnimationFrame(() => Object.assign(clon.style, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px', color: '#1F2E9C' }));
        setTimeout(() => { clon.remove(); intro.remove(); }, 650);
      }, tc * 1000 + 280);
    });
  } else { intro?.remove(); arrancarHero(); }

  /* ---------- menú ---------- */
  const mb = $('.menu-btn'), menu = $('#menu');
  let yMenu = 0;
  const cerrarMenu = () => { if (menu.hidden) return; menu.hidden = true; mb.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; mb.focus(); };
  mb.addEventListener('click', () => { menu.hidden = false; mb.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; $('.menu__x').focus(); });
  $('.menu__x').addEventListener('click', cerrarMenu);
  $$('#menu a[href^="#"]').forEach(a => a.addEventListener('click', () => { menu.hidden = true; mb.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }));

  /* ---------- popups: bloqueo de scroll que funciona en iPhone ---------- */
  let yLock = 0, abiertos = 0;
  const bloquear = () => { if (abiertos++ === 0) { yLock = scrollY; Object.assign(document.body.style, { position: 'fixed', top: -yLock + 'px', left: '0', right: '0' }); html.classList.add('sin-pill'); } };
  const liberar = () => { if (--abiertos <= 0) { abiertos = 0; Object.assign(document.body.style, { position: '', top: '', left: '', right: '' }); scrollTo({ top: yLock, behavior: 'instant' }); pillSegunVista(); } };

  /* ---------- 2 · WOW: te la alcanzamos ---------- */
  const BASE = [
    ['p-002', 'flores'], ['p-026', 'flores'], ['p-059', 'flores'], ['p-035', 'flores'],
    ['p-007', 'frutas'], ['p-017', 'frutas'], ['p-021', 'frutas'],
    ['p-060', 'macarons'], ['p-066', 'macarons'], ['p-082', 'macarons'],
    ['p-027', 'chocolate'], ['p-045', 'chocolate'], ['p-001', 'forma'], ['p-028', 'forma']
  ];
  const CATS = { flores: 'Con flores', frutas: 'Con frutas', macarons: 'Macarons', chocolate: 'Chocolate', forma: 'Con forma' };
  let TORTAS = BASE.map(([id, estilo]) => ({ id, estilo, nombre: '', descripcion: '', foto: `img/t${id.slice(2)}.webp`, variantes: [] }));
  const img = $('#tortaImg'), del = $('#delantal'), bin = $('.bolsillo__in');
  let idx = 0, ocupado = false, kit = null;
  const desde = (t) => { const ps = (t.variantes || []).map(v => v.precio).filter(x => x != null); return ps.length ? 'desde ' + fmt(Math.min(...ps)) : 'Precio a confirmar'; };
  const bols = $('.bolsillo'), cose = $('.bolsillo__cose rect');
  function coserBolsillo() {
    if (reduce) return;
    const r = bols.getBoundingClientRect(); const w = r.width - 12, h = r.height - 12;
    cose.setAttribute('width', w); cose.setAttribute('height', h);
    bols.style.setProperty('--l', Math.ceil(2 * (w + h)));
    bols.classList.remove('cose'); void bols.offsetWidth; bols.classList.add('cose');
  }
  function pintar(i, dir) {
    const t = TORTAS[i];
    const poner = () => {
      img.className = '';
      img.src = t.foto; img.alt = t.nombre;
      void img.offsetWidth; img.classList.add('entra');
      del.classList.remove('apoya'); void del.offsetWidth; del.classList.add('apoya');
      $('#bCat').textContent = CATS[t.estilo] || '';
      $('#bNom').textContent = t.nombre;
      $('#bDesc').textContent = t.descripcion;
      $('#bPrecio').textContent = desde(t);
      $('#bDato').textContent = (i + 1) + ' / ' + TORTAS.length;
      bin.classList.remove('cambia'); void bin.offsetWidth; bin.classList.add('cambia');
      coserBolsillo();
      $$('.ficha').forEach(f => f.setAttribute('aria-selected', String(f.dataset.cat === t.estilo)));
      setTimeout(() => { ocupado = false; }, 260);
    };
    if (dir && !reduce) { img.className = dir > 0 ? 'sale-i' : 'sale-d'; setTimeout(poner, 300); } else poner();
  }
  function ir(n, dir) { if (ocupado || !TORTAS.length) return; ocupado = true; idx = (n + TORTAS.length) % TORTAS.length; pintar(idx, dir); }
  $('.flecha--next').addEventListener('click', () => ir(idx + 1, 1));
  $('.flecha--prev').addEventListener('click', () => ir(idx - 1, -1));
  $$('.ficha').forEach(f => f.addEventListener('click', () => {
    const n = TORTAS.findIndex(t => t.estilo === f.dataset.cat);
    if (n >= 0 && n !== idx) ir(n, n > idx ? 1 : -1);
  }));
  del.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); ir(idx + 1, 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); ir(idx - 1, -1); }
  });
  // arrastre desde cualquier punto del delantal (dedo y mouse)
  let x0 = null, y0 = 0, movido = false;
  del.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; x0 = e.clientX; y0 = e.clientY; movido = false; });
  del.addEventListener('pointermove', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    if (!movido && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(e.clientY - y0)) { movido = true; try { del.setPointerCapture(e.pointerId); } catch (_) {} }
    if (movido) img.style.transform = `translateX(${dx * .35}px) rotate(${dx * .02}deg)`;
  });
  const soltar = e => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null; img.style.transform = '';
    if (movido && Math.abs(dx) > 50) ir(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  };
  del.addEventListener('pointerup', soltar);
  del.addEventListener('pointercancel', () => { x0 = null; img.style.transform = ''; });
  del.addEventListener('dragstart', e => e.preventDefault());

  /* ---------- popup: ¿para cuántos? ---------- */
  const pop = $('#popTam');
  let varElegida = null;
  function abrirTam() {
    const t = TORTAS[idx];
    $('#popImg').src = t.foto; $('#popImg').alt = t.nombre;
    $('#popTamT').textContent = t.nombre;
    const vs = t.variantes?.length ? t.variantes : [{ id: '', nombre: 'Tamaño a confirmar', precio: null }];
    varElegida = vs[0].id;
    $('#tamanos').innerHTML = vs.map((v, i) => `<button type="button" class="tam" role="radio" aria-checked="${i === 0}" data-v="${esc(v.id)}"><span>${esc(v.nombre)}<small>${i === 0 ? 'Para una mesa chica' : i === 1 ? 'Para un cumple en casa' : 'Para una fiesta'}</small></span><b>${esc(fmt(v.precio) || 'A confirmar')}</b></button>`).join('');
    pop.hidden = false; bloquear();
    setTimeout(() => $('.tam[aria-checked="true"]')?.focus(), 30);
  }
  const cerrarTam = () => { if (pop.hidden) return; pop.hidden = true; liberar(); $('#bPedir').focus({ preventScroll: true }); };
  $('#tamanos').addEventListener('click', e => {
    const b = e.target.closest('.tam'); if (!b) return;
    varElegida = b.dataset.v;
    $$('.tam').forEach(x => x.setAttribute('aria-checked', String(x === b)));
  });
  $('#bPedir').addEventListener('click', abrirTam);
  $('.pop__x', pop).addEventListener('click', cerrarTam);
  pop.addEventListener('click', e => { if (e.target === pop) cerrarTam(); });
  $('#popSumar').addEventListener('click', () => {
    const t = TORTAS[idx];
    pop.hidden = true; liberar();
    if (kit?.carrito) { kit.carrito.agregar(t.id, 1, varElegida ? { variante: varElegida } : {}); kit.carrito.abrir?.(); }
  });

  /* ---------- visor de fotos (entran completas, sin scroll) ---------- */
  const FOTOS = [['p010', 'La vidriera de Andra'], ['p064', 'Mesa de pastelería'], ['p052', 'Tartas individuales y cookies'], ['p075', 'Caja de nueve tartas'], ['p014', 'Mesa de catering']];
  const visor = $('#visor'); let vf = 0;
  const verFoto = (i) => { vf = (i + FOTOS.length) % FOTOS.length; const im = $('#visorImg'); im.src = `img/${FOTOS[vf][0]}.webp`; im.alt = FOTOS[vf][1]; };
  $$('.mosaico__f').forEach(b => b.addEventListener('click', () => { verFoto(+b.dataset.foto); visor.hidden = false; bloquear(); $('.visor__x').focus(); }));
  const cerrarVisor = () => { if (visor.hidden) return; visor.hidden = true; liberar(); };
  $('.visor__x').addEventListener('click', cerrarVisor);
  $('.visor__f--prev').addEventListener('click', () => verFoto(vf - 1));
  $('.visor__f--next').addEventListener('click', () => verFoto(vf + 1));
  visor.addEventListener('click', e => { if (e.target === visor || e.target.classList.contains('visor__fig')) cerrarVisor(); });
  let vx = null;
  visor.addEventListener('pointerdown', e => { vx = e.clientX; });
  visor.addEventListener('pointerup', e => { if (vx == null) return; const dx = e.clientX - vx; vx = null; if (Math.abs(dx) > 50) verFoto(vf + (dx < 0 ? 1 : -1)); });

  addEventListener('keydown', e => {
    if (e.key === 'Escape') { cerrarTam(); cerrarVisor(); cerrarMenu(); }
    if (!visor.hidden && e.key === 'ArrowRight') verFoto(vf + 1);
    if (!visor.hidden && e.key === 'ArrowLeft') verFoto(vf - 1);
  });

  /* ---------- abierto / cerrado ahora ---------- */
  function estado() {
    const p = new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const dia = p.find(x => x.type === 'weekday').value.replace('.', '').slice(0, 3).toLowerCase();
    const min = (+p.find(x => x.type === 'hour').value % 24) * 60 + (+p.find(x => x.type === 'minute').value);
    const H = { lun: [660, 1080], mar: [600, 1140], 'mié': [600, 1140], mie: [600, 1140], jue: [600, 1140], vie: [600, 1140], 'sáb': [600, 1140], sab: [600, 1140] };
    const h = H[dia]; const e = $('#estado'), tx = $('#estadoTxt');
    if (h && min >= h[0] && min < h[1]) { e.classList.add('abierto'); tx.textContent = `Abierto ahora · cierra a las ${h[1] === 1080 ? '18:00' : '19:00'} hs`; }
    else { e.classList.add('cerrado'); tx.textContent = 'Cerrado ahora'; }
  }
  estado();

  /* ---------- píldora del panel: fuera del hero y del WOW en el celu ---------- */
  const enPantalla = new Set();
  const pillSegunVista = () => { if (abiertos) return; html.classList.toggle('sin-pill', celu() && enPantalla.size > 0); };
  const cajaVisible = () => { const f = document.querySelector('.kit-fab'); html.classList.toggle('con-caja', !!(f && f.offsetParent && getComputedStyle(f).visibility !== 'hidden' && getComputedStyle(f).opacity !== '0')); };
  setInterval(cajaVisible, 800);
  const ioPill = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? enPantalla.add(e.target) : enPantalla.delete(e.target)); pillSegunVista(); }, { threshold: .15 });
  ioPill.observe($('.hero')); ioPill.observe($('.escena')); ioPill.observe($('.pie'));
  const tope = $('#tope');
  const fondoTope = () => tope.classList.toggle('con-fondo', scrollY > innerHeight * .6);
  addEventListener('scroll', () => requestAnimationFrame(fondoTope), { passive: true }); fondoTope();

  /* ---------- entradas al hacer scroll ---------- */
  const ioRv = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visto'); ioRv.unobserve(en.target); } }), { threshold: .18 });
  $$('.rv').forEach(el => ioRv.observe(el));

  /* ---------- 5 · agenda de clases ---------- */
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  async function pintarAgenda(lista) {
    const ol = $('#agenda');
    const prox = (lista || []).filter(e => e.reserva !== false).slice(0, 3);
    if (!prox.length) { ol.innerHTML = '<li class="agenda__item"><p class="agenda__desc">Pronto anunciamos las próximas fechas.</p></li>'; return; }
    const filas = await Promise.all(prox.map(async ev => {
      let libres = ev.cupo;
      try { const ts = await kit.reservas.turnos(ev.fecha, 1); const x = ts.find(t => t.hora === ev.hora); if (x && x.libres != null) libres = x.libres; } catch (_) {}
      const d = new Date(ev.fecha + 'T12:00:00');
      const tipo = (kit.config.eventosTipos || []).find(t => t.id === ev.tipo)?.nombre || 'Clase';
      return `<li class="agenda__item">
        <div class="agenda__fecha" aria-hidden="true"><span class="agenda__dia">${d.getDate()}</span><span class="agenda__mes">${MES[d.getMonth()]}</span></div>
        <div>
          <h3 class="agenda__nom">${esc(ev.nombre)}</h3>
          <p class="agenda__meta">${esc(tipo)} · ${DIA[d.getDay()]} ${d.getDate()} de ${MES[d.getMonth()]} · ${esc(ev.hora)} hs${ev.precio ? ' · ' + esc(fmt(ev.precio)) : ''}</p>
          ${ev.descripcion ? `<p class="agenda__desc">${esc(ev.descripcion)}</p>` : ''}
          <div class="agenda__pie"><span class="agenda__cupo">${libres > 0 ? `Quedan ${libres} lugares` : 'Sin lugares'}</span>
          ${libres > 0 ? `<button class="parche parche--chico" type="button" data-evento="${esc(ev.id)}"><span>Quiero anotarme</span></button>` : ''}</div>
        </div></li>`;
    }));
    ol.innerHTML = filas.join('');
  }
  $('#agenda').addEventListener('click', e => { const b = e.target.closest('[data-evento]'); if (b && kit?.reservas) kit.reservas.abrir({ evento: b.dataset.evento }); });

  /* ---------- kit ---------- */
  const vitrina = (p, ctx) => {
    const precio = ctx.money(p.precio);
    const ok = ctx.carrito && ctx.pedible(p);
    return `<div class="vit__foto"><img src="${esc(ctx.asset(p.foto))}" alt="${esc(p.nombre)}" width="300" height="300" loading="lazy" decoding="async"></div>
      <span class="vit__base" aria-hidden="true"></span>
      <h3 class="vit__nom">${esc(p.nombre)}</h3>
      <div class="vit__pie"><span class="vit__precio">${precio ? esc(precio) : 'A confirmar'}</span>
      ${ok ? `<div data-kit-qty="${esc(p.id)}"></div>` : (p.disponible === false || ctx.agotado(p) ? '<span class="kit-badge kit-badge--off">Agotado por hoy</span>' : '')}</div>
      ${(() => { const q = ctx.stockDe(p); return q > 0 && q <= ctx.stockAviso ? `<span class="vit__quedan">${q === 1 ? 'Queda 1' : 'Quedan ' + q}</span>` : ''; })()}`;
  };
  try {
    const { initKit } = await import('../kit/kit.js?v=1');
    kit = await initKit({
      config: 'cliente.json',
      carta: { template: vitrina, itemClass: 'vit' },
      carrito: { label: 'Tu caja' },
      imagenes: { lqip: 'img/lqip.json' },
    });
    window.__kit = kit;
    // las tortas del WOW salen de la carta del panel (el dueño las edita en /admin)
    const prods = await kit.store.getProductos();
    const est = Object.fromEntries(BASE);
    const lista = prods.filter(p => p.categoria === 'personalizadas' && p.disponible !== false).map(p => ({ ...p, estilo: p.estilo || est[p.id] || 'flores', foto: kit.asset(p.foto) }));
    if (lista.length) {
      const orden = Object.keys(CATS);
      TORTAS = lista.sort((a, b) => orden.indexOf(a.estilo) - orden.indexOf(b.estilo));
      idx = 0; pintar(0);
    }
    if (kit.eventos) pintarAgenda(kit.eventos.proximos());
    document.addEventListener('kit:eventos', e => pintarAgenda(e.detail?.proximos));
    document.addEventListener('kit:reserva-lista', () => kit.eventos && pintarAgenda(kit.eventos.proximos()));
  } catch (err) {
    console.error('[andra] kit', err);
    try {
      const c = await (await fetch('cliente.json')).json(); const est = Object.fromEntries(BASE);
      TORTAS = c.carta.productos.filter(p => p.categoria === 'personalizadas').map(p => ({ ...p, estilo: est[p.id] || 'flores' }));
      pintar(0);
    } catch (_) {}
  }
}
