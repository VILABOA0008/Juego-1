// Utilidades comunes. Todo cuelga del objeto global J para poder abrir
// index.html con doble clic (los módulos ES no funcionan en file://).
const J = { estilos: [] };          // cada archivo de js/estilos/ se añade aquí

J.TAU = Math.PI * 2;
J.mezcla = (a, b, k) => a + (b - a) * k;
J.limita = (v, a, b) => Math.max(a, Math.min(b, v));
J.azar = (s) => () => {             // azar con semilla: misma semilla, mismo resultado
  s = (s + 0x6D2B79F5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
J.lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ---- Color: aclara (k > 1) u oscurece (k < 1) hacia el color de sombra del estilo ----
{
  const memo = new Map();
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  J.tono = (hex, k, sombra = '#1b2238') => {
    if (k === 1) return hex;
    const id = hex + k.toFixed(2) + sombra;
    let v = memo.get(id);
    if (!v) {
      const a = rgb(hex), b = k < 1 ? rgb(sombra) : [255, 255, 255], m = k < 1 ? 1 - k : k - 1;
      v = '#' + a.map((x, i) => Math.round(J.mezcla(x, b[i], Math.min(1, m))).toString(16).padStart(2, '0')).join('');
      memo.set(id, v);
    }
    return v;
  };
}

// ---- Trazados en pantalla (solo construyen el path) ----
J.poli = (c, p, cerrada = true) => {
  c.beginPath();
  for (let i = 0; i < p.length; i++) i ? c.lineTo(p[i][0], p[i][1]) : c.moveTo(p[i][0], p[i][1]);
  if (cerrada) c.closePath();
};
J.bolas = (c, b, mas = 0, dx = 0, dy = 0, k = 1) => {   // unión de círculos en un solo path
  c.beginPath();
  for (const [x, y, r] of b) {
    const q = Math.max(0.1, r * k + mas), X = x + r * dx, Y = y + r * dy;
    c.moveTo(X + q, Y); c.arc(X, Y, q, 0, J.TAU);
  }
};
