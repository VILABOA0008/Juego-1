// La conducta. Es un modelo de juguete, pero las proporciones salen de Skinner (1938),
// con el tiempo unas tres veces más rápido:
//   - Comer una bolita le llevaba unos 10 segundos: premiando siempre, el ritmo lo pone la boca.
//   - Sin entrenar, entre 1 y 10 respuestas por hora.
//   - Tras 100 bolitas seguidas, la extinción dio unas 86 respuestas en una hora, en oleadas.
//   - Con intervalos, de 3 a 6 respuestas por minuto y unas 20 por cada bolita.
//   - Con razones altas, pausa después de comer y carreras de más de 100 por minuto.
//   - Una bolita 2 segundos tarde pierde un tercio del efecto.
//   - Si la comida cae sin relación con la palanca, el ritmo baja a la cuarta parte, sin llegar a cero.
//   - El paso del tiempo casi no borra nada: 86 respuestas sin comida al momento, 69 tras 45 días sin probar.
// Los demás movimientos funcionan igual que la palanca:
//   - Salen solos de vez en cuando. Hu y otros (2017): 19 veces de pie en 5 minutos.
//   - Suben si van seguidos de comida y bajan cada vez que salen sin ella, nunca por el reloj.
//   - Queda un resto, y al volver a premiar se recuperan mucho antes (Broomer y Bouton, 2023).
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
  explorar: 'pasea', mirar: 'se para y mira', olisquear: 'olisquea el suelo', patitas: 'levanta las patas', erguir: 'se pone de pie', arriba: 'se estira hasta arriba', girar: 'empieza a girar', giro0: 'gira un poco', giro1: 'da media vuelta', giro2: 'da la vuelta entera', palanca: 'aprieta la palanca', pulsador: 'aprieta el botón', comer: 'come',
  beber: 'bebe', rueda: 'corre en la rueda', quieta: 'está quieta', canica0: 'tira de la cuerda', canica1: 'va a por la canica', canica2: 'coge la canica', canica2b: 'lleva la canica', canica3: 'llega al tubo', canica4: 'suelta la canica dentro', canica5: 'muerde la canica', patas: 'se lava las patas', cara: 'se lava la cara', cuerpo: 'se lava la barriga',
};
J.HACE_PALOMA = { olisquear: 'picotea el suelo', patitas: 'se estira', erguir: 'se estira', arriba: 'se estira', palanca: 'pica el disco', pulsador: 'pica el otro disco', patas: 'se atusa las plumas', cara: 'se atusa las plumas', cuerpo: 'se atusa las plumas' };

// Qué aprendizaje toca cada acción.
J.DE = { girar: 'girar', erguir: 'erguir', asear: 'patas', olisquear: 'olisquear', canica: 'canica' };
J.RESTO = 0.2;                          // parte de lo aprendido que no se borra aunque deje de haber comida
J.vuelta = (a) => Math.atan2(Math.sin(a), Math.cos(a));       // ángulo entre -180 y 180 grados

