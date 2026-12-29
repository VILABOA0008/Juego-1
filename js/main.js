// Interfaz del juego: vista, botones, paneles y bucle de dibujo.
J.$ = (s) => document.querySelector(s);
J.$$ = (s) => [...document.querySelectorAll(s)];
J.num = (n, d = 0) => (d ? n : Math.floor(n)).toLocaleString('es-ES', { maximumFractionDigits: d });
J.lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
J.pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* da igual */ } };
J.enlaces = (ids = []) => ids.map((id) => { const f = J.FUENTES[id]; return `<li><a href="${f.url}" target="_blank" rel="noopener">${f.cita}</a>${f.libre ? ' <small>texto completo</small>' : ''}</li>`; }).join('');

{
  const { $, $$, num } = J, escribe = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  const marca = (el, si) => el.setAttribute('aria-pressed', !!si);
  const p = (J.partida = new J.Partida()), ausente = p.cargar();
  const aj = J.lee('skinner-ajustes', { estilo: 'cuaderno', sonido: true, ficha: true });
  const guardaAj = () => J.pon('skinner-ajustes', aj);
  J.estilo = () => J.estilos.find((e) => e.id === aj.estilo) || J.estilos[0];
  let vista = 'caja', sala = 'rata', eligiendo = false, vel = 1, zonas = [], avisos = [], t = 0;

  // ================= Sonido y vibración =================
  let audio;
  const suena = (tono, bien) => {
    if (!aj.sonido) return;
    navigator.vibrate?.(bien ? 14 : 5);
    try {
      audio ||= new AudioContext(); audio.resume?.();
      const o = audio.createOscillator(), g = audio.createGain(), a = audio.currentTime;
      o.type = 'triangle'; o.frequency.setValueAtTime(tono, a); o.frequency.exponentialRampToValueAtTime(tono * 0.5, a + 0.05);
      g.gain.setValueAtTime(0.09, a); g.gain.exponentialRampToValueAtTime(0.001, a + 0.09); o.connect(g).connect(audio.destination); o.start(a); o.stop(a + 0.1);
    } catch { /* sin sonido */ }
  };

  // ================= Vista =================
  const dice = (txt, tipo = '') => { const e = $('#eco'); e.textContent = txt; e.className = tipo; };
  const ponVista = (v) => {
    vista = v; const lab = v === 'lab'; if (!lab) eligiendo = false;
    document.body.dataset.vista = v; $('#aLab').textContent = lab ? 'Volver' : 'Laboratorio'; $('#escena').setAttribute('aria-label', lab ? 'El laboratorio, todas las cajas de perfil' : 'La caja por dentro'); $('#escena').firma = null;
    pinta();
  };
  const mira = (i) => { const q = p.caja.especie; avisos = []; dice(p.mira(i), 'bien'); if (p.caja.especie !== q) sala = p.caja.especie; pinta(); };
  $('#aLab').onclick = () => { sala = p.caja.especie; ponVista(vista === 'lab' ? 'caja' : 'lab'); };
  $('#antes').onclick = () => mira(p.mirando - 1); $('#despues').onclick = () => mira(p.mirando + 1);
  $$('#salas button').forEach((b) => (b.onclick = () => { sala = b.dataset.sala; pinta(); }));
  $('#elegir').onclick = () => { eligiendo = !eligiendo; if (eligiendo) p.alcance = 'elegidas'; pinta(); };

  const enZona = (e) => { const r = $('#escena').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return zonas.find((z) => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h); };
  let toque = null;
  $('#escena').onpointerdown = (e) => { toque = [e.clientX, e.clientY]; };
  $('#escena').onclick = (e) => {
    const dx = toque ? e.clientX - toque[0] : 0; toque = null;
    if (vista !== 'lab') return;
    if (Math.abs(dx) > 30) return;
    const z = enZona(e); if (!z) return;
    if (z.hueco) { if (compra(sala === 'rata' ? 'caja' : 'cajaPaloma')) pinta(); else dice('Todavía no te llega para otra caja.', 'mal'); return; }
    if (eligiendo) { const l = p.elegidas, j = l.indexOf(z.i); if (j < 0) l.push(z.i); else l.splice(j, 1); pinta(); return; }
    mira(z.i); ponVista('caja');
  };
  $('#escena').onpointerup = (e) => {            // deslizar cambia de caja
    if (vista === 'lab' || !toque || p.cajas.length < 2) return;
    const dx = e.clientX - toque[0], dy = e.clientY - toque[1];
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) mira(p.mirando + (dx < 0 ? 1 : -1));
  };
  $('#escena').onpointermove = (e) => { $('#escena').style.cursor = vista === 'lab' && enZona(e) ? 'pointer' : 'default'; };

  // ================= Botones principales =================
  const bolita = () => {
    const r = p.darBolita(); p.clic(); dice(r.txt, r.tipo === 'mal' ? 'mal' : 'bien'); suena(r.tipo === 'mal' ? 320 : r.tipo === 'fin' ? 1300 : 900, r.tipo !== 'mal');
    avisos.push({ txt: r.tipo === 'mal' ? '…' : r.tipo === 'fin' ? '¡Aprendido!' : '¡Bien!', vida: 1, dx: 0 }); pinta();
  };
  // El botón grande hace siempre lo más urgente: montar la palanca, empezar a moldear o dar la bolita.
  const urgente = () => {
    if (!p.cajas[0].ap.palanca) return ['Montar la palanca, 5 $', () => { compra('palanca'); dice('Montada. La rata la mira y sigue a lo suyo.', 'bien'); }];
    if (!p.stats.pasos && !p.caja.moldeo) return ['Premiar que se acerque', () => { p.caja.ponMoldeo('acercarse'); dice('Da la bolita cuando pise la zona marcada.', 'bien'); }];
    return ['Dar bolita', bolita];
  };
  $('#bolita').onclick = () => { urgente()[1](); pinta(); };
  $('#prensar').onclick = () => { p.prensar(); p.clic(); suena(200, false); pinta(); };
  $('#arreglar').onclick = () => { p.desatascar(); p.clic(); pinta(); };
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || document.body.dataset.hoja !== 'juego' || vista === 'lab' || $('#ficha').open || e.target.closest?.('button, input, textarea, summary, select, a')) return;
    e.preventDefault(); if (!e.repeat) $('#bolita').onclick();
  });
  // Tras un clic de ratón se suelta el foco: si no, el espacio repetiría ese botón en vez de dar la bolita.
  $('#juego').addEventListener('click', (e) => { if (e.detail > 0) e.target.closest('button')?.blur(); });
  const compra = (id) => { const si = p.comprar(id); p.clic(); if (si) suena(620, true); return si; };

  // Acciones que no se deshacen: el primer toque pregunta y el segundo confirma.
  const seguro = (b, pregunta, fn) => {
    b.onclick = () => {
      if (b.dataset.seguro) { delete b.dataset.seguro; clearTimeout(b.reloj); fn(); pinta(); return; }
      const antes = b.textContent; b.dataset.seguro = 1; b.textContent = typeof pregunta === 'function' ? pregunta() : pregunta;
      b.reloj = setTimeout(() => { delete b.dataset.seguro; b.textContent = antes; }, 3500);
    };
  };
  seguro($('#baja'), () => '¿Seguro? Se pierde lo aprendido', () => { p.clic(); if (p.darDeBaja()) dice(p.diario[0], ''); });

  // ================= Paneles =================
  $$('.secciones button').forEach((b) => (b.onclick = () => { document.body.dataset.panel = b.dataset.panel; pinta(); }));
  // Las listas solo se reconstruyen si cambia su contenido; si no, se actualizan en sitio.
  const rehaz = (el, firma, crea) => { if (el.dataset.firma !== firma) { el.dataset.firma = firma; crea(); } };
  const lista = (el, items, accion, cambia, vacio) => {
    rehaz(el, items.map((i) => i.id).join() || '-', () => el.replaceChildren(...(items.length ? items.map((it) => { const b = document.createElement('button'); b.innerHTML = '<b></b><em></em><span></span>'; b.onclick = () => { accion(it.id); pinta(); }; return b; }) : [Object.assign(document.createElement('p'), { className: 'pie', textContent: vacio })])));
    items.forEach((it, i) => { const b = el.children[i], [tit, pre, txt, ok] = cambia(it); escribe(b.children[0], tit); escribe(b.children[1], pre); escribe(b.children[2], txt); b.disabled = !ok; });
  };
  const botones = (el, items, accion) => {       // items: [id, texto, pulsado, apagado, ayuda]
    rehaz(el, items.map((i) => i[0]).join(), () => el.replaceChildren(...items.map(([id]) => { const b = document.createElement('button'); b.onclick = () => { accion(id); p.clic(); pinta(); }; return b; })));
    items.forEach(([, txt, si, no, ayuda], i) => { const b = el.children[i]; escribe(b, txt); marca(b, si); b.disabled = !!no; b.title = ayuda || ''; });
  };

  const pinta = J.pinta = () => {
    const k = p.caja, lab = vista === 'lab', ave = k.especie === 'paloma', hayPalomas = p.de('paloma').length > 0 || p.desc.palomar;
    escribe($('#rDatos'), num(p.datos)); escribe($('#rDinero'), num(p.dinero)); escribe($('#rBolitas'), num(p.bolitas));
    escribe($('#rRitmo'), `${num(p.ritmo, 1)} por segundo`);
    escribe($('#rPrensa'), p.ap.prensa ? `+${num(p.ap.prensa * 0.5, 1)} por segundo` : 'a mano'); $('#cBolitas').classList.toggle('poco', p.bolitas < 8);
    const o = p.objetivo(); escribe($('#objetivo'), o.txt); $('#avance').hidden = o.b === undefined; if (o.b) { $('#avance').max = o.b; $('#avance').value = o.a; }

    // Barra de la vista
    $('#aLab').hidden = p.cajas.length < 2 && !p.desc.registro;
    escribe($('#cual'), p.cajas.length > 1 ? `${k.animal.nombre} · ${p.mirando + 1} de ${p.cajas.length}` : k.animal.nombre);
    $('#antes').hidden = $('#despues').hidden = p.cajas.length < 2; $('#paginas').hidden = lab;
    $('#salas').hidden = !lab || !hayPalomas; $$('#salas button').forEach((b) => marca(b, b.dataset.sala === sala));
    $('.barra').hidden = $('#aLab').hidden && p.cajas.length < 2;
    $('#elegir').hidden = !lab || !p.ap.taller; escribe($('#elegir'), eligiendo ? `Listo (${p.elegidas.length})` : 'Elegir varias'); marca($('#elegir'), eligiendo);
    $('#bolita').hidden = lab; $('#arreglar').hidden = lab || !k.atasco; $('#prensar').hidden = !p.stats.manuales;
    const [txt] = urgente(); escribe($('#bolita'), txt); $('#bolita').classList.toggle('ahora', !p.desc.moldeamiento && (txt !== 'Dar bolita' || k.ahora));

    // Rótulos sobre el dibujo
    const m = k.moldeo, T = m && J.TAREAS[m.id], ps = $('#paso'); ps.hidden = lab || !m;
    if (m) escribe(ps, T.imposible ? `Premia ${J.texto(T.pasos[0].txt, k.especie)}` : `Paso ${m.paso + 1} de ${T.pasos.length}: ${J.texto(T.pasos[m.paso].txt, k.especie)}  ${'●'.repeat(m.van)}${'○'.repeat(J.ACIERTOS - m.van)}`);
    $('#hace').hidden = lab; escribe($('#hace'), `${k.animal.nombre} ${k.estado}`);

    // Caja: moldear
    botones($('#tareas'), p.tareas(k).map((id) => [id, J.TAREAS[id].nombre[k.especie] + (k.sabe[id] ? ' ✓' : ''), m?.id === id]), (id) => k.ponMoldeo(id));
    escribe($('#pieMoldeo'), !k.ap.palanca ? 'Primero hace falta una palanca.' : m ? (T.imposible ? 'Fíjate en si de verdad lo hace más.' : 'Da la bolita justo cuando lo haga. Con tres aciertos, el paso siguiente.')
      : k.sabe.acercarse || k.fuerza > 0.4 ? 'Elige algo para enseñárselo a mano.' : k.ap.comedero ? 'No sabe usar la palanca. Sola tardará unos minutos; moldeada, menos de uno.' : 'Elige qué quieres que aprenda.');

    // Caja: programa
    const progs = p.programas(k); $('#bPrograma').hidden = !k.ap.comedero || progs.length < 2;
    botones($('#programas'), progs.map((id) => { const g = J.PROGRAMAS[id]; return [id, g.nombre, k.programa === id, !k.puede(id), k.puede(id) ? '' : `Necesita: ${J.aparato(g.pide).nombre.toLowerCase()}`]; }), (id) => p.ponPrograma(id));
    botones($('#modos'), [k.ap.luz && ['luzModo', 'Solo con luz', k.luzModo], k.ap.golpeador && ['golpeModo', 'Golpe al apretar', k.golpeModo], k.ap.altavoz && k.ap.rejilla && ['tonoModo', 'Tono y descarga', k.tonoModo]].filter(Boolean), (id) => p.ponModo(id, !k[id]));
    const pc = (v) => Math.round(v * 100) + ' %', d = k.dos;
    escribe($('#pieProg'), J.PROGRAMAS[k.programa].largo + (k.luzModo ? ` Con la luz apagada no cuenta. Ya la distingue al ${pc(k.discr)}.` : '') + (k.golpeModo ? ' Cada respuesta le da un golpe en las patas.' : '') + (k.tonoModo ? ` El tono la frena al ${pc(k.supresion)}.` : '')
      + (k.programa === 'RP' ? ` Ahora pide ${k.razonP}.` : '') + (k.programa === 'CONC' && d[0] + d[1] > 20 ? ` El izquierdo se lleva el ${pc(d[0] / (d[0] + d[1]))} de los picotazos y da el ${pc(d[2] / (d[2] + d[3]))} de la comida.` : ''));

    // Caja: el animal
    escribe($('#rNombre'), k.animal.nombre); escribe($('#rRasgo'), `${k.rasgo.nombre}. ${k.rasgo.txt}`);
    escribe($('#rAprende'), J.cuantoAprende(J.aprende(k.animal, p)).replace('Aprende ', '')); escribe($('#rSoltura0'), ave ? 'Soltura con el disco' : 'Soltura con la palanca'); $('#rSoltura').value = k.fuerza * 100;
    const bj = $('#baja'); bj.hidden = p.cajas.length < 2; if (!bj.dataset.seguro) escribe(bj, `Cambiar por otra, ${num(p.precioBaja)} $`); bj.disabled = p.dinero < p.precioBaja;

    // Para cuántas cajas
    const dest = p.destinos(), iguales = p.de(k.especie).length;
    $$('.alcance').forEach((el) => { el.hidden = !p.ap.taller || p.cajas.length < 2; if (!el.hidden) botones(el, [['esta', 'Esta caja', p.alcance === 'esta'], ['elegidas', `Elegidas (${p.elegidas.length})`, p.alcance === 'elegidas'], ['todas', `Todas (${iguales})`, p.alcance === 'todas']], (id) => { p.alcance = id; if (id === 'elegidas' && !p.elegidas.length) { sala = k.especie; ponVista('lab'); eligiendo = true; dice('Toca las cajas que quieras en el laboratorio.', ''); } }); });

    // Publicar y tienda
    const pend = p.pendientes(), listas = pend.filter((x) => p.lista(x)).length;
    lista($('#publicar'), [...pend, ...(p.desc.efecto ? [{ id: '_informe' }] : [])], (id) => { p.clic(); if (id === '_informe') { p.publicarInforme(); suena(620, true); } else p.publicar(id); }, (x) => {
      if (x.id === '_informe') { const i = p.informe(); return ['Informe rutinario', `+${num(i.dinero)} $`, `Cuesta ${num(i.datos)} datos. Se puede repetir.`, p.datos >= i.datos]; }
      const [a, b] = x.juego.meta(p); return [x.nombre, x.juego.premio ? `+${num(x.juego.premio)} $` : '', a < b ? `${x.juego.pista} (${num(Math.min(a, b))} de ${num(b)})` : `Cuesta ${num(x.juego.datos)} datos.`, p.lista(x)];
    });
    const venta = p.enVenta(), deCaja = venta.filter((v) => v.a.para === 'caja'), deLab = venta.filter((v) => v.a.para === 'lab');
    escribe($('#tCaja'), dest.length > 1 ? `Para ${dest.length} cajas` : `Para la caja de ${k.animal.nombre}`);
    const fila = (v) => [v.a.nombre + (v.n > 1 ? ` × ${v.n}` : v.tengo && v.a.juego.max > 1 ? ` (tienes ${v.tengo})` : ''), `${num(v.precio)} $`, v.a.juego.efecto, p.dinero >= v.precio];
    lista($('#tiendaCaja'), deCaja, compra, fila, 'Esta caja lo tiene todo, por ahora.'); lista($('#tiendaLab'), deLab, compra, fila, 'Publica para que aparezcan cosas.');
    const globo = (el, n) => { el.hidden = !n; escribe(el, String(n)); };
    globo($('#gPublicar'), listas); globo($('#gTienda'), venta.filter((v) => p.dinero >= v.precio).length);
    $$('.secciones button').forEach((b) => marca(b, b.dataset.panel === document.body.dataset.panel));

    // Notas
    rehaz($('#diario'), p.diario.join('|'), () => $('#diario').replaceChildren(...p.diario.map((x) => Object.assign(document.createElement('li'), { textContent: x }))));
    const hechas = J.INVESTIGACIONES.filter((x) => p.desc[x.id]); $('#dPublicadas').hidden = !hechas.length;
    rehaz($('#publicadas'), hechas.map((x) => x.id).join(), () => $('#publicadas').replaceChildren(...hechas.map((x) => { const b = Object.assign(document.createElement('button'), { textContent: x.nombre }); b.onclick = () => ficha(x); return b; })));
  };

  // ================= Ficha larga y final =================
  const cuerpo = $('#fCuerpo'), dlg = $('#ficha');
  const abre = (html) => { cuerpo.innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; cuerpo.querySelector('.gordo').onclick = () => dlg.close(); };
  dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
  const ficha = (d, nueva) => abre(`<p class="ano">${d.ano} · ${d.quien}</p><h2 id="fTitulo">${d.nombre}</h2><p class="frase">${d.juego.frase}</p>
    <h3>Lo que pasó de verdad</h3><p>${d.hallazgo}</p>${d.juego.abre ? `<h3>Lo que cambia aquí</h3><p>${d.juego.abre}</p>` : ''}
    <h3>Fuentes</h3><ul class="fuentes">${J.enlaces(d.fuentes)}</ul><p class="sello ${d.fiable}">${J.FIABLE[d.fiable]}</p><p><button class="gordo">${nueva ? 'Seguir' : 'Cerrar'}</button></p>`);
  p.oye = (que, d) => { suena(1040, true); if (d.id === 'espejo') final(d); else if (aj.ficha) ficha(d, true); else dice(d.juego.frase, 'bien'); };

  const final = (d) => {
    p.fin = true; const n = p.clics.reduce((a, b) => a + (b || 0), 0), premios = Object.keys(p.desc).length + p.informes, h = Math.floor(p.t / 3600), min = Math.round((p.t % 3600) / 60);
    abre(`<p class="ano">Sujeto: tú</p><h2 id="fTitulo">${d.nombre}</h2><p>${d.hallazgo}</p>
      <h3>Tu registro acumulativo</h3><canvas id="tuCurva" role="img" aria-label="Curva con todas tus pulsaciones"></canvas><p class="pie">${h ? `${h} h ` : ''}${min} min de sesión. Cada escalón son tus pulsaciones en medio minuto.</p>
      <p>Has pulsado <b>${num(n)}</b> veces. Has dado <b>${num(p.stats.manuales)}</b> bolitas a mano y has prensado <b>${num(p.stats.prensadas)}</b>. A cambio, este juego te ha premiado <b>${num(premios)}</b> veces: una por cada ${num(n / Math.max(1, premios), 1)} pulsaciones, de media.</p>
      <p class="frase">De media. Nunca has sabido cuál iba a ser. Eso tiene nombre, y es el de este juego: razón variable.</p>
      <h3>Fuente</h3><ul class="fuentes">${J.enlaces(d.fuentes)}</ul><p>Aquí termina esta versión. El laboratorio sigue abierto.</p><p><button class="gordo">Una bolita más</button></p>`);
    const cv = $('#tuCurva'); J.enLienzo(cv, (c, w, H) => {
      c.fillStyle = '#1b1713'; c.fillRect(0, 0, w, H); const l = p.clics.length || 1, tope = Math.max(20, n / 4); let s = 0;
      c.strokeStyle = '#efe5cf'; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(4, H - 5);
      for (let i = 0; i < l; i++) { const x = 4 + ((i + 1) / l) * (w - 12), a = Math.floor(s / tope); s += p.clics[i] || 0; const y = H - 5 - ((s % tope) / tope) * (H - 12); if (Math.floor(s / tope) !== a) { c.lineTo(x, 6); c.lineTo(x, H - 5); } c.lineTo(x, y); }
      c.stroke();
    });
  };
  J.final = () => final(J.inv('espejo'));

  // ================= Ajustes y atajos =================
  const ponEstilo = (id) => { aj.estilo = id; guardaAj(); $('#escena').firma = null; };
  $('#estilos').innerHTML = J.estilos.map((e) => `<button data-e="${e.id}">${e.nombre}</button>`).join('');
  const marcaEst = () => $$('#estilos button').forEach((b) => marca(b, b.dataset.e === aj.estilo));
  $$('#estilos button').forEach((b) => (b.onclick = () => { ponEstilo(b.dataset.e); marcaEst(); })); marcaEst();
  for (const [id, x] of [['#oSonido', 'sonido'], ['#oFicha', 'ficha']]) { $(id).checked = aj[x]; $(id).onchange = (e) => { aj[x] = e.target.checked; guardaAj(); }; }
  $('#vel').onclick = (e) => { vel = vel === 1 ? 5 : vel === 5 ? 20 : 1; e.target.textContent = `Velocidad ×${vel}`; };
  const limpia = (v) => { avisos = []; sala = 'rata'; eligiendo = false; dice(''); ponVista(v); p.guardar(); };
  $$('[data-salta]').forEach((b) => seguro(b, '¿Borrar y saltar?', () => { p.salta(b.dataset.salta); limpia('lab'); }));
  seguro($('#reiniciar'), '¿Borrar todo?', () => { p.nueva(); document.body.dataset.panel = 'pCaja'; limpia('caja'); });

  // ================= Bucle =================
  const dibuja = () => {
    const cv = $('#escena'), est = J.estilo();
    if (vista === 'lab') {
      const id = sala === 'rata' ? 'caja' : 'cajaPaloma', v = p.enVenta().find((x) => x.id === id);
      zonas = J.escenaLab(cv, est, p.de(sala), t, { hueco: v ? `Caja nueva\n${num(v.precio)} $` : null, marca: p.mirando, elegidas: eligiendo || p.alcance === 'elegidas' ? p.elegidas : null, brilla: p.interes?.i ?? -1 });
      return;
    }
    J.escenaCaja(cv, est, p.caja, t, { avisos });
    J.enLienzo($('#registro'), (c, w, h) => J.registro(c, p.caja, 0, 0, w, h, { ventana: w < 420 ? 50 : 75 }));
  };
  let antes = performance.now(), reloj = 0, guarda = 0, suma = 0, base = p.ganados, proximo = 0;
  const cuadro = (ahora) => {
    requestAnimationFrame(cuadro);
    const dt = Math.min(0.1, (ahora - antes) / 1000); antes = ahora; t += dt;
    for (let r = dt * vel; r > 1e-6; r -= 1 / 60) p.paso(Math.min(r, 1 / 60));      // el laboratorio sigue en otras pestañas
    p.nuevos.forEach((a, i) => { if (avisos.length < 6) avisos.push({ txt: a.txt, vida: 1, dx: ((p.stats.respuestas + i) % 3) - 1 }); });
    p.nuevos.length = 0; avisos.forEach((a) => (a.vida -= dt * 1.2)); avisos = avisos.filter((a) => a.vida > 0);
    if ((suma += dt) > 2) { const v = Math.max(0, p.ganados - base) / suma / vel; p.ritmo = p.ritmo ? J.mezcla(p.ritmo, v, 0.35) : v; base = p.ganados; suma = 0; }
    if (document.body.dataset.hoja === 'juego') {
      // Si el dispositivo va justo, se dibuja menos veces por segundo en vez de ir a tirones.
      if (ahora >= proximo) { const a = performance.now(); dibuja(); const c = performance.now() - a; proximo = c > 11 ? ahora + Math.min(120, c * 2) : 0; }
      if ((reloj += dt) > 0.15) { reloj = 0; pinta(); }
    } else J.dibujaPestana?.(document.body.dataset.hoja, dt, t);
    if ((guarda += dt) > 5) { guarda = 0; p.guardar(); }
  };
  // Al ocultar la página (o apagar la pantalla del móvil) se guarda; al volver, se suma lo anotado.
  let oculta = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { oculta = Date.now(); p.guardar(); return; }
    antes = performance.now(); const n = oculta ? p.ausencia((Date.now() - oculta) / 1000) : 0; base = p.ganados; oculta = 0; if (n) dice(p.diario[0], 'bien');
  });
  window.addEventListener('pagehide', () => p.guardar());
  if (ausente) { base = p.ganados; dice(p.diario[0], 'bien'); }
  ponVista('caja'); requestAnimationFrame(cuadro);
}
