// Junta cámara, estilo y modelos en un lienzo: la caja por dentro, el laboratorio
// de perfil y el registro acumulativo.
J.LETRA = 'Bahnschrift, "DIN Alternate", "Segoe UI", system-ui, sans-serif';
J.quieto = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Ajusta el lienzo a su tamaño en pantalla. Más de 2 píxeles por punto no se nota y en móvil pesa.
J.enLienzo = (cv, pinta) => {
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return null;
  const W = Math.round(w * dpr), H = Math.round(h * dpr), nuevo = cv.width !== W || cv.height !== H;
  if (nuevo) { cv.width = W; cv.height = H; }
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  return pinta(c, w, h, dpr, nuevo);
};

// Memoria de dibujo: lo que no se mueve se pinta una vez y luego se copia.
{
  const capas = new Map(); let puntos = 0;
  J.capa = (clave, w, h, dpr, pinta) => {
    let l = capas.get(clave);
    if (l) { capas.delete(clave); capas.set(clave, l); return l; }
    l = J.lienzo(Math.max(1, Math.round(w * dpr)), Math.max(1, Math.round(h * dpr)));
    const c = l.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); pinta(c);
    capas.set(clave, l); puntos += l.width * l.height;
    for (const [k, v] of capas) { if (puntos < 14e6 || k === clave) break; puntos -= v.width * v.height; v.width = v.height = 0; capas.delete(k); }
    return l;
  };
}
J.version = (est) => (J.quieto || !est.versiones ? 0 : Math.floor(performance.now() / 480) % est.versiones);

// ---- La caja por dentro, en isométrica ----
// Con zoom se dibuja más grande que el lienzo y se enseña un trozo: lo que sobra se lo come el borde. La vista sigue al animal.
J.ZOOM = [1, 1.35, 1.8, 2.4, 3];
J.escenaCaja = (cv, est, k, t, { avisos = [], zona = true, encima = null, zoom = 1, contorno = false } = {}) => J.enLienzo(cv, (c, w, h, dpr) => {
  const v = J.version(est), W = Math.round(w * zoom), H = Math.round(h * zoom), m = Math.min(W, H) * 0.03;
  const camara = (ctx) => { const g = new J.Camara(ctx, est, J.VISTAS.iso).encuadra(J.volumen(k), m, m * 1.2, W - m * 2, H - m * 2.4); g.version = v; return g; };
  const fija = J.capa(['iso', est.id, W, H, dpr, J.firmaCaja(k), v].join(), W, H, dpr, (q) => { est.fondo(q, W, H, 'caja'); J.capaFija(camara(q), k); });
  const g = camara(c); let px = 0, py = 0;
  if (zoom > 1) {
    const [rx, ry] = g.P(k.rata.x, k.rata.y, 0.5), V = cv.mira, igual = V && V.k === k && V.zoom === zoom && V.w === w, dt = igual ? Math.min(0.1, Math.max(0, t - V.t)) : 0;
    // Solo se mueve si el animal se sale del centro, para que no baile.
    const va = (a, r, lado, total) => J.limita(J.limita(a, r - lado * 0.62, r - lado * 0.38), 0, total - lado), qx = va(igual ? V.x : rx - w / 2, rx, w, W), qy = va(igual ? V.y : ry - h / 2, ry, h, H), f = igual ? 1 - Math.exp(-dt * 3.5) : 1;
    px = igual ? V.x + (qx - V.x) * f : qx; py = igual ? V.y + (qy - V.y) * f : qy; cv.mira = { k, zoom, w, t, x: px, y: py };
  }
  c.save(); c.translate(-px, -py);
  c.drawImage(fija, 0, 0, W, H);
  g.n = 500; J.capaViva(g, k, t, { zona, contorno });
  if (encima) encima(c, g, W, H);
  c.restore();
  const p0 = g.P(0.5, 3.05, 2.05), x0 = J.limita(p0[0] - px, w * 0.18, w * 0.82), y0 = J.limita(p0[1] - py, h * 0.3, h * 0.92);
  c.font = `700 ${J.limita(h * 0.05, 14, 24)}px ${J.LETRA}`; c.textAlign = 'center'; c.lineWidth = 4; c.lineJoin = 'round';
  for (const a of avisos) {
    const x = x0 + a.dx * h * 0.07, y = y0 - (1 - a.vida) * h * 0.09;
    c.globalAlpha = J.limita(a.vida * 1.6, 0, 1); c.strokeStyle = est.pal.muro; c.fillStyle = est.pal.texto; c.strokeText(a.txt, x, y); c.fillText(a.txt, x, y);
  }
  c.globalAlpha = 1;
});