J.Caja = class {
  constructor(lab, i, especie, animal) {
    Object.assign(this, { lab, i, especie, ap: { palanca: 1, comedero: 1 }, programa: 'RFC', ns: {}, luzModo: false, tonoModo: false, golpeModo: false, atasco: false, t: 0, total: 0, curva: [], giroRueda: 0, disco: 0, relojLuz: 0 });
    this.acoge(animal);
  }
  // Entra un animal nuevo. Lo aprendido se va con el anterior.
  acoge(animal) {
    Object.assign(this, {
      animal, fuerza: 0.005, pico: 0, habitos: { acercarse: 0, girar: 0, erguir: 0, patas: 0, canica: 0 }, manias: { girar: 0, erguir: 0, patas: 0, olisquear: 0 }, sabe: {}, moldeo: null,
      tope: {}, racha: {}, sube: {}, olvido: {}, vuelveA: null, castigo: 0, refs: 0, primera: 0, premiado: {}, hechas: [], rincon: Math.random() < 0.6 ? 1 : 0,
      desdeRef: 0, desdeResp: 99, cuentaRef: 0, meta: 1, habitual: 1, enfado: 0, saciedad: 0, dentro: false, sinAtasco: 0, comida: 0, discr: 0, miedo: 0, supresion: 0, evita: 0, paciencia: 0, razonP: 2, deriva: 0,
      palancaBaja: 0, pulsadorBaja: 0, golpe: 0, chispa: 0, relojTono: 0, tono: false, relojGratis: 0, discoOn: false, amenaza: 8, dos: [0, 0, 1, 1], cebo: [4, 12],
      vale: -9, roza: -9, tocada: -9, comio: -9, espera: 0, ultima: null, accion: null, canicaEn: 'cuerda',
      rata: { i: animal.pelo, x: 3 + Math.random() * 1.2, y: 2 + Math.random(), z: 0, ang: 2, alza: 0, pico: 0, fase: 0, anda: false, mueve: false, gesto: null, v: 0, dobla: 0, mira: 0, tMira: 0 },
    });
  }
  get rasgo() { return J.RASGOS[this.animal.rasgo]; }
  get ritmo() { return J.aprende(this.animal, this.lab); }
  // Cuántas respuestas aguanta sin comida antes de aflojar: depende de lo que ya esté acostumbrada a trabajar.
  get tolera() { return this.habitual * 1.7 + 6; }
  get n() { return this.ns[this.programa] ?? J.PROGRAMAS[this.programa].n; }
  // ---- Lo aprendido, de 0 a 1. Lo que enseñas y lo que se le pega por casualidad suman en lo mismo ----
  nivel(x) { return x === 'palanca' ? this.fuerza : Math.min(1, (this.habitos[x] || 0) + (this.manias[x] || 0)); }
  suelo(x) { return (this.tope[x] || 0) * J.RESTO * (x === 'palanca' ? 1 - this.castigo : 1); }       // de ahí no baja por falta de comida
  // Cuánto más deprisa se recupera algo que ya supo hacer. Tras un castigo no hay ventaja: Broomer y Bouton, 2023.
  ahorro(x) { const t = (this.tope[x] || 0) * 0.95; return t > this.nivel(x) ? (1 - this.nivel(x) / t) * (x === 'palanca' ? 1 - this.castigo : 1) : 0; }
  porMinuto(x) { while (this.hechas.length && this.t - this.hechas[0][0] > 60) this.hechas.shift(); return this.hechas.reduce((n, h) => n + (h[1] === x ? 1 : 0), 0); }
  recuerda(x) { this.tope[x] = Math.max(this.tope[x] || 0, this.nivel(x)); if (this.nivel(x) > 0.6 && this.olvido[x]) { this.olvido[x] = false; if (x !== 'palanca') this.lab.reaprende?.(this, x); } }
  // Una versión anterior no guardaba lo máximo que llegó a saber.
  repasa() { for (const x of ['palanca', ...Object.keys(this.habitos), 'olisquear']) this.recuerda(x); this.tope.palanca = Math.max(this.tope.palanca, this.pico); if (this.tope.palanca > 0.6 && !this.primera) this.primera = -1; for (const x in this.sabe) if (this.sabe[x] && x in this.habitos) this.tope[x] = Math.max(this.tope[x], 0.7); }
  gana(x, d, donde = this.habitos) {
    donde[x] = Math.min(1, donde[x] + d * (1 + 2.2 * this.ahorro(x)));
    const r = (this.racha[x] ||= [0, 1]); r[1] = J.mezcla(r[1], Math.max(1, r[0]), 0.2); r[0] = 0; this.sube[x] = 1; this.premiado[x] = this.t; this.recuerda(x);
  }
  // Lo ha hecho y no ha caído nada. Si estaba acostumbrada a que solo cayera a veces, tarda más en dejarlo.
  enBalde(x) {
    const r = (this.racha[x] ||= [0, 1]); if (++r[0] <= r[1] * 1.3 + 2) return;
    const n = this.nivel(x), s = this.suelo(x); if (n <= s + 0.004) return;
    let d = ((n - s) * 0.05) / (1 + r[1] * 0.1) / (this.rasgo.terca || 1); this.sube[x] = -1;
    if (x in this.manias) { const m = Math.min(this.manias[x], d); this.manias[x] -= m; d -= m; } if (x in this.habitos) this.habitos[x] -= d;
    this.pierde(x);
  }
  pierde(x) { if (!this.olvido[x] && this.tope[x] > 0.6 && this.nivel(x) < 0.35) { this.olvido[x] = true; if (x === 'palanca') this.refs = 0; this.lab.olvida?.(this, x); } }
  // Lo que se enseña en el panel del animal: cuánto sabe de cada cosa, si sube o baja, y lo que le quedaría.
  saberes() {
    const voz = J.CONDUCTAS[this.especie], T = this.tope, l = [];
    if (this.ap.palanca) l.push('palanca'); if (this.sabe.acercarse === undefined && (T.palanca || 0) < 0.35) l.push('acercarse');
    l.push('erguir', 'girar', 'patas'); if (this.ap.canica) l.push('canica'); if (this.nivel('olisquear') > 0.12) l.push('olisquear');
    return l.map((id) => {
      const n = this.nivel(id), t = T[id] || 0, s = this.suelo(id), baja = this.sube[id] === -1 && n < t - 0.04, nombre = voz[id === 'patas' ? 'asear' : id];
      return { id, n, resto: t > 0.25 ? s : 0, baja, veces: id === 'acercarse' ? 0 : this.porMinuto(id), nombre: nombre[0].toUpperCase() + nombre.slice(1),
        estado: t < 0.12 ? 'sin aprender' : baja ? (n < s + 0.1 ? 'casi olvidado' : 'se le va olvidando') : (this.manias[id] || 0) > 0.25 && this.manias[id] > (this.habitos[id] || 0) ? 'manía, por casualidad' : n > 0.6 ? 'aprendido' : n < t - 0.08 ? 'recuperándolo' : 'aprendiendo' };
    });
  }
  get mania() { return Math.max(...Object.values(this.manias)); }
  get plantada() { return ['RF', 'RV', 'RP'].includes(this.programa) && this.cuentaRef > this.tolera + 3 && this.fuerza < 0.62; }
  puede(p) { const g = J.PROGRAMAS[p]; return (!g.solo || g.solo === this.especie) && (!g.pide || !!this.ap[g.pide]); }
  ponPrograma(p) {
    if (!this.puede(p)) return;
    Object.assign(this, { programa: p, desdeRef: 0, cuentaRef: 0, relojGratis: 0, razonP: 2, amenaza: 8, discoOn: false });
    this.sortea();
  }
  ponN(n) { this.ns[this.programa] = n; this.sortea(); }
  sortea() { const n = this.n || 1; this.meta = this.programa === 'RV' ? 1 + Math.floor(Math.random() * (2 * n - 1)) : n * (0.2 + Math.random() * 1.6); }
  ponMoldeo(id) { this.moldeo = id && this.moldeo?.id !== id ? { id, paso: 0, van: 0, ign: 0, pide: this.sabe[id] ? 1 : J.ACIERTOS } : null; if (!this.moldeo || id === 'acercarse') this.enciende(); this.vale = this.roza = -9; this.dentro = false; }

  // Mientras el comedero premie la palanca, hará poco más. Se puede apagar mientras se le enseña otra cosa, y luego vuelve solo.
  get estorba() { return !!this.moldeo && this.moldeo.id !== 'acercarse' && this.fuerza > 0.3 && !['EXT', 'RUI', 'EVI'].includes(this.programa); }
  apaga() { const p = this.programa; this.ponPrograma('EXT'); this.vuelveA = p; }
  enciende() { const p = this.vuelveA; this.vuelveA = null; if (p && this.programa === 'EXT') this.ponPrograma(p); }

  paso(dt) {
    const h = this.habitos;
    this.t += dt; this.desdeRef += dt; this.desdeResp += dt;
    this.saciedad = Math.max(0, this.saciedad - dt * 0.005 * (this.rasgo.hambre || 1));
    this.enfado = Math.max(0, this.enfado - dt * 0.055); this.pico = Math.max(this.pico, this.fuerza); this.castigo = Math.max(0, this.castigo - dt * 0.002);
    this.tope.palanca = Math.max(this.tope.palanca || 0, this.fuerza); this.tope.acercarse = Math.max(this.tope.acercarse || 0, h.acercarse);
    this.palancaBaja -= dt; this.pulsadorBaja -= dt; this.golpe -= dt; this.chispa -= dt;
    this.miedo = Math.max(0, this.miedo - dt * 0.04);
    // Recuperación espontánea: tras un rato sin probar, vuelve a intentarlo.
    if ((this.programa === 'EXT' || this.programa === 'RUI') && this.desdeResp > 45 && this.fuerza < this.pico * 0.3) { this.fuerza = this.pico * 0.36; this.pico *= 0.8; this.cuentaRef = this.tolera; this.desdeResp = 0; }
    if (this.ap.luz) { this.relojLuz += dt; this.luzOn = !this.luzModo || this.relojLuz % 24 < 12; } else this.luzOn = false;
    if (this.tonoModo) this.suena(dt); else { this.tono = false; this.supresion = Math.max(0, this.supresion - dt * 0.004); }
    if (this.programa === 'EVI') { if ((this.amenaza -= dt) <= 0) { this.descarga(0.25); this.amenaza = 5; this.evita = Math.min(1, this.evita + 0.05 * this.ritmo); } }
    if (this.programa === 'CONC') { this.cebo[0] -= dt; this.cebo[1] -= dt; }
    if (this.programa === 'TF' || this.programa === 'AUTO') this.gratis(dt);

    const r = this.rata, ang0 = r.ang; r.anda = false; r.mueve = false; r.gesto = null; r.mira = 0;
    if (!this.accion) this.decide();
    const a = this.accion;
    if (a.dest && !a.llego) a.llego = this.camina(a.dest, dt);
    else {
      const x = J.DE[a.tipo]; a.t += dt; this.hace(a, dt); if (x && !a.cuenta && a.t > 0.3) { a.cuenta = true; this.hechas.push([this.t, x]); }
      if (a.t >= a.dur) { r.z = 0; this.accion = null; if (x && this.t - (this.premiado[x] ?? -99) > a.t) this.enBalde(x); }
    }
    if (!r.anda) r.v = 0;
    r.dobla += (J.limita((J.vuelta(r.ang - ang0) / dt) * 0.16, -0.95, 0.95) + r.mira - r.dobla) * Math.min(1, dt * 7);        // el cuerpo se curva al girar y al mirar a un lado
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
  descuenta(m) { if (!m.van) return ''; m.van--; return `Un acierto menos: ${m.van} de ${m.pide || J.ACIERTOS}.`; }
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
      case 'IF': v = 0.1 + 6 * Math.pow(Math.min(1.1, s / n), 3); break;        // festón: acelera al acercarse la hora
      case 'RF': v = s < 1.5 + n * 0.22 ? 0.05 : 16; break;                          // pausa, más larga cuanto más pide, y carrera
      case 'RV': v = 12; break;                                                    // alta y casi sin pausas
      case 'IV': v = 1.95; break;                                                   // moderada y constante
      case 'CONC': v = 4; break;
      case 'EXT': case 'RUI': v = (this.cuentaRef < 12 ? 9.5 : 3.6) * (1 - this.enfado * 0.9); break;   // estallido y luego oleadas
      case 'DRL': v = this.desdeResp < n ? 1.6 * (1 - this.paciencia) : 7; break;
      case 'RP': v = s < 1.5 + this.razonP * 0.22 ? 0.05 : 16; break;
      case 'TF': v = 2.4; break;
      case 'AUTO': v = this.discoOn ? 14 : 0.6; break;
      case 'EVI': v = 0.8 + this.evita * 14 * Math.pow(J.limita(1 - this.amenaza / 8, 0, 1), 1.5); break;
      default: v = 4.9 * (1 - this.saciedad * 0.75);
    }
    if (this.luzModo && !this.luzOn) v *= 1 - this.discr * 0.95;
    return v * (1 - this.miedo * 0.92) * (this.tono ? 1 - this.supresion * 0.96 : 1);
  }
  decide() {
    const { ap, habitos: h, manias: q, rasgo: R } = this, S = J.SITIOS, ave = this.especie === 'paloma';
    if (this.comida > 0) { this.accion = { tipo: 'comer', t: 0, dur: ave ? 0.8 : 1.5, dest: S.comer }; return; }
    const calma = (ap.insonora ? 0.55 : 1) * (R.explora || 1), quieto = this.miedo * 5 + (this.tono ? this.supresion * 5 : 0);
    const tira = (x) => 5 * this.nivel(x) ** 2, viva = (0.4 + 0.6 * calma) * (this.programa === 'RFC' ? 1 + 1.4 * this.fuerza : 1);       // con bolita segura se permite más distracciones
    const pesos = {
      // El primer número es lo que sale solo, sin que nadie lo premie: ponerse de pie, una vez cada 20 segundos.
      explorar: 1.15 * calma, olisquear: 0.4 * calma + tira('olisquear') * 0.8, asear: 0.14 * viva * (R.asea || 1) + tira('patas') * 0.75 + (this.moldeo?.id === 'cara' ? 0.3 : 0),
      girar: 0.17 * viva + tira('girar'), erguir: 0.22 * viva + tira('erguir'), quieta: (R.pausa ? 0.7 : 0.07) + quieto,
      // Al cubo: a medio aprender, aprieta de vez en cuando; bien aprendido, se pone en serio.
      palanca: ap.palanca ? 0.025 + h.acercarse * (this.moldeo?.id !== 'acercarse' ? 0.035 : this.moldeo.paso === 3 ? 0.5 : 0.13) + Math.max(this.fuerza ** 3, this.programa === 'EVI' ? this.evita * 0.7 : 0) * this.ganas() : 0,
      rueda: ap.rueda ? 0.13 : 0, canica: ap.canica ? 0.14 + tira('canica') + (this.moldeo?.id === 'canica' ? 0.3 : 0) : 0,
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
    const g3 = Math.random(), [g0, g1] = this.sabe[tipo] && this.nivel(tipo) > 0.35 ? [0.1, 0.4] : [[0.45, 0.8], [0.3, 0.7], [0.15, 0.5]][Math.min(2, nivel)], grado = g3 < g0 ? 0 : g3 < g1 ? 1 : 2;
    this.accion = {
      explorar: () => ({ dest: this.rumbo(rnd), dur: rnd(0.3, 1.3), brio: rnd(0.5, 1), pausas: Math.random() < 0.55 ? 1 : 2 }),
      olisquear: () => ({ dur: rnd(1, 2.2) }),
      // Siempre en el mismo orden: patas, cara y cuerpo. Muchas veces lo deja a medias (Li y otros, 2024).
      asear: () => ({ dur: [rnd(0.8, 1.2), rnd(1.9, 2.8), rnd(3.2, 4.6)][Math.random() < 0.3 ? 0 : Math.random() < 0.5 ? 1 : 2], parte: 'patas', dest: Math.random() < 0.3 ? this.casa : undefined }),
      girar: () => { const amp = [1.5, 3.4, J.TAU][grado], r = this.rata, c = Math.cos(r.ang) * (2 - r.y) - Math.sin(r.ang) * (3 - r.x); return { amp, giro: 0, dur: amp / 4.4 + 0.75, s: Math.random() < 0.8 ? Math.sign(c) || 1 : -(Math.sign(c) || 1) }; },
      erguir: () => ({ grado, dur: [rnd(0.9, 1.4), rnd(1.1, 1.6), rnd(2.2, 3)][grado] }),
      quieta: () => ({ dur: rnd(0.8, 2.2), dest: quieto < 0.5 && Math.random() < 0.4 ? this.casa : undefined }),
      palanca: () => ({ dest: S.palanca, dur: rapido }), pulsador: () => ({ dest: S.pulsador, dur: rapido }),
      rueda: () => ({ dest: S.rueda, dur: rnd(3, 7) }), beber: () => ({ dest: S.beber, dur: 1.5 }),
      canica: () => ({ dest: S.cuerda, dur: 16, hecho: 0, fase: 0, hasta: this.sabe.canica ? 4 : Math.min(4, 1 + Math.floor(rnd(0, 1.5 + nivel))) }),
    }[tipo]();
    Object.assign(this.accion, { tipo, t: 0 });
  }
  // Cada una tiene un rincón al que vuelve, a descansar y a lavarse.
  get casa() { const { ap } = this; return { x: ap.canica ? 4.2 : 4.75, y: this.rincon ? 3.6 : ap.rueda ? 1.95 : 1.05 }; }
  // Adónde pasea. Va pegada a las paredes y cruza poco por el medio (Tchernichovski y otros, 1998).
  // Si acercarse se ha premiado, ronda la palanca, pero sigue yéndose a otra parte de vez en cuando.
  rumbo(rnd) {
    const { ap, habitos: h } = this, P = J.SITIOS.palanca, y0 = ap.rueda ? 1.9 : 1, x1 = ap.canica ? 4.2 : 4.9;
    if (Math.random() < h.acercarse * 0.7) { const r = J.mezcla(2.1, 0.5, h.acercarse); return { x: J.limita(P.x + rnd(-0.1, r), 1.2, x1), y: J.limita(P.y + rnd(-r, r * 0.7), y0, 3.7) }; }
    const { x, y } = this.rata, lado = (v, a, b) => (Math.abs(v - a) < 0.5 ? a : Math.abs(v - b) < 0.5 ? b : null), px = lado(x, 1.4, x1), py = lado(y, y0, 3.7), z = Math.random();
    if (z < 0.14) return this.casa;
    if (z < 0.7 && (px !== null || py !== null)) return py !== null && (px === null || Math.random() < 0.6) ? { x: Math.abs(x - 1.4) > Math.abs(x - x1) ? rnd(1.3, 2.8) : rnd(3.2, x1), y: py } : { x: px, y: Math.abs(y - y0) > Math.abs(y - 3.7) ? rnd(y0, 2) : rnd(2.7, 3.7) };
    if (z < 0.82) return { x: Math.random() < 0.6 ? x1 : 1.4, y: Math.random() < 0.5 ? y0 : 3.7 };
    return { x: rnd(1.3, x1), y: rnd(y0, 3.7) };
  }
  // Mueve la cabeza a un lado y a otro, a tirones, como cuando olisquea el aire.
  otea(dt, cuanto) { const r = this.rata; r.mueve = true; if ((r.tMira -= dt) <= 0) { r.tMira = 0.25 + Math.random() * 0.6; r.haciaMira = (Math.random() * 2 - 1) * cuanto; } r.mira = r.haciaMira || 0; }
  camina(d0, dt) {
    const r = this.rata, a = this.accion, dx = d0.x - r.x, dy = d0.y - r.y, d = Math.hypot(dx, dy);
    r.alza = Math.max(0, r.alza - dt * 6);
    if (a?.pausas) {                             // de paseo se para a mirar y olisquear
      if (a.para > 0) { a.para -= dt; if (a.para <= 0) a.pausas--; this.otea(dt, 0.6); if (a.baja) r.gesto = 'suelo'; r.v = 0; return false; }
      if (d > 0.7 && Math.random() < dt * 0.55) { a.para = 0.35 + Math.random() * 0.8; a.baja = Math.random() < 0.5; }
    }
    if (d < 0.1) {                               // ha llegado: se coloca
      r.x += dx * Math.min(1, dt * 14); r.y += dy * Math.min(1, dt * 14); if (d0.ang === undefined) return true;
      const q = J.vuelta(d0.ang - r.ang); r.ang += J.limita(q * 14, -13, 13) * dt; r.anda = Math.abs(q) > 0.3; r.fase += r.anda ? dt * 11 : 0; return Math.abs(q) < 0.25;
    }
    // Gira hacia donde va mientras avanza, así que hace curvas. Arranca, corre y frena; si tiene que darse la vuelta, casi no avanza.
    const q = J.vuelta(Math.atan2(dy, dx) - r.ang), quiere = 3.9 * (this.rasgo.paso || 1) * (a?.brio || 1) * Math.max(0.1, Math.cos(q)) * Math.min(1, 0.22 + d * 1.25);
    r.v += (quiere - r.v) * Math.min(1, dt * (quiere > r.v ? 9 : 16)); r.ang += J.limita(q * 10, -9.5, 9.5) * dt;
    r.x = J.limita(r.x + Math.cos(r.ang) * r.v * dt, 1.1, 5); r.y = J.limita(r.y + Math.sin(r.ang) * r.v * dt, 0.6, 3.8);
    r.anda = true; r.fase += dt * (4 + r.v * 4.4); return false;
  }
  hace(a, dt) {
    const r = this.rata, sube = (v) => { r.alza += (v - r.alza) * Math.min(1, dt * 14); };
    r.pico = Math.max(0, r.pico - dt * 5);
    switch (a.tipo) {
      case 'palanca': case 'pulsador':
        sube(a.tipo === 'palanca' ? 0.62 : 0.45); r.mueve = true; r.gesto = 'aprieta'; r.pico = Math.sin(Math.min(1, a.t / a.dur) * Math.PI);
        if (!a.hecho && a.t > a.dur * 0.4) { a.hecho = true; this.responde(a.tipo); }
        return;
      case 'comer': r.mueve = true; r.gesto = a.t < 0.4 ? 'coge' : 'come'; sube(a.t < 0.4 ? 0 : 0.34);       // la coge de la bandeja y se la come sentada, con las manos
         if (a.t >= a.dur && this.comida > 0) { this.comida--; this.comio = this.t; this.saciedad = Math.min(1, this.saciedad + 0.018); } return;
      case 'beber': sube(0.5); r.mueve = true; if (!a.hecho) { a.hecho = true; this.lab.traga(this); } return;
      case 'canica': this.juegaCanica(a, dt, sube); return;
      case 'rueda': r.z = 0.16; r.ang = 0; r.anda = true; r.fase += dt * 16; r.alza = 0; this.giroRueda -= dt * 4; this.lab.corre(this, dt * 0.64); break;
      case 'asear': sube(0.33); r.mueve = true; r.gesto = a.parte = a.t < 0.8 ? 'patas' : a.t < 2.4 ? 'cara' : 'cuerpo'; break;
      case 'erguir': sube(a.grado === 0 ? 0.58 : a.grado === 1 || a.t < 0.45 ? 1 : 1.45); if (a.grado === 2 && a.t > 0.45) r.gesto = 'arriba'; this.otea(dt, 0.4); break;
      case 'girar': {                            // da un paso en redondo, como si se siguiera la cola, y se queda un momento parada
        sube(0); if (a.giro >= a.amp) { this.otea(dt, 0.3); break; }
        const w = 4.7 * Math.min(1, 0.35 + a.t * 4) * dt; r.ang += a.s * w; a.giro += w; r.v = 0.9; r.x = J.limita(r.x + Math.cos(r.ang) * 0.9 * dt, 1.1, 5); r.y = J.limita(r.y + Math.sin(r.ang) * 0.9 * dt, 0.6, 3.8); r.anda = true; r.fase += dt * 12; break;
      }
      default: sube(0); this.otea(dt, a.tipo === 'olisquear' ? 0.75 : 0.45); if (a.tipo === 'olisquear') { r.gesto = 'suelo'; r.x = J.limita(r.x + Math.cos(r.ang) * 0.16 * dt, 1.1, 5); r.y = J.limita(r.y + Math.sin(r.ang) * 0.16 * dt, 0.6, 3.8); } else if (a.tipo === 'quieta') r.mueve = false;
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
    } else if (a.hecho === 3) { sube(0.5); if (a.fase > 0.7) { if (a.hasta < 4) return this.acabaCanica(a); a.hecho = 4; a.fase = 0; this.canicaEn = 'tubo'; if (this.sabe.canica) { this.deriva = Math.min(1, this.deriva + 0.05); this.lab.canica(this, true); if (this.ap.comedero && this.lab.gastaBolita()) { this.entrega(); this.gana('canica', 0.05); } } } }
    else if (a.hecho === 4) { if (a.fase > 0.9) this.acabaCanica(a); }
    else { sube(0); r.gesto = 'suelo'; if (a.fase > 2.6) { this.lab.canica(this, false); this.acabaCanica(a); } }
    this.ultima = { tipo: 'canica', t: this.t };
  }
  acabaCanica(a) { this.canicaEn = 'cuerda'; a.t = a.dur; }

  responde(donde) {
    const p = this.programa, lab = this.lab;
    if (donde === 'palanca') this.palancaBaja = 0.16; else this.pulsadorBaja = 0.16;
    this.total++; this.cuentaRef++; this.tocada = this.t; this.hechas.push([this.t, 'palanca']);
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
    if (this.golpeModo) { this.golpe = 0.3; this.miedo = Math.min(1, this.miedo + 0.3 * (this.rasgo.susto || 1)); this.castigo = Math.min(1, this.castigo + 0.14); lab.avisa(this, '¡clac!'); }
    lab.respuesta(this, donde, ref);
    if (ref) { if (p === 'CONC') { this.dos[2] *= 0.96; this.dos[3] *= 0.96; this.dos[2 + lado]++; this.cebo[lado] = (0.4 + Math.random() * 1.2) * (lado ? 18 : 6); } if (p === 'RP') this.razonP = Math.ceil(this.razonP * 1.18 + 0.5); this.entrega(); if (m?.id === 'acercarse') { this.lab.desanima?.(this, this.acierta(m, true).txt, 'bien'); return; } this.refuerza(0.07); return; }
    if (this.luzModo && !this.luzOn) { this.discr = Math.min(1, this.discr + 0.024 * this.ritmo * (this.rasgo.discr || 1)); return; }
    // Aflojar: solo cuando lleva más respuestas sin comida de las que está acostumbrada a hacer.
    if (['EVI', 'AUTO', 'TF', 'DRL', 'CONC'].includes(p) || this.cuentaRef <= this.tolera) return;
    const seca = p === 'EXT' || p === 'RUI'; if (seca) this.enfado = Math.min(1, this.enfado + 0.1);
    this.fuerza = Math.max(0.03, Math.min(this.fuerza, this.suelo('palanca')), this.fuerza * (1 - (0.032 * (p === 'RUI' ? 0.45 : seca ? 1 : 1.3)) / (1 + this.habitual * 0.08) / (this.rasgo.terca || 1))); this.sube.palanca = -1; this.pierde('palanca');
  }
  entrega() { this.comida++; this.disco += J.TAU / 8; }
  // Si nunca se ha moldeado acercarse, a la rata le cuesta mucho más relacionar palanca y comida.
  refuerza(x) {
    const h = this.habitos; h.acercarse = Math.min(1, h.acercarse + 0.03);
    this.fuerza = Math.min(1, this.fuerza + x * this.ritmo * (0.16 + 0.84 * h.acercarse) * (1 - this.fuerza) * (1 + 2.2 * this.ahorro('palanca'))); this.sube.palanca = 1; this.refs++;
    if (this.fuerza > 0.6) { if (!this.primera) this.primera = this.refs; else if (this.olvido.palanca) this.lab.reaprende?.(this, 'palanca', this.refs); this.refs = 0; } this.recuerda('palanca');
    this.habitual = J.mezcla(this.habitual, Math.max(1, this.cuentaRef), 0.18); this.enfado = 0; this.desdeRef = 0; this.cuentaRef = 0; this.sortea();
  }
  suelto(margen) { const u = this.ultima; return u && u.tipo !== 'palanca' && this.t - u.t < margen ? (u.tipo === 'asear' ? 'patas' : u.tipo) : null; }
  // Comida que no viene a cuento: refuerza lo que pillara haciendo y le quita sentido a la palanca.
  sinVenir(x, afloja) {
    if (this.desdeResp < 1.5) { this.refuerza(0.02); return null; }
    if (this.fuerza > 0.05) { const f = this.fuerza; this.fuerza = Math.max(Math.min(f, this.pico * 0.55), f * (1 - afloja)); if (this.fuerza < f) this.sube.palanca = -1; }
    const q = this.suelto(2.5); if (!(q in this.manias)) return null;
    this.gana(q, x * (1 - this.manias[q] * 0.4), this.manias); return q;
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
    // Algo que ya sabe hacer se mantiene premiándolo de vez en cuando, también sin estar moldeando.
    const ya = !m && this.suelto(1.5); if (ya && this.sabe[ya]) { this.gana(ya, 0.12 * this.ritmo); return { tipo: 'bien', que: ya, txt: `Has premiado ${voz[ya]}. Así no se le olvida.` }; }
    const antes = this.fuerza, flojo = this.lab.desc?.efecto ? 1 : 0.4, q = this.sinVenir(0.24 * flojo, 0.08 * flojo), atras = m ? this.descuenta(m) : '';   // al principio, los errores pesan menos
    const que = q ? `A destiempo: has premiado ${voz[q === 'patas' ? 'asear' : q]}.` : 'A destiempo: no venía a cuento de nada.';
    return { tipo: 'mal', que: 'fallo', txt: `${que} ${atras || (antes > 0.15 ? 'La palanca pierde sentido.' : '')}`.trim() };
  }
  // Suena el comedero: deja lo que estuviera haciendo y va a comer.
  oye() { if (['erguir', 'girar', 'asear', 'olisquear', 'quieta', 'explorar'].includes(this.accion?.tipo)) { this.accion = null; this.rata.z = 0; } }
  casi(m) {
    const T = J.TAREAS[m.id]; this.gana(T.habito, 0.03 * this.ritmo);
    return { tipo: 'casi', txt: `Casi: ${this.rozaba === 'asear' && m.id === 'erguir' ? 'se estaba lavando' : J.texto(T.pasos[m.paso].pero, this.especie)}. No suma ni resta.` };
  }
  marca() { const f = this.curva[this.curva.length - 1]; if (f && this.t - this.tocada < 1.5) f[2] = 1; }
  acierta(m, solo) {                              // solo: la bolita la ha dado el comedero
    const T = J.TAREAS[m.id], h = this.habitos, salto = this.adelanta(m); this.vale = -9; this.dentro = false; m.ign = 0; this.espera = this.t + 1.1;
    this.gana(T.habito, 0.15 * this.ritmo * (1 - h[T.habito] * 0.4)); const pide = m.pide || J.ACIERTOS;
    if (T.imposible) return { tipo: 'mal', que: 'cara', txt: 'Has premiado lavarse la cara… y ahora se lava más las patas.' };
    if (m.id === 'acercarse' && m.paso === 3) { if (!solo) this.marca(); this.refuerza(0.09); }
    this.lab.aproxima(this);
    if (++m.van < pide) return { tipo: 'bien', que: m.id, txt: `${salto ? `Se ha adelantado: ${this.especie === 'paloma' ? 'ha picado el disco' : 'ha apretado la palanca'} sin que se lo pidieras.` : 'Bien:'} ${m.van} de ${pide}.` };
    m.van = 0; m.paso++; this.lab.subePaso(this, m);
    if (m.id === 'acercarse') h.acercarse = Math.max(h.acercarse, [0, 0.4, 0.7, 0.95, 1][m.paso]);
    if (m.paso < T.pasos.length) return { tipo: 'bien', que: m.id, txt: `Paso superado. Ahora, ${J.texto(T.pasos[m.paso].txt, this.especie)}.` };
    this.sabe[m.id] = true; this.moldeo = null; this.enciende(); this.lab.aprendido(this, m.id);
    return { tipo: 'fin', que: m.id, txt: T.fin };
  }
  // Qué está haciendo, en palabras.
  get estado() {
    const a = this.accion; if (!a) return '';
    if (this.chispa > 0) return 'da un salto';
    const alza = this.rata.alza, id = a.dest && !a.llego && a.tipo !== 'comer' ? (a.para > 0 ? (a.baja ? 'olisquear' : 'mirar') : 'explorar') : a.tipo === 'asear' ? a.parte
      : a.tipo === 'erguir' ? (alza > J.ALZA.arriba ? 'arriba' : alza > J.ALZA.pie ? 'erguir' : 'patitas')
      : a.tipo === 'girar' ? (a.giro >= J.GIRO[2] ? 'giro2' : a.giro >= J.GIRO[1] ? 'giro1' : a.giro >= J.GIRO[0] ? 'giro0' : 'girar')
      : a.tipo === 'canica' ? `canica${a.hecho}${a.hecho === 2 && a.fase > 0.8 ? 'b' : ''}` : a.tipo;
    return (this.especie === 'paloma' && J.HACE_PALOMA[id]) || J.HACE[id];
  }
};
