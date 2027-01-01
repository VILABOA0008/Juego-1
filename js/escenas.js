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
      c.textAlign = 'left'; c.fillStyle = justo && q && !q[1] ? '#f2b04e' : '#efe5cf'; const nv = k.deControl ? ': control' : k.atasco ? ': atascado' : J.partida?.aviso(k) ? (k.perdida ? (k.especie === 'paloma' ? ': ya no pica' : ': ya no aprieta') : k.fase < 2 ? ': sin moldear' : ': a medias') : ''; c.fillText(k.animal.nombre + (c.measureText(k.animal.nombre + nv).width < a - 8 ? nv : nv && ' !'), x + 5, y + f + 1);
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
// Copia quieta de una caja, con lo justo para dibujar su curva más tarde. La de control y los clones llevan un libro con todo lo que hicieron.
J.fotoCurva = (k) => ({ nombre: k.animal.nombre, especie: k.especie, deControl: k.deControl, t: k.t, total: k.total, curva: k.curva.slice(), larga: k.larga && { ...k.larga, n: k.larga.n.slice(), r: k.larga.r.slice() }, cambios: J.cambiosDe(k).map((c) => c.slice()), clon: k.clon ? J.fotoLibro(k.clon) : null });
J.fotoLibro = (k) => ({ nombre: k.animal.nombre, deControl: k.deControl, t: k.t, nace: k.nace, reciente: (k.reciente || []).slice(), libro: { ...k.libro, n: Object.fromEntries(Object.entries(k.libro?.n || {}).map(([x, v]) => [x, { ...v }])) } });

