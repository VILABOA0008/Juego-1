// La partida: investigaciones en marcha, dinero, bolitas, compras y guardado.
// No se acumulan números: cada investigación pide un montaje, animales que sepan y tiempo.
J.PAGA = { barra: 3, fin: 6 };            // dólares por llenar una barra y por acabar la última de un movimiento. No hay paga fija: el dinero sale de moldear y de publicar
J.EQUIPO = [0, 1, 1.5, 1.8, 2];           // cuánto corre una investigación con 1, 2, 3 y 4 cajas. Con más, igual.
J.fuenteTxt = (x, especie) => J.nivelDe(x, x === 'acercarse' ? 0 : J.MOVS[x].niveles.length - 1, especie);     // cómo se llama lo que premia el comedero
J.CAMPOS = ['especie', 'deControl', 'ap', 'programa', 'ns', 'luzModo', 'tonoModo', 'golpeModo', 'atasco', 'total', 'animal', 'fuerza', 'pico', 'habitual', 'habitos', 'manias', 'sabe', 'grados', 'sub', 'practica', 'ext', 'fuente', 'castiga', 'castigadas', 'perdida', 'freno', 'secas', 'discr', 'supresion', 'evita', 'paciencia', 'razonP', 'deriva', 'dos', 'tope', 'sube', 'olvido', 'castigo', 'refs', 'primera', 'rincon', 'aDedo'];      // lo que se guarda de cada caja
J.conArt = (id) => ({ luz: 'la luz de señal', golpeador: 'la palanca con golpe', altavoz: 'el altavoz', rejilla: 'el suelo electrificado', bebedero: 'el bebedero', rueda: 'la rueda de actividad', canica: 'la canica', disco2: 'el segundo disco' }[id] || J.aparato(id).nombre.toLowerCase());
J.tiempo = (s) => (s < 50 ? `${Math.max(5, Math.ceil(s / 5) * 5)} s` : `${Math.max(1, Math.round(s / 60))} min`);
J.Partida = class {
  constructor() { this.clave = 'skinner-alfa-2'; this.oye = () => {}; this.nueva(); }
  nueva() {
    Object.assign(this, {
      dinero: 0, cuentas: [], sumas: {}, bolitas: 40, t: 0, mirando: 0, ap: {}, desc: {}, ensenado: {}, marcha: [], diario: [], clics: [], fin: false, fabrica: 0, atascos: 0, nuevos: [], viendo: true, segundo: 0, derivo: false,
      stats: { respuestas: 0, reforzadas: 0, manuales: 0, entregadas: 0, prensadas: 0, bajas: 0, fallos: 0 },
    });
    // La primera es siempre la misma: aplicada y rápida, para que el tutorial salga bien.
    this.cajas = [new J.Caja(this, 0, 'rata', { nombre: 'Plinio', rasgo: 'aplicada', pelo: 0, aprende: 1.15 })];
    this.cajas[0].ap = {}; this.cajas[0].programa = 'EXT';        // sin comedero automático: las bolitas las das tú
    this.anota('Una caja vacía, una rata y un cuenco de bolitas. Ni palanca ni dinero.');
    this.empieza('moldeamiento');
  }
  // Todo el dinero pasa por aquí. de: 'barras', 'publicar' o 'gastos'. En partidas antiguas queda 'minuto', la paga fija que hubo
  cobra(n, de, txt) { this.dinero += n; this.sumas[de] = (this.sumas[de] || 0) + n; if (txt && n) { this.cuentas.unshift([Math.round(this.t), n, txt]); this.cuentas.length = Math.min(this.cuentas.length, 12); } }
  barra(k, x, v, fin) { const n = J.PAGA[fin ? 'fin' : 'barra']; this.cobra(n, 'barras', `Barra llena: ${J.minus(k.nombra(x, v))}`); this.apunta(k, 'barras'); this.avisa(k, `+${n} $`); }
  anota(txt) { this.diario.unshift(txt); this.diario.length = Math.min(this.diario.length, 16); }
  get caja() { return this.cajas[this.mirando]; }
  de(especie) { return this.cajas.filter((k) => k.especie === especie && !k.deControl); }
  get trabajan() { return this.cajas.filter((k) => !k.deControl); }
  // La caja de control: una rata a la que nunca le cae comida. Solo sirve para comparar. Hay que tenerla para empezar casi todo, y se
  // asigna a una investigación: su curva solo sale en las ratas de esa. Cuenta desde que entra, como los clones.
  get control() { return this.cajas.find((k) => k.deControl) || null; }
  admiteControl(d) { return !d.juego.sinCajas && this.especieDe(d) === 'rata' && !['moldeamiento', 'efecto'].includes(d.id); }
  faltaControl(d) { return !this.control && this.admiteControl(d); }
  controlDe(r) { const k = this.control; return r && k && r.control === k.i ? k : null; }
  get enControl() { return this.marcha.find((r) => this.controlDe(r)) || null; }
  // La lleva a esa investigación. Si ya estaba ahí, la deja libre.
  ponControl(r) { const k = this.control, estaba = !!this.controlDe(r); if (!k) return; for (const x of this.marcha) delete x.control; if (r && !estaba && this.admiteControl(J.inv(r.id))) { r.control = k.i; k.nace = k.t; } }
  colocaControl() { const r = !this.enControl && this.marcha.find((x) => this.admiteControl(J.inv(x.id))); if (r) this.ponControl(r); }
  // Publicar «Tener con qué comparar» hace que la comparación rinda: un tercio más de datos por segundo donde esté la de control.
  // Si aún no ha empezado, cuenta si la de control está libre, porque irá sola.
  bono(d) { const r = this.run(d.id); return this.desc.control && this.admiteControl(d) && (r ? this.controlDe(r) : this.control && !this.enControl) ? 4 / 3 : 1; }

  // ================= Investigaciones =================
  cumple(req) { return req.every((r) => this.desc[r]); }
  run(id) { return this.marcha.find((r) => r.id === id); }
  runDe(k) { return this.marcha.find((r) => r.cajas.includes(k.i)); }
  // publicada, lista (se puede publicar), marcha, libre (se puede empezar) o bloqueada
  estado(d) {
    if (this.desc[d.id]) return 'publicada';
    const r = this.run(d.id); if (r) return this.lista(r) ? 'lista' : 'marcha';
    return this.cumple(d.juego.req) ? 'libre' : 'bloqueada';
  }
  // Lo que aún queda lejos: alguna de las que hacen falta antes está todavía cerrada. Se enseña sin nombre.
  lejos(d) { return this.estado(d) === 'bloqueada' && d.juego.req.some((r) => this.estado(J.inv(r)) === 'bloqueada'); }
  libres() { return J.INVESTIGACIONES.filter((d) => d.juego && this.estado(d) === 'libre'); }
  especieDe(d) { return d.juego.especie || 'rata'; }
  empieza(id) {
    const d = J.inv(id); if (this.run(id) || this.desc[id] || !this.cumple(d.juego.req) || this.faltaControl(d)) return null;
    const r = { id, cajas: [], t: 0, m: {}, alta: {}, notas: 0, ok: 0, vel: 0, auto: false, desde: this.t }; this.marcha.push(r);
    if (d.juego.sinCajas) return r;
    if (this.admiteControl(d) && (!this.enControl || this.monta(r).control)) this.ponControl(r);
    const l = this.de(this.especieDe(d)).filter((k) => !this.runDe(k)), k = l.find((x) => x === this.caja) || l[0]; if (k) this.asigna(r, k);
    return r;
  }
  asigna(r, k) {                                   // cada caja está en una sola investigación
    if (k.deControl) return; const estaba = r.cajas.includes(k.i); this.suelta(k); if (!estaba) { r.cajas.push(k.i); this.clona(k); }
  }
  // Mientras una rata participa, lleva un clon: una copia de cómo estaba al entrar, a la que no se le cambia nada. No se dibuja ni gasta
  // bolitas. Solo sirve para ver, al publicar, qué habría hecho si no llegas a tocar nada. Es un truco del juego: ningún laboratorio puede.
  clona(k) {
    const q = this.nuevoClon(k.i, k.especie, k.animal); for (const x of [...J.CAMPOS, 'saciedad', 'enfado', 'miedo', 'desdeRef', 'desdeResp', 'cuentaRef', 'meta', 'premiado', 'relojLuz', 'relojTono']) if (k[x] !== undefined) q[x] = JSON.parse(JSON.stringify(k[x]));
    q.repasa(); Object.assign(q, { t: k.t, atasco: false, nace: k.t, perdida: k.perdida, fuente: k.fuente, ext: JSON.parse(JSON.stringify(k.ext)) }); Object.assign(q.rata, { x: k.rata.x, y: k.rata.y, ang: k.rata.ang }); k.clon = q;
  }
  nuevoClon(i, especie, animal) {
    const p = this, nada = () => {}, lab = { get ap() { return p.ap; }, get desc() { return p.desc; }, get ensenado() { return p.ensenado; }, gastaBolita: () => true, respuesta: nada, corre: nada, traga: nada, canica: nada, avisa: nada, sensor: nada, aprendido: nada };
    const q = new J.Caja(lab, i, especie, animal); q.clonico = true; q.libro = {}; return q;
  }
  suelta(k) { k.clon = null; for (const r of this.marcha) { r.cajas = r.cajas.filter((i) => i !== k.i); delete r.alta[k.i]; if (r.espera) delete r.espera[k.i]; } }
  monta(r) { const M = J.inv(r.id).juego.monta; return (typeof M === 'function' ? M(r) : M) || {}; }
  // Lo que tiene que saber cada rata para que cuente. v = cuánto lleva, de 0 a 1. null si vale cualquiera.
  //   sabia = la barra de apretar llena antes de empezar: luego puede bajar, que es lo que se estudia
  //   sabe  = haberla llenado alguna vez y seguir apretando;  tarea = otro movimiento entero
  requisito(r, k) {
    const M = this.monta(r), b = k.fase === 2 ? k.barra('palanca') : 0, usa = k.especie === 'rata' ? 'apretar la palanca' : 'picar el disco';
    if (M.tarea) return { ok: !!k.sabe[M.tarea], v: k.sabe[M.tarea] ? 1 : (k.grado(M.tarea) + (k.sub[M.tarea] || 0)) / J.MOVS[M.tarea].niveles.length, txt: `saber ${J.CONDUCTAS[k.especie][M.tarea].replace('jugar con', 'llevar')}`, mano: true };
    if (M.sabia) return { ok: r.alta[k.i] >= J.LLENA.palanca, v: b, txt: `llenar la barra de ${usa}` };
    if (M.sabe) return { ok: !!k.sabe.palanca && k.fuerza >= 0.35, v: k.sabe.palanca ? Math.min(1, k.fuerza / 0.35) : b, txt: k.sabe.palanca ? `volver a ${usa}` : `aprender a ${usa}` };
    return null;
  }
  // Ponerla a aprender sola: el comedero premia cada palanca. Con el sensor, también le enseña a acercarse.
  seEntrena(k) { return !!k.ap.palanca && !!k.ap.comedero && !k.atasco && k.fuente === 'palanca' && k.programa === 'RFC' && !k.luzModo && !k.golpeModo && !k.tonoModo; }
  entrena(k) {
    if (!k.ap.comedero && !this.compraPara(k, 'comedero')) return false;
    const r = this.runDe(k); k.ponFuente('palanca'); k.ponPrograma('RFC'); k.luzModo = k.golpeModo = k.tonoModo = false; if (k.atasco) this.desatascar(k); if (r && !this.ap.taller) r.auto = false; return true;
  }
  // El aviso corto de una rata que no está lista.
  aviso(k) {
    if (k.deControl || !this.desc.efecto || !k.ap.palanca) return ''; const ave = k.especie === 'paloma';
    if (k.perdida) return `Ya no usa ${ave ? 'el disco' : 'la palanca'}`; if (k.sabe.palanca) return '';
    return k.fase < 2 ? `Sin moldear: no conoce ${ave ? 'el disco' : 'la palanca'}` : `A medio moldear: ${Math.round(k.barra('palanca') * 100)} %`;
  }
  // Lo que le falta a una caja para que cuente, en palabras, o null si está en regla.
  falta(r, k) {
    const M = this.monta(r);
    for (const a of M.ap || []) if (!k.ap[a]) return J.conArt(a);
    if (M.control && !this.controlDe(r)) return 'que la rata de control esté en esta investigación';
    if (M.sensor) return !k.ap.comedero ? 'el comedero automático' : !k.ap.sensor ? 'el sensor de movimiento' : ['palanca', 'acercarse'].includes(k.fuente) ? 'que el comedero premie algo que no tenga que ver con la palanca' : ['EXT', 'TF'].includes(k.programa) ? 'encender el comedero' : null;
    if ((M.sabe || M.sabia || M.prog || M.comida) && k.fuente !== 'palanca') return `que el comedero vuelva a premiar ${k.especie === 'rata' ? 'la palanca' : 'el disco'}`;
    if (((M.prog && !M.prog.includes('EXT')) || M.comida) && !k.ap.comedero) return 'el comedero automático';
    const q = this.requisito(r, k); if (q && !q.ok) return q.txt;
    if (M.prog && !M.prog.includes(k.programa) && !(k.atasco && M.prog.includes('EXT'))) return `poner el comedero en ${M.prog.map((x) => `«${J.nombreProg(x, k.especie)}»`).join(' o ')}`;
    if (M.comida && ['EXT', 'RUI', 'EVI'].includes(k.programa)) return 'que el comedero dé comida';
    if (M.modo && !k[M.modo]) return `activar «${J.MODOS[M.modo]}»`;
    if (M.sin && k[M.sin]) return `apagar «${J.MODOS[M.sin]}»`;
    if (k.atasco && !(M.prog || []).includes('EXT')) return 'que le desatasques el comedero';
    return null;
  }
  // Cada investigación pide una cantidad fija de datos (r.t, de min × 60) y la barra son solo esos datos. Lo que cambia al poner o
  // quitar ratas es cuántos llegan por segundo (velocidad): lo reunido no se pierde. Si además falta que pase algo, la barra
  // se queda casi llena hasta entonces. Las que no piden tiempo van por lo que hagas.
  avance(r) {
    const d = J.inv(r.id).juego, [a, b, de] = d.hasta(r, this), T = d.min * 60;
    return { a: Math.min(a, b), b, de, hecho: a >= b, tiempo: T ? r.t / T : 1, quedan: T && r.vel ? (T - r.t) / r.vel : 0, total: T ? Math.min(r.t / T, a >= b ? 1 : 0.95) : Math.min(1, a / b) };
  }
  lista(r) { const v = this.avance(r); return v.hecho && v.tiempo >= 1; }
  // Datos por segundo: 1 con una rata. Más ratas, más; sabiendo comparar con la de control, un tercio más; las cajas aisladas, hasta un 10 % más.
  velocidad(r) {
    const ks = r.cajas.map((i) => this.cajas[i]).filter((k) => !this.falta(r, k));
    r.ok = ks.length; if (!ks.length) return 0;
    const aisladas = ks.filter((k) => k.ap.insonora).length / ks.length;
    return J.EQUIPO[Math.min(4, ks.length)] * this.bono(J.inv(r.id)) * (1 + aisladas * 0.1);
  }
  avanza(dt) {
    for (const r of this.marcha) {
      const d = J.inv(r.id).juego; if (d.sinCajas) continue;
      for (const i of r.cajas) if (!this.cajas[i].clon) this.clona(this.cajas[i]);
      if (r.auto) this.prepara(r, false);
      const ks = r.cajas.map((i) => this.cajas[i]); for (const k of ks) r.alta[k.i] = Math.max(r.alta[k.i] || 0, k.fuerza);
      for (const k of ks) {                      // avisa cuando una rata que se estaba entrenando llega a lo que se le pide
        const q = this.requisito(r, k); if (!q) continue; const E = (r.espera ||= {});
        if (!q.ok && !this.desc[r.id] && E[k.i] === undefined && !(r.alta[k.i] >= J.LLENA.palanca)) E[k.i] = 1; else if (q.ok && E[k.i] === 1) { E[k.i] = 0; this.anota(`${k.animal.nombre} ya cumple lo que pide «${J.inv(r.id).nombre}».`); this.avisa(k, '¡Lista!'); }
      }
      r.vel = this.velocidad(r); r.t = Math.min(d.min * 60, r.t + dt * r.vel);
      d.mira?.(r.m, ks, r.alta);
      if (d.notas && r.notas < 2 && r.t > d.min * 20 * (r.notas + 1)) this.anota(`${J.inv(r.id).nombre}. ${d.notas[r.notas++]}`);
      if (!r.avisada && this.lista(r)) { r.avisada = true; this.anota(`«${J.inv(r.id).nombre}» está lista para publicar.`); this.oye('lista', J.inv(r.id)); }
    }
  }
  publicar(id) {
    const d = J.inv(id), r = this.run(id); if (!r || !this.lista(r)) return null;
    const foto = J.fotoCurva || (() => null), curvas = r.cajas.map((i) => this.cajas[i]).filter((k) => k.conCurva).map(foto), ctl = this.controlDe(r), control = ctl ? J.fotoLibro?.(ctl) || null : null;      // antes de tocar nada
    for (const i of r.cajas) this.cajas[i].clon = null;
    this.marcha = this.marcha.filter((x) => x !== r); this.cobra(d.juego.premio, 'publicar', `Publicar «${d.nombre}»`); this.desc[id] = true;
    r.cajas.forEach((i) => { const k = this.cajas[i]; k.golpeModo = k.tonoModo = false; if (['EVI', 'EXT', 'RUI', 'AUTO'].includes(k.programa) && this.desc.efecto) k.ponPrograma('RFC'); });
    for (const k of this.cajas) if (!k.ap.comedero) k.ponPrograma('EXT');
    this.anota(`Publicado: «${d.nombre}».`);
    // Al principio no hay nada que elegir: la siguiente empieza sola.
    const l = this.libres(); if (this.trabajan.length === 1 && l.length === 1) this.empieza(l[0].id);
    this.oye('publicado', d, { curvas, control, dura: r.desde === undefined ? Infinity : this.t - r.desde }); return d;
  }
  // Con el taller: deja las cajas de una investigación como hace falta y las mantiene así.
  prepara(r, compra = true) {
    if (this.monta(r).control && !this.controlDe(r)) this.ponControl(r);
    r.cajas.forEach((i, n) => {
      const k = this.cajas[i], M = this.monta(r); if (M.sensor) return; if (!k.ap.comedero && compra) this.compraPara(k, 'comedero'); k.ponFuente('palanca');
      for (const a of M.ap || []) if (!k.ap[a] && compra) this.compraPara(k, a);
      if (k.atasco) this.desatascar(k);
      const progs = (M.prog || []).filter((x) => k.puede(x));
      if (M.modo !== undefined || M.sin) for (const m of [M.modo, M.sin]) if (m) k[m] = m === M.modo;
      // Una que aún no sabe aprende antes con «cada palanca».
      const q = this.requisito(r, k); if (q && !q.ok && !q.mano) k.novata = true; else if (k.fuerza > 0.6 || M.sabia || !M.sabe) k.novata = false;
      if (k.novata) { if (k.programa !== 'RFC') k.ponPrograma('RFC'); return; }
      if (progs.length > 1 && r.id === 'variables') { const x = (r.m.refRV || 0) >= 20 ? 'IV' : (r.m.refIV || 0) >= 20 ? 'RV' : progs[n % 2]; if (k.programa !== x) k.ponPrograma(x); }
      else if (progs.length && !progs.includes(k.programa)) k.ponPrograma(progs[n % progs.length]);
      if (r.id === 'razon' && k.programa === 'RF' && k.n < 10 && k.fuerza > 0.8 && k.habitual > k.n * 0.7) k.ponN(k.n < 5 ? 5 : 10);
      if (M.comida && ['EXT', 'RUI', 'EVI'].includes(k.programa)) k.ponPrograma('RFC');
    });
  }

  // ================= Lo que las cajas le cuentan al laboratorio =================
  gastaBolita() {
    if (this.ap.clicker && Math.random() < 0.34) return true;
    if (this.bolitas < 1) return false;
    this.bolitas--; this.stats.entregadas++; return true;
  }
  apunta(k, x, n = 1) { const r = this.runDe(k); if (r) r.m[x] = (r.m[x] || 0) + n; return r; }
  avisa(k, txt) { if (k.i === this.mirando) this.nuevos.push({ txt }); }
  respuesta(k, donde, ref) {
    if (k.deControl) { const r = this.enControl; if (r) r.m.testigo = (r.m.testigo || 0) + 1; return; }
    const s = this.stats, p = k.programa, r = this.runDe(k); s.respuestas++; if (ref) s.reforzadas++;
    if (ref && k.i === this.mirando && !this.atascos && this.desc.registro && !this.desc.extincion && !this.run('extincion') && k.fuerza > 0.6 && ++k.sinAtasco > 12) {
      k.atasco = true; this.atascos++; this.anota(`El comedero de ${k.animal.nombre} se ha atascado, y la rata no lo sabe. Arréglalo, o déjalo así y mira qué hace.`);
    }
    if (!r) return;
    const m = r.m, mas = (x, n = 1) => { m[x] = (m[x] || 0) + n; };
    mas('resp'); if (ref) mas('ref');
    if (ref && ['RV', 'IV', 'DRL'].includes(p)) mas('ref' + p);
    if (ref && p === 'RF' && k.n >= 10) mas('refAlta');
    if (ref && p === 'RP') m.tope = Math.max(m.tope || 0, k.razonP);
    if (p === 'RUI') mas('mudas'); if (p === 'EVI') mas('evitadas'); if (p === 'AUTO') mas('picos'); if (p === 'CONC') mas('elecciones');
    if (k.golpeModo) mas('golpes'); else if (m.golpes >= 10) mas('trasGolpe');
  }
  corre(k, v) { this.apunta(k, 'vueltas', v); }
  traga(k) { if (['IF', 'IV', 'TF'].includes(k.programa)) this.apunta(k, 'tragos'); }
  canica(k, bien) { this.apunta(k, bien ? 'canicas' : 'derivas'); if (!bien && !this.derivo) { this.derivo = true; this.anota(`${k.animal.nombre} tiene la canica en la boca y no la suelta. La está mordiendo.`); } }
  // El sensor ha visto lo que esperaba y el comedero ha contestado.
  sensor(k, x, ref) { this.stats.respuestas++; if (ref) { this.stats.reforzadas++; if (x !== 'palanca' && x !== 'acercarse') this.apunta(k, 'solas'); } }
  // El primer movimiento que aprende una rata saca el sensor a la tienda. Los demás los ve el mismo.
  aprendido(k, x) {
    const nuevo = !this.ensenado[x], sensor = J.MOVS[x].sensor; this.ensenado[x] = true;
    if (nuevo) this.anota(`${k.animal.nombre} ya sabe ${x === 'acercarse' && !k.ap.palanca ? 'acercarse al comedero' : J.CONDUCTAS[k.especie][x === 'patas' ? 'asear' : x].replace('jugar con', 'llevar')}.${!sensor ? '' : this.cajas.some((c) => c.ap.sensor) ? ' El sensor ya puede enseñarlo y premiarlo.' : this.hay(J.aparato('sensor'), k) ? ' En la Tienda hay un sensor que puede enseñarlo y premiarlo sin ti.' : ''}`);
  }

  // Lo aprendido se va si deja de haber comida, y vuelve mucho antes que la primera vez.
  olvida(k, x) { this.anota(`${k.animal.nombre} ${x === 'palanca' ? 'casi ha dejado de' : 'se está olvidando de'} ${J.CONDUCTAS[k.especie][x === 'patas' ? 'asear' : x]}. Hace rato que no le cae comida por hacerlo.`); }
  reaprende(k, x, n) {
    this.anota(`${k.animal.nombre} vuelve a ${J.CONDUCTAS[k.especie][x === 'patas' ? 'asear' : x]}${n ? ` tras ${n} bolitas${k.primera > n ? `. La primera vez hicieron falta ${k.primera}` : ''}` : ', y mucho antes que la primera vez'}.`);
    if (x === 'palanca') { const r = this.apunta(k, 'vuelta'); if (r) Object.assign(r.m, { antes: k.primera, ahora: n }); }
  }

  paso(dt) {
    this.t += dt;
    this.guarda(((this.ap.prensa || 0) * dt) / 6);
    if (this.fabrica > 0 && (this.fabrica -= dt) <= 0) { this.fabrica = 0; this.guarda(this.tanda); this.stats.prensadas += this.tanda; this.oye('tanda', this.tanda); }
    for (const k of this.cajas) { k.paso(dt); k.clon?.paso(dt); }
    if ((this.segundo += dt) >= 0.5) { this.avanza(this.segundo); this.segundo = 0; }
  }
  get tolva() { return 60 + (this.ap.tolva || 0) * 60; }
  guarda(n) { this.bolitas = Math.max(this.bolitas, Math.min(this.tolva, this.bolitas + n)); }
  // Fabricar a mano: cuántas salen por tanda y cuántos segundos te ocupa las manos.
  get tanda() { return 6 + (this.ap.molde || 0) * 6; }
  get tarda() { return [3, 2.2, 1.6, 1][this.ap.rodillo || 0]; }

  // ================= Acciones del jugador =================
  clic() { const i = Math.floor(this.t / 30); this.clics[i] = (this.clics[i] || 0) + 1; }   // para tu propia curva, al final
  darBolita() {
    const k = this.caja; if (k.deControl) return { tipo: 'espera', txt: 'A la rata de control no se le da comida. Si no, ya no serviría para comparar.' };
    if (this.fabrica > 0) return { tipo: 'ocupado', txt: 'Tienes las manos en la masa.' };
    if (this.bolitas < 1) return { tipo: 'mal', txt: 'No quedan bolitas. Fabrica más.' };
    if (k.come) return { tipo: 'espera', txt: 'Todavía está con la otra. Espera a que se la coma.' };
    this.bolitas--; this.stats.entregadas++; this.stats.manuales++;
    const r = k.aMano();
    if (r.que === 'palanca' && k.t - k.tocada < 3) { this.stats.reforzadas++; this.apunta(k, 'ref'); }
    if (r.que === 'cara') this.apunta(k, 'cara');
    if (r.que === 'fallo') this.stats.fallos++;
    return r;
  }
  prensar() { if (this.fabrica > 0 || this.bolitas >= this.tolva) return false; this.fabrica = this.tarda; return true; }
  desatascar(k = this.caja) { k.atasco = false; k.desdeRef = 0; }
  mira(i) { this.mirando = (i + this.cajas.length) % this.cajas.length; }
  programas(k = this.caja) { return Object.keys(J.PROGRAMAS).filter((id) => { const g = J.PROGRAMAS[id]; return (!g.desc || this.desc[g.desc]) && (!g.solo || g.solo === k.especie) && (k.fuente === 'palanca' || ['EXT', 'RFC', 'IF', 'RF', 'IV', 'RV'].includes(id)); }); }

  // ================= Tienda =================
  precioPieza(a) { return this.cajas.some((k) => k.ap[a.id]) || a.juego.paga ? a.juego.coste() : 0; }
  // El sensor aparece cuando alguna rata ya sabe hacer algo que pueda ver, y no sirve sin comedero.
  hay(a, k = this.caja) { return this.cumple(a.juego.req) && (!a.juego.sabe || a.juego.sabe.some((x) => this.ensenado[x])) && (!a.juego.pide || !!k.ap[a.juego.pide]); }
  compraPara(k, id) {
    const a = J.aparato(id), p = this.precioPieza(a); if (k.deControl || k.ap[id] || this.dinero < p || !this.hay(a, k) || (a.solo && a.solo !== k.especie)) return false;
    this.cobra(-p, 'gastos', a.nombre); k.ap[id] = 1; if (id === 'comedero') k.ponPrograma('RFC');  return true;
  }
  enVenta() {
    const k = this.caja;
    return J.APARATOS.filter((a) => a.juego && this.hay(a, k)).map((a) => {
      if (a.para === 'caja') return k.deControl || (a.solo && a.solo !== k.especie) || k.ap[a.id] ? null : { id: a.id, a, precio: this.precioPieza(a) };
      const n = a.id === 'cajaControl' ? +!!this.control : a.id === 'caja' ? this.de('rata').length : a.id === 'cajaPaloma' ? this.de('paloma').length : this.ap[a.id] || 0;
      const max = a.id === 'caja' && !this.desc.bateria ? 4 : a.juego.max;
      return n < max ? { id: a.id, a, tengo: n, precio: a.juego.coste(n) } : null;
    }).filter(Boolean);
  }
  comprar(id) {
    const v = this.enVenta().find((x) => x.id === id); if (!v || this.dinero < v.precio) return false;
    if (v.a.para === 'caja') return this.compraPara(this.caja, id);
    this.cobra(-v.precio, 'gastos', v.a.nombre);
    if (id === 'cajaControl') this.nuevoControl();
    else if (id === 'caja' || id === 'cajaPaloma') this.nuevaCaja(id === 'caja' ? 'rata' : 'paloma');
    else { this.ap[id] = (this.ap[id] || 0) + 1; this.anota(`Instalado: ${v.a.nombre.toLowerCase()}.`); }
    return true;
  }
  animalNuevo(especie) { return J.nuevoAnimal(especie, (this.ap.cria || 0) * 1.6, this.cajas.map((k) => k.animal.nombre)); }
  nuevaCaja(especie) {
    const k = new J.Caja(this, this.cajas.length, especie, this.animalNuevo(especie));
    this.cajas.push(k); this.estrena(k); this.anota(`Llega ${k.animal.nombre}. ${J.cuantoAprende(J.aprende(k.animal, this))}. ${k.rasgo.txt}`);
    return k;
  }
  nuevoControl() {
    // Del montón y con una velocidad normal: una aplicada aprieta el doble que las demás sin que nadie le enseñe, y engañaría al comparar.
    const k = new J.Caja(this, this.cajas.length, 'rata', { ...this.animalNuevo('rata'), rasgo: 'normal', aprende: 1 }); k.deControl = true; k.libro = {}; k.ponPrograma('EXT'); k.repasa(); this.cajas.push(k);
    this.anota(`Llega ${k.animal.nombre}, la rata de control. Nunca le caerá comida por apretar la palanca: sirve para compararla con las demás.`); this.colocaControl(); return k;
  }
  estrena(k) { k.ponPrograma(k.ap.comedero ? 'RFC' : 'EXT'); if (this.ap.auto) k.yaVa(); }
  // Si no te llega, gratis: moldear a una nueva da dinero, así que nunca te quedas sin forma de ganarlo.
  get precioBaja() { return this.dinero < 15 ? 0 : 15; }
  // Con una sola rata, solo se ofrece cuando no te llega para nada y a ella ya no le queda ninguna barra que pague.
  ofreceCambio(k = this.caja) { return !k.deControl && (this.trabajan.length > 1 || (!!this.desc.moldeamiento && !this.precioBaja && k.saberes().every((x) => x.sabe || J.MOVS[x.x].imposible || J.MOVS[x.x].oculto || (x.x === 'palanca' && !k.ap.palanca)))); }
  darDeBaja() {
    const p = this.precioBaja, k = this.caja; if (k.deControl || this.dinero < p) return false;
    const antes = k.animal.nombre; this.cobra(-p, 'gastos', 'Cambiar de rata'); this.stats.bajas++;
    k.acoge(this.animalNuevo(k.especie)); this.estrena(k); if (k.clon) this.clona(k);
    this.anota(`${antes} vuelve al criadero. En su lugar llega ${k.animal.nombre}: ${J.cuantoAprende(J.aprende(k.animal, this)).toLowerCase()}.`); return true;
  }

  // Qué conviene hacer ahora. ir = investigación que se abre al tocarlo; arbol = abrir el árbol
  objetivo() {
    const k0 = this.cajas[0], lista = this.marcha.find((r) => this.lista(r));
    if (lista) return { txt: `Ya puedes publicar «${J.inv(lista.id).nombre}».`, ir: lista.id, bien: true };
    if (this.fin) return { txt: 'No queda nada por publicar. Lo demás es costumbre.' };
    if (this.run('moldeamiento')) { const v = this.avance(this.run('moldeamiento')); return { txt: `${v.a ? 'Ya se acerca. Ahora da la bolita solo cuando esté justo delante del comedero.' : 'Enseña a la rata a acercarse al comedero. Da la bolita cuando pise la zona marcada.'}`, a: k0.sabe.acercarse ? 1 : (k0.grado('acercarse') + (k0.sub.acercarse || 0)) / 2, b: 1, ir: 'moldeamiento' }; }
    if (!k0.ap.palanca) { const c = J.aparato('palanca').juego.coste(); return { txt: this.dinero >= c ? 'Ya puedes comprar la palanca. Abre todo lo demás.' : `Reúne ${c} $ para la palanca. Cada barra que llenas da dinero.`, tienda: true, bien: this.dinero >= c }; }
    if (this.run('efecto') && k0.pideCerca) return { txt: 'La rata no sabe para qué sirve la palanca. Da la bolita cuando pise la zona marcada.', a: (k0.grado('acercarse') + (k0.sub.acercarse || 0)) / 2, b: 1, ir: 'efecto' };
    if (this.run('efecto')) { const v = this.avance(this.run('efecto')); return { txt: `Da la bolita justo cuando la rata apriete la palanca: ${v.a} de ${v.b}.`, a: v.total, b: 1, ir: 'efecto' }; }
    if (this.desc.efecto && !this.control) { const c = J.aparato('cajaControl').juego.coste(); return { txt: this.dinero >= c ? 'Ya puedes comprar la caja de control. Hace falta para las demás investigaciones.' : `Reúne ${c} $ para la caja de control. Hace falta para las demás investigaciones.`, tienda: true, bien: this.dinero >= c }; }
    if (this.trabajan.length === 1 && !k0.ap.comedero && this.hay(J.aparato('comedero'), k0)) { const c = J.aparato('comedero').juego.coste(); return { txt: this.dinero >= c ? 'Ya puedes comprar el comedero automático. Dará la bolita por ti cuando la rata apriete la palanca.' : `Reúne ${c} $ para el comedero automático: dará la bolita por ti cuando la rata apriete la palanca.`, tienda: true, bien: this.dinero >= c }; }
    if (this.bolitas < 6 && !this.ap.prensa) return { txt: 'Se acaban las bolitas. Fabrica más, o la rata dejará de apretar la palanca.', mal: true };
    const libres = this.libres(), ociosas = this.trabajan.filter((k) => !this.runDe(k) && libres.some((d) => d.juego.sinCajas || this.especieDe(d) === k.especie));
    for (const r of this.marcha) {
      const d = J.inv(r.id); if (d.juego.sinCajas) continue;
      if (!r.cajas.length) return { txt: `«${d.nombre}» está parada: no tiene ninguna caja.`, ir: r.id, mal: true };
      const k = r.cajas.map((i) => this.cajas[i]).find((x) => this.falta(r, x)); if (k && !r.ok) return { txt: `«${d.nombre}». A ${k.animal.nombre} le falta ${this.falta(r, k)}.`, ir: r.id, caja: k.i };
    }
    if (libres.length && (ociosas.length || !this.marcha.length)) return { txt: libres.length === 1 ? `Puedes empezar «${libres[0].nombre}».` : `Hay ${libres.length} investigaciones por empezar. Míralas en el árbol.`, arbol: true };
    const r = this.marcha.map((x) => [x, this.avance(x)]).filter(([x]) => x.vel || !J.inv(x.id).juego.min).sort((a, b) => a[1].quedan - b[1].quedan)[0];
    if (!r) return { txt: 'Compra otra caja o pasa alguna rata a otra investigación.', arbol: true };
    const [x, v] = r; return { txt: v.tiempo < 1 ? `Observando «${J.inv(x.id).nombre}». Quedan unos ${J.tiempo(v.quedan)}.` : `«${J.inv(x.id).nombre}»: ${v.b > 1 ? `${v.a} de ${v.b}${v.de[0] === '%' ? '' : ' '}${v.de}` : `falta ${v.de}`}.`, a: v.total, b: 1, ir: x.id };
  }

  // ================= Atajos para probar: salta a una fase =================
  salta(fase) {
    this.nueva(); this.suelta(this.caja); this.marcha = [];
    const hechas = { mesa: ['moldeamiento', 'efecto', 'registro', 'otras'] };
    hechas.bateria = [...hechas.mesa, 'aseo', 'extincion', 'reaprender', 'intervalo', 'control', 'click', 'razon', 'gratis', 'variables', 'bateria'];
    hechas.palomar = [...hechas.bateria, 'castigo', 'discriminacion', 'supersticion', 'drl', 'razonprog', 'polidipsia', 'herencia', 'cadena', 'palomar'];
    hechas.final = J.INVESTIGACIONES.filter((d) => d.juego && d.id !== 'espejo').map((d) => d.id);
    for (const id of hechas[fase]) this.desc[id] = true;
    Object.assign(this.ensenado, { palanca: true, erguir: true, girar: true }); this.atascos = 1;
    const n = { mesa: 2, bateria: 5, palomar: 8, final: 12 }[fase], tarde = fase === 'palomar' || fase === 'final';
    Object.assign(this.ap, { prensa: { mesa: 0, bateria: 4, palomar: 6, final: 8 }[fase], tolva: { mesa: 1, bateria: 3, palomar: 4, final: 5 }[fase], molde: { mesa: 0, bateria: 1, palomar: 2, final: 3 }[fase], rodillo: fase === 'mesa' ? 0 : 2, ...(fase !== 'mesa' ? { taller: 1, clicker: 1 } : {}), ...(tarde ? { cria: 1 } : {}), ...(fase === 'final' ? { enriquecida: 1, auto: 1 } : {}) });
    while (this.cajas.length < n) this.nuevaCaja('rata');
    if (tarde) for (let i = 0; i < (fase === 'final' ? 4 : 2); i++) this.nuevaCaja('paloma');
    const pr = { mesa: ['RFC', 'RFC'], bateria: ['RV', 'RF', 'IV', 'IF'], palomar: ['RV', 'IV', 'IF', 'RF', 'DRL'], final: ['RV', 'IV', 'RF', 'RP', 'DRL', 'IF'] }[fase];
    this.cajas.forEach((k, i) => {
      k.ap.palanca = k.ap.comedero = 1; if (tarde && i % 2) k.ap.insonora = 1;
      if (k.especie === 'rata' && fase !== 'mesa') for (const [a, m, x] of [['luz', 3, 0], ['bebedero', 5, 4], ...(fase === 'final' ? [['rueda', 4, 1], ['canica', 6, 2]] : [])]) if (i % m === x) k.ap[a] = 1;
      k.ponPrograma(pr[i % pr.length]); if (k.especie === 'paloma') k.ponPrograma(['RV', 'IV'][i % 2]);
      Object.assign(k, { fuerza: 0.85, pico: 0.85, habitual: 5, sabe: { palanca: true }, paciencia: 0.8 }); k.yaVa(); k.repasa();
    });
    this.nuevoControl();
    Object.assign(this, { dinero: { mesa: 90, bateria: 220, palomar: 320, final: 400 }[fase], bolitas: this.tolva, diario: [], mirando: 0 });
    Object.assign(this.stats, { manuales: 60, reforzadas: 200, respuestas: 500, entregadas: 300 }); this.anota('Has saltado a esta fase para probarla. La partida anterior se ha borrado.');
  }

  // ================= Guardado =================
  // Se guarda en el navegador de cada persona. No se apunta dónde estaba cada animal: al volver, cada uno
  // empieza en un sitio cualquiera de su caja. Al cerrar, todo se para.
  guardar() {
    try {
      const f = ['dinero', 'cuentas', 'sumas', 'bolitas', 't', 'ap', 'desc', 'ensenado', 'marcha', 'stats', 'diario', 'atascos', 'derivo', 'clics', 'fin', 'mirando'], g = { v: 8 };
      for (const x of f) g[x] = this[x];
      // El reloj de la caja no se guarda: se apunta cuánto hace de cada cosa.
      const hace = (k, t) => Math.round((k.t - t) * 10) / 10, caja = (k) => {
        const o = Object.fromEntries(J.CAMPOS.map((x) => [x, k[x]])), L = k.larga, B = k.libro;
        if (L) o.larga = { paso: L.paso, edad: hace(k, L.desde), n: L.n, r: L.r }; if (B?.n) o.libro = { paso: B.paso, edad: hace(k, B.desde), n: B.n }; if (k.nace !== undefined) o.nace = hace(k, k.nace);
        if (k.cambios.length) o.cambios = k.cambios.map(([t, ...x]) => [t < -1e8 ? null : hace(k, t), ...x]); if (k.clon) o.clon = caja(k.clon); return o;
      };
      g.cajas = this.cajas.map(caja);
      localStorage.setItem(this.clave, JSON.stringify(g)); this.guardada = Date.now();
    } catch { this.guardada = null; /* sin almacenamiento: se juega igual */ }
  }
  // Copias que guarda el jugador, aparte de la que se guarda sola.
  copia(n) { try { return JSON.parse(localStorage.getItem(`skinner-hueco-${n}`)); } catch { return null; } }
  copiaEn(n) {
    this.guardar(); if (!this.guardada) return false;
    try { localStorage.setItem(`skinner-hueco-${n}`, JSON.stringify({ fecha: Date.now(), t: this.t, dinero: this.dinero, publicadas: Object.keys(this.desc).length, cajas: this.cajas.length, partida: JSON.parse(localStorage.getItem(this.clave)) })); return true; } catch { return false; }
  }
  // Si la copia no se puede leer, se queda la partida que había.
  recupera(n) {
    const g = this.copia(n); if (!g?.partida) return false; this.guardar();
    try {
      const antes = localStorage.getItem(this.clave); localStorage.setItem(this.clave, JSON.stringify(g.partida)); this.nueva(); if (this.cargar()) return true;
      localStorage.setItem(this.clave, antes); this.nueva(); this.cargar();
    } catch { /* sin sitio */ }
    return false;
  }
  cargar() {
    try {
      const g = JSON.parse(localStorage.getItem(this.clave)); if (!g) return false;
      const { cajas, stats, v, ...resto } = g;
      // Antes la máquina daba el doble y traía la tolva: se cambia por lo equivalente de ahora.
      if (!v) { const n = resto.ap.prensa || 0; Object.assign(resto.ap, { prensa: n * 2, tolva: n + 1 }); }
      Object.assign(this, resto); Object.assign(this.stats, stats);
      // Antes había un sensor por movimiento. Ahora uno los ve todos: si una caja tenía los dos, se devuelve lo que costó el segundo.
      let junta = false; for (const d of cajas) { const { sensorAlto, sensorGiro, ...ap } = d.ap; if (!sensorAlto && !sensorGiro) continue; d.ap = { ...ap, sensor: 1 }; junta = true; if (sensorAlto && sensorGiro) this.cobra(35, 'gastos', 'Devolución del segundo sensor'); }
      if (junta) this.anota('Los sensores ahora son uno solo, y ve todos los movimientos.');
      // Hasta la 3 se elegía qué moldear y el comedero se podía apagar mientras tanto: si se quedó apagado, se enciende.
      const abre = (k, d) => {
        const { moldeo, vuelveA, racha, larga, libro, cambios, clon, nace, ...lo } = d; Object.assign(k, lo); if (larga) k.larga = { paso: larga.paso, desde: -larga.edad, n: larga.n, r: larga.r }; if (libro) k.libro = { paso: libro.paso, desde: -libro.edad, n: libro.n };
        // Hasta la 6 la curva solo contaba la palanca.
        k.cambios = cambios ? cambios.map(([t, ...x]) => [t === null ? -1e9 : -t, ...x]) : larga ? [[-1e9, 'palanca', 0, '', 0, '', 0]] : []; if (nace !== undefined) k.nace = -nace; return vuelveA;
      };
      this.cajas = cajas.map((d, i) => { const k = new J.Caja(this, i, d.especie, d.animal), vuelveA = abre(k, d); if (d.clon) { k.clon = this.nuevoClon(i, d.especie, d.animal); abre(k.clon, d.clon); k.clon.repasa(); } if (vuelveA && k.programa === 'EXT') k.programa = vuelveA; k.repasa(); return k; });
      // Hasta la 4 bastaba con media barra para participar: lo que ya estaba en marcha sigue contando.
      if ((v || 0) < 5) for (const r of this.marcha) { for (const i in r.alta) if (r.alta[i] > 0.5) r.alta[i] = Math.max(r.alta[i], J.LLENA.palanca); for (const i of r.cajas) if (this.cajas[i]?.fuerza >= 0.35) this.cajas[i].sabe.palanca = true; }
      // Hasta la 5 el control era una rata cualquiera y era opcional. Ahora es una caja aparte: si ya ibas por delante, te la pone el departamento.
      if ((v || 0) < 6) {
        for (const r of this.marcha) { if (r.control !== null && r.control !== undefined) this.cajas[r.control]?.ponPrograma('RFC'); delete r.control; }
        if (!this.control && (Object.keys(this.desc).length > 2 || this.marcha.some((r) => this.faltaControl(J.inv(r.id))))) this.nuevoControl();
      }
      // Hasta la 6 la de control tenía un carácter al azar y solo apuntaba la palanca.
      if ((v || 0) < 7 && this.control) { const k = this.control, L = k.larga; Object.assign(k.animal, { rasgo: 'normal', aprende: 1 }); if (L && !k.libro?.n) k.libro = { paso: L.paso, desde: L.desde, n: { palanca0: Object.fromEntries(L.n.map((n, i) => [i, n]).filter((x) => x[1])) } }; k.libro ||= {}; }
      if (this.control) this.control.libro ||= {};
      // Hasta la 7 una de control valía para todas a la vez: ahora va a la primera que tengas en marcha, y se puede mover.
      if ((v || 0) < 8) this.colocaControl();
      if ((v || 0) < 4) for (const k of this.cajas) for (const x in k.sabe) if (k.sabe[x] && J.MOVS[x]) this.ensenado[x] = true;
      this.mirando = J.limita(this.mirando || 0, 0, this.cajas.length - 1); return true;
    } catch (e) {
      // Si no se puede leer, se empieza de cero, pero la que había se guarda aparte por si se puede recuperar.
      J.fallo?.(e, 'al cargar la partida'); try { localStorage.setItem(this.clave + '-rota', localStorage.getItem(this.clave)); } catch { /* sin sitio */ }
      this.nueva(); return false;
    }
  }
};
