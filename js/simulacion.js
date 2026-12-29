// La conducta. Es un modelo de juguete, pero respeta lo esencial: lo que se
// refuerza se repite, lo que deja de reforzarse se apaga, y cada programa deja su
// propia forma en la curva acumulativa.
//   desc = investigación que lo desbloquea; pide = aparato que necesita la caja
J.PROGRAMAS = {
  RFC: { nombre: 'Continuo', largo: 'Cada respuesta tiene bolita.', desc: 'efecto' },
  EXT: { nombre: 'Extinción', largo: 'Ninguna respuesta tiene bolita. El comedero suena vacío.', desc: 'extincion' },
  IF: { nombre: 'Intervalo fijo', largo: 'Bolita a la primera respuesta pasados 10 segundos.', desc: 'intervalo' },
  RF: { nombre: 'Razón fija', largo: 'Bolita cada 8 respuestas.', desc: 'razon' },
  IV: { nombre: 'Intervalo variable', largo: 'Bolita tras un tiempo que cambia, 8 segundos de media.', desc: 'variables' },
  RV: { nombre: 'Razón variable', largo: 'Bolita tras un número de respuestas que cambia, 8 de media.', desc: 'variables' },
  CTRL: { nombre: 'Control', largo: 'Sin bolitas nunca. No produce, pero da valor a los datos de las demás porque hay con qué comparar.', desc: 'control' },
  DRL: { nombre: 'Paciencia', largo: 'Solo cuenta si han pasado 6 segundos desde la respuesta anterior.', desc: 'variables' },
  RP: { nombre: 'Razón progresiva', largo: 'Cada bolita cuesta más respuestas que la anterior, hasta que se planta.', desc: 'variables' },
  TF: { nombre: 'Tiempo fijo', largo: 'Una bolita cada 12 segundos, haga lo que haga.', desc: 'palomar' },
  EVI: { nombre: 'Evitación', largo: 'Sin comida. Cada respuesta retrasa 8 segundos la próxima descarga.', desc: 'ansiedad', pide: 'rejilla', solo: 'rata' },
  AUTO: { nombre: 'Luz y grano', largo: 'El disco se enciende y luego cae grano, haga lo que haga.', desc: 'palomar', solo: 'paloma' },
  CONC: { nombre: 'Dos discos', largo: 'El de la izquierda paga el triple que el de la derecha.', desc: 'palomar', pide: 'disco2', solo: 'paloma' },
};
J.CONDUCTAS = {
  rata: { palanca: 'apretar la palanca', pulsador: 'apretar el botón', acercarse: 'acercarse a la palanca', girar: 'dar vueltas', asear: 'acicalarse', erguir: 'ponerse de pie', olisquear: 'olisquear el suelo', rueda: 'correr en la rueda', beber: 'beber', canica: 'jugar con la canica' },
  paloma: { palanca: 'picar el disco', pulsador: 'picar el otro disco', acercarse: 'acercarse al disco', girar: 'dar vueltas', asear: 'atusarse las plumas', erguir: 'estirarse', olisquear: 'picotear el suelo' },
};
J.HACE = {                              // texto corto de lo que está haciendo
  explorar: 'pasea', olisquear: 'olisquea el suelo', erguir: 'se pone de pie', girar: 'da vueltas', palanca: 'aprieta la palanca', pulsador: 'aprieta el botón', comer: 'come',
  beber: 'bebe', rueda: 'corre en la rueda', quieta: 'está quieta', canica: 'anda con la canica', patas: 'se lava las patas', cara: 'se lava la cara', cuerpo: 'se lava la barriga',
};
J.HACE_PALOMA = { olisquear: 'picotea el suelo', erguir: 'se estira', palanca: 'pica el disco', pulsador: 'pica el otro disco', patas: 'se atusa las plumas', cara: 'se atusa las plumas', cuerpo: 'se atusa las plumas' };

