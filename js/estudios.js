// Pestaña Estudios: repasar uno a uno los que hay y los que podrían entrar, y decidir si se quedan.
{
  const { $, $$ } = J, CLAVE = 'skinner-estudios-1', dicho = J.lee(CLAVE, {});
  // Ya repasados: se quedan en el juego y dejan de salir aquí. Al recibir más decisiones, se añaden.
  const REPASADOS = ['moldeamiento', 'efecto', 'registro', 'otras', 'sensores', 'aseo', 'extincion', 'intervalo', 'click'];
  const enJuego = J.INVESTIGACIONES.filter((d) => d.juego).sort((a, b) => a.juego.pos[0] - b.juego.pos[0] || a.juego.pos[1] - b.juego.pos[1]);
  const GRUPOS = [
    ['En el juego ahora', `En el orden del árbol, de izquierda a derecha. Faltan los ${REPASADOS.length} que ya has repasado, que se quedan.`, enJuego],
    ['Ideas apuntadas', 'Están en Fichas, pero todavía no se juegan.', J.INVESTIGACIONES.filter((d) => !d.juego)],
    ['Posibles', 'Nuevos, no están en ningún otro sitio. De estos he leído el resumen, no el artículo entero.', J.POSIBLES],
  ].map(([n, x, l]) => [n, x, l.filter((d) => !REPASADOS.includes(d.id))]);
  const todos = GRUPOS.flatMap((g) => g[2]), de = (id) => dicho[id] || {}, nota = (id) => (de(id).nota || '').trim(), cuantos = (v) => todos.filter((d) => de(d.id).v === v).length;
  const detras = (d) => enJuego.filter((x) => x.juego.req.includes(d.id)).map((x) => `«${x.nombre}»`).join(', ');

  $('#listaEstudios').innerHTML = GRUPOS.map(([n, x, l]) => `<section class="etapa"><h3>${n} <small>${l.length}</small></h3><p>${x}</p>${l.map((d) => `<article class="estudio" data-id="${d.id}"><div>
    <div class="titInv" data-fondo="${d.id}"><p class="ano">${d.ano}</p><h4>${d.nombre}</h4><p class="quien">${d.quien}. ${d.animal}.</p></div>
    <p>${d.hallazgo}</p><p class="idea"><b>${d.juego ? 'En el juego.' : 'Cómo sería.'}</b> ${d.idea}</p>
    ${d.juego ? `<p class="idea"><b>Qué se hace.</b> ${d.juego.pista}</p>` : ''}${d.juego?.abre ? `<p class="idea"><b>Desbloquea.</b> ${d.juego.abre}</p>` : ''}
    ${d.juego && detras(d) ? `<p class="pie">Si se va, hay que recolocar lo que va detrás: ${detras(d)}.</p>` : ''}
    <ul class="fuentes">${J.enlaces(d.fuentes)}</ul><span class="sello ${d.fiable}">${J.FIABLE[d.fiable]}</span></div>
    <div class="veredicto" role="group" aria-label="${d.nombre}"><button data-v="si">Se queda</button><button data-v="no">Descartar</button><textarea rows="2" placeholder="Notas" aria-label="Notas sobre: ${d.nombre}"></textarea></div></article>`).join('')}</section>`).join('');

  const FILTROS = [['todo', 'Todos', () => todos.length], ['falta', 'Sin decidir', () => cuantos(undefined)], ['si', 'Se quedan', () => cuantos('si')], ['no', 'Descartados', () => cuantos('no')]];
  const cuenta = () => { FILTROS.forEach(([f, n, c]) => { $(`#filtrosEstudios [data-f="${f}"]`).textContent = `${n} ${c()}`; }); };
  const pon = (a) => { const v = de(a.dataset.id).v; a.dataset.v = v || ''; a.querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v)); };
  // El filtro se aplica al pulsarlo: lo que decides no desaparece mientras lo miras.
  const filtra = (f) => {
    $$('#filtrosEstudios button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === f));
    $$('.estudio').forEach((a) => { const v = de(a.dataset.id).v; a.hidden = f !== 'todo' && (f === 'falta' ? !!v : v !== f); });
    $$('#listaEstudios .etapa').forEach((s) => { s.hidden = !s.querySelector('.estudio:not([hidden])'); }); $('#nadaEstudios').hidden = !!$('.estudio:not([hidden])');
  };
  $('#filtrosEstudios').innerHTML = FILTROS.map(([f]) => `<button data-f="${f}"></button>`).join(''); $$('#filtrosEstudios button').forEach((b) => (b.onclick = () => filtra(b.dataset.f)));
  $$('.estudio').forEach((a) => {
    const id = a.dataset.id, t = a.querySelector('textarea'), guarda = (x) => { dicho[id] = { ...de(id), ...x }; J.pon(CLAVE, dicho); $('#ecoEstudios').textContent = ''; };
    t.value = de(id).nota || ''; t.oninput = () => guarda({ nota: t.value }); pon(a);
    a.querySelectorAll('button[data-v]').forEach((b) => (b.onclick = () => { guarda({ v: de(id).v === b.dataset.v ? undefined : b.dataset.v }); pon(a); cuenta(); }));       // otra vez en el mismo, lo quita
  });
  cuenta(); filtra('todo');

  // Solo lo decidido o lo que lleve nota.
  J.textoEstudios = () => [['Se quedan', 'si'], ['Descartados', 'no'], ['Sin decidir, con nota', undefined]].map(([n, v]) => {
    const l = todos.filter((d) => de(d.id).v === v && (v || nota(d.id))); return l.length ? `${n}:\n${l.map((d) => `- ${d.nombre}${nota(d.id) ? `\n  Nota: ${nota(d.id)}` : ''}`).join('\n')}` : '';
  }).filter(Boolean).join('\n\n');
  $('#copiarEstudios').onclick = () => J.copia(J.textoEstudios(), $('#ecoEstudios'), $('#aManoEstudios'));
  J.abreEstudios = () => J.fondos($('#listaEstudios'));       // los dibujos, solo al entrar
}
