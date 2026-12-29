// Interfaz: pestañas, botones y bucle de dibujo.
{
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const num = (n) => Math.floor(n).toLocaleString('es-ES');
  const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* da igual */ } };
  const escribe = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  const estilo = (id) => J.estilos.find((e) => e.id === id) || J.estilos[0];

  const p = (J.partida = new J.Partida()); p.cargar();
  let est = estilo(lee('skinner-estilo', 'plano')), vista = 'iso', vel = 1, zonas = [], avisos = [], ritmo = 0, hoja = 'juego', t = 0;

  // ================= Pestañas =================
  const abre = (id) => {
    if (!$$('.hoja').some((h) => h.id === id)) id = 'juego';
    hoja = id;
    $$('.hoja').forEach((h) => (h.hidden = h.id !== id));
    $$('.pestanas button').forEach((b) => { const si = b.dataset.ir === id; b.setAttribute('aria-selected', si); b.tabIndex = si ? 0 : -1; if (si) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
    window.scrollTo(0, 0);
  };
  $$('.pestanas button').forEach((b, i, todos) => {
    b.onclick = () => { location.hash = b.dataset.ir; };
    b.onkeydown = (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
      const s = todos[(i + d + todos.length) % todos.length]; s.focus(); s.click();
    };
  });
  window.addEventListener('hashchange', () => abre(location.hash.slice(1)));

  // ================= Juego =================
  const ponVista = (v) => { vista = v; $$('#vistas button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.vista === v)); $('#deCaja').hidden = v === 'lab'; $('#paginas').hidden = v === 'lab'; $('#escena').classList.toggle('alta', v === 'lab'); };
  $$('#vistas button').forEach((b) => (b.onclick = () => ponVista(b.dataset.vista)));
  const mira = (i) => { p.mirando = (i + p.cajas.length) % p.cajas.length; avisos = []; $('#eco').textContent = ''; pinta(); };
  $('#antes').onclick = () => mira(p.mirando - 1);
  $('#despues').onclick = () => mira(p.mirando + 1);

  const bolita = () => { $('#eco').textContent = p.darBolita(); pinta(); };
  $('#bolita').onclick = bolita;
  $('#prensar').onclick = () => { p.prensar(); pinta(); };
  $('#arreglar').onclick = () => { p.desatascar(); pinta(); };
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || hoja !== 'juego' || vista === 'lab' || e.target.closest('button, input, textarea, summary, select')) return;
    e.preventDefault(); if (!e.repeat) bolita();
  });
  // Tras un clic de ratón se suelta el foco: si no, el espacio repetiría ese botón en vez de dar la bolita.
  $('#juego').addEventListener('click', (e) => { if (e.detail > 0) e.target.closest('button')?.blur(); });
  const enZona = (e) => { const r = $('#escena').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return zonas.find((z) => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h); };
  $('#escena').onclick = (e) => {
    if (vista !== 'lab') return;
    const z = enZona(e); if (!z) return;
    if (z.hueco) { p.comprar('caja'); pinta(); } else { mira(z.i); ponVista('iso'); }
  };
  $('#escena').onpointermove = (e) => { $('#escena').style.cursor = vista === 'lab' && enZona(e) ? 'pointer' : 'default'; };

  $('#vel').onclick = (e) => { vel = vel === 1 ? 5 : vel === 5 ? 20 : 1; e.target.textContent = `Velocidad ×${vel}`; };
  $('#todo').onclick = () => { if (confirm('Se perderá la partida actual. ¿Ver el laboratorio completo?')) { p.todo(); mira(0); ponVista('lab'); p.guardar(); } };
  $('#reiniciar').onclick = () => { if (confirm('¿Borrar la partida y empezar de cero?')) { p.nueva(); mira(0); ponVista('iso'); p.guardar(); } };

  // Las listas solo se reconstruyen si cambia su contenido; si no, se actualizan en sitio.
  const lista = (el, items, crea, cambia) => {
    const firma = items.map((i) => i.id).join();
    if (el.dataset.firma !== firma) {
      el.dataset.firma = firma; el.replaceChildren(...items.map((it) => { const b = document.createElement('button'); b.innerHTML = '<b></b><em></em><span></span>'; b.onclick = () => { crea(it); pinta(); }; return b; }));
    }
    items.forEach((it, i) => { const b = el.children[i], [tit, pre, txt, ok] = cambia(it); escribe(b.children[0], tit); escribe(b.children[1], pre); escribe(b.children[2], txt); b.disabled = !ok; });
  };
  const pinta = () => {
    const k = p.cajas[p.mirando];
    escribe($('#rDatos'), num(p.datos)); escribe($('#rDinero'), num(p.dinero)); escribe($('#rBolitas'), num(p.bolitas));
    escribe($('#rRitmo'), `${ritmo.toLocaleString('es-ES', { maximumFractionDigits: 1 })} por segundo`);
    escribe($('#rPrensa'), p.ap.prensa ? `+${(p.ap.prensa * 0.4).toLocaleString('es-ES', { maximumFractionDigits: 1 })} por segundo` : 'a mano');
    $('#cBolitas').classList.toggle('poco', p.bolitas < 8);
    const o = p.objetivo(); escribe($('#objetivo'), o.txt);
    $('#avance').hidden = o.b === undefined; if (o.b) { $('#avance').max = o.b; $('#avance').value = o.a; }

    escribe($('#cual'), `${k.nombre} (${p.mirando + 1} de ${p.cajas.length})`);
    $('#antes').disabled = $('#despues').disabled = p.cajas.length < 2;
    $('#arreglar').hidden = !k.atasco;

    lista($('#publicar'), [...p.pendientes(), { id: '_informe' }], (d) => (d.id === '_informe' ? p.publicarInforme() : p.publicar(d.id)), (d) => {
      if (d.id === '_informe') { const i = p.informe(); return ['Informe rutinario', `+${num(i.dinero)} $`, `Cuesta ${num(i.datos)} datos. Se puede repetir.`, p.datos >= i.datos]; }
      const [a, b] = d.juego.meta(p);
      return [d.nombre, `+${d.juego.premio} $`, a < b ? `${d.juego.pista} (${num(Math.min(a, b))} de ${b})` : `Cuesta ${d.juego.datos} datos.`, p.lista(d)];
    });
    const venta = p.enVenta();
    lista($('#tienda'), venta, (a) => p.comprar(a.id), (a) => {
      const n = p.ap[a.id] || 0;
      return [a.nombre + (a.juego.max > 1 && n ? ` (tienes ${n})` : ''), `${num(p.precio(a))} $`, a.juego.efecto, p.dinero >= p.precio(a)];
    });
    if (!venta.length) $('#tienda').textContent = 'Nada nuevo por ahora. Publica para que aparezcan más.', delete $('#tienda').dataset.firma;

    const d = $('#diario'), f = p.diario.join('|');
    if (d.dataset.firma !== f) { d.dataset.firma = f; d.replaceChildren(...p.diario.map((x) => Object.assign(document.createElement('li'), { textContent: x }))); }

    // Programas descubiertos para la caja que miras.
    const ids = Object.keys(J.PROGRAMAS).filter((id) => p.desc[J.PROGRAMAS[id].desc]), z = $('#programas');
    z.hidden = ids.length < 2 || !p.ap.comedero;
    const firma = ids.join() + !!p.ap.luz;
    if (z.dataset.firma !== firma) {
      z.dataset.firma = firma; z.innerHTML = ids.map((id) => `<button data-p="${id}">${J.PROGRAMAS[id].nombre}</button>`).join('') + (p.ap.luz ? '<label><input type="checkbox" id="luzModo"> Solo con luz</label>' : '') + '<p class="pie"></p>';
      z.querySelectorAll('button').forEach((b) => (b.onclick = () => { p.cajas[p.mirando].ponPrograma(b.dataset.p); pinta(); }));
      if (p.ap.luz) $('#luzModo').onchange = (e) => { p.cajas[p.mirando].luzModo = e.target.checked; pinta(); };
    }
    z.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.p === k.programa));
    if (p.ap.luz) $('#luzModo').checked = k.luzModo;
    escribe(z.querySelector('.pie'), J.PROGRAMAS[k.programa].largo + (k.luzModo ? `, y solo con la luz encendida. Discrimina al ${Math.round(k.discr * 100)} %.` : '.'));
  };

  const dibujaJuego = () => {
    const cv = $('#escena');
    if (vista === 'lab') {
      const c = J.APARATOS.find((a) => a.id === 'caja'), hueco = p.enVenta().includes(c) ? `+ Caja nueva, ${num(p.precio(c))} $` : null;
      zonas = J.escenaLab(cv, est, p.cajas, p.ap, t, { hueco, marca: p.mirando });
      return;
    }
    J.escenaCaja(cv, est, p.cajas[p.mirando], p.ap, t, vista === 'ambas' ? [J.VISTAS.iso, J.VISTAS.cenital] : [J.VISTAS[vista]], avisos);
    const r = $('#registro');
    J.enLienzo(r, J.estilos[0], 40, (c, w, h) => { J.registro(c, p.cajas[p.mirando], 0, 0, w, h); });
  };

  // ================= Investigaciones =================
  const pintaFichas = (f) => {
    $('#fichas').innerHTML = J.ETAPAS.map((e) => {
      const l = J.INVESTIGACIONES.filter((i) => i.etapa === e.id && (f === 'todo' || (f === 'si') === !!i.juego));
      return l.length ? `<section class="etapa"><h3>${e.nombre}</h3><p>${e.texto}</p>${l.map((i) => `<article class="ficha"><div class="ano">${i.ano}</div><div>
        <h4>${i.nombre}</h4><p class="quien">${i.quien}. ${i.animal}.</p><p>${i.hallazgo}</p><p class="idea"><b>${i.juego ? 'Cómo se juega.' : 'Idea.'}</b> ${i.idea}</p>
        <div class="sellos">${i.juego ? '<span class="sello si">En el juego</span>' : ''}<span class="sello ${i.fiable}">${J.FIABLE[i.fiable]}</span></div></div></article>`).join('')}</section>` : '';
    }).join('');
  };
  $$('#filtros button').forEach((b) => (b.onclick = () => { $$('#filtros button').forEach((x) => x.setAttribute('aria-pressed', x === b)); pintaFichas(b.dataset.f); }));
  pintaFichas('todo');

  // ================= Aparatos =================
  $('#listaAparatos').innerHTML = [['Ya en el juego', (a) => a.juego], ['Ideas para más adelante', (a) => !a.juego]].map(([n, fn]) =>
    `<section class="etapa"><h3>${n}</h3>${J.APARATOS.filter(fn).map((a) => `<article class="ficha"><div class="ano">${a.epoca}</div><div><h4>${a.nombre}</h4><p>${a.real}</p><p class="idea"><b>${a.juego ? 'Efecto.' : 'Idea.'}</b> ${a.juego ? a.juego.efecto : a.idea}</p></div></article>`).join('')}</section>`).join('');

  // Caja de muestra con todo puesto: no gasta ni guarda nada.
  const TODO = { palanca: 1, comedero: 1, luz: 1, altavoz: 1, pulsador: 1, rueda: 1, bebedero: 1 };
  const falso = { ap: TODO, gastaBolita: () => true, respuesta() {}, corre() {} };
  const demo = [0, 1, 2, 3].map((i) => { const k = new J.CajaSkinner(i, 0.5); k.ponPrograma(['IV', 'RV', 'RFC', 'IF'][i]); k.luzModo = i === 0; return k; });

  const lamina = () => {
    const cv = $('#lamina'), w = cv.clientWidth, h = cv.clientHeight, chico = w < 620;
    J.enLienzo(cv, est, h / 6, (c, W, H, q) => {
      est.fondo(c, W, H, 'caja');
      const m = (chico ? 0.04 : 0.17) * W, g = new J.Camara(c, est, J.VISTAS.iso).encuadra(J.volumen(TODO), m, H * 0.07, W - 2 * m, H * 0.86);
      J.dibujaCaja(g, demo[0], TODO, t);
      if (chico) return null;
      const ps = [['Comedero', [-0.75, 1.95, 4.1], 0], ['Altavoz', [0.12, 1.95, 2.5], 0], ['Luz', [0.2, 3.05, 2.45], 0], ['Palanca', [0.6, 3.1, 1], 0],
        ['Bebedero', [2.55, 0.3, 2.3], 1], ['Rueda', [5.3, 1.1, 2.3], 1], ['Pulsador', [0.15, 0.9, 0.9], 1], ['Suelo de varillas', [5.4, 3.2, 0], 1]].map(([n, v, l]) => [n, g.P(...v).map((x) => x * q), l]);
      return (d) => {
        d.font = `600 ${J.limita(w * 0.018, 13, 17)}px ${J.LETRA}`; d.fillStyle = d.strokeStyle = est.pal.texto; d.lineWidth = 1.4; d.textBaseline = 'middle';
        for (const l of [0, 1]) ps.filter((x) => x[2] === l).sort((a, b) => a[1][1] - b[1][1]).forEach(([n, [x, y]], i) => {
          const X = l ? w * 0.83 : w * 0.17, Y = h * (0.2 + i * 0.2);
          d.textAlign = l ? 'left' : 'right'; d.fillText(n, X + (l ? 8 : -8), Y);
          d.beginPath(); d.moveTo(X, Y); d.lineTo(x, y); d.stroke(); d.beginPath(); d.arc(x, y, 3, 0, J.TAU); d.fill();
        });
      };
    });
  };

  // ================= Estilos =================
  let libre = est; const giro = $('#giro'), alto = $('#alto');
  const ajusta = () => { $('#oGiro').textContent = giro.value + '°'; $('#oAlto').textContent = alto.value + '°'; $$('#fijas button').forEach((b) => { const v = J.VISTAS[b.dataset.v]; b.setAttribute('aria-pressed', v.giro === +giro.value && v.alto === +alto.value); }); };
  giro.oninput = alto.oninput = ajusta;
  $$('#fijas button').forEach((b) => (b.onclick = () => { const v = J.VISTAS[b.dataset.v]; giro.value = v.giro; alto.value = v.alto; ajusta(); }));
  ajusta();
  $('#chips').innerHTML = J.estilos.map((e) => `<button data-e="${e.id}">${e.nombre}</button>`).join('');
  const eligeLibre = (e) => { libre = e; $$('#chips button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.e === e.id)); };
  $$('#chips button').forEach((b) => (b.onclick = () => eligeLibre(estilo(b.dataset.e)))); eligeLibre(est);

  $('#muestras').innerHTML = J.estilos.map((e, i) => `<article class="muestra" data-e="${e.id}"><header><div><h3>${i + 1}. ${e.nombre}</h3><p>${e.resumen}</p></div><button data-usar="${e.id}"></button></header>
    <div class="tres"><canvas data-m="lab" role="img" aria-label="${e.nombre}, laboratorio de perfil"></canvas><canvas data-m="iso" role="img" aria-label="${e.nombre}, isométrica"></canvas><canvas data-m="cenital" role="img" aria-label="${e.nombre}, cenital"></canvas></div>
    <dl><div><dt>Lo que cuesta</dt><dd>${e.coste}</dd></div><div><dt>A favor</dt><dd>${e.bueno}</dd></div><div><dt>En contra</dt><dd>${e.malo}</dd></div></dl></article>`).join('');
  const usa = (e) => { est = e; pon('skinner-estilo', e.id); $$('[data-usar]').forEach((b) => { const si = b.dataset.usar === e.id; b.textContent = si ? 'En uso en el juego' : 'Usar en el juego'; b.setAttribute('aria-pressed', si); }); };
  $$('[data-usar]').forEach((b) => (b.onclick = () => { usa(estilo(b.dataset.usar)); eligeLibre(est); })); usa(est);
  const visibles = new Set(), ojo = new IntersectionObserver((l) => l.forEach((x) => (x.isIntersecting ? visibles.add(x.target) : visibles.delete(x.target))));
  $$('.muestra').forEach((m) => ojo.observe(m));
  const dibujaEstilos = () => {
    J.escenaCaja($('#libre'), libre, demo[0], TODO, t, [{ giro: +giro.value, alto: +alto.value }]);
    for (const m of visibles) for (const cv of m.querySelectorAll('canvas')) {
      const e = estilo(m.dataset.e);
      if (cv.dataset.m === 'lab') J.escenaLab(cv, e, demo, TODO, t, { rotulos: false });
      else J.escenaCaja(cv, e, demo[0], TODO, t, [J.VISTAS[cv.dataset.m]]);
    }
  };

  // ================= Rumbo y dudas =================
  $('#textosRumbo').innerHTML = J.RUMBO.map((b) => `<section class="bloque"><h3>${b.t}</h3>${b.h}</section>`).join('');
  const resp = lee('skinner-dudas', {});
  $('#listaDudas').innerHTML = J.DUDAS.map((d, i) => `<fieldset class="duda" data-d="${d.id}"><legend>${i + 1}. ${d.p}</legend><p>${d.por}</p>
    ${d.ops.map(([n, x], j) => `<label class="opcion"><input type="radio" name="d-${d.id}" value="${j}"><div><b>${n}</b>${j === d.rec ? '<small>Lo que yo haría</small>' : ''}<span>${x}</span></div></label>`).join('')}
    <textarea rows="1" placeholder="Notas" aria-label="Notas sobre: ${d.p}"></textarea></fieldset>`).join('');
  const cuenta = () => { const n = J.DUDAS.filter((d) => resp[d.id]?.op !== undefined).length; $('#cuentaDudas').textContent = `${n}/${J.DUDAS.length}`; };
  $$('.duda').forEach((f) => {
    const r = (resp[f.dataset.d] ||= {}), n = f.querySelector('textarea');
    if (r.op !== undefined && f.querySelector(`[value="${r.op}"]`)) f.querySelector(`[value="${r.op}"]`).checked = true;
    n.value = r.nota || '';
    f.onchange = f.oninput = () => { const s = f.querySelector('input:checked'); if (s) r.op = +s.value; r.nota = n.value; pon('skinner-dudas', resp); cuenta(); };
  });
  cuenta();
  $('#copiar').onclick = async () => {
    const txt = J.DUDAS.map((d, i) => { const r = resp[d.id]; return `${i + 1}. ${d.p}\n   ${r.op === undefined ? '(sin contestar)' : d.ops[r.op][0]}${r.nota ? `\n   Nota: ${r.nota}` : ''}`; }).join('\n');
    try { await navigator.clipboard.writeText(txt); $('#ecoCopia').textContent = 'Copiado. Pégalo en el chat.'; } catch { prompt('Copia el texto:', txt); }
  };

  // ================= Bucle =================
  let antes = performance.now(), reloj = 0, guarda = 0, suma = 0, base = p.ganados, ultimo = 0, proximo = 0;
  const cuadro = (ahora) => {
    requestAnimationFrame(cuadro);
    const dt = Math.min(0.1, (ahora - antes) / 1000); antes = ahora; t += dt;
    for (let r = dt * vel; r > 1e-6; r -= 1 / 60) p.paso(Math.min(r, 1 / 60));   // el laboratorio sigue en otras pestañas
    for (const n of p.nuevos) if (avisos.length < 6) avisos.push({ txt: '+' + n.toLocaleString('es-ES', { maximumFractionDigits: 1 }), vida: 1, dx: ((p.stats.respuestas % 3) - 1) });
    p.nuevos = []; avisos.forEach((a) => (a.vida -= dt * 1.3)); avisos = avisos.filter((a) => a.vida > 0);
    suma += dt; if (suma > 3) { ritmo = Math.max(0, p.ganados - base) / suma; base = p.ganados; suma = 0; }
    if (hoja === 'juego') {
      // Si un estilo pesa mucho (cómic o cuaderno con 24 cajas), se dibuja menos veces por segundo.
      if (ahora >= proximo) { const a = performance.now(); dibujaJuego(); const coste = performance.now() - a; proximo = coste > 12 ? ahora + Math.min(160, coste * 2.5) : 0; }
      if ((reloj += dt) > 0.2) { reloj = 0; pinta(); } }
    else if (hoja === 'estilos' || hoja === 'aparatos') {
      demo.forEach((k) => k.paso(dt, falso));
      if (ahora - ultimo > 32) { ultimo = ahora; hoja === 'estilos' ? dibujaEstilos() : lamina(); }
    }
    if ((guarda += dt) > 5) { guarda = 0; p.guardar(); }
  };
  window.addEventListener('pagehide', () => p.guardar());
  ponVista('iso'); pinta(); abre(location.hash.slice(1) || 'juego'); requestAnimationFrame(cuadro);
}
