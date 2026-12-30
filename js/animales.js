// La rata y la paloma. Se describen una vez en 3D y cada estilo las pinta a su manera desde cualquier cámara.
//
// La rata es una columna de doce puntos, de la cola al hocico, que se dobla de verdad: al erguirse se levanta por el lomo,
// al girar se curva entera y al lavarse agacha la cabeza. Alrededor van la piel, el manto, el pelo y las patas.

// ---- El manto: cada rata tiene el suyo, y sale de su nombre, así que siempre es el mismo ----
// Las zonas se dan sobre la piel: s = a lo largo (0 la cola, 11 el hocico) y f = alrededor (0 el lomo, ±3,14 la tripa).
J.manto = ({ nombre, pelo }) => {
  let h = 7; for (const c of nombre) h = (h * 31 + c.codePointAt(0)) | 0;
  const z = J.azar(h), v = (a, b) => a + z() * (b - a), uno = (l) => l[Math.floor(z() * l.length)], Z = [], pon = (col, tipo, o) => Z.push({ col, tipo, fase: v(0, 6), ...o });
  const m = { base: 'rata' + pelo, zonas: Z, ojo: 'ojo', pelos: Array.from({ length: 150 }, () => [v(0.2, 10), v(-2.3, 2.3), v(0.6, 1.3), v(-0.25, 0.25)]) };
  const manchas = (col, n) => { for (let i = 0; i < n; i++) pon(col, 'mancha', { s: v(1.2, 5.6), f: v(-1.4, 1.4), rs: v(0.5, 1.1), rf: v(0.35, 0.75) }); };
  if (pelo === 0) {
    const tipo = nombre === 'Plinio' ? 'capucha' : uno(['albina', 'capucha', 'capucha', 'raya', 'manchas']), col = nombre === 'Plinio' ? 'negro' : uno(['negro', 'canela', 'gris']);
    if (tipo === 'albina') m.ojo = 'ojoRojo';
    if (tipo === 'capucha' || tipo === 'raya') { pon(col, 'capucha', { s: v(5.2, 6), onda: v(0.25, 0.5) }); pon(col, 'raya', { s0: tipo === 'raya' ? 0.4 : v(0.8, 3), s1: 6.4, ancho: v(0.22, 0.42) }); if (z() < 0.4) manchas(col, 1); }
    if (tipo === 'manchas') { manchas(col, 3 + Math.floor(z() * 3)); pon(col, 'mancha', { s: 7.6, f: v(-0.9, 0.9), rs: 1.3, rf: 0.9 }); }
  } else {
    pon('crema', 'panza', { ancho: v(1.75, 2.15) }); const tipo = uno(['lisa', 'lucero', 'cinta', 'grupa']);
    if (tipo === 'lucero' || z() < 0.3) pon('blanco', 'mancha', { s: 9, f: 0, rs: v(0.9, 1.9), rf: v(0.3, 0.5) });
    if (tipo === 'cinta') pon('blanco', 'cinta', { s0: v(4, 4.6), s1: v(5.3, 6), onda: 0.25 });
    if (tipo === 'grupa') { m.anca = 'blanco'; pon('blanco', 'cinta', { s0: 0, s1: v(2.4, 3.2), onda: 0.4 }); if (z() < 0.5) manchas('blanco', 1); }
    if (tipo === 'lisa') pon(pelo === 1 ? 'pardo' : 'pizarra', 'raya', { s0: 0.3, s1: 8.4, ancho: v(0.35, 0.6) });
  }
  return m;
};
{
  const E = 1.22;
  // ---- La paloma: a = a lo largo del cuerpo, l = hacia un lado, h = altura; pivota sobre las patas ----
  const ejes = (r, bote) => {
    const ux = Math.cos(r.ang), uy = Math.sin(r.ang), p = r.alza * 0.95, cp = Math.cos(p), sp = Math.sin(p), dobla = r.dobla || 0;
    return (a, l, h, R) => {
      if (dobla) { const s = a * a; l += dobla * s * (a > 0 ? 0.92 : 0.4); a -= Math.abs(dobla) * s * a * 0.45; }
      const A = a + 0.4, X = (-0.4 + A * cp - h * sp) * E, Z = (h * cp + A * sp + bote) * E;
      return [r.x + ux * X - uy * l * E, r.y + uy * X + ux * l * E, (r.z || 0) + Z, R && R * E];
    };
  };
  const lados = (g, r) => { const ux = Math.cos(r.ang), uy = Math.sin(r.ang); return [ux * g.dir[0] + uy * g.dir[1], -uy * g.dir[0] + ux * g.dir[1] >= 0 ? 1 : -1]; };
  const punto = (v) => v.slice(0, 3);

  // ---- La rata ----
  // [a, h, r]: posición a lo largo, altura y grosor, de pie sobre las cuatro patas
  const COL = [[-0.74, 0.17, 0.065], [-0.64, 0.215, 0.145], [-0.47, 0.275, 0.215], [-0.25, 0.32, 0.238], [-0.01, 0.31, 0.222], [0.18, 0.275, 0.184], [0.32, 0.272, 0.152], [0.43, 0.298, 0.143], [0.54, 0.298, 0.124], [0.65, 0.265, 0.086], [0.745, 0.233, 0.05], [0.79, 0.222, 0.034]];
  const mas = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], por = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], entre = (a, b, k) => [J.mezcla(a[0], b[0], k), J.mezcla(a[1], b[1], k), J.mezcla(a[2], b[2], k)];
  const suave = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);

  // Postura: cuánto levanta el lomo y el pecho, adónde apunta la cabeza (en radianes) y si va agachada.
  const postura = (r, t) => {
    const z = r.alza, S = (v, a) => Math.sin(t * v) * a;
    switch (r.gesto) {
      case 'suelo': return { lomo: -0.02, pecho: -0.2, cab: -0.42 + S(17, 0.05), giro: 0, cad: 0 };
      case 'coge': return { lomo: 0.04, pecho: 0.06, cab: -0.3 + S(15, 0.05), giro: 0, cad: 0 };
      case 'come': return { lomo: 0.8, pecho: 0.72, cab: -0.72 + S(24, 0.025), giro: 0, cad: -0.03 };
      case 'patas': return { lomo: 0.8, pecho: 0.62, cab: -0.95 + S(16, 0.05), giro: 0, cad: -0.03 };
      case 'cara': return { lomo: 0.85, pecho: 0.72, cab: -0.78 + S(9, 0.12), giro: S(4.5, 0.18), cad: -0.03 };
      case 'cuerpo': return { lomo: 0.55, pecho: 0.3, cab: -0.55 + S(12, 0.1), giro: 1.55, cad: -0.03 };
      case 'aprieta': return { lomo: z * 0.75, pecho: z * 1.05, cab: 0.12 - r.pico * 0.16, giro: 0, cad: z * 0.05 };
      case 'arriba': return { lomo: z * 0.78, pecho: z * 1.02, cab: 1.05 + S(8, 0.08), giro: 0, cad: z * 0.07 };
      default: return { lomo: z * 0.78, pecho: z * 1.06, cab: z > 0.05 ? 0.1 + z * 0.3 + (r.mueve ? S(19, 0.03) : 0) : r.anda ? 0.04 + Math.sin(r.fase * 2) * 0.03 : r.mueve ? 0.08 + S(19, 0.04) : -0.06, giro: 0, cad: z * 0.06 };
    }
  };

  // Coloca la columna y devuelve los puntos de la piel. n = trozos por tramo
  const esqueleto = (r, t, n) => {
    const Q = postura(r, t), P = (r.P ||= { ...Q, paso: 0, t }), k = 1 - Math.exp(-13 * J.limita(t - P.t, 0, 0.12)); P.t = t;
    for (const x in Q) P[x] += (Q[x] - P[x]) * k; P.paso += ((r.anda ? 1 : 0) - P.paso) * k;
    const D = r.dobla || 0, onda = Math.sin(r.fase) * 0.07 * P.paso, bote = Math.abs(Math.sin(r.fase)) * 0.018 * P.paso, m = J.mezcla;
    const cabeceo = [P.lomo * 0.5, P.lomo * 0.75, P.lomo, m(P.lomo, P.pecho, 0.5), P.pecho, m(P.pecho, P.cab, 0.3), m(P.pecho, P.cab, 0.72), P.cab, P.cab, P.cab, P.cab];
    const giro = [[-0.6, 0], [-0.4, 0], [0.05, 0], [0.3, 0.08], [0.55, 0.22], [0.78, 0.45], [0.95, 0.75], [1.05, 1], [1.05, 1], [1.05, 1], [1.05, 1]].map(([a, b], i) => r.ang + D * a + P.giro * b + onda * (i < 3 ? -1 : i > 6 ? 0.2 : 1));
    const L = E * (1 + Math.min(0.08, (r.v || 0) * 0.02)), z0 = r.z || 0, c = COL.map(() => null), pasa = (i) => { const a = COL[i], b = COL[i + 1], da = b[0] - a[0], dh = b[1] - a[1], cp = Math.cos(cabeceo[i]), sp = Math.sin(cabeceo[i]), A = da * cp - dh * sp; return [A * Math.cos(giro[i]) * L, A * Math.sin(giro[i]) * L, (dh * cp + da * sp) * E]; };
    const ux = Math.cos(r.ang), uy = Math.sin(r.ang);
    c[2] = [r.x + ux * COL[2][0] * E, r.y + uy * COL[2][0] * E, z0 + (COL[2][1] + P.cad + bote) * E];
    for (let i = 2; i < 11; i++) c[i + 1] = mas(c[i], pasa(i)); for (let i = 1; i >= 0; i--) c[i] = mas(c[i + 1], pasa(i), -1);
    const aire = 1 + Math.sin(t * 5.5 + r.i) * 0.014;                 // respira
    c.forEach((p, i) => { p[2] = Math.max(p[2], z0 + COL[i][2] * E * 0.9); });
    const piel = [], N = 11 * n;
    for (let j = 0; j <= N; j++) {
      const i = Math.min(10, Math.floor(j / n)), u = j / n - i, q = [c[Math.max(0, i - 1)], c[i], c[i + 1], c[Math.min(11, i + 2)]], R = [Math.max(0, i - 1), i, i + 1, Math.min(11, i + 2)].map((x) => COL[x][2]);
      const s = J.limita(j / n - 0.5, 0, 10), a = Math.floor(s), b = Math.min(10, a + 1), cb = m(cabeceo[a], cabeceo[b], s - a), gi = m(giro[a], giro[b], s - a), cp = Math.cos(cb), sp = Math.sin(cb), cy = Math.cos(gi), sy = Math.sin(gi);
      piel.push({ p: [0, 1, 2].map((x) => suave(q[0][x], q[1][x], q[2][x], q[3][x], u)), r: suave(...R, u) * E * (i > 1 && i < 6 ? aire : 1) * (1 + 0.15 * J.limita(P.lomo, 0, 1) * Math.exp(-((j / n - 2.6) ** 2) / 1.6)), T: [cp * cy, cp * sy, sp], U: [-sp * cy, -sp * sy, cp], L: [-sy, cy, 0] });
    }
    // Un punto de la piel: s de 0 a 11, f alrededor. k = 1 en la superficie
    const en = (s) => { const x = J.limita(s, 0, 11) * n, i = Math.min(N - 1, Math.floor(x)), u = x - i, a = piel[i], b = piel[i + 1]; return { p: entre(a.p, b.p, u), r: m(a.r, b.r, u), T: a.T, U: entre(a.U, b.U, u), L: entre(a.L, b.L, u) }; };
    const de = (s, f, k = 1) => { const e = en(s), v = [0, 1, 2].map((x) => e.U[x] * Math.cos(f) + e.L[x] * Math.sin(f)); return { p: mas(e.p, v, e.r * k), n: v, e }; };
    const local = (a, l, h) => [r.x + E * (ux * a - uy * l), r.y + E * (uy * a + ux * l), z0 + E * h];
    return { piel, en, de, local, P, n };
  };

  // Trozos de piel de una zona del manto, ya en pantalla. Lo que da la espalda a quien mira se pliega contra el borde.
  const zona = (g, H, Z, s0, s1, n) => {
    const limite = Z.tipo === 'mancha' ? [Z.f - Z.rf, Z.f + Z.rf] : Z.tipo === 'raya' ? [-Z.ancho * 1.3, Z.ancho * 1.3] : [-Math.PI, Math.PI], q = [];
    const tramos = Z.tipo === 'panza' ? [[Z.ancho, Math.PI], [-Math.PI, -Z.ancho]] : [limite], borde = (f) => Math.sin(f * 2 + Z.fase) * (Z.onda || 0) + Math.sin(f * 5 + Z.fase * 2) * (Z.onda || 0) * 0.4;
    const largo = (f) => {
      if (Z.tipo === 'mancha') { const d = Math.sqrt(Math.max(0, 1 - ((f - Z.f) / Z.rf) ** 2)) * Z.rs * (1 + Math.sin(f * 6 + Z.fase) * 0.12); return [Z.s - d, Z.s + d]; }
      if (Z.tipo === 'capucha') return [Z.s + borde(f) - Math.cos(f) * 0.35, 11]; if (Z.tipo === 'cinta') return [Z.s0 ? Z.s0 + borde(f) : 0, Z.s1 + borde(f + 2)];
      if (Z.tipo === 'raya') { const v = 1 - Math.abs(f) / (Z.ancho * 1.3); return [Z.s0 + (1 - v) * 0.9 + Math.sin(f * 9 + Z.fase) * 0.2, Z.s1]; } return [0.6, 9.4];
    };
    const pt = (s, f) => { const d = H.de(s, f), c = por(d.n, g.dir); if (c >= 0) return [...g.P(...d.p), 1]; const v = mas(d.n, g.dir, -c), l = Math.hypot(...v) || 1; return [...g.P(...mas(d.e.p, v, d.e.r / l)), c > -0.25 ? 1 : 0]; };
    for (const [fa, fb] of tramos) {
      const nf = Math.max(3, Math.ceil(((fb - fa) / 6.3) * n * 2)), filas = Array.from({ length: nf + 1 }, (_, j) => { const f = J.mezcla(fa, fb, j / nf), [a, b] = largo(f); return [f, Math.max(a, s0), Math.min(b, s1)]; });
      const ms = Math.max(2, Math.ceil(n * 0.9)), P = filas.map(([f, a, b]) => (b > a ? Array.from({ length: ms + 1 }, (_, i) => pt(J.mezcla(a, b, i / ms), f)) : null));
      for (let j = 0; j < nf; j++) { const A = P[j], B = P[j + 1]; if (!A && !B) continue; const a = A || B.map(() => B[0]), b = B || A.map(() => A[0]); for (let i = 0; i < ms; i++) { const c = [a[i], a[i + 1], b[i + 1], b[i]]; if (c.some((x) => x[2])) q.push(c); } }
    }
    return { col: Z.col, q };
  };

  J.dibujaRata = (g, r, t) => {
    const M = (r.manto ||= J.manto({ nombre: String(r.i), pelo: r.i })), fino = g.S > 17, n = fino ? 3 : 2, H = esqueleto(r, t, n), { P, de, en, local } = H, hondo = (p) => por(p, g.dir), en2 = (p, R) => [...g.P(...p), R * E * g.S];
    const [mira, lado] = lados(g, r), tubo = (a, b) => H.piel.slice(Math.round(a * n), Math.round(b * n) + 1).map((v) => [...g.P(...v.p), v.r * g.S]);
    const rosa = (l, o = {}) => g.b.piel(g, l, { col: 'piel', liso: true, ...o });

    // ---- Tronco y cabeza ----
    const grupo = (tinta, a, b) => {
      const pelos = [], flecos = [];
      if (fino) for (const [s, f, largo, tuerce] of M.pelos) {        // el pelo cae hacia la cola
        if (s < a || s > b) continue; const c = de(s, f), v = por(c.n, g.dir); if (v < -0.05) continue;
        const d = (s > 7 ? 0.35 : 0.62) * largo, q = de(s - d, f + tuerce, v < 0.34 ? 1.07 : 1.01); (v < 0.34 && s > tinta[0] && s < tinta[1] ? flecos : pelos).push([g.P(...c.p), g.P(...q.p)]);
      }
      g.b.piel(g, tubo(a, b), { col: M.base, tinta: tubo(...tinta), manchas: M.zonas.map((z) => zona(g, H, z, a ? a - 2 : 0, b + 2, fino ? 7 : 4)), pelos, flecos });
    };
    const oscura = M.zonas.some((z) => z.tipo === 'capucha') ? M.zonas[0].col : M.base;
    const oreja = (l) => {
      const b = de(7.25, 0.8 * l, 0.86), e = b.e, u = [0, 1, 2].map((i) => e.U[i] * 0.95 + e.L[i] * 0.18 * l - e.T[i] * 0.22), w = [0, 1, 2].map((i) => e.L[i] * 0.58 * l - e.T[i] * 0.8 - e.U[i] * 0.1), c = mas(b.p, u, 0.055 * E), hacia = [0, 1, 2].map((i) => e.T[i] * 0.55 + e.L[i] * 0.83 * l);
      const aro = (k) => Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * J.TAU, s = Math.sin(a); return g.P(...mas(mas(c, u, Math.cos(a) * 0.08 * k * E), w, s * 0.068 * k * E)); });
      g.b.oreja(g, aro(1), aro(0.66), por(hacia, g.dir) > 0, oscura, 0.03 * E * g.S);
    };
    const cabeza = (delante) => {
      const orejas = [1, -1].map((l) => [l, hondo(de(7.25, 0.8 * l).p) - hondo(en(7.6).p)]);
      for (const [l, d] of orejas) if (d < 0) oreja(l);
      grupo(delante ? [7, 11] : [6, 11], delante ? 5.4 : 6, 11);
      const nariz = en(11); if (por(nariz.T, g.dir) > -0.55) g.b.bulto(g, [en2(mas(nariz.p, nariz.T, 0.02), 0.027)], 'nariz', { liso: true });
      const cierra = Math.sin(t * 0.9 + r.i * 2) > 0.985 || r.gesto === 'cara';
      for (const l of [1, -1]) { const o = de(8.45, 0.98 * l, 0.97); if (por(o.n, g.dir) > 0.02 + (por(o.e.T, g.dir) > 0.3 ? -0.1 : 0)) g.b.ojo(g, ...en2(o.p, 0.031), M.ojo, cierra); }
      if (g.S > 20) for (const l of [1, -1]) { const b = de(9.9, 1.25 * l); if (por(b.n, g.dir) < -0.6) continue; const tic = r.mueve ? Math.sin(t * 23) * 0.03 : 0; g.b.bigotes(g, [0.05, 0, -0.05].map((h, i) => { const f = mas(mas(b.p, b.e.L, 0.2 * l * E), b.e.T, (0.05 - i * 0.05 + tic) * E); return [g.P(...b.p), g.P(...mas(entre(b.p, f, 0.5), b.e.U, 0.02 * E)), g.P(...mas(f, b.e.U, (h - 0.03) * E))]; })); }
      for (const [l, d] of orejas) if (d >= 0) oreja(l);
    };

    // ---- Patas ----
    const v = Math.max(0.5, r.v || 0), zanca = P.paso * (r.v > 0.3 ? Math.min(0.17, (v * Math.PI) / (4 + 4.4 * v) / 2 / E) : 0.07);
    const pisa = (f) => { const c = (((r.fase + f) / J.TAU) % 1 + 1) % 1; return c < 0.58 ? [1 - (c / 0.58) * 2, 0] : [-1 + ((c - 0.58) / 0.42) * 2, Math.sin(((c - 0.58) / 0.42) * Math.PI)]; };     // apoya y empuja, o va por el aire
    const trasera = (l, f) => {
      const [x, alto] = pisa(f), w = x * zanca, h = alto * zanca * 0.45, atras = Math.max(0, -x) * zanca * 0.35, base = -0.33 + Math.max(0, P.lomo) * 0.05;
      const dedo = local(base + w + 0.05, 0.165 * l, 0.024 + h), talon = local(base + w - 0.15, 0.155 * l, 0.03 + h + atras), cadera = de(2.25, 1.75 * l, 0.42).p, rodilla = local(base + w * 0.45 - 0.0, 0.18 * l, 0.17 + h * 0.6 + Math.max(0, P.cad) * 0.6);
      rosa([en2(talon, 0.026), en2(entre(talon, dedo, 0.6), 0.03), en2(dedo, 0.034)]);
      if (g.S > 24) g.b.dedos(g, [-0.02, 0.005, 0.03].map((d) => [en2(dedo, 0), en2(local(base + w + 0.115, 0.165 * l + d * 1.3 * l, 0.014 + h), 0)]));
      g.b.piel(g, [en2(rodilla, 0.075), en2(entre(rodilla, talon, 0.55), 0.045), en2(talon, 0.027)], { col: M.base });
      return () => { const q = [en2(cadera, 0.15), en2(entre(cadera, rodilla, 0.55), 0.125), en2(rodilla, 0.08)]; const pelos = [], h = [0, 0, 1]; if (fino) for (let i = 0; i < 9; i++) { const a = i * 2.4, R = 0.035 * (i % 4) * E, p = mas(mas(entre(cadera, rodilla, (i % 3) * 0.3), h, Math.sin(a) * R), de(2, 0).e.T, Math.cos(a) * R); if (l * hondo(de(2, 0).e.L) > 0) pelos.push([g.P(...mas(p, de(2, 0).e.L, 0.13 * l * E)), g.P(...mas(mas(p, de(2, 0).e.L, 0.13 * l * E), local(-0.055, 0, -0.035).map((x, j) => x - local(0, 0, 0)[j])))]); }
        g.b.piel(g, q, { col: M.anca || M.base, muslo: true, pelos }); };
    };
    const brazo = (l, f) => {
      const [x, alto] = pisa(f), w = x * zanca, sube = J.limita((P.pecho - 0.16) / 0.2, 0, 1), hombro = de(J.mezcla(5, 5.7, sube), 1.85 * l, 0.5), suelo = local(0.24 + w, 0.1 * l, 0.03 + alto * zanca * 0.6);
      const e = hombro.e, h = en(10), S = (k, a) => Math.sin(t * k + (l > 0 ? 0 : 1.4)) * a, junto = (o, T, U, L) => mas(mas(mas(o.p, o.T, T * E), o.U, U * E), o.L, L * l * E); let mano;
      switch (r.gesto) {
        case 'come': mano = junto(h, 0.03, -0.075 + S(24, 0.006), 0.045); break;
        case 'patas': mano = junto(h, 0.03 + S(17, 0.022), -0.06, 0.026); break;
        case 'cara': { const u = 0.5 - 0.5 * Math.cos(t * 9 + (l > 0 ? 0.3 : 0)), o = en(J.mezcla(7.3, 10, u)); mano = junto(o, 0, J.mezcla(0.08, 0.02, u), J.mezcla(0.13, 0.055, u)); break; }
        case 'cuerpo': mano = junto(h, 0, -0.06, 0.05); break;
        case 'aprieta': mano = local(0.44, 0.1 * l, 0.83 - r.pico * 0.1); break;
        case 'arriba': mano = mas(mas(hombro.p, e.T, (0.13 + S(8, 0.03)) * E), e.U, -0.2 * E); break;
        default: mano = mas(mas(mas(hombro.p, e.U, -0.15 * E), e.T, 0.01 * E), e.L, -0.03 * l * E);
      }
      mano = entre(suelo, mano, sube); const codo = mas(mas(entre(hombro.p, mano, 0.5), e.T, -0.05 * E), [0, 0, 1], -(0.02 + sube * 0.06) * E);
      const pinta = () => { rosa([en2(entre(codo, mano, 0.62), 0.022), en2(mano, 0.03)]); g.b.piel(g, [en2(hombro.p, 0.078), en2(codo, 0.052), en2(entre(codo, mano, 0.62), 0.03)], { col: M.zonas[0]?.tipo === 'capucha' && M.zonas[0].s < 5.7 ? oscura : M.base, muslo: true }); if (g.S > 24 && sube < 0.5) g.b.dedos(g, [-0.016, 0.004, 0.024].map((d) => [en2(mano, 0), en2(mas(mano, local(0.055, d * l, -0.012).map((x, i) => x - local(0, 0, 0)[i])), 0)])); };
      return { pinta, d: hondo(mano), sube, l };
    };

    // La cola va a rastras: cada trozo sigue al anterior, así que dibuja por dónde ha pasado.
    const cola = () => {
      const ux = Math.cos(r.ang), uy = Math.sin(r.ang), base = en(0.25).p, trozo = 0.175 * E, c = r.cola && r.cola.length === 8 && Math.hypot(r.cola[0][0] - base[0], r.cola[0][1] - base[1]) < 1.5 ? r.cola : (r.cola = Array.from({ length: 8 }, (_, i) => [base[0] - ux * i * trozo, base[1] - uy * i * trozo]));
      c[0][0] = base[0]; c[0][1] = base[1];
      for (let i = 1; i < 8; i++) {
        const m = i > 5 ? Math.sin(t * 2.1 + r.i) * 0.006 : 0, dx = c[i][0] - c[i - 1][0] - uy * m, dy = c[i][1] - c[i - 1][1] + ux * m, d = Math.hypot(dx, dy) || 1, [a, b] = c[i - 1], enX = (k) => J.limita(k, 0.1, J.CAJA.W - 0.1), enY = (k) => J.limita(k, 0.1, J.CAJA.D - 0.1);
        let x = a + (dx / d) * trozo, y = b + (dy / d) * trozo;            // si toca la pared, sigue por ella en vez de encogerse
        if (enY(y) !== y) { y = enY(y); x = a + (dx < 0 ? -1 : 1) * Math.sqrt(Math.max(0, trozo * trozo - (y - b) ** 2)); } if (enX(x) !== x) { x = enX(x); y = enY(b + (dy < 0 ? -1 : 1) * Math.sqrt(Math.max(0, trozo * trozo - (x - a) ** 2))); }
        c[i][0] = x; c[i][1] = y;
      }
      const z = r.z || 0, l = c.map(([x, y], i) => en2([x, y, i ? z + Math.max(0.02, (base[2] - z) * [1, 0.55, 0.24, 0.1, 0, 0, 0, 0][i]) + 0.02 : base[2]], 0.036 - i * 0.0041)), fina = [];
      for (let i = 0; i < 7; i++) for (let k = 0; k < 3; k++) { const q = [l[Math.max(0, i - 1)], l[i], l[i + 1], l[Math.min(7, i + 2)]]; fina.push([0, 1, 2].map((x) => suave(q[0][x], q[1][x], q[2][x], q[3][x], k / 3))); } fina.push(l[7]);
      g.b.piel(g, fina, { col: 'cola', liso: true });
    };

    // ---- Orden: de lo más lejano a lo más cercano ----
    const cerca = hondo(en(8.5).p) > hondo(en(4.5).p), pecho = hondo(en(5).p), cara = hondo(en(9).p), brazos = [brazo(-lado, 0.4), brazo(lado, 0.4 + Math.PI)], enCabeza = ['come', 'cara', 'patas', 'cuerpo'].includes(r.gesto);
    const detras = (b) => (b.sube > 0.5 ? b.d < (enCabeza ? cara : pecho) - (enCabeza && b.l === lado ? 0.12 : 0.02) : b.l !== lado), boca = en(10), presa = r.gesto === 'come' ? [0.055, 'pellet', -0.085, 0.045] : r.canica ? [0.085, 'canica', -0.02, 0.09] : null;
    const bocado = () => { if (presa) g.b.bulto(g, [en2(mas(mas(boca.p, boca.U, presa[2] * E), boca.T, presa[3] * E), presa[0])], presa[1], { menudo: true }); }, tapado = presa && hondo(mas(boca.p, boca.U, -0.09)) < cara - 0.16;
    if (mira >= -0.05 || P.lomo > 0.4) cola();
    const m1 = trasera(-lado, Math.PI); if (tapado) bocado(); brazos.filter(detras).forEach((b) => b.pinta());
    const tronco = () => { grupo(cerca ? [0, 6] : [0, 5], 0, cerca ? 6 : 6.7); if (Math.abs(por(en(2).L, g.dir)) < 0.35) m1(); trasera(lado, 0)(); };
    if (cerca) { tronco(); brazos.filter((b) => !detras(b) && !(b.sube > 0.5 && enCabeza)).forEach((b) => b.pinta()); cabeza(true); } else { cabeza(false); tronco(); brazos.filter((b) => !detras(b) && !(b.sube > 0.5 && enCabeza)).forEach((b) => b.pinta()); }
    if (!tapado) bocado(); brazos.filter((b) => !detras(b) && b.sube > 0.5 && enCabeza).forEach((b) => b.pinta());
    if (!(mira >= -0.05 || P.lomo > 0.4)) cola();
  };

  J.dibujaPaloma = (g, r, t) => {
    const q = ejes({ ...r, dobla: (r.dobla || 0) * 0.5, v: 0, alza: r.gesto && r.gesto !== 'aprieta' ? 0 : r.alza * 0.35 }, r.anda ? Math.abs(Math.sin(r.fase * 0.6)) * 0.03 : 0), [mira, lado] = lados(g, r);
    const come = r.gesto === 'come' || r.gesto === 'coge' || r.gesto === 'suelo', pluma = 'pluma' + r.i;
    const atusa = r.gesto && !come && r.gesto !== 'aprieta', vaiven = r.anda ? Math.sin(r.fase * 0.8) * 0.09 : 0, pica = r.pico * 0.3, late = Math.max(0, Math.sin(t * 11));
    const [ca, cl, ch] = come ? [0.62, 0, 0.34 + late * 0.14] : atusa ? [0.05, 0.3 * lado, 0.7 + late * 0.05] : [0.46 + vaiven + pica, 0, 1.0];
    const patas = () => { for (const l of [-0.11, 0.11]) { const s = r.anda ? Math.sin(r.fase * 0.8 + (l > 0 ? Math.PI : 0)) * 0.14 : 0; g.trazo([q(0, l, 0.3), q(0.03 + s, l, 0.02), q(0.16 + s, l, 0.02)].map(punto), 0.07, 'pata'); } };
    const cola = () => g.trazo([q(-0.42, 0, 0.44), q(-0.92, 0, 0.36)].map(punto), 0.24, pluma);
    const cuerpo = () => {
      g.bulto([q(-0.4, 0, 0.44, 0.18), q(-0.2, 0, 0.48, 0.27), q(0.04, 0, 0.52, 0.3), q(0.24, 0, 0.56, 0.23)], pluma);
      g.bulto([q(-0.42, 0.2 * lado, 0.5, 0.1), q(-0.24, 0.23 * lado, 0.53, 0.15), q(-0.02, 0.24 * lado, 0.56, 0.17)], 'ala', { menudo: true });
    };
    const cabeza = () => {
      g.bulto([q(0.3, 0, 0.66, 0.19), q(J.mezcla(0.3, ca, 0.5), cl * 0.5, J.mezcla(0.66, ch, 0.5), 0.15), q(ca - 0.04, cl, ch - 0.1, 0.13)], 'cuello');
      const d = atusa ? -0.17 : 0.17;
      g.trazo([q(ca, cl, ch - 0.02), q(ca + d * 1.5, cl, ch - (come ? 0.2 : 0.06))].map(punto), 0.07, 'pico');
      g.bulto([q(ca, cl, ch, 0.145)], pluma, { menudo: true });
      g.bulto([q(ca + d * 0.35, cl + 0.115 * lado, ch + 0.03, 0.036)], 'ojo', { liso: true });
      if (mira > 0.45) g.bulto([q(ca + d * 0.35, cl - 0.115 * lado, ch + 0.03, 0.036)], 'ojo', { liso: true });
    };
    patas();
    if (mira >= -0.05) { cola(); cuerpo(); cabeza(); } else { cabeza(); cuerpo(); cola(); }
  };
}
