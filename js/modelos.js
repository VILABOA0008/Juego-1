// La caja y sus aparatos. Va en dos capas: lo fijo (se dibuja una vez y se
// guarda) y lo vivo (animal, palanca, rueda, luces), que se redibuja siempre.
J.CAJA = { W: 6, D: 4.4, H: 3.4 };
J.SITIOS = {                                    // dónde se pone el animal para cada cosa
  palanca: { x: 1.14, y: 3.05, ang: Math.PI }, pulsador: { x: 1.3, y: 0.9, ang: Math.PI },
  comer: { x: 1.32, y: 1.95, ang: Math.PI }, beber: { x: 2.55, y: 1.25, ang: -Math.PI / 2 }, rueda: { x: 4.5, y: 0.64, ang: 0 },
  cuerda: { x: 4.45, y: 2.6, ang: 0 }, canica: { x: 4.4, y: 3.1, ang: 0 }, tubo: { x: 3.2, y: 3.7, ang: 0 },
};
J.LENTE = [3.45, 0.82, 2.98];                  // el sensor: una cámara arriba, en la pared del fondo
J.volumen = (k) => [k.ap.comedero ? -1.5 : -0.9, -0.3, -0.5, J.CAJA.W + 0.2, J.CAJA.D + 0.2, k.ap.comedero ? 4.4 : 3.5];
// Lo que cambia la capa fija. Dos cajas con la misma firma comparten dibujo.
J.firmaCaja = (k) => k.especie[0] + ['palanca', 'comedero', 'insonora', 'luz', 'altavoz', 'pulsador', 'disco2', 'bebedero', 'registrador', 'rejilla', 'golpeador', 'sensor'].map((a) => (k.ap[a] ? 1 : 0)).join('');

J.capaFija = (g, k) => {
  const { W, D, H } = J.CAJA, { ap } = k, ave = k.especie === 'paloma';
  if (g.se > 0.2) g.b.sombra(g, [[-0.5, -0.1], [W + 0.7, -0.1], [W + 0.7, D + 0.6], [-0.5, D + 0.6]].map((p) => g.P(...p, -0.5)));
  if (ap.insonora) g.caja(-0.3, -0.55, -0.5, W + 0.6, 0.35, H + 0.9, 'acolchado');
  if (ap.comedero) {
    g.trazo([[-0.75, 1.95, 2.3], [-0.6, 1.95, 1.2], [-0.05, 1.95, 0.5]], 0.2, 'metal', { curva: true });
    g.caja(-1.35, 1.35, 2.3, 1.2, 1.2, 1.5, 'madera');
    g.caja(-0.85, 1.85, 3.8, 0.2, 0.2, 0.2, 'metal');
    g.cara(g.aro(-0.75, 1.95, 4, 0.62), 'laton', 1);       // el disco de madera de Skinner, con bolitas en el borde
    if (g.dir[2] < 0.3) g.trazo([[-1.37, 1.95, 4], [-0.13, 1.95, 4]], 0.09, 'laton');
  } else {
    g.trazo([[-0.55, 1.95, 1.7], [-0.45, 1.95, 1], [-0.05, 1.95, 0.5]], 0.18, 'metal', { curva: true });
    g.caja(-0.85, 1.65, 1.7, 0.6, 0.6, 0.35, 'metal');
  }
  g.caja(-0.2, -0.2, -0.5, W + 0.4, D + 0.4, 0.45, ave ? 'baseAve' : 'base');
  g.cara([[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], 'suelo', 1);
  if (g.S > 9 && !ave) for (let x = 0.4; x < W; x += 0.4) g.trazo([[x, 0, 0.02], [x, D, 0.02]], 0.05, ap.rejilla ? 'luz' : 'varilla', { fino: true });
  g.cara([[0, 0, 0], [W, 0, 0], [W, 0, H], [0, 0, H]], 'pared', 0.96);
  g.caja(-0.14, 0, 0, 0.14, D, H, 'panel');
  // Colgado de las paredes: siempre queda detrás del animal.
  g.caja(0, 1.55, 0.22, 0.55, 0.8, 0.2, 'metal');
  if (ap.palanca && !ave) g.cara(g.aro(0.01, 3.05, 1, 0.26, 'yz', 12), 'metal', 0.8);
  if (ap.golpeador) g.caja(0, 2.72, 0.42, 0.2, 0.66, 0.22, 'rojo');
  if (ap.pulsador) g.caja(0, 0.6, 0.55, 0.14, 0.6, 0.6, 'metal');
  if (ap.luz) g.caja(0, 2.85, 2.25, 0.12, 0.4, 0.4, 'metal');
  if (ap.altavoz) { g.caja(0, 1.5, 2.05, 0.12, 0.9, 0.8, 'madera'); for (const z of [2.25, 2.45, 2.65]) g.trazo([[0.13, 1.62, z], [0.13, 2.28, z]], 0.06, 'hueco', { fino: true }); }
  if (ap.sensor) { const [x, y, z] = J.LENTE; g.caja(x - 0.1, 0, z - 0.1, 0.2, 0.2, 0.2, 'laton'); g.caja(x - 0.3, 0.16, z - 0.21, 0.6, y - 0.18, 0.42, 'metal'); g.cara(g.aro(x - 0.06, y, z - 0.01, 0.16, 'xz', 14), 'hueco', 1); }
  if (ap.bebedero) { g.caja(2.3, 0.02, 1.55, 0.5, 0.42, 1.15, 'agua'); g.trazo([[2.55, 0.25, 1.55], [2.55, 0.42, 1]], 0.1, 'metal'); }
};

// Lo que hay en los estantes que todavía no tienen caja.
J.trasto = (g, n) => {
  const S = -0.5, frasco = (x, y, r, h, col) => { g.bulto([[x, y, S + r, r], [x, y, S + r * 1.25, r * 0.97], [x, y, S + r * 1.6, r * 0.8]], col); g.caja(x - r * 0.42, y - r * 0.42, S + r * 2.3, r * 0.84, r * 0.84, h * 0.2, 'madera'); };
  if (n === 0) { [['rojo', 0, 2.5], ['verde', 0.12, 2.3], ['laton', -0.08, 2.6]].forEach(([col, d, l], i) => g.caja(0.6 + d, 1, S + i * 0.34, l, 1.6, 0.3, col)); frasco(4.5, 1.8, 0.5, 1.7, 'agua'); }
  else if (n === 1) { g.caja(0.4, 0.8, S, 2.4, 2, 1.5, 'madera'); g.caja(0.3, 0.7, S + 1.5, 2.6, 2.2, 0.14, 'madera'); g.caja(3.6, 1, S, 1.7, 1.5, 0.95, 'metal'); g.trazo([[3.9, 2.5, S + 0.95], [4.45, 2.5, S + 1.35], [5, 2.5, S + 0.95]], 0.1, 'laton', { curva: true }); }
  else { frasco(1.1, 1.6, 0.42, 1.4, 'pellet'); frasco(2.3, 1.7, 0.5, 1.8, 'canica'); g.caja(3.6, 1, S, 2, 1.5, 0.28, 'baseAve'); g.caja(3.7, 1.05, S + 0.28, 1.8, 1.4, 0.24, 'laton'); }
};

// Contorno de un solo color: se dibuja el animal aparte, se tiñe entero y se estampa alrededor, por detrás del bueno.
J.contornea = (g, [x, y], dibuja) => {
  const c = g.c, e = c.getTransform().a, R = g.S * 3, L = Math.ceil(R * 2 * e), q = (J.hojaContorno ||= J.lienzo(L, L)); if (q.width !== L) q.width = q.height = L;
  const o = q.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, L, L);
  const h = Object.create(g); h.c = o; o.setTransform(e, 0, 0, e, (R - x) * e, (R - y) * e); dibuja(h);
  o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-in'; o.fillStyle = '#ffcf1a'; o.fillRect(0, 0, L, L);
  const a = Math.max(2.4, g.S * 0.085); for (let i = 0; i < 14; i++) c.drawImage(q, x - R + Math.cos((i / 14) * J.TAU) * a, y - R + Math.sin((i / 14) * J.TAU) * a, L / e, L / e);
};

