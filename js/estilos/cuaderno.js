// CUADERNO: boceto a tinta y lápiz de color sobre papel cuadriculado. Es el
// estilo del juego. La línea "hierve": hay tres versiones de cada trazo.
J.estilos.push({
  id: 'cuaderno', nombre: 'Cuaderno de laboratorio',
  resumen: 'Boceto a tinta con lápices de color sobre papel cuadriculado. Las líneas tiemblan un poco.',
  cuadricula: 18, versiones: 3,
  pal: {
    papel: '#fbfaf3', base: '#4d7ba6', suelo: '#d8b46a', varilla: '#9a8a68', pared: '#a9cbb4', panel: '#9aa9b8',
    metal: '#8798a5', laton: '#d99a1f', rojo: '#d2402f', luz: '#ffc91f', luzOff: '#b5b1a5', madera: '#b3763f', agua: '#62aed6',
    acolchado: '#8c84b0', marco: '#2b3550', pellet: '#fff3cf', hueco: '#2b3550', rosa: '#e98b84', oreja: '#f0a39b', ojo: '#2b3550',
    rata0: '#fbf7ec', rata1: '#b58a63', rata2: '#929bab', blanco: '#fbf7ec', crema: '#ecdcc0', negro: '#4a4754', canela: '#c0854f', gris: '#8a93a4', pardo: '#8a6242', pizarra: '#6c7587', ojoRojo: '#cf3f3a', nariz: '#e07f7f', cola: '#dba79c', piel: '#eba79c', pluma0: '#8ea2bd', pluma1: '#e4ddd0', pluma2: '#77809a', ala: '#6d7f9f', cuello: '#5fa596', pico: '#dd9450', pata: '#e07f6c',
    baseAve: '#8a75b0', verde: '#4fa06f', canica: '#3f7fd0', zona: '#5b8fd0', zonaSi: '#d99a1f', muro: '#fbfaf3', muro2: '#eef1ea', estante: '#b3763f', texto: '#2b3550', tinta: '#2b3550',
  },
  tiembla(g, p, f = 1) {
    g.n = g.n || 0;
    const z = J.azar(++g.n * 97 + (g.version || 0) * 13), q = J.limita(1.1 * g.k, 0.45, 1.6) * f;
    return p.map(([x, y]) => [x + (z() - 0.5) * 2 * q, y + (z() - 0.5) * 2 * q]);
  },
  fondo(c, w, h, donde) {
    c.fillStyle = this.pal.papel; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(90,140,190,.22)'; c.lineWidth = 1; c.beginPath();
    for (let x = 0.5; x < w; x += this.cuadricula) { c.moveTo(x, 0); c.lineTo(x, h); }
    for (let y = 0.5; y < h; y += this.cuadricula) { c.moveTo(0, y); c.lineTo(w, y); }
    c.stroke();
  },
  raya(g, p, col, paso, dir = 1) {                  // relleno de lápiz: rayas recortadas a la forma
    const c = g.c; let a = 1e9, b = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    c.save(); c.clip(); c.strokeStyle = this.pal[col]; c.globalAlpha = 0.62; c.lineWidth = paso * 0.62; c.beginPath();
    const h = y1 - b;
    for (let x = a - h; x < x1 + h; x += paso) { c.moveTo(x, dir > 0 ? y1 : b); c.lineTo(x + h, dir > 0 ? b : y1); }
    c.stroke(); c.restore();
  },
  tintaL(g, w = 1.3) { const c = g.c; c.strokeStyle = this.pal.tinta; c.lineWidth = J.limita(w * g.k, 0.6, 2.4); c.lineCap = c.lineJoin = 'round'; },
  sombra(g, p) { J.poli(g.c, p); this.raya(g, p, 'metal', Math.max(2.5, 5 * g.k), -1); },
  cara(g, p, col, luz) {
    const c = g.c, q = this.tiembla(g, p);
    c.fillStyle = this.pal.papel; J.poli(c, q); c.fill();
    this.raya(g, q, col, Math.max(1.6, (luz > 0.9 ? 4.6 : luz > 0.75 ? 3.2 : 2.4) * g.k));
    this.tintaL(g); J.poli(c, this.tiembla(g, p)); c.stroke();
  },
  trazo(g, p, w, col, o) {
    const c = g.c, q = this.tiembla(g, p, 0.7); this.tintaL(g);
    J.poli(c, q, !!o.cerrado);
    if (o.fino || w < 2.2) { c.globalAlpha = 0.6; c.stroke(); c.globalAlpha = 1; return; }
    c.lineWidth = w + c.lineWidth * 1.8; c.stroke(); c.strokeStyle = J.tono(this.pal[col], 1.2); c.lineWidth = w; c.stroke();
  },
  bulto(g, b, col, o) {
    const c = g.c;
    if (o.liso) { if (col === 'pellet') { c.fillStyle = this.pal.tinta; J.bolas(c, b, J.limita(g.k, 0.5, 1.4)); c.fill(); } c.fillStyle = this.pal[col]; J.bolas(c, b); c.fill(); return; }
    const q = this.tiembla(g, b, 0.6).map((v, i) => [...v, b[i][2]]);
    c.fillStyle = this.pal.tinta; J.bolas(c, q, J.limita(1.4 * g.k, 0.6, 2.4)); c.fill();
    c.fillStyle = this.pal.papel; J.bolas(c, q); c.fill();
    c.fillStyle = this.pal[col]; c.globalAlpha = 0.75; J.bolas(c, q, 0, 0.08, 0.18, 0.86); c.fill(); c.globalAlpha = 1;
  },
  // ---- La rata: piel con contorno de tinta, manto, sombra en la tripa y pelo a lápiz ----
  piel(g, b, { col, tinta = b, manchas = [], pelos = [], flecos = [], liso = false, muslo = false }) {
    const c = g.c, w = J.limita((liso ? 0.95 : 1.25) * g.k, 0.5, 2.1), claro = col === 'negro' || manchas.some((m) => m.col === 'negro');
    if (muslo) { this.tintaL(g, 1); c.globalAlpha = 0.55; J.tubo(c, b, w * 0.7); c.fillStyle = this.pal.tinta; c.fill(); c.globalAlpha = 1; c.save(); J.tubo(c, b); c.fillStyle = this.pal[col]; c.fill(); J.bolas(c, [[b[0][0], b[0][1] - b[0][2] * 0.2, b[0][2] * 1.02]]); c.fill(); J.tubo(c, b); c.clip();
      c.fillStyle = 'rgba(43,53,80,.13)'; J.tubo(c, b, 0, 0.1, 0.85, 0.85); c.fill(); if (pelos.length) { c.strokeStyle = 'rgba(43,40,60,.36)'; c.lineWidth = J.limita(0.8 * g.k, 0.45, 1.3); J.rayas(c, pelos); c.stroke(); } c.restore(); return; }
    if (tinta) { c.fillStyle = this.pal.tinta; J.tubo(c, tinta, w); c.fill(); }
    if (flecos.length) { this.tintaL(g, 1); J.rayas(c, flecos); c.stroke(); }
    c.fillStyle = this.pal[col]; J.tubo(c, b); c.fill(); if (liso) return;
    c.save(); J.tubo(c, b); c.clip();
    for (const m of manchas) if (m.q.length) { c.fillStyle = this.pal[m.col]; J.trozos(c, m.q); c.fill(); }
    c.fillStyle = 'rgba(43,53,80,.13)'; J.tubo(c, b, 0, 0.12, 0.72, 0.8); c.fill();
    if (pelos.length) { c.lineCap = 'round'; c.lineWidth = J.limita(0.8 * g.k, 0.45, 1.3); c.strokeStyle = 'rgba(43,40,60,.36)'; J.rayas(c, pelos); c.stroke(); if (claro) { c.strokeStyle = 'rgba(255,250,240,.3)'; J.rayas(c, pelos.filter((_, i) => i % 2)); c.stroke(); } }
    c.restore();
  },
  oreja(g, p, dentro, si, col, grueso) {
    const c = g.c; this.tintaL(g, 1); c.lineWidth = grueso + 2 * c.lineWidth; J.poli(c, p); c.stroke(); c.lineWidth = grueso; c.strokeStyle = this.pal[col]; c.stroke(); c.fillStyle = this.pal[si ? 'oreja' : col]; J.poli(c, p); c.fill();
    if (si) { c.fillStyle = J.tono(this.pal.oreja, 0.86, '#a0485a'); J.poli(c, dentro); c.fill(); }
  },
  ojo(g, x, y, r, col, cierra) {
    const c = g.c, q = Math.max(r, 0.9); if (cierra) { this.tintaL(g, 1.1); J.poli(c, [[x - q, y], [x + q, y + q * 0.25]], false); c.stroke(); return; }
    c.fillStyle = this.pal.tinta; J.bolas(c, [[x, y, q * 1.12]]); c.fill(); if (col !== 'ojo') { c.fillStyle = this.pal[col]; J.bolas(c, [[x, y, q * 0.82]]); c.fill(); }
    c.fillStyle = '#fff'; J.bolas(c, [[x - q * 0.3, y - q * 0.38, q * 0.34]]); c.fill();
  },
  bigotes(g, l) { const c = g.c; c.strokeStyle = 'rgba(43,53,80,.7)'; c.lineWidth = J.limita(0.55 * g.k, 0.35, 0.9); c.lineCap = 'round'; c.beginPath(); for (const [a, b, d] of l) { c.moveTo(a[0], a[1]); c.quadraticCurveTo(b[0], b[1], d[0], d[1]); } c.stroke(); },
  dedos(g, l) { const c = g.c; for (const [w, col] of [[2.7, 'tinta'], [1.3, 'piel']]) { c.strokeStyle = this.pal[col]; c.lineWidth = J.limita(w * g.k, col === 'tinta' ? 1.2 : 0.6, w * 1.7); c.lineCap = 'round'; J.rayas(c, l); c.stroke(); } },
  vidrio(g, p) {
    const [a, b, , d] = p, m = (u, v) => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v];
    this.tintaL(g, 0.9); g.c.globalAlpha = 0.45;
    for (const u of [0.72, 0.77, 0.82]) { J.poli(g.c, this.tiembla(g, [m(u, 0.62), m(u + 0.08, 0.86)]), false); g.c.stroke(); }
    g.c.globalAlpha = 1;
  },
  halo(g, x, y, r) {
    const c = g.c; c.strokeStyle = this.pal.luz; c.lineWidth = Math.max(1, 2.4 * g.k); c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = (i / 10) * J.TAU; c.moveTo(x + Math.cos(a) * r * 0.32, y + Math.sin(a) * r * 0.32); c.lineTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6); }
    c.stroke();
  },
});
