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
J.lista = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : l[0] || '');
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
J.tubo = (c, b, mas = 0, dx = 0, dy = 0, k = 1) => {          // como J.bolas, pero uniendo cada círculo con el siguiente
  c.beginPath(); let px = 0, py = 0, pr = 0;
  for (let i = 0; i < b.length; i++) {
    const [x, y, r] = b[i], q = Math.max(0.1, r * k + mas), X = x + r * dx, Y = y + r * dy; c.moveTo(X + q, Y); c.arc(X, Y, q, 0, J.TAU);
    const d = Math.hypot(X - px, Y - py);
    if (i && d > Math.abs(q - pr) + 0.01) {
      const a = Math.atan2(Y - py, X - px), s = Math.acos((pr - q) / d), c1 = Math.cos(a + s), s1 = Math.sin(a + s), c2 = Math.cos(a - s), s2 = Math.sin(a - s);
      c.moveTo(px + pr * c2, py + pr * s2); c.lineTo(X + q * c2, Y + q * s2); c.lineTo(X + q * c1, Y + q * s1); c.lineTo(px + pr * c1, py + pr * s1); c.closePath();
    }
    px = X; py = Y; pr = q;
  }
};
J.trozos = (c, q) => {               // muchos cuadriláteros en un solo path, todos girando en el mismo sentido para que no queden juntas
  c.beginPath();
  for (const p of q) {
    let a = 0; for (let i = 0; i < 4; i++) { const m = p[i], n = p[(i + 1) % 4]; a += m[0] * n[1] - n[0] * m[1]; } if (Math.abs(a) < 0.02) continue;
    for (let i = 0; i < 4; i++) { const m = p[a > 0 ? i : 3 - i]; i ? c.lineTo(m[0], m[1]) : c.moveTo(m[0], m[1]); } c.closePath();
  }
};
J.rayas = (c, l) => { c.beginPath(); for (const [a, b] of l) { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } };
J.bolas = (c, b, mas = 0, dx = 0, dy = 0, k = 1) => {   // unión de círculos en un solo path
  c.beginPath();
  for (const [x, y, r] of b) {
    const q = Math.max(0.1, r * k + mas), X = x + r * dx, Y = y + r * dy;
    c.moveTo(X + q, Y); c.arc(X, Y, q, 0, J.TAU);
  }
};
