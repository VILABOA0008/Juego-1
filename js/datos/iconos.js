// Dibujo de cada investigación: la curva que produce, cuando la tiene. Trazos en un cuadro de 44 × 30.
// Sin clase, tinta; "m", en naranja; "b", bolita; "s", línea de puntos.
{
  const linea = (f, n = 40) => 'M' + Array.from({ length: n + 1 }, (_, i) => { const x = i / n; return `${(2 + x * 40).toFixed(1)} ${(28 - J.limita(f(x), 0, 1) * 26).toFixed(1)}`; }).join('L');
  const marcas = (l, f) => l.map((x) => `M${(2 + x * 40).toFixed(1)} ${(28 - f(x) * 26).toFixed(1)}l3.5 4`).join('');
  const c = (f, m = [], n) => `<path d="${linea(f, n)}"/>${m.length ? `<path class="m" d="${marcas(m, f)}"/>` : ''}`;
  const trozos = (x, n, g) => { const k = Math.min(n - 1, Math.floor(x * n)); return (k + g(x * n - k)) / n; };
  const feston = (x) => trozos(x, 3, (u) => u ** 3.2), carrera = (x) => trozos(x, 3, (u) => (u < 0.42 ? 0 : (u - 0.42) / 0.58));
  J.ICONOS = {
    moldeamiento: '<path class="s" d="M4 27a18 18 0 0 1 36 0M11 27a11 11 0 0 1 22 0"/><path d="M17 27a5 5 0 0 1 10 0"/><circle class="b" cx="22" cy="26" r="2"/>',
    efecto: '<path d="M4 6v20M4 14h16M20 9v10"/><circle class="b" cx="31" cy="17" r="3.4"/><path class="m" d="M25 25h14"/>',
    registro: '<path d="M3 27h6v-5h5v-5h6v-4h6V8h7V4h8"/>',
    otras: '<path d="M33 9a13 11 0 1 0 2 10"/><path d="M35 3v8h-8"/><circle class="b" cx="22" cy="16" r="2"/>',
    sensores: '<path d="M4 6v20M40 6v20"/><path class="s" d="M7 10h30"/><path class="m" d="M29 21a8 6 0 1 1-3-5"/><path class="m" d="M27 11l-1 5-5-1"/><circle class="b" cx="37" cy="10" r="2"/>',
    aseo: '<path d="M12 27c-4-8-2-18 10-18s14 10 10 18"/><path d="M13 11C9 9 9 3 14 4M31 11c4-2 4-8-1-7"/><path class="m" d="M6 4l32 24"/>',
    extincion: c((x) => 0.9 * (1 - Math.exp(-3.4 * x)) + 0.035 * Math.sin(x * 17) * (1 - x)),
    reaprender: c((x) => (x < 0.42 ? 0.42 * (1 - Math.exp(-8 * x)) : x < 0.64 ? 0.406 : 0.406 + (x - 0.64) * 1.7), [0.68, 0.78, 0.88]),
    intervalo: c(feston, [0.333, 0.666, 0.995]),
    click: '<path d="M5 11h7l8-7v22l-8-7H5z"/><path class="m" d="M26 10c3 3 3 7 0 10M31 6c6 5 6 13 0 18M36 2c9 8 9 18 0 26"/>',
    control: `${c((x) => x * 0.95)}<path class="m" d="M2 27h14v-3h16v-2h10"/>`,
    razon: c(carrera, [0.333, 0.666, 0.995]),
    gratis: c((x) => (x < 0.35 ? x * 1.75 : 0.61 + (x - 0.35) * 0.3), [0.15, 0.35, 0.55, 0.75, 0.95]),
    castigo: c((x) => (x < 0.33 ? x * 1.4 : x < 0.62 ? 0.46 + (x - 0.33) * 0.12 : 0.5 + (x - 0.62) * 1.3)) + '<path class="m" d="M19 3l-4 7h5l-4 7"/>',
    discriminacion: '<circle cx="22" cy="12" r="8"/><path d="M18 20v5h8v-5"/><path class="m" d="M4 12h5M35 12h5M9 2l3 3M35 2l-3 3"/>',
    variables: c((x) => x * 0.97, [0.1, 0.19, 0.42, 0.5, 0.78, 0.9]),
    bateria: '<path d="M3 4h10v9H3zM17 4h10v9H17zM31 4h10v9H31zM3 18h10v9H3zM17 18h10v9H17z"/><path class="m" d="M31 18h10v9H31z"/>',
    supersticion: '<path d="M22 16c0-3 5-3 5 1 0 6-11 6-11-1 0-9 17-9 17 1 0 11-23 11-23-1"/><circle class="b" cx="38" cy="5" r="2.6"/>',
    razonprog: c((x) => [0, 0.14, 0.34, 0.6, 0.9][x < 0.1 ? 1 : x < 0.28 ? 2 : x < 0.6 ? 3 : 4] * Math.min(1, x < 0.1 ? x * 10 : 1) - (x > 0.6 ? 0.18 : 0)),
    drl: '<path d="M3 27h11v-7h11v-7h11V6h6"/><path class="m" d="M8 5a5 5 0 1 0 .1 0M8 7v3h3"/>',
    polidipsia: '<path d="M22 3c6 8 9 12 9 16a9 9 0 0 1-18 0c0-4 3-8 9-16z"/><path class="m" d="M18 20c0 3 2 4 4 4"/>',
    rueda: '<circle cx="22" cy="15" r="12"/><path class="m" d="M22 3v24M10 15h24M13.500 6.500l17 17M30.500 6.500l-17 17"/>',
    herencia: '<path d="M2 27c7 0 8-20 13-20s6 20 13 20"/><path class="m" d="M16 27c7 0 8-20 13-20s6 20 13 20"/>',
    palomar: '<path d="M8 24c-3-9 4-13 9-13 0-5 8-8 11-2l6 2-6 2c1 7-5 12-12 12-3 0-6 0-8-1z"/><circle class="b" cx="25" cy="9" r="1.4"/>',
    cadena: '<path d="M8 3v13M36 14v13h-9V14z"/><circle class="b" cx="8" cy="19" r="3.4"/><path class="m" d="M14 18c6-10 12-10 16-7M27 7l4 4-5 2"/>',
    ansiedad: c((x) => (x < 0.4 ? x * 1.2 : x < 0.7 ? 0.48 : 0.48 + (x - 0.7) * 1.4)) + '<path class="m" d="M18 27h12M18 24v3M30 24v3"/>',
    ambiente: '<path d="M4 27V9l18-6 18 6v18z"/><path class="m" d="M12 27V13M19 27V13M12 17h7M12 22h7"/><circle class="b" cx="31" cy="22" r="4"/>',
    etiqueta: '<path d="M4 15l9-10h27v20H13z"/><circle class="b" cx="13" cy="15" r="1.800"/><path class="m" d="M20 12h14M20 18h9"/>',
    automoldeo: '<circle cx="15" cy="14" r="8"/><path class="m" d="M15 1v3M15 24v3M2 14h3M6 5l2 2M6 23l2-2"/><circle class="b" cx="35" cy="24" r="2.200"/><path d="M27 14h11M35 11l3 3-3 3"/>',
    eleccion: `${c((x) => x * 0.95)}<path class="m" d="${linea((x) => x * 0.32)}"/>`,
    evitacion: '<path d="M3 27l9-6 8-5 9-6 12-7"/><path class="m" d="M33 13l-5 8h7l-5 7"/>',
    deriva: '<circle cx="20" cy="16" r="10"/><path class="m" d="M28 5l3 3 3-3 3 3M28 28l3-3 3 3 3-3"/><circle class="b" cx="17" cy="13" r="1.500"/>',
    espejo: '<path d="M3 15c9-14 29-14 38 0-9 14-29 14-38 0z"/><circle class="b" cx="22" cy="15" r="4.500"/>',
  };
  J.icono = (id) => `<svg class="icono" viewBox="0 0 44 30" aria-hidden="true">${J.ICONOS[id] || ''}</svg>`;
}