// ---- Qué cuenta la curva y cuándo ha cambiado: [cuándo, qué, desde qué nivel, programa, número, modos, si lleva raya] ----
J.COLOR = { palanca: '#efe5cf', acercarse: '#84c873', erguir: '#f2906f', girar: '#b99cf4', patas: '#45c2b6', canica: '#e88bba' };       // cada movimiento, el suyo; siempre con su nombre al lado
J.AZUL = '#7db4e6';                      // la rata de control, en todas las curvas
J.AMARILLO = '#ffe14a';                  // los clones, a rayas
J.cambiosDe = (k) => (k.prueba ? [...k.cambios, k.prueba.c] : k.cambios || []);
J.corto = (x, especie) => ({ palanca: especie === 'paloma' ? 'Picar el disco' : 'Apretar la palanca', acercarse: 'Acercarse', erguir: 'Estirarse', girar: 'Dar vueltas', patas: especie === 'paloma' ? 'Atusarse' : 'Lavarse', canica: 'La canica' }[x] || x);
J.queCambio = (a, c, especie) => {
  const P = J.PROGRAMAS[c[3]], prog = P && (a[3] !== c[3] || a[4] !== c[4]) ? `${J.nombreProg(c[3], especie, c[1])}${P.escala ? ` ${c[4]}${P.uni === 's' ? ' s' : ''}` : ''}` : '', M = { l: ['Solo con luz', 'Sin contar la luz'], g: ['Con golpe', 'Sin golpe'], t: ['Con tono y descarga', 'Sin tono'] };
  return [a[1] !== c[1] ? J.corto(c[1], especie) : '', prog, ...Object.keys(M).map((m) => (a[5].includes(m) === c[5].includes(m) ? '' : M[m][c[5].includes(m) ? 0 : 1]))].filter(Boolean).join(', ');
};
// Los movimientos que salen en el rato que se enseña, en orden.
J.contados = (k, ventana) => { const C = J.cambiosDe(k), l = C.filter((c, i) => !C[i + 1] || C[i + 1][0] > k.t - ventana).map((c) => c[1]); return [...new Set(l.length ? l : ['palanca'])]; };
// Lo que cabe en el rato que se enseña. antes = cuántas llevaba al empezar ese rato
J.tramo = (k, ventana, tramos = ventana > 180) => {
  const largo = tramos && !!k.larga; let v;
  if (largo) {
    const L = k.larga, desde = k.t - ventana; let m = k.total; v = [];
    for (let i = L.n.length - 1; i >= 0; i--) { const fin = Math.min(k.t, L.desde + (i + 1) * L.paso); if (fin < desde) break; v.push([fin, m, L.r[i], L.n[i]]); m -= L.n[i]; }
    v.reverse();
  } else { let ini = k.curva.length; while (ini > 0 && k.curva[ini - 1][0] > k.t - ventana) ini--; v = k.curva.slice(ini); }
  return { largo, v, antes: v.length ? v[0][1] - (v[0][3] ?? 1) : k.total };
};
// Cuántas veces ha hecho otra rata (q: la de control o un clon) lo mismo que se le estaba contando a k en cada momento. Con los relojes ya en hora con k.
J.sigue = (q, k, ventana, suyo, tramos = ventana > 180) => {
  const C = J.cambiosDe(k), d = k.t - q.t, desde = k.t - ventana, v = [], nace = q.nace === undefined ? -Infinity : q.nace + d; let i = 0, m = 0;
  const clave = (t) => { while (i < C.length - 1 && C[i + 1][0] <= t) i++; return C.length ? C[i][1] + C[i][2] : 'palanca0'; };
  if (tramos) {
    const L = q.libro, n = L?.n ? Math.floor((q.t - L.desde) / L.paso) : -1;
    for (let j = n < 0 ? 0 : Math.max(0, Math.floor((q.t - ventana - L.desde) / L.paso)); j <= n; j++) { const fin = Math.min(k.t, L.desde + (j + 1) * L.paso + d), x = L.n[clave(fin - L.paso / 2)]?.[j]; if (x && fin >= desde) v.push([fin, (m += x)]); }
  } else for (const [t, que] of q.reciente || []) if (t + d > desde && que === clave(t + d)) v.push([t + d, ++m]);
  // Un clon sale de la línea de su rata: hasta ese momento eran la misma. Y la de control, también, para comparar las dos pendientes desde que entró.
  let base = 0; if (nace > desde && suyo) { for (const [t, x] of suyo.v) { if (t > nace) break; base = x - suyo.antes; } }
  return { v, largo: tramos, base, desde: Math.max(nace, desde), alto: base + m };
};
// Varias curvas a la vez, cada una con la de control y su clon encima. Mismo rato, misma altura y todas desde cero, para que se puedan comparar.
J.registros = (lienzos, fotos, ventana, control) => {
  const alto = fotos.flatMap((k) => { const s = J.tramo(k, ventana); return [k.total - s.antes, control ? J.sigue(control, k, ventana, s).alto : 0, k.clon ? J.sigue(k.clon, k, ventana, s).alto : 0]; }), fijo = 1.06 * Math.max(20, ...alto);
  fotos.forEach((k, i) => J.enLienzo(lienzos[i], (c, w, h) => J.registro(c, k, 0, 0, w, h, { ventana, fijo, control, clon: k.clon })));
};
// Registro acumulativo: cada vez que hace lo que se premia sube un escalón; al llegar arriba, la pluma vuelve abajo.
// Con ratos largos va por tramos y la altura se ajusta a lo que haya hecho: si no, serían todo subidas y bajadas de la pluma.
J.registro = (c, k, x, y, w, h, { ventana = 75, tope = 60, mini = false, fijo = 0, control = null, clon = null } = {}) => {
  // En directo y con otras al lado, todas cuentan desde el mismo momento, para que se puedan comparar: un poco antes de lo que se ve, y ese
  // momento avanza a saltos de un cuarto de gráfico, que es cuando bajan todas a la vez. Sola, va con la pluma de siempre.
  const juntas = !fijo && !mini && !!(control || clon), de = J.RATOS.some((r) => r[0] === ventana) ? ventana : 0, salto = ventana / 4, hondo = juntas && de ? k.t - Math.floor((k.t - ventana) / salto) * salto : ventana, tramos = ventana > 180;
  const suyo = J.tramo(k, hondo, tramos), C = J.cambiosDe(k), otras = [[control, J.AZUL, []], [clon, J.AMARILLO, [5, 3]]].filter((o) => o[0]).map(([q, color, raya]) => ({ q, color, raya, s: J.sigue(q, k, hondo, suyo, tramos) }));
  if (fijo) tope = fijo;
  else if (juntas) {
    const T = [20, 40, 70, 100, 150, 250, 400, 700, 1000, 2500, 5000, 10000, 25000], n = Math.max(k.total - suyo.antes, ...otras.map((o) => o.s.alto)), E = k.altura?.de === de + 0.5 ? k.altura : (k.altura = { de: de + 0.5, i: 0 });
    while (E.i < T.length - 1 && n > T[E.i] * 0.95) E.i++; while (E.i > 0 && n < T[E.i - 1] * 0.75) E.i--; tope = T[E.i];
  } else if (!mini) {                              // que la pluma no vuelva abajo más de dos o tres veces; con margen, para que la altura no baile
    const T = [40, 100, 250, 500, 1000, 2500, 5000, 10000, 25000], n = k.total - suyo.antes, E = k.altura?.de === de ? k.altura : (k.altura = { de, i: 0 });
    while (E.i < T.length - 1 && n > T[E.i] * 2.5) E.i++; while (E.i > 0 && n < T[E.i - 1] * 2) E.i--; tope = T[E.i];
  }
  const X = (t) => x + w * 0.97 * (1 - (k.t - t) / ventana), Y = (n) => y + h - 3 - ((n % tope) / tope) * (h - 8);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#1b1713'; c.fillRect(x, y, w, h);
  if (!mini) {
    c.strokeStyle = 'rgba(239,229,207,.09)'; c.lineWidth = 1; c.beginPath();
    const cada = J.raya(ventana); for (let s = Math.floor(k.t / cada) * cada; s > k.t - ventana; s -= cada) { c.moveTo(X(s), y); c.lineTo(X(s), y + h); }
    c.stroke();
    // Una raya clara por cada cambio de lo que se premia, con su nombre si cabe antes de la siguiente.
    const R = C.map((q, i) => [X(q[0]), q, C[i - 1]]).filter(([a, q]) => q[6] && a > x + 2).filter(([a], i, l) => !l[i + 1] || l[i + 1][0] - a > 5);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.fillStyle = '#fff'; c.beginPath(); for (const [a] of R) { c.moveTo(a, y); c.lineTo(a, y + h); } c.stroke();
    c.font = `600 11.5px ${J.LETRA}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    R.forEach(([a, q, antes], i) => {
      c.beginPath(); c.moveTo(a - 4, y); c.lineTo(a + 4, y); c.lineTo(a, y + 6); c.fill(); if (!antes) return;
      const sitio = (R[i + 1]?.[0] ?? x + w) - a - 10, txt = J.queCambio(antes, q, k.especie), corto = txt.split(', ')[0], pon = [txt, corto].find((s) => c.measureText(s).width < sitio); if (pon) { c.globalAlpha = 0.9; c.fillText(pon, a + 6, y + 12); c.globalAlpha = 1; }
    });
  }
  // paso = cuánto dura cada tramo, o 0 si va vez a vez. Mientras no hace nada, la línea va plana.
  const escalera = (l, n, paso, base, fin, u) => { for (const [t, m] of l) { const a = X(t - paso); if (a > u) c.lineTo(a, Y(n + base)); u = X(t); if (Math.floor((m + base) / tope) !== Math.floor((n + base) / tope)) c.lineTo(X(t), y + 3); c.lineTo(X(t), Y(m + base)); n = m; } if (fin) c.lineTo(X(k.t), Y(n + base)); return n; };
  c.lineJoin = 'round';
  for (const { q, color, raya, s } of otras) {
    c.strokeStyle = color; c.lineWidth = 1.6; c.setLineDash(raya); c.beginPath(); c.moveTo(X(s.desde), Y(s.base)); const n = escalera(s.v, 0, s.largo ? q.libro?.paso || 5 : 0, s.base, true, X(s.desde)); c.stroke(); c.setLineDash([]);
    c.fillStyle = color; c.beginPath(); c.arc(X(k.t), Y(n + s.base), 3, 0, J.TAU); c.fill();
  }
  // La suya, del color de lo que se le cuenta en cada momento.
  const { largo, v, antes } = suyo, base = fijo || juntas ? -antes : 0, color = (i) => (k.deControl ? J.AZUL : J.COLOR[C[i]?.[1]] || J.COLOR.palanca);
  let n = antes, j = 0, i = 0; while (i < C.length - 1 && C[i + 1][0] <= k.t - hondo) i++;
  c.lineWidth = mini ? 1.2 : 2; let px = X(k.t - hondo);
  for (;;) {                                     // un trozo por color
    let f = i + 1; while (f < C.length && color(f) === color(i)) f++; const fin = f < C.length ? C[f][0] : Infinity, l = []; while (j < v.length && v[j][0] < fin) l.push(v[j++]);
    c.strokeStyle = color(i); c.beginPath(); c.moveTo(px, Y(n + base)); n = escalera(l, n, largo ? k.larga.paso : 0, base, f >= C.length, px); if (f < C.length) { px = X(fin); c.lineTo(px, Y(n + base)); } c.stroke(); if (f >= C.length) break; i = f;
  }
  c.strokeStyle = '#e8a93a'; c.lineWidth = mini ? 1 : 1.6; c.beginPath();
  const l = mini ? 3.5 : largo ? 5 : 7; let ult = -99;
  for (const [t, m, r] of v) if (r && (!largo || X(t) - ult >= 6)) { ult = X(t); c.moveTo(X(t), Y(m + base)); c.lineTo(X(t) + l, Y(m + base) + l); }
  c.stroke();
  c.fillStyle = color(C.length - 1); c.beginPath(); c.arc(X(k.t), Y(n + base), mini ? 2 : 3.5, 0, J.TAU); c.fill();
  c.restore();
};
