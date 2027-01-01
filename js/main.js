// Interfaz del juego: vista, botones, paneles, fichas y bucle de dibujo.
J.$ = (s) => document.querySelector(s);
J.$$ = (s) => [...document.querySelectorAll(s)];
J.num = (n, d = 0) => (d ? n : Math.floor(n)).toLocaleString('es-ES', { maximumFractionDigits: d });
J.lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
J.pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* da igual */ } };
// Copia un texto. Si el navegador no deja, lo enseña en un cuadro.
J.copia = async (txt, eco, cuadro) => {
  cuadro.hidden = true; if (!txt) { eco.textContent = 'Aún no has contestado nada.'; return; }
  try { await navigator.clipboard.writeText(txt); eco.textContent = 'Copiado. Pégalo en el chat.'; } catch { cuadro.hidden = false; cuadro.value = txt; cuadro.focus(); cuadro.select(); eco.textContent = 'El navegador no me deja copiar. Cópialo del cuadro.'; }
};
J.enlaces = (ids = []) => ids.map((id) => { const f = J.FUENTES[id]; return `<li><a href="${f.url}" target="_blank" rel="noopener">${f.cita}</a>${f.libre ? ' <small>texto completo</small>' : ''}</li>`; }).join('');

{
  const { $, $$, num } = J, escribe = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  const marca = (el, si) => el.setAttribute('aria-pressed', !!si);
  const p = (J.partida = new J.Partida()); p.cargar();
  const aj = J.lee('skinner-ajustes', { estilo: 'cuaderno', sonido: true, ficha: true });
  aj.contorno ??= 'todo'; aj.rotulo ??= true; aj.zoom ??= 0; aj.curva ??= 1;          // para probar, de serie; luego habrá que desbloquearlo
  const guardaAj = () => J.pon('skinner-ajustes', aj);
  J.estilo = () => J.estilos.find((e) => e.id === aj.estilo) || J.estilos[0];
  let vista = 'caja', sala = 'rata', vel = 1, zonas = [], avisos = [], t = 0, viva = null, tocada = null;        // tocada: la barra que acaba de moverse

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
  const ir = (hoja) => { location.hash = hoja; }, panel = (id) => { document.body.dataset.panel = id; };
  const ponVista = (v) => {
    vista = v; const lab = v === 'lab';
    document.body.dataset.vista = v; $('#aLab').textContent = lab ? 'Volver a la caja' : 'Ver todas las cajas'; $('#escena').setAttribute('aria-label', lab ? 'El laboratorio, todas las cajas de perfil' : 'La caja por dentro'); $('#escena').firma = null;
    pinta();
  };
  const mira = (i) => { avisos = []; dice(''); p.mira(i); sala = p.caja.especie; pinta(); };
  const aLaCaja = (i) => { dlg.close(); ir('juego'); panel('pCaja'); mira(i); ponVista('caja'); };
  $('#aLab').onclick = () => { sala = p.caja.especie; const v = vista === 'lab' ? 'caja' : 'lab'; dice(v === 'caja' ? '' : p.cajas.length < 2 ? 'Tu laboratorio. De momento, una caja con una rata.' : `Cada caja es ${p.desc.palomar ? 'un animal' : 'una rata'}. Toca una para verla por dentro.`); ponVista(v); };
  $('#antes').onclick = () => mira(p.mirando - 1); $('#despues').onclick = () => mira(p.mirando + 1);
  $$('#salas button').forEach((b) => (b.onclick = () => { sala = b.dataset.sala; pinta(); }));

  const enZona = (e) => { const r = $('#escena').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return zonas.find((z) => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h); };
  let toque = null;
  $('#escena').onpointerdown = (e) => { toque = [e.clientX, e.clientY]; };
  $('#escena').onclick = (e) => {
    const dx = toque ? e.clientX - toque[0] : 0; toque = null;
    if (vista !== 'lab' || Math.abs(dx) > 30) return;
    const z = enZona(e); if (!z) return;
    if (z.vacio) return;
    if (z.hueco) { if (compra(sala === 'rata' ? 'caja' : 'cajaPaloma')) pinta(); else dice('Todavía no te llega para otra caja.', 'mal'); return; }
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
    const r = p.darBolita(); if (r.tipo === 'ocupado') return; p.clic(); if (r.tipo === 'espera') return dice(r.txt);
    dice(r.txt, r.tipo === 'mal' ? 'mal' : r.tipo === 'casi' ? '' : 'bien'); suena({ mal: 320, casi: 560, sube: 1100, fin: 1300 }[r.tipo] || 900, r.tipo !== 'mal' && r.tipo !== 'casi');
    avisos.push({ txt: { mal: '…', casi: 'Casi', sube: '¡Barra llena!', fin: '¡Aprendido!' }[r.tipo] || '¡Bien!', vida: r.tipo === 'fin' || r.tipo === 'sube' ? 1.6 : 1, dx: 0 }); if (r.x) tocada = { x: r.x, k: p.caja, hasta: t + 5, sube: r.tipo === 'sube' || r.tipo === 'fin' }; pinta();
  };
  $('#bolita').onclick = () => { bolita(); pinta(); };
  // Cómo aprende: al pasar el ratón, el resumen; al pulsar, los estudios.
  const mas = $('#comoAprende'), globoA = $('#globoAprende'); globoA.textContent = J.APRENDE.globo;
  mas.onpointerenter = (e) => { if (e.pointerType === 'mouse') globoA.hidden = false; }; mas.onpointerleave = () => { globoA.hidden = true; };
  mas.onfocus = () => { if (mas.matches(':focus-visible')) globoA.hidden = false; }; mas.onblur = () => { globoA.hidden = true; };
  mas.onclick = () => { globoA.hidden = true; abre(J.APRENDE.ficha); };
  // Las dos compras que mandan al principio, a mano: la palanca y luego el comedero.
  // Y entre medias, la caja de control, que hace falta para todo lo demás.
  const pieza = (k) => (k.deControl ? null : ['palanca', 'cajaControl', 'comedero'].find((id) => (id === 'cajaControl' ? !p.control : !k.ap[id]) && k.especie === 'rata' && (id !== 'palanca' || p.desc.moldeamiento) && p.hay(J.aparato(id), k)));
  $('#compraYa').onclick = () => { const id = pieza(p.caja); if (compra(id)) dice(id === 'cajaControl' ? 'Caja de control instalada. Nunca le caerá comida: sirve para comparar.' : id === 'palanca' ? (p.caja.radio ? 'Palanca montada. Da la bolita cuando la rata pise la zona marcada.' : 'Palanca montada. Da la bolita justo cuando la rata la apriete.') : 'Comedero instalado. Soltará una bolita cada vez que la rata apriete la palanca.', 'bien'); pinta(); };
  $('#prensar').onclick = () => { if (!p.prensar()) return; p.clic(); suena(200, false); pinta(); };
  $('#arreglar').onclick = () => { p.desatascar(); p.clic(); pinta(); };
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || document.body.dataset.hoja !== 'juego' || vista === 'lab' || dlg.open || e.target.closest?.('button, input, textarea, summary, select, a')) return;
    e.preventDefault(); if (!e.repeat && !$('#bolita').disabled) $('#bolita').onclick();
  });
  // Tras un clic de ratón se suelta el foco: si no, el espacio repetiría ese botón en vez de dar la bolita.
  $('#juego').addEventListener('click', (e) => { if (e.detail > 0) e.target.closest('button')?.blur(); });
  const compra = (id) => { const si = p.comprar(id); p.clic(); if (si) suena(620, true); if (si && id === 'sensor') dice(p.caja.moldeaSolo ? 'Sensor instalado. Ya le está enseñando a acercarse a la palanca.' : 'Sensor instalado. En Comedero eliges qué movimiento premia.', 'bien'); return si; };
  $('#objetivo').onclick = () => {
    const o = p.objetivo(); if (o.arbol) return ir('arbol');
    if (o.tienda) { panel('pTienda'); pinta(); if (window.innerWidth > 820) $('#pTienda').scrollIntoView({ block: 'nearest' }); return; }
    if (o.caja !== undefined && (o.caja !== p.mirando || vista === 'lab')) return aLaCaja(o.caja);
    if (o.ir) abreInv(o.ir);
  };

  // ================= Desplazamiento en el móvil =================
  // Al arrastrar sobre el dibujo se va todo hacia arriba y el panel se queda con la pantalla. El panel tiene también el suyo.
  const jg = $('#juego'), mide = () => {
    const s = jg.style, alto = jg.clientHeight, sec = $('.secciones').offsetHeight, dock = $('.dock').offsetHeight; if (!alto) return;
    s.setProperty('--alto', `${alto}px`); s.setProperty('--sec', `${sec}px`); s.setProperty('--dock', `${dock}px`); tapa();
  }, tapa = () => { const v = `${Math.max(0, Math.round(jg.scrollHeight - jg.clientHeight - jg.scrollTop))}px`; if (jg.dataset.tapa !== v) { jg.dataset.tapa = v; jg.style.setProperty('--tapa', v); } };
  jg.addEventListener('scroll', tapa, { passive: true });
  { const o = new ResizeObserver(mide); for (const e of [jg, $('.dock'), $('.secciones'), $('.tira'), $('.lienzo'), $('.barra')]) o.observe(e); }

  // Acciones que no se deshacen: el primer toque pregunta y el segundo confirma.
  const seguro = (b, pregunta, fn) => {
    b.onclick = () => {
      if (b.dataset.seguro) { delete b.dataset.seguro; clearTimeout(b.reloj); fn(); pinta(); return; }
      const antes = b.textContent; b.dataset.seguro = 1; b.textContent = pregunta;
      b.reloj = setTimeout(() => { delete b.dataset.seguro; b.textContent = antes; }, 3500);
    };
  };
  seguro($('#baja'), '¿Seguro? Se pierde lo aprendido', () => { p.clic(); if (p.darDeBaja()) dice(p.diario[0], ''); });

  // ================= Paneles =================
  $$('.secciones button').forEach((b) => (b.onclick = () => { panel(b.dataset.panel); pinta(); }));
  $$('.verArbol button').forEach((b) => (b.onclick = () => ir('arbol')));
  $('#estudio').onclick = () => { if (p.caja.deControl) return abreControl(p.caja); const r = p.runDe(p.caja); if (r) abreInv(r.id); else abreLibre(p.caja); };
  // Las listas solo se reconstruyen si cambia su contenido; si no, se actualizan en sitio.
  const rehaz = (el, firma, crea) => { if (el.dataset.firma !== firma) { el.dataset.firma = firma; crea(); } };
  // El botón puede ser el mismo para dos cajas: lo que hace se lee al pulsarlo, no al crearlo.
  const lista = (el, items, accion, cambia, vacio) => {
    el.accion = accion;
    rehaz(el, items.map((i) => i.id).join() || '-', () => el.replaceChildren(...(items.length ? items.map((it) => { const b = document.createElement('button'); b.innerHTML = '<b></b><em></em><span></span>'; b.onclick = () => { el.accion(it.id); pinta(); }; return b; }) : [Object.assign(document.createElement('p'), { className: 'pie', textContent: vacio })])));
    items.forEach((it, i) => { const b = el.children[i], [tit, pre, txt, ok] = cambia(it); J.fondo(b, it.a?.id || it.id); escribe(b.children[0], tit); escribe(b.children[1], pre); escribe(b.children[2], txt); b.disabled = !ok; });
  };
  const botones = (el, items, accion) => {       // items: [id, texto, pulsado, apagado, ayuda]
    el.accion = accion;
    rehaz(el, items.map((i) => i[0]).join(), () => el.replaceChildren(...items.map(([id]) => { const b = document.createElement('button'); b.onclick = () => { el.accion(id); p.clic(); pinta(); }; return b; })));
    items.forEach(([, txt, si, no, ayuda], i) => { const b = el.children[i]; escribe(b, txt); marca(b, si); b.disabled = !!no; b.title = ayuda || ''; });
  };
  const aMano = (k) => { const r = p.runDe(k); if (r) r.auto = false; };      // si lo cambias tú, el taller no lo vuelve a tocar

  // Una línea que resume cómo va una investigación.
  const como = (r) => {
    const d = J.inv(r.id), v = p.avance(r); if (p.lista(r)) return 'Lista para publicar.';
    if (d.juego.sinCajas) return ''; if (!r.cajas.length) return 'Parada: no tiene ninguna caja.';
    const mal = r.cajas.map((i) => p.cajas[i]).filter((k) => p.falta(r, k));
    if (!r.ok && mal.length) return `A ${mal[0].animal.nombre} le falta ${p.falta(r, mal[0])}.`;
    const que = v.b > 1 ? `${num(v.a)} de ${num(v.b)}${v.de[0] === '%' ? '' : ' '}${v.de}` : `Falta ${v.de}`;
    if (!d.juego.min) return `${que[0].toUpperCase()}${que.slice(1)}.`;
    return `${v.tiempo < 1 ? `${r.vel ? `${num(r.vel, 1)} ${r.vel === 1 ? 'dato' : 'datos'} por segundo, quedan unos ${J.tiempo(v.quedan)}` : 'Ahora mismo no llegan datos'}` : v.hecho ? '' : 'Ya tienes los datos'}${v.hecho ? '' : `. ${que}`}${mal.length ? `. ${mal.length === 1 ? 'Una caja no cuenta' : `${mal.length} cajas no cuentan`} todavía` : ''}.`;
  };

  const deRaya = (s) => (s < 60 ? `${s} segundos` : s === 60 ? '1 minuto' : s < 3600 ? `${s / 60} minutos` : s === 3600 ? '1 hora' : `${s / 3600} horas`);
  // La de control solo sale en las ratas de la investigación en la que está.
  const conControl = (k) => p.controlDe(p.runDe(k));
  const soloClon = (n) => `El clon de ${n}: lo que haría si no hubieras cambiado nada desde que entró en la investigación`;
  const clave = (l) => l.map(([color, txt, raya]) => `<span><i style="${raya ? `background:none;border-top:3px dashed ${color}` : `background:${color}`}"></i>${txt}</span>`).join('');
  // De qué color va cada movimiento. Si solo sale la palanca, no hace falta decirlo.
  const colores = (ks, rato) => { const l = [...new Set(ks.flatMap((k) => J.contados(k, rato)))]; return l.length > 1 || l[0] !== 'palanca' ? l.map((x) => [J.COLOR[x], J.corto(x, ks[0].especie)]) : []; };
  const ponHace = () => escribe($('#hace'), `${p.caja.animal.nombre} ${p.caja.rotulo}`);
  const pinta = J.pinta = () => {
    const k = p.caja, lab = vista === 'lab', ave = k.especie === 'paloma', hayPalomas = p.desc.palomar, suya = p.runDe(k);
    p.viendo = !lab && document.body.dataset.hoja === 'juego';
    escribe($('#rDinero'), `${num(p.dinero)} $`); escribe($('#rBolitas'), num(p.bolitas)); escribe($('#rTolva'), ` / ${p.tolva}`); $('#cBolitas').classList.toggle('poco', p.bolitas < 8);
    escribe($('#rPublicadas'), `${Object.keys(p.desc).length} de ${J.INVESTIGACIONES.filter((d) => d.juego).length}`);
    const o = p.objetivo(); escribe($('#objetivo b'), o.txt); $('#avance').hidden = o.b === undefined; if (o.b) $('#avance').value = o.a; $('#objetivo').className = `objetivo${o.bien ? ' bien' : o.mal ? ' mal' : ''}`; $('#objetivo').disabled = !o.ir && !o.arbol && !o.tienda;

    // Barra de la vista
    escribe($('#cual'), p.cajas.length > 1 ? `${k.deControl ? 'Control: ' : ''}${k.animal.nombre} · ${p.mirando + 1} de ${p.cajas.length}` : k.animal.nombre);
    $('#antes').hidden = $('#despues').hidden = p.cajas.length < 2; $('#paginas').hidden = lab;
    $('#salas').hidden = !lab || !hayPalomas; $$('#salas button').forEach((b) => marca(b, b.dataset.sala === sala));
    $('#bolita').hidden = lab || !!k.deControl; $('#arreglar').hidden = lab || !k.atasco; $('#prensar').hidden = !p.stats.manuales;
    const ocupado = p.fabrica > 0, lleno = p.bolitas >= p.tolva, pr = $('#prensar');
    $('#bolita').disabled = ocupado; $('#bolita').classList.toggle('ahora', !ocupado && !p.desc.efecto && k.ahora && p.bolitas >= 1);
    escribe(pr.children[0], ocupado ? 'Fabricando' : 'Fabricar'); escribe(pr.children[1], lleno && !ocupado ? 'no caben más' : `+${p.tanda} bolitas`); pr.disabled = ocupado || lleno; pr.classList.toggle('ocupado', ocupado); if (ocupado) pr.style.setProperty('--dura', `${p.tarda / vel}s`);

    // Rótulos sobre el dibujo
    // Arriba, la barra que acabas de mover. Al principio, siempre la de la palanca.
    if (tocada && (tocada.k !== k || t > tocada.hasta)) tocada = null;
    const S = k.saberes(), cual = tocada ? tocada.x : !p.desc.efecto ? 'palanca' : null, suya1 = S.find((x) => x.x === cual), ps = $('#paso'); ps.hidden = lab || !suya1;
    if (suya1) { escribe(ps.children[0], suya1.nombre); ps.children[1].className = `nivel ${suya1.color}${suya1.baja ? ' baja' : suya1.crece ? ' crece' : ''}`; ps.children[1].children[0].style.width = `${2 + suya1.barra * 98}%`; }
    const av = lab ? '' : p.aviso(k); $('#aviso').hidden = !av; escribe($('#aviso'), av);
    $('#hace').hidden = lab || !aj.rotulo; ponHace();

    // Caja: en qué está
    $('#bEstudio').hidden = !p.desc.efecto; const ec = k.deControl && p.enControl; escribe($('#estudio b'), k.deControl ? (ec ? `De control en «${J.inv(ec.id).nombre}»` : `${k.animal.nombre}, la de control, está libre`) : suya ? `En «${J.inv(suya.id).nombre}»` : `${k.animal.nombre} está libre`);
    escribe($('#estudio span'), k.deControl ? (ec ? 'Su curva sale junto a las de esas ratas. Toca aquí para cambiarla de investigación.' : 'Toca aquí para llevarla a una investigación.') : suya ? (p.falta(suya, k) ? `Le falta ${p.falta(suya, k)}.` : como(suya)) : 'Toca aquí para ponerla en una investigación.'); $('#estudio').classList.toggle('mal', !!suya && !!p.falta(suya, k));

    const ya = pieza(k), yaA = ya && J.aparato(ya), yaC = ya && yaA.juego.coste(); $('#compraYa').hidden = !ya; if (ya) { escribe($('#compraYa b'), `Comprar ${{ palanca: 'la palanca', cajaControl: 'la caja de control', comedero: 'el comedero automático' }[ya]}, ${yaC} $`); escribe($('#compraYa span'), p.dinero < yaC ? `Te faltan ${num(yaC - Math.floor(p.dinero))} $. Cada barra que llenas da ${J.PAGA.barra} $, y la última de un movimiento, ${J.PAGA.fin} $.` : ya === 'palanca' ? 'Algo que la rata puede apretar. Abre el resto del juego.' : ya === 'cajaControl' ? 'Otra rata, a la que nunca le cae comida, para comparar. Hace falta para las demás investigaciones.' : 'Suelta una bolita cada vez que la rata aprieta la palanca, sin que hagas nada.'); $('#compraYa').disabled = p.dinero < yaC; }

    // Caja: comedero
    const g = J.PROGRAMAS[k.programa], pc = (v) => Math.round(v * 100) + ' %', d = k.dos, auto = !!k.ap.comedero && !k.deControl, F = k.fuentes();
    $('#bPrograma').hidden = !auto;
    $('#bFuente').hidden = !auto || F.length < 2; if (auto && F.length > 1) botones($('#fuentes'), F.map((x) => [x, J.fuenteTxt(x, k.especie), k.fuente === x]), (x) => { aMano(k); k.ponFuente(x); if (k.programa === 'EXT') k.ponPrograma('RFC'); });
    $('#programas').hidden = !auto; if (auto) botones($('#programas'), p.programas(k).map((id) => [id, J.nombreProg(id, k.especie, k.fuente), k.programa === id, !k.puede(id), k.puede(id) ? '' : `Necesita: ${J.aparato(J.PROGRAMAS[id].pide).nombre.toLowerCase()}`]), (id) => { aMano(k); k.ponPrograma(id); });
    $('#bEscala').hidden = !auto || !g.escala; if (g.escala) { escribe($('#uEscala'), g.uni === 's' ? 'Segundos' : 'Veces por bolita'); botones($('#escala'), g.escala.map((n) => [n, String(n), k.n === n]), (n) => { aMano(k); k.ponN(n); }); }
    const castigables = k.ap.rejilla ? F.filter((x) => x !== 'palanca' && x !== 'acercarse') : [];
    botones($('#modos'), [...[k.ap.luz && 'luzModo', k.ap.golpeador && 'golpeModo', k.ap.altavoz && k.ap.rejilla && 'tonoModo'].filter(Boolean).map((x) => [x, J.MODOS[x], k[x]]), ...castigables.map((x) => ['c:' + x, `Descarga al ${J.minus(J.entero(x, k.especie))}`, k.castiga === x])], (x) => { aMano(k); if (x[1] === ':') { x = x.slice(2); k.castiga = k.castiga === x ? null : x; } else k[x] = !k[x]; });
    escribe($('#pieProg'), (k.atasco ? 'Atascado: no cae nada. ' : '') + (k.moldeaSolo ? `El sensor le está enseñando: ahora premia «${J.minus(k.nombra(k.fuente))}». ` : '') + g.largo(k.n, J.queHaga(k.fuente, k.especie)) + (k.plantada ? ' Lo está dejando: le pides muchas más veces de las que está acostumbrada.' : '') + (k.luzModo ? ` Con la luz apagada no cae nada. Ya distingue la luz al ${pc(k.discr)}.` : '') + (k.golpeModo ? ' Cada vez que aprieta la palanca se lleva un golpe en las patas.' : '') + (k.tonoModo ? ` Cuando suena el tono, se frena un ${pc(k.supresion)}.` : '')
      + (k.programa === 'RP' ? ` Para la próxima hacen falta ${k.razonP}.` : '') + (k.programa === 'CONC' && d[0] + d[1] > 20 ? ` El izquierdo se lleva el ${pc(d[0] / (d[0] + d[1]))} de los picotazos y da el ${pc(d[2] / (d[2] + d[3]))} de la comida.` : ''));
    $('#bRegistro').hidden = !p.desc.efecto || !k.conCurva;
    const ctl = conControl(k), rato = J.rato(k, aj.curva), ry = J.raya(rato), lej = rato > 180, K = [...colores([k], rato), ...(ctl ? [[J.AZUL, `${ctl.animal.nombre}, la rata de control, a la que nunca le cae comida`]] : []), ...(k.clon ? [[J.AMARILLO, soloClon(k.animal.nombre), 1]] : [])], cq = $('#claveControl');
    cq.hidden = !K.length; rehaz(cq, K.join('|'), () => { cq.innerHTML = clave(K); });
    escribe($('#pieRegistro'), k.deControl ? `Cuenta las veces que aprieta la palanca, aunque nunca le cae comida por hacerlo. ${lej ? 'Sube cada vez que lo hace' : 'Cada escalón es una vez'}. De raya fina a raya fina, ${deRaya(ry)}.` : `Cuenta lo que se está premiando, ahora «${k.nombra(k.apuntada, ['palanca', 'acercarse'].includes(k.apuntada) ? (k.apuntada === 'palanca' ? 2 : 0) : k.pide(k.apuntada))}». ${lej ? 'Sube cada vez que lo hace, y las marcas naranjas son ratos con bolita' : 'Cada escalón es una vez y cada marca naranja, una bolita'}. Cuanto más empinada, más a menudo lo hace. De raya fina a raya fina, ${deRaya(ry)}.${k.cambios.some((c) => c[6]) ? ' Las rayas blancas son cambios de lo que se premia o de cada cuánto.' : ''}`);

    // Caja: lo que hace la rata
    escribe($('#tSaberes'), `Lo que hace ${k.animal.nombre}`); escribe($('#rRasgo'), `${k.rasgo.nombre}. ${k.rasgo.txt} ${J.cuantoAprende(J.aprende(k.animal, p))}.`);
    rehaz($('#saberes'), k.i + k.especie + S.map((x) => x.x).join(), () => $('#saberes').replaceChildren(...S.map(() => { const li = document.createElement('li'); li.innerHTML = '<b></b><span></span><div class="nivel"><i></i><u></u></div>'; return li; })));
    S.forEach((x, i) => {
      const li = $('#saberes').children[i], [b, s, n] = li.children; escribe(b, x.nombre); escribe(s, [x.estado, x.veces ? `${x.veces} por min` : ''].filter(Boolean).join(' · '));
      n.className = `nivel ${x.color}${x.baja ? ' baja' : x.crece ? ' crece' : ''}`; li.className = tocada?.x === x.x && t < tocada.hasta - 3.6 ? (tocada.sube ? 'toca sube' : 'toca') : '';
      n.children[0].style.width = `${x.barra > 0 ? 2 + x.barra * 98 : 0}%`; n.children[1].hidden = x.resto < 0.03; n.children[1].style.left = `${2 + x.resto * 98}%`;
    });
    const lejana = k.ap.palanca && k.pideCerca && p.desc.moldeamiento, M0 = S.map((x) => x.momento).find(Boolean), resto = S.some((x) => x.resto > 0.03 && x.barra < 0.6);
    escribe($('#pieSaberes'), k.deControl ? 'Nunca le cae comida, ni del comedero ni de tu mano. Así se ve cuánto aprieta la palanca una rata por pura curiosidad. Las de Skinner, unas diez veces por hora. Aquí todo va tres veces más rápido.' : !p.desc.moldeamiento ? 'Lo primero, que se acerque. Lo demás lo hace sola de vez en cuando: si le das la bolita justo entonces, lo hará más. Cada barra llena paga 3 $, y la última de cada movimiento, 6 $.' : lejana ? (k.perdida ? (k.habitos.acercarse < 0.5 ? `Ya ni ${ave ? 'pica el disco' : 'aprieta la palanca'} ni se acerca. Vuelve a premiar que se acerque y lo recuperará antes que la primera vez.` : `Ya casi no ${ave ? 'pica el disco' : 'aprieta la palanca'}, pero aún se acerca. Si sigue sin caer comida, también dejará de acercarse.`) : `${k.animal.nombre} aún no sabe para qué sirve ${ave ? 'el disco, y por eso casi no lo pica' : 'la palanca, y por eso casi no la aprieta'}. Da la bolita cuando pise la zona marcada.`) : M0 === 'insiste' ? 'Ha dejado de caer comida y, aun así, insiste: lo hace más que antes. Es lo normal al principio.' : M0 === 'prueba' ? 'Llevaba un rato sin hacer algo que ya no tiene premio, y lo prueba otra vez por si acaso.'
      : resto ? 'La raya de cada barra marca lo que nunca olvida del todo. Si vuelves a premiar ese movimiento, lo recupera mucho antes que la primera vez.' : k.fuente === 'palanca' && k.ap.comedero && !['EXT', 'RUI', 'EVI'].includes(k.programa) && S.some((x) => !x.sabe && tocada?.x === x.x && x.x !== 'palanca') ? 'El comedero sigue premiando la palanca, y eso tiene ocupada a la rata. Si lo apagas un rato, hará más otros movimientos.' : 'Da la bolita cuando haga lo que quieras y subirá su barra. Al llenarse, pide algo más difícil.');
        const bj = $('#baja'); bj.hidden = !p.ofreceCambio(); if (!bj.dataset.seguro) escribe(bj, p.precioBaja ? `Cambiar por otra, ${p.precioBaja} $` : 'Cambiar por otra, gratis'); bj.disabled = p.dinero < p.precioBaja;

    // En marcha
    const cj = $('#marcha'); $('#pieMarcha').hidden = !p.desc.efecto; escribe($('#pieMarcha'), `Una caja es ${p.desc.palomar ? 'un animal' : 'una rata'}. Tú eliges quién participa en cada investigación, y nadie puede estar en dos a la vez. Cuantas más cajas en la misma, antes acaba, hasta cuatro.`);
    rehaz(cj, p.marcha.map((r) => r.id).join() || '-', () => cj.replaceChildren(...p.marcha.map((r) => {
      const a = document.createElement('article'); a.className = 'curso'; a.innerHTML = `<button class="cursoIr"><b>${J.inv(r.id).nombre}</b><span></span></button><progress max="1"></progress><div class="chips"></div>`;
      a.children[0].onclick = () => abreInv(r.id); return a;
    })));
    p.marcha.forEach((r, i) => {
      const a = cj.children[i], l = p.lista(r), v = p.avance(r); J.fondo(a, r.id); escribe(a.querySelector('span'), como(r)); a.children[1].value = v.total; a.classList.toggle('acabada', l); a.classList.toggle('mal', !l && !r.ok && !J.inv(r.id).juego.sinCajas);
      botones(a.children[2], l ? [['publicar', 'Publicar']] : [...r.cajas.map((x) => [`c${x}`, p.cajas[x].animal.nombre]), ['mas', r.cajas.length ? 'Añadir o quitar' : 'Elegir quién participa']], (x) => { if (x === 'publicar') p.publicar(r.id); else if (x === 'mas') abreInv(r.id); else aLaCaja(+x.slice(1)); });
    });
    const libres = p.libres(); $('#tLibres').hidden = !libres.length;
    lista($('#libres'), libres, (id) => abreInv(id), (x) => [x.nombre, x.juego.premio ? `+${x.juego.premio} $` : '', x.juego.pista, true], p.marcha.length ? 'Cuando publiques, se abrirán más.' : '');

    // Tienda
    const venta = p.enVenta(), deCaja = venta.filter((v) => v.a.para === 'caja'), deLab = venta.filter((v) => v.a.para === 'lab' && !v.a.bolitas), deBol = venta.filter((v) => v.a.bolitas);
    escribe($('#tCaja'), `Para la caja de ${k.animal.nombre}`); $('#tCaja').hidden = $('#tiendaCaja').hidden = !deCaja.length; $('#tLab').hidden = $('#tiendaLab').hidden = !deLab.length;
    const fila = (v) => [v.a.nombre + (v.tengo && v.a.juego.max > 1 ? ` (tienes ${v.tengo})` : ''), v.precio ? `${num(v.precio)} $` : 'Gratis', v.a.juego.efecto + (v.precio ? '' : ' El primero lo pone el departamento.'), p.dinero >= v.precio];
    lista($('#tiendaCaja'), deCaja, compra, fila, 'Esta caja lo tiene todo, por ahora.'); lista($('#tiendaLab'), deLab, compra, fila, 'Publica para que aparezcan cosas.'); lista($('#tiendaBol'), deBol, compra, fila, p.desc.efecto ? 'Ya lo tienes todo.' : 'Se abre al publicar la primera investigación.');
    const globo = (el, n) => { el.hidden = !n; escribe(el, String(n)); }, listas = p.marcha.filter((r) => p.lista(r)).length;
    globo($('#gPublicar'), listas); globo($('#gArbol'), document.body.dataset.hoja === 'arbol' ? 0 : libres.length); globo($('#gTienda'), venta.filter((v) => p.dinero >= v.precio).length);
    $$('.secciones button').forEach((b) => marca(b, b.dataset.panel === document.body.dataset.panel));

    if (document.body.dataset.panel === 'pDatos' || $('#pDatos').offsetParent) pintaDatos();
    // Notas
    escribe($('#guardado'), p.guardada ? `Guardada a las ${new Date(p.guardada).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}.` : p.guardada === null ? 'Este navegador no deja guardar. Si cierras, se pierde.' : 'Se guardará en unos segundos.');
    rehaz($('#diario'), p.diario.join('|'), () => $('#diario').replaceChildren(...p.diario.map((x) => Object.assign(document.createElement('li'), { textContent: x }))));
    const hechas = J.INVESTIGACIONES.filter((x) => p.desc[x.id]); $('#dPublicadas').hidden = !hechas.length;
    rehaz($('#publicadas'), hechas.map((x) => x.id).join(), () => $('#publicadas').replaceChildren(...hechas.map((x) => { const b = Object.assign(document.createElement('button'), { textContent: x.nombre }); b.onclick = () => ficha(x); return b; })));
    if (viva && dlg.open) pintaInv();
  };

  // ================= Datos para probar =================
  const tabla = (el, cab, filas) => { const h = `<thead><tr>${cab.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${filas.map((f) => `<tr${f.c ? ` class="${f.c}"` : ''}>${f.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody>`; if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; } };
  const pintaDatos = () => {
    const k = p.caja, s = p.sumas, D = J.PAGA, pc = (v) => `${Math.round(v * 100)} %`, INV = J.INVESTIGACIONES.filter((d) => d.juego && d.juego.premio), ds = (v) => `${v > 0 ? '+' : ''}${num(v)} $`;
    tabla($('#dDinero'), ['De dónde', 'Cuánto', 'Llevas'], [
      ['Llenar una barra', `${D.barra} $. La última de cada movimiento, ${D.fin} $`, ds(s.barras || 0)], ['Publicar una investigación', `De ${Math.min(...INV.map((d) => d.juego.premio))} a ${Math.max(...INV.map((d) => d.juego.premio))} $`, ds(s.publicar || 0)],
      ...(s.minuto ? [['Paga fija', 'Ya no hay', ds(s.minuto)]] : []), ['Gastado en la Tienda', '', ds(s.gastos || 0)]]);
    tabla($('#dCuentas'), ['Minuto', 'Qué', 'Dinero'], p.cuentas.length ? p.cuentas.map(([t, n, x]) => [`${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, x, ds(n)]) : [['', 'Todavía nada', '']]);
    const ve = $('#oTodo').checked, vistas = INV.filter((d) => ve || !p.lejos(d)), E = { publicada: 'Publicada', lista: 'Lista', marcha: 'En marcha', libre: 'Disponible', bloqueada: 'Aún no' };
    tabla($('#dPremios'), ['Investigación', 'Da', 'Mínimo', ''], vistas.map((d) => Object.assign([d.nombre, `${d.juego.premio} $`, d.juego.min ? `${d.juego.min} min` : 'No', E[p.estado(d)]], { c: p.estado(d) === 'publicada' ? 'ya' : '' })));
    escribe($('#dFaltan'), ve ? `En total dan ${num(INV.reduce((a, d) => a + d.juego.premio, 0))} $. El tiempo mínimo es con una sola rata. Con cuatro, la mitad.` : `Quedan ${INV.length - vistas.length} por descubrir. El tiempo mínimo es con una sola rata. Con cuatro, la mitad.`);
    escribe($('#tDentro'), `${k.animal.nombre} por dentro`);
    const filas = Object.keys(J.MOVS).filter((x) => { const M = J.MOVS[x]; return !M.imposible && (!M.solo || M.solo === k.especie) && (!M.pide || k.ap[M.pide]) && (x !== 'palanca' || k.ap.palanca); }).map((x) => {
      const pal = x === 'palanca', e = k.ext[x], seco = pal ? k.secas : e?.seco || 0, ag = pal ? k.corto : k.aguanta(x);
      return [pal || x === 'acercarse' ? J.fuenteTxt(x, k.especie) : k.nombra(x), pc(k.nivel(x)), k.porMinuto(x), `${seco} de ${Math.round(ag)}`, pc(k.suelo(x)), k.practica[x] || 0];
    });
    tabla($('#dDentro'), ['Movimiento', 'Ganas', 'Por min', 'En balde', 'No baja de', 'Bolitas'], filas);
    escribe($('#dResto'), `Aprende ×${num(J.aprende(k.animal, p), 2)}. Saciada al ${pc(k.saciedad)}. Lleva ${num(k.t / 60, 1)} min en la caja. «En balde» son las veces seguidas sin bolita y las que aguanta antes de aflojar.`);
  };
  $('#oTodo').onchange = () => pintaDatos();
  const pintaContorno = () => botones($('#contorno'), [['todo', 'Todo'], ['palanca', 'Palanca'], ['erguir', 'Levantarse'], ['girar', 'Girar'], ['patas', 'Lavarse'], ['nada', 'Nada']].map(([id, n]) => [id, n, aj.contorno === id]), (id) => { aj.contorno = id; guardaAj(); pintaContorno(); }); pintaContorno();
  $('#oRotulo').checked = aj.rotulo; $('#oRotulo').onchange = (e) => { aj.rotulo = e.target.checked; guardaAj(); pinta(); };
  const acerca = (d) => { aj.zoom = J.limita(aj.zoom + d, 0, J.ZOOM.length - 1); guardaAj(); $('#menos').disabled = !aj.zoom; $('#masZoom').disabled = aj.zoom === J.ZOOM.length - 1; };
  // La curva: con menos se aleja y se ve más rato; con más, al revés.
  const aleja = (d) => { aj.curva = J.limita(aj.curva + d, 0, J.RATOS.length - 1); guardaAj(); escribe($('#curvaRato'), J.RATOS[aj.curva][1]); $('#curvaMas').disabled = !aj.curva; $('#curvaMenos').disabled = aj.curva === J.RATOS.length - 1; };
  $('#curvaMenos').onclick = () => { aleja(1); pinta(); }; $('#curvaMas').onclick = () => { aleja(-1); pinta(); }; aleja(0);
  $('#menos').onclick = () => acerca(-1); $('#masZoom').onclick = () => acerca(1); acerca(0);
  $('#mas50').onclick = () => { p.cobra(50, 'trampas', 'Trampa'); pinta(); }; $('#masBol').onclick = () => { p.bolitas = p.tolva; pinta(); };
  const precio = (a) => { const l = a.juego.max > 1 ? Array.from({ length: Math.min(4, a.juego.max) }, (_, i) => a.juego.coste(i)) : [a.juego.coste(0)]; return `${l.join(', ')} $${a.para === 'caja' && !a.juego.paga ? '. El primero, gratis' : a.juego.max > 4 ? '…' : ''}`; };
  tabla($('#dPrecios'), ['Aparato', 'Precio'], J.APARATOS.filter((a) => a.juego).map((a) => [a.nombre, precio(a)]));
  for (const [id, { cab, filas }] of Object.entries(J.MEDIDO)) tabla($('#' + id), cab, filas);

  // ================= Fichas =================
  const cuerpo = $('#fCuerpo'), dlg = $('#ficha');
  const abre = (html) => { viva = null; delete cuerpo.dataset.firma; cuerpo.innerHTML = html; J.fondos(cuerpo); cuerpo.querySelector('.gordo').autofocus = true; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; cuerpo.querySelector('.gordo').onclick = () => dlg.close(); };
  dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); }; dlg.onclose = () => { viva = null; };
  const ficha = (d, nueva, { curvas = [], control, dura } = {}) => { const ave = curvas[0]?.especie === 'paloma'; abre(`<div class="titInv" data-fondo="${d.id}"><p class="ano">${d.ano} · ${d.quien}</p><h2 id="fTitulo">${d.nombre}</h2></div><p class="frase">${d.juego.frase}</p>
    ${curvas.length ? `<div class="cabCurva"><h3>${curvas.length > 1 ? 'Sus curvas' : 'Su curva'}</h3><div role="group" aria-label="Cuánto rato se ve"><button id="cfMenos" aria-label="Ver más rato">−</button><b id="cfRato" aria-live="polite"></b><button id="cfMas" aria-label="Ver menos rato, más de cerca">+</button></div></div>
    <div class="curvas">${curvas.map((k) => `<figure><canvas role="img" aria-label="Curva acumulativa de ${k.nombre}"></canvas><figcaption>${k.nombre}</figcaption></figure>`).join('')}</div><p class="pie clave" id="cfClave"></p><p class="pie" id="cfPie"></p>` : ''}
    <h3>Descubrimiento</h3><p>${d.hallazgo}</p>${d.juego.abre ? `<h3>Desbloqueos</h3><p>${d.juego.abre}</p>` : ''}
    <h3>Fuentes</h3><ul class="fuentes">${J.enlaces(d.fuentes)}</ul><p class="sello ${d.fiable}">${J.FIABLE[d.fiable]}</p><p><button class="gordo">${nueva ? 'Seguir' : 'Cerrar'}</button></p>`);
    if (!curvas.length) return;
    // Empieza enseñando lo que ha durado la investigación.
    let z = J.RATOS.findIndex(([s]) => s >= dura); if (z < 0) z = J.RATOS.length - 1; const cvs = [...cuerpo.querySelectorAll('.curvas canvas')];
    const ve = (d) => {
      z = J.limita(z + d, 0, J.RATOS.length - 1); const rato = Math.max(...curvas.map((k) => J.rato(k, z))); J.registros(cvs, curvas, rato, control); $('#cfClave').innerHTML = clave([...colores(curvas, rato), ...(control ? [[J.AZUL, `${control.nombre}, la rata de control, a la que nunca le cae comida`]] : []), ...(curvas.some((k) => k.clon) ? [[J.AMARILLO, curvas.length > 1 ? `El clon de cada ${ave ? 'paloma' : 'rata'}: lo que habría hecho si no hubieras cambiado nada desde que entró en la investigación` : soloClon(curvas[0].nombre), 1]] : [])]); escribe($('#cfRato'), J.RATOS[z][1]); $('#cfMas').disabled = !z; $('#cfMenos').disabled = z === J.RATOS.length - 1;
      escribe($('#cfPie'), `Las líneas suben cada vez que ${ave ? 'la paloma' : 'la rata'} hace lo que se estaba premiando, y las marcas naranjas son ${ave ? 'comida' : 'bolitas'}. De raya fina a raya fina, ${deRaya(J.raya(rato))}.${curvas.some((k) => k.cambios.some((c) => c[6] && c[0] > k.t - rato)) ? ' Las rayas blancas son cambios de lo que se premia o de cada cuánto.' : ''}${curvas.length > 1 ? ' Todos los gráficos van a la misma escala, para poder compararlos.' : ''}`);
    };
    $('#cfMenos').onclick = () => ve(1); $('#cfMas').onclick = () => ve(-1); ve(0);
  };
  // ================= Partidas guardadas =================
  const partidas = (eco = '') => {
    const cuando = (f) => new Date(f).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), C = [1, 2, 3].map((n) => p.copia(n));
    abre(`<h2 id="fTitulo">Partidas guardadas</h2><p>La partida que juegas ya se guarda sola. Aquí puedes guardar copias, para volver a ese momento cuando quieras.</p><p class="como" aria-live="polite">${eco}</p>
      <div class="huecos">${C.map((g, i) => `<section class="${g ? '' : 'vacio'}"><b>Copia ${i + 1}</b><span>${g ? `${cuando(g.fecha)}. ${g.publicadas} ${g.publicadas === 1 ? 'investigación publicada' : 'investigaciones publicadas'}, ${g.cajas} ${g.cajas === 1 ? 'caja' : 'cajas'}, ${num(g.dinero)} $ y ${Math.round(g.t / 60)} min de juego.` : 'Vacía.'}</span><div class="chips"><button data-copia="${i + 1}">Guardar aquí la partida actual</button>${g ? `<button data-abre="${i + 1}">Cargar esta</button>` : ''}</div></section>`).join('')}</div><p class="fin"><button class="gordo">Cerrar</button></p>`);
    cuerpo.querySelectorAll('[data-copia]').forEach((b) => { const n = +b.dataset.copia, fn = () => partidas(p.copiaEn(n) ? `Guardada en la copia ${n}.` : 'El navegador no ha dejado guardarla.'); if (C[n - 1]) seguro(b, '¿Sustituir la que hay?', fn); else b.onclick = fn; });
    cuerpo.querySelectorAll('[data-abre]').forEach((b) => { const n = +b.dataset.abre; seguro(b, '¿Dejar la partida actual?', () => { if (!p.recupera(n)) return partidas('Esa copia no se puede leer. Sigues con la partida que tenías.'); dlg.close(); panel('pCaja'); limpia('caja'); dice(`Cargada la copia ${n}.`, 'bien'); }); });
  };
  $('#partidas').onclick = () => partidas();

  // Lo que pide una investigación, en palabras.
  const pide = (d) => {
    const M = p.monta(p.run(d.id) || { id: d.id, m: {} }), esp = p.especieDe(d), que = esp === 'rata' ? 'una rata' : 'una paloma', l = [];
    if (M.sensor) return 'Pide una rata con comedero automático y el sensor de movimiento.';
    l.push(que);
    for (const a of M.ap || []) l.push(J.conArt(a));
    if (M.control) l.push('la rata de control'); if (M.comida) l.push('el comedero automático en marcha'); if (M.prog) l.push(`el comedero en ${M.prog.map((x) => `«${J.nombreProg(x, esp)}»`).join(' o ')}`); if (M.modo) l.push(`«${J.MODOS[M.modo]}» activado`);
    return `Pide ${J.lista(l)}.`;
  };
  const abreInv = (J.abreInv = (id) => { const d = J.inv(id); if (p.lejos(d)) { abre(`<p class="ano">Más adelante</p><div class="titInv">${J.icono(id)}<h2 id="fTitulo">Todavía no se ve</h2></div><p>Se verá el nombre cuando estés a un paso. Sigue publicando.</p><p class="fin"><button class="gordo">Cerrar</button></p>`); return; } if (p.desc[id]) { if (id === 'espejo') final(d); else ficha(d); return; } viva = id; delete cuerpo.dataset.firma; pintaInv(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; });
  // La de control está en una sola investigación, y se mueve tocando su nombre.
  const comparaCon = (d, r) => {
    const c = p.control, en = p.enControl, n = c?.animal.nombre; if (!c) return '<p>Con una rata de control, a la que nunca le cae comida. Todavía no la tienes, y hace falta para empezar.</p>';
    if (!r) return `<p>Con ${n}, la rata de control, a la que nunca le cae comida. ${!en || p.monta({ id: d.id, m: {} }).control ? 'Al empezar, irá a esta investigación.' : `Ahora está en «${J.inv(en.id).nombre}». Cuando empieces esta, podrás traerla.`}</p>`;
    const si = en === r, mas = p.bono(d) > 1 ? ' Gracias a ella llega un tercio más de datos por segundo.' : '';
    return `<div class="chips equipo"><button data-testigo aria-pressed="${si}">${n}, de control<small>${si ? 'está aquí' : en ? `en «${J.inv(en.id).nombre}»` : 'libre'}</small></button></div><p class="pie">${si ? `Nunca le cae comida. Su curva sale en azul junto a las de estas ratas.${mas}` : 'Nunca le cae comida. Toca su nombre para traerla aquí y ver su curva junto a las de estas ratas. Solo puede estar en una investigación.'}</p>`;
  };
  const pintaInv = () => {
    const d = J.inv(viva), e = p.estado(d), r = p.run(viva), j = d.juego; if (e === 'publicada') return;
    // Requisito de cada rata: lo que tiene que saber antes de contar.
    const rq = r || { id: d.id, m: {}, alta: {}, cajas: [] }, pideR = (k) => { const q = p.requisito(rq, k); return q && !q.ok && !r?.cajas.includes(k.i) && !q.mano ? { ...q, ok: q.v >= 1 } : q; }, listo = (k) => { const q = pideR(k); return !q || q.ok; };
    const esp = p.de(p.especieDe(d)), firma = [viva, e, [!!p.control, p.enControl?.id, p.dinero >= J.aparato('cajaControl').juego.coste()], r && [r.cajas, r.ok, r.auto, r.cajas.map((i) => p.falta(r, p.cajas[i]))].join('|'), esp.map((k) => [p.runDe(k)?.id, listo(k), p.seEntrena(k), !!k.ap.sensor]).join(), p.ap.taller].join('/');
    rehaz(cuerpo, firma, () => {
      const cab = `<div class="titInv" data-fondo="${d.id}"><p class="ano">${{ bloqueada: 'Todavía no', libre: 'Se puede empezar', marcha: 'En marcha', lista: 'Lista para publicar' }[e]}</p><h2 id="fTitulo">${d.nombre}</h2></div><p class="frase">${j.pista}</p>`;
      const M0 = p.monta(rq), usa = p.especieDe(d) === 'rata' ? 'apretar la palanca' : 'picar el disco', regla = M0.tarea ? 'Que ya sepa hacer los cuatro pasos de la canica. Solo se enseñan a mano.' : M0.sabia ? `Que tenga llena la barra de ${usa} antes de empezar. Después puede bajar.` : M0.sabe ? `Que haya aprendido a ${usa} y lo siga haciendo.` : 'Ninguno. Vale cualquiera, aunque no sepa nada.';
      const requisitos = j.sinCajas ? '' : `<h3>Requisito de cada ${p.especieDe(d)}</h3><p>${regla}</p>${r && r.cajas.length && p.requisito(rq, p.cajas[r.cajas[0]]) ? `<ul class="requisitos">${r.cajas.map((i) => { const k = p.cajas[i], q = p.requisito(r, k), va = p.seEntrena(k); return `<li class="${q.ok ? 'si' : ''}" data-rq="${i}"><b>${k.animal.nombre}</b><span></span>${q.ok ? '' : `<div class="nivel g0"><i></i></div>${q.mano ? '' : va ? '' : `<button data-entrena="${i}">Que aprenda sola</button>`}`}</li>`; }).join('')}</ul>` : ''}`;
      const compara = j.sinCajas || p.especieDe(d) !== 'rata' || ['moldeamiento', 'efecto'].includes(d.id) ? '' : `<h3>Con quién se compara</h3>${comparaCon(d, r)}`;
      const dura = compara + requisitos + (j.min ? `<h3>Montaje</h3><p>${pide(d)}</p>` : j.sinCajas ? '' : `<h3>Montaje</h3><p>${pide(d)} Aquí no cuenta el tiempo, cuenta lo que hagas tú.</p>`);
      const chip = (k, tipo, si) => { const x = p.runDe(k), de = r && x === r ? (p.falta(r, k) ? `le falta ${p.falta(r, k)}` : 'cuenta') : x ? `en «${J.inv(x.id).nombre}»` : listo(k) ? 'libre, cumple' : 'libre, aún no cumple'; return `<button data-${tipo}="${k.i}" aria-pressed="${si}">${k.animal.nombre}<small>${de}</small></button>`; };
      let html = cab;
      // Cuánto tarda según cuántas participen.
      const gente = esp.some((k) => k.especie === 'paloma') ? ['paloma', 'palomas'] : ['rata', 'ratas'], tabla = j.min ? `<h3>Cuánto tarda</h3><ul class="cuanto">${[1, 2, 3, 4].map((x) => `<li${r && Math.min(4, r.ok) === x ? ' class="es"' : ''}><b>${num(j.min / J.EQUIPO[x] / p.bono(d), j.min / J.EQUIPO[x] / p.bono(d) < 10 ? 1 : 0)} min</b><span>${x} ${gente[x > 1 ? 1 : 0]}</span></li>`).join('')}</ul>` : '';
      if (e === 'bloqueada') html += `<h3>Antes hay que publicar</h3><div class="chips">${j.req.filter((x) => !p.desc[x]).map((x) => `<button data-inv="${x}">${J.inv(x).nombre}</button>`).join('')}</div>${dura}${tabla}<p class="fin"><button class="gordo" data-cierra>Cerrar</button></p>`;
      else if (e === 'libre') html += `${dura}${tabla}<p class="fin">${p.faltaControl(d) ? (() => { const c = J.aparato('cajaControl').juego.coste(); return `<button class="gordo" data-control${p.dinero < c ? ' disabled' : ''}>Comprar la caja de control, ${c} $</button><button data-cierra>Cerrar</button>`; })() : '<button class="gordo" data-empieza>Empezar</button>'}</p>`;
      else {
        const n = r.cajas.length, eq = !n ? 'Toca al menos una.' : n >= 4 ? 'Con cuatro va a tope. Una quinta no la acelera.' : esp.length > n ? `Toca un nombre para meterla o sacarla. Cada ${gente[0]} solo puede estar en una investigación.` : `No tienes más ${gente[1]}. Con otra caja, de la Tienda, tardaría menos.`;
        const mal = r.cajas.map((i) => p.cajas[i]).find((k) => p.falta(r, k));
        if (!j.sinCajas) html += `<progress id="iBarra" max="1"></progress><p class="como" id="iComo"></p>${dura}<h3>Quién participa${j.min ? `: ${n} de ${esp.length}` : ''}</h3><div class="chips equipo">${esp.map((k) => chip(k, 'caja', r.cajas.includes(k.i))).join('') || '<p class="pie">Todavía no tienes ninguna. Están en la Tienda.</p>'}</div>${j.min ? `<p class="pie">${eq}</p>${tabla}` : ''}`;
        const taller = p.ap.taller && !j.sinCajas && n && j.min;
        html += `<p class="fin">${e === 'lista' ? '<button class="gordo" data-publica>Publicar</button>' : ''}${taller && e !== 'lista' ? `<button class="${mal && !r.auto ? 'gordo' : ''}" data-prepara ${r.auto ? 'aria-pressed="true"' : ''}>${r.auto ? 'El taller las mantiene a punto' : 'Preparar las cajas'}</button>` : ''}${mal ? `<button data-ve="${mal.i}">Ir a la caja de ${mal.animal.nombre}</button>` : ''}<button data-cierra>Cerrar</button></p>`;
      }
      cuerpo.innerHTML = html; J.fondos(cuerpo);
    });
    if (r && $('#iBarra')) { $('#iBarra').value = p.avance(r).total; escribe($('#iComo'), como(r)); }
    if (r) cuerpo.querySelectorAll('[data-rq]').forEach((li) => { const k = p.cajas[+li.dataset.rq], q = p.requisito(r, k), i = li.querySelector('.nivel i'); if (!q) return; if (i) i.style.width = `${q.v > 0 ? 2 + q.v * 98 : 0}%`; escribe(li.querySelector('span'), q.ok ? 'Cumple' : q.mano ? `${Math.round(q.v * 100)} %, se enseña a mano` : !p.seEntrena(k) ? `${Math.round(q.v * 100)} %, no está aprendiendo` : k.fase < 2 ? (k.ap.sensor ? 'El sensor le enseña a acercarse' : 'Sin sensor: enséñale a acercarse') : `${Math.round(q.v * 100)} %, aprende sola`); });
  };
  const abreControl = (k) => { const en = p.enControl, l = p.marcha.filter((r) => p.admiteControl(J.inv(r.id))); abre(`<p class="ano">${k.animal.nombre}, la rata de control</p><h2 id="fTitulo">¿En qué investigación la pones?</h2>
    ${l.length ? `<div class="opciones">${l.map((r) => `<button data-pon="${r.id}" data-fondo="${r.id}" aria-pressed="${r === en}"><b>${J.inv(r.id).nombre}</b><span>${r === en ? 'Está aquí. Toca para dejarla libre.' : r.cajas.length ? `Con ${J.lista(r.cajas.map((i) => p.cajas[i].animal.nombre))}.` : 'Todavía no participa ninguna rata.'}</span></button>`).join('')}</div>` : '<p>Ahora mismo no tienes ninguna en marcha que la use. Cuando empieces una con ratas, irá sola.</p>'}
    <p>Su curva sale junto a las de las ratas de esa investigación, y cuenta desde que entra. Solo puede estar en una. Nunca le cae comida por apretar la palanca, así que enseña lo que hace una rata cuando nadie le ha enseñado nada.</p>
    <h3>Por qué hace falta</h3><p>Si solo miras a la rata que entrenas, no sabes si aprieta por la comida o si lo habría hecho igual. Skinner lo medía primero: sin comida, unas diez veces por hora.</p>
    <h3>Lo que no puede decirte</h3><p>En algunas investigaciones, como la de quitar la comida, lo justo es comparar con una rata entrenada igual, a la que le siga cayendo. De eso se ocupa el clon, la línea amarilla. Es un truco del juego: en un laboratorio de verdad haría falta otra rata.</p>
    <h3>Fuentes</h3><ul class="fuentes">${J.enlaces(['skinner1938'])}</ul><p><button class="gordo">Cerrar</button></p>`);
    cuerpo.querySelectorAll('[data-pon]').forEach((b) => (b.onclick = () => { p.clic(); p.ponControl(p.run(b.dataset.pon)); for (const x of p.marcha) x.vel = p.velocidad(x); pinta(); abreControl(k); }));
  };
  // Una rata sin nada que hacer: a qué experimento se suma, y cuánto lo acorta, o cuál empieza.
  const abreLibre = (k) => {
    const suyas = (d) => p.especieDe(d) === k.especie, une = p.marcha.filter((r) => { const d = J.inv(r.id); return !d.juego.sinCajas && d.juego.min && suyas(d) && !p.lista(r); }), nuevas = p.libres().filter((d) => !d.juego.sinCajas && suyas(d));
    const falta = (r, n) => J.tiempo(((1 - Math.min(1, p.avance(r).tiempo)) * J.inv(r.id).juego.min * 60) / J.EQUIPO[Math.min(4, n)] / p.bono(J.inv(r.id)));
    const boton = (dato, d, txt) => `<button ${dato}="${d.id}" data-fondo="${d.id}"><b>${d.nombre}</b><span>${txt}</span></button>`;
    abre(`<p class="ano">${k.animal.nombre} está libre</p><h2 id="fTitulo">¿En qué investigación participa?</h2>
      ${une.length ? `<h3>Sumarse a una en marcha</h3><div class="opciones">${une.map((r) => { const n = r.cajas.length; return boton('data-une', J.inv(r.id), n >= 4 ? 'Ya tiene cuatro. Una más no lo acelera.' : n ? `Con ${n} ${n === 1 ? 'tarda' : 'tardan'} ${falta(r, n)}. Con ${k.animal.nombre}, ${falta(r, n + 1)}.` : `Está parada, no tiene a nadie. Le quedan ${falta(r, 1)}.`); }).join('')}</div>` : ''}
      ${nuevas.length ? `<h3>${une.length ? 'Empezar otra' : 'Empezar una'}</h3><div class="opciones">${nuevas.map((d) => boton('data-nueva', d, d.juego.min ? `${d.juego.min} min con una. ${d.juego.pista}` : d.juego.pista)).join('')}</div>` : ''}
      ${une.length || nuevas.length ? '' : '<p>Ahora mismo no hay ninguna para este animal. Se abrirán más al publicar las que tienes en marcha.</p>'}<p class="fin"><button class="gordo">Cerrar</button></p>`);
    cuerpo.querySelectorAll('.opciones button').forEach((b) => (b.onclick = () => {
      p.clic(); const id = b.dataset.une || b.dataset.nueva; let r = p.run(id); if (!r) r = p.empieza(id); if (r && !r.cajas.includes(k.i)) p.asigna(r, k);
      for (const x of p.marcha) x.vel = p.velocidad(x); suena(620, true); J.pintaArbol?.(true); abreInv(id); pinta();
    }));
  };
  cuerpo.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || !viva) return; const D = b.dataset, r = p.run(viva); p.clic();
    if (D.cierra !== undefined) return dlg.close();
    if (D.inv) return abreInv(D.inv);
    if (D.ve) return aLaCaja(+D.ve);
    if (D.empieza !== undefined) { const id = viva; p.empieza(id); suena(620, true); if (J.inv(id).juego.sinCajas) p.publicar(id); }
    if (D.entrena) p.entrena(p.cajas[+D.entrena]);
    if (D.caja) p.asigna(r, p.cajas[+D.caja]);
    if (D.control !== undefined) compra('cajaControl');
    if (D.testigo !== undefined) p.ponControl(r);
    if (D.prepara !== undefined) { r.auto = !r.auto; if (r.auto) p.prepara(r); }
    if (D.publica !== undefined) { p.publicar(viva); return; }
    for (const x of p.marcha) x.vel = p.velocidad(x);
    J.pintaArbol?.(true); pinta();
  });

  p.oye = (que, d, mas) => {
    if (que === 'tanda') { suena(260, false); return; }
    if (que === 'lista') { suena(780, true); return; }
    suena(1040, true); J.pintaArbol?.(true); if (d.id === 'espejo') final(d); else if (aj.ficha || dlg.open) ficha(d, true, mas); else dice(d.juego.frase, 'bien');
  };

  const final = (d) => {
    p.fin = true; const n = p.clics.reduce((a, b) => a + (b || 0), 0), premios = Object.keys(p.desc).length, h = Math.floor(p.t / 3600), min = Math.round((p.t % 3600) / 60);
    abre(`<p class="ano">Sujeto: tú</p><h2 id="fTitulo">${d.nombre}</h2><p>${d.hallazgo}</p>
      <h3>Tu registro acumulativo</h3><canvas id="tuCurva" role="img" aria-label="Curva con todas tus pulsaciones"></canvas><p class="pie">${h ? `${h} h ` : ''}${min} min de sesión. Cada escalón son tus pulsaciones en medio minuto.</p>
      <p>Has pulsado <b>${num(n)}</b> veces. Has dado <b>${num(p.stats.manuales)}</b> bolitas a mano, <b>${num(p.stats.fallos)}</b> de ellas a destiempo, y has fabricado <b>${num(p.stats.prensadas)}</b>. A cambio, este juego te ha premiado <b>${num(premios)}</b> veces: una por cada ${num(n / Math.max(1, premios), 1)} pulsaciones, de media.</p>
      <p class="frase">De media. Nunca has sabido cuál iba a ser. Eso tiene nombre, y es el de este juego: razón variable.</p>
      <h3>Fuente</h3><ul class="fuentes">${J.enlaces(d.fuentes)}</ul><p>Aquí termina esta versión. El laboratorio sigue abierto.</p><p><button class="gordo">Una bolita más</button></p>`);
    const cv = $('#tuCurva'); J.enLienzo(cv, (c, w, H) => {
      c.fillStyle = '#1b1713'; c.fillRect(0, 0, w, H); const l = p.clics.length || 1, tope = Math.max(20, n / 4); let s = 0;
      c.strokeStyle = '#efe5cf'; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(4, H - 5);
      for (let i = 0; i < l; i++) { const x = 4 + ((i + 1) / l) * (w - 12), a = Math.floor(s / tope); s += p.clics[i] || 0; const y = H - 5 - ((s % tope) / tope) * (H - 12); if (Math.floor(s / tope) !== a) { c.lineTo(x, 6); c.lineTo(x, H - 5); } c.lineTo(x, y); }
      c.stroke();
    });
  };

  // ================= Ajustes y atajos =================
  const ponEstilo = (id) => { aj.estilo = id; guardaAj(); $('#escena').firma = null; };
  $('#estilos').innerHTML = J.estilos.map((e) => `<button data-e="${e.id}">${e.nombre}</button>`).join('');
  const marcaEst = () => $$('#estilos button').forEach((b) => marca(b, b.dataset.e === aj.estilo));
  $$('#estilos button').forEach((b) => (b.onclick = () => { ponEstilo(b.dataset.e); marcaEst(); })); marcaEst();
  for (const [id, x] of [['#oSonido', 'sonido'], ['#oFicha', 'ficha']]) { $(id).checked = aj[x]; $(id).onchange = (e) => { aj[x] = e.target.checked; guardaAj(); }; }
  $('#informe').onclick = async () => {
    const txt = J.informe(p, { vista, velocidad: vel, hoja: document.body.dataset.hoja }), eco = $('#ecoInforme'), x = $('#informeMano'); x.hidden = true;
    try { await navigator.clipboard.writeText(txt); eco.textContent = 'Copiado. Pégalo en el chat y di qué ha pasado.'; } catch { x.hidden = false; x.value = txt; x.focus(); x.select(); eco.textContent = 'El navegador no me deja copiar. Cópialo del cuadro.'; }
  };
  const ponVel = (v) => { vel = v; botones($('#velocidades'), [1, 2, 3, 5].map((n) => [n, `×${n}`, vel === n]), ponVel); marca($('#vel'), vel === 20); };
  $('#vel').onclick = () => ponVel(vel === 20 ? 1 : 20); ponVel(1);
  const limpia = (v) => { avisos = []; sala = 'rata'; dice(''); ponVista(v); J.pintaArbol?.(true); p.guardar(); };
  $$('[data-salta]').forEach((b) => seguro(b, '¿Borrar y saltar?', () => { p.salta(b.dataset.salta); limpia('lab'); }));
  seguro($('#reiniciar'), '¿Borrar todo?', () => { p.nueva(); panel('pCaja'); limpia('caja'); });

  // ================= Bucle =================
  const dibuja = () => {
    const cv = $('#escena'), est = J.estilo();
    if (vista === 'lab') {
      const id = sala === 'rata' ? 'caja' : 'cajaPaloma', v = p.enVenta().find((x) => x.id === id);
      zonas = J.escenaLab(cv, est, [...p.de(sala), ...(sala === 'rata' && p.control ? [p.control] : [])], t, { hueco: v ? `Caja nueva\n${num(v.precio)} $` : null, marca: p.mirando, rotulo: (k) => { if (k.deControl) { const e = p.enControl; return [e ? J.inv(e.id).nombre : 'Libre', true]; } const r = p.runDe(k); return r ? [J.inv(r.id).nombre, !p.falta(r, k)] : p.desc.efecto ? ['Libre', true] : null; } });
      return;
    }
    const v = aj.contorno !== 'nada' && !p.caja.deControl && p.caja.vale, contorno = !!v && (aj.contorno === 'todo' || aj.contorno === v || (aj.contorno === 'patas' && v === 'cara') || (aj.contorno === 'palanca' && v === 'acercarse'));
    J.escenaCaja(cv, est, p.caja, t, { avisos, contorno, zona: !p.caja.deControl, zoom: J.ZOOM[aj.zoom] || 1 }); ponHace();       // el texto cambia a la vez que el dibujo
    J.enLienzo($('#registro'), (c, w, h) => J.registro(c, p.caja, 0, 0, w, h, { ventana: J.rato(p.caja, aj.curva), control: conControl(p.caja), clon: p.caja.clon }));
  };
  let antes = performance.now(), reloj = 0, guarda = 0, proximo = 0;
  const cuadro = (ahora) => {
    requestAnimationFrame(cuadro);
    const dt = Math.min(0.1, (ahora - antes) / 1000); antes = ahora; t += dt;
    for (let r = dt * vel; r > 1e-6; r -= 1 / 60) p.paso(Math.min(r, 1 / 60));      // el laboratorio sigue en otras pestañas del juego
    J.vigila(p);
    p.nuevos.forEach((a, i) => { if (avisos.length < 6) avisos.push({ txt: a.txt, vida: 1, dx: (i % 3) - 1 }); });
    p.nuevos.length = 0; avisos.forEach((a) => (a.vida -= dt * 1.2)); avisos = avisos.filter((a) => a.vida > 0);
    const hoja = document.body.dataset.hoja;
    if (hoja === 'juego') {
      // Si el dispositivo va justo, se dibuja menos veces por segundo en vez de ir a tirones.
      if (ahora >= proximo) { const a = performance.now(); dibuja(); const c = performance.now() - a; proximo = c > 11 ? ahora + Math.min(120, c * 2) : 0; }
    } else J.dibujaPestana?.(hoja, dt, t);
    if ((reloj += dt) > (hoja === 'juego' ? 0.15 : 0.5)) { reloj = 0; pinta(); if (hoja === 'arbol') J.pintaArbol?.(); }
    if ((guarda += dt) > 5) { guarda = 0; p.guardar(); }
  };
  // Al ocultar la página o cerrarla, el laboratorio se para y se guarda. Sigue donde estaba al volver.
  document.addEventListener('visibilitychange', () => { if (document.hidden) p.guardar(); else antes = performance.now(); });
  window.addEventListener('pagehide', () => p.guardar());
  ponVista('caja'); requestAnimationFrame(cuadro);
}