// ---- El laboratorio de perfil ----
// Se reparte en columnas según la forma de la pantalla, así que sirve en vertical.
J.reparte = (n, w, h) => {
  let mejor = [1, n], s = 0;
  for (let c = 1; c <= Math.min(n, 8); c++) { const f = Math.ceil(n / c), e = Math.min(w / c / 8.4, h / f / 7.4); if (e > s * 1.02) { s = e; mejor = [c, f]; } }
  return mejor;
};
// Cada vez redibuja solo unas cuantas cajas, por turnos: con 24 sigue yendo fluido.
// Devuelve las zonas que se pueden pulsar.
J.escenaLab = (cv, est, cajas, t, { hueco = null, marca = -1, rotulo = () => null, presupuesto = 7 } = {}) => {
  const n = Math.max(4, cajas.length + (hueco ? 1 : 0)), zonas = [];      // siempre se ven al menos cuatro estantes
  let papel;
  const celda = (c, z, cw, ch, dpr) => {
    const abajo = 0.3, suelo = ch * (1 - abajo), f = J.limita(ch * 0.075, 10, 15), k = z.k;
    c.save(); c.beginPath(); c.rect(z.x, z.y, cw, ch); c.clip(); c.translate(z.x, z.y);
    const camara = (ctx) => { const g = new J.Camara(ctx, est, J.VISTAS.lateral).encuadra(J.volumen(k || { ap: { comedero: 1 } }), cw * 0.06, ch * 0.06, cw * 0.88, ch * (0.92 - abajo)); g.oy += suelo - g.P(0, J.CAJA.D, -0.5)[1]; g.version = Math.abs(z.i) % 3; return g; };
    const estante = (ctx) => { const g = new J.Camara(ctx, est, J.VISTAS.lateral), a = Math.max(3, ch * 0.028); g.k = Math.min(1, cw / 260); est.cara(g, [[-4, suelo], [cw + 4, suelo], [cw + 4, suelo + a], [-4, suelo + a]], 'estante', 1, {}); };
    const base = J.capa(['lab', est.id, cw, ch, dpr, k ? J.firmaCaja(k) : z.vacio ? 'trasto' + (z.n % 3) : 'hueco', Math.abs(z.i) % 3].join(), cw, ch, dpr, (q) => { estante(q); if (k) J.capaFija(camara(q), k); else if (z.vacio) J.trasto(camara(q), z.n % 3); });
    c.drawImage(papel, z.x * dpr, z.y * dpr, cw * dpr, ch * dpr, 0, 0, cw, ch); c.drawImage(base, 0, 0, cw, ch);
    const x = cw * 0.06, y = suelo + ch * 0.045, a = cw * 0.88, b = ch * (abajo - 0.075);
    if (z.vacio) { /* un estante sin caja: solo lo que haya encima */ }
    else if (z.hueco) {
      c.strokeStyle = c.fillStyle = est.pal.texto; c.globalAlpha = 0.6; c.lineWidth = 1.5; c.setLineDash([6, 6]); c.strokeRect(x, ch * 0.12, a, ch * (0.86 - abajo)); c.setLineDash([]); c.globalAlpha = 1;
      c.textAlign = 'center'; c.font = `600 ${J.limita(f * 1.1, 12, 17)}px ${J.LETRA}`; hueco.split('\n').forEach((l, i) => c.fillText(l, x + a / 2, ch * 0.36 + i * f * 1.5));
    } else {
      const g = camara(c); g.n = 500; J.capaViva(g, k, t);
      if (k.conCurva) J.registro(c, k, x, y, a, b, { ventana: 60, tope: 50, mini: true }); else { c.fillStyle = '#1b1713'; c.fillRect(x, y, a, b); }
      c.font = `600 ${f}px ${J.LETRA}`; const q = rotulo(k), justo = b < f * 2.5;      // en qué investigación está; en naranja si le falta algo. Si no cabe, solo el color
      c.textAlign = 'left'; c.fillStyle = justo && q && !q[1] ? '#f2b04e' : '#efe5cf'; const nv = k.atasco ? ': atascado' : J.partida?.aviso(k) ? (k.perdida ? (k.especie === 'paloma' ? ': ya no pica' : ': ya no aprieta') : k.fase < 2 ? ': sin moldear' : ': a medias') : ''; c.fillText(k.animal.nombre + (c.measureText(k.animal.nombre + nv).width < a - 8 ? nv : nv && ' !'), x + 5, y + f + 1);
      if (q && !justo) { c.font = `${f * 0.86}px ${J.LETRA}`; c.fillStyle = q[1] ? '#a9cdbb' : '#f2b04e'; let s = q[0]; while (s.length > 4 && c.measureText(s).width > a - 10) s = `${s.slice(0, -2).trimEnd()}…`; c.fillText(s, x + 5, y + f * 2.05 + 1); }
      if (z.i === marca) { c.strokeStyle = '#d9a441'; c.lineWidth = 2.5; c.strokeRect(3, 3, cw - 6, ch - 6); }
    }
    c.restore();
  };
  J.enLienzo(cv, (c, w, h, dpr, nuevo) => {
    const [cols, filas] = J.reparte(n, w, h), cw = Math.floor(w / cols), ch = Math.min(Math.floor(h / filas), Math.floor(cw * 0.98)), x0 = Math.floor((w - cw * cols) / 2), y0 = Math.floor((h - ch * filas) / 2);
    papel = J.capa(['papel', est.id, w, h, dpr].join(), w, h, dpr, (q) => est.fondo(q, w, h, 'celda'));
    for (let i = 0; i < n; i++) zonas.push({ i: i < cajas.length ? cajas[i].i : -1, k: cajas[i], x: x0 + (i % cols) * cw, y: y0 + Math.floor(i / cols) * ch, w: cw, h: ch, n: i, hueco: !!hueco && i === cajas.length, vacio: i > cajas.length || (!hueco && i === cajas.length) });
    const firma = [est.id, w, h, n, hueco, cajas[0]?.i].join(), todo = nuevo || cv.firma !== firma;
    if (todo) { cv.firma = firma; cv.turno = 0; c.drawImage(papel, 0, 0, w, h); }
    const empieza = performance.now(); let hechas = 0;
    while (hechas < n && (todo || performance.now() - empieza < presupuesto)) { celda(c, zonas[cv.turno++ % n], cw, ch, dpr); hechas++; }
  });
  return zonas;
};

