// La conducta. Es un modelo de juguete, pero las proporciones salen de Skinner (1938),
// con el tiempo unas tres veces más rápido:
//   - Comer una bolita le llevaba unos 10 segundos: premiando siempre, el ritmo lo pone la boca.
//   - Sin entrenar, entre 1 y 10 respuestas por hora.
//   - Tras 100 bolitas seguidas, la extinción dio unas 86 respuestas en una hora, en oleadas.
//   - Con intervalos, de 3 a 6 respuestas por minuto y unas 20 por cada bolita.
//   - Con razones altas, pausa después de comer y carreras de más de 100 por minuto.
//   - Una bolita 2 segundos tarde pierde un tercio del efecto.
//   - Si la comida cae sin relación con la palanca, el ritmo baja a la cuarta parte, sin llegar a cero.
//
//   desc = investigación que lo desbloquea; pide = aparato que necesita la caja
//   escala = valores que se pueden elegir; n = el de partida
J.PROGRAMAS = {
  EXT: { nombre: 'Apagado', largo: () => 'El comedero no hace nada. Solo caen las bolitas que des tú.' },
  RFC: { nombre: 'Con cada palanca', ave: 'Con cada picotazo', largo: () => 'Cada respuesta tiene bolita. Aprende rápido, gasta mucho y se harta.' },
  RUI: { nombre: 'Solo el ruido', largo: () => 'El comedero suena con cada respuesta, pero no cae nada.', desc: 'extincion' },
  IF: { nombre: 'Intervalo fijo', escala: [10, 20, 40, 60], n: 20, uni: 's', largo: (n) => `Bolita a la primera respuesta pasados ${n} segundos.`, desc: 'registro' },
  RF: { nombre: 'Razón fija', escala: [2, 5, 10, 20, 40], n: 2, uni: 'resp.', largo: (n) => `Bolita cada ${n} respuestas. Si subes de golpe, se planta.`, desc: 'intervalo' },
  TF: { nombre: 'Por reloj', escala: [10, 20, 40], n: 10, uni: 's', largo: (n) => `Una bolita cada ${n} segundos, haga lo que haga.`, desc: 'intervalo' },
  IV: { nombre: 'Intervalo variable', escala: [10, 20, 40], n: 20, uni: 's', largo: (n) => `Bolita tras un tiempo que cambia, ${n} segundos de media.`, desc: 'razon' },
  RV: { nombre: 'Razón variable', escala: [5, 10, 20, 40], n: 5, uni: 'resp.', largo: (n) => `Bolita tras un número de respuestas que cambia, ${n} de media.`, desc: 'razon' },
  DRL: { nombre: 'Paciencia', escala: [4, 8, 12], n: 8, uni: 's', largo: (n) => `Solo cuenta si han pasado ${n} segundos desde la respuesta anterior.`, desc: 'variables' },
  RP: { nombre: 'Razón progresiva', largo: () => 'Cada bolita cuesta más respuestas que la anterior, hasta que se planta.', desc: 'variables' },
  EVI: { nombre: 'Evitación', largo: () => 'Sin comida. Cada respuesta retrasa 8 segundos la próxima descarga.', desc: 'ansiedad', pide: 'rejilla', solo: 'rata' },
  AUTO: { nombre: 'Luz y grano', largo: () => 'El disco se enciende y luego cae grano, haga lo que haga.', desc: 'palomar', solo: 'paloma' },
  CONC: { nombre: 'Dos discos', largo: () => 'El de la izquierda paga el triple que el de la derecha.', desc: 'palomar', pide: 'disco2', solo: 'paloma' },
};
J.nombreProg = (id, especie) => (especie === 'paloma' && J.PROGRAMAS[id].ave) || J.PROGRAMAS[id].nombre;
J.MODOS = { luzModo: 'Solo con luz', golpeModo: 'Golpe al apretar', tonoModo: 'Tono y descarga' };
J.CONDUCTAS = {
  rata: { palanca: 'apretar la palanca', pulsador: 'apretar el botón', acercarse: 'acercarse a la palanca', girar: 'dar vueltas', asear: 'acicalarse', erguir: 'ponerse de pie', olisquear: 'olisquear el suelo', rueda: 'correr en la rueda', beber: 'beber', canica: 'jugar con la canica' },
  paloma: { palanca: 'picar el disco', pulsador: 'picar el otro disco', acercarse: 'acercarse al disco', girar: 'dar vueltas', asear: 'atusarse las plumas', erguir: 'estirarse', olisquear: 'picotear el suelo' },
};
J.HACE = {                              // texto corto de lo que está haciendo
  explorar: 'pasea', olisquear: 'olisquea el suelo', patitas: 'levanta las patas', erguir: 'se pone de pie', arriba: 'se estira hasta arriba', girar: 'empieza a girar', giro0: 'gira un poco', giro1: 'da media vuelta', giro2: 'da la vuelta entera', palanca: 'aprieta la palanca', pulsador: 'aprieta el botón', comer: 'come',
  beber: 'bebe', rueda: 'corre en la rueda', quieta: 'está quieta', canica0: 'tira de la cuerda', canica1: 'va a por la canica', canica2: 'coge la canica', canica2b: 'lleva la canica', canica3: 'llega al tubo', canica4: 'suelta la canica dentro', canica5: 'muerde la canica', patas: 'se lava las patas', cara: 'se lava la cara', cuerpo: 'se lava la barriga',
};
J.HACE_PALOMA = { olisquear: 'picotea el suelo', patitas: 'se estira', erguir: 'se estira', arriba: 'se estira', palanca: 'pica el disco', pulsador: 'pica el otro disco', patas: 'se atusa las plumas', cara: 'se atusa las plumas', cuerpo: 'se atusa las plumas' };

