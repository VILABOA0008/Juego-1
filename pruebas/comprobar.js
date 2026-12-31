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
for (const f of fs.readdirSync(path.join(__dirname, 'partidas'))) { const A = JSON.parse(fs.readFileSync(path.join(__dirname, 'partidas', f))), n = JSON.parse(A[CLAVE]).cajas.length; vuelta(f, A, (p) => { ok(p.cargar(), `${f}: no se puede cargar`); ok(p.cajas.length === n, `${f}: pierde cajas`); }); }
{ const A = {}, J = carga('sensores', A), p = new J.Partida(); p.salta('mesa'); p.guardar(); const g = JSON.parse(A[CLAVE]); g.cajas[0].ap = { palanca: 1, comedero: 1, sensorAlto: 1, sensorGiro: 1 }; A[CLAVE] = JSON.stringify(g); const q = new J.Partida(); q.cargar(); ok(q.cajas[0].ap.sensor && !q.cajas[0].ap.sensorAlto && q.dinero === g.dinero + 35, 'Los dos sensores antiguos no se cambian bien por uno'); }
console.log(mal ? `${mal} cosas mal.` : `Todo bien: ${js.length} archivos, versión ${V[0]}, fuentes y partidas guardadas.`); process.exitCode = mal ? 1 : 0;
