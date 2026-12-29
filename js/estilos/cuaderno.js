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
    rata0: '#efe9dc', rata1: '#b48a66', rata2: '#8a93a3', pluma0: '#8ea2bd', pluma1: '#e4ddd0', pluma2: '#77809a', ala: '#6d7f9f', cuello: '#5fa596', pico: '#dd9450', pata: '#e07f6c',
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
