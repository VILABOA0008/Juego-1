// CÓMIC: tinta gruesa, color saturado y trama de puntos en las sombras.
J.estilos.push({
  id: 'comic', nombre: 'Cómic',
  resumen: 'Contorno de tinta gruesa, colores vivos y trama de puntos en las zonas de sombra.',
  coste: 'Bajo: el contorno y la trama salen solos para cualquier objeto.',
  bueno: 'Mucha personalidad y la rata es la que más destaca. Va bien con humor.',
  malo: 'Con muchas cajas pequeñas la tinta se amontona, y es el más pesado de dibujar.',
  pal: {
    sombraCol: '#30205c', base: '#e2563f', suelo: '#ffe08a', varilla: '#c99a3a', pared: '#8edbd0', panel: '#f4f0e0',
    metal: '#c3cfda', laton: '#ffb52e', rojo: '#ef3f4f', luz: '#fff04a', luzOff: '#8f8a9c', madera: '#d98a4b', agua: '#5cc4ff',
    acolchado: '#7a5cc0', marco: '#ffffff', pellet: '#fff3c4', hueco: '#231a38', rosa: '#ff9fa6', oreja: '#ffb3b5', ojo: '#231a38',
    rata0: '#ffffff', rata1: '#c98f62', rata2: '#8894b8', muro: '#f7c948', muro2: '#f0b429', estante: '#b5533c', texto: '#231a38', tinta: '#231a38',
  },
  puntos(c, k) {
    if (!this.trama) {
      const t = J.lienzo(16, 16), q = t.getContext('2d'); q.fillStyle = 'rgba(48,32,92,.38)';
      for (const [x, y] of [[4, 4], [12, 12]]) { q.beginPath(); q.arc(x, y, 2.9, 0, J.TAU); q.fill(); }
      this.trama = c.createPattern(t, 'repeat');
    }
    this.trama.setTransform(new DOMMatrix().scale(Math.max(0.28, 0.42 * k)));
    return this.trama;
  },
  fondo(c, w, h, donde) {
    c.fillStyle = this.pal.muro; c.fillRect(0, 0, w, h);
    c.fillStyle = this.pal.muro2;
    if (donde === 'lab') c.fillRect(0, h * 0.8, w, h);
    else for (let i = 0; i < 18; i += 2) {
      const a = (i / 18) * J.TAU, b = ((i + 1) / 18) * J.TAU, R = w + h;
      J.poli(c, [[w / 2, h * 0.55], [w / 2 + Math.cos(a) * R, h * 0.55 + Math.sin(a) * R], [w / 2 + Math.cos(b) * R, h * 0.55 + Math.sin(b) * R]]); c.fill();
    }
  },
  linea(g) { const c = g.c; c.strokeStyle = this.pal.tinta; c.lineWidth = J.limita(2.2 * g.k, 0.9, 4); c.lineJoin = c.lineCap = 'round'; },
  sombra(g, p) { g.c.fillStyle = 'rgba(48,32,92,.35)'; J.poli(g.c, p); g.c.fill(); },
  cara(g, p, col, luz) {
    const c = g.c; c.fillStyle = this.pal[col]; J.poli(c, p); c.fill();
    if (luz < 0.9) { c.fillStyle = this.puntos(c, g.k); c.fill(); }
    this.linea(g); c.stroke();
  },
  trazo(g, p, w, col, o) {
    const c = g.c; this.linea(g); J.poli(c, p, o.cerrado);
    if (o.fino) { c.strokeStyle = J.tono(this.pal[col], 0.75, this.pal.sombraCol); c.lineWidth = Math.max(0.7, w); c.stroke(); return; }
    c.lineWidth = w + c.lineWidth * 1.7; c.stroke(); c.strokeStyle = this.pal[col]; c.lineWidth = Math.max(0.8, w); c.stroke();
  },
  bulto(g, b, col, o) {
    const c = g.c;
    if (!o.liso) { c.fillStyle = this.pal.tinta; J.bolas(c, b, J.limita(2 * g.k, 0.9, 4)); c.fill(); }
    c.fillStyle = this.pal[col]; J.bolas(c, b); c.fill();
    if (!o.liso && !o.menudo) { c.fillStyle = this.puntos(c, g.k); c.fill('nonzero'); c.fillStyle = this.pal[col]; J.bolas(c, b, 0, -0.08, -0.22, 0.86); c.fill(); }
  },
  vidrio(g, p) {
    const c = g.c, [a, b, , d] = p, m = (u, v) => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v];
    c.fillStyle = 'rgba(255,255,255,.45)';
    for (const [u, w] of [[0.7, 0.07], [0.81, 0.03]]) { J.poli(c, [m(u, 0.5), m(u + w, 0.5), m(u + w + 0.1, 0.92), m(u + 0.1, 0.92)]); c.fill(); }
  },
  halo(g, x, y, r) {
    const c = g.c; c.fillStyle = 'rgba(255,248,150,.75)'; c.beginPath();
    for (let i = 0; i < 24; i++) { const a = (i / 24) * J.TAU, q = i % 2 ? r * 0.75 : r * 0.45; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.fill();
  },
});
