// PAPEL AHUMADO: el quimógrafo registraba arañando papel cubierto de hollín.
// Todo son líneas claras sobre negro; solo la rata y la bombilla tienen relleno.
J.estilos.push({
  id: 'ahumado', nombre: 'Papel ahumado',
  resumen: 'Líneas claras arañadas sobre hollín, como los registros de quimógrafo de la época.',
  coste: 'El más bajo de todos: líneas y un solo color de acento.',
  bueno: 'Único y con sentido histórico: el juego entero parece un registro.',
  malo: 'Oscuro y sobrio. Cuesta distinguir los aparatos por color.',
  pal: {
    base: '#3a322a', suelo: '#2a2420', varilla: '#6f6455', pared: '#221d19', panel: '#332c25', metal: '#8f8371', laton: '#cbb98f',
    rojo: '#cf5a3c', luz: '#ffb84a', luzOff: '#4a4136', madera: '#4a3d30', agua: '#51504a', acolchado: '#2e2823', marco: '#d8ccb2', pellet: '#f3e7c9',
    hueco: '#8f8371', rosa: '#c9b99b', oreja: '#cdbd9f', ojo: '#17130f', rata0: '#f3ead6', rata1: '#cdbb9a', rata2: '#a89a82',
    muro: '#17130f', muro2: '#1f1a15', estante: '#4a3d30', texto: '#efe5cf', linea: '#d8ccb2',
  },
  fondo(c, w, h) {
    if (!this.hollin) {
      const t = this.hollin = J.lienzo(320, 200), q = t.getContext('2d'), z = J.azar(5);
      q.fillStyle = this.pal.muro; q.fillRect(0, 0, 320, 200);
      for (let i = 0; i < 260; i++) { q.fillStyle = `rgba(${z() > 0.5 ? '235,220,190' : '0,0,0'},${z() * 0.045})`; q.fillRect(z() * 320 - 40, z() * 200, 30 + z() * 160, 0.5 + z() * 2.5); }
    }
    c.imageSmoothingEnabled = true; c.drawImage(this.hollin, 0, 0, w, h);
  },
  raya(g, w, a) { const c = g.c; c.strokeStyle = this.pal.linea; c.globalAlpha = a; c.lineWidth = J.limita(w * g.k, 0.5, 2.2); c.lineCap = c.lineJoin = 'round'; c.stroke(); c.globalAlpha = 1; },
  sombra(g, p) { g.c.fillStyle = 'rgba(0,0,0,.45)'; J.poli(g.c, p); g.c.fill(); },
  cara(g, p, col, luz) { g.c.fillStyle = J.tono(this.pal[col], luz, '#0c0a08'); J.poli(g.c, p); g.c.fill(); this.raya(g, 1, 0.35 + luz * 0.4); },
  trazo(g, p, w, col, o) {
    const c = g.c; J.poli(c, p, o.cerrado); c.lineCap = c.lineJoin = 'round';
    if (o.fino || w < 2.4) { c.strokeStyle = this.pal[col]; c.lineWidth = J.limita(w, 0.5, 1.6); c.stroke(); return; }
    c.strokeStyle = this.pal.linea; c.lineWidth = w; c.stroke(); c.strokeStyle = J.tono(this.pal[col], 0.5, '#0c0a08'); c.lineWidth = Math.max(0.5, w - 2 * J.limita(g.k, 0.6, 1.6)); c.stroke();
  },
  bulto(g, b, col, o) {
    const c = g.c; c.fillStyle = J.tono(this.pal[col], o.liso ? 1 : 0.62, '#17130f'); J.bolas(c, b); c.fill();
    if (!o.liso) { c.fillStyle = this.pal[col]; J.bolas(c, b, 0, -0.08, -0.2, 0.8); c.fill(); }
  },
  vidrio(g, p) { J.poli(g.c, p); this.raya(g, 0.7, 0.25); },
  halo(g, x, y, r) {
    const q = g.c.createRadialGradient(x, y, 0, x, y, r * 1.6); q.addColorStop(0, 'rgba(255,184,74,.6)'); q.addColorStop(1, 'rgba(255,184,74,0)');
    g.c.fillStyle = q; g.c.beginPath(); g.c.arc(x, y, r * 1.6, 0, J.TAU); g.c.fill();
  },
});
