// Carga el juego en Node, sin navegador. Con semilla: la misma prueba da siempre el mismo resultado.
const fs = require('fs'), path = require('path'), RAIZ = path.join(__dirname, '..');
const PARTES = ['util', 'camara', 'modelos', 'moldeo', 'simulacion', 'datos/fuentes', 'datos/descubrimientos', 'datos/aparatos', 'partida'];
const lee = (f) => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const azar = (txt) => { let a = 7; for (const c of String(txt)) a = Math.imul(a ^ c.charCodeAt(0), 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
let fuente;
const carga = (semilla = 'x', almacen = {}) => {
  fuente ??= PARTES.map((f) => lee(`js/${f}.js`)).join('\n');
  const M = Object.create(Math); for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k]; M.random = azar(semilla);
  const J = new Function('document', 'localStorage', 'Math', fuente + ';return J')({}, { getItem: (k) => almacen[k] ?? null, setItem: (k, v) => { almacen[k] = v; } }, M);
  J.azar = M.random; return J;
};
const media = (l) => l.reduce((a, b) => a + b, 0) / l.length, mediana = (l) => l.slice().sort((a, b) => a - b)[l.length >> 1];
// Una caja sola, sin investigaciones ni atascos y con bolitas de sobra.
const caja = (J, { aprende = 1, ap = { palanca: 1, comedero: 1, sensor: 1 }, cerca = true, especie = 'rata' } = {}) => {
  const p = new J.Partida(); for (const d of ['moldeamiento', 'efecto', 'registro']) p.desc[d] = true;
  p.marcha = []; p.atascos = 1; p.gastadas = 0; p.gastaBolita = () => { p.gastadas++; return true; }; p.ensenado = { palanca: true, erguir: true, girar: true, patas: true };
  const k = especie === 'rata' ? p.caja : p.nuevaCaja(especie); k.animal = { nombre: 'x', rasgo: 'aplicada', pelo: 0, aprende }; k.ap = { ...ap }; if (cerca) { k.habitos.acercarse = 1; k.grados.palanca = 2; }
  return [p, k];
};
const corre = (k, s, f) => { for (let i = 0; i < s * 60; i++) { k.paso(1 / 60); f?.(); } };
const domina = (k, x) => { if (x === 'palanca') { k.fuerza = 0.8; k.sabe.palanca = true; return; } k.sabe[x] = true; k.grados[x] = 2; k.sub[x] = 1; k.habitos[x] = 0.92; k.fuerza = 0.05; k.recuerda(x); k.fuente = x; };
module.exports = { RAIZ, PARTES, lee, carga, caja, corre, domina, media, mediana };
