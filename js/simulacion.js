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
//   - Aprender es rápido: 20 de 78 ratas apretaron a tope tras la primera bolita, y casi todas tras unas pocas.
//   - Extinguir va por oleadas: empieza al máximo, a veces sube un poco, cae, vuelve. Y al cabo de un rato lo prueba otra vez.
// Los demás movimientos funcionan igual que la palanca:
//   - Salen solos de vez en cuando. Hu y otros (2017): 19 veces de pie en 5 minutos.
//   - Suben si van seguidos de comida y bajan cada vez que salen sin ella, nunca por el reloj.
//   - Lo primero al faltar la comida es insistir. Pasa sobre todo si antes tenía premio siempre (Nist y Shahan, 2021; Lattal y otros, 2020).
//   - Entonces también prueba variantes que casi no hacía (Neuringer y otros, 2001). Por eso se puede pedir un poco más cada vez.
//   - Queda un resto, y al volver a premiar se recuperan mucho antes (Broomer y Bouton, 2023).
//
//   desc = investigación que lo desbloquea; pide = aparato que necesita la caja
//   escala = valores que se pueden elegir; n = el de partida
J.PROGRAMAS = {
  EXT: { nombre: 'Apagado', largo: () => 'El comedero no hace nada. Solo caen las bolitas que des tú.' },
  RFC: { nombre: 'Cada vez que apriete', ave: 'Cada vez que pique', largo: (n, h) => `Cae una bolita cada vez que ${h}. Así aprende rápido, pero gasta muchas bolitas y se harta de comer.` },
  RUI: { nombre: 'Solo el ruido', largo: (n, h) => `El comedero suena cada vez que ${h}, pero no cae nada.`, desc: 'extincion' },
  IF: { nombre: 'Intervalo fijo', escala: [10, 20, 40, 60], n: 20, uni: 's', largo: (n, h) => `Después de cada bolita hay una espera de ${n} segundos. La siguiente cae la primera vez que ${h} pasado ese tiempo.`, desc: 'registro' },
  RF: { nombre: 'Razón fija', escala: [2, 5, 10, 20, 40], n: 2, uni: 'resp.', largo: (n, h) => `Hace falta que ${h} ${n} veces para cada bolita. Si subes el número de golpe, dejará de hacerlo.`, desc: 'intervalo' },
  TF: { nombre: 'Por reloj', escala: [10, 20, 40], n: 10, uni: 's', largo: (n) => `Una bolita cada ${n} segundos, haga lo que haga.`, desc: 'intervalo' },
  IV: { nombre: 'Intervalo variable', escala: [10, 20, 40], n: 20, uni: 's', largo: (n, h) => `Después de cada bolita hay una espera que cambia siempre, de ${n} segundos de media. La siguiente cae la primera vez que ${h} pasado ese tiempo.`, desc: 'razon' },
  RV: { nombre: 'Razón variable', escala: [5, 10, 20, 40], n: 5, uni: 'resp.', largo: (n, h) => `Hace falta que ${h} varias veces para cada bolita. Cuántas cambia siempre: ${n} de media.`, desc: 'razon' },
  DRL: { nombre: 'Paciencia', escala: [4, 8, 12], n: 8, uni: 's', largo: (n, h) => `Cae una bolita cuando ${h}, pero solo si llevaba al menos ${n} segundos sin hacerlo. Si se adelanta, la espera vuelve a empezar.`, desc: 'variables' },
  RP: { nombre: 'Razón progresiva', largo: (n, h) => `Para cada bolita hace falta que ${h} más veces que para la anterior, hasta que lo deja.`, desc: 'variables' },
  EVI: { nombre: 'Evitación', largo: () => 'No hay comida. Cada vez que aprieta la palanca, la próxima descarga se retrasa 8 segundos.', desc: 'ansiedad', pide: 'rejilla', solo: 'rata' },
  AUTO: { nombre: 'Luz y grano', largo: () => 'El disco se enciende y luego cae grano, haga lo que haga la paloma.', desc: 'palomar', solo: 'paloma' },
  CONC: { nombre: 'Dos discos', largo: () => 'El disco de la izquierda da el triple de comida que el de la derecha.', desc: 'palomar', pide: 'disco2', solo: 'paloma' },
};
J.nombreProg = (id, especie, fuente = 'palanca') => (id === 'RFC' && fuente !== 'palanca' ? { acercarse: 'Cada vez que se acerque', erguir: 'Cada vez que se estire', girar: 'Con cada vuelta', patas: 'Cada vez que se lave' }[fuente] : (especie === 'paloma' && J.PROGRAMAS[id].ave) || J.PROGRAMAS[id].nombre);
// Para explicar un programa: «cada vez que…» lo que esté premiando el comedero.
J.queHaga = (x, especie) => ({ palanca: especie === 'paloma' ? 'pique el disco' : 'apriete la palanca', acercarse: especie === 'paloma' ? 'se acerque al disco' : 'se acerque a la palanca', erguir: 'se estire hasta arriba', girar: 'dé la vuelta entera', patas: especie === 'paloma' ? 'se atuse las plumas' : 'se lave' }[x] || 'lo haga');
J.MODOS = { luzModo: 'Solo con luz', golpeModo: 'Golpe al apretar', tonoModo: 'Tono y descarga' };
J.CONDUCTAS = {
  rata: { palanca: 'apretar la palanca', pulsador: 'apretar el botón', acercarse: 'acercarse a la palanca', girar: 'dar vueltas', asear: 'acicalarse', erguir: 'ponerse de pie', olisquear: 'olisquear el suelo', rueda: 'correr en la rueda', beber: 'beber', canica: 'jugar con la canica' },
  paloma: { palanca: 'picar el disco', pulsador: 'picar el otro disco', acercarse: 'acercarse al disco', girar: 'dar vueltas', asear: 'atusarse las plumas', erguir: 'estirarse', olisquear: 'picotear el suelo' },
};
J.HACE = {                              // texto corto de lo que está haciendo
  explorar: 'explora', olisquear: 'olisquea el suelo', erguir: 'se levanta', erguir0: 'levanta las patas', erguir1: 'se pone de pie', erguir2: 'se estira hasta arriba', girar: 'se gira', giro0: 'gira un poco', giro1: 'da media vuelta', giro2: 'da la vuelta entera', palanca: 'aprieta la palanca', pulsador: 'aprieta el botón', comer: 'come',
  beber: 'bebe', rueda: 'corre en la rueda', quieta: 'está quieta', canica0: 'tira de la cuerda', canica1: 'va a por la canica', canica2: 'coge la canica', canica2b: 'lleva la canica', canica3: 'llega al tubo', canica4: 'suelta la canica dentro', canica5: 'muerde la canica', patas: 'se lava las patas', cara: 'se lava la cara', cuerpo: 'se lava la barriga',
};
J.HACE_PALOMA = { olisquear: 'picotea el suelo', erguir: 'se estira', erguir0: 'se estira', erguir1: 'se estira', erguir2: 'se estira', palanca: 'pica el disco', pulsador: 'pica el otro disco', patas: 'se atusa las plumas', cara: 'se atusa las plumas', cuerpo: 'se atusa las plumas' };

// Qué aprendizaje toca cada acción.
J.DE = { girar: 'girar', erguir: 'erguir', asear: 'patas', olisquear: 'olisquear', canica: 'canica' };
J.resto = (n) => 0.06 + 0.1 * (1 - Math.exp(-n / 40));        // parte de lo aprendido que no se borra: más cuanto más se ha practicado
J.LLENA = { palanca: 0.8, otra: 0.92 };                       // con cuánta fuerza se ve la barra llena
J.vuelta = (a) => Math.atan2(Math.sin(a), Math.cos(a));       // ángulo entre -180 y 180 grados

