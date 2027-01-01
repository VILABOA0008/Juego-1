// Mide cómo aprende, cómo olvida, cuánto hace cada cosa y si la partida se puede terminar, y dice qué ha cambiado.
//   node pruebas/medir.js                 compara con la última vez que se guardó
//   node pruebas/medir.js olvida solo     solo esas pruebas (por el principio del nombre)
//   node pruebas/medir.js --guardar       guarda lo medido y rehace js/datos/medido.js, que es lo que se ve en Datos
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), fs = require('fs'), path = require('path'), os = require('os');
const B = require('./base.js'), { carga, caja, corre, domina, media, mediana } = B;
const RATAS = { rapido: 1.15, bien: 0.9, despacio: 0.6 }, MEDIDAS = path.join(__dirname, 'medidas.json');

const PRUEBAS = {};
// A mano, desde cero y con reacción de persona.
for (const [r, ap] of Object.entries(RATAS)) for (const x of ['cerca', 'palanca', 'erguir', 'girar']) PRUEBAS[`aprende.${x}.${r}`] = (J) => {
  const S = [], N = []; for (let q = 0; q < 40; q++) {
    const [p, k] = caja(J, { aprende: ap, ap: { palanca: 1 }, cerca: x !== 'cerca' }); if (x === 'cerca') p.desc = {}; delete p.gastaBolita;
    let s = 0, mano = 0, n = 0, da = 0, vis = false; const listo = () => (x === 'cerca' ? k.sabe.acercarse : k.sabe[x]);
    while (!listo() && s < 1500) {
      p.bolitas = 50; k.paso(1 / 60); s += 1 / 60; const h = k.hizo;
      const v = !k.come && (x === 'cerca' ? k.radio && k.lejos() < k.radio : x === 'palanca' ? k.t - k.tocada < 0.3 : h && h.x === x && k.t - h.t < 0.1 && h.g >= k.grado(x));
      if (v && !vis && !da && s > mano) da = s + 0.35 + J.azar() * 0.5; vis = v; if (da && s >= da) { da = 0; p.darBolita(); n++; mano = s + 1; }
    } S.push(s); N.push(n);
  } return { segundos: mediana(S), bolitas: mediana(N) };
};
// Con el sensor, sin tocar nada.
for (const [r, ap] of Object.entries(RATAS)) for (const x of ['palanca', 'erguir', 'girar', 'patas']) PRUEBAS[`sensor.${x}.${r}`] = (J) => {
  const S = [], N = []; for (let q = 0; q < 40; q++) { const [p, k] = caja(J, { aprende: ap, cerca: false }); k.ponPrograma('RFC'); if (x !== 'palanca') k.ponFuente(x); let t = 0; while (!k.sabe[x] && t < 1800) { corre(k, 1); t++; } S.push(t); N.push(p.gastadas); }
  return { segundos: mediana(S), bolitas: mediana(N) };
};
// Deja de caer comida.
const minutos = (J, k, x, M) => { const l = []; for (let m = 0; m < M; m++) { const a = k.t; corre(k, 60); l.push(k.hechas.filter((h) => h[1] === x && h[0] > a).length); } return l; };
const junta = (R) => { const A = R[0].map((_, i) => media(R.map((r) => r[i]))); return { antes: A[0], min1: A[1], min2: A[2], min3: A[3], min5: A[5], min10: A[10] }; };
for (const [nom, x, prog, n, min] of [['palanca', 'palanca', 'RFC', 0, 8], ['palanca1de5', 'palanca', 'RF', 5, 15], ['girar', 'girar', 'RFC', 0, 8], ['erguir', 'erguir', 'RFC', 0, 8]]) PRUEBAS['olvida.' + nom] = (J) => {
  const R = [], I = []; for (let q = 0; q < 30; q++) {
    const [, k] = caja(J); domina(k, x); k.ponPrograma(prog); if (n) { k.ns[prog] = 2; corre(k, 240); k.ponN(n); } corre(k, min * 60);
    const a = k.hechas.filter((h) => h[1] === x && k.t - h[0] < 60).length; k.ponPrograma('EXT'); const t0 = k.t; corre(k, 20); I.push(k.hechas.filter((h) => h[1] === x && h[0] > t0).length * 3);
    corre(k, 40); R.push([a, k.hechas.filter((h) => h[1] === x && h[0] > t0).length, ...minutos(J, k, x, 9)]);
  } return { ...junta(R), primeros20s: media(I) };
};
PRUEBAS['olvida.girar5bolitas'] = (J) => {
  const R = []; for (let q = 0; q < 30; q++) {
    const [p, k] = caja(J, { ap: {}, cerca: false }); delete p.gastaBolita; let n = 0, mano = 0;
    for (let i = 0; i < 72000 && n < 5; i++) { k.paso(1 / 60); const h = k.hizo; if (h && h.x === 'girar' && k.t - h.t < 0.1 && h.g >= k.grado('girar') && !k.come && k.t > mano) { p.bolitas = 9; p.darBolita(); n++; mano = k.t + 1; } }
    R.push([0, ...minutos(J, k, 'girar', 10)]);
  } const r = junta(R); delete r.antes; return r;
};
// Respuestas por minuto con cada programa.
for (const [pr, n] of [['RFC', 0], ['IF', 20], ['IV', 20], ['RF', 5], ['RF', 20], ['RV', 10], ['DRL', 10]]) PRUEBAS[`programa.${pr}${n || ''}`] = (J) => ({ porMinuto: media([...Array(12)].map(() => {
  const [, k] = caja(J); domina(k, 'palanca'); if (pr === 'RFC') k.ponPrograma(pr); else { k.ponPrograma('RF'); for (const v of [2, 5, 10, 20]) if (v <= (pr === 'RF' ? n : 5)) { k.ponN(v); corre(k, 240); } k.ponPrograma(pr); k.ponN(n); }
  corre(k, 300); const a = k.total; corre(k, 300); return (k.total - a) / 5;
})) });
// Lo que hace por su cuenta, y si el texto parpadea.
for (const [nom, pone] of [['sola', (k) => { k.ap = {}; k.programa = 'EXT'; }], ['palanca', (k) => { domina(k, 'palanca'); k.ponPrograma('RFC'); }], ['girando', (k) => { k.ap = {}; k.programa = 'EXT'; domina(k, 'girar'); k.enBalde = () => {}; }]]) PRUEBAS['ritmo.' + nom] = (J) => {
  const T = [], C = {}; for (let q = 0; q < 8; q++) { const [, k] = caja(J, { cerca: nom === 'palanca' }); pone(k); corre(k, 60); let e = null, te = null, a = null; corre(k, 600, () => { if (k.rotulo !== e) { if (te !== null) T.push(k.t - te); if (e !== null) te = k.t; e = k.rotulo; } if (k.accion !== a) { a = k.accion; if (a) C[a.tipo] = (C[a.tipo] || 0) + 1; } }); }
  const cada = (x) => (C[x] ? 4800 / C[x] : 0), r = { textosPorMinuto: T.length / 80, textosDeMenosDeMedioSegundo: T.filter((x) => x < 0.5).length }; if (nom === 'sola') Object.assign(r, { levantarseCada: cada('erguir'), girarCada: cada('girar'), lavarseCada: cada('asear') }); return r;
};
// Una rata nueva con el comedero puesto, que ya la ha apretado una vez por casualidad: ¿se le puede enseñar aún a acercarse?
// Mide el tiempo que pasa junto a la palanca y las veces que la aprieta por minuto: sola, enseñada a mano y tras diez minutos sin comida.
PRUEBAS['cadena.nueva'] = (J) => {
  const R = { junto0: [], aprieta0: [], bolitas: [], segundos: [], junto1: [], aprieta1: [], ganas1: [], junto2: [], ganas2: [], juntoSinEnsenar: [] };
  const mira = (k, s) => { let d = 0, n = 0; const a = k.total; corre(k, s, () => { n++; if (k.lejos() < 1.3) d++; }); return [100 * d / n, (k.total - a) / s * 60]; };
  for (let q = 0; q < 24; q++) {
    { const [, k] = caja(J, { ap: { palanca: 1 }, cerca: false }); k.programa = 'EXT'; R.juntoSinEnsenar.push(mira(k, 180)[0]); }
    const [p, k] = caja(J, { ap: { palanca: 1, comedero: 1 }, cerca: false }); k.ponPrograma('RFC'); while (!k.total) corre(k, 1);
    let [a, b] = mira(k, 60); R.junto0.push(a); R.aprieta0.push(b); const g = p.gastaBolita; delete p.gastaBolita; let mano = 0, n = 0; const t0 = k.t;
    while (!k.sabe.acercarse && k.t - t0 < 600) { p.bolitas = 50; k.paso(1 / 60); if (!k.come && k.lejos() < k.radio && k.t > mano) { mano = k.t + 1.5; p.darBolita(); n++; } } R.bolitas.push(n); R.segundos.push(k.t - t0);
    p.gastaBolita = g; [a, b] = mira(k, 60); R.junto1.push(a); R.aprieta1.push(b); R.ganas1.push(k.habitos.acercarse * 100);
    k.ponPrograma('EXT'); corre(k, 600); [a] = mira(k, 60); R.junto2.push(a); R.ganas2.push(k.habitos.acercarse * 100);
  } return Object.fromEntries(Object.entries(R).map(([k, l]) => [k, media(l)]));
};
// Una sola barra con fases. Al quitar la comida: segundos hasta que pasa de «apretar» a «acercarse», hasta que hay que volver a enseñarlo,
// bolitas a mano para recuperar acercarse, y veces que la barra cambia de fase (si son muchas, baila).
PRUEBAS['cadena.fases'] = (J) => {
  const R = { aAcercarse: [], aEnsenar: [], bolitasVuelta: [], cambios: [], alReves: [] };
  for (let q = 0; q < 30; q++) {
    const [p, k] = caja(J, { ap: { palanca: 1, comedero: 1 } }); domina(k, 'palanca'); k.ponPrograma('RFC'); corre(k, 300); k.ponPrograma('EXT');
    const t0 = k.t; let a = 0, b = 0, c = 0, f = k.fase, mal = 0; corre(k, 1200, () => { if (k.fase !== f) { f = k.fase; if (!b) c++; } if (!a && k.fase < 2) a = k.t - t0; if (!b && k.habitos.acercarse < 0.5) { b = k.t - t0; if (!a) mal = 1; } });
    R.aAcercarse.push(a || 1200); R.aEnsenar.push(b || 1200); R.cambios.push(c); R.alReves.push(mal);
    delete p.gastaBolita; let n = 0, mano = 0; const t1 = k.t; while (k.fase < 2 && k.t - t1 < 900) { p.bolitas = 50; k.paso(1 / 60); if (!k.come && k.radio && k.lejos() < k.radio && k.t > mano) { mano = k.t + 1.5; p.darBolita(); n++; } } R.bolitasVuelta.push(n);
  } return Object.fromEntries(Object.entries(R).map(([k, l]) => [k, media(l)]));
};
// El comedero premia que se acerque, y no la palanca: tiene que ir mucho y apretar poco.
PRUEBAS['cadena.premiaAcercarse'] = (J) => {
  const V = [], A = [], F = []; for (let q = 0; q < 20; q++) { const [, k] = caja(J); domina(k, 'palanca'); k.ponFuente('acercarse'); k.ponPrograma('RFC'); corre(k, 600); const a = k.total, r = k.lab.gastadas; corre(k, 180); V.push((k.lab.gastadas - r) / 3); A.push((k.total - a) / 3); F.push(k.habitos.acercarse * 100); }
  return { bolitasPorMin: media(V), aprietaPorMin: media(A), ganas: media(F) };
};
for (const n of [1, 2, 3]) PRUEBAS['partida.' + n] = (J) => require('./jugador.js')(J);

