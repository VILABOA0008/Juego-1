// La conducta de la rata. Es un modelo de juguete, pero respeta lo esencial:
// lo que se refuerza se repite, lo que deja de reforzarse se apaga, y cada
// programa de reforzamiento deja su propia forma en la curva acumulativa.
J.PROGRAMAS = {
  RFC: { nombre: 'Continuo', largo: 'Cada respuesta tiene bolita', desc: 'efecto' },
  EXT: { nombre: 'Extinción', largo: 'Ninguna respuesta tiene bolita', desc: 'extincion' },
  IF: { nombre: 'Intervalo fijo 10 s', largo: 'La primera respuesta pasados 10 s', desc: 'intervalo' },
  RF: { nombre: 'Razón fija 8', largo: 'Una de cada 8 respuestas', desc: 'razon' },
  IV: { nombre: 'Intervalo variable 8 s', largo: 'Tras un tiempo que cambia', desc: 'variables' },
  RV: { nombre: 'Razón variable 8', largo: 'Tras un número de respuestas que cambia', desc: 'variables' },
};
J.NOMBRES = ['Plinio', 'Ada', 'Nº 3', 'Berta', 'Copérnico', 'Migas', 'Doña Rosa', 'Tesla', 'Pipa', 'El Decano', 'Olmo', 'Rita',
  'Bruno', 'Nube', 'Kepler', 'Trufa', 'Hipatia', 'Chispa', 'Gauss', 'Lola', 'Tornillo', 'Curie', 'Nº 23', 'Última'];
J.CONDUCTAS = { palanca: 'apretar la palanca', acercarse: 'acercarse a la palanca', girar: 'dar vueltas', asear: 'acicalarse', olisquear: 'olisquear el suelo', rueda: 'correr en la rueda' };

