// El árbol de investigaciones: de izquierda a derecha, con enlaces curvos.
{
  // ---- Colocación ----
  const mapa = J.$('#mapa'), dentro = J.$('#ramas'), nodos = new Map(), lista = J.INVESTIGACIONES.filter((d) => d.juego).sort((a, b) => a.juego.pos[0] - b.juego.pos[0] || a.juego.pos[1] - b.juego.pos[1]);
  const ocupado = new Set(lista.map((d) => d.juego.pos.join())), cols = Math.max(...lista.map((d) => d.juego.pos[0])) + 1, filas = Math.max(...lista.map((d) => d.juego.pos[1])) + 1;
  let M = null, enlaces = [];
  const mide = () => { const chico = mapa.clientWidth < 700, alto = J.limita((mapa.clientHeight - 24) / filas, chico ? 70 : 74, 104); return { w: chico ? 172 : 186, h: 62, dx: chico ? 214 : 252, dy: alto, x0: 18, y0: 14, alto }; };
  const punto = (d, lado) => { const [q, f] = d.juego.pos; return [M.x0 + q * M.dx + (lado ? M.w : 0), M.y0 + f * M.dy + M.h / 2]; };
  // Curva suave. Si salta columnas, va por una fila libre y gira donde hay sitio.
  const camino = (a, b) => {
    const [x1, y1] = punto(a, 1), [x2, y2] = punto(b, 0), [c1, f1] = a.juego.pos, [c2, f2] = b.juego.pos, libre = (f) => { for (let i = c1 + 1; i < c2; i++) if (ocupado.has(`${i},${f}`)) return false; return true; };
    const hueco = M.dx - M.w, s = (xa, ya, xb, yb) => `C${xa + (xb - xa) * 0.55} ${ya} ${xb - (xb - xa) * 0.55} ${yb} ${xb} ${yb}`;
    const largo = x2 - x1, onda = (xa, xb, y) => `C${xa + (xb - xa) * 0.3} ${y + 9} ${xb - (xb - xa) * 0.3} ${y - 9} ${xb} ${y}`;
    if (y1 === y2) return `M${x1} ${y1}${onda(x1, x2, y1)}`;
    if (c2 - c1 === 1) return `M${x1} ${y1}${s(x1, y1, x2, y2)}`;
    if (libre(f2)) return `M${x1} ${y1}${s(x1, y1, x1 + hueco, y2)}${onda(x1 + hueco, x2, y2)}`;
    if (libre(f1)) return `M${x1} ${y1}${onda(x1, x2 - hueco, y1)}${s(x2 - hueco, y1, x2, y2)}`;
    return `M${x1} ${y1}C${x1 + largo * 0.4} ${y1} ${x2 - largo * 0.4} ${y2} ${x2} ${y2}`;
  };
  const coloca = () => {
    M = mide(); dentro.style.width = `${M.x0 * 2 + (cols - 1) * M.dx + M.w}px`; dentro.style.height = `${M.y0 * 2 + (filas - 1) * M.dy + M.h}px`;
    enlaces = lista.flatMap((d) => d.juego.req.map((r) => [J.inv(r), d]));
    J.$('#lineas').innerHTML = enlaces.map(([a, b]) => `<path d="${camino(a, b)}"/>`).join('');
    for (const d of lista) { const b = nodos.get(d.id), [x, y] = punto(d, 0); Object.assign(b.style, { left: `${x}px`, top: `${y - M.h / 2}px`, width: `${M.w}px`, height: `${M.h}px` }); }
    pintaArbol(true);
  };
  for (const d of lista) {
    const b = document.createElement('button'); b.className = 'nodo'; b.innerHTML = `${J.icono(d.id)}<b lang="es">${d.juego.corto || d.nombre}</b><span></span><i></i>`;
    b.onclick = () => { if (!arrastrado) J.abreInv(d.id); }; nodos.set(d.id, b); dentro.append(b);
  }

  const TXT = { publicada: () => 'Publicada', lista: () => 'Lista para publicar', libre: () => 'Disponible', bloqueada: (d, p) => { const f = d.juego.req.filter((r) => !p.desc[r]); return f.length > 1 ? `Faltan ${f.length} anteriores` : 'Falta la anterior'; } };
  const pintaArbol = (J.pintaArbol = (todo) => {
    const p = J.partida; if (!M || !p) return;
    for (const d of lista) {
      const b = nodos.get(d.id), e = p.estado(d), r = p.run(d.id), v = r && p.avance(r);
      const t = e === 'marcha' ? (!r.cajas.length ? 'Sin cajas' : v.tiempo < 1 ? (r.vel ? `Quedan ${J.tiempo(v.quedan)}` : 'Le falta algo') : `${v.a} de ${v.b}`) : TXT[e](d, p);
      const lejos = p.lejos(d), n = lejos ? '¿…?' : d.juego.corto || d.nombre, s = lejos ? 'Más adelante' : t; J.fondo(b, lejos ? null : d.id); if (b.children[1].textContent !== n) b.children[1].textContent = n;
      if (b.dataset.e !== e || b.classList.contains('lejos') !== lejos) { b.dataset.e = e; b.classList.toggle('lejos', lejos); todo = true; }
      if (b.children[2].textContent !== s) b.children[2].textContent = s;
      b.children[3].style.width = r ? `${(v.total * 100).toFixed(1)}%` : '0';
    }
    if (todo) [...J.$('#lineas').children].forEach((l, i) => { const [a, b] = enlaces[i], ea = p.estado(a), eb = p.estado(b); l.setAttribute('class', eb === 'publicada' ? 'hecha' : ea === 'publicada' ? 'viva' : ''); });
  });

  // ---- Navegación: arrastrar con el ratón, y al abrir se centra en lo que toca ----
  let agarre = null, arrastrado = false;
  mapa.onpointerdown = (e) => { arrastrado = false; if (e.pointerType === 'mouse' && e.button === 0) agarre = [e.clientX, e.clientY, mapa.scrollLeft, mapa.scrollTop]; };
  window.addEventListener('pointermove', (e) => { if (!agarre) return; const dx = e.clientX - agarre[0], dy = e.clientY - agarre[1]; if (!arrastrado && Math.hypot(dx, dy) < 6) return; arrastrado = true; mapa.classList.add('agarrado'); mapa.scrollLeft = agarre[2] - dx; mapa.scrollTop = agarre[3] - dy; });
  window.addEventListener('pointerup', () => { agarre = null; mapa.classList.remove('agarrado'); });
  mapa.addEventListener('wheel', (e) => { if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || mapa.scrollHeight > mapa.clientHeight + 4) return; e.preventDefault(); mapa.scrollLeft += e.deltaY; }, { passive: false });
  J.centraArbol = (id) => {
    coloca(); const p = J.partida, orden = ['lista', 'libre', 'marcha'], d = id ? J.inv(id) : orden.map((e) => lista.find((x) => p.estado(x) === e)).find(Boolean) || J.inv('espejo');
    const [x, y] = punto(d, 0); mapa.scrollLeft = x + M.w / 2 - mapa.clientWidth / 2; mapa.scrollTop = y - mapa.clientHeight / 2;
  };
  window.addEventListener('resize', () => { if (document.body.dataset.hoja === 'arbol') coloca(); });
}
