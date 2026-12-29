// Los modelos: la caja, sus aparatos y la rata. Se describen una vez en 3D y
// cualquier pincel (estilo) los dibuja desde cualquier cámara.
J.CAJA = { W: 6, D: 4.4, H: 3.4 };
J.SITIOS = {                                    // dónde se pone la rata para cada cosa
  palanca: { x: 1.3, y: 3.05, ang: Math.PI },
  pulsador: { x: 1.3, y: 0.9, ang: Math.PI },
  comer: { x: 1.45, y: 1.95, ang: Math.PI },
  beber: { x: 2.55, y: 1.25, ang: -Math.PI / 2 },
  rueda: { x: 4.5, y: 0.64, ang: 0 },
};
J.volumen = (ap) => [ap.comedero ? -1.5 : -0.9, -0.3, -0.5, J.CAJA.W + 0.2, J.CAJA.D + 0.2, ap.comedero ? 4.4 : 3.5];

J.dibujaRata = (g, r, t) => {
  const e = 1.22, ux = Math.cos(r.ang), uy = Math.sin(r.ang), p = r.alza * 0.95;
  const cp = Math.cos(p), sp = Math.sin(p), bote = r.anda ? Math.abs(Math.sin(r.fase)) * 0.04 : Math.sin(t * 3 + r.i) * 0.008;
  // a = a lo largo del cuerpo, l = hacia un lado, h = altura; el cuerpo pivota sobre las patas traseras
  const q = (a, l, h, R) => {
    const A = a + 0.4, X = (-0.4 + A * cp - h * sp) * e, Z = (h * cp + A * sp + bote) * e;
    return [r.x + ux * X - uy * l * e, r.y + uy * X + ux * l * e, (r.z || 0) + Z, R && R * e];
  };
  const pelo = 'rata' + (r.i % 3), desdeArriba = g.dir[2] > 0.8;
  const mira = ux * g.dir[0] + uy * g.dir[1], lado = -uy * g.dir[0] + ux * g.dir[1] >= 0 ? 1 : -1;
  const cab = r.mueve ? Math.sin(t * 22) * 0.025 : 0;

  const cola = () => g.trazo([0, 1, 2, 3, 4, 5].map((i) => {
    const m = Math.sin(t * (r.anda ? 9 : 2) + i * 0.9 + r.i) * 0.05 * i, a = -0.62 - i * 0.19;
    const X = (a * J.mezcla(1, cp, 0.5)) * e, l = m * e;
    return [r.x + ux * X - uy * l, r.y + uy * X + ux * l, (r.z || 0) + (0.14 - i * 0.015) * e];
  }), 0.085, 'rosa', { curva: true });
  const pata = (a, l, f) => {
    const s = r.anda ? Math.sin(r.fase + f) : 0;
    g.bulto([[...q(a + s * 0.12, l, 0.07 + Math.max(0, Math.cos(r.fase + f)) * (r.anda ? 0.06 : 0), 0.08)]], 'rosa', { menudo: true });
  };
  const cuerpo = () => {
    pata(-0.3, 0.2 * -lado, 0); pata(0.2, 0.16 * -lado, 2);
    g.bulto([q(-0.52, 0, 0.21, 0.2), q(-0.38, 0, 0.27, 0.275), q(-0.2, 0, 0.31, 0.315), q(0, 0, 0.31, 0.3), q(0.18, 0, 0.3, 0.25), q(0.3, 0, 0.3, 0.2)], pelo);
    pata(-0.3, 0.22 * lado, 3.1);
    if (r.alza < 0.3) pata(0.2, 0.18 * lado, 5.1);
    else { const s = r.mueve ? Math.sin(t * 20) * 0.05 : 0; g.trazo([q(0.18, 0.14 * lado, 0.16), q(0.46, 0.12 * lado, 0.06 + s)].map((v) => v.slice(0, 3)), 0.11, 'rosa'); }
  };
  const cabeza = () => {
    const oreja = (l) => g.bulto([q(0.36, l, 0.53 + cab, 0.115)], 'oreja', { menudo: true });
    const ojo = (l) => g.bulto([q(0.55, l, 0.39 + cab, 0.042)], 'ojo', { liso: true });
    if (!desdeArriba) oreja(-0.17 * lado);
    g.bulto([q(0.32, 0, 0.33, 0.205), q(0.45, 0, 0.33 + cab, 0.19), q(0.57, 0, 0.29 + cab, 0.14), q(0.68, 0, 0.26 + cab, 0.09)], pelo);
    g.bulto([q(0.76, 0, 0.265 + cab, 0.045)], 'rosa', { liso: true });
    if (desdeArriba) oreja(-0.17 * lado);
    oreja(0.17 * lado); ojo(0.145 * lado);
    if (desdeArriba || mira > 0.45) ojo(-0.145 * lado);
  };
  if (mira >= -0.05) { cola(); cuerpo(); cabeza(); } else { cabeza(); cuerpo(); cola(); }
};

