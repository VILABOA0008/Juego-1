// JUGUETE: volumen suave con degradados, como una maqueta de plástico.
J.estilos.push({
  id: 'juguete', nombre: 'Maqueta de juguete',
  resumen: 'Volúmenes suaves, brillos y sombra difusa. Parece un juego en 3D sin serlo.',
  coste: 'Medio: el sombreado es automático, pero pide cuidar más las formas.',
  bueno: 'El más apetecible para mejorar cosas y ver la caja crecer.',
  malo: 'Muchos degradados por fotograma y, si un modelo es tosco, se nota.',
  pal: {
    sombraCol: '#3a2a55', base: '#5d8fd6', suelo: '#f2dcb4', varilla: '#c9ad80', pared: '#d7e6f5', panel: '#b7c6de',
    metal: '#a9b6c9', laton: '#f5b851', rojo: '#ee5d57', luz: '#ffe27a', luzOff: '#a09aa8', madera: '#d29a68', agua: '#86d0f2',
    acolchado: '#8b7cc4', marco: '#ffffff', pellet: '#ffeec2', hueco: '#463a5e', rosa: '#f7aaa6', oreja: '#f9bab4', ojo: '#33264a',
    rata0: '#fffaf3', rata1: '#c39a7c', rata2: '#8f98b3', muro: '#c9c3e6', muro2: '#a79fd0', estante: '#c48a5e', texto: '#33264a',
  },
  fondo(c, w, h, donde) {
    const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#dcd8f2'); q.addColorStop(1, '#a9a1d3');
    c.fillStyle = q; c.fillRect(0, 0, w, h);
    if (donde === 'lab') { c.fillStyle = 'rgba(90,75,150,.22)'; c.fillRect(0, h * 0.8, w, h); }
  },
  sombra(g, p) {
    const c = g.c; J.poli(c, p); c.lineJoin = 'round';
    for (const w of [18, 11, 5]) { c.strokeStyle = 'rgba(58,42,85,.07)'; c.lineWidth = w * g.k; c.stroke(); }
    c.fillStyle = 'rgba(58,42,85,.25)'; c.fill();
  },
  cara(g, p, col, luz) {
    const c = g.c; let a = 1e9, b = -1e9; for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    const s = this.pal.sombraCol, q = c.createLinearGradient(0, a, 0, b + 0.01);
    q.addColorStop(0, J.tono(this.pal[col], luz * 1.08, s)); q.addColorStop(1, J.tono(this.pal[col], luz * 0.88, s));
    J.poli(c, p); c.fillStyle = q; c.fill();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = Math.max(0.5, 1.1 * g.k); c.lineJoin = 'round'; c.stroke();
  },
  trazo(g, p, w, col, o) {
    const c = g.c, s = this.pal.sombraCol; c.lineCap = c.lineJoin = 'round'; J.poli(c, p, o.cerrado);
    c.strokeStyle = J.tono(this.pal[col], 0.78, s); c.lineWidth = Math.max(0.7, w); c.stroke();
    if (o.fino || w < 2) return;
    c.save(); c.translate(-w * 0.1, -w * 0.16); c.strokeStyle = this.pal[col]; c.lineWidth = w * 0.62; c.stroke();
    c.translate(-w * 0.06, -w * 0.1); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = w * 0.2; c.stroke(); c.restore();
  },
  bulto(g, b, col, o) {
    const c = g.c, s = this.pal.sombraCol;
    if (o.liso) { c.fillStyle = this.pal[col]; J.bolas(c, b); c.fill(); return; }
    for (let i = 0; i < 6; i++) { c.fillStyle = J.tono(this.pal[col], 0.7 + i * 0.066, s); J.bolas(c, b, 0, -0.035 * i, -0.07 * i, 1 - i * 0.115); c.fill(); }
  },
  vidrio(g, p) {
    const c = g.c, q = c.createLinearGradient(p[3][0], p[3][1], p[1][0], p[1][1]);
    q.addColorStop(0, 'rgba(255,255,255,.3)'); q.addColorStop(0.45, 'rgba(255,255,255,.05)'); q.addColorStop(0.5, 'rgba(255,255,255,.2)'); q.addColorStop(0.62, 'rgba(255,255,255,.04)');
    c.fillStyle = q; J.poli(c, p); c.fill();
  },
  halo(g, x, y, r) {
    const q = g.c.createRadialGradient(x, y, 0, x, y, r * 1.3); q.addColorStop(0, 'rgba(255,236,150,.85)'); q.addColorStop(0.4, 'rgba(255,226,120,.35)'); q.addColorStop(1, 'rgba(255,226,120,0)');
    g.c.fillStyle = q; g.c.beginPath(); g.c.arc(x, y, r * 1.3, 0, J.TAU); g.c.fill();
  },
});
