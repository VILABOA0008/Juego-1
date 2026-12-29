// Junta cámara, pincel y modelos en un lienzo: interior de una caja, laboratorio
// en vista lateral y registro acumulativo.
J.LETRA = 'Bahnschrift, "DIN Alternate", "Segoe UI", system-ui, sans-serif';

// Prepara el lienzo (nitidez y modo píxel) y llama a pinta(c, w, h, q). Si pinta
// devuelve una función, se ejecuta encima a resolución completa (textos).
J.enLienzo = (cv, est, tam, pinta) => {
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return;
  const W = Math.round(w * dpr), H = Math.round(h * dpr);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const c = cv.getContext('2d'); let encima;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (est.pixel) {
    const q = Math.max(2, Math.round(tam / 22)), a = Math.ceil(w / q), b = Math.ceil(h / q);
    const s = cv.chico && cv.chico.width === a && cv.chico.height === b ? cv.chico : (cv.chico = J.lienzo(a, b));
    encima = pinta(s.getContext('2d'), a, b, q);
    c.imageSmoothingEnabled = false; c.drawImage(s, 0, 0, a * q, b * q);
  } else encima = pinta(c, w, h, 1);
  if (encima) encima(c);
};

// Interior: una o varias vistas de la misma caja, una al lado de otra.
J.escenaCaja = (cv, est, k, ap, t, vistas, avisos = []) => {
  const w = cv.clientWidth, h = cv.clientHeight, n = vistas.length;
  J.enLienzo(cv, est, Math.min(h / 5.6, w / n / 8), (c, W, H, q) => {
    const textos = [];
    vistas.forEach((v, i) => {
      const x = (W / n) * i, a = W / n, m = Math.min(a, H) * 0.03;
      c.save(); c.beginPath(); c.rect(x, 0, a, H); c.clip(); c.translate(x, 0);
      est.fondo(c, a, H, 'caja');
      const g = new J.Camara(c, est, v).encuadra(J.volumen(ap), m, m * 1.4, a - m * 2, H - m * 2.6);
      J.dibujaCaja(g, k, ap, t); c.restore();
      const p = g.P(0.5, 3.05, 2.05); textos.push([(p[0] + x) * q, p[1] * q]);
    });
    return (c2) => {
      c2.font = `700 ${Math.max(13, h * 0.034)}px ${J.LETRA}`; c2.textAlign = 'center';
      for (const a of avisos) for (const [x0, y] of textos) {
        const x = x0 + a.dx * h * 0.07;
        c2.globalAlpha = J.limita(a.vida * 1.6, 0, 1); c2.lineWidth = 4; c2.lineJoin = 'round';
        c2.strokeStyle = est.pal.muro; c2.fillStyle = est.pal.texto;
        const Y = y - (1 - a.vida) * h * 0.07; c2.strokeText(a.txt, x, Y); c2.fillText(a.txt, x, Y);
      }
      c2.globalAlpha = 1;
      if (n > 1) { c2.fillStyle = est.pal.texto; for (let i = 1; i < n; i++) c2.fillRect((w / n) * i - 1, 0, 2, h); }
    };
  });
};

J.reparte = (n) => (n <= 2 ? [2, 1] : n <= 3 ? [3, 1] : n <= 4 ? [2, 2] : n <= 6 ? [3, 2] : n <= 8 ? [4, 2] : n <= 12 ? [4, 3] : [6, Math.ceil(n / 6)]);