// k: una CajaSkinner; ap: aparatos comprados.
J.dibujaCaja = (g, k, ap, t) => {
  const { W, D, H } = J.CAJA, cosas = [], pon = (x, y, f) => cosas.push([g.hondo(x, y), f]);
  if (g.se > 0.2) g.b.sombra(g, [[-0.5, -0.1], [W + 0.7, -0.1], [W + 0.7, D + 0.6], [-0.5, D + 0.6]].map((p) => g.P(...p, -0.5)));

  // Fuera de la caja: aislamiento y comedero.
  if (ap.insonora) g.caja(-0.3, -0.55, -0.5, W + 0.6, 0.35, H + 0.9, 'acolchado');
  if (ap.comedero) {
    g.trazo([[-0.75, 1.95, 2.3], [-0.6, 1.95, 1.2], [-0.05, 1.95, 0.5]], 0.2, 'metal', { curva: true });
    g.caja(-1.35, 1.35, 2.3, 1.2, 1.2, 1.5, 'madera');
    const disco = g.aro(-0.75, 1.95, 4, 0.62);
    g.caja(-0.85, 1.85, 3.8, 0.2, 0.2, 0.2, 'metal');
    g.cara(disco, 'laton', 1);                   // el disco de madera de Skinner, con bolitas en el borde
    if (g.dir[2] < 0.3) g.trazo([[-1.37, 1.95, 4], [-0.13, 1.95, 4]], 0.09, 'laton');
    g.aro(-0.75, 1.95, 4.05, 0.45, 'xy', 8, k.disco).forEach((p, i) => i && g.bulto([[...p, 0.075]], 'pellet', { liso: true }));
  } else {
    g.trazo([[-0.55, 1.95, 1.7], [-0.45, 1.95, 1], [-0.05, 1.95, 0.5]], 0.18, 'metal', { curva: true });
    g.caja(-0.85, 1.65, 1.7, 0.6, 0.6, 0.35, 'metal');
  }

  // La caja: base, suelo de varillas, paredes del fondo.
  g.caja(-0.2, -0.2, -0.5, W + 0.4, D + 0.4, 0.45, 'base');
  g.cara([[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], 'suelo', 1);
  if (g.S > 9) for (let x = 0.4; x < W; x += 0.4) g.trazo([[x, 0, 0.02], [x, D, 0.02]], 0.05, 'varilla', { fino: true });
  g.cara([[0, 0, 0], [W, 0, 0], [W, 0, H], [0, 0, H]], 'pared', 0.96);
  g.caja(-0.14, 0, 0, 0.14, D, H, 'panel');

  // Panel de trabajo (pared izquierda).
  pon(0.25, 1.95, () => {
    g.caja(0, 1.55, 0.22, 0.55, 0.8, 0.2, 'metal');
    for (let i = 0; i < Math.min(k.comida, 5); i++) g.bulto([[0.2 + (i % 2) * 0.17, 1.75 + i * 0.11, 0.5, 0.085]], 'pellet', { menudo: true });
  });
  if (ap.palanca) pon(0.3, 3.05, () => {
    const z = 0.98 - (k.palancaBaja > 0 ? 0.16 : 0);
    g.cara(g.aro(0.01, 3.05, 1, 0.26, 'yz', 12), 'metal', 0.8);
    g.trazo([[0, 3.05, 1], [0.6, 3.05, z]], 0.13, 'laton');
    g.trazo([[0.6, 2.75, z], [0.6, 3.35, z]], 0.17, 'laton');
  });
  if (ap.pulsador) pon(0.1, 0.9, () => {
    g.caja(0, 0.6, 0.55, 0.14, 0.6, 0.6, 'metal');
    g.cara(g.aro(0.16, 0.9, 0.85, 0.2, 'yz', 12), k.pulsadorBaja > 0 ? 'luz' : 'rojo', 1);
  });
  if (ap.luz) pon(0.05, 3.05, () => {
    const p = g.P(0.2, 3.05, 2.45);
    if (k.luzOn) g.b.halo(g, p[0], p[1], g.S * 1.7);
    g.caja(0, 2.85, 2.25, 0.12, 0.4, 0.4, 'metal');
    g.bulto([[0.2, 3.05, 2.45, 0.19]], k.luzOn ? 'luz' : 'luzOff', { menudo: true });
  });
  if (ap.altavoz) pon(0.04, 1.95, () => {
    g.caja(0, 1.5, 2.05, 0.12, 0.9, 0.8, 'madera');
    for (const z of [2.25, 2.45, 2.65]) g.trazo([[0.13, 1.62, z], [0.13, 2.28, z]], 0.06, 'hueco', { fino: true });
  });
  if (ap.bebedero) pon(2.55, 0.1, () => {
    g.caja(2.3, 0.02, 1.55, 0.5, 0.42, 1.15, 'agua');
    g.trazo([[2.55, 0.25, 1.55], [2.55, 0.42, 1]], 0.1, 'metal');
  });
  if (ap.rueda) {
    const c = J.SITIOS.rueda, z = 1.42, r = 1.3, giro = k.giroRueda;
    pon(c.x, 0.1, () => {
      g.trazo(g.aro(c.x, 0.2, z, r, 'xz', 24), 0.09, 'laton', { cerrado: true });
      const a = g.aro(c.x, 0.2, z, r, 'xz', 14, giro), b = g.aro(c.x, 1.08, z, r, 'xz', 14, giro);
      a.forEach((p, i) => g.trazo([p, b[i]], 0.06, 'metal', { fino: true }));
    });
    pon(c.x, 1.1, () => {
      const a = g.aro(c.x, 1.08, z, r, 'xz', 4, giro);
      g.trazo([a[0], a[2]], 0.06, 'metal', { fino: true }); g.trazo([a[1], a[3]], 0.06, 'metal', { fino: true });
      g.trazo(g.aro(c.x, 1.08, z, r, 'xz', 24), 0.11, 'laton', { cerrado: true });
      g.trazo([[c.x - 0.55, 1.14, 0], [c.x, 1.14, z], [c.x + 0.55, 1.14, 0]], 0.1, 'metal');
    });
  }
  pon(k.rata.x, k.rata.y, () => J.dibujaRata(g, k.rata, t));
  cosas.sort((a, b) => a[0] - b[0]).forEach((v) => v[1]());

  // Lo que queda delante: cristales y marco.
  g.vidrio([[0, D, 0], [W, D, 0], [W, D, H], [0, D, H]]);
  if (g.dir[0] > 0.05) g.vidrio([[W, 0, 0], [W, D, 0], [W, D, H], [W, 0, H]]);
  // Desde muy arriba el borde delantero taparía a la rata, así que se omite.
  const arriba = g.dir[2] > 0.8;
  g.trazo(arriba ? [[0, D, H], [0, 0, H], [W, 0, H], [W, D, H]] : [[0, 0, H], [W, 0, H], [W, D, H], [0, D, H]], 0.09, 'marco', { cerrado: !arriba });
  for (const [x, y] of [[W, 0], [W, D], [0, D]]) g.trazo([[x, y, 0], [x, y, H]], 0.09, 'marco');
};
