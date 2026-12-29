// Una sola cámara para todas las vistas. El mundo está en 3D (x derecha, y hacia
// quien mira, z arriba) y la vista son dos ángulos: giro y altura.
J.VISTAS = {
  lateral: { nombre: 'Lateral', giro: 0, alto: 6 },
  iso: { nombre: 'Isométrica', giro: 45, alto: 33 },
  cenital: { nombre: 'Cenital', giro: 0, alto: 64 },
};

J.Camara = class {
  constructor(c, pincel, vista) {
    const f = (vista.giro * Math.PI) / 180, e = (vista.alto * Math.PI) / 180;
    this.c = c; this.b = pincel; this.pal = pincel.pal;
    this.cf = Math.cos(f); this.sf = Math.sin(f); this.ce = Math.cos(e); this.se = Math.sin(e);
    this.dir = [this.ce * this.sf, this.ce * this.cf, this.se];  // hacia quien mira
    this.S = 1; this.ox = 0; this.oy = 0; this.k = 1;
  }
  // Ajusta escala y posición para que un volumen quepa en un rectángulo.
  encuadra([x0, y0, z0, x1, y1, z1], x, y, w, h) {
    this.S = 1; this.ox = this.oy = 0;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const X of [x0, x1]) for (const Y of [y0, y1]) for (const Z of [z0, z1]) {
      const [p, q] = this.P(X, Y, Z);
      a = Math.min(a, p); b = Math.min(b, q); c = Math.max(c, p); d = Math.max(d, q);
    }
    this.S = Math.min(w / (c - a), h / (d - b));
    this.ox = x + w / 2 - ((a + c) / 2) * this.S;
    this.oy = y + h / 2 - ((b + d) / 2) * this.S;
    this.k = this.S / 40;            // grosor de línea relativo al tamaño
    return this;
  }
  P(x, y, z = 0) {
    return [this.ox + (x * this.cf - y * this.sf) * this.S,
      this.oy + ((x * this.sf + y * this.cf) * this.se - z * this.ce) * this.S];
  }
  hondo(x, y) { return x * this.dir[0] + y * this.dir[1]; }

  // ---- Primitivas 3D: se proyectan y se las pasan al pincel ----
  cara(pts, col, luz = 1, o = {}) { this.b.cara(this, pts.map((p) => this.P(...p)), col, luz, o); }
  trazo(pts, ancho, col, o = {}) { this.b.trazo(this, pts.map((p) => this.P(...p)), ancho * this.S, col, o); }
  bulto(bolas, col, o = {}) {
    this.b.bulto(this, bolas.map(([x, y, z, r]) => { const p = this.P(x, y, z); return [p[0], p[1], r * this.S]; }), col, o);
  }
  vidrio(pts) { this.b.vidrio(this, pts.map((p) => this.P(...p))); }
  aro(x, y, z, r, plano = 'xy', n = 18, giro = 0) {
    return Array.from({ length: n }, (_, i) => {
      const a = giro + (i / n) * J.TAU, u = Math.cos(a) * r, v = Math.sin(a) * r;
      return plano === 'xy' ? [x + u, y + v, z] : plano === 'xz' ? [x + u, y, z + v] : [x, y + u, z + v];
    });
  }
  // Base (puntos x,y) levantada una altura h. Solo dibuja las caras visibles.
  prisma(base, z, h, col, o = {}) {
    const cx = base.reduce((s, p) => s + p[0], 0) / base.length, cy = base.reduce((s, p) => s + p[1], 0) / base.length;
    const lados = [];
    base.forEach((p, i) => {
      const q = base[(i + 1) % base.length];
      let nx = q[1] - p[1], ny = p[0] - q[0];
      const l = Math.hypot(nx, ny) || 1, mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
      if ((nx * this.dir[0] + ny * this.dir[1]) / l > 0.02) lados.push({ p, q, k: this.hondo(mx, my), luz: 0.64 + 0.22 * Math.abs(ny / l) });
    });
    lados.sort((a, b) => a.k - b.k);
    for (const { p, q, luz } of lados) this.cara([[...p, z], [...q, z], [...q, z + h], [...p, z + h]], col, luz, o);
    if (this.dir[2] > 0.03) this.cara(base.map((p) => [...p, z + h]), col, 1, o);
  }
  caja(x, y, z, w, d, h, col, o) { this.prisma([[x, y], [x + w, y], [x + w, y + d], [x, y + d]], z, h, col, o); }
};
