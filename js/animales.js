// La rata y la paloma. Se describen una vez en 3D, como bolas y trazos, y cada
// estilo las pinta a su manera desde cualquier cámara.
{
  const E = 1.22;
  // a = a lo largo del cuerpo, l = hacia un lado, h = altura; el cuerpo pivota sobre las patas traseras
  const ejes = (r, bote) => {
    const ux = Math.cos(r.ang), uy = Math.sin(r.ang), p = r.alza * 0.95, cp = Math.cos(p), sp = Math.sin(p), dobla = r.dobla || 0, largo = 1 + Math.min(0.1, (r.v || 0) * 0.026);
    return (a, l, h, R) => {
      a *= largo;                                // corriendo se estira
      if (dobla) { const s = a * a; l += dobla * s * (a > 0 ? 0.92 : 0.4); a -= Math.abs(dobla) * s * a * 0.45; }      // y al girar se curva entera
      const A = a + 0.4, X = (-0.4 + A * cp - h * sp) * E, Z = (h * cp + A * sp + bote) * E;
      return [r.x + ux * X - uy * l * E, r.y + uy * X + ux * l * E, (r.z || 0) + Z, R && R * E];
    };
  };
  const lados = (g, r) => { const ux = Math.cos(r.ang), uy = Math.sin(r.ang); return [ux * g.dir[0] + uy * g.dir[1], -uy * g.dir[0] + ux * g.dir[1] >= 0 ? 1 : -1]; };
  const punto = (v) => v.slice(0, 3);

  J.dibujaRata = (g, r, t) => {
    const ux = Math.cos(r.ang), uy = Math.sin(r.ang), cp = Math.cos(r.alza * 0.95), pelo = 'rata' + r.i;
    const q = ejes(r, r.anda ? Math.abs(Math.sin(r.fase)) * 0.04 : Math.sin(t * 3 + r.i) * 0.008), [mira, lado] = lados(g, r);
    const cab = r.gesto === 'suelo' || r.gesto === 'coge' ? -0.15 + Math.sin(t * 19) * 0.025 : r.gesto === 'come' ? -0.03 + Math.sin(t * 25) * 0.018 : r.anda ? -0.05 + Math.sin(r.fase * 2) * 0.012 : r.gesto === 'cara' ? -0.05 + Math.sin(t * 14) * 0.03 : r.gesto === 'patas' || r.gesto === 'cuerpo' ? -0.09 + Math.sin(t * 18) * 0.03 : r.gesto === 'arriba' ? Math.sin(t * 9) * 0.03 : r.mueve ? Math.sin(t * 22) * 0.025 : 0;
    // La cola va a rastras: cada trozo sigue al anterior, así que dibuja por dónde ha pasado.
    const cola = () => {
      const base = q(-0.6, 0, 0.17), largo = 0.2 * E, c = r.cola && Math.hypot(r.cola[0][0] - base[0], r.cola[0][1] - base[1]) < 1.5 ? r.cola : (r.cola = [0, 1, 2, 3, 4, 5].map((i) => [base[0] - ux * i * largo, base[1] - uy * i * largo]));
      c[0][0] = base[0]; c[0][1] = base[1];
      for (let i = 1; i < 6; i++) {
        const m = i === 5 ? Math.sin(t * 2.3 + r.i) * 0.004 : 0, dx = c[i][0] - c[i - 1][0] - uy * m, dy = c[i][1] - c[i - 1][1] + ux * m, d = Math.hypot(dx, dy) || 1;
        const [a, b] = c[i - 1], enX = (v) => J.limita(v, 0.1, J.CAJA.W - 0.1), enY = (v) => J.limita(v, 0.1, J.CAJA.D - 0.1);
        let x = a + (dx / d) * largo, y = b + (dy / d) * largo;            // si toca la pared, sigue por ella en vez de encogerse
        if (enY(y) !== y) { y = enY(y); x = a + (dx < 0 ? -1 : 1) * Math.sqrt(Math.max(0, largo * largo - (y - b) ** 2)); } if (enX(x) !== x) { x = enX(x); y = enY(b + (dy < 0 ? -1 : 1) * Math.sqrt(Math.max(0, largo * largo - (x - a) ** 2))); }
        c[i][0] = x; c[i][1] = y;
      }
      const z = r.z || 0; g.trazo(c.map(([x, y], i) => [x, y, i ? z + (0.13 - i * 0.016) * E : Math.min(base[2], z + 0.3)]), 0.085, 'rosa', { curva: true });
    };
    const zanca = r.anda ? 0.07 + Math.min(4, r.v || 2) * 0.028 : 0;
    const pata = (a, l, f) => { const s = Math.sin(r.fase + f); g.bulto([q(a + s * zanca, l, 0.07 + Math.max(0, Math.cos(r.fase + f)) * zanca * 0.45, 0.08)], 'rosa', { menudo: true }); };
    const brazos = () => {                       // al erguirse, las patas de delante cuentan qué hace
      const s = r.mueve ? Math.sin(t * 20) * 0.05 : 0;
      const [a, h] = r.gesto === 'cara' ? [0.66, 0.36 + s] : r.gesto === 'patas' ? [0.62, 0.15 + s] : r.gesto === 'cuerpo' ? [0.22, 0.02 + s] : r.gesto === 'arriba' ? [0.62, -0.1 + Math.sin(t * 9) * 0.03] : r.gesto === 'come' ? [0.62, 0.1 + s * 0.4] : r.gesto === 'aprieta' ? [0.68, 0.08 - r.pico * 0.1] : [0.46, 0.06 + s];
      for (const l of [-0.13, 0.13]) g.trazo([q(0.18, l * 1.1, 0.16), q(a, l * (r.gesto === 'cara' ? 0.75 : 0.9), h)].map(punto), 0.11, 'rosa');
    };
    const cuerpo = () => {
      pata(-0.3, 0.2 * -lado, 0); pata(0.2, 0.16 * -lado, 2);
      g.bulto([q(-0.52, 0, 0.21, 0.2), q(-0.38, 0, 0.27, 0.275), q(-0.2, 0, 0.31, 0.315), q(0, 0, 0.31, 0.3), q(0.18, 0, 0.3, 0.25), q(0.3, 0, 0.3, 0.2)], pelo);
      pata(-0.3, 0.22 * lado, 3.1);
      if (r.alza < 0.3) pata(0.2, 0.18 * lado, 5.1); else if (r.gesto !== 'cara' && r.gesto !== 'come') brazos();
    };
    const cabeza = () => {
      const oreja = (l) => g.bulto([q(0.36, l, 0.53 + cab, 0.115)], 'oreja', { menudo: true }), ojo = (l) => g.bulto([q(0.55, l, 0.39 + cab, 0.042)], 'ojo', { liso: true });
      oreja(-0.17 * lado);
      g.bulto([q(0.32, 0, 0.33, 0.205), q(0.45, 0, 0.33 + cab, 0.19), q(0.57, 0, 0.29 + cab, 0.14), q(0.68, 0, 0.26 + cab, 0.09)], pelo);
      g.bulto([q(0.76, 0, 0.265 + cab, 0.045)], 'rosa', { liso: true });
      oreja(0.17 * lado); ojo(0.145 * lado); if (mira > 0.45) ojo(-0.145 * lado);
      if (g.S > 26) for (const l of [-1, 1]) for (const h of [0.04, -0.03]) g.trazo([q(0.68, l * 0.06, 0.25 + cab), q(0.7, l * 0.25, 0.25 + h * 1.6 + cab)].map(punto), 0.016, 'hueco', { fino: true });      // bigotes
      if ((r.gesto === 'cara' || r.gesto === 'come') && r.alza >= 0.3) brazos();
      const s2 = Math.sin(t * 20) * 0.02; if (r.gesto === 'come' && r.alza >= 0.25) g.bulto([q(0.72, 0, 0.14 + s2, 0.075)], 'pellet', { menudo: true });
      if (r.canica) g.bulto([q(0.84, 0, 0.2 + cab, 0.1)], 'canica', { menudo: true });
    };
    if (mira >= -0.05) { cola(); cuerpo(); cabeza(); } else { cabeza(); cuerpo(); cola(); }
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
