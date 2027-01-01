// Repaso rápido, en un par de segundos: que nada esté roto antes de medir o publicar.
const fs = require('fs'), path = require('path'), vm = require('vm'), { RAIZ, lee, carga } = require('./base.js');
let mal = 0; const ok = (si, txt) => { if (!si) { mal++; console.log('MAL  ' + txt); } };
const lista = (d) => fs.readdirSync(path.join(RAIZ, d), { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? lista(`${d}/${f.name}`) : f.name.endsWith('.js') ? [`${d}/${f.name}`] : []));
const html = lee('index.html'), js = lista('js');
for (const f of js) { try { new vm.Script(lee(f), { filename: f }); } catch (e) { ok(false, `${f}: ${e.message}`); } ok(html.includes(`src="${f}?v=`), `${f} no está en index.html`); }
const V = [...new Set([...html.matchAll(/\?v=(\d+)/g)].map((m) => m[1]))]; ok(V.length === 1, `Versiones mezcladas en index.html: ${V}`);
const todo = html + js.map(lee).join('\n'); for (const id of new Set([...js.map(lee).join('\n').matchAll(/\$\('#([\w-]+)/g)].map((m) => m[1]))) ok(new RegExp(`id=["'\`\\\\]*${id}\\b`).test(todo) || todo.includes(`id = '${id}'`), `El código busca #${id} y no existe`);
// Fuentes
const J = carga('comprobar'); for (const d of [...J.INVESTIGACIONES, ...J.APARATOS]) { ok(d.fuentes?.length || d.sinFuente, `${d.id} no tiene fuente`); for (const f of d.fuentes || []) ok(J.FUENTES[f], `${d.id} cita ${f}, que no está en fuentes.js`); }
for (const m of lee('js/datos/textos.js').matchAll(/FUENTES\.(\w+)\.url|\bf\('(\w+)'/g)) ok(J.FUENTES[m[1] || m[2]], `textos.js cita ${m[1] || m[2]}, que no está en fuentes.js`);
// Partidas: guardar y volver a cargar deja todo igual, también las de versiones antiguas.
const CLAVE = new J.Partida().clave, juega = (p, s = 60) => { for (let i = 0; i < s * 60; i++) p.paso(1 / 60); };
const vuelta = (nom, A, abre) => {
  try {
    const J = carga(nom, A); let p = new J.Partida(); abre(p); juega(p); p.guardar(); const a = A[CLAVE], q = new J.Partida(); ok(q.cargar(), `${nom}: no carga lo que acaba de guardar`); q.guardar();
    const sin = (k, v) => (k === 'fin' || k === 'vuelve' ? undefined : v), x = JSON.parse(a, sin), y = JSON.parse(A[CLAVE], sin);      // esos dos son relojes, que se recolocan al cargar
     for (const k in x) ok(JSON.stringify(x[k]) === JSON.stringify(y[k]), `${nom}: cambia «${k}» al guardar y cargar`); juega(q);
  } catch (e) { ok(false, `${nom}: ${e.stack}`); }
};
for (const f of ['mesa', 'bateria', 'palomar', 'final']) vuelta(f, {}, (p) => p.salta(f));
for (const f of fs.readdirSync(path.join(__dirname, 'partidas'))) { const A = JSON.parse(fs.readFileSync(path.join(__dirname, 'partidas', f))), n = JSON.parse(A[CLAVE]).cajas.length; vuelta(f, A, (p) => { ok(p.cargar(), `${f}: no se puede cargar`); ok(p.trabajan.length >= n - 1 && p.cajas.length >= n, `${f}: pierde cajas`); ok(p.control, `${f}: una partida avanzada se queda sin caja de control`); }); }
{ const A = {}, J = carga('sensores', A), p = new J.Partida(); p.salta('mesa'); p.guardar(); const g = JSON.parse(A[CLAVE]); g.cajas[0].ap = { palanca: 1, comedero: 1, sensorAlto: 1, sensorGiro: 1 }; A[CLAVE] = JSON.stringify(g); const q = new J.Partida(); q.cargar(); ok(q.cajas[0].ap.sensor && !q.cajas[0].ap.sensorAlto && q.dinero === g.dinero + 35, 'Los dos sensores antiguos no se cambian bien por uno'); }
// Investigaciones: empiezan en cero, piden lo que la rata tiene que saber, y quitar una rata cambia el ritmo pero no lo reunido.
{ const J = carga('datos'), p = new J.Partida(); p.salta('bateria'); p.marcha = []; const r = p.empieza('discriminacion') || p.empieza('castigo') || p.empieza('bateria') || p.empieza(p.libres()[0].id), a = p.avance(r).total; ok(a < 0.02, `${r.id} empieza con la barra al ${Math.round(a * 100)} %`);
  r.id = 'control'; r.cajas = [0, 1]; for (const k of p.cajas) { k.ponFuente('palanca'); k.ponPrograma('RFC'); k.fuerza = 0.9; } juega(p, 100); const t = r.t, v = p.velocidad(r); ok(t > 50, 'No llegan datos'); ok(p.avance(r).total < t / 600 + 0.01, 'La barra va por delante de los datos');
  p.suelta(p.cajas[1]); ok(r.t === t && p.velocidad(r) < v && p.velocidad(r) > 0, 'Al quitar una rata cambia lo reunido, o no baja el ritmo');
  const e = { id: 'extincion', cajas: [3], control: null, t: 0, m: {}, alta: {} }, k = p.cajas[3]; p.marcha = [e]; k.acoge(k.animal); k.ponPrograma('EXT'); k.fuerza = 0.5; juega(p, 2); ok(!p.velocidad(e) && /llenar la barra/.test(p.falta(e, k)), 'La extinción deja entrar a una rata con la barra a medias');
  p.entrena(k); k.ap.sensor = 1; juega(p, 900); ok(p.requisito(e, k).ok, 'Con el sensor no llega sola al requisito'); k.ponPrograma('EXT'); juega(p, 5); ok(p.velocidad(e) > 0, 'Cumple y aun así no cuenta'); }
// La caja de control: obligatoria para empezar lo que va después de la palanca, no cuenta como una más y nunca come.
{ const J = carga('control'), p = new J.Partida(); Object.assign(p.desc, { moldeamiento: true, efecto: true }); p.marcha = []; p.caja.ap.palanca = 1; p.dinero = 14; ok(!p.empieza('otras') && !p.comprar('cajaControl'), 'Se empieza sin caja de control'); p.dinero = 15;
  ok(p.comprar('cajaControl') && p.control && p.dinero === 0 && p.de('rata').length === 1 && !p.comprar('cajaControl'), 'La caja de control no se compra bien'); ok(p.empieza('otras'), 'Con control no se puede empezar'); const k = p.control; p.asigna(p.marcha[0], k); ok(!p.runDe(k), 'La de control se cuela en una investigación');
  p.mira(k.i); const b = p.bolitas; p.darBolita(); ok(p.bolitas === b && !p.ofreceCambio() && !p.compraPara(k, 'luz'), 'A la de control se le puede dar comida o cambiarla'); juega(p, 1800); ok(k.total >= 3 && k.total < 60 && k.fuerza < 0.1, `La de control aprieta ${k.total} veces en media hora`); }
// Sin dinero y sin nada que moldear, siempre queda cambiar de rata gratis. Con dinero, o con barras por llenar, no se ofrece con una sola.
{ const J = carga('pobre'), p = new J.Partida(), k = p.caja; p.desc.moldeamiento = true; ok(!p.ofreceCambio(), 'Ofrece cambiar la primera rata antes de tiempo'); k.yaVa(); for (const x of ['erguir', 'girar', 'patas']) k.sabe[x] = true;
  ok(p.ofreceCambio() && p.darDeBaja() && p.dinero === 0 && !p.ofreceCambio(), 'Sin dinero no se puede seguir'); p.dinero = 20; ok(p.precioBaja === 15, 'Con dinero, cambiar debería costar'); }
// Copias de la partida: se guardan, se recuperan, y una rota no se lleva por delante la actual.
{ const A = {}, J = carga('copias', A), p = new J.Partida(); ok(!p.copia(1) && !p.recupera(1), 'Una copia vacía no debería cargarse'); p.salta('bateria'); ok(p.copiaEn(1), 'No guarda la copia'); const n = p.cajas.length, d = p.dinero; p.nueva(); p.dinero = 7; ok(p.copiaEn(2) && p.recupera(1) && p.cajas.length === n && p.dinero === d, 'La copia no vuelve igual'); juega(p, 5); ok(p.recupera(2) && p.cajas.length === 1 && p.dinero === 7, 'La segunda copia no vuelve igual');
  const g = JSON.parse(A['skinner-hueco-1']); g.partida.cajas = 5; A['skinner-hueco-3'] = JSON.stringify(g); ok(!p.recupera(3) && p.dinero === 7 && p.cajas.length === 1, 'Una copia rota se lleva la partida actual'); }
console.log(mal ? `${mal} cosas mal.` : `Todo bien: ${js.length} archivos, versión ${V[0]}, fuentes y partidas guardadas.`); process.exitCode = mal ? 1 : 0;