J.CajaSkinner = class {
  constructor(i, fuerza = 0.05) {
    Object.assign(this, {
      i, nombre: J.NOMBRES[i % 24], fuerza, manias: { girar: 0, asear: 0, olisquear: 0 },
      programa: 'RFC', luzModo: false, luzOn: false, relojLuz: 0, discr: 0,
      desdeRef: 0, cuentaRef: 0, meta: 1, resistencia: 1, saciedad: 0, comida: 0, atasco: false,
      palancaBaja: 0, pulsadorBaja: 0, disco: 0, giroRueda: 0, t: 0, total: 0, curva: [], ultima: null,
      rata: { i, x: 3 + (i % 3) * 0.5, y: 2.6, z: 0, ang: 2, alza: 0, fase: 0, anda: false, mueve: false },
      accion: null,
    });
  }
  ponPrograma(p) {
    this.programa = p; this.desdeRef = 0; this.cuentaRef = 0;
    if (p !== 'EXT') this.resistencia = p === 'RFC' ? 1 : 5;    // lo intermitente resiste más la extinción
    this.sortea();
  }
  sortea() { this.meta = this.programa === 'RV' ? 1 + Math.floor(Math.random() * 15) : 2 + Math.random() * 12; }

  paso(dt, lab) {
    this.t += dt; this.desdeRef += dt;
    this.saciedad = Math.max(0, this.saciedad - dt * 0.012);
    this.palancaBaja -= dt; this.pulsadorBaja -= dt;
    if (lab.ap.luz) {
      this.relojLuz += dt;
      this.luzOn = !this.luzModo || this.relojLuz % 24 < 12;
    } else this.luzOn = false;
    const r = this.rata;
    r.anda = false; r.mueve = false;
    if (!this.accion) this.decide(lab);
    const a = this.accion;
    if (a.dest && !a.llego) { a.llego = this.camina(a, dt); return; }
    a.t += dt;
    this.hace(a, dt, lab);
    if (a.t >= a.dur) { r.z = 0; this.accion = null; }
  }

  // Cuánto "tira" la palanca ahora mismo, según el programa.
  ganas() {
    if (this.luzModo && !this.luzOn) return 1 - this.discr * 0.95;
    const s = this.desdeRef;
    switch (this.programa) {
      case 'IF': return 0.04 + 2.6 * Math.pow(Math.min(1, s / 10), 3);   // festón: acelera al acercarse la hora
      case 'RF': return s < 2.4 ? 0.06 : 5;                              // pausa y carrera
      case 'RV': return 5;                                               // alta y sin pausas
      case 'IV': return 1.1;                                             // moderada y constante
      case 'EXT': return this.cuentaRef < 12 ? 3 : 1.2;                  // estallido inicial
      default: return 1.5 * (1 - this.saciedad * 0.8);
    }
  }
  decide(lab) {
    const { ap } = lab, S = J.SITIOS;
    if (this.comida > 0) { this.accion = { tipo: 'comer', t: 0, dur: 0.55, dest: S.comer }; return; }
    const calma = ap.insonora ? 0.55 : 1, m = this.manias;
    const pesos = {
      explorar: 1.5 * calma, olisquear: 0.4 * calma + m.olisquear * 4, asear: 0.3 * calma + m.asear * 4, girar: 0.12 + m.girar * 5,
      palanca: ap.palanca ? (0.1 + this.fuerza * 9) * this.ganas() : 0,
      rueda: ap.rueda ? 0.13 : 0, beber: ap.bebedero ? 0.08 : 0,
    };
    let z = Math.random() * Object.values(pesos).reduce((a, b) => a + b, 0), tipo = 'explorar';
    for (const k in pesos) if ((z -= pesos[k]) <= 0) { tipo = k; break; }
    const libre = () => ({ x: 1.3 + Math.random() * 3.6, y: (ap.rueda ? 1.9 : 1) + Math.random() * (ap.rueda ? 1.8 : 2.7) });
    const rapido = ['RF', 'RV'].includes(this.programa) ? 0.26 : 0.46;
    if (tipo === 'palanca' && ap.pulsador && Math.random() < 0.3) tipo = 'pulsador';
    this.accion = {
      explorar: () => ({ dest: libre(), dur: 0.3 + Math.random() * 0.7 }),
      olisquear: () => ({ dur: 1 + Math.random() }),
      asear: () => ({ dur: 1.3 + Math.random() }),
      girar: () => ({ dur: 1.1 }),
      palanca: () => ({ dest: S.palanca, dur: rapido }),
      pulsador: () => ({ dest: S.pulsador, dur: rapido }),
      rueda: () => ({ dest: S.rueda, dur: 3 + Math.random() * 4 }),
      beber: () => ({ dest: S.beber, dur: 1.5 }),
    }[tipo]();
    Object.assign(this.accion, { tipo, t: 0 });
  }
  camina(a, dt) {
    const r = this.rata, dx = a.dest.x - r.x, dy = a.dest.y - r.y, d = Math.hypot(dx, dy), v = 2.7 * dt;
    r.alza = Math.max(0, r.alza - dt * 6);
    const giraA = (ang) => { const q = Math.atan2(Math.sin(ang - r.ang), Math.cos(ang - r.ang)); r.ang += q * Math.min(1, dt * 11); return Math.abs(q); };
    if (d > v) {
      r.x += (dx / d) * v; r.y += (dy / d) * v; r.anda = true; r.fase += dt * 15;
      giraA(Math.atan2(dy, dx));
      return false;
    }
    r.x = a.dest.x; r.y = a.dest.y;
    return a.dest.ang === undefined || giraA(a.dest.ang) < 0.25;
  }
  hace(a, dt, lab) {
    const r = this.rata, sube = (v) => { r.alza += (v - r.alza) * Math.min(1, dt * 14); };
    if (a.tipo === 'palanca' || a.tipo === 'pulsador') {
      sube(a.tipo === 'palanca' ? 0.62 : 0.45); r.mueve = true;
      if (!a.hecho && a.t > a.dur * 0.4) { a.hecho = true; this.responde(lab, a.tipo); }
      return;
    }
    if (a.tipo === 'comer') { sube(0); r.mueve = true; if (a.t >= a.dur && this.comida > 0) { this.comida--; this.saciedad = Math.min(1, this.saciedad + 0.045); } return; }
    if (a.tipo === 'beber') { sube(0.5); r.mueve = true; return; }
    if (a.tipo === 'rueda') { r.z = 0.16; r.ang = 0; r.anda = true; r.fase += dt * 16; r.alza = 0; this.giroRueda -= dt * 4; lab.corre(dt * 0.64); }
    else if (a.tipo === 'asear') { sube(0.95); r.mueve = true; }
    else if (a.tipo === 'girar') { sube(0); r.ang += dt * 6.2; r.anda = true; r.fase += dt * 12; }
    else { sube(0); r.mueve = a.tipo === 'olisquear'; }
    if (a.tipo !== 'explorar') this.ultima = { tipo: a.tipo, t: this.t };
  }

  responde(lab, donde) {
    const p = this.programa;
    if (donde === 'palanca') this.palancaBaja = 0.16; else this.pulsadorBaja = 0.16;
    this.total++; this.cuentaRef++;
    this.ultima = { tipo: 'palanca', t: this.t };
    const toca = { RFC: true, EXT: false, IF: this.desdeRef >= 10, IV: this.desdeRef >= this.meta, RF: this.cuentaRef >= 8, RV: this.cuentaRef >= this.meta }[p];
    const vale = toca && (!this.luzModo || this.luzOn);
    const ref = vale && lab.ap.comedero && !this.atasco && lab.gastaBolita();
    this.curva.push([this.t, this.total, ref ? 1 : 0]);
    if (this.curva.length > 900) this.curva.shift();
    lab.respuesta(this, donde, ref);
    if (ref) { this.entrega(); this.refuerza(0.09); return; }
    if (this.luzModo && !this.luzOn) { this.discr = Math.min(1, this.discr + 0.025); return; }
    if (lab.ap.comedero) {
      this.fuerza = Math.max(0.04, this.fuerza * (1 - 0.017 / ({ RF: 9, RV: 9, IF: 9, IV: 9 }[p] || this.resistencia)));
    }
  }
  entrega() { this.comida++; this.disco += J.TAU / 8; }
  refuerza(x) { this.fuerza = Math.min(1, this.fuerza + x * (1 - this.fuerza)); this.desdeRef = 0; this.cuentaRef = 0; this.sortea(); }

  // El jugador da una bolita a mano: refuerza lo que la rata acabe de hacer.
  aMano() {
    this.entrega();
    const u = this.ultima, S = J.SITIOS.palanca, cerca = Math.hypot(this.rata.x - S.x, this.rata.y - S.y) < 1.7;
    const hace = u ? this.t - u.t : 99;
    if (u && u.tipo === 'palanca' && hace < 1.6) {
      this.refuerza(0.13);
      const f = this.curva[this.curva.length - 1]; if (f) f[2] = 1;
      return 'palanca';
    }
    if (u && hace < 0.8 && u.tipo in this.manias) { this.manias[u.tipo] = Math.min(1, this.manias[u.tipo] + 0.13); return u.tipo; }
    if (cerca) { this.fuerza = Math.min(1, this.fuerza + 0.05); return 'acercarse'; }
    return null;
  }
};