if (!isMainThread) parentPort.on('message', (id) => { try { parentPort.postMessage([id, PRUEBAS[id](carga(id))]); } catch (e) { parentPort.postMessage([id, null, e.stack]); } });
else {
  const args = process.argv.slice(2), guarda = args.includes('--guardar'), pide = args.filter((a) => a[0] !== '-'), t0 = Date.now();
  // Primero lo más largo, para aprovechar todos los núcleos.
  const cola = Object.keys(PRUEBAS).filter((id) => !pide.length || pide.some((a) => id.startsWith(a))).sort((a, b) => b.startsWith('partida') - a.startsWith('partida')), total = cola.length, res = {}; let mal = 0;
  const fin = () => {
    const ant = fs.existsSync(MEDIDAS) ? JSON.parse(fs.readFileSync(MEDIDAS)) : {}, plano = {};
    for (const id of Object.keys(PRUEBAS)) if (res[id]) for (const [k, v] of Object.entries(res[id])) if (typeof v === 'number') plano[`${id}.${k}`] = Math.round(v * 10) / 10;
    for (const id in res) if (id.startsWith('partida')) { const r = res[id]; if (r.parado) mal++; console.log(`${id}: ${r.publicadas}/33 en ${r.minutos.toFixed(0)} min${r.parado ? '  PARADO ' + r.parado : ''}`); }
    for (const k in plano) if (k.endsWith('MedioSegundo') && plano[k] > 0) { mal++; console.log('PARPADEA', k, plano[k]); }
    let c = 0; for (const k in plano) { const a = ant[k], b = plano[k]; if (a === undefined) { if (pide.length) console.log(`  ${k}: ${b}`); } else if (Math.abs(a - b) > Math.max(1, Math.abs(a) * 0.12)) { c++; console.log(`  ${k}: ${a} → ${b}`); } }
    console.log(`${total} pruebas en ${((Date.now() - t0) / 1000).toFixed(0)} s. ${c ? c + ' cifras han cambiado más de un 12 %.' : 'Nada ha cambiado de verdad.'}`);
    if (guarda && !mal) { const M = { ...ant, ...plano }; fs.writeFileSync(MEDIDAS, JSON.stringify(M, null, 1) + '\n'); tablas(M); console.log('Guardado, y js/datos/medido.js rehecho. Las cifras sueltas de Rumbo se repasan a mano en textos.js.'); }
    process.exit(mal ? 1 : 0);
  };
  let quedan = total; if (!total) { console.log('No hay ninguna prueba con ese nombre. Hay:', [...new Set(Object.keys(PRUEBAS).map((x) => x.split('.')[0]))].join(', ')); process.exit(1); }
  for (let i = 0; i < Math.min(total, Math.max(2, os.cpus().length - 1)); i++) {
    const w = new Worker(__filename), sigue = () => { const id = cola.shift(); if (id) w.postMessage(id); else w.terminate(); };
    w.on('message', ([id, r, e]) => { if (e) { mal++; console.log('FALLA', id, e); } else res[id] = r; if (--quedan) sigue(); else fin(); }); sigue();
  }
}

