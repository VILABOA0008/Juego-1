// Las láminas: una escena para cada investigación y cada cosa de la Tienda, dibujada con el mismo trazo, las mismas piezas y las
// mismas ratas que el juego. Se ven de fondo en el árbol, en las listas y arriba de cada ficha. Se pintan una vez y se guardan.
{
  const { PI } = Math, nada = () => {}, lab = { ap: {}, gastaBolita: () => true, respuesta: nada, corre: nada, traga: nada, canica: nada, avisa: nada, sensor: nada, aprendido: nada };
  // Ratas fijas, para que cada una salga siempre igual.
  const RATAS = { capucha: ['Plinio', 0], parda: ['Canela', 1], gris: ['Tuerca', 2], blanca: ['Ada', 0], paloma: ['Blanca', 1], paloma0: ['Zurita', 0] };
  const rata = (x, y, ang, o = {}) => ({ i: RATAS[o.es || 'capucha'][1], x, y, z: 0, ang, alza: 0, pico: 0, fase: 0.8, anda: false, mueve: true, gesto: null, v: 0, dobla: 0, mira: 0, tMira: 0, manto: J.manto({ nombre: RATAS[o.es || 'capucha'][0], pelo: RATAS[o.es || 'capucha'][1] }), ...o });
  const caja = (ap, r, o = {}) => { const k = new J.Caja(lab, 0, o.especie || 'rata', { nombre: 'Plinio', rasgo: 'curiosa', pelo: 0, aprende: 1 }); Object.assign(k, o); k.ap = ap; k.disco = 0.4; if (r) k.rata = r; else k.sinRata = true; return k; };
  const P = { palanca: 1, comedero: 1 };

  // ---- Piezas sueltas ----
  const reloj = (g, y, z, r, a = -0.4, b = 1.9) => { const p = (q, l) => [0.1, y + Math.sin(q) * r * l, z + Math.cos(q) * r * l]; g.cara(g.aro(0.05, y, z, r, 'yz', 26), 'pellet', 1); g.trazo(g.aro(0.06, y, z, r, 'yz', 26), 0.1, 'laton', { cerrado: true }); for (let i = 0; i < 12; i++) g.trazo([p((i * PI) / 6, 0.78), p((i * PI) / 6, 0.9)], 0.03, 'hueco'); g.trazo([p(0, 0), p(a, 0.5)], 0.08, 'hueco'); g.trazo([p(0, 0), p(b, 0.74)], 0.06, 'rojo'); };
  const bola = (g, x, y, z, r = 0.15, col = 'pellet') => g.bulto([[x, y, z, r]], col, { menudo: true });
  const monton = (g, x, y, z, n, r = 0.14) => { const l = []; for (let f = 0, q = n; q > 0 && f < 5; f++, q--) for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) l.push([x + (i - (q - 1) / 2) * r * 2, y + (j - (q - 1) / 2) * r * 2, z + r + f * r * 1.5]); l.sort((a, b) => a[2] - b[2] || g.hondo(a[0], a[1]) - g.hondo(b[0], b[1])).forEach((p) => bola(g, ...p, r)); };
  const ondas = (g, y, z, l = [0.6, 1, 1.4], x = 0.25) => { for (const r of l) g.trazo([-0.8, -0.4, 0, 0.4, 0.8].map((a) => [x + Math.cos(a) * r, y + Math.sin(a) * r, z]), 0.08, 'zona', { curva: true }); };
  const rayo = (g, x, y, z, s = 1) => g.trazo([[x, y, z + 0.9 * s], [x + 0.18 * s, y - 0.18 * s, z + 0.45 * s], [x - 0.1 * s, y + 0.1 * s, z + 0.4 * s], [x + 0.1 * s, y - 0.1 * s, z]], 0.11 * s, 'luz');
  // Flecha que da una vuelta en el suelo
  const giro = (g, x, y, r, a0 = 0.3, a1 = 5.2, col = 'zonaSi') => { const p = (a, q = r) => [x + Math.cos(a) * q, y + Math.sin(a) * q, 0.05], n = 22; g.trazo(Array.from({ length: n + 1 }, (_, i) => p(a0 + ((a1 - a0) * i) / n)), 0.11, col); g.trazo([p(a1 - 0.32, r * 1.24), p(a1 + 0.05), p(a1 - 0.36, r * 0.78)], 0.11, col); };
  const sombra = (g, x0, y0, x1, y1, z = 0) => g.b.sombra(g, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map((p) => g.P(...p, z)));
  // Papel del registrador, con su curva y la pluma
  const papel = (g, f, control) => {
    sombra(g, 0.2, 0.5, 5.4, 4.2, -0.2); g.caja(0, 0.4, -0.2, 5, 3.3, 0.35, 'madera'); g.cara([[0.25, 0.6, 0.18], [4.75, 0.6, 0.18], [4.75, 3.5, 0.18], [0.25, 3.5, 0.18]], 'pellet', 1);
    for (let i = 1; i < 6; i++) g.trazo([[0.25 + i * 0.75, 0.62, 0.19], [0.25 + i * 0.75, 3.48, 0.19]], 0.02, 'agua', { fino: true });
    const l = (h, col, w) => { const p = []; for (let i = 0; i <= 16; i++) { const x = i / 16; if (i) p.push([0.4 + x * 3.7, 3.3 - h((i - 1) / 16) * 2.5, 0.2]); p.push([0.4 + x * 3.7, 3.3 - h(x) * 2.5, 0.2]); } g.trazo(p, w, col); return p[p.length - 1]; };
    if (control) l(control, 'canica', 0.09); const [x, y] = l(f, 'rojo', 0.1);
    g.trazo([[x, y, 0.24], [x + 0.35, y - 0.3, 0.9], [5.5, 0.1, 1]], 0.13, 'laton'); g.caja(5.2, -0.3, -0.2, 0.7, 0.7, 1.3, 'metal');
  };
  const dado = (g, x, y, z, s) => { g.caja(x, y, z, s, s, s, 'rojo'); const q = s / 2, m = s * 0.27, pt = (a) => g.bulto([[...a, s * 0.085]], 'pellet', { liso: true }); pt([x + q, y + q, z + s]); for (const d of [-m, 0, m]) pt([x + s, y + q + d, z + q - d]); for (const a of [-m, m]) for (const b of [-m, m]) pt([x + q + a, y + s, z + q + b]); pt([x + q, y + s, z + q]); };
  const arena = (g, x, y, r, h) => { g.cara(g.aro(x, y, 0.1, r * 1.15), 'madera', 0.8); const m = h / 2 + 0.1; g.bulto([[x, y, 0.1 + r * 0.9, r * 0.92], [x, y, m, r * 0.2], [x, y, h + 0.1 - r * 0.9, r * 0.92]], 'agua'); g.bulto([[x, y, 0.1 + r * 0.55, r * 0.6], [x, y, 0.1 + r * 0.95, r * 0.3]], 'laton', { liso: true }); g.trazo([[x, y, m], [x, y, 0.5]], 0.04, 'laton'); g.cara(g.aro(x, y, h + 0.12, r * 1.15), 'madera', 1); for (const a of [0.2, 2.3, 4.4]) g.trazo([[x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 1.1, 0.1], [x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 1.1, h + 0.1]], 0.1, 'madera'); };
  const palotes = (g, y, z, n, s = 0.34) => { for (let i = 0; i < n; i++) { const a = y + Math.floor(i / 5) * s * 3.4, j = i % 5; g.trazo(j < 4 ? [[0.03, a + j * s * 0.62, z], [0.03, a + j * s * 0.62, z + s * 2]] : [[0.03, a - s * 0.4, z + s * 1.6], [0.03, a + s * 2.3, z + s * 0.4]], 0.09, 'rojo'); } };
  const cartel = (g, txt, x, y, z, col = 'pellet') => { const c = g.c, w = 0.28 * txt.length + 0.4, p = [[x, y, z], [x + w * 0.7, y - w * 0.7, z], [x + w * 0.7, y - w * 0.7, z + 0.75], [x, y, z + 0.75]]; g.cara(p, col, 1); const [a, b] = [g.P(...p[0]), g.P(...p[2])]; c.fillStyle = g.pal.tinta || g.pal.texto; c.font = `700 ${g.S * 0.5}px ${J.LETRA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + g.S * 0.03); c.textBaseline = 'alphabetic'; };
  const juguetes = (g, antes) => { if (antes) { g.prisma([[0.5, 0.3], [2.5, 0.3], [2.5, 1.2], [0.5, 1.2]], 0, 0.14, 'verde'); g.cara([[2.5, 0.35, 0.14], [2.5, 1.2, 0.14], [0.6, 1.2, 1.5], [0.6, 0.35, 1.5]], 'laton', 1); g.caja(0.4, 0.35, 0.1, 0.25, 0.85, 1.4, 'madera'); g.trazo([[4.2, 0.1, 3.2], [4.2, 0.5, 1.5]], 0.07, 'marco'); g.trazo([[5.2, 0.1, 3.2], [5.2, 0.5, 1.5]], 0.07, 'marco'); g.caja(4, 0.3, 1.4, 1.4, 0.45, 0.14, 'rojo'); } else { bola(g, 1.5, 3.5, 0.42, 0.42, 'rojo'); bola(g, 2.3, 3.9, 0.26, 0.26, 'canica'); } };
  const estante = (g, l, filas = 2) => { for (let f = 0; f < filas; f++) { l.forEach((k, i) => { const h = Object.create(g); h.ox = g.ox + i * 8.7 * g.S; h.oy = g.oy + f * 6.2 * g.S; J.capaFija(h, k); J.capaViva(h, k, 0.6); const [x, y] = h.P(-1.9, 0, -0.5), e = h.P(6.9, 0, -0.5)[0]; h.b.cara(h, [[x, y + g.S * 0.1], [e, y + g.S * 0.1], [e, y + g.S * 0.36], [x, y + g.S * 0.36]], 'estante', 1, {}); }); } };

  // ---- Escenas: [tamaño, punto que se mira, qué se dibuja]. Con "lado", vista de perfil ----
  // dentro(caja, qué va detrás de la rata, qué va delante)
  const dentro = (k, detras, delante, o = {}) => (g) => { J.capaFija(g, k); detras?.(g); J.capaViva(g, k, 0.6, { cristal: false, ...o }); delante?.(g); };
  const suelto = (f) => (g) => f(g);
  const aprieta = (o = {}) => rata(1.14, 3.05, PI, { gesto: 'aprieta', alza: 0.62, pico: 1, ...o }), PAL = [1, 2.75, 0.85], COM = [0.6, 2.1, 0.9];
  const comiendo = (o = {}) => rata(1.5, 2.2, 2.3, { gesto: 'come', alza: 0.42, ...o });
  J.LAMINAS = {
    moldeamiento: [0.27, [1.5, 2.1, 0.7], dentro(caja({}, rata(2, 2.15, PI)), (g) => { for (const [r, c] of [[1.75, 'zona'], [1, 'zonaSi']]) g.trazo(g.aro(1.32, 1.95, 0.04, r, 'xy', 34).map(([x, y, z]) => [Math.max(0.08, x), y, z]), 0.1, c, { cerrado: true }); bola(g, 0.3, 1.95, 0.5, 0.14); })],
    efecto: [0.3, PAL, dentro(caja(P, aprieta(), { palancaBaja: 1, comida: 3 }))],
    registro: [0.24, [2.9, 1.9, 0.2], suelto((g) => papel(g, (x) => x ** 1.15))],
    otras: [0.27, [2.4, 2.4, 0.8], dentro(caja({}, rata(2.4, 2.5, 0.9, { alza: 1, es: 'parda' })), (g) => giro(g, 2.3, 2.4, 1.35))],
    sensores: [0.2, [3.2, 1.7, 1.25], dentro(caja({ ...P, sensor: 1 }, rata(3.3, 2.5, 0.4, { dobla: 0.9 }), { visto: { t: 0 } }), (g) => giro(g, 3.3, 2.5, 1.2))],
    aseo: [0.42, [2.6, 2.6, 0.62], dentro(caja({}, rata(2.6, 2.6, 2.3, { gesto: 'cara', alza: 0.33 })))],
    extincion: [0.28, [1.5, 2.5, 0.8], dentro(caja(P, rata(2.6, 3, 0.5, { es: 'gris' }), { vacio: true }), (g) => { g.trazo([[0.1, 1.55, 1.2], [0.1, 2.35, 1.9]], 0.12, 'rojo'); g.trazo([[0.1, 2.35, 1.2], [0.1, 1.55, 1.9]], 0.12, 'rojo'); })],
    reaprender: [0.3, PAL, dentro(caja(P, rata(1.7, 3.05, PI, { es: 'gris', anda: true }), { comida: 2 }), (g) => giro(g, 1.9, 2.6, 1.5, 1, 4.6))],
    intervalo: [0.23, [0.9, 2.5, 1.5], dentro(caja({ palanca: 1 }, rata(1.6, 2.9, PI, { alza: 0.3, es: 'parda' })), (g) => reloj(g, 1.5, 2.1, 0.85))],
    supersticion: [0.29, [2.6, 2.4, 0.9], dentro(caja({}, rata(2.5, 2.5, 0.2, { dobla: 1 })), (g) => giro(g, 2.5, 2.5, 1.3, 0.2, 5.6), (g) => { bola(g, 3.5, 1.6, 2.1, 0.17); bola(g, 3.1, 1.3, 1.5, 0.17); })],
    razon: [0.28, [1, 2.5, 1.2], dentro(caja({ palanca: 1 }, aprieta({ es: 'parda' }), { palancaBaja: 1 }), (g) => palotes(g, 0.9, 1.75, 10))],
    gratis: [0.28, [1.7, 2.3, 1], dentro(caja(P, comiendo({ es: 'blanca' }), { comida: 5 }), null, (g) => { for (const [x, y, z] of [[1, 1.7, 2.1], [1.9, 1.4, 1.7], [2.4, 2.1, 2.3], [2.8, 2.9, 1.5]]) bola(g, x, y, z, 0.16); })],
    control: [0.24, [2.9, 1.9, 0.2], suelto((g) => papel(g, (x) => x ** 1.1, (x) => x * 0.14))],
    discriminacion: [0.28, [0.8, 2.7, 1.5], dentro(caja({ palanca: 1, luz: 1 }, aprieta({ es: 'blanca' }), { palancaBaja: 1, luzOn: true }))],
    click: [0.27, [1.2, 2.3, 0.95], dentro(caja({ comedero: 1 }, rata(1.9, 2.3, PI, { alza: 0.25, es: 'parda' }), { vacio: true }), null, (g) => ondas(g, 1.95, 1.3))],
    variables: [0.28, [2.4, 2.6, 0.7], dentro(caja({}, rata(1.5, 2, 0.5, { es: 'capucha', alza: 0.2 })), null, (g) => { dado(g, 2.8, 2.6, 0, 0.95); dado(g, 1.9, 3.5, 0, 0.7); })],
    castigo: [0.3, [1, 2.8, 1], dentro(caja({ palanca: 1, golpeador: 1 }, rata(1.9, 3.1, PI, { alza: 0.75, es: 'gris', z: 0.25 }), { golpe: 1 }), null, (g) => { for (const a of [-0.9, -0.3, 0.3, 0.9]) g.trazo([[0.7, 3.05 + Math.sin(a) * 0.5, 1.45 + Math.cos(a) * 0.35], [0.7, 3.05 + Math.sin(a) * 0.95, 1.45 + Math.cos(a) * 0.75]], 0.09, 'luz'); })],
    bateria: [0.1, [7, 0, -0.9], suelto((g) => estante(g, [0, 1, 2].map((i) => caja(P, rata(2 + i, 2, i % 2 ? PI : 0, { es: ['capucha', 'parda', 'gris'][i] })))), 2), { lado: true }],
    rueda: [0.27, [4.3, 0.8, 1.4], dentro(caja({ rueda: 1 }, rata(4.5, 0.64, 0, { anda: true, v: 2, z: 0.13, es: 'parda' })))],
    herencia: [0.3, [2.6, 2.3, 0.5], dentro(caja({}, rata(1.9, 1.7, 0.6, { es: 'parda' })), null, (g) => { J.dibujaRata(g, rata(3.3, 1.6, 0.75, { es: 'capucha' }), 0.6); const h = Object.create(g); h.S = g.S * 0.5; for (const [x, y, e] of [[2.1, 3.3, 'parda'], [3.05, 3.1, 'capucha'], [2.9, 3.9, 'blanca']]) { const a = g.P(x, y, 0), r = rata(3, 2, 0.5, { es: e }); h.ox = h.oy = 0; h.k = g.k * 0.7; const b = h.P(3, 2, 0); h.ox = a[0] - b[0]; h.oy = a[1] - b[1]; J.dibujaRata(h, r, 0.6); } })],
    ambiente: [0.22, [2.9, 1.9, 1.1], dentro(caja({}, rata(3.3, 2.5, 0.7, { es: 'gris', alza: 0.5 })), (g) => juguetes(g, true), (g) => juguetes(g, false))],
    etiqueta: [0.27, [2.6, 2.4, 0.9], dentro(caja({}, rata(2.5, 3, 0.75, { es: 'parda' })), (g) => { cartel(g, 'lista', 0.6, 2.4, 1.5, 'verde'); cartel(g, 'torpe', 2.6, 1.9, 1.7, 'rojo'); })],
    polidipsia: [0.29, [2.6, 1, 1.1], dentro(caja({ bebedero: 1 }, rata(2.55, 1.25, -PI / 2, { alza: 0.45, es: 'parda' })), (g) => { g.cara(g.aro(3.4, 1.5, 0.03, 0.55), 'agua', 1); }, (g) => { for (const [x, z] of [[2.95, 1.1], [3.25, 0.7], [3.1, 0.35]]) bola(g, x, 1, z, 0.1, 'agua'); })],
    drl: [0.28, [1.9, 2.4, 0.8], dentro(caja({ palanca: 1 }, rata(1.6, 2.6, 2.3, { gesto: 'patas', alza: 0.33, es: 'blanca' })), null, (g) => arena(g, 2.9, 2.2, 0.55, 2))],
    razonprog: [0.24, [2.4, 2.1, 0.9], dentro(caja({}, rata(4.5, 3.2, PI, { es: 'gris', alza: 0.25 })), (g) => { [0.35, 0.75, 1.3, 2].forEach((h, i) => { g.caja(3.2 - i * 0.85, 1.3, 0, 0.85, 1.2, h, ['verde', 'laton', 'madera', 'rojo'][i]); }); bola(g, 1.05, 1.9, 2.2, 0.2); }, null)],
    ansiedad: [0.28, [1.2, 2.3, 1.3], dentro(caja({ altavoz: 1, rejilla: 1 }, rata(2.3, 2.6, 0.4, { gesto: 'suelo', es: 'blanca' })), null, (g) => ondas(g, 1.95, 2.45))],
    evitacion: [0.28, [1.4, 2.7, 0.8], dentro(caja({ palanca: 1, rejilla: 1 }, aprieta({ es: 'gris' }), { palancaBaja: 1 }), null, (g) => { rayo(g, 3, 2.2, 0.05, 1.1); rayo(g, 2.6, 3.4, 0.05, 0.9); rayo(g, 2.2, 1.2, 0.05, 0.9); })],
    cadena: [0.27, [4.3, 3, 0.8], dentro(caja({ canica: 1 }, rata(3.1, 3.5, 0, { es: 'parda', canica: true }), { canicaEn: 'boca' }))],
    deriva: [0.42, [2.9, 2.6, 0.62], dentro(caja({}, rata(2.7, 2.6, 0.6, { gesto: 'suelo', es: 'gris' }), { canicaEn: 'boca' }))],
    palomar: [0.33, [2.5, 2.3, 0.8], dentro(caja({}, rata(1.9, 2.3, 0.5, { es: 'paloma0' }), { especie: 'paloma' }), null, (g) => { J.dibujaPaloma(g, rata(3.1, 2.9, 2.6, { es: 'paloma' }), 0.6); for (const [x, y] of [[2.1, 3.3], [2.4, 3.5], [1.9, 3.6], [2.6, 3.2]]) bola(g, x, y, 0.06, 0.07, 'laton'); })],
    automoldeo: [0.32, [0.9, 2.8, 1], dentro(caja({ palanca: 1 }, rata(1, 3.05, PI, { es: 'paloma0', gesto: 'aprieta', pico: 1 }), { especie: 'paloma', discoOn: true }))],
    eleccion: [0.27, [0.9, 2.1, 1], dentro(caja({ palanca: 1, disco2: 1 }, rata(1.8, 2, PI, { es: 'paloma' }), { especie: 'paloma' }), null, (g) => { monton(g, 0.9, 3.3, 0, 3, 0.1); bola(g, 0.7, 0.9, 0.1, 0.1); })],
    espejo: [0.62, [2.95, 2.95, 0.6], dentro(caja({}, rata(2.5, 2.5, PI / 4, { alza: 0.12 })))],
    // ---- La Tienda ----
    palanca: [0.48, [0.5, 2.85, 0.95], dentro(caja({ palanca: 1 }, null))],
    comedero: [0.24, [-0.3, 2, 2.4], dentro(caja({ comedero: 1 }, null, { comida: 4 }))],
    sensor: [0.42, [3.3, 0.9, 2.6], dentro(caja({ sensor: 1 }, null, { visto: { t: 0 } }))],
    insonora: [0.15, [2.8, 2, 1.5], dentro(caja({ ...P, insonora: 1 }, rata(3, 2.6, 0.6)))],
    luz: [0.4, [0.4, 2.9, 2.2], dentro(caja({ palanca: 1, luz: 1 }, null, { luzOn: true }))],
    golpeador: [0.42, [0.5, 2.9, 0.95], dentro(caja({ palanca: 1, golpeador: 1 }, null, { golpe: 1 }), null, (g) => { for (const a of [-0.9, -0.3, 0.3, 0.9]) g.trazo([[0.7, 3.05 + Math.sin(a) * 0.45, 1.5 + Math.cos(a) * 0.3], [0.7, 3.05 + Math.sin(a) * 0.8, 1.5 + Math.cos(a) * 0.6]], 0.07, 'luz'); })],
    altavoz: [0.4, [0.5, 2, 2.1], dentro(caja({ altavoz: 1 }, null), null, (g) => ondas(g, 1.95, 2.4))],
    rejilla: [0.3, [2.6, 2.6, 0.5], dentro(caja({ rejilla: 1 }, null), null, (g) => { rayo(g, 2, 2, 0.05, 1.3); rayo(g, 3.2, 2.5, 0.05, 1.5); rayo(g, 2.8, 3.7, 0.05, 1.1); })],
    bebedero: [0.38, [2.6, 0.5, 1.6], dentro(caja({ bebedero: 1 }, null), null, (g) => bola(g, 2.55, 0.45, 0.75, 0.09, 'agua'))],
    canica: [0.27, [4.7, 3, 0.9], dentro(caja({ canica: 1 }, null))],
    disco2: [0.32, [0.3, 2, 1.4], dentro(caja({ palanca: 1, disco2: 1 }, null, { especie: 'paloma', discoOn: true }))],
    caja: [0.145, [2.5, 2, 1.5], dentro(caja(P, rata(3, 2.8, 0.6, { es: 'parda' }), { comida: 2 }), null, null, { cristal: true })],
    cajaControl: [0.145, [2.5, 2, 1.5], dentro(caja(P, rata(3.6, 2.8, 0.5, { es: 'gris' }), { vacio: true }), null, (g) => cartel(g, 'control', 2.5, 4.5, 0.9, 'canica'), { cristal: true })],
    cajaPaloma: [0.145, [2.5, 2, 1.5], dentro(caja(P, rata(2.8, 2.6, 0.6, { es: 'paloma0' }), { especie: 'paloma' }), null, null, { cristal: true })],
    molde: [0.27, [2, 1.5, 0.3], suelto((g) => { sombra(g, 0.1, 0.2, 4.4, 3.4); g.caja(0, 0, 0, 4, 3, 0.45, 'madera'); for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { g.cara(g.aro(0.6 + x * 0.94, 0.55 + y * 0.95, 0.46, 0.36), 'hueco', 1); bola(g, 0.6 + x * 0.94, 0.55 + y * 0.95, 0.56, 0.29); } })],
    rodillo: [0.27, [2, 1.5, 0.5], suelto((g) => { sombra(g, 0.1, 0.2, 4.4, 3.4); g.caja(0, 0, 0, 4, 3, 0.3, 'madera'); for (let x = 0.35; x < 4; x += 0.42) g.trazo([[x, 0.15, 0.31], [x, 2.85, 0.31]], 0.09, 'laton'); g.trazo([[0.4, 2.1, 0.55], [3.6, 2.1, 0.55]], 0.3, 'pellet'); g.trazo([[-0.5, 0.9, 0.75], [4.5, 0.9, 0.75]], 0.16, 'metal'); g.trazo([[0.3, 0.9, 0.75], [3.7, 0.9, 0.75]], 0.62, 'madera'); })],
    prensa: [0.21, [1.7, 1.3, 1.7], suelto((g) => { sombra(g, 0, 0, 4.4, 3.2); g.caja(0, 0, 0, 2, 2, 1.5, 'metal'); g.caja(0.35, 0.35, 1.5, 1.3, 1.3, 0.6, 'laton'); g.prisma([[0.5, 0.5], [1.5, 0.5], [1.5, 1.5], [0.5, 1.5]], 2.1, 0.5, 'metal'); g.cara(g.aro(1, 1, 3.6, 0.95), 'madera', 0.7); g.bulto([[0.7, 1, 3.65, 0.3], [1.3, 1, 3.65, 0.3], [1, 1.35, 3.7, 0.3]], 'pellet'); g.cara([[0.05, 1, 3.6], [1.95, 1, 3.6], [1.4, 1.5, 2.6], [0.6, 1.5, 2.6]], 'metal', 0.85); g.trazo(g.aro(2.06, 1, 0.85, 0.5, 'yz', 18), 0.13, 'rojo', { cerrado: true }); g.trazo([[2.06, 0.55, 0.85], [2.06, 1.45, 0.85]], 0.08, 'metal'); g.trazo([[1, 2, 0.6], [1, 2.5, 0.25]], 0.34, 'laton'); monton(g, 1.1, 2.9, 0, 4, 0.17); })],
    tolva: [0.25, [1.3, 1.3, 1.5], suelto((g) => { sombra(g, 0, 0, 3.2, 3); for (const [x, y] of [[0.2, 0.2], [2.4, 0.2], [0.2, 2.4]]) g.trazo([[x, y, 0], [x, y, 2]], 0.14, 'madera'); g.trazo([[1.3, 1.3, 1.1], [1.3, 1.3, 0.3]], 0.4, 'metal'); g.prisma([[0.1, 0.1], [2.5, 0.1], [2.5, 2.5], [0.1, 2.5]], 1.5, 0.9, 'metal'); monton(g, 1.3, 1.3, 2.25, 5, 0.22); g.trazo([[2.4, 2.4, 0], [2.4, 2.4, 1.6]], 0.14, 'madera'); bola(g, 1.3, 1.5, 0.1, 0.2); })],
    taller: [0.24, [2.1, 1.5, 0.9], suelto((g) => { sombra(g, 0.1, 0.2, 5, 3.3, -0.3); g.caja(0, 0, -0.3, 4.6, 3, 0.35, 'madera'); g.caja(0.3, 0.3, 0.05, 1.3, 1, 1.1, 'rojo'); g.trazo([[0.5, 0.8, 1.15], [0.95, 0.8, 1.55], [1.4, 0.8, 1.15]], 0.12, 'metal', { curva: true }); g.cara(g.aro(3, 1, 0.07, 0.75, 'xy', 24).map(([x, y, z], i) => [3 + (x - 3) * (i % 4 < 2 ? 1 : 0.76), 1 + (y - 1) * (i % 4 < 2 ? 1 : 0.76), z]), 'laton', 1); g.cara(g.aro(3, 1, 0.09, 0.22), 'hueco', 1); g.trazo([[0.7, 2.5, 0.15], [2.6, 2.1, 0.15]], 0.18, 'madera'); g.caja(2.5, 1.85, 0.06, 0.36, 0.8, 0.34, 'metal'); g.trazo([[3.2, 2.6, 0.12], [4.3, 2, 0.12]], 0.1, 'metal'); g.trazo([[3.1, 2.65, 0.14], [3.45, 2.46, 0.14]], 0.24, 'verde'); })],
    clicker: [0.26, [0.2, 2.1, 1.5], dentro(caja({ comedero: 1 }, null, { vacio: true }), null, (g) => ondas(g, 1.95, 1.2, [0.7, 1.15, 1.6]))],
  };
  Object.assign(J.LAMINAS, { cria: J.LAMINAS.herencia, enriquecida: J.LAMINAS.ambiente, auto: J.LAMINAS.automoldeo });

  // Pinta una lámina en un lienzo. cx, cy = dónde queda lo importante, de 0 a 1
  J.pintaLamina = (c, id, w, h, { cx = 0.64, cy = 0.56, est = J.estilo() } = {}) => {
    const [s, m, f, o = {}] = J.LAMINAS[id], g = new J.Camara(c, est, J.VISTAS[o.lado ? 'lateral' : 'iso']); g.S = h * s; g.k = J.limita(g.S / 40, 0.5, 1.6); g.version = 0; g.n = 0;
    const p = g.P(...m); g.ox = w * cx - p[0]; g.oy = h * cy - p[1]; f(g);
  };
  // La imagen para el fondo de un botón. Se hace cuando hace falta, de una en una, para no parar el juego.
  const hechas = new Map(), cola = []; let va = false;
  const sigue = () => {
    const x = cola.shift(); if (!x) { va = false; return; } const [clave, id, est] = x, v = J.lienzo(840, 360), c = v.getContext('2d'); c.scale(3, 3);
    try { J.pintaLamina(c, id, 280, 120, { est }); } catch (e) { J.fallo?.(e, `lámina ${id}`); }
    v.toBlob((b) => { const u = b ? `url(${URL.createObjectURL(b)})` : 'none', l = hechas.get(clave); hechas.set(clave, u); for (const el of l) if (el.dataset.lam === clave) el.style.setProperty('--lam', u); setTimeout(sigue, 12); }, 'image/webp', 0.88);
  };
  J.fondos = (raiz) => raiz.querySelectorAll('[data-fondo]').forEach((el) => J.fondo(el, el.dataset.fondo));
  J.fondo = (el, id) => {
    const est = J.estilo(), clave = `${est.id}-${id}`; if (el.dataset.lam === clave) return; el.dataset.lam = clave; if (!J.LAMINAS[id]) { el.classList.remove('lam'); el.style.removeProperty('--lam'); return; }
    el.classList.add('lam'); const v = hechas.get(clave); if (typeof v === 'string') { el.style.setProperty('--lam', v); return; }
    if (v) v.push(el); else { hechas.set(clave, [el]); cola.push([clave, id, est]); } if (!va) { va = true; setTimeout(sigue, 0); }
  };
}