J.Caja = class {
  constructor(lab, i, especie, animal) {
    Object.assign(this, { lab, i, especie, ap: { palanca: 1 }, programa: 'RFC', luzModo: false, tonoModo: false, golpeModo: false, atasco: false, t: 0, total: 0, curva: [], giroRueda: 0, disco: 0, relojLuz: 0 });
    this.acoge(animal);
  }
  // Entra un animal nuevo. Lo aprendido se va con el anterior.
  acoge(animal) {
    Object.assign(this, {
      animal, fuerza: 0.005, habitos: { acercarse: 0, girar: 0, erguir: 0, patas: 0, olisquear: 0, canica: 0 }, mania: 0, sabe: {}, moldeo: null,
      desdeRef: 0, desdeResp: 99, cuentaRef: 0, meta: 1, resistencia: 1, saciedad: 0, comida: 0, discr: 0, miedo: 0, supresion: 0, evita: 0, paciencia: 0, razonP: 2, deriva: 0,
      palancaBaja: 0, pulsadorBaja: 0, golpe: 0, chispa: 0, relojTono: 0, tono: false, relojGratis: 0, discoOn: false, amenaza: 8, dos: [0, 0, 1, 1], cebo: [4, 12],
      vale: -9, tocada: -9, comio: -9, espera: 0, ultima: null, accion: null, canicaEn: 'cuerda',
      rata: { i: animal.pelo, x: 3 + Math.random() * 1.2, y: 2 + Math.random(), z: 0, ang: 2, alza: 0, pico: 0, fase: 0, anda: false, mueve: false, gesto: null },
    });
  }
  get rasgo() { return J.RASGOS[this.animal.rasgo]; }
  get ritmo() { return J.aprende(this.animal, this.lab); }
  puede(p) { const g = J.PROGRAMAS[p]; return (!g.solo || g.solo === this.especie) && (!g.pide || !!this.ap[g.pide]); }
  ponPrograma(p) {
    if (!this.puede(p)) return;
    Object.assign(this, { programa: p, desdeRef: 0, cuentaRef: 0, relojGratis: 0, razonP: 2, amenaza: 8, discoOn: false });
    if (p !== 'EXT') this.resistencia = p === 'RFC' ? 1 : 5;      // lo intermitente resiste más la extinción
    this.sortea();
  }
  sortea() { this.meta = this.programa === 'RV' ? 1 + Math.floor(Math.random() * 15) : 2 + Math.random() * 12; }
  ponMoldeo(id) { this.moldeo = id && this.moldeo?.id !== id ? { id, paso: 0, van: 0 } : null; this.vale = -9; }

  paso(dt) {
    const h = this.habitos;
    this.t += dt; this.desdeRef += dt; this.desdeResp += dt;
    this.saciedad = Math.max(0, this.saciedad - dt * 0.012 * (this.rasgo.hambre || 1));
    this.palancaBaja -= dt; this.pulsadorBaja -= dt; this.golpe -= dt; this.chispa -= dt;
    this.miedo = Math.max(0, this.miedo - dt * 0.04);
    for (const x in h) if (h[x] > 0.12 && x !== 'acercarse' && this.moldeo?.id !== x) h[x] -= dt * 0.0016;
    if (this.mania > 0.1) this.mania -= dt * 0.0008;
    if (this.ap.luz) { this.relojLuz += dt; this.luzOn = !this.luzModo || this.relojLuz % 24 < 12; } else this.luzOn = false;
    if (this.tonoModo) this.suena(dt); else { this.tono = false; this.supresion = Math.max(0, this.supresion - dt * 0.004); }
    if (this.programa === 'EVI') { if ((this.amenaza -= dt) <= 0) { this.descarga(0.25); this.amenaza = 5; this.evita = Math.min(1, this.evita + 0.05 * this.ritmo); } }
    if (this.programa === 'CONC') { this.cebo[0] -= dt; this.cebo[1] -= dt; }
    if (this.programa === 'TF' || this.programa === 'AUTO') this.gratis(dt);

    const r = this.rata; r.anda = false; r.mueve = false; r.gesto = null;
    if (!this.accion) this.decide();
    const a = this.accion;
    if (a.dest && !a.llego) a.llego = this.camina(a.dest, dt);
    else { a.t += dt; this.hace(a, dt); if (a.t >= a.dur) { r.z = 0; this.accion = null; } }
    if (this.moldeo && this.t > this.espera && J.TAREAS[this.moldeo.id].pasos[this.moldeo.paso].si(this)) this.vale = this.t;
  }
  get ahora() { return this.t - this.vale < 0.12; }        // está cumpliendo el paso que se moldea

  // ---- Aparatos que actúan solos ----
  suena(dt) {                                    // Estes y Skinner, 1941: tono y, al acabar, descarga breve
    const antes = this.relojTono; this.relojTono = (antes + dt) % 36; this.tono = this.relojTono > 24;
    if (antes > 24 && this.relojTono < antes) { this.descarga(0.35); this.supresion = Math.min(1, this.supresion + 0.17 * this.ritmo); }
  }
  descarga(m) { this.chispa = 0.35; this.miedo = Math.min(1, this.miedo + m * (this.rasgo.susto || 1)); this.lab.avisa(this, '¡zas!'); }
  gratis(dt) {
    const antes = this.relojGratis, ciclo = this.programa === 'TF' ? 12 : 14; this.relojGratis = (antes + dt) % ciclo;
    this.discoOn = this.programa === 'AUTO' && this.relojGratis > 9;
    if (this.relojGratis >= antes || !this.ap.comedero || this.atasco || !this.lab.gastaBolita()) return;
    this.entrega();
    if (this.programa === 'AUTO') this.fuerza = Math.min(1, this.fuerza + 0.06 * this.ritmo);
    else { const q = this.suelto(3); if (q) this.sinQuerer(q, 0.2); }       // premia lo que casualmente estuviera haciendo
  }

  // Cuánto "tira" la palanca ahora mismo.
  ganas() {
    let v = 1; const s = this.desdeRef;
    if (this.luzModo && !this.luzOn) return 1 - this.discr * 0.95;
    switch (this.programa) {
      case 'IF': v = 0.04 + 2.6 * Math.pow(Math.min(1, s / 10), 3); break;      // festón: acelera al acercarse la hora
      case 'RF': v = s < 2.4 ? 0.06 : 5; break;                                  // pausa y carrera
      case 'RV': v = 5; break;                                                   // alta y sin pausas
      case 'IV': case 'CONC': v = 1.1; break;                                    // moderada y constante
      case 'EXT': v = this.cuentaRef < 12 ? 3 : 1.2; break;                      // estallido inicial
      case 'DRL': v = this.desdeResp < 6 ? 0.7 * (1 - this.paciencia) : 2.4; break;
      case 'RP': v = s < 2 ? 0.1 : 5 * Math.max(0.02, 1 - this.razonP / (34 * (this.rasgo.terca || 1))); break;
      case 'TF': v = 0.12; break;
      case 'AUTO': v = this.discoOn ? 5 : 0.3; break;
      case 'EVI': v = 0.4 + this.evita * 5 * Math.pow(J.limita(1 - this.amenaza / 8, 0, 1), 1.5); break;
      default: v = 1.5 * (1 - this.saciedad * 0.8);
    }
    return v * (1 - this.miedo * 0.92) * (this.tono ? 1 - this.supresion * 0.96 : 1);
  }
  decide() {
    const { ap, habitos: h, rasgo: R } = this, S = J.SITIOS, ave = this.especie === 'paloma';
    if (this.comida > 0) { this.accion = { tipo: 'comer', t: 0, dur: 0.55, dest: S.comer }; return; }
    const calma = (ap.insonora ? 0.55 : 1) * (R.explora || 1), quieto = this.miedo * 5 + (this.tono ? this.supresion * 5 : 0);
    const pesos = {
      explorar: 1.5 * calma, olisquear: 0.4 * calma + h.olisquear * 4, asear: 0.28 * calma * (R.asea || 1) + h.patas * 3.5 + (this.moldeo?.id === 'cara' ? 0.5 : 0),
      girar: 0.12 + h.girar * 5, erguir: 0.22 + h.erguir * 5, quieta: (R.pausa ? 0.7 : 0.05) + quieto,
      palanca: ap.palanca ? (0.035 + h.acercarse * 0.45 + this.fuerza * 9) * this.ganas() : 0,
      rueda: ap.rueda ? 0.13 : 0, canica: ap.canica ? 0.12 + h.canica * 5 : 0,
      // Falk, 1961: con comida intermitente y agua al lado, bebe muchísimo justo después de comer.
      beber: ap.bebedero ? (['IF', 'IV', 'TF'].includes(this.programa) && this.desdeRef < 5 ? 9 : 0.08) : 0,
    };
    let z = Math.random() * Object.values(pesos).reduce((a, b) => a + b, 0), tipo = 'explorar';
    for (const k in pesos) if ((z -= pesos[k]) <= 0) { tipo = k; break; }
    const nivel = this.moldeo?.id === tipo ? this.moldeo.paso : 0, rnd = (a, b) => a + Math.random() * (b - a);
    const rapido = (['RF', 'RV', 'RP'].includes(this.programa) ? 0.26 : 0.46) * (ave ? 0.62 : 1);
    if (tipo === 'palanca' && ap.pulsador && !ave && Math.random() < 0.3) tipo = 'pulsador';
    // Herrnstein, 1961: reparte los picotazos según lo que ha sacado de cada disco.
    if (tipo === 'palanca' && this.programa === 'CONC' && Math.random() > this.dos[2] / (this.dos[2] + this.dos[3])) tipo = 'pulsador';
    this.accion = {
      explorar: () => ({ dest: this.rumbo(rnd), dur: rnd(0.3, 1) }),
      olisquear: () => ({ dur: rnd(1, 2) }),
      asear: () => { const q = Math.random(); return { dur: rnd(1.4, 2.4), parte: q < 0.3 ? 'cara' : q < 0.75 ? 'patas' : 'cuerpo' }; },
      girar: () => { const amp = rnd(0.7, 2.6 + nivel * 2 + (this.sabe.girar ? 4 : 0)); return { amp, giro: 0, dur: amp / 5.2, s: Math.random() < 0.5 ? -1 : 1 }; },
      erguir: () => ({ alto: rnd(0.4, J.limita(0.62 + nivel * 0.3, 0, 1)), dur: rnd(0.7, 1.2 + nivel * 0.5) }),
      quieta: () => ({ dur: rnd(0.8, 2.2) }),
      palanca: () => ({ dest: S.palanca, dur: rapido }), pulsador: () => ({ dest: S.pulsador, dur: rapido }),
      rueda: () => ({ dest: S.rueda, dur: rnd(3, 7) }), beber: () => ({ dest: S.beber, dur: 1.5 }),
      canica: () => ({ dest: S.cuerda, dur: 16, hecho: 0, fase: 0, hasta: this.sabe.canica ? 4 : Math.min(4, 1 + Math.floor(rnd(0, 1.5 + nivel))) }),
    }[tipo]();
    Object.assign(this.accion, { tipo, t: 0 });
  }
  rumbo(rnd) {                                  // adónde pasea: si acercarse se ha premiado, ronda la palanca
    const { ap, habitos: h } = this, P = J.SITIOS.palanca, y0 = ap.rueda ? 1.9 : 1, x1 = ap.canica ? 4.2 : 4.9;
    if (Math.random() < h.acercarse * 0.85) { const r = J.mezcla(2.1, 0.5, h.acercarse); return { x: J.limita(P.x + rnd(-0.1, r), 1.2, x1), y: J.limita(P.y + rnd(-r, r * 0.7), y0, 3.7) }; }
    return { x: rnd(1.3, x1), y: rnd(y0, 3.7) };
  }
  camina(d0, dt) {
    const r = this.rata, dx = d0.x - r.x, dy = d0.y - r.y, d = Math.hypot(dx, dy), v = 2.7 * (this.rasgo.paso || 1) * dt;
    r.alza = Math.max(0, r.alza - dt * 6);
    const giraA = (ang) => { const q = Math.atan2(Math.sin(ang - r.ang), Math.cos(ang - r.ang)); r.ang += q * Math.min(1, dt * 11); return Math.abs(q); };
    if (d > v) { r.x += (dx / d) * v; r.y += (dy / d) * v; r.anda = true; r.fase += dt * 15; giraA(Math.atan2(dy, dx)); return false; }
    r.x = d0.x; r.y = d0.y;
    return d0.ang === undefined || giraA(d0.ang) < 0.25;
  }
  hace(a, dt) {
    const r = this.rata, sube = (v) => { r.alza += (v - r.alza) * Math.min(1, dt * 14); };
    r.pico = Math.max(0, r.pico - dt * 5);
    switch (a.tipo) {
      case 'palanca': case 'pulsador':
        sube(a.tipo === 'palanca' ? 0.62 : 0.45); r.mueve = true; r.pico = Math.sin(Math.min(1, a.t / a.dur) * Math.PI);
        if (!a.hecho && a.t > a.dur * 0.4) { a.hecho = true; this.responde(a.tipo); }
        return;
      case 'comer': sube(0); r.mueve = true; r.gesto = 'come'; if (a.t >= a.dur && this.comida > 0) { this.comida--; this.comio = this.t; this.saciedad = Math.min(1, this.saciedad + 0.045); } return;
      case 'beber': sube(0.5); r.mueve = true; if (!a.hecho) { a.hecho = true; this.lab.traga(this); } return;
      case 'canica': this.juegaCanica(a, dt, sube); return;
      case 'rueda': r.z = 0.16; r.ang = 0; r.anda = true; r.fase += dt * 16; r.alza = 0; this.giroRueda -= dt * 4; this.lab.corre(this, dt * 0.64); break;
      case 'asear': sube(0.95); r.mueve = true; r.gesto = a.parte; break;
      case 'erguir': sube(a.alto); break;
      case 'girar': sube(0); r.ang += a.s * dt * 5.2; a.giro += dt * 5.2; r.anda = true; r.fase += dt * 12; break;
      default: sube(0); r.mueve = a.tipo === 'olisquear'; if (a.tipo === 'olisquear') r.gesto = 'suelo';
    }
    if (!['explorar', 'quieta', 'rueda'].includes(a.tipo)) this.ultima = { tipo: a.tipo, t: this.t };
  }
  // Skinner, 1938: tirar de una cuerda, coger la canica, llevarla y soltarla en un tubo.
  juegaCanica(a, dt, sube) {
    const S = J.SITIOS, r = this.rata; r.mueve = true;
    a.fase += dt;
    if (a.hecho === 0) { sube(0.75); if (a.fase > 0.7) { a.hecho = 1; a.fase = 0; this.canicaEn = 'suelo'; } }
    else if (a.hecho === 1) { if (a.hasta < 2) { if (a.fase > 0.8) this.acabaCanica(a); return; } if (this.camina(S.canica, dt) && a.fase > 0.9) { a.hecho = 2; a.fase = 0; this.canicaEn = 'boca'; } }
    else if (a.hecho === 2) {
      if (a.hasta < 3) { if (a.fase > 0.9) this.acabaCanica(a); return; }
      if (this.sabe.canica && Math.random() < this.deriva * dt * 1.2) { a.hecho = 5; a.fase = 0; return; }     // la deriva: ya no quiere soltarla
      if (this.camina(S.tubo, dt)) { a.hecho = 3; a.fase = 0; }
    } else if (a.hecho === 3) { sube(0.5); if (a.fase > 0.7) { if (a.hasta < 4) return this.acabaCanica(a); a.hecho = 4; a.fase = 0; this.canicaEn = 'tubo'; if (this.sabe.canica) { this.deriva = Math.min(1, this.deriva + 0.05); this.lab.canica(this, true); if (this.ap.comedero && this.lab.gastaBolita()) this.entrega(); } } }
    else if (a.hecho === 4) { if (a.fase > 0.9) this.acabaCanica(a); }
    else { sube(0); r.gesto = 'suelo'; if (a.fase > 2.6) { this.lab.canica(this, false); this.acabaCanica(a); } }
    this.ultima = { tipo: 'canica', t: this.t };
  }
  acabaCanica(a) { this.canicaEn = 'cuerda'; a.t = a.dur; }

  responde(donde) {
    const p = this.programa, lab = this.lab;
    if (donde === 'palanca') this.palancaBaja = 0.16; else this.pulsadorBaja = 0.16;
    this.total++; this.cuentaRef++; this.tocada = this.t;
    this.ultima = { tipo: 'palanca', t: this.t };
    const lado = donde === 'palanca' ? 0 : 1, hacia = this.desdeResp; this.desdeResp = 0;
    let toca = { RFC: true, IF: this.desdeRef >= 10, IV: this.desdeRef >= this.meta, RF: this.cuentaRef >= 8, RV: this.cuentaRef >= this.meta, DRL: hacia >= 6, RP: this.cuentaRef >= this.razonP }[p] || false;
    if (p === 'CONC') { this.dos[lado]++; toca = this.cebo[lado] <= 0; }
    if (p === 'EVI') { this.evita = Math.min(1, this.evita + 0.02 * this.ritmo); this.amenaza = 8; }
    if (p === 'DRL') this.paciencia = Math.min(1, this.paciencia + (toca ? 0.05 : 0.012) * this.ritmo);
    const vale = toca && (!this.luzModo || this.luzOn);
    const ref = vale && !!this.ap.comedero && !this.atasco && lab.gastaBolita();
    this.curva.push([this.t, this.total, ref ? 1 : 0]);
    if (this.curva.length > 700) this.curva.shift();
    if (this.golpeModo) { this.golpe = 0.3; this.miedo = Math.min(1, this.miedo + 0.3 * (this.rasgo.susto || 1)); lab.avisa(this, '¡clac!'); }
    lab.respuesta(this, donde, ref);
    if (ref) { if (p === 'CONC') { this.dos[2] *= 0.96; this.dos[3] *= 0.96; this.dos[2 + lado]++; this.cebo[lado] = (0.4 + Math.random() * 1.2) * (lado ? 18 : 6); } if (p === 'RP') this.razonP = Math.ceil(this.razonP * 1.18 + 0.5); this.entrega(); this.refuerza(0.09); return; }
    if (this.luzModo && !this.luzOn) { this.discr = Math.min(1, this.discr + 0.024 * this.ritmo * (this.rasgo.discr || 1)); return; }
    if (this.ap.comedero && !['EVI', 'AUTO', 'TF', 'DRL'].includes(p)) {
      const freno = (p === 'EXT' || p === 'RFC' || p === 'CTRL' ? this.resistencia * (p === 'EXT' ? 1.4 : 1) : 9) * (this.rasgo.terca || 1);
      this.fuerza = Math.max(0.04, this.fuerza * (1 - 0.017 / freno));
    }
  }
  entrega() { this.comida++; this.disco += J.TAU / 8; }
  // Si nunca se ha moldeado acercarse, a la rata le cuesta mucho más relacionar palanca y comida.
  refuerza(x) {
    const h = this.habitos; h.acercarse = Math.min(1, h.acercarse + 0.03);
    this.fuerza = Math.min(1, this.fuerza + x * this.ritmo * (0.16 + 0.84 * h.acercarse) * (1 - this.fuerza)); this.desdeRef = 0; this.cuentaRef = 0; this.sortea();
  }
  suelto(margen) { const u = this.ultima; return u && u.tipo !== 'palanca' && this.t - u.t < margen ? u.tipo : null; }
  sinQuerer(tipo, x) {
    const k = tipo === 'asear' ? 'patas' : tipo; if (!(k in this.habitos)) return false;
    this.habitos[k] = Math.min(1, this.habitos[k] + x * this.ritmo * (1 - this.habitos[k] * 0.5)); this.mania = Math.min(1, this.mania + x * 0.9);
    return true;
  }

  // ---- El jugador da una bolita a mano ----
  aMano() {
    this.entrega();
    const m = this.moldeo, voz = J.CONDUCTAS[this.especie];
    if (m && this.t - this.vale < 0.8) return this.acierta(m);
    if (this.ultima?.tipo === 'palanca' && this.t - this.tocada < 1.5) { this.marca(); this.refuerza(0.13); return { tipo: 'bien', que: 'palanca', txt: `Justo a tiempo: has premiado ${voz.palanca}.` }; }
    if (m && this.t < this.espera) return { tipo: 'mal', txt: 'Espera a que se la coma.' };
    const q = this.suelto(0.8);
    if (q && this.sinQuerer(q, 0.14)) return { tipo: 'mal', txt: `Cuidado: has premiado ${voz[q]}.` };
    return { tipo: 'mal', txt: m ? 'No era el momento. Solo ha comido.' : 'La bolita ha caído sin venir a cuento.' };
  }
  marca() { const f = this.curva[this.curva.length - 1]; if (f && this.t - this.tocada < 1.5) f[2] = 1; }
  acierta(m) {
    const T = J.TAREAS[m.id], h = this.habitos, paso = T.pasos[m.paso]; this.vale = -9; this.espera = this.t + 1.1;
    h[T.habito] = Math.min(1, h[T.habito] + 0.15 * this.ritmo * (1 - h[T.habito] * 0.4));
    if (T.imposible) return { tipo: 'mal', que: 'cara', txt: 'Has premiado lavarse la cara… y ahora se lava más las patas.' };
    if (m.id === 'acercarse' && m.paso === 3) { this.marca(); this.refuerza(0.14); }
    this.lab.aproxima(this);
    if (++m.van < J.ACIERTOS) return { tipo: 'bien', que: m.id, txt: `Bien: ${m.van} de ${J.ACIERTOS}.` };
    m.van = 0; m.paso++; this.lab.subePaso(this, m);
    if (m.id === 'acercarse') h.acercarse = Math.max(h.acercarse, [0, 0.4, 0.7, 0.95, 1][m.paso]);
    if (m.paso < T.pasos.length) return { tipo: 'bien', que: m.id, txt: `¡Paso superado! Ahora, ${J.texto(T.pasos[m.paso].txt, this.especie)}.` };
    this.sabe[m.id] = true; this.moldeo = null; const premio = this.lab.aprendido(this, m.id);
    return { tipo: 'fin', que: m.id, txt: `${T.fin}${premio ? ` Te pagan ${premio} $ por enseñarlo.` : ''}` };
  }
  // Qué está haciendo, en palabras.
  get estado() {
    const a = this.accion; if (!a) return '';
    if (this.chispa > 0) return 'da un salto';
    const id = a.dest && !a.llego && a.tipo !== 'comer' ? 'explorar' : a.tipo === 'asear' ? a.parte : a.tipo;
    return (this.especie === 'paloma' && J.HACE_PALOMA[id]) || J.HACE[id];
  }
};