function tablas(M) {
  const n = (k) => Math.round(M[k]), R = Object.keys(RATAS), fila = (txt, id) => [txt, ...R.map((r, i) => `${n(`${id}.${r}.segundos`)} s, ${n(`${id}.${r}.bolitas`)}${i ? '' : ' bolitas'}`)];
  const seco = (txt, id) => [txt, ...['antes', 'min1', 'min2', 'min3', 'min5', 'min10'].map((m) => (M[`olvida.${id}.${m}`] === undefined ? '-' : n(`olvida.${id}.${m}`)))];
  const T = {
    mAprende: { cab: ['Con una rata que aprende', 'rápido', 'bien', 'despacio'], filas: [fila('Acercarse a la palanca', 'aprende.cerca'), fila('Apretarla', 'aprende.palanca'), fila('Estirarse hasta arriba', 'aprende.erguir'), fila('Dar la vuelta entera', 'aprende.girar'), fila('La palanca, solo con el sensor', 'sensor.palanca'), fila('La vuelta entera, solo con el sensor', 'sensor.girar')] },
    mOlvida: { cab: ['Minuto sin comida', 'antes', '1', '2', '3', '5', '10'], filas: [seco('Palanca, si cobraba siempre', 'palanca'), seco('Palanca, si cobraba 1 de 5', 'palanca1de5'), seco('Dar vueltas', 'girar'), seco('Levantarse', 'erguir'), seco('Dar vueltas, tras solo 5 bolitas', 'girar5bolitas')] },
  };
  fs.writeFileSync(path.join(B.RAIZ, 'js/datos/medido.js'), `// Lo que sale en Datos y no se puede calcular en el momento. Lo escribe «node pruebas/medir.js --guardar»: no tocar a mano.\nJ.MEDIDO = ${JSON.stringify(T, null, 1)};\n`);
}
