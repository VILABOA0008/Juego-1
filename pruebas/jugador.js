// Un jugador automático que termina la partida, con reacción de persona. Devuelve cuánto ha tardado y en qué orden publica.
module.exports = (J, MIN = 400) => {
  const p = new J.Partida(), log = [], ini = { moldeamiento: 0 }, m = () => (p.t / 60).toFixed(0);
  let mano = 0, bol = 0, da = 0, vis = false, meta = null, apag = null;
  for (let i = 0; i < 3600 * MIN && !p.fin; i++) {
    p.paso(1 / 60); if (i % 3) continue; const s = p.t;
    if (p.bolitas < 10 && s > bol) { bol = s + 0.5; p.prensar(); }
    // Qué quiere premiar a mano.
    if (i % 60 === 0) {
      meta = null; const r = (id) => { const x = p.run(id); return x && x.cajas.length ? p.cajas[x.cajas[0]] : null; };
      if (r('moldeamiento')) meta = [p.cajas[0], 'palanca']; else if (p.run('efecto')) meta = [p.cajas[0], 'palanca'];
      else {
        const nov = p.cajas.find((c) => c.especie && !c.sabe.acercarse), o = r('otras'), a = r('aseo'), c = r('cadena') || r('deriva');
        if (nov) meta = [nov, 'palanca']; else if (o) { const x = ['erguir', 'girar'].find((x) => !p.ensenado[x]); if (x) meta = [o, x]; } else if (a) meta = [a, 'cara']; else if (c && c.ap.canica && !c.sabe.canica) meta = [c, 'canica']; else if (!p.cajas[0].ap.comedero) meta = [p.cajas[0], 'palanca'];
      }
      // Mientras enseña otra cosa, apaga el comedero de esa rata.
      if (apag && (!meta || meta[0] !== apag[0])) { if (apag[0].programa === 'EXT') apag[0].ponPrograma(apag[1]); apag = null; }
      if (meta && ['erguir', 'girar', 'cara', 'canica'].includes(meta[1]) && meta[0].programa !== 'EXT' && !apag) { apag = [meta[0], meta[0].programa]; meta[0].ponPrograma('EXT'); }
      if (meta && p.caja !== meta[0]) p.mira(meta[0].i);
    }
    if (meta) {
      const [k, q] = meta, h = k.hizo, f = h && k.t - h.t < 0.12;
      const v = !k.come && (q === 'algo' ? f && h.x in k.habitos && !k.sabe[h.x] && h.g >= k.grado(h.x) : q === 'palanca' ? (k.radio > 0 && k.lejos() < k.radio) || k.t - k.tocada < 0.3 : q === 'cara' ? f && h.cara : f && h.x === q && h.g >= k.grado(q));
      if (v && !vis && !da && s > mano) da = s + 0.3 + J.azar() * 0.5; vis = v;
      if (da && s >= da && !p.fabrica) { da = 0; if (p.caja === k && J.azar() < 0.9) { p.darBolita(); mano = s + 1; } }
    }
    if (i % 60) continue;
    const k0 = p.cajas[0]; if (p.desc.moldeamiento && !k0.ap.palanca) p.comprar('palanca'); if (p.desc.efecto && !k0.ap.comedero) { p.mira(0); p.comprar('comedero'); }
    for (const r of [...p.marcha]) if (p.lista(r)) { p.publicar(r.id); log.push(`${r.id}@${m()}(${Math.round((s - ini[r.id]) / 60)})`); if (r.id === 'espejo') p.fin = true; }
    for (const d of p.libres()) if (d.juego.sinCajas || p.de(p.especieDe(d)).some((c) => !p.runDe(c))) { p.empieza(d.id); ini[d.id] = s; }
    for (const r of p.marcha) { ini[r.id] ??= s; if (J.inv(r.id).juego.pideControl && r.control === null) { const c = p.de('rata').find((c) => !p.runDe(c) && p.valeControl(c)); if (c) p.ponControl(r, c); } }
    for (const c of p.cajas.filter((c) => !p.runDe(c))) { const r = p.marcha.filter((r) => r.cajas.length < 4 && J.inv(r.id).juego.min && p.especieDe(J.inv(r.id)) === c.especie).sort((a, b) => a.cajas.length - b.cajas.length)[0]; if (r) p.asigna(r, c); }
    if (i % 300 === 0) for (const r of p.marcha) {
      if (r.id === 'sensores') { for (const j of r.cajas) { const c = p.cajas[j]; p.mira(j); for (const id of ['comedero', 'sensor']) if (!c.ap[id]) p.compraPara(c, id); const x = c.fuentes().find((x) => x !== 'palanca' && x !== 'acercarse'); if (x) { c.ponFuente(x); if (c.programa === 'EXT') c.ponPrograma('RFC'); } } continue; }
      if (!apag || !r.cajas.includes(apag[0].i)) p.prepara(r);
      if (r.id === 'razon') r.cajas.forEach((j) => { const c = p.cajas[j]; if (c.programa === 'RF' && c.fuerza > 0.8) { const E = [2, 5, 10], q = E[E.indexOf(c.n) + 1]; if (q && c.habitual > c.n * 0.7) c.ponN(q); } });
    }
    const v = p.enVenta(), pide = (id) => { const x = v.find((x) => x.id === id); return x && p.dinero >= x.precio && p.comprar(id); };
    if (p.run('ambiente')) pide('cria');
    if (p.run('etiqueta') && p.stats.bajas < 2 && !meta) { const R = p.de('rata'), c = R.find((c) => !p.runDe(c)) || R[R.length - 1]; p.mira(c.i); p.darDeBaja(); }
    const reserva = (p.run('ambiente') && !p.ap.cria ? 90 : 0) + (p.run('sensores') && !p.cajas.some((c) => c.fuentes().length > 2) ? 35 : 0) + (!k0.ap.comedero ? 30 : 0);
    if (p.dinero > reserva && p.desc.registro) {
      if (p.desc.palomar || p.cajas.length < 12) pide('caja') || pide('cajaPaloma');
      if (p.bolitas < 25) pide('prensa') || pide('molde') || pide('rodillo'); if (p.dinero > 60) pide('molde') || pide('rodillo');
      if (p.dinero > 120) pide('prensa') || pide('tolva') || pide('taller') || pide('clicker');
    }
  }
  const parado = p.fin ? '' : p.marcha.map((r) => `${r.id}: ${r.cajas.map((i) => p.falta(r, p.cajas[i]) || 'bien').join(', ')}`).join('; ') + ` | libres: ${p.libres().map((d) => d.id).join()}`;
  return { minutos: p.t / 60, publicadas: Object.keys(p.desc).length, dinero: p.dinero, log, parado };
};
