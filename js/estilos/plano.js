// PLANO: colores lisos con tres tonos por objeto. El pincel más ligero.
J.estilos.push({
  id: 'plano', nombre: 'Plano',
  resumen: 'Formas lisas, tres tonos y ningún contorno. Limpio y muy legible en pequeño.',
  pal: {
    sombraCol: '#27405a', base: '#3f6f66', suelo: '#d9cfae', varilla: '#a99f82', pared: '#cfe0d6', panel: '#9db5b0',
    metal: '#7f939b', laton: '#d9a441', rojo: '#cf4f3a', luz: '#ffd45c', luzOff: '#6d6a58', madera: '#b07b4a', agua: '#7fc0dc',
    acolchado: '#5b6a73', marco: '#f4f8f2', pellet: '#f7e7bd', hueco: '#33434a', rosa: '#eba59d', oreja: '#f0b7ae', ojo: '#2a1f2b',
    rata0: '#fbf8f1', rata1: '#a98468', rata2: '#7b8492', blanco: '#fbf8f1', crema: '#e6d5bb', negro: '#43404c', canela: '#bd7f4b', gris: '#808997', pardo: '#7d583d', pizarra: '#586170', ojoRojo: '#c8372f', nariz: '#dc7f7c', cola: '#dcaaa0', piel: '#e9a89e', pluma0: '#8f9fb3', pluma1: '#d8d3cb', pluma2: '#6f7787', ala: '#5f6d82', cuello: '#4f8f86', pico: '#d98a4a', pata: '#d9705f',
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
  // ---- La rata: sin contorno. Un tono más oscuro por debajo y pelo del mismo color ----
  piel(g, b, { col, manchas = [], pelos = [], flecos = [], liso = false, muslo = false }) {
    const c = g.c, base = this.pal[col], osc = J.tono(base, 0.84, this.pal.sombraCol);
    if (muslo) { c.fillStyle = J.tono(base, 0.9, this.pal.sombraCol); J.tubo(c, b); c.fill(); c.fillStyle = base; J.tubo(c, b, 0, -0.05, -0.1, 0.9); c.fill(); return; }
    if (flecos.length) { c.strokeStyle = osc; c.lineWidth = J.limita(1.2 * g.k, 0.6, 1.9); c.lineCap = 'round'; J.rayas(c, flecos); c.stroke(); }
    c.fillStyle = liso ? base : osc; J.tubo(c, b); c.fill(); if (liso) return;
    c.save(); J.tubo(c, b); c.clip(); c.fillStyle = base; J.tubo(c, b, 0, -0.05, -0.16, 0.92); c.fill();
    for (const m of manchas) if (m.q.length) { c.fillStyle = this.pal[m.col]; J.trozos(c, m.q); c.fill(); }
    c.fillStyle = 'rgba(39,64,90,.13)'; J.tubo(c, b, 0, 0.12, 0.72, 0.8); c.fill();
    if (pelos.length) { c.lineCap = 'round'; c.lineWidth = J.limita(0.8 * g.k, 0.4, 1.2); c.strokeStyle = 'rgba(50,40,45,.17)'; J.rayas(c, pelos); c.stroke(); }
    c.restore();
  },
  oreja(g, p, dentro, si, col, grueso) { const c = g.c; c.strokeStyle = J.tono(this.pal[col], 0.9, this.pal.sombraCol); c.lineWidth = grueso; c.lineJoin = 'round'; J.poli(c, p); c.stroke(); c.fillStyle = J.tono(this.pal[si ? 'oreja' : col], si ? 1 : 0.9, this.pal.sombraCol); J.poli(c, p); c.fill(); if (si) { c.fillStyle = J.tono(this.pal.oreja, 0.86, '#a0485a'); J.poli(c, dentro); c.fill(); } },
  ojo(g, x, y, r, col, cierra) {
    const c = g.c, q = Math.max(r * 1.1, 0.9); if (cierra) { c.strokeStyle = this.pal.ojo; c.lineWidth = Math.max(0.6, 1.1 * g.k); c.lineCap = 'round'; J.poli(c, [[x - q, y], [x + q, y + q * 0.25]], false); c.stroke(); return; }
    c.fillStyle = this.pal[col]; J.bolas(c, [[x, y, q]]); c.fill(); c.fillStyle = '#fff'; J.bolas(c, [[x - q * 0.3, y - q * 0.38, q * 0.32]]); c.fill();
  },
  bigotes(g, l) { const c = g.c; c.strokeStyle = 'rgba(60,50,55,.45)'; c.lineWidth = J.limita(0.5 * g.k, 0.35, 0.8); c.lineCap = 'round'; c.beginPath(); for (const [a, b, d] of l) { c.moveTo(a[0], a[1]); c.quadraticCurveTo(b[0], b[1], d[0], d[1]); } c.stroke(); },
  dedos(g, l) { const c = g.c; c.strokeStyle = this.pal.piel; c.lineWidth = J.limita(1.5 * g.k, 0.7, 2.4); c.lineCap = 'round'; J.rayas(c, l); c.stroke(); },
  vidrio(g, p) { g.c.fillStyle = 'rgba(255,255,255,.13)'; J.poli(g.c, p); g.c.fill(); },
  halo(g, x, y, r) {
    const q = g.c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,226,130,.75)'); q.addColorStop(1, 'rgba(255,226,130,0)');
    g.c.fillStyle = q; g.c.beginPath(); g.c.arc(x, y, r, 0, J.TAU); g.c.fill();
  },
});
