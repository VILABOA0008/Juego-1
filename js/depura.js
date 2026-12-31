// Informe para arreglar fallos: qué ha pasado en el último rato y la partida entera, listo para pegar en el chat.
// Se copia en Juego, Datos. No sale del navegador si no lo pegas tú.
{
  const hechos = [], fallos = [], TOPE = 120, hora = () => Math.round(performance.now() / 100) / 10;
  const apunta = (tipo, txt) => { hechos.push([hora(), tipo, txt]); if (hechos.length > TOPE) hechos.shift(); };
  J.fallo = (e, donde = '') => { const txt = `${donde} ${e?.stack || e?.message || e}`.trim().slice(0, 600); if (fallos.length < 12 && !fallos.some((f) => f[1] === txt)) fallos.push([hora(), txt]); };
  window.addEventListener('error', (e) => J.fallo(e.error || e.message));
  window.addEventListener('unhandledrejection', (e) => J.fallo(e.reason, 'promesa'));
  document.addEventListener('click', (e) => { const b = e.target.closest?.('button, input, summary, canvas'); if (b) apunta('toca', `${b.id ? '#' + b.id + ' ' : ''}${(b.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50)}`.trim()); }, true);
  window.addEventListener('hashchange', () => apunta('pestaña', location.hash));

  // Se llama en cada cuadro: apunta los cambios de lo que hace la rata que se está mirando y cuenta cuadros por segundo.
  let antes = '', cuadros = 0, desde = 0, fps = 0;
  J.vigila = (p) => {
    const a = performance.now(); cuadros++; if (a - desde > 1000) { fps = Math.round(cuadros * 1000 / (a - desde)); cuadros = 0; desde = a; }
    const k = p.caja, s = `${k.i + 1} ${k.rotulo}`; if (s !== antes) { antes = s; apunta('rata', s); }
  };
  J.informe = (p, extra = {}) => {
    p.guardar(); const k = p.caja, r = (x) => (typeof x === 'number' ? Math.round(x * 100) / 100 : x);
    return JSON.stringify({
      informe: 1, version: document.querySelector('script[src*="?v="]')?.src.split('?v=')[1], navegador: navigator.userAgent,
      pantalla: [innerWidth, innerHeight, devicePixelRatio], fps, segundos: hora(), ...extra, fallos, hechos,
      rata: { caja: k.i + 1, rotulo: k.rotulo, accion: k.accion && Object.fromEntries(Object.entries(k.accion).filter(([, v]) => typeof v !== 'object').map(([a, v]) => [a, r(v)])), x: r(k.rata.x), y: r(k.rata.y), fuentes: k.fuentes(), vale: k.vale },
      faltas: p.marcha.map((m) => [m.id, m.cajas.map((i) => p.falta(m, p.cajas[i]) || 'bien')]),
      ajustes: J.lee('skinner-ajustes', null), partida: J.lee(p.clave, null),
    });
  };
}
