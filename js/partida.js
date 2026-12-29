// La economía: datos, dinero, bolitas, compras y publicaciones. También guarda.
J.Partida = class {
  constructor() { this.clave = 'skinner-borrador-1'; this.nueva(); }
  nueva() {
    this.datos = 0; this.dinero = 15; this.bolitas = 30; this.t = 0; this.mirando = 0;
    this.ap = { caja: 1 }; this.desc = {}; this.informes = 0; this.ganados = 0; this.desdeAtasco = 0; this.diario = [];
    this.stats = { respuestas: 0, reforzadas: 0, manuales: 0, aproximaciones: 0, entregadas: 0, enAtasco: 0, refIF: 0, refRF: 0, vueltas: 0 };
    this.cajas = [new J.CajaSkinner(0)]; this.nuevos = [];     // nuevos: "+1" pendientes de dibujar
    this.anota('Una caja, una rata y 15 dólares. Falta algo que la rata pueda hacer.');
  }
  anota(txt) { this.diario.unshift(txt); this.diario.length = Math.min(this.diario.length, 6); }

  // ---- Lo que la caja le pide al laboratorio ----
  gastaBolita() {
    if (this.bolitas < 1) return false;
    this.bolitas--; this.stats.entregadas++;
    return true;
  }
  respuesta(k, donde, ref) {
    const s = this.stats; s.respuestas++;
    if (ref) { s.reforzadas++; this.desdeAtasco++; if (k.programa === 'IF') s.refIF++; if (k.programa === 'RF') s.refRF++; }
    if (k.atasco && ++s.enAtasco === 15) this.anota('Sin comida y sigue apretando, cada vez menos. Esto no es una avería, es un resultado.');
    if (this.ap.registrador || k.i === this.mirando) this.suma(k, (donde === 'pulsador' ? 2 : 1) * (1 + 0.5 * (this.ap.reles || 0)) * (k.luzModo ? 1.2 : 1));
    if (ref && !this.desc.extincion && this.desc.registro && s.enAtasco < 15 && this.desdeAtasco >= 20 && k.i === this.mirando) {
      k.atasco = true; this.desdeAtasco = 0;
      this.anota(`El comedero de ${k.nombre} se ha atascado. La rata no lo sabe.`);
    }
  }
  corre(v) { this.stats.vueltas += v; if (this.ap.registrador) { this.datos += v * 2; this.ganados += v * 2; } }
  suma(k, n) { this.datos += n; this.ganados += n; if (k.i === this.mirando) this.nuevos.push(n); }

  paso(dt) {
    this.t += dt;
    this.bolitas = Math.min(999, this.bolitas + (this.ap.prensa || 0) * 0.4 * dt);
    for (const k of this.cajas) k.paso(dt, this);
  }

  // ---- Acciones del jugador ----
  darBolita() {
    const k = this.cajas[this.mirando];
    if (this.bolitas < 1) return 'No quedan bolitas. Fabrica más.';
    this.bolitas--; this.stats.entregadas++; this.stats.manuales++;
    const que = k.aMano();
    if (que === 'palanca') { this.stats.reforzadas++; return 'Justo a tiempo: has reforzado apretar la palanca.'; }
    if (que === 'acercarse') { this.stats.aproximaciones++; return this.ap.palanca ? 'Has reforzado acercarse a la palanca. Vas bien.' : 'Has reforzado ese rincón de la caja.'; }
    return que ? `Cuidado: has reforzado ${J.CONDUCTAS[que]}.` : 'La bolita ha caído sin venir a cuento.';
  }
  prensar() { this.bolitas = Math.min(999, this.bolitas + 6); }
  desatascar() { const k = this.cajas[this.mirando]; k.atasco = false; k.desdeRef = 0; this.anota('Comedero arreglado.'); }

  cumple(req) { return req.every((r) => this.desc[r]); }
  precio(a) { return a.juego.coste(this.ap[a.id] || 0); }
  tope(a) { return a.id === 'caja' && !this.desc.bateria ? 4 : a.juego.max; }
  enVenta() { return J.APARATOS.filter((a) => a.juego && this.cumple(a.juego.req) && (this.ap[a.id] || 0) < this.tope(a)); }
  comprar(id) {
    const a = J.APARATOS.find((x) => x.id === id), p = this.precio(a);
    if (this.dinero < p || !this.enVenta().includes(a)) return false;
    this.dinero -= p; this.ap[id] = (this.ap[id] || 0) + 1;
    if (id === 'caja') {
      const media = this.cajas.reduce((s, k) => s + k.fuerza, 0) / this.cajas.length, k = new J.CajaSkinner(this.cajas.length, media * 0.6);
      this.cajas.push(k); this.anota(`Llega ${k.nombre}. Dice su ficha que ya ha visto alguna palanca.`);
    } else this.anota(`Instalado: ${a.nombre.toLowerCase()}.`);
    return true;
  }
  pendientes() {
    return J.INVESTIGACIONES.filter((d) => {
      if (!d.juego || (d.id === 'moldeamiento' && !this.ap.palanca) || this.desc[d.id] || !this.cumple(d.juego.req)) return false;
      const [a, b] = d.juego.meta(this);
      return !d.juego.oculto || a >= b;
    });
  }
  lista(d) { const [a, b] = d.juego.meta(this); return a >= b && this.datos >= d.juego.datos; }
  publicar(id) {
    const d = J.INVESTIGACIONES.find((x) => x.id === id);
    if (this.desc[id] || !this.lista(d)) return false;
    this.datos -= d.juego.datos; this.dinero += d.juego.premio; this.desc[id] = true;
    this.anota(`${d.nombre}: ${d.juego.frase}`);
    return true;
  }
  informe() { return { datos: Math.round(40 * Math.pow(1.035, this.informes)), dinero: Math.round(22 * Math.pow(1.025, this.informes)) }; }
  publicarInforme() {
    const i = this.informe(); if (this.datos < i.datos) return false;
    this.datos -= i.datos; this.dinero += i.dinero; this.informes++; return true;
  }
  objetivo() {
    if (!this.ap.palanca) return { txt: 'Compra la palanca. Está en Aparatos.' };
    const d = this.pendientes().find((x) => !x.juego.oculto && x.id !== 'moldeamiento');
    if (!d) return { txt: 'Has llegado al final del borrador. Sigue comprando cajas o mira las ideas en Investigaciones.' };
    const [a, b] = d.juego.meta(this);
    if (a < b) return { txt: d.juego.pista, a, b, d };
    if (this.datos < d.juego.datos) return { txt: `Reúne ${d.juego.datos} datos para publicar «${d.nombre}».`, a: Math.floor(this.datos), b: d.juego.datos, d };
    return { txt: `Ya puedes publicar «${d.nombre}».`, d };
  }

  // ---- Atajos del borrador ----
  todo() {
    this.nueva();
    for (const d of J.INVESTIGACIONES) if (d.juego) this.desc[d.id] = true;
    for (const a of J.APARATOS) if (a.juego && a.id !== 'caja') this.ap[a.id] = a.id === 'prensa' ? 8 : 1;
    const progs = ['RV', 'IF', 'RF', 'IV', 'RFC', 'EXT'];
    this.cajas = Array.from({ length: 12 }, (_, i) => {
      const k = new J.CajaSkinner(i, 0.8); k.ponPrograma(progs[i % 6]); k.luzModo = i % 4 === 1; return k;
    });
    this.ap.caja = 12; this.dinero = 5000; this.bolitas = 500; this.datos = 2000;
    this.diario = []; this.anota('Laboratorio completo, solo para mirar. Reinicia para jugar desde cero.');
  }
  guardar() {
    try {
      const { datos, dinero, bolitas, t, ap, desc, informes, stats, diario, desdeAtasco } = this;
      const cajas = this.cajas.map(({ fuerza, manias, programa, luzModo, discr, total, resistencia, atasco }) => ({ fuerza, manias, programa, luzModo, discr, total, resistencia, atasco }));
      localStorage.setItem(this.clave, JSON.stringify({ datos, dinero, bolitas, t, ap, desc, informes, stats, diario, desdeAtasco, cajas }));
    } catch { /* sin almacenamiento: se juega igual */ }
  }
  cargar() {
    try {
      const g = JSON.parse(localStorage.getItem(this.clave)); if (!g) return;
      const { cajas, stats, ...resto } = g;
      Object.assign(this, resto); Object.assign(this.stats, stats);
      this.cajas = cajas.map((d, i) => Object.assign(new J.CajaSkinner(i), d));
    } catch { this.nueva(); }
  }
};