// Laboratorio: estantes con todas las cajas de perfil. Devuelve las zonas de clic.
J.escenaLab = (cv, est, cajas, ap, t, { hueco = null, marca = -1, rotulos = true } = {}) => {
  const w = cv.clientWidth, h = cv.clientHeight, [cols, filas] = J.reparte(cajas.length + (hueco ? 1 : 0)), zonas = [];
  const cw = w / cols, ch = h / filas;
  for (let i = 0; i < cajas.length + (hueco ? 1 : 0); i++) zonas.push({ i, x: (i % cols) * cw, y: Math.floor(i / cols) * ch, w: cw, h: ch, hueco: i >= cajas.length });
  J.enLienzo(cv, est, Math.min(cw / 8.4, ch / 6.6), (c, W, H, q) => {
    est.fondo(c, W, H, 'lab');
    const abajo = rotulos ? 0.3 : 0.1;
    for (let f = 0; f < filas; f++) {
      const g = new J.Camara(c, est, J.VISTAS.lateral); g.k = Math.min(1, cw / q / 260);
      const y = ((f + 1) * ch - ch * abajo) / q, a = Math.max(2, (ch * 0.028) / q);
      est.cara(g, [[0, y], [W, y], [W, y + a], [0, y + a]], 'estante', 1, {});
    }
    for (const z of zonas) if (!z.hueco) {
      const g = new J.Camara(c, est, J.VISTAS.lateral), v = J.volumen(ap);
      g.encuadra(v, (z.x + cw * 0.06) / q, (z.y + ch * 0.06) / q, (cw * 0.88) / q, (ch * (0.92 - abajo)) / q);
      g.oy += (z.y + ch * (1 - abajo)) / q - g.P(0, J.CAJA.D, -0.5)[1];   // apoyada en el estante
      J.dibujaCaja(g, cajas[z.i], ap, t);
    }
    return (d) => {
      const f = J.limita(ch * 0.062, 9, 15);
      for (const z of zonas) {
        const x = z.x + cw * 0.06, y = z.y + ch * (1 - abajo) + ch * 0.045, a = cw * 0.88, b = ch * (abajo - 0.075);
        if (z.hueco) {
          d.strokeStyle = est.pal.texto; d.globalAlpha = 0.55; d.lineWidth = 1.5; d.setLineDash([6, 6]);
          d.strokeRect(x, z.y + ch * 0.12, a, ch * (0.86 - abajo)); d.setLineDash([]); d.globalAlpha = 1;
          d.fillStyle = est.pal.texto; d.textAlign = 'center'; d.font = `600 ${f * 1.1}px ${J.LETRA}`;
          d.fillText(hueco, x + a / 2, z.y + ch * 0.46);
        } else if (rotulos) {
          const k = cajas[z.i];
          J.registro(d, k, x, y, a, b, { ventana: 60, tope: 50, mini: true });
          d.font = `600 ${f}px ${J.LETRA}`; d.textAlign = 'left'; d.fillStyle = '#efe5cf';
          d.fillText(k.nombre + (k.atasco ? ' · atascado' : ''), x + 6, y + f + 2);
          if (z.i === marca) { d.strokeStyle = '#d9a441'; d.lineWidth = 2.5; d.strokeRect(z.x + 3, z.y + 3, cw - 6, ch - 6); }
        }
      }
    };
  });
  return zonas;
};

// Registro acumulativo: cada respuesta sube un escalón; al llegar arriba, la pluma vuelve abajo.
J.registro = (c, k, x, y, w, h, { ventana = 75, tope = 60, mini = false } = {}) => {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#1b1713'; c.fillRect(x, y, w, h);
  if (!mini) {
    c.strokeStyle = 'rgba(239,229,207,.09)'; c.lineWidth = 1; c.beginPath();
    for (let s = Math.floor(k.t / 10) * 10; s > k.t - ventana; s -= 10) { const X = x + w * (1 - (k.t - s) / ventana) - w * 0.03; c.moveTo(X, y); c.lineTo(X, y + h); }
    c.stroke();
  }
  const X = (t) => x + w * 0.97 * (1 - (k.t - t) / ventana), Y = (n) => y + h - 3 - ((n % tope) / tope) * (h - 8);
  c.strokeStyle = '#efe5cf'; c.lineWidth = mini ? 1.2 : 1.8; c.lineJoin = 'round'; c.beginPath();
  const v = k.curva.filter((p) => p[0] > k.t - ventana);
  let n = v.length ? v[0][1] - 1 : k.total; c.moveTo(x, Y(n));
  for (const [t, m] of v) {
    c.lineTo(X(t), Y(n));
    if (Math.floor(m / tope) !== Math.floor(n / tope)) c.lineTo(X(t), y + 3);
    c.lineTo(X(t), Y(m)); n = m;
  }
  c.lineTo(X(k.t), Y(n)); c.stroke();
  c.strokeStyle = '#e8a93a'; c.lineWidth = mini ? 1 : 1.6; c.beginPath();
  const l = mini ? 3.5 : 7;
  for (const [t, m, r] of v) if (r) { c.moveTo(X(t), Y(m)); c.lineTo(X(t) + l, Y(m) + l); }
  c.stroke();
  c.fillStyle = '#e8a93a'; c.beginPath(); c.arc(X(k.t), Y(n), mini ? 2 : 3.5, 0, J.TAU); c.fill();
  c.restore();
};
