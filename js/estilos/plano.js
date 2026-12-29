// PLANO: colores lisos con tres tonos por objeto. El pincel más ligero.
J.estilos.push({
  id: 'plano', nombre: 'Plano',
  resumen: 'Formas lisas, tres tonos y ningún contorno. Limpio y muy legible en pequeño.',
  pal: {
    sombraCol: '#27405a', base: '#3f6f66', suelo: '#d9cfae', varilla: '#a99f82', pared: '#cfe0d6', panel: '#9db5b0',
    metal: '#7f939b', laton: '#d9a441', rojo: '#cf4f3a', luz: '#ffd45c', luzOff: '#6d6a58', madera: '#b07b4a', agua: '#7fc0dc',
    acolchado: '#5b6a73', marco: '#f4f8f2', pellet: '#f7e7bd', hueco: '#33434a', rosa: '#eba59d', oreja: '#f0b7ae', ojo: '#2a1f2b',
    rata0: '#fbf8f1', rata1: '#a58d7c', rata2: '#6d7480', pluma0: '#8f9fb3', pluma1: '#d8d3cb', pluma2: '#6f7787', ala: '#5f6d82', cuello: '#4f8f86', pico: '#d98a4a', pata: '#d9705f',
    baseAve: '#6a5a86', verde: '#4a9a6a', canica: '#3f7fd0', zona: '#fff3c4', zonaSi: '#ffd45c', muro: '#b9cdc4', muro2: '#94b0a5', estante: '#8a6242', texto: '#1d332d',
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
    J.poli(c, p, !!o.cerrado); c.stroke();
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
