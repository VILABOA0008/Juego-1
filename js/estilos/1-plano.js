// PLANO: colores lisos con tres tonos por objeto. Es el pincel más corto y el
// que usa el borrador del juego por defecto.
J.estilos.push({
  id: 'plano', nombre: 'Plano',
  resumen: 'Formas lisas, tres tonos y ningún contorno. Limpio y muy legible en pequeño.',
  coste: 'Muy bajo: cada objeto nuevo son 2 o 3 cajas y ya está.',
  bueno: 'Se entiende bien con 24 cajas en pantalla. Escala a cualquier tamaño.',
  malo: 'Es el más genérico: necesita una buena paleta para no parecer una infografía.',
  pal: {
    sombraCol: '#27405a', base: '#3f6f66', suelo: '#d9cfae', varilla: '#a99f82', pared: '#cfe0d6', panel: '#9db5b0',
    metal: '#7f939b', laton: '#d9a441', rojo: '#cf4f3a', luz: '#ffd45c', luzOff: '#6d6a58', madera: '#b07b4a', agua: '#7fc0dc',
    acolchado: '#5b6a73', marco: '#f4f8f2', pellet: '#f7e7bd', hueco: '#33434a', rosa: '#eba59d', oreja: '#f0b7ae', ojo: '#2a1f2b',
    rata0: '#fbf8f1', rata1: '#a58d7c', rata2: '#6d7480', muro: '#b9cdc4', muro2: '#94b0a5', estante: '#8a6242', texto: '#1d332d',
  },
  fondo(c, w, h, donde) {
    c.fillStyle = this.pal.muro; c.fillRect(0, 0, w, h);
    c.fillStyle = this.pal.muro2;
    if (donde === 'lab') c.fillRect(0, h * 0.8, w, h);
    else { c.beginPath(); c.ellipse(w / 2, h * 0.62, w * 0.44, h * 0.4, 0, 0, J.TAU); c.fill(); }
  },
  sombra(g, p) { g.c.fillStyle = 'rgba(30,55,60,.22)'; J.poli(g.c, p); g.c.fill(); },
  cara(g, p, col, luz) { g.c.fillStyle = J.tono(this.pal[col], luz, this.pal.sombraCol); J.poli(g.c, p); g.c.fill(); },
  trazo(g, p, w, col, o) {
    const c = g.c; c.strokeStyle = this.pal[col]; c.lineWidth = Math.max(0.6, w); c.lineCap = c.lineJoin = 'round';
    J.poli(c, p, o.cerrado); c.stroke();
  },
  bulto(g, b, col, o) {
    const c = g.c, base = this.pal[col];
    c.fillStyle = o.liso ? base : J.tono(base, 0.84, this.pal.sombraCol); J.bolas(c, b); c.fill();
    if (!o.liso) { c.fillStyle = base; J.bolas(c, b, 0, -0.06, -0.14, 0.86); c.fill(); }
  },
  vidrio(g, p) { g.c.fillStyle = 'rgba(255,255,255,.13)'; J.poli(g.c, p); g.c.fill(); },
  halo(g, x, y, r) {
    const q = g.c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,226,130,.75)'); q.addColorStop(1, 'rgba(255,226,130,0)');
    g.c.fillStyle = q; g.c.beginPath(); g.c.arc(x, y, r, 0, J.TAU); g.c.fill();
  },
});
