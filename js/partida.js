// La partida: datos, dinero, bolitas, compras, publicaciones y guardado.
J.Partida = class {
  constructor() { this.clave = 'skinner-alfa-1'; this.oye = () => {}; this.nueva(); }
  nueva() {
    Object.assign(this, {
      datos: 0, dinero: 5, bolitas: 40, t: 0, mirando: 0, ritmo: 0,
      ap: {}, desc: {}, ensenado: {}, informes: 0, ganados: 0, desdeAtasco: 0, diario: [], clics: [], fin: false,
      alcance: 'esta', elegidas: [], interes: null, foco: null, relojInteres: 60, nuevos: [],
      stats: { respuestas: 0, reforzadas: 0, manuales: 0, entregadas: 0, prensadas: 0, enAtasco: 0, pasos: 0, cara: 0, refIF: 0, refRF: 0, refDRL: 0, maxRP: 0, clicSolo: 0, golpes: 0, trasGolpe: 0,
        vueltas: 0, tragos: 0, evitadas: 0, canicas: 0, derivas: 0, autoPicos: 0, elecciones: 0, bajas: 0, interesantes: 0 },
    });
    // La primera es siempre la misma: aplicada y rápida, para que el tutorial salga bien.
    this.cajas = [new J.Caja(this, 0, 'rata', { nombre: 'Plinio', rasgo: 'aplicada', pelo: 0, aprende: 1.15 })];
    this.cajas[0].ap = {};
    this.anota('Una caja, una rata y 5 dólares. Falta algo que la rata pueda hacer.');
  }
  anota(txt) { this.diario.unshift(txt); this.diario.length = Math.min(this.diario.length, 14); }
  get caja() { return this.cajas[this.mirando]; }
  de(especie) { return this.cajas.filter((k) => k.especie === especie); }

  // ---- Lo que las cajas le cuentan al laboratorio ----
  gastaBolita() {
    if (this.ap.clicker && Math.random() < 0.34) return true;
    if (this.bolitas < 1) return false;
    this.bolitas--; this.stats.entregadas++; return true;
  }
  // Cuánto vale un dato de esta caja.
  valor(k) {
    const otras = this.controles?.[k.especie] || 0, comparar = k.programa === 'CTRL' ? 0 : [0, 0.25, 0.35, 0.4][Math.min(3, otras)];
    return (1 + 0.4 * (this.ap.reles || 0)) * (1 + comparar) * (k.especie === 'paloma' ? 2 : 1) * (k.luzModo && k.discr > 0.5 ? 1.2 : 1) * (this.foco?.i === k.i ? 3 : 1);
  }
  suma(k, n) {
    if (!k.ap.registrador && k.i !== this.mirando) return;
    n *= this.valor(k); this.datos += n; this.ganados += n; if (k.i === this.mirando) this.nuevos.push({ txt: '+' + n.toLocaleString('es-ES', { maximumFractionDigits: 1 }) });
  }
  avisa(k, txt) { if (k.i === this.mirando) this.nuevos.push({ txt }); }
  respuesta(k, donde, ref) {
    const s = this.stats, p = k.programa; s.respuestas++;
    if (ref) { s.reforzadas++; this.desdeAtasco++; if (p === 'IF') s.refIF++; if (p === 'RF') s.refRF++; if (p === 'DRL') s.refDRL++; if (p === 'RP') s.maxRP = Math.max(s.maxRP, k.razonP); }
    if (p === 'EXT' && k.ap.comedero && !k.atasco) s.clicSolo++;
    if (p === 'EVI') s.evitadas++;
    if (p === 'AUTO') s.autoPicos++;
    if (p === 'CONC') s.elecciones++;
    if (k.golpeModo) s.golpes++; else if (s.golpes >= 10 && k.golpeado) s.trasGolpe++;
    if (k.golpeModo) k.golpeado = true;
    if (k.atasco && ++s.enAtasco === 15) this.anota('Sin comida y sigue apretando, cada vez menos. Esto no es una avería, es un resultado.');
    this.suma(k, (donde === 'pulsador' && p !== 'CONC' ? 2 : 1) * (p === 'DRL' && ref && this.desc.drl ? 3 : 1) * (p === 'CONC' && this.desc.eleccion ? 2 : 1));
    if (ref && k.i === this.mirando && !this.desc.extincion && this.desc.registro && s.enAtasco < 15 && this.desdeAtasco >= 15) {
      k.atasco = true; this.desdeAtasco = 0; this.anota(`El comedero de ${k.animal.nombre} se ha atascado. La rata no lo sabe.`);
    }
  }
  corre(k, v) { this.stats.vueltas += v; k.vueltas = (k.vueltas || 0) + v; if (k.vueltas >= 1) { k.vueltas--; this.suma(k, 2); } }
  traga(k) { if (['IF', 'IV', 'TF'].includes(k.programa)) { this.stats.tragos++; this.suma(k, this.desc.polidipsia ? 3 : 1); } }
  canica(k, bien) { if (bien) { this.stats.canicas++; this.suma(k, this.desc.cadena ? 25 : 10); } else if (++this.stats.derivas === 1) this.anota(`${k.animal.nombre} tiene la canica en la boca y no la suelta. La está mordiendo.`); }
  aproxima(k) { this.suma(k, 1); }
  subePaso(k, m) { if (m.id === 'acercarse') this.stats.pasos++; }
  aprendido(k, id) {                             // primer animal que aprende algo: se cobra por enseñarlo
    const premio = J.TAREAS[id].premio; if (this.ensenado[id]) return 0;
    this.ensenado[id] = true; if (premio) this.dinero += premio;
    this.anota(`${k.animal.nombre} ya sabe ${J.CONDUCTAS[k.especie][id === 'acercarse' ? 'palanca' : id]}.`);
    return premio || 0;
  }

  paso(dt) {
    this.t += dt;
    this.bolitas = Math.min(this.tolva, this.bolitas + (this.ap.prensa || 0) * 0.5 * dt);
    this.controles = {}; for (const k of this.cajas) if (k.programa === 'CTRL') this.controles[k.especie] = (this.controles[k.especie] || 0) + 1;
    if (this.foco && this.t > this.foco.hasta) this.foco = null;
    if (this.interes && this.t > this.interes.hasta) this.interes = null;
    if (this.cajas.length > 2 && !this.interes && (this.relojInteres -= dt) < 0) {   // «deja todo lo demás y estúdialo»
      this.relojInteres = 100 + Math.random() * 80; const i = Math.floor(Math.random() * this.cajas.length);
      if (i !== this.mirando) this.interes = { i, hasta: this.t + 45 };
    }
    for (const k of this.cajas) k.paso(dt);
  }
  get tolva() { return 200 + (this.ap.prensa || 0) * 60; }

  // ---- Acciones del jugador ----
  clic() { const i = Math.floor(this.t / 30); this.clics[i] = (this.clics[i] || 0) + 1; }   // para tu propia curva, al final
  darBolita() {
    if (this.bolitas < 1) return { tipo: 'mal', txt: 'No quedan bolitas. Fabrica más.' };
    this.bolitas--; this.stats.entregadas++; this.stats.manuales++;
    const r = this.caja.aMano();
    if (r.que === 'palanca') this.stats.reforzadas++;
    if (r.que === 'cara') this.stats.cara++;
    if (r.que === 'acercarse' && r.tipo === 'fin') this.stats.reforzadas++;
    return r;
  }
  prensar() { this.bolitas = Math.min(this.tolva, this.bolitas + 6); this.stats.prensadas += 6; }
  desatascar() { const k = this.caja; k.atasco = false; k.desdeRef = 0; this.anota('Comedero arreglado.'); }
  mira(i) {
    this.mirando = (i + this.cajas.length) % this.cajas.length;
    if (this.interes?.i === this.mirando) { this.foco = { i: this.mirando, hasta: this.t + 30 }; this.interes = null; this.stats.interesantes++; return `Aquí pasa algo interesante. Datos ×3 durante 30 segundos.`; }
    return '';
  }

  // A qué cajas afectan las compras y los programas.
  destinos() {
    const k = this.caja; if (!this.ap.taller || this.alcance === 'esta') return [k];
    const l = (this.alcance === 'todas' ? this.cajas : this.elegidas.map((i) => this.cajas[i]).filter(Boolean)).filter((x) => x.especie === k.especie);
    return l.length ? l : [k];
  }
  tareas(k = this.caja) { return Object.keys(J.TAREAS).filter((id) => { const T = J.TAREAS[id]; return T.nombre[k.especie] && (!T.req || this.desc[T.req]) && (!T.pide || k.ap[T.pide]); }); }
  programas(k = this.caja) { return Object.keys(J.PROGRAMAS).filter((id) => { const g = J.PROGRAMAS[id]; return this.desc[g.desc] && (!g.solo || g.solo === k.especie); }); }
  ponPrograma(id) { this.destinos().forEach((k) => k.ponPrograma(id)); }
  ponModo(m, v) { this.destinos().forEach((k) => { if ({ luzModo: k.ap.luz, golpeModo: k.ap.golpeador, tonoModo: k.ap.altavoz && k.ap.rejilla }[m]) k[m] = v; }); }

  cumple(req) { return req.every((r) => this.desc[r]); }
  // Todo lo que se puede comprar ahora, con su precio y para cuántas cajas.
  enVenta() {
    const dest = this.destinos(), k = this.caja;
    return J.APARATOS.filter((a) => a.juego && this.cumple(a.juego.req)).map((a) => {
      if (a.para === 'caja') {
        if (a.solo && a.solo !== k.especie) return null;
        const faltan = dest.filter((x) => !x.ap[a.id]), uno = a.juego.coste(); if (!faltan.length) return null;
        const n = J.limita(Math.floor(this.dinero / uno), 1, faltan.length);
        return { id: a.id, a, n, faltan, precio: uno * n };
      }
      const n = a.id === 'caja' ? this.de('rata').length : a.id === 'cajaPaloma' ? this.de('paloma').length : this.ap[a.id] || 0;
      const max = a.id === 'caja' && !this.desc.bateria ? 4 : a.juego.max;
      return n < max ? { id: a.id, a, n: 1, tengo: n, precio: a.juego.coste(n) + (this.ap.taller && a.id.startsWith('caja') ? 60 : 0) } : null;
    }).filter(Boolean);
  }
  comprar(id) {
    const v = this.enVenta().find((x) => x.id === id); if (!v || this.dinero < v.precio) return false;
    this.dinero -= v.precio;
    if (v.a.para === 'caja') { v.faltan.slice(0, v.n).forEach((k) => (k.ap[id] = 1)); if (v.n > 1) this.anota(`${v.a.nombre}: ${v.n} cajas.`); } else if (id === 'caja' || id === 'cajaPaloma') this.nuevaCaja(id === 'caja' ? 'rata' : 'paloma');
    else { this.ap[id] = (this.ap[id] || 0) + 1; this.anota(`Instalado: ${v.a.nombre.toLowerCase()}.`); }
    return true;
  }
  animalNuevo(especie) { return J.nuevoAnimal(especie, this.ap.cria || 0, this.cajas.map((k) => k.animal.nombre)); }
  nuevaCaja(especie) {
    const k = new J.Caja(this, this.cajas.length, especie, this.animalNuevo(especie));
    if (this.ap.taller) k.ap.comedero = k.ap.registrador = 1;
    this.cajas.push(k); this.estrena(k); this.anota(`Llega ${k.animal.nombre}. ${J.cuantoAprende(J.aprende(k.animal, this))}. ${k.rasgo.txt}`);
    return k;
  }
  estrena(k) { if (this.ap.auto) { k.habitos.acercarse = 1; k.fuerza = 0.35; } }
  get precioBaja() { return Math.round(15 + this.dinero * 0.02 + 10 * Math.pow(1.12, Math.min(40, this.stats.bajas))); }
  darDeBaja() {
    const p = this.precioBaja, k = this.caja; if (this.dinero < p) return false;
    const antes = k.animal.nombre; this.dinero -= p; this.stats.bajas++;
    k.acoge(this.animalNuevo(k.especie)); this.estrena(k);
    this.anota(`${antes} vuelve al criadero. En su lugar llega ${k.animal.nombre}: ${J.cuantoAprende(J.aprende(k.animal, this)).toLowerCase()}.`); return true;
  }

  // ---- Publicar ----
  pendientes() {
    return J.INVESTIGACIONES.filter((d) => {
      if (!d.juego || this.desc[d.id] || !this.cumple(d.juego.req)) return false;
      const [a, b] = d.juego.meta(this); return !d.juego.oculto?.(this) || a >= b;
    });
  }
  lista(d) { const [a, b] = d.juego.meta(this); return a >= b && this.datos >= d.juego.datos; }
  publicar(id) {
    const d = J.inv(id); if (this.desc[id] || !this.lista(d)) return null;
    this.datos -= d.juego.datos; this.dinero += d.juego.premio; this.desc[id] = true;
    this.anota(`Publicado: «${d.nombre}».`); this.oye('publicado', d); return d;
  }
  informe() { return { datos: Math.round(40 * Math.pow(1.045, this.informes)), dinero: Math.round(20 * Math.pow(1.032, this.informes)) }; }
  publicarInforme() { const i = this.informe(); if (this.datos < i.datos) return false; this.datos -= i.datos; this.dinero += i.dinero; this.informes++; return true; }
  objetivo() {
    if (!this.cajas[0].ap.palanca) return { txt: 'Monta la palanca. Es lo único que te puedes permitir.', guia: 'palanca' };
    if (!this.stats.pasos && !this.caja.moldeo) return { txt: 'La rata no sabe para qué sirve. Empieza por premiar que se acerque.', guia: 'moldeo' };
    const l = this.pendientes().filter((x) => !x.juego.oculto?.(this)), falta = (d) => { const [a, b] = d.juego.meta(this); return [a, b]; };
    const lista = l.find((d) => this.lista(d)); if (lista) return { txt: `Ya puedes publicar «${lista.nombre}».`, d: lista };
    const d = l.find((x) => { const [a, b] = falta(x); return a < b; }) || l[0];
    if (!d) return { txt: 'No queda nada por publicar. Lo demás es costumbre.' };
    const [a, b] = falta(d);
    return a < b ? { txt: d.juego.pista, a, b, d } : { txt: `Reúne ${d.juego.datos.toLocaleString('es-ES')} datos para publicar «${d.nombre}».`, a: Math.floor(this.datos), b: d.juego.datos, d };
  }

  // Mientras no miras, los registradores siguen anotando a mitad de ritmo, hasta cuatro horas.
  ausencia(seg) {
    if (seg < 60 || !this.cajas.some((k) => k.ap.registrador) || !(this.ritmo > 0)) return 0;
    const n = Math.floor(Math.min(seg, 4 * 3600) * this.ritmo * 0.5); if (n < 1) return 0;
    this.datos += n; this.ganados += n; this.bolitas = Math.min(this.tolva, this.bolitas + (this.ap.prensa || 0) * 0.25 * seg);
    this.anota(`Mientras no estabas, los registradores han anotado ${n.toLocaleString('es-ES')} datos.`); return n;
  }

  // ---- Atajos para probar: salta a una fase ----
  salta(fase) {
    this.nueva();
    const quita = { mesa: ['mesa', 'bateria', 'palomar', 'limites'], bateria: ['bateria', 'palomar', 'limites'], palomar: ['limites'], final: [] }[fase];
    for (const d of J.INVESTIGACIONES) if (d.juego && d.id !== 'espejo' && !quita.includes(d.etapa) && !(fase === 'palomar' && ['automoldeo', 'eleccion'].includes(d.id))) this.desc[d.id] = true;
    Object.assign(this.ensenado, { acercarse: true, erguir: true, girar: true });
    const n = { mesa: 2, bateria: 4, palomar: 14, final: 20 }[fase], tarde = fase === 'palomar' || fase === 'final';
    if (fase !== 'mesa') this.ap.taller = 1;
    Object.assign(this.ap, { prensa: { mesa: 2, bateria: 5, palomar: 10, final: 14 }[fase], ...(tarde ? { reles: 3, clicker: 1, cria: 3 } : {}), ...(fase === 'final' ? { enriquecida: 1, auto: 1 } : {}) });
    while (this.cajas.length < n) this.nuevaCaja('rata');
    if (tarde) for (let i = 0; i < 4; i++) this.nuevaCaja('paloma');
    const pr = { mesa: ['RFC', 'IF'], bateria: ['RV', 'RF', 'IV', 'CTRL'], palomar: ['RV', 'RV', 'IF', 'RF', 'IV', 'CTRL'], final: ['RV', 'IV', 'RF', 'EVI', 'RP', 'CTRL', 'DRL'] }[fase];
    this.cajas.forEach((k, i) => {
      Object.assign(k.ap, { palanca: 1, comedero: 1, registrador: 1 }, tarde ? { insonora: i % 2, luz: i % 3 === 0 ? 1 : 0 } : {});
      if (k.especie === 'rata' && tarde) Object.assign(k.ap, { rueda: i % 4 === 1 ? 1 : 0, bebedero: i % 6 === 4 ? 1 : 0, pulsador: i % 5 === 2 ? 1 : 0, canica: i % 7 === 6 ? 1 : 0, rejilla: 1 });
      for (const a in k.ap) if (!k.ap[a]) delete k.ap[a];
      if (k.especie === 'paloma') { k.ap.disco2 = 1; k.ponPrograma(['RV', 'TF', 'CONC', 'IV'][i % 4]); } else k.ponPrograma(pr[i % pr.length]);
      Object.assign(k, { fuerza: k.programa === 'CTRL' ? 0.05 : 0.8, sabe: { acercarse: true }, evita: 0.7, paciencia: 0.8 }); k.habitos.acercarse = 1;
    });
    Object.assign(this, { dinero: { mesa: 200, bateria: 900, palomar: 4000, final: 20000 }[fase], bolitas: this.tolva, datos: { mesa: 100, bateria: 800, palomar: 5000, final: 45000 }[fase], diario: [], mirando: 0 });
    Object.assign(this.stats, { manuales: 60, reforzadas: 200, pasos: 4, respuestas: 500, entregadas: 300 }); this.anota('Has saltado a esta fase para probarla. La partida anterior se ha borrado.');
  }

  guardar() {
    try {
      const f = ['datos', 'dinero', 'bolitas', 't', 'ritmo', 'ap', 'desc', 'ensenado', 'informes', 'stats', 'diario', 'desdeAtasco', 'clics', 'fin', 'mirando', 'alcance', 'elegidas'], g = { cuando: Date.now() };
      for (const x of f) g[x] = this[x];
      const c = ['especie', 'ap', 'programa', 'luzModo', 'tonoModo', 'golpeModo', 'golpeado', 'atasco', 'total', 'animal', 'fuerza', 'habitos', 'mania', 'sabe', 'moldeo', 'resistencia', 'discr', 'supresion', 'evita', 'paciencia', 'razonP', 'deriva', 'dos'];
      g.cajas = this.cajas.map((k) => Object.fromEntries(c.map((x) => [x, k[x]])));
      localStorage.setItem(this.clave, JSON.stringify(g));
    } catch { /* sin almacenamiento: se juega igual */ }
  }
  cargar() {
    try {
      const g = JSON.parse(localStorage.getItem(this.clave)); if (!g) return 0;
      const { cajas, stats, cuando, ...resto } = g;
      Object.assign(this, resto); Object.assign(this.stats, stats);
      this.cajas = cajas.map((d, i) => Object.assign(new J.Caja(this, i, d.especie, d.animal), d));
      this.mirando = J.limita(this.mirando || 0, 0, this.cajas.length - 1);
      return this.ausencia((Date.now() - cuando) / 1000);
    } catch { this.nueva(); return 0; }
  }
};
