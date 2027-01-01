// Animales (carácter y aprendizaje) y movimientos que se les pueden enseñar.

// ---- Carácter. Cada número multiplica algo de la simulación (1 = normal) ----
J.RASGOS = {
  aplicada: { nombre: 'Aplicada', txt: 'Va a lo suyo y se distrae poco.', explora: 0.6 },
  curiosa: { nombre: 'Curiosa', txt: 'Lo explora todo. A cambio, distingue las señales mucho antes.', explora: 1.4, discr: 1.8 },
  golosa: { nombre: 'Golosa', txt: 'Tarda en hartarse de comida.', hambre: 2.4 },
  terca: { nombre: 'Terca', txt: 'Cuando deja de haber comida, tarda el doble en rendirse.', terca: 2 },
  nerviosa: { nombre: 'Nerviosa', txt: 'Corre más que nadie y también se asusta más.', paso: 1.35, susto: 1.5 },
  limpia: { nombre: 'Presumida', txt: 'Se acicala a la menor ocasión.', asea: 3 },
  normal: { nombre: 'Del montón', txt: 'Ni muy activa ni muy parada: sirve para comparar.' },        // solo la de control
  dormilona: { nombre: 'Dormilona', txt: 'Hace pausas largas. Fácil de observar, lenta de resultados.', pausa: 1 },
};
J.NOMBRES = {
  rata: ['Plinio', 'Ada', 'Berta', 'Copérnico', 'Migas', 'Doña Rosa', 'Tesla', 'Pipa', 'El Decano', 'Olmo', 'Rita', 'Bruno', 'Nube', 'Kepler', 'Trufa', 'Hipatia',
    'Chispa', 'Gauss', 'Lola', 'Tornillo', 'Curie', 'Número 23', 'Última', 'Avena', 'Morse', 'Pelusa', 'Franklin', 'Canela', 'Newton', 'Remolacha', 'Sor Juana', 'Tuerca', 'Mendel', 'Bigotes', 'Lunes', 'Noether'],
  paloma: ['Orcón', 'Pinta', 'Coronel', 'Blanca', 'Telegrama', 'Doña Paz', 'Almirante', 'Tila', 'Zurita', 'Correo', 'Cúpula', 'Migajas'],
};
J.nuevoAnimal = (especie, cria = 0, usados = []) => {
  const libres = J.NOMBRES[especie].filter((n) => !usados.includes(n)), l = libres.length ? libres : J.NOMBRES[especie], ids = Object.keys(J.RASGOS).filter((x) => x !== 'normal');
  const g = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;          // entre -1 y 1, casi siempre cerca de 0
  return {
    nombre: l[Math.floor(Math.random() * l.length)], rasgo: ids[Math.floor(Math.random() * ids.length)], pelo: Math.floor(Math.random() * 3),
    aprende: J.limita(0.92 + cria * 0.09 + g * 0.5, 0.45 + cria * 0.09, 1.7),
  };
};
// Cooper y Zubek (1958): el ambiente enriquecido ayudó a las torpes y casi nada a las listas.
J.aprende = (animal, lab) => (lab.ap.enriquecida && animal.aprende < 1 ? J.mezcla(animal.aprende, 1, 0.8) : animal.aprende);
J.cuantoAprende = (v) => (v < 0.78 ? 'Aprende despacio' : v < 1.15 ? 'Aprende bien' : 'Aprende rápido');

// ---- Lo que se le puede enseñar ----
// No se elige nada: la bolita premia lo que estuviera haciendo. Cada movimiento tiene una barra. Al llenarse
// pasa al siguiente nivel, que pide algo más, y con el último lleno queda aprendido.
//   solo, pide, desc = especie, aparato e investigación que hacen falta para que salga;  sensor = lo ve el sensor de movimiento
J.ALZA = { patas: 0.38, pie: 0.8, arriba: 1.2 };       // a partir de qué altura cuenta cada postura
J.GIRO = [1, 2.7, 5.3];                                  // radianes: un poco, media vuelta, entera
J.MOVS = {
  // Ir a la palanca y apretarla es un solo aprendizaje con tres fases: una barra, que va pidiendo más. Por dentro son dos
  // eslabones de una cadena, cada uno con su fuerza (Skinner, 1938), y si uno se apaga, el otro se debilita (Thrailkill y Bouton, 2015 y 2016).
  // "parte" = no tiene barra propia, sale en la de ese otro movimiento.
  palanca: { niveles: [{ rata: 'Acercarse a la palanca', paloma: 'Acercarse al disco' }, 'Ponerse justo delante', { rata: 'Apretar la palanca', paloma: 'Picar el disco' }] },
  acercarse: { parte: 'palanca', niveles: [{ rata: 'Acercarse a la palanca', paloma: 'Acercarse al disco' }, 'Ponerse justo delante'] },
  erguir: { solo: 'rata', niveles: ['Levantar las patas', 'Ponerse de pie', 'Estirarse hasta arriba'], sensor: true },
  girar: { niveles: ['Girar un poco', 'Dar media vuelta', 'Dar la vuelta entera'], sensor: true },
  patas: { niveles: [{ rata: 'Lavarse', paloma: 'Atusarse las plumas' }], sensor: true },
  cara: { solo: 'rata', desc: 'otras', imposible: true, niveles: ['Lavarse la cara'] },
  canica: { solo: 'rata', pide: 'canica', niveles: ['Tirar de la cuerda', 'Coger la canica', 'Llevarla hasta el tubo', 'Soltarla dentro'] },
  olisquear: { niveles: [{ rata: 'Olisquear el suelo', paloma: 'Picotear el suelo' }], oculto: true },
};
J.nivelDe = (x, n, especie = 'rata') => { const v = J.MOVS[x].niveles[n]; return typeof v === 'string' ? v : v[especie]; };
J.entero = (x, especie) => J.nivelDe(x, J.MOVS[x].niveles.length - 1, especie);       // el movimiento completo
J.minus = (t) => t[0].toLowerCase() + t.slice(1);
J.MARGEN = 1.2;                       // segundos que tienes para dar la bolita después de que lo haga
J.SUBE = 0.3;                         // lo que llena la barra una bolita, en una rata normal
