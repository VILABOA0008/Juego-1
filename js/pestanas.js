// El resto de pestañas: investigaciones, aparatos, rumbo y dudas.
{
  const { $, $$ } = J, hojas = () => $$('.hoja');

  // ================= Navegación =================
  const abre = (id) => {
    if (!hojas().some((h) => h.id === id)) id = 'juego';
    document.body.dataset.hoja = id; hojas().forEach((h) => (h.hidden = h.id !== id));
    $$('.pestanas button').forEach((b) => { const si = b.dataset.ir === id; b.setAttribute('aria-selected', si); b.tabIndex = si ? 0 : -1; if (si) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
    window.scrollTo(0, 0); if (id === 'arbol') J.centraArbol(); else J.pinta?.();
  };
  $$('.pestanas button').forEach((b, i, todos) => {
    b.onclick = () => { location.hash = b.dataset.ir; };
    b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const s = todos[(i + d + todos.length) % todos.length]; s.focus(); s.click(); };
  });
  window.addEventListener('hashchange', () => abre(location.hash.slice(1)));

  // ================= Investigaciones =================
  const pintaFichas = (f) => {
    $('#fichas').innerHTML = J.ETAPAS.map((e) => {
      const l = J.INVESTIGACIONES.filter((i) => i.etapa === e.id && (f === 'todo' || (f === 'si') === !!i.juego));
      return l.length ? `<section class="etapa"><h3>${e.nombre}</h3><p>${e.texto}</p>${l.map((i) => `<article class="ficha"><div class="ano">${i.ano}</div><div>
        <h4>${i.nombre}</h4><p class="quien">${i.quien}. ${i.animal}.</p><p>${i.hallazgo}</p><p class="idea"><b>${i.juego ? 'En el juego.' : 'Idea.'}</b> ${i.idea}${i.juego?.abre ? ` <b>Desbloquea:</b> ${i.juego.abre}` : ''}</p>
        <ul class="fuentes">${J.enlaces(i.fuentes)}</ul><div class="sellos">${i.juego ? '<span class="sello si">En el juego</span>' : ''}<span class="sello ${i.fiable}">${J.FIABLE[i.fiable]}</span></div></div></article>`).join('')}</section>` : '';
    }).join('');
  };
  $$('#filtros button').forEach((b) => (b.onclick = () => { $$('#filtros button').forEach((x) => x.setAttribute('aria-pressed', x === b)); pintaFichas(b.dataset.f); }));
  pintaFichas('todo');

  // ================= Aparatos =================
  const grupos = [['De cada caja', (a) => (a.juego || a.fijo) && a.para === 'caja'], ['Para todo el laboratorio', (a) => a.juego && a.para === 'lab'], ['Ideas para más adelante', (a) => !a.juego && !a.fijo]];
  $('#listaAparatos').innerHTML = grupos.map(([n, fn]) => `<section class="etapa"><h3>${n}</h3>${J.APARATOS.filter(fn).map((a) => `<article class="ficha"><div class="ano">${a.epoca}</div><div><h4>${a.nombre}</h4><p>${a.real}</p>
    <p class="idea"><b>${a.juego || a.fijo ? 'En el juego.' : 'Idea.'}</b> ${a.juego ? a.juego.efecto : a.fijo || a.idea}${a.solo ? ` Solo para ${a.solo}s.` : ''}</p>
    ${a.fuentes ? `<ul class="fuentes">${J.enlaces(a.fuentes)}</ul>` : `<p class="pie">${a.sinFuente}</p>`}</div></article>`).join('')}</section>`).join('');

  // Caja de muestra con todo puesto: no gasta ni guarda nada.
  const nada = () => {}, falso = { ap: {}, gastaBolita: () => true, respuesta: nada, corre: nada, traga: nada, canica: nada, avisa: nada, sensor: nada, aprendido: nada };
  const demo = new J.Caja(falso, 0, 'rata', { nombre: 'Muestra', rasgo: 'curiosa', pelo: 1, aprende: 1 });
  Object.assign(demo.ap, { comedero: 1, luz: 1, altavoz: 1, rueda: 1, bebedero: 1, canica: 1, golpeador: 1, sensor: 1 }); demo.grados.palanca = 2; demo.sabe.canica = true; demo.habitos.canica = 0.3; demo.ponPrograma('IV'); demo.fuerza = 0.8; demo.luzModo = true;
  // [nombre, punto en la caja, lado del rótulo]
  const PIEZAS = [['Comedero', [-0.75, 1.95, 4.1], 0], ['Altavoz', [0.12, 1.95, 2.5], 0], ['Luz de señal', [0.2, 3.05, 2.45], 0], ['Palanca', [0.75, 2.95, 1.3], 0], ['Golpeador', [0.2, 3.1, 0.4], 0],
    ['Sensor', [3.45, 0.82, 3.1], 1], ['Bebedero', [2.55, 0.3, 2.3], 1], ['Rueda', [5.3, 1.1, 2.3], 1], ['Cuerda y canica', [5.35, 2.6, 1.6], 1], ['Tubo', [4.15, 3.72, 0.7], 1]];
  $('#leyenda').innerHTML = PIEZAS.map(([n]) => `<li>${n}</li>`).join('');
  const lamina = (t) => {
    const chico = $('#lamina').clientWidth < 700;                   // en pantallas estrechas, números y leyenda debajo
    $('#leyenda').hidden = !chico;
    J.escenaCaja($('#lamina'), J.estilo(), demo, t, { zona: false, encima: (c, g, w, h) => {
      c.fillStyle = c.strokeStyle = J.estilo().pal.texto; c.lineWidth = 1.4; c.textBaseline = 'middle';
      if (chico) { PIEZAS.forEach(([, v], i) => { const [x, y] = g.P(...v); c.fillStyle = '#22483d'; c.beginPath(); c.arc(x, y, 10, 0, J.TAU); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `700 12px ${J.LETRA}`; c.fillText(i + 1, x, y + 0.5); }); c.textBaseline = 'alphabetic'; return; }
      c.font = `600 15px ${J.LETRA}`;
      for (const l of [0, 1]) PIEZAS.filter((x) => x[2] === l).map(([n, v]) => [n, g.P(...v)]).sort((a, b) => a[1][1] - b[1][1]).forEach(([n, [x, y]], i) => {
        const X = l ? w * 0.84 : w * 0.15, Y = h * (0.17 + i * 0.17);
        c.textAlign = l ? 'left' : 'right'; c.fillText(n, X + (l ? 8 : -8), Y);
        c.beginPath(); c.moveTo(X, Y); c.lineTo(x, y); c.stroke(); c.beginPath(); c.arc(x, y, 3, 0, J.TAU); c.fill();
      });
      c.textBaseline = 'alphabetic';
    } });
  };
  let ultimo = 0;
  J.dibujaPestana = (hoja, dt, t) => { if (hoja !== 'aparatos') return; demo.paso(dt); if (t - ultimo > 0.05 && $('#lamina').getBoundingClientRect().bottom > 0) { ultimo = t; lamina(t); } };

  // ================= Rumbo y dudas =================
  $('#textosRumbo').innerHTML = J.RUMBO.map((b) => `<section class="bloque"><h3>${b.t}</h3>${b.h}</section>`).join('');
  $('#decidido').innerHTML = J.DECIDIDO.map(([p, r, como]) => `<article class="ficha"><div class="ano">${r}</div><div><h4>${p}</h4><p>${como}</p></div></article>`).join('');
  const resp = J.lee('skinner-dudas-3', {});
  $('#listaDudas').innerHTML = J.DUDAS.map((d, i) => `<fieldset class="duda" data-d="${d.id}"><legend>${i + 1}. ${d.p}</legend><p>${d.por}</p>
    ${d.ops.map(([n, x], j) => `<label class="opcion"><input type="radio" name="d-${d.id}" value="${j}"><div><b>${n}</b>${j === d.rec ? '<small>Lo que yo haría</small>' : ''}<span>${x}</span></div></label>`).join('')}
    <textarea rows="1" placeholder="Notas" aria-label="Notas sobre: ${d.p}"></textarea></fieldset>`).join('');
  const cuenta = () => { $('#cuentaDudas').textContent = `${J.DUDAS.filter((d) => resp[d.id]?.op !== undefined).length}/${J.DUDAS.length}`; };
  $$('.duda').forEach((f) => {
    const r = (resp[f.dataset.d] ||= {}), n = f.querySelector('textarea');
    if (r.op !== undefined && f.querySelector(`[value="${r.op}"]`)) f.querySelector(`[value="${r.op}"]`).checked = true;
    n.value = r.nota || '';
    f.onchange = f.oninput = () => { const s = f.querySelector('input:checked'); if (s) r.op = +s.value; r.nota = n.value; J.pon('skinner-dudas-3', resp); cuenta(); };
  });
  cuenta();
  $('#copiar').onclick = async () => {
    const txt = J.DUDAS.map((d, i) => { const r = resp[d.id]; return `${i + 1}. ${d.p}\n   ${r.op === undefined ? '(sin contestar)' : d.ops[r.op][0]}${r.nota ? `\n   Nota: ${r.nota}` : ''}`; }).join('\n');
    try { await navigator.clipboard.writeText(txt); $('#ecoCopia').textContent = 'Copiado. Pégalo en el chat.'; } catch { const x = $('#aMano'); x.hidden = false; x.value = txt; x.focus(); x.select(); $('#ecoCopia').textContent = 'El navegador no me deja copiar. Cópialo del cuadro.'; }
  };

  abre(location.hash.slice(1) || 'juego');
}
