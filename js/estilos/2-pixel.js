// PÍXEL: se dibuja en un lienzo pequeño, a mano y sin suavizado, y se amplía.
{
  const R = Math.round;
  const filas = (c, p) => {                         // relleno de polígono por filas
    let a = 1e9, b = -1e9;
    for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    for (let y = R(a); y < Math.max(R(b), R(a) + 1); y++) {
      const m = Math.min(b, Math.max(a, y + 0.5)); let x0 = 1e9, x1 = -1e9;
      for (let i = 0; i < p.length; i++) {
        const q = p[i], s = p[(i + 1) % p.length];
        if ((q[1] <= m && s[1] >= m) || (s[1] <= m && q[1] >= m)) {
          const x = q[1] === s[1] ? q[0] : q[0] + ((m - q[1]) / (s[1] - q[1])) * (s[0] - q[0]);
          x0 = Math.min(x0, x, q[1] === s[1] ? s[0] : x); x1 = Math.max(x1, x, q[1] === s[1] ? s[0] : x);
        }
      }
      if (x1 >= x0) c.fillRect(R(x0), y, Math.max(1, R(x1) - R(x0)), 1);
    }
  };
  const bola = (c, x, y, r) => {
    if (r < 0.9) { c.fillRect(R(x - 0.5), R(y - 0.5), 1, 1); return; }
    for (let j = Math.ceil(-r); j <= r; j++) { const w = Math.sqrt(r * r - j * j); c.fillRect(R(x - w), R(y + j), Math.max(1, R(2 * w)), 1); }
  };
  J.estilos.push({
    id: 'pixel', nombre: 'Píxel', pixel: true,
    resumen: 'Pocos píxeles, contorno oscuro y colores contados. Aire de juego de gestión clásico.',
    coste: 'Bajo con este sistema (el píxel sale solo del modelo 3D). Alto si luego quieres sprites dibujados a mano.',
    bueno: 'Encaja con el público de los incrementales y perdona mucho.',
    malo: 'La rata pierde gestos en las vistas con muchas cajas.',
    pal: {
      sombraCol: '#1a1c3a', base: '#38507a', suelo: '#c9b07a', varilla: '#8f7a55', pared: '#8fb0a6', panel: '#7587a0',
      metal: '#aab7c4', laton: '#f0b541', rojo: '#d9483b', luz: '#fff089', luzOff: '#5b5563', madera: '#a5623a', agua: '#69c3e8',
      acolchado: '#463f5c', marco: '#dfe9ee', pellet: '#ffe9b0', hueco: '#241d33', rosa: '#f29b94', oreja: '#f2a8a0', ojo: '#241d33',
      rata0: '#f5efe2', rata1: '#b07f58', rata2: '#7b7f9c', muro: '#4c6a78', muro2: '#3b5264', estante: '#7a4a34', texto: '#f5efe2', tinta: '#241d33',
    },
    fondo(c, w, h, donde) {
      c.fillStyle = this.pal.muro; c.fillRect(0, 0, w, h); c.fillStyle = this.pal.muro2;
      const y0 = donde === 'lab' ? R(h * 0.8) : R(h * 0.55);
      c.fillRect(0, y0, w, h);
      for (let x = 0; x < w; x += 2) c.fillRect(x, y0 - 2, 1, 1), c.fillRect(x + 1, y0 - 1, 1, 1);
      c.fillStyle = J.tono(this.pal.muro, 0.9, this.pal.sombraCol);
      for (let y = 6; y < y0 - 4; y += 8) for (let x = (y / 8) & 1 ? 4 : 0; x < w; x += 12) c.fillRect(x, y, 1, 1);
    },
    sombra(g, p) { g.c.fillStyle = J.tono(this.pal.muro2, 0.7, this.pal.sombraCol); filas(g.c, p); },
    cara(g, p, col, luz) { g.c.fillStyle = J.tono(this.pal[col], luz > 0.9 ? 1 : luz > 0.75 ? 0.82 : 0.62, this.pal.sombraCol); filas(g.c, p); },
    trazo(g, p, w, col, o) {
      const c = g.c, n = Math.max(1, R(w)); c.fillStyle = this.pal[col];
      const q = o.cerrado ? [...p, p[0]] : p;
      for (let i = 0; i < q.length - 1; i++) {
        const [a, b] = [q[i], q[i + 1]], d = Math.max(1, Math.ceil(Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]))));
        for (let k = 0; k <= d; k++) c.fillRect(R(J.mezcla(a[0], b[0], k / d) - n / 2), R(J.mezcla(a[1], b[1], k / d) - n / 2), n, n);
      }
    },
    bulto(g, b, col, o) {
      const c = g.c;
      if (!o.liso && !(o.menudo && g.S < 14)) { c.fillStyle = this.pal.tinta; for (const [x, y, r] of b) bola(c, x, y, r + 1); }
      c.fillStyle = o.liso ? this.pal[col] : J.tono(this.pal[col], 0.8, this.pal.sombraCol); for (const [x, y, r] of b) bola(c, x, y, r);
      if (!o.liso) { c.fillStyle = this.pal[col]; for (const [x, y, r] of b) bola(c, x - r * 0.12, y - r * 0.28, r * 0.78); }
    },
    vidrio(g, p) {
      g.c.fillStyle = 'rgba(255,255,255,.3)';
      const [a, b, , d] = p, m = (u, v) => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v];
      for (const u of [0.72, 0.78]) for (let v = 0.62; v < 0.92; v += 0.5 / g.S) { const q = m(u + (v - 0.6) * 0.3, v); g.c.fillRect(R(q[0]), R(q[1]), 1, 1); }
    },
    halo(g, x, y, r) { g.c.fillStyle = 'rgba(255,240,137,.2)'; bola(g.c, x, y, r * 0.75); bola(g.c, x, y, r * 0.45); },
  });
}