J.capaViva = (g, k, t, { zona = false, contorno = false, cristal = true } = {}) => {
  const { W, D, H } = J.CAJA, { ap } = k, ave = k.especie === 'paloma', cosas = [], pon = (x, y, f) => cosas.push([g.hondo(x, y), f]);
  if (ap.comedero && !k.vacio) g.aro(-0.75, 1.95, 4.05, 0.45, 'xy', 8, k.disco).forEach((p, i) => i && g.bulto([[...p, 0.075]], 'pellet', { liso: true }));
  // En la bandeja está hasta que la coge. Al caer, baja por el tubo.
  if (k.cae > 0 && k.comida > 0) { const u = k.cae / 0.3; g.bulto([[0.2 - u * 0.12, 1.95, 0.5 + u * u * 0.75, 0.085]], 'pellet', { menudo: true }); }
  for (let i = 0; i < Math.min(k.comida - (k.cae > 0 ? 1 : 0), 5); i++) g.bulto([[0.2 + (i % 2) * 0.17, 1.75 + i * 0.11, 0.5, 0.085]], 'pellet', { menudo: true });

  if (k.chispa > 0) for (let i = 0; i < 4; i++) g.trazo([0, 1, 2, 3, 4, 5].map((j) => [0.5 + j, 0.7 + i + (j % 2) * 0.35, 0.05]), 0.08, 'luz');
  if (zona && k.radio) {                         // zona del suelo que se premia mientras aprende a acercarse
    const P = k.sitio, si = k.ahora;
    g.trazo(g.aro(P.x, P.y, 0.04, k.radio, 'xy', 30).map(([x, y, z]) => [J.limita(x, 0.08, W - 0.1), J.limita(y, 0.08, D - 0.08), z]), si ? 0.12 : 0.08, si ? 'zonaSi' : 'zona', { cerrado: true });
  }
  if (ap.palanca && !ave) {
    const z = 0.98 - (k.palancaBaja > 0 ? 0.16 : 0) + (k.golpe > 0 ? 0.3 : 0);
    g.trazo([[0, 3.05, 1], [0.6, 3.05, z]], 0.13, 'laton'); g.trazo([[0.6, 2.75, z], [0.6, 3.35, z]], 0.17, 'laton');
  }
  const disco = (y, on, col) => { if (on) { const p = g.P(0.1, y, 1.5); g.b.halo(g, p[0], p[1], g.S * 1.1); } g.cara(g.aro(0.06, y, 1.5, 0.3, 'yz', 14), 'metal', 0.8); g.cara(g.aro(0.1, y, 1.5, 0.22, 'yz', 14), on ? 'luz' : col, 1); };
  if (ave) { disco(3.05, k.discoOn || k.palancaBaja > 0, 'rojo'); if (ap.disco2) disco(0.9, k.pulsadorBaja > 0, 'verde'); }
  if (ap.pulsador) g.cara(g.aro(0.16, 0.9, 0.85, 0.2, 'yz', 12), k.pulsadorBaja > 0 ? 'luz' : 'rojo', 1);
  if (ap.luz) { const p = g.P(0.2, 3.05, 2.45); if (k.luzOn) g.b.halo(g, p[0], p[1], g.S * 1.7); g.bulto([[0.2, 3.05, 2.45, 0.19]], k.luzOn ? 'luz' : 'luzOff', { menudo: true }); }
  if (k.tono) for (const r of [0.5, 0.8, 1.1]) { const q = r + ((t * 1.4) % 0.3); g.trazo([-0.7, -0.35, 0, 0.35, 0.7].map((a) => [0.2 + Math.cos(a) * q, 1.95 + Math.sin(a) * q, 2.45]), 0.05, 'zona'); }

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
  if (ap.canica) {
    pon(5.35, 2.6, () => {
      g.caja(5.3, 2.5, 0, 0.16, 0.16, 1.9, 'madera'); g.trazo([[5.35, 2.58, 1.85], [5.0, 2.58, 1.85], [5.0, 2.58, k.canicaEn === 'cuerda' ? 0.95 : 0.75]], 0.06, 'hueco');
      if (k.canicaEn === 'cuerda') g.bulto([[5.38, 2.58, 2.0, 0.13]], 'canica', { menudo: true });
      if (k.canicaEn === 'suelo') g.bulto([[5.3, 3.12, 0.13, 0.13]], 'canica', { menudo: true });
    });
    pon(4.1, 3.72, () => { g.caja(3.95, 3.52, 0, 0.4, 0.4, 0.7, 'metal'); g.cara(g.aro(4.15, 3.72, 0.71, 0.13), 'hueco', 1); if (k.canicaEn === 'tubo') g.bulto([[4.15, 3.72, 0.8, 0.11]], 'canica', { menudo: true }); });
  }
  const r = k.rata; r.canica = k.canicaEn === 'boca'; if (!ave) r.manto ||= J.manto(k.animal);
  const salto = k.chispa > 0 ? Math.sin((1 - k.chispa / 0.35) * Math.PI) * 0.35 : 0;
  if (!k.sinRata) pon(r.x, r.y, () => {
    const animal = (q) => (ave ? J.dibujaPaloma : J.dibujaRata)(q, salto ? { ...r, z: (r.z || 0) + salto } : r, t);
    if (contorno) J.contornea(g, g.P(r.x, r.y, 0.5), animal); animal(g);
  });
  cosas.sort((a, b) => a[0] - b[0]).forEach((v) => v[1]());
  const ve = k.visto && k.t - k.visto.t < 0.6;       // el sensor acaba de ver lo que esperaba
  if (ap.sensor) {
    const [x, y, z] = J.LENTE; g.bulto([[x + 0.2, y, z + 0.11, 0.055]], ve ? 'luz' : 'rojo', { menudo: true });
    if (ve) { const p = g.P(x, y, z); g.b.halo(g, p[0], p[1], g.S * 0.9); g.trazo(g.aro(r.x, r.y, 0.05, 0.85, 'xy', 24).map(([a, b, c]) => [J.limita(a, 0.08, W - 0.1), J.limita(b, 0.08, D - 0.08), c]), 0.07, 'luz', { cerrado: true }); }
  }

  // Lo que queda delante: cristales y marco.
  if (!cristal) return;
  g.vidrio([[0, D, 0], [W, D, 0], [W, D, H], [0, D, H]]);
  if (g.dir[0] > 0.05) g.vidrio([[W, 0, 0], [W, D, 0], [W, D, H], [W, 0, H]]);
  // En isométrica, las aristas que dan a quien mira van finas para no tapar al animal.
  const iso = g.dir[0] > 0.05;
  g.trazo([[W, 0, H], [0, 0, H], [0, D, H]], 0.09, 'marco');
  g.trazo([[0, D, H], [W, D, H], [W, 0, H]], iso ? 0.045 : 0.09, 'marco', { fino: iso });
  for (const [x, y] of [[W, 0], [W, D], [0, D]]) g.trazo([[x, y, 0], [x, y, H]], iso && x && y ? 0.04 : 0.09, 'marco', { fino: iso && x && y });
};