J.Caja = class {
  constructor(lab, i, especie, animal) {
    Object.assign(this, { lab, i, especie, ap: { palanca: 1, comedero: 1 }, programa: 'RFC', ns: {}, luzModo: false, tonoModo: false, golpeModo: false, atasco: false, t: 0, total: 0, veces: 0, curva: [], larga: null, cambios: [], prueba: null, libro: null, clon: null, giroRueda: 0, disco: 0, relojLuz: 0 });
    this.acoge(animal);
  }
  // Entra un animal nuevo. Lo aprendido se va con el anterior.
  acoge(animal) {
    Object.assign(this, {
      animal, fuerza: 0.005, pico: 0, habitos: { acercarse: 0, girar: 0, erguir: 0, patas: 0, canica: 0 }, manias: { girar: 0, erguir: 0, patas: 0, olisquear: 0 }, sabe: {}, grados: {}, sub: {}, practica: {}, ext: {},
      tope: {}, sube: {}, olvido: {}, castigo: 0, freno: {}, castiga: null, castigadas: {}, perdida: false, fuente: 'palanca', secas: 0, refs: 0, primera: 0, premiado: {}, hechas: [], hizo: null, aDedo: null, mano: null, cae: 0, rincon: Math.random() < 0.6 ? 1 : 0,
      desdeRef: 0, desdeResp: 99, cuentaRef: 0, meta: 1, habitual: 1, enfado: 0, saciedad: 0, dentro: false, sinAtasco: 0, comida: 0, discr: 0, miedo: 0, supresion: 0, evita: 0, paciencia: 0, razonP: 2, deriva: 0,
      palancaBaja: 0, pulsadorBaja: 0, golpe: 0, chispa: 0, relojTono: 0, tono: false, relojGratis: 0, discoOn: false, amenaza: 8, dos: [0, 0, 1, 1], cebo: [4, 12],
      tocada: -9, cerca: 0, visita: null, vino: null, visto: null, rot: null, luego: null, previa: null, comio: -9, vuelve: -99, accion: null, canicaEn: 'cuerda',
      rata: { i: animal.pelo, x: 3 + Math.random() * 1.2, y: 2 + Math.random(), z: 0, ang: 2, alza: 0, pico: 0, fase: 0, anda: false, mueve: false, gesto: null, v: 0, dobla: 0, mira: 0, tMira: 0 },
    });
  }
  get rasgo() { return J.RASGOS[this.animal.rasgo]; }
  get ritmo() { return J.aprende(this.animal, this.lab); }
  // Cuántas respuestas aguanta sin comida antes de aflojar: depende de lo que ya esté acostumbrada a trabajar.
  get tolera() { return this.habitual * 1.7 + 6; }
  // Y cuántas si se corta la comida del todo: ahí se rinde antes.
  get corto() { return this.habitual * 1.3 + 4; }
  get n() { return this.ns[this.programa] ?? J.PROGRAMAS[this.programa].n; }
  // ---- Lo aprendido, de 0 a 1. Lo que enseñas y lo que se le pega por casualidad suman en lo mismo ----
  // Hay dos cosas por movimiento: las ganas de hacerlo (nivel) y hasta dónde se lo has enseñado (grado y sub, que es la barra).
  nivel(x) { return x === 'palanca' ? this.fuerza : Math.min(1, (this.habitos[x] || 0) + (this.manias[x] || 0)); }
  pon(x, v) { if (x in this.habitos) { this.habitos[x] = v; if (x in this.manias) this.manias[x] = 0; } else this.manias[x] = v; }
  grado(x) { return this.grados[x] || 0; }
  barra(x) {
    if (x === 'palanca') return this.fase === 2 ? Math.min(1, this.fuerza / J.LLENA.palanca) : this.sabe.acercarse ? Math.min(1, this.habitos.acercarse / J.LLENA.otra) : this.sub.acercarse || 0;
    return this.sabe[x] || J.MOVS[x].oculto ? Math.min(1, this.nivel(x) / J.LLENA.otra) : this.sub[x] || 0;
  }
  e(x) { return (this.ext[x] ||= { seco: 0, hab: 1, enf: 0, pico: 0, fin: 0, vuelve: -99 }); }        // cómo va sin premio: veces seguidas, a cuántas está acostumbrada, enfado
  aguanta(x) { return (this.e(x).hab * 1.3 + 4) * (1 - 0.6 * Math.exp(-(this.practica[x] || 0) / 10)); }              // veces sin comida antes de aflojar: menos cuanto menos se lo has premiado
  suelo(x) { return (this.tope[x] || 0) * J.resto(this.practica[x] || 0) * (x === 'palanca' ? 1 - this.castigo : 1); }       // de ahí no baja por falta de comida
  // Cuánto más deprisa se recupera algo que ya supo hacer. Tras un castigo no hay ventaja: Broomer y Bouton, 2023.
  ahorro(x) { const t = (this.tope[x] || 0) * 0.95; return t > this.nivel(x) ? (1 - this.nivel(x) / t) * (x === 'palanca' ? 1 - this.castigo : 1 - (this.castigadas[x] || 0)) : 0; }
  porMinuto(x) { while (this.hechas.length && this.t - this.hechas[0][0] > 60) this.hechas.shift(); return this.hechas.reduce((n, h) => n + (h[1] === x ? 1 : 0), 0); }
  recuerda(x) { this.tope[x] = Math.max(this.tope[x] || 0, this.nivel(x)); if (this.nivel(x) > 0.6 && this.olvido[x]) { this.olvido[x] = false; if (x !== 'palanca' && x !== 'acercarse') this.lab.reaprende?.(this, x); } }
  // Partidas de versiones anteriores: se calcula por dónde iba cada barra. Si algo estaba al máximo, cuenta como aprendido.
  repasa() {
    for (const x in this.ext) Object.assign(this.ext[x], { enf: 0, fin: 80, vuelve: -99 });
    for (const x of ['palanca', ...Object.keys(this.habitos), 'olisquear']) this.recuerda(x);
    this.tope.palanca = Math.max(this.tope.palanca, this.pico); if (this.tope.palanca > 0.6 && !this.primera) this.primera = -1;
    // Antes, acercarse y apretar eran la misma barra, y un solo apretón daba por enseñado lo primero.
    if (this.grados.acercarse === undefined) {
      const a = this.habitos.acercarse || 0, ya = this.sabe.acercarse || this.tope.palanca > 0.6 || (this.grados.palanca === 2 && a >= 0.8), n = Math.min(0.95, a), g = ya || n >= 0.5 ? 1 : 0;
      this.grados.acercarse = g; this.sub.acercarse = ya ? 1 : n * 2 - g; delete this.grados.palanca; delete this.sub.palanca;
      if (ya) { this.sabe.acercarse = true; this.habitos.acercarse = Math.max(a, 0.85); this.practica.acercarse ??= 15; this.recuerda('acercarse'); }
    }
    if (this.sabe.acercarse && this.habitos.acercarse < 0.5 && this.fuerza < 0.5) this.perdida = true;
    if (this.tope.palanca >= J.LLENA.palanca) this.sabe.palanca = true; this.practica.palanca ??= this.tope.palanca > 0.6 ? 60 : 0;
    for (const x of ['girar', 'erguir', 'patas', 'canica']) {
      const vieja = this.grados[x] === undefined && this.sub[x] === undefined; if (this.sabe[x] || (vieja && this.nivel(x) > 0.94)) { this.sabe[x] = true; this.tope[x] = Math.max(this.tope[x], 0.7); this.grados[x] = J.MOVS[x].niveles.length - 1; this.sub[x] = 1; this.practica[x] ??= 15; }
      else if (vieja) { const n = J.MOVS[x].niveles.length, v = this.nivel(x) * n; this.grados[x] = Math.min(n - 1, Math.floor(v)); this.sub[x] = v - this.grados[x]; }
    }
    if (!this.ve(this.fuente)) this.fuente = 'palanca';
  }
  // Llegó comida justo después. g = hasta qué nivel lo hizo; sube = cuánto llena la barra.
  gana(x, d, { g = 9, donde = this.habitos, sube = J.SUBE } = {}) {
    const mas = 1 + 2.2 * this.ahorro(x), e = this.e(x); if (!(x in donde)) donde = this.manias;
    donde[x] = Math.min(1, donde[x] + d * mas); this.practica[x] = (this.practica[x] || 0) + 1;
    Object.assign(e, { hab: J.mezcla(e.hab, Math.max(1, e.seco), 0.25), seco: 0, enf: 0, pico: this.nivel(x), fin: this.t + 70 + Math.random() * 40 });
    this.sube[x] = 1; this.premiado[x] = this.t; const que = this.avanza(x, sube * this.ritmo * mas, g); this.recuerda(x); this.vuelve3(); return que;
  }
  // Llena la barra. Solo cuenta lo que llega al nivel que se está pidiendo; si lo pasa, sube más.
  avanza(x, d, g) {
    const M = J.MOVS[x], v = this.grado(x); if (M.oculto || this.sabe[x] || g < v) return null;
    this.sub[x] = (this.sub[x] || 0) + d * (g > v ? 1.4 : 1); if (this.sub[x] < 0.97) return null;
    if (v < M.niveles.length - 1) { this.grados[x] = v + 1; this.sub[x] = 0; this.lab.barra?.(this, M.parte || x, v); return 'sube'; }
    this.sub[x] = 1; this.sabe[x] = true; this.habitos[x] = Math.max(this.habitos[x], J.LLENA.otra); this.lab.barra?.(this, M.parte || x, v, !M.parte); this.lab.aprendido(this, x); return 'fin';
  }
  // Lo ha hecho y no ha caído nada. Primero insiste; después, cada vez que lo hace en balde afloja, a oleadas.
  enBalde(x) {
    const e = this.e(x), n = this.nivel(x), s = this.suelo(x); e.seco++;
    if (n <= s + 0.01 || e.seco <= this.aguanta(x)) return;
    e.enf = Math.min(1, e.enf + 0.15); this.sube[x] = -1;
    let d = ((n - s) * 0.2) / (1 + e.hab * 0.1) / (this.rasgo.terca || 1); if (!this.sabe[x]) this.sub[x] = (this.sub[x] || 0) * 0.8;
    if (x in this.manias) { const m = Math.min(this.manias[x], d); this.manias[x] -= m; d -= m; } if (x in this.habitos) this.habitos[x] -= d;
    if (x === 'acercarse' && this.sabe[x] && this.habitos[x] < 0.5 && this.fuerza < 0.5) this.perdida = true;
    this.pierde(x);
  }
  // Recuperación espontánea: pasado un rato lo vuelve a probar, cada vez con menos ganas.
  reintenta(x, e) {
    const s = this.suelo(x), a = e.pico - s; if (this.t < e.fin || e.seco <= this.aguanta(x)) return;
    e.fin = this.t + 80 + Math.random() * 50; if (a < 0.15 || this.nivel(x) > s + a * 0.35) return;
    this.pon(x, s + a * 0.45); e.pico = s + a * 0.7; e.enf = 0; e.vuelve = this.t;
  }
  // Insistir es más fuerte si estaba acostumbrada a que cayera siempre. Luego, el enfado la frena y se le pasa.
  brio(x) { const e = this.ext[x]; return !e || !e.seco ? 1 : e.seco <= this.aguanta(x) ? 1 + 0.9 / (1 + 0.6 * (e.hab - 1)) : 1 - 0.85 * e.enf; }
  pierde(x) { if (!this.olvido[x] && this.tope[x] > 0.6 && this.nivel(x) < 0.35) { this.olvido[x] = true; if (x === 'palanca') this.refs = 0; if (x === 'palanca' || (this.sabe[x] && x !== 'acercarse')) this.lab.olvida?.(this, x); } }
  // En qué momento está de la extinción, para contarlo.
  momento(x) {
    if ((this.freno[x] || 0) > 0.25) return 'freno';
    if (x === 'palanca') {
      if (!this.practica.palanca) return null; if (this.t - this.vuelve < 25) return 'prueba';
      const seca = this.fuente !== x || ['EXT', 'RUI'].includes(this.programa); return !seca || this.fuerza < 0.3 ? (this.sube[x] === -1 && this.fuerza > this.suelo(x) + 0.05 ? 'baja' : null) : this.secas > this.corto + 2 ? 'baja' : this.secas > Math.max(3, this.habitual * 1.3) ? 'insiste' : null;
    }
    const e = this.ext[x], n = this.nivel(x); if (!e) return null; if (this.t - e.vuelve < 25) return 'prueba';
    return n < 0.25 ? null : e.seco > this.aguanta(x) ? (n > this.suelo(x) + 0.04 ? 'baja' : null) : e.seco > Math.max(1, e.hab * 1.3) ? 'insiste' : null;
  }
  // Lo que se enseña en el panel: una barra por movimiento, con el nivel que se está pidiendo.
  saberes() {
    const D = this.lab.desc || {};
    return Object.keys(J.MOVS).filter((x) => { const M = J.MOVS[x]; return !M.parte && (!M.solo || M.solo === this.especie) && (!M.pide || this.ap[M.pide]) && (!M.desc || D[M.desc]) && (!M.oculto || this.nivel(x) > 0.12); }).map((x) => {
      // y = lo que cuenta ahora mismo en esa barra: en la de la palanca, mientras está en las dos primeras fases, es acercarse.
      const M = J.MOVS[x], N = M.niveles.length, pal = x === 'palanca', v = pal ? this.fase : this.grado(x), y = pal && v < 2 ? 'acercarse' : x, n = this.barra(x), m = M.imposible ? null : this.momento(y), sabe = !!this.sabe[y], T = this.tope[y] || 0, veces = M.imposible ? 0 : this.porMinuto(y);
      // Rayas de la barra: claras si la acaban de premiar y aún puede subir; rojas si se le está yendo.
      const baja = m === 'baja' || m === 'freno' || (!M.imposible && this.sube[y] === -1 && (y !== x ? sabe || n > 0.03 : !sabe && n > 0.03));
      const llena = y === 'palanca' ? J.LLENA.palanca : J.LLENA.otra, estado = pal && this.perdida ? (this.habitos.acercarse < 0.5 ? 'vuelve a enseñárselo' : 'casi no aprieta') : m ? { freno: 'frenado por la descarga', prueba: 'lo prueba otra vez', insiste: 'insiste, aunque no cae nada', baja: 'se va apagando' }[m]
        : M.imposible ? 'no sube' : y === 'palanca' && !this.ap.palanca ? 'falta la palanca' : sabe ? (n > 0.62 ? 'aprendido' : this.sube[x] === 1 ? 'recuperándolo' : 'casi olvidado') : N > 1 ? `${v + 1} de ${N}` : baja ? 'se va apagando' : n > 0.03 ? 'aprendiendo' : '';
      return { x, nombre: this.nombra(x), barra: M.imposible ? 0 : n, momento: m, color: (sabe && y === x) || (N > 1 && v === N - 1) ? 'fin' : 'g' + (N > 3 ? v : v === 1 ? 2 : 0), baja, crece: !baja && !m && this.sube[y] === 1 && n < 0.97 && this.t - (this.premiado[y] ?? -99) < 30, resto: sabe && T > 0.25 ? this.suelo(y) / llena : 0, estado, veces, sabe };
    });
  }
  get mania() { return Math.max(...Object.values(this.manias)); }
  get plantada() { return ['RF', 'RV', 'RP'].includes(this.programa) && this.cuentaRef > this.tolera + 3 && this.fuerza < 0.62; }
  puede(p) { const g = J.PROGRAMAS[p]; return (!g.solo || g.solo === this.especie) && (!g.pide || !!this.ap[g.pide]); }
  ponPrograma(p) {
    if (!this.puede(p)) return;
    Object.assign(this, { programa: p, aDedo: null, mano: null, desdeRef: 0, cuentaRef: 0, relojGratis: 0, razonP: 2, amenaza: 8, discoOn: false });
    this.sortea();
  }
  ponN(n) { this.ns[this.programa] = n; this.sortea(); }
  sortea() { const n = this.n || 1; this.meta = this.programa === 'RV' ? 1 + Math.floor(Math.random() * (2 * n - 1)) : n * (0.2 + Math.random() * 1.6); }
  // ---- Qué premia el comedero: la palanca o, con el sensor, cualquier otro movimiento ----
  // Un solo sensor los ve todos. Se pueden elegir los que ya haya aprendido alguna rata.
  // Además moldea: premia lo que pida la barra en ese momento, también acercarse a la palanca (Pear y Legris, 1987).
  get moldeaSolo() { return !!this.ap.sensor && !!this.ap.comedero && !['EXT', 'RUI', 'TF', 'EVI', 'AUTO', 'CONC'].includes(this.programa) && (['palanca', 'acercarse'].includes(this.fuente) ? this.pideCerca : !this.sabe[this.fuente]); }
  ve(x) { const M = J.MOVS[x]; return x === 'palanca' ? !!this.ap.palanca : x === 'acercarse' ? !!this.ap.palanca && !!this.ap.sensor : !!this.ap.sensor && !!M?.sensor && (!M.solo || M.solo === this.especie); }
  fuentes() { return Object.keys(J.MOVS).filter((x) => this.ve(x) && (x === 'palanca' || x === 'acercarse' || this.sabe[x] || this.lab.ensenado?.[x])); }
  ponFuente(x) { if (!this.ve(x) || this.fuente === x) return; this.fuente = x; if (!['EXT', 'RFC', 'IF', 'RF', 'TF', 'IV', 'RV'].includes(this.programa)) this.programa = 'RFC'; Object.assign(this, { desdeRef: 0, cuentaRef: 0, aDedo: null, mano: null }); this.sortea(); }

  paso(dt) {
    const h = this.habitos;
    this.t += dt; this.desdeRef += dt; this.desdeResp += dt;
    this.saciedad = Math.max(0, this.saciedad - dt * 0.005 * (this.rasgo.hambre || 1));
    this.enfado = Math.max(0, this.enfado - dt * 0.055); this.pico = Math.max(this.pico, this.fuerza); this.castigo = Math.max(0, this.castigo - dt * 0.002);
    this.tope.palanca = Math.max(this.tope.palanca || 0, this.fuerza); this.cae -= dt;
    for (const x in this.ext) { const e = this.ext[x]; if (e.enf) e.enf = Math.max(0, e.enf - dt * 0.045); if (e.seco) this.reintenta(x, e); }
    for (const x in this.freno) this.freno[x] = Math.max(0, this.freno[x] - dt * 0.006);
    this.palancaBaja -= dt; this.pulsadorBaja -= dt; this.golpe -= dt; this.chispa -= dt;
    this.miedo = Math.max(0, this.miedo - dt * 0.04);
    // Recuperación espontánea: tras un rato sin probar, vuelve a intentarlo.
    if ((this.fuente !== 'palanca' || this.programa === 'EXT' || this.programa === 'RUI') && this.desdeResp > 45) {
      const s = this.suelo('palanca'), a = this.pico - s;
      if (a > 0.15 && this.tope.palanca > 0.5 && this.fuerza < s + a * 0.15) { this.fuerza = s + a * 0.36; this.pico = s + a * 0.78; this.secas = this.corto; this.desdeResp = 0; this.vuelve = this.t; if (this.habitos.acercarse >= 0.5) this.perdida = false; }
    }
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
      const x = J.DE[a.tipo]; a.t += dt; this.hace(a, dt);
      if (x) { this.apunta(a, x); if (!a.cuenta && a.t > 0.3) { a.cuenta = true; this.hechas.push([this.t, x]); } }
      if (this.accion === a && a.t >= a.dur) { r.z = 0; this.accion = null; if (x && this.t - (this.premiado[x] ?? -99) > a.t) this.enBalde(x); }
    }
    if (!r.anda) r.v = 0;
    if (this.fuente === 'acercarse' ? this.ap.comedero : this.fuente === 'palanca' && this.moldeaSolo) this.vigila();
    this.ronda(dt);
    this.rotula(); if (!this.clonico) this.registra();
    r.dobla += (J.limita((J.vuelta(r.ang - ang0) / dt) * 0.16, -0.95, 0.95) + r.mira - r.dobla) * Math.min(1, dt * 7);        // el cuerpo se curva al girar y al mirar a un lado
  }
  // Hasta dónde ha llegado con lo que está haciendo: el nivel, o -1 si no llega ni al primero.
  hasta(a) {
    const r = this.rata;
    switch (a.tipo) {
      case 'girar': return a.giro >= J.GIRO[2] ? 2 : a.giro >= J.GIRO[1] ? 1 : a.giro >= J.GIRO[0] ? 0 : -1;
      case 'erguir': return r.alza > J.ALZA.arriba ? 2 : r.alza > J.ALZA.pie ? 1 : r.alza > J.ALZA.patas ? 0 : -1;
      case 'canica': return a.hecho > 4 ? -1 : a.hecho > 0 ? a.hecho - 1 : a.fase > 0.25 ? 0 : -1;
      default: return a.t > 0.3 ? 0 : -1;
    }
  }
  // Se queda con lo último que ha hecho, para saber qué premia una bolita. Lo que acaba de empezar no tapa a lo anterior.
  apunta(a, x) {
    const de = a.g ?? -1; a.g = Math.max(de, this.hasta(a)); for (let i = de + 1; i <= a.g; i++) this.cuenta(x, i); const h = this.hizo; if (a.g < 0 && !(a.t > 0.3)) return;
    if (h && h.x !== x && this.t - h.t < J.MARGEN && a.t < 0.45) return;
    this.hizo = { x, g: a.g, t: this.t, cara: a.parte === 'cara' && this.rata.alza > 0.2 };
    const M = J.MOVS[x]; if (!this.ap.sensor || !M?.sensor || (x === 'patas' && a.t < 0.7)) return;
    const fin = M.niveles.length - 1; if (!a.zas && a.g === fin) { a.zas = true; this.pega(x); }
    if (!a.visto && a.g >= (this.sabe[x] ? fin : this.grado(x))) { a.visto = true; this.nota(x, a.g); }
  }
  // Zona del suelo que se premia mientras aprende a acercarse. Se va encogiendo.
  // Sin palanca, el sitio es el comedero, que está al lado: así empezaba también Skinner (1938).
  get sitio() { return this.ap.palanca ? J.SITIOS.palanca : J.SITIOS.comer; }
  // La fase del aprendizaje de la palanca: 0 acercarse, 1 justo delante, 2 apretarla. Si deja de apretar, vuelve a la 0: aún se acerca,
  // y si sigue sin comida también eso se le pasa. Para apretarla hay que llegar hasta ella, así que lo que aguanta más es acercarse.
  get fase() { return !this.sabe.acercarse ? this.grado('acercarse') : this.perdida || (this.fuente === 'acercarse' && this.fuerza < 0.3) ? 0 : 2; }
  nombra(x, v = x === 'palanca' || x === 'acercarse' ? this.fase : this.grado(x)) { if (x === 'acercarse') x = 'palanca'; return x === 'palanca' && v < 2 && !this.ap.palanca ? ['Acercarse al comedero', 'Quedarse justo delante'][v] : J.nivelDe(x, v, this.especie); }
  vuelve3() { if (this.perdida && (this.habitos.acercarse >= 0.85 || this.fuerza >= 0.5)) this.perdida = false; }
  // Hace falta enseñárselo si aún no sabe, y también si se le ha pasado: al moldear, si deja de salir lo que pedías, se vuelve a pedir menos (Galbicka, 1994).
  yaVa() { this.habitos.acercarse = 1; this.grados.acercarse = 1; this.sub.acercarse = 1; this.sabe.acercarse = true; this.practica.acercarse = 15; this.perdida = false; this.recuerda('acercarse'); }
  get pideCerca() { return !this.sabe.acercarse || this.perdida; }
  get radio() { return !this.pideCerca ? (this.fuente === 'acercarse' ? 1.3 : 0) : this.sabe.acercarse ? 1.3 : J.mezcla(2.3, 0.85, (this.grado('acercarse') + (this.sub.acercarse || 0)) / 2); }
  lejos() { return Math.hypot(this.rata.x - this.sitio.x, this.rata.y - this.sitio.y); }
  get come() { return this.comida > 0 || this.accion?.tipo === 'comer'; }
  get ahora() { return !this.come && ((this.radio > 0 && this.lejos() < this.radio) || this.t - this.tocada < 0.5 || (this.hizo && this.hizo.x in this.habitos && !this.sabe[this.hizo.x] && this.hizo.g >= this.grado(this.hizo.x) && this.t - this.hizo.t < 0.4)); }        // para el tutorial: es buen momento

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

  // Cuánto "tira" ahora mismo lo que premia el comedero, según el programa. Sin comida, "suelta" es lo que hace por su cuenta.
  ganas(suelta = this.fuente !== 'palanca') {
    let v = 1; const s = this.desdeRef, n = this.n;
    switch (suelta ? 'EXT' : this.programa) {
      case 'IF': v = 0.1 + 6 * Math.pow(Math.min(1.1, s / n), 3); break;        // festón: acelera al acercarse la hora
      case 'RF': v = s < 1.5 + n * 0.22 ? 0.05 : 16; break;                          // pausa, más larga cuanto más pide, y carrera
      case 'RV': v = 12; break;                                                    // alta y casi sin pausas
      case 'IV': v = 1.95; break;                                                   // moderada y constante
      case 'CONC': v = 4; break;
      // Premiada a mano va a su ritmo. Si deja de caer comida, insiste, y luego se apaga a oleadas.
      case 'EXT': case 'RUI': v = this.secas <= Math.max(1, this.habitual) ? 5.5 * (1 - this.saciedad * 0.75) : (this.secas < this.corto + 3 ? (this.habitual < 2.5 ? 7 : 5.2) : 3.4) * (1 - this.enfado * 0.9); break;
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
    if (this.comida > 0) { this.luego = null; this.accion = { tipo: 'comer', t: 0, dur: ave ? 0.8 : 1.5, dest: S.comer }; return; }
    if (this.luego) { this.accion = this.luego; this.luego = null; return; }
    const calma = (ap.insonora ? 0.55 : 1) * (R.explora || 1), quieto = this.miedo * 5 + (this.tono ? this.supresion * 5 : 0);
    // Lo aprendido: cuánto le apetece, si está insistiendo o apagándose, cómo lo paga el comedero y si le han dado descargas por hacerlo.
    const tira = (x) => (5 * this.nivel(x) ** 2.6 * this.brio(x) * (this.fuente === x && !['EXT', 'TF'].includes(this.programa) ? J.limita(this.ganas(false) / 4.9, 0.04, 2.4) : 1)), frena = (x) => 1 - 0.95 * (this.freno[x] || 0);
    const viva = (0.4 + 0.6 * calma) * (this.programa === 'RFC' && this.fuente === 'palanca' ? 1 + 1.4 * this.fuerza : 1);       // con bolita segura se permite más distracciones
    const pesos = {
      // El primer número es lo que sale solo, sin que nadie lo premie: ponerse de pie, una vez cada 20 segundos.
      explorar: 1.15 * calma, olisquear: 0.4 * calma + tira('olisquear') * 0.8, asear: (0.14 * viva * (R.asea || 1) + tira('patas') * 0.75) * frena('patas'),
      girar: (0.17 * viva + tira('girar')) * frena('girar'), erguir: (0.22 * viva + tira('erguir')) * frena('erguir'), quieta: (R.pausa ? 0.7 : 0.07) + quieto,
      // Al cubo: a medio aprender, aprieta de vez en cuando; bien aprendido, se pone en serio.
      palanca: ap.palanca ? 0.025 + h.acercarse * (!this.sabe.acercarse ? 0.13 : this.tope.palanca < 0.6 ? 0.5 : 0.035) + Math.max(this.fuerza ** 3, this.programa === 'EVI' ? this.evita * 0.7 : 0) * this.ganas() : 0,
      rueda: ap.rueda ? 0.13 : 0, canica: ap.canica ? (this.sabe.canica ? 0.14 : 0.32) + tira('canica') : 0,
      // Falk, 1961: con comida intermitente y agua al lado, bebe muchísimo justo después de comer.
      beber: ap.bebedero ? (['IF', 'IV', 'TF'].includes(this.programa) && this.desdeRef < 5 ? 9 : 0.08) : 0,
    };
    let z = Math.random() * Object.values(pesos).reduce((a, b) => a + b, 0), tipo = 'explorar';
    for (const k in pesos) if ((z -= pesos[k]) <= 0) { tipo = k; break; }
    const nivel = this.grado(tipo), rnd = (a, b) => a + Math.random() * (b - a);
    const rapido = (['RF', 'RV', 'RP'].includes(this.programa) ? 0.26 : 0.46) * (ave ? 0.62 : 1);
    if (tipo === 'palanca' && ap.pulsador && !ave && Math.random() < 0.3) tipo = 'pulsador';
    // Herrnstein, 1961: reparte los picotazos según lo que ha sacado de cada disco.
    if (tipo === 'palanca' && this.programa === 'CONC' && Math.random() > this.dos[2] / (this.dos[2] + this.dos[3])) tipo = 'pulsador';
    // Ponerse de pie y girar salen en tres tamaños bien distintos. Al enseñárselos, los grandes son cada vez más frecuentes.
    // Y cuando lo de siempre deja de tener premio, prueba variantes: salen más de los grandes.
    const E = this.ext[tipo], varia = E && this.nivel(tipo) > 0.2 && E.seco > 0 && E.seco <= this.aguanta(tipo) + 3, g3 = Math.random();
    const [g0, g1] = (this.sabe[tipo] && this.nivel(tipo) > 0.35 ? [0.1, 0.4] : [[0.45, 0.8], [0.3, 0.7], [0.15, 0.5]][Math.min(2, nivel)]).map((v, i) => v * (varia ? [0.55, 0.8][i] : 1)), grado = g3 < g0 ? 0 : g3 < g1 ? 1 : 2;
    this.accion = {
      explorar: () => ({ dest: this.rumbo(rnd), dur: rnd(0.6, 1.5), brio: rnd(0.5, 1), pausas: Math.random() < 0.55 ? 1 : 2 }),
      olisquear: () => ({ dur: rnd(1.3, 2.4) }),
      // Siempre en el mismo orden: patas, cara y cuerpo. Muchas veces lo deja a medias (Li y otros, 2024).
      asear: () => { const n = Math.random() < 0.3 ? 0 : Math.random() < 0.5 ? 1 : 2; return { partes: n, dur: [rnd(1.1, 1.5), rnd(2.2, 3), rnd(3.7, 5)][n], parte: 'patas', dest: Math.random() < 0.3 ? this.casa : undefined }; },
      girar: () => { const amp = [1.5, 3.4, J.TAU][grado], r = this.rata, c = Math.cos(r.ang) * (2 - r.y) - Math.sin(r.ang) * (3 - r.x); return { grado, amp, giro: 0, dur: amp / 4 + 0.8, s: Math.random() < 0.8 ? Math.sign(c) || 1 : -(Math.sign(c) || 1) }; },
      erguir: () => ({ grado, dur: [rnd(1.1, 1.6), rnd(1.4, 1.9), rnd(2.2, 3)][grado] }),
      quieta: () => ({ dur: rnd(1.2, 2.4), dest: quieto < 0.5 && Math.random() < 0.4 ? this.casa : undefined }),
      palanca: () => ({ dest: S.palanca, dur: rapido }), pulsador: () => ({ dest: S.pulsador, dur: rapido }),
      rueda: () => ({ dest: S.rueda, dur: rnd(3, 7) }), beber: () => ({ dest: S.beber, dur: 1.5 }),
      canica: () => ({ dest: S.cuerda, dur: 16, hecho: 0, fase: 0, hasta: this.sabe.canica ? 4 : Math.min(4, 1 + Math.floor(rnd(0, 1.5 + nivel))) }),
    }[tipo]();
    Object.assign(this.accion, { tipo, t: 0 });
    // Entre una cosa y otra se queda parada un momento. Apretar varias veces seguidas, comer y pasear no llevan pausa.
    const antes = this.previa; this.previa = tipo;
    if (['girar', 'erguir', 'asear', 'palanca', 'pulsador', 'canica', 'beber', 'rueda'].includes(antes) && !(antes === tipo && ['palanca', 'pulsador'].includes(tipo)) && !(antes === 'palanca' && tipo === 'pulsador') && !(antes === 'pulsador' && tipo === 'palanca')) { this.luego = this.accion; this.accion = { tipo: 'pausa', t: 0, dur: rnd(0.4, 0.8) }; }
  }
  // Cada una tiene un rincón al que vuelve, a descansar y a lavarse.
  get casa() { const { ap } = this; return { x: ap.canica ? 4.2 : 4.75, y: this.rincon ? 3.6 : ap.rueda ? 1.95 : 1.05 }; }
  // Adónde pasea. Va pegada a las paredes y cruza poco por el medio (Tchernichovski y otros, 1998).
  // Si acercarse se ha premiado, ronda la palanca, pero sigue yéndose a otra parte de vez en cuando.
  rumbo(rnd) {
    const { ap, habitos: h, sitio: P } = this, y0 = ap.rueda ? 1.9 : 1, x1 = ap.canica ? 4.2 : 4.9;
    if (Math.random() < h.acercarse * 0.7) { const r = J.mezcla(2.1, 0.5, h.acercarse); return { x: J.limita(P.x + rnd(-0.1, r), 1.2, x1), y: J.limita(P.y + rnd(-r, r * 0.7), y0, 3.7) }; }
    const { x, y } = this.rata, lado = (v, a, b) => (Math.abs(v - a) < 0.5 ? a : Math.abs(v - b) < 0.5 ? b : null), px = lado(x, 1.4, x1), py = lado(y, y0, 3.7), z = Math.random();
    if (z < 0.14) return this.casa;
    if (z < 0.7 && (px !== null || py !== null)) return py !== null && (px === null || Math.random() < 0.6) ? { x: Math.abs(x - 1.4) > Math.abs(x - x1) ? rnd(1.3, 2.8) : rnd(3.2, x1), y: py } : { x: px, y: Math.abs(y - y0) > Math.abs(y - 3.7) ? rnd(y0, 2) : rnd(2.7, 3.7) };
    if (z < 0.82) return { x: Math.random() < 0.6 ? x1 : 1.4, y: Math.random() < 0.5 ? y0 : 3.7 };
    return { x: rnd(1.3, x1), y: rnd(y0, 3.7) };
  }
  // Mueve la cabeza a un lado y a otro, a tirones, como cuando olisquea el aire.
  otea(dt, cuanto) { const r = this.rata; r.mueve = true; if ((r.tMira -= dt) <= 0) { r.tMira = 0.5 + Math.random() * 0.9; r.haciaMira = (Math.random() * 2 - 1) * cuanto; } r.mira = r.haciaMira || 0; }
  camina(d0, dt) {
    const r = this.rata, a = this.accion, dx = d0.x - r.x, dy = d0.y - r.y, d = Math.hypot(dx, dy);
    r.alza = Math.max(0, r.alza - dt * 6);
    if (a?.pausas) {                             // de paseo se para a mirar y olisquear
      if (a.para > 0) { a.para -= dt; if (a.para <= 0) a.pausas--; this.otea(dt, 0.6); if (a.baja) r.gesto = 'suelo'; r.v = 0; return false; }
      if (d > 0.7 && Math.random() < dt * 0.4) { a.para = 0.6 + Math.random() * 0.9; a.baja = Math.random() < 0.5; }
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
    const r = this.rata, sube = (v) => { r.alza += (v - r.alza) * Math.min(1, dt * 9); };
    r.pico = Math.max(0, r.pico - dt * 5);
    switch (a.tipo) {
      case 'palanca': case 'pulsador':
        sube(a.tipo === 'palanca' ? 0.62 : 0.45); r.mueve = true; r.gesto = 'aprieta'; r.pico = Math.sin(Math.min(1, a.t / a.dur) * Math.PI);
        if (!a.hecho && a.t > a.dur * 0.4) { a.hecho = true; this.responde(a.tipo); }
        return;
      case 'comer': r.mueve = true;       // la coge de la bandeja y se la come sentada, con las manos
        if (a.t >= 0.4 && !a.cogida) { a.cogida = true; this.comida = Math.max(0, this.comida - 1); }        // ya no está en la bandeja
        r.gesto = a.cogida ? 'come' : 'coge'; sube(a.cogida ? 0.42 : 0); if (a.cogida) r.ang += J.vuelta(2.3 - r.ang) * Math.min(1, dt * 5);        // y se aparta un poco para comérsela
        if (a.t >= a.dur) { this.comio = this.t; this.saciedad = Math.min(1, this.saciedad + 0.018); } return;
      case 'beber': sube(0.5); r.mueve = true; if (!a.hecho) { a.hecho = true; this.lab.traga(this); } return;
      case 'canica': this.juegaCanica(a, dt, sube); return;
      case 'rueda': r.z = 0.16; r.ang = 0; r.anda = true; r.fase += dt * 16; r.alza = 0; this.giroRueda -= dt * 4; this.lab.corre(this, dt * 0.64); break;
      case 'asear': sube(0.33); r.mueve = true; r.gesto = a.parte = ['patas', 'cara', 'cuerpo'][Math.min(a.partes, a.t < 1 ? 0 : a.t < 2.6 ? 1 : 2)]; break;
      case 'erguir': sube(a.grado === 0 ? 0.58 : a.grado === 1 || a.t < 0.45 ? 1 : 1.45); if (a.grado === 2 && a.t > 0.45) r.gesto = 'arriba'; this.otea(dt, 0.4); break;
      case 'girar': {                            // da un paso en redondo, como si se siguiera la cola, y se queda un momento parada
        sube(0); if (a.giro >= a.amp) { this.otea(dt, 0.3); break; }
        const w = 4.3 * Math.min(1, 0.35 + a.t * 3) * dt; r.ang += a.s * w; a.giro += w; r.v = 0.9; r.x = J.limita(r.x + Math.cos(r.ang) * 0.9 * dt, 1.1, 5); r.y = J.limita(r.y + Math.sin(r.ang) * 0.9 * dt, 0.6, 3.8); r.anda = true; r.fase += dt * 12; break;
      }
      default: sube(0); this.otea(dt, a.tipo === 'olisquear' ? 0.75 : 0.45); if (a.tipo === 'olisquear') { r.gesto = 'suelo'; r.x = J.limita(r.x + Math.cos(r.ang) * 0.16 * dt, 1.1, 5); r.y = J.limita(r.y + Math.sin(r.ang) * 0.16 * dt, 0.6, 3.8); } else if (a.tipo === 'quieta') r.mueve = false;
    }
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
  }
  acabaCanica(a) { this.canicaEn = 'cuerda'; a.t = a.dur; }

  // ¿Le toca bolita a esta respuesta? hacia = segundos desde la anterior.
  toca(hacia) {
    switch (this.programa) {
      case 'RFC': return true; case 'IF': return this.desdeRef >= this.n; case 'IV': return this.desdeRef >= this.meta;
      case 'RF': return this.cuentaRef >= this.n; case 'RV': return this.cuentaRef >= this.meta; case 'DRL': return hacia >= this.n; case 'RP': return this.cuentaRef >= this.razonP;
      default: return false;
    }
  }
  // La curva acumulativa: cuenta lo que se está premiando. Skinner la sacó del disco de su comedero, así que hacen falta palanca y comedero.
  get conCurva() { return !!this.ap.palanca && !!this.ap.comedero; }
  // Qué cuenta: lo que premia el comedero. Si el sensor le está enseñando a acercarse, acercarse. Con el comedero apagado, lo que premies
  // tú a mano, en cuanto sean dos bolitas seguidas por lo mismo: una sola puede ser un despiste.
  get apuntada() { return (this.programa === 'EXT' || !this.ap.comedero) && this.aDedo ? this.aDedo : this.fuente === 'palanca' && this.moldeaSolo ? 'acercarse' : this.fuente; }
  pide(x) { return x === 'palanca' || x === 'acercarse' ? 0 : this.sabe[x] ? J.MOVS[x].niveles.length - 1 : this.grado(x); }        // desde qué nivel cuenta: el que se está pidiendo
  cuenta(x, g, ref = 0) { if (this.libro) this.enLibro(x + g); if (!this.clonico && x === this.apuntada && g === this.pide(x)) this.linea(ref); }
  linea(ref) { this.total++; this.curva.push([this.t, this.total, ref ? 1 : 0]); if (this.curva.length > 700) this.curva.shift(); this.suma(1, ref ? 1 : 0); }
  // Apunta cuándo cambia lo que se premia, o cómo. Un cambio vale cuando lleva 5 segundos puesto: si estás probando botones, solo queda el
  // último, y lo que se contó mientras tanto se quita.  [cuándo, qué cuenta, desde qué nivel, programa, número, modos, si lleva raya]
  registra() {
    const x = this.apuntada, v = this.pide(x), P = this.programa, n = this.n || 0, m = (this.luzModo ? 'l' : '') + (this.golpeModo ? 'g' : '') + (this.tonoModo ? 't' : ''), C = this.cambios, u = C[C.length - 1];
    const igual = (c) => c[1] === x && c[2] === v && c[3] === P && c[4] === n && c[5] === m, N = this.prueba;
    if (!u) { C.push([-1e9, x, v, P, n, m, 0]); return; }
    if (igual(N ? N.c : u)) {
      if (!N || this.t - N.desde < 5) return;
      N.c[6] = u[1] !== x || (u[3] && (u[3] !== P || u[4] !== n || u[5] !== m)) ? 1 : 0; C.push(N.c); if (C.length > 200) { C.shift(); C[0][0] = -1e9; C[0][6] = 0; } this.prueba = null; return;
    }
    const otra = N && N.c[1] !== u[1]; if (otra && N.c[1] !== x) this.deshaz(N.c[0]);
    this.prueba = igual(u) ? null : { desde: this.t, c: [otra && N.c[1] === x ? N.c[0] : this.t, x, v, P, n, m, 0] };
  }
  deshaz(t0) { while (this.curva.length && this.curva[this.curva.length - 1][0] >= t0) { const [t, , r] = this.curva.pop(); this.total--; this.suma(-1, -r, t); } }
  // La de control y los clones apuntan todo lo que hacen, para poder compararlos con cualquier rata, se le premie lo que se le premie.
  enLibro(que) {
    const L = (this.libro.n ? this.libro : (this.libro = { paso: 5, desde: this.t, n: {} })), R = (this.reciente ||= []); let i = Math.floor((this.t - L.desde) / L.paso);
    while (i >= 720) { for (const x in L.n) { const v = {}; for (const j in L.n[x]) v[j >> 1] = (v[j >> 1] || 0) + L.n[x][j]; L.n[x] = v; } L.paso *= 2; i = Math.floor((this.t - L.desde) / L.paso); }
    const q = (L.n[que] ||= {}); q[i] = (q[i] || 0) + 1; R.push([this.t, que]); if (R.length > 900) R.shift();
  }
  // Para verla entera: cuántas veces apretó (n) y cuántas bolitas cayeron (r) en cada tramo de 5 segundos. A la hora se juntan
  // los tramos de dos en dos, así que siempre cabe toda la historia de la caja. "desde" puede ser negativo: viene de otra sesión.
  suma(n, r, t = this.t) {
    const L = (this.larga ||= { paso: 5, desde: t, n: [], r: [] }); let i = Math.floor((t - L.desde) / L.paso);
    while (i >= 720) { for (const x of ['n', 'r']) { const v = []; for (let j = 0; j < L[x].length; j += 2) v.push(L[x][j] + (L[x][j + 1] || 0)); L[x] = v; } L.paso *= 2; i = Math.floor((t - L.desde) / L.paso); }
    while (L.n.length <= i) { L.n.push(0); L.r.push(0); } L.n[i] += n; L.r[i] += r;
  }
  responde(donde) {
    const mira = this.fuente === 'palanca', p = mira ? this.programa : 'EXT', lab = this.lab;        // si el comedero premia otra cosa, la palanca no da nada
    if (donde === 'palanca') this.palancaBaja = 0.16; else this.pulsadorBaja = 0.16;
    this.secas++; this.veces++; if (mira) this.cuentaRef++; this.tocada = this.t; this.hechas.push([this.t, 'palanca']); this.hizo = { x: 'palanca', g: 2, t: this.t };
    const lado = donde === 'palanca' ? 0 : 1, hacia = this.desdeResp; this.desdeResp = 0;
    let toca = mira && this.toca(hacia);
    if (p === 'CONC') { this.dos[lado]++; toca = this.cebo[lado] <= 0; }
    if (p === 'EVI') { this.evita = Math.min(1, this.evita + 0.02 * this.ritmo); this.amenaza = 8; }
    if (p === 'DRL') this.paciencia = Math.min(1, this.paciencia + (toca ? 0.05 : 0.012) * this.ritmo);
    const ref = toca && (!this.luzModo || this.luzOn) && !!this.ap.comedero && !this.atasco && lab.gastaBolita();
    this.cuenta('palanca', 0, ref ? 1 : 0);
    if (this.golpeModo) { this.golpe = 0.3; this.miedo = Math.min(1, this.miedo + 0.3 * (this.rasgo.susto || 1)); this.castigo = Math.min(1, this.castigo + 0.14); lab.avisa(this, '¡clac!'); }
    lab.respuesta(this, donde, ref);
    if (ref) { if (p === 'CONC') { this.dos[2] *= 0.96; this.dos[3] *= 0.96; this.dos[2 + lado]++; this.cebo[lado] = (0.4 + Math.random() * 1.2) * (lado ? 18 : 6); } if (p === 'RP') this.razonP = Math.ceil(this.razonP * 1.18 + 0.5); this.entrega(); this.refuerza(0.12); return; }
    if (this.luzModo && !this.luzOn) { this.discr = Math.min(1, this.discr + 0.024 * this.ritmo * (this.rasgo.discr || 1)); return; }
    // Aflojar: solo cuando lleva más respuestas sin comida de las que está acostumbrada a hacer.
    const seca = p === 'EXT' || p === 'RUI'; if (['EVI', 'AUTO', 'TF', 'DRL', 'CONC'].includes(p) || this.secas <= (seca ? this.corto : this.tolera)) return;
    if (seca) this.enfado = Math.min(1, this.enfado + 0.1);
    const f0 = this.fuerza; this.fuerza = Math.max(0.03, Math.min(this.fuerza, this.suelo('palanca')), this.fuerza * (1 - (p === 'RUI' ? 0.024 : seca ? 0.058 : 0.042) / (1 + this.habitual * 0.08) / (this.rasgo.terca || 1))); this.sube.palanca = -1; this.pierde('palanca');
    if (this.sabe.acercarse && this.tope.palanca > 0.5 && f0 >= 0.3 && this.fuerza < 0.3) this.perdida = true;
  }
  // El sensor avisa: el suelo puede castigar el movimiento entero y el comedero, pagar lo que se esté pidiendo.
  pega(x) { if (this.castiga !== x || !this.ap.rejilla) return; this.visto = { x, t: this.t }; this.descarga(0.22); this.freno[x] = Math.min(1, (this.freno[x] || 0) + 0.34); this.castigadas[x] = 1; }
  paga(x) { this.visto = { x, t: this.t }; this.cuentaRef++; const ref = this.toca(99) && !!this.ap.comedero && !this.atasco && this.lab.gastaBolita(); this.lab.sensor(this, x, ref); if (ref) { this.entrega(); this.trasPremio(); } return ref; }
  nota(x, g) { if (this.fuente === x && this.programa !== 'TF' && this.paga(x)) { this.marca(); this.gana(x, 0.05 * this.ritmo, { g, sube: 0.12 }); this.accion = null; this.rata.z = 0; } }
  // Mientras no sepa ir a la palanca, o si se ha elegido premiar eso, premia que entre en la zona. Si se queda dentro, espera un poco antes de volver a contar.
  vigila() {
    const d = this.lejos() < this.radio; if (d && !this.come && (!this.cerca || this.t - this.cerca > 6)) { this.cerca = this.t; const ref = this.paga(this.fuente); this.cuenta('acercarse', 0, ref ? 1 : 0); if (ref) { this.premiaCerca(0.5); this.oye(); } } else if (!d) this.cerca = 0;
  }
  // Cada visita a la zona cuenta como una vez que se ha acercado. Si sale de vacío, se le van pasando las ganas, como con lo demás.
  // Ir a por una bolita ya caída no cuenta ni a favor ni en contra. Evitar descargas también vale la pena.
  // Mientras siga apretando bastante, lo de acercarse no se toca: primero se apaga apretar. El orden es decisión del juego.
  ronda(dt) {
    const V = this.visita, d = this.lejos() < (this.deControl ? 1.3 : this.radio || 1.3), sigue = this.fuerza > 0.3, mira = this.fuente === 'acercarse' ? this.ap.comedero : this.fuente === 'palanca' && this.moldeaSolo;       // si el sensor lo vigila, ya lo ha contado él
    if (!d) { if (V && V.t > 1 && !V.pago && !sigue) this.enBalde('acercarse'); this.visita = null; return; }
    if (!V) { this.visita = { t: 0, pago: this.come }; if (!this.come && this.t - (this.vino ?? -9) > 3) { this.vino = this.t; this.hechas.push([this.t, 'acercarse']); if (!mira) this.cuenta('acercarse', 0); } return; }
    V.t += dt; if (this.come || this.programa === 'EVI') V.pago = true;
    if (V.t > 10) { if (!V.pago && !sigue) this.enBalde('acercarse'); V.t = 1; V.pago = false; }
  }
  entrega() { this.comida++; this.cae = 0.3; this.disco += J.TAU / 8; }
  trasPremio() { this.desdeRef = 0; this.cuentaRef = 0; this.sortea(); }
  // Las primeras bolitas son las que más enseñan. Si no se le ha enseñado a acercarse, le cuesta mucho más relacionar palanca y comida.
  // Para apretarla ha tenido que ir hasta allí, así que cada bolita premia los dos eslabones.
  refuerza(x, cerca = 0.2) {
    const h = this.habitos; this.gana('acercarse', cerca * 0.5 * this.ritmo, { g: 1, sube: cerca }); this.practica.palanca = (this.practica.palanca || 0) + 1;
    this.fuerza = Math.min(1, this.fuerza + x * this.ritmo * (0.16 + 0.84 * h.acercarse) * (1 - this.fuerza) * (1 + 2.2 * this.ahorro('palanca'))); this.sube.palanca = 1; this.premiado.palanca = this.t; this.refs++;
    if (this.fuerza > 0.6) { if (!this.primera) this.primera = this.refs; else if (this.olvido.palanca) this.lab.reaprende?.(this, 'palanca', this.refs); this.refs = 0; } this.recuerda('palanca');
    this.vuelve3(); this.pico = Math.max(this.pico, this.fuerza); this.habitual = J.mezcla(this.habitual, Math.max(1, this.secas), 0.18); this.enfado = 0; this.secas = 0; if (this.fuente === 'palanca') this.trasPremio();
    if (!this.sabe.palanca && this.fuerza >= J.LLENA.palanca) { this.sabe.palanca = true; this.lab.barra?.(this, 'palanca', 2, true); this.lab.aprendido(this, 'palanca'); return true; } return false;
  }
  // Comida que no viene a cuento: refuerza lo que pillara haciendo y le quita sentido a la palanca.
  sinVenir(x, afloja) {
    if (this.desdeResp < 1.5) { this.refuerza(0.02); return; }
    this.resta(afloja); const h = this.hizo; if (!h || !(h.x in this.manias) || h.g < 0 || this.t - h.t > 2.5) return;
    this.gana(h.x, x * (1 - this.manias[h.x] * 0.4), { g: h.g, donde: this.manias, sube: 0.15 });
  }
  resta(afloja) { if (this.fuerza <= 0.05) return; const f = this.fuerza; this.fuerza = Math.max(Math.min(f, this.pico * 0.55), f * (1 - afloja)); if (this.fuerza < f) this.sube.palanca = -1; }

  // ---- El jugador da una bolita a mano ----
  // Premia lo que estuviera haciendo, o lo que acabara de hacer. No hay que elegir nada antes.
  aMano() {
    const D = this.lab.desc || {}, h = this.hizo, hace = h ? this.t - h.t : 99, tarde = this.t - this.tocada, cerca = this.radio > 0 && this.lejos() < this.radio;
    let r;
    if (tarde < J.MARGEN) r = this.premiaPalanca(tarde);
    else if (h && h.x !== 'palanca' && h.x !== 'olisquear' && hace < J.MARGEN) {
      r = h.cara && D.otras ? this.premiaCara() : this.premia(h.x, h.g);
      if (cerca) { const q = this.premiaCerca(0.6); if (q.tipo === 'sube' || r.tipo === 'casi') r = q; }          // lo ha hecho cerca de la palanca: también aprende el sitio
    }
    else if (cerca) r = this.premiaCerca();
    else if (h?.x === 'palanca' && tarde < 3) r = this.premiaPalanca(tarde);
    else if (this.lejos() < 1.1) { this.gana('acercarse', 0.05 * this.ritmo); r = { tipo: 'bien', que: 'acercarse', x: 'palanca', txt: this.ap.palanca ? `Ya sabe acercarse. Ahora espera a que ${J.queHaga('palanca', this.especie)}.` : 'Ya sabe acercarse al comedero. Ahora hace falta una palanca.' }; }
    else if (h?.x === 'olisquear' && hace < J.MARGEN) r = this.premia('olisquear', 0);
    else {
      const casi = this.radio > 0 && this.lejos() < this.radio * 1.3, antes = this.fuerza; if (!casi) this.resta(D.efecto ? 0.08 : 0.03);
      r = casi ? { tipo: 'casi', txt: 'Casi: se ha quedado al borde de la zona.' } : { tipo: 'mal', que: 'fallo', txt: `A destiempo: no estaba haciendo nada en concreto.${antes > this.fuerza && antes > 0.15 ? ` Ahora tiene menos claro que la comida viene ${this.especie === 'paloma' ? 'del disco' : 'de la palanca'}.` : ''}` };
    }
    // La segunda bolita seguida por lo mismo cambia lo que cuenta la curva.
    const q = r.que; if (q === 'palanca' || q in this.habitos) { if (q !== 'palanca' && q === this.apuntada) this.marca(); this.mano = { x: q, n: this.mano?.x === q ? this.mano.n + 1 : 1 }; if (this.mano.n > 1) this.aDedo = q; }
    this.entrega(); this.oye(); return r;
  }
  // Suena el comedero: deja lo que estuviera haciendo y va a comer.
  oye() { if (['erguir', 'girar', 'asear', 'olisquear', 'quieta', 'explorar', 'pausa'].includes(this.accion?.tipo)) { this.accion = null; this.rata.z = 0; } }
  marca() { const f = this.curva[this.curva.length - 1]; if (f && !f[2] && this.t - f[0] < 4) { f[2] = 1; this.suma(0, 1); } }
  di(x, que) {                                    // qué ha pasado con la barra, en una frase
    const ave = this.especie === 'paloma', nombre = this.nombra(x);
    if (x === 'acercarse') {                       // va en la barra de la palanca
      const r = { tipo: que ? 'sube' : 'bien', que: x, x: 'palanca' };
      if (que === 'fin' || que === 'otra') return Object.assign(r, this.ap.palanca ? { txt: `${que === 'fin' ? '¡Barra llena! Ya sabe ir' : 'Ya se acerca otra vez'} ${ave ? 'al disco' : 'a la palanca'}. Ahora, que ${ave ? 'lo pique' : 'la apriete'}.` } : { tipo: 'fin', txt: '¡Aprendido! Ya sabe ir a por la comida.' });
      return Object.assign(r, { txt: que ? `¡Barra llena! Ahora, «${J.minus(nombre)}».` : this.fase === 2 ? `Ya sabe acercarse.${this.fuente === x ? '' : ` Ahora espera a que ${J.queHaga('palanca', this.especie)}.`}` : `${nombre}: ${Math.round(this.barra('palanca') * 100)} %.` });
    }
    const pc = Math.round(this.barra(x) * 100);
    if (que === 'fin') return { tipo: 'fin', que: x, x, txt: `¡Aprendido! Ya sabe ${J.minus(nombre)}.` };
    if (que === 'sube') return { tipo: 'sube', que: x, x, txt: `¡Barra llena! Ahora, «${J.minus(nombre)}».` };
    return { tipo: 'bien', que: x, x, txt: this.sabe[x] && pc > 97 ? `${nombre}: ya lo sabe. Una bolita de vez en cuando basta.` : `${nombre}: ${pc} %.` };
  }
  premiaPalanca(tarde) {
    if (this.apuntada === 'palanca') this.marca(); const salto = !this.sabe.acercarse, f = this.fase;
    const fin = this.refuerza(0.15 * (1 - tarde / 6), salto ? 0.6 : 0.2);         // a los 2 segundos, un tercio menos
    const r = fin ? this.di('palanca', 'fin') : f < 2 && this.fase === 2 ? { ...this.di('acercarse', salto ? 'fin' : 'otra'), que: 'palanca' } : this.di('palanca', this.fase > f ? 'sube' : null);
    if (salto && r.tipo === 'bien') r.txt = `Se ha adelantado: ha ${this.especie === 'paloma' ? 'picado el disco' : 'apretado la palanca'} sin que se lo pidieras. Cuenta el doble que acercarse.`; else if (tarde > 1.2) r.txt = 'Un poco tarde. Cuenta, pero menos.'; return r;
  }
  premiaCerca(parte = 1) {
    const antes = this.perdida, q = this.gana('acercarse', 0.14 * this.ritmo * parte, { g: this.grado('acercarse'), sube: J.SUBE * parte }); return this.di('acercarse', antes && !this.perdida ? 'otra' : q);
  }
  premiaCara() { this.gana('patas', 0.15 * this.ritmo); return { tipo: 'casi', que: 'cara', x: 'patas', txt: 'Has premiado lavarse la cara… y lo que sube es lavarse las patas.' }; }
  premia(x, g) {
    const v = this.grado(x), falta = !this.sabe[x] && g < v, n = J.minus(J.nivelDe(x, v, this.especie));
    if (g < 0) return { tipo: 'casi', txt: 'Demasiado pronto: acababa de empezar.' };
    if (falta) { const e = this.e(x); e.seco = Math.min(e.seco, 1); e.enf = 0; return { tipo: 'casi', x, txt: `Eso ya se lo sabe. Ahora cuenta ${n}.` }; }
    return this.di(x, this.gana(x, 0.12 * this.ritmo * (1 - this.nivel(x) * 0.3), { g }));
  }
  // Si dieras una bolita ahora mismo, qué barra subiría. Es lo que enciende el contorno amarillo.
  get vale() {
    const h = this.hizo, D = this.lab.desc || {}, cerca = this.radio > 0 && this.lejos() < this.radio; if (this.come) return null;
    if (this.t - this.tocada < 0.6) return 'palanca';
    if (h && h.x in this.habitos && h.g >= 0 && this.t - h.t < 0.4 && (this.sabe[h.x] || h.g >= this.grado(h.x))) return h.cara && D.otras ? 'cara' : h.x;
    return cerca ? 'acercarse' : null;
  }
  // El rótulo. Va detrás del estado, pero sin parpadear: cada texto dura al menos un segundo, lo que hace manda sobre
  // el paseo, y en las pausas se queda lo último que hizo.
  rotula() {
    const R = this.rot ||= { txt: 'explora', desde: this.t, fondo: true }, s = this.estado, a = this.accion, t = this.t, dura = t - R.desde;
    const pon = (txt, fondo, de) => Object.assign(R, { txt, fondo, a: de, desde: t, cola: null });
    if (R.cola && dura >= (R.fondo ? 0.5 : R.a === R.cola.a ? 0.8 : 1)) { if (t - R.cola.t < 1.2) return pon(R.cola.txt, false, R.cola.a); R.cola = null; }
    if (!s) return; const lejos = a.dest && !a.llego && a.tipo !== 'comer', fondo = lejos || ['explorar', 'olisquear', 'quieta'].includes(a.tipo);
    if (s === R.txt) { R.a = a; R.fondo = fondo; R.nuevo = null; return; }
    if (!fondo) { if (dura >= (R.fondo ? 0.5 : R.a === a ? 0.8 : 1)) pon(s, false, a); else R.cola = { txt: s, a, t }; return; }
    if (R.nuevo !== s) { R.nuevo = s; R.va = t; } if (dura >= 1 && t - R.va >= (lejos && a.tipo !== 'explorar' ? 1 : 0.4)) pon(s, true, a);
  }
  get rotulo() { return this.rot?.txt || 'explora'; }
  // Qué está haciendo, en palabras.
  get estado() {
    const a = this.accion; if (!a || a.tipo === 'pausa') return '';
    if (this.chispa > 0) return 'da un salto';
    // Al levantarse o girar no se dicen los pasos intermedios: solo que empieza, si va a tardar, y hasta dónde ha llegado.
    if ((a.tipo === 'erguir' || a.tipo === 'girar') && (a.g ?? -1) < a.grado) return (a.g ?? -1) >= 0 ? (this.especie === 'paloma' && J.HACE_PALOMA[a.tipo]) || J.HACE[a.tipo] : '';
    const id = a.dest && !a.llego && a.tipo !== 'comer' ? 'explorar' : a.tipo === 'asear' ? a.parte
      : a.tipo === 'erguir' ? 'erguir' + a.grado : a.tipo === 'girar' ? 'giro' + a.grado
      : a.tipo === 'canica' ? `canica${a.hecho}${a.hecho === 2 && a.fase > 0.8 ? 'b' : ''}` : a.tipo;
    return (this.especie === 'paloma' && J.HACE_PALOMA[id]) || J.HACE[id];
  }
};