J.Caja = class {
  constructor(lab, i, especie, animal) {
    Object.assign(this, { lab, i, especie, ap: { palanca: 1, comedero: 1 }, programa: 'RFC', ns: {}, luzModo: false, tonoModo: false, golpeModo: false, atasco: false, t: 0, total: 0, curva: [], giroRueda: 0, disco: 0, relojLuz: 0 });
    this.acoge(animal);
  }
  // Entra un animal nuevo. Lo aprendido se va con el anterior.
  acoge(animal) {
    Object.assign(this, {
      animal, fuerza: 0.005, pico: 0, habitos: { acercarse: 0, girar: 0, erguir: 0, patas: 0, canica: 0 }, manias: { girar: 0, erguir: 0, patas: 0, olisquear: 0 }, sabe: {}, moldeo: null,
      desdeRef: 0, desdeResp: 99, cuentaRef: 0, meta: 1, habitual: 1, enfado: 0, saciedad: 0, dentro: false, sinAtasco: 0, comida: 0, discr: 0, miedo: 0, supresion: 0, evita: 0, paciencia: 0, razonP: 2, deriva: 0,
      palancaBaja: 0, pulsadorBaja: 0, golpe: 0, chispa: 0, relojTono: 0, tono: false, relojGratis: 0, discoOn: false, amenaza: 8, dos: [0, 0, 1, 1], cebo: [4, 12],
      vale: -9, roza: -9, tocada: -9, comio: -9, espera: 0, ultima: null, accion: null, canicaEn: 'cuerda',
      rata: { i: animal.pelo, x: 3 + Math.random() * 1.2, y: 2 + Math.random(), z: 0, ang: 2, alza: 0, pico: 0, fase: 0, anda: false, mueve: false, gesto: null },
    });
  }
  get rasgo() { return J.RASGOS[this.animal.rasgo]; }
  get ritmo() { return J.aprende(this.animal, this.lab); }
  // Cuántas respuestas aguanta sin comida antes de aflojar: depende de lo que ya esté acostumbrada a trabajar.
  get tolera() { return this.habitual * 1.7 + 6; }
  get n() { return this.ns[this.programa] ?? J.PROGRAMAS[this.programa].n; }
  get mania() { return Math.max(...Object.values(this.manias)); }
  get cualMania() { return Object.keys(this.manias).reduce((a, b) => (this.manias[b] > this.manias[a] ? b : a)); }
  get plantada() { return ['RF', 'RV', 'RP'].includes(this.programa) && this.cuentaRef > this.tolera + 3 && this.fuerza < 0.62; }
  puede(p) { const g = J.PROGRAMAS[p]; return (!g.solo || g.solo === this.especie) && (!g.pide || !!this.ap[g.pide]); }
  ponPrograma(p) {
    if (!this.puede(p)) return;
    Object.assign(this, { programa: p, desdeRef: 0, cuentaRef: 0, relojGratis: 0, razonP: 2, amenaza: 8, discoOn: false });
    this.sortea();
  }
  ponN(n) { this.ns[this.programa] = n; this.sortea(); }
  sortea() { const n = this.n || 1; this.meta = this.programa === 'RV' ? 1 + Math.floor(Math.random() * (2 * n - 1)) : n * (0.2 + Math.random() * 1.6); }
  ponMoldeo(id) { this.moldeo = id && this.moldeo?.id !== id ? { id, paso: 0, van: 0, ign: 0 } : null; this.vale = this.roza = -9; this.dentro = false; }

  paso(dt) {
    const h = this.habitos;
    this.t += dt; this.desdeRef += dt; this.desdeResp += dt;
    this.saciedad = Math.max(0, this.saciedad - dt * 0.005 * (this.rasgo.hambre || 1));
    this.enfado = Math.max(0, this.enfado - dt * 0.055); this.pico = Math.max(this.pico, this.fuerza);
    this.palancaBaja -= dt; this.pulsadorBaja -= dt; this.golpe -= dt; this.chispa -= dt;
    this.miedo = Math.max(0, this.miedo - dt * 0.04);
    for (const x in h) if (h[x] > 0.12 && x !== 'acercarse' && this.moldeo?.id !== x) h[x] -= dt * 0.0016;
    for (const x in this.manias) this.manias[x] = Math.max(0, this.manias[x] - dt * 0.0016);
    // Recuperación espontánea: tras un rato sin probar, vuelve a intentarlo.
    if ((this.programa === 'EXT' || this.programa === 'RUI') && this.desdeResp > 45 && this.fuerza < this.pico * 0.3) { this.fuerza = this.pico * 0.36; this.pico *= 0.8; this.cuentaRef = this.tolera; this.desdeResp = 0; }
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
    if (this.moldeo) this.vigila();
  }
  // Mientras se moldea: ¿lo está haciendo? Si lo hace varias veces y no ve comida, se desanima.
  vigila() {
    const m = this.moldeo, paso = J.TAREAS[m.id].pasos[m.paso];
    if (this.t > this.espera && paso.casi(this)) { this.roza = this.t; this.rozaba = this.accion?.tipo; }
    if (this.t > this.espera && paso.si(this)) { this.vale = this.t; this.dentro = true; return; }
    if (!this.dentro || this.t - this.vale < J.MARGEN) return;
    this.dentro = false; if (!this.lab.atiende?.(this) || J.TAREAS[m.id].imposible) return;
    if (++m.ign < 5) return;
    m.ign = 0; this.lab.desanima?.(this, this.descuenta(m));
  }
  // Un error cuesta un acierto. Los pasos superados y lo aprendido no se pierden.
  descuenta(m) { if (!m.van) return ''; m.van--; return `Un acierto menos: ${m.van} de ${J.ACIERTOS}.`; }
  // Aunque se le esté pidiendo otra cosa, puede apretar la palanca. Si eso se premia, se salta los pasos que faltaban.
  adelanta(m) {
    if (m.id !== 'acercarse' || m.paso >= 3 || this.t - this.tocada > 1.2) return false;
    m.paso = 3; m.van = 0; this.habitos.acercarse = Math.max(this.habitos.acercarse, 0.8); this.lab.subePaso(this, m); return true;
  }
  get ahora() { return this.t - this.vale < 0.12; }        // está cumpliendo el paso que se moldea

  // ---- Aparatos que actúan solos ----
  suena(dt) {                                    // Estes y Skinner, 1941: tono y, al acabar, descarga breve
    const antes = this.relojTono; this.relojTono = (antes + dt) % 36; this.tono = this.relojTono > 24;
    if (antes > 24 && this.relojTono < antes) { this.descarga(0.35); this.supresion = Math.min(1, this.supresion + 0.17 * this.ritmo); }
  }
  descarga(m) { this.chispa = 0.35; this.miedo = Math.min(1, this.miedo + m * (this.rasgo.susto || 1)); this.lab.avisa(this, '¡zas!'); }
  gratis(dt) {
    const antes = this.relojGratis, ciclo = this.programa === 'TF' ? this.n : 14; this.relojGratis = (antes + dt) % ciclo;
    this.discoOn = this.programa === 'AUTO' && this.relojGratis > 9;
    if (this.relojGratis >= antes || !this.ap.comedero || this.atasco || !this.lab.gastaBolita()) return;
    this.entrega();
    if (this.programa === 'AUTO') this.fuerza = Math.min(1, this.fuerza + 0.06 * this.ritmo);
    else this.sinVenir(0.11, 0.065);   // premia lo que casualmente estuviera haciendo
  }

  // Cuánto "tira" la palanca ahora mismo.
  ganas() {
    let v = 1; const s = this.desdeRef, n = this.n;
    switch (this.programa) {
      case 'IF': v = 0.1 + 5 * Math.pow(Math.min(1.1, s / n), 3); break;        // festón: acelera al acercarse la hora
      case 'RF': v = s < 1.5 + n * 0.22 ? 0.05 : 16; break;                          // pausa, más larga cuanto más pide, y carrera
      case 'RV': v = 12; break;                                                    // alta y casi sin pausas
      case 'IV': v = 1.7; break;                                                   // moderada y constante
      case 'CONC': v = 4; break;
      case 'EXT': case 'RUI': v = (this.cuentaRef < 12 ? 9 : 3.2) * (1 - this.enfado * 0.9); break;   // estallido y luego oleadas
      case 'DRL': v = this.desdeResp < n ? 1.6 * (1 - this.paciencia) : 7; break;
      case 'RP': v = s < 1.5 + this.razonP * 0.22 ? 0.05 : 16; break;
      case 'TF': v = 1.7; break;
      case 'AUTO': v = this.discoOn ? 14 : 0.6; break;
      case 'EVI': v = 0.8 + this.evita * 14 * Math.pow(J.limita(1 - this.amenaza / 8, 0, 1), 1.5); break;
      default: v = 4.4 * (1 - this.saciedad * 0.75);
    }
    if (this.luzModo && !this.luzOn) v *= 1 - this.discr * 0.95;
    return v * (1 - this.miedo * 0.92) * (this.tono ? 1 - this.supresion * 0.96 : 1);
  }
  decide() {
    const { ap, habitos: h, manias: q, rasgo: R } = this, S = J.SITIOS, ave = this.especie === 'paloma';
    if (this.comida > 0) { this.accion = { tipo: 'comer', t: 0, dur: ave ? 0.8 : 1.5, dest: S.comer }; return; }
    const calma = (ap.insonora ? 0.55 : 1) * (R.explora || 1), quieto = this.miedo * 5 + (this.tono ? this.supresion * 5 : 0);
    const pesos = {
      explorar: 1.5 * calma, olisquear: 0.4 * calma + q.olisquear * 4, asear: 0.28 * calma * (R.asea || 1) + h.patas * 3.5 + q.patas * 4 + (this.moldeo?.id === 'cara' ? 0.5 : 0),
      girar: 0.12 + h.girar * 5 + q.girar * 5 + (this.moldeo?.id === 'girar' ? 0.6 : 0), erguir: 0.22 + h.erguir * 5 + q.erguir * 5 + (this.moldeo?.id === 'erguir' ? 0.4 : 0), quieta: (R.pausa ? 0.7 : 0.05) + quieto,
      // Al cubo: a medio aprender, aprieta de vez en cuando; bien aprendido, se pone en serio.
      palanca: ap.palanca ? 0.022 + h.acercarse * (this.moldeo?.id !== 'acercarse' ? 0.035 : this.moldeo.paso === 3 ? 0.5 : 0.13) + Math.max(this.fuerza ** 3, this.programa === 'EVI' ? this.evita * 0.7 : 0) * this.ganas() : 0,
      rueda: ap.rueda ? 0.13 : 0, canica: ap.canica ? 0.12 + h.canica * 5 + (this.moldeo?.id === 'canica' ? 0.6 : 0) : 0,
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
    // Ponerse de pie y girar salen en tres grados bien distintos. Al moldearlos, los grandes son cada vez más frecuentes.
    const g3 = Math.random(), [g0, g1] = this.sabe[tipo] ? [0.1, 0.4] : [[0.55, 0.88], [0.3, 0.7], [0.15, 0.5]][Math.min(2, nivel)], grado = g3 < g0 ? 0 : g3 < g1 ? 1 : 2;
    this.accion = {
      explorar: () => ({ dest: this.rumbo(rnd), dur: rnd(0.4, 1.7) }),
      olisquear: () => ({ dur: rnd(1, 2) }),
      asear: () => { const q = Math.random(); return { dur: rnd(1.4, 2.4), parte: q < 0.3 ? 'cara' : q < 0.75 ? 'patas' : 'cuerpo' }; },
      girar: () => { const amp = [1.5, 3.4, J.TAU][grado]; return { amp, giro: 0, dur: amp / 5.2 + 0.6, s: Math.random() < 0.5 ? -1 : 1 }; },
      erguir: () => ({ grado, dur: [rnd(0.9, 1.4), rnd(1.1, 1.6), rnd(2.2, 3)][grado] }),
      quieta: () => ({ dur: rnd(0.8, 2.2) }),
      palanca: () => ({ dest: S.palanca, dur: rapido }), pulsador: () => ({ dest: S.pulsador, dur: rapido }),
      rueda: () => ({ dest: S.rueda, dur: rnd(3, 7) }), beber: () => ({ dest: S.beber, dur: 1.5 }),
      canica: () => ({ dest: S.cuerda, dur: 16, hecho: 0, fase: 0, hasta: this.sabe.canica ? 4 : Math.min(4, 1 + Math.floor(rnd(0, 1.5 + nivel))) }),
    }[tipo]();
    Object.assign(this.accion, { tipo, t: 0 });
  }
  // Adónde pasea. Si acercarse se ha premiado, ronda la palanca, pero sigue yéndose a las esquinas de vez en cuando.
  rumbo(rnd) {
    const { ap, habitos: h } = this, P = J.SITIOS.palanca, y0 = ap.rueda ? 1.9 : 1, x1 = ap.canica ? 4.2 : 4.9;
    if (Math.random() < h.acercarse * 0.7) { const r = J.mezcla(2.1, 0.5, h.acercarse); return { x: J.limita(P.x + rnd(-0.1, r), 1.2, x1), y: J.limita(P.y + rnd(-r, r * 0.7), y0, 3.7) }; }
    if (Math.random() < 0.3) return { x: Math.random() < 0.7 ? x1 : 1.4, y: Math.random() < 0.5 ? y0 : 3.7 };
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
      case 'comer': sube(0); r.mueve = true; r.gesto = 'come'; if (a.t >= a.dur && this.comida > 0) { this.comida--; this.comio = this.t; this.saciedad = Math.min(1, this.saciedad + 0.018); } return;
      case 'beber': sube(0.5); r.mueve = true; if (!a.hecho) { a.hecho = true; this.lab.traga(this); } return;
      case 'canica': this.juegaCanica(a, dt, sube); return;
      case 'rueda': r.z = 0.16; r.ang = 0; r.anda = true; r.fase += dt * 16; r.alza = 0; this.giroRueda -= dt * 4; this.lab.corre(this, dt * 0.64); break;
      case 'asear': sube(0.33); r.mueve = true; r.gesto = a.parte; break;
      case 'erguir': sube(a.grado === 0 ? 0.58 : a.grado === 1 || a.t < 0.45 ? 1 : 1.45); if (a.grado === 2 && a.t > 0.45) r.gesto = 'arriba'; break;
      case 'girar': sube(0); if (a.giro < a.amp) { r.ang += a.s * dt * 5.2; a.giro += dt * 5.2; r.anda = true; r.fase += dt * 12; } break;     // gira y se queda un momento parada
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
    let toca = { RFC: true, IF: this.desdeRef >= this.n, IV: this.desdeRef >= this.meta, RF: this.cuentaRef >= this.n, RV: this.cuentaRef >= this.meta, DRL: hacia >= this.n, RP: this.cuentaRef >= this.razonP }[p] || false;
    if (p === 'CONC') { this.dos[lado]++; toca = this.cebo[lado] <= 0; }
    if (p === 'EVI') { this.evita = Math.min(1, this.evita + 0.02 * this.ritmo); this.amenaza = 8; }
    if (p === 'DRL') this.paciencia = Math.min(1, this.paciencia + (toca ? 0.05 : 0.012) * this.ritmo);
    const vale = toca && (!this.luzModo || this.luzOn), m = this.moldeo;
    const ref = vale && !!this.ap.comedero && !this.atasco && lab.gastaBolita();
    this.curva.push([this.t, this.total, ref ? 1 : 0]);
    if (this.curva.length > 700) this.curva.shift();
    if (this.golpeModo) { this.golpe = 0.3; this.miedo = Math.min(1, this.miedo + 0.3 * (this.rasgo.susto || 1)); lab.avisa(this, '¡clac!'); }
    lab.respuesta(this, donde, ref);
    if (ref) { if (p === 'CONC') { this.dos[2] *= 0.96; this.dos[3] *= 0.96; this.dos[2 + lado]++; this.cebo[lado] = (0.4 + Math.random() * 1.2) * (lado ? 18 : 6); } if (p === 'RP') this.razonP = Math.ceil(this.razonP * 1.18 + 0.5); this.entrega(); if (m?.id === 'acercarse') { this.lab.desanima?.(this, this.acierta(m, true).txt, 'bien'); return; } this.refuerza(0.07); return; }
    if (this.luzModo && !this.luzOn) { this.discr = Math.min(1, this.discr + 0.024 * this.ritmo * (this.rasgo.discr || 1)); return; }
    // Aflojar: solo cuando lleva más respuestas sin comida de las que está acostumbrada a hacer.
    if (['EVI', 'AUTO', 'TF', 'DRL', 'CONC'].includes(p) || this.cuentaRef <= this.tolera) return;
    const seca = p === 'EXT' || p === 'RUI'; if (seca) this.enfado = Math.min(1, this.enfado + 0.1);
    this.fuerza = Math.max(0.03, this.fuerza * (1 - (0.032 * (p === 'RUI' ? 0.45 : seca ? 1 : 1.3)) / (1 + this.habitual * 0.08) / (this.rasgo.terca || 1)));
  }
  entrega() { this.comida++; this.disco += J.TAU / 8; }
  // Si nunca se ha moldeado acercarse, a la rata le cuesta mucho más relacionar palanca y comida.
  refuerza(x) {
    const h = this.habitos; h.acercarse = Math.min(1, h.acercarse + 0.03);
    this.fuerza = Math.min(1, this.fuerza + x * this.ritmo * (0.16 + 0.84 * h.acercarse) * (1 - this.fuerza));
    this.habitual = J.mezcla(this.habitual, Math.max(1, this.cuentaRef), 0.18); this.enfado = 0; this.desdeRef = 0; this.cuentaRef = 0; this.sortea();
  }
  suelto(margen) { const u = this.ultima; return u && u.tipo !== 'palanca' && this.t - u.t < margen ? (u.tipo === 'asear' ? 'patas' : u.tipo) : null; }
  // Comida que no viene a cuento: refuerza lo que pillara haciendo y le quita sentido a la palanca.
  sinVenir(x, afloja) {
    if (this.desdeResp < 1.5) { this.refuerza(0.02); return null; }
    if (this.fuerza > 0.05) this.fuerza = Math.max(Math.min(this.fuerza, this.pico * 0.55), this.fuerza * (1 - afloja));
    const q = this.suelto(2.5); if (!(q in this.manias)) return null;
    this.manias[q] = Math.min(1, this.manias[q] + x * (1 - this.manias[q] * 0.4)); return q;
  }

  // ---- El jugador da una bolita a mano ----
  aMano() {
    this.entrega(); this.oye();
    const m = this.moldeo, voz = J.CONDUCTAS[this.especie], tarde = this.t - this.tocada;
    if (m && (this.t - this.vale < J.MARGEN || (m.id === 'acercarse' && tarde < 1.2))) return this.acierta(m);
    if (this.ultima?.tipo === 'palanca' && tarde < 3) {      // cada segundo de retraso le quita fuerza
      this.marca(); this.refuerza(0.085 * (1 - tarde * 0.2));
      return { tipo: 'bien', que: 'palanca', txt: tarde < 1 ? `Justo a tiempo: has premiado ${voz.palanca}.` : 'Un poco tarde. Cuenta, pero menos.' };
    }
    if (this.t < this.espera || this.comida > 1) return { tipo: 'mal', txt: 'Espera a que se la coma.' };
    if (m && this.t - this.roza < J.MARGEN) return this.casi(m);
    const antes = this.fuerza, flojo = this.lab.desc?.efecto ? 1 : 0.4, q = this.sinVenir(0.24 * flojo, 0.08 * flojo), atras = m ? this.descuenta(m) : '';   // al principio, los errores pesan menos
    const que = q ? `A destiempo: has premiado ${voz[q === 'patas' ? 'asear' : q]}.` : 'A destiempo: no venía a cuento de nada.';
    return { tipo: 'mal', que: 'fallo', txt: `${que} ${atras || (antes > 0.15 ? 'La palanca pierde sentido.' : '')}`.trim() };
  }
  // Suena el comedero: deja lo que estuviera haciendo y va a comer.
  oye() { if (['erguir', 'girar', 'asear', 'olisquear', 'quieta', 'explorar'].includes(this.accion?.tipo)) { this.accion = null; this.rata.z = 0; } }
  casi(m) {
    const T = J.TAREAS[m.id], h = this.habitos; h[T.habito] = Math.min(1, h[T.habito] + 0.03 * this.ritmo);
    return { tipo: 'casi', txt: `Casi: ${this.rozaba === 'asear' && m.id === 'erguir' ? 'se estaba lavando' : J.texto(T.pasos[m.paso].pero, this.especie)}. No suma ni resta.` };
  }
  marca() { const f = this.curva[this.curva.length - 1]; if (f && this.t - this.tocada < 1.5) f[2] = 1; }
  acierta(m, solo) {                              // solo: la bolita la ha dado el comedero
    const T = J.TAREAS[m.id], h = this.habitos, salto = this.adelanta(m); this.vale = -9; this.dentro = false; m.ign = 0; this.espera = this.t + 1.1;
    h[T.habito] = Math.min(1, h[T.habito] + 0.15 * this.ritmo * (1 - h[T.habito] * 0.4));
    if (T.imposible) return { tipo: 'mal', que: 'cara', txt: 'Has premiado lavarse la cara… y ahora se lava más las patas.' };
    if (m.id === 'acercarse' && m.paso === 3) { if (!solo) this.marca(); this.refuerza(0.09); }
    this.lab.aproxima(this);
    if (++m.van < J.ACIERTOS) return { tipo: 'bien', que: m.id, txt: `${salto ? `Se ha adelantado: ${this.especie === 'paloma' ? 'ha picado el disco' : 'ha apretado la palanca'} sin que se lo pidieras.` : 'Bien:'} ${m.van} de ${J.ACIERTOS}.` };
    m.van = 0; m.paso++; this.lab.subePaso(this, m);
    if (m.id === 'acercarse') h.acercarse = Math.max(h.acercarse, [0, 0.4, 0.7, 0.95, 1][m.paso]);
    if (m.paso < T.pasos.length) return { tipo: 'bien', que: m.id, txt: `Paso superado. Ahora, ${J.texto(T.pasos[m.paso].txt, this.especie)}.` };
    this.sabe[m.id] = true; this.moldeo = null; this.lab.aprendido(this, m.id);
    return { tipo: 'fin', que: m.id, txt: T.fin };
  }
  // Qué está haciendo, en palabras.
  get estado() {
    const a = this.accion; if (!a) return '';
    if (this.chispa > 0) return 'da un salto';
    const alza = this.rata.alza, id = a.dest && !a.llego && a.tipo !== 'comer' ? 'explorar' : a.tipo === 'asear' ? a.parte
      : a.tipo === 'erguir' ? (alza > J.ALZA.arriba ? 'arriba' : alza > J.ALZA.pie ? 'erguir' : 'patitas')
      : a.tipo === 'girar' ? (a.giro >= J.GIRO[2] ? 'giro2' : a.giro >= J.GIRO[1] ? 'giro1' : a.giro >= J.GIRO[0] ? 'giro0' : 'girar')
      : a.tipo === 'canica' ? `canica${a.hecho}${a.hecho === 2 && a.fase > 0.8 ? 'b' : ''}` : a.tipo;
    return (this.especie === 'paloma' && J.HACE_PALOMA[id]) || J.HACE[id];
  }
};