// Cuánto rato enseña la curva, en segundos. 0 = desde el principio.
J.RATOS = [[30, '30 segundos'], [60, '1 minuto'], [180, '3 minutos'], [600, '10 minutos'], [1800, '30 minutos'], [3600, '1 hora'], [0, 'Todo']];
J.rato = (k, i) => J.RATOS[i][0] || Math.max(60, k.larga ? k.t - k.larga.desde : 0);
J.RAYAS = [5, 10, 30, 60, 300, 600, 1800, 3600, 7200];
J.raya = (ventana) => J.RAYAS.find((s) => ventana / s <= 12) || 14400;        // cada cuánto va una raya de arriba abajo
// Copia quieta de una caja, con lo justo para dibujar su curva más tarde.
J.fotoCurva = (k) => ({ nombre: k.animal.nombre, especie: k.especie, deControl: k.deControl, t: k.t, total: k.total, curva: k.curva.slice(), larga: k.larga && { ...k.larga, n: k.larga.n.slice(), r: k.larga.r.slice() } });
// Lo que cabe en el rato que se enseña. antes = cuántas llevaba al empezar ese rato
J.tramo = (k, ventana) => {
  const largo = ventana > 180 && !!k.larga; let v;
  if (largo) {
    const L = k.larga, desde = k.t - ventana; let m = k.total; v = [];
    for (let i = L.n.length - 1; i >= 0; i--) { const fin = Math.min(k.t, L.desde + (i + 1) * L.paso); if (fin < desde) break; v.push([fin, m, L.r[i], L.n[i]]); m -= L.n[i]; }
    v.reverse();
  } else { let ini = k.curva.length; while (ini > 0 && k.curva[ini - 1][0] > k.t - ventana) ini--; v = k.curva.slice(ini); }
  return { largo, v, antes: v.length ? v[0][1] - (v[0][3] ?? 1) : k.total };
};
// Varias curvas a la vez, cada una con la de control encima. Mismo rato, misma altura y todas desde cero, para que se puedan comparar.
J.registros = (lienzos, fotos, ventana, control) => {
  const fijo = 1.06 * Math.max(20, ...[...fotos, ...(control ? [control] : [])].map((k) => k.total - J.tramo(k, ventana).antes));
  fotos.forEach((k, i) => J.enLienzo(lienzos[i], (c, w, h) => J.registro(c, k, 0, 0, w, h, { ventana, fijo, control })));
};
J.AZUL = '#7db4e6';                      // la rata de control, en todas las curvas
// Registro acumulativo: cada respuesta sube un escalón; al llegar arriba, la pluma vuelve abajo.
// Con ratos largos va por tramos y la altura se ajusta a lo que haya apretado: si no, serían todo subidas y bajadas de la pluma.
J.registro = (c, k, x, y, w, h, { ventana = 75, tope = 60, mini = false, fijo = 0, control = null } = {}) => {
  const suyo = J.tramo(k, ventana);
  if (fijo) tope = fijo;
  else if (!mini) {                              // que la pluma no vuelva abajo más de dos o tres veces; con margen, para que la altura no baile
    const T = [40, 100, 250, 500, 1000, 2500, 5000, 10000, 25000], n = k.total - suyo.antes, E = k.altura?.de === ventana ? k.altura : (k.altura = { de: J.RATOS.some((r) => r[0] === ventana) ? ventana : 0, i: 0 });
    while (E.i < T.length - 1 && n > T[E.i] * 2.5) E.i++; while (E.i > 0 && n < T[E.i - 1] * 2) E.i--; tope = T[E.i];
  }
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#1b1713'; c.fillRect(x, y, w, h);
  if (!mini) {
    c.strokeStyle = 'rgba(239,229,207,.09)'; c.lineWidth = 1; c.beginPath();
    const cada = J.raya(ventana); for (let s = Math.floor(k.t / cada) * cada; s > k.t - ventana; s -= cada) { const X = x + w * (1 - (k.t - s) / ventana) - w * 0.03; c.moveTo(X, y); c.lineTo(X, y + h); }
    c.stroke();
  }
  // cero = desde dónde se cuenta la altura
  const traza = (k, { largo, v, antes }, cero, color) => {
    const X = (t) => x + w * 0.97 * (1 - (k.t - t) / ventana), Y = (n) => y + h - 3 - (((n - cero) % tope) / tope) * (h - 8);
    c.strokeStyle = color; c.lineWidth = mini ? 1.2 : 1.8; c.lineJoin = 'round'; c.beginPath();
    let n = antes; c.moveTo(x, Y(n));
    for (const [t, m] of v) {
      if (!largo) c.lineTo(X(t), Y(n));
      if (Math.floor((m - cero) / tope) !== Math.floor((n - cero) / tope)) c.lineTo(X(t), y + 3);
      c.lineTo(X(t), Y(m)); n = m;
    }
    c.lineTo(X(k.t), Y(n)); c.stroke();
    c.strokeStyle = '#e8a93a'; c.lineWidth = mini ? 1 : 1.6; c.beginPath();
    const l = mini ? 3.5 : largo ? 5 : 7; let ult = -99;
    for (const [t, m, r] of v) if (r && (!largo || X(t) - ult >= 6)) { ult = X(t); c.moveTo(X(t), Y(m)); c.lineTo(X(t) + l, Y(m) + l); }
    c.stroke();
    c.fillStyle = k.deControl ? color : '#e8a93a'; c.beginPath(); c.arc(X(k.t), Y(n), mini ? 2 : 3.5, 0, J.TAU); c.fill();
  };
  if (control) { const s = J.tramo(control, ventana); traza(control, s, s.antes, J.AZUL); }
  traza(k, suyo, fijo ? suyo.antes : 0, k.deControl ? J.AZUL : '#efe5cf');
  c.restore();
};
