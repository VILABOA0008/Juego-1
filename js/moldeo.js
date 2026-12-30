// Animales (carácter y aprendizaje) y tareas de moldeamiento.

// ---- Carácter. Cada número multiplica algo de la simulación (1 = normal) ----
J.RASGOS = {
  aplicada: { nombre: 'Aplicada', txt: 'Va a lo suyo y se distrae poco.', explora: 0.6 },
  curiosa: { nombre: 'Curiosa', txt: 'Lo explora todo. A cambio, distingue las señales mucho antes.', explora: 1.4, discr: 1.8 },
  golosa: { nombre: 'Golosa', txt: 'Tarda en hartarse de comida.', hambre: 2.4 },
  terca: { nombre: 'Terca', txt: 'Cuando deja de haber comida, tarda el doble en rendirse.', terca: 2 },
  nerviosa: { nombre: 'Nerviosa', txt: 'Corre más que nadie y también se asusta más.', paso: 1.35, susto: 1.5 },
  limpia: { nombre: 'Presumida', txt: 'Se acicala a la menor ocasión.', asea: 3 },
  dormilona: { nombre: 'Dormilona', txt: 'Hace pausas largas. Fácil de observar, lenta de resultados.', pausa: 1 },
};
J.NOMBRES = {
  rata: ['Plinio', 'Ada', 'Berta', 'Copérnico', 'Migas', 'Doña Rosa', 'Tesla', 'Pipa', 'El Decano', 'Olmo', 'Rita', 'Bruno', 'Nube', 'Kepler', 'Trufa', 'Hipatia',
    'Chispa', 'Gauss', 'Lola', 'Tornillo', 'Curie', 'Número 23', 'Última', 'Avena', 'Morse', 'Pelusa', 'Franklin', 'Canela', 'Newton', 'Remolacha', 'Sor Juana', 'Tuerca', 'Mendel', 'Bigotes', 'Lunes', 'Noether'],
  paloma: ['Orcón', 'Pinta', 'Coronel', 'Blanca', 'Telegrama', 'Doña Paz', 'Almirante', 'Tila', 'Zurita', 'Correo', 'Cúpula', 'Migajas'],
};
J.nuevoAnimal = (especie, cria = 0, usados = []) => {
  const libres = J.NOMBRES[especie].filter((n) => !usados.includes(n)), l = libres.length ? libres : J.NOMBRES[especie], ids = Object.keys(J.RASGOS);
  const g = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;          // entre -1 y 1, casi siempre cerca de 0
  return {
    nombre: l[Math.floor(Math.random() * l.length)], rasgo: ids[Math.floor(Math.random() * ids.length)], pelo: Math.floor(Math.random() * 3),
    aprende: J.limita(0.92 + cria * 0.09 + g * 0.5, 0.45 + cria * 0.09, 1.7),
  };
};
// Cooper y Zubek (1958): el ambiente enriquecido ayudó a las torpes y casi nada a las listas.
J.aprende = (animal, lab) => (lab.ap.enriquecida && animal.aprende < 1 ? J.mezcla(animal.aprende, 1, 0.8) : animal.aprende);
J.cuantoAprende = (v) => (v < 0.78 ? 'Aprende despacio' : v < 1.15 ? 'Aprende bien' : 'Aprende rápido');

// ---- Moldeamiento: se premia cada paso en la buena dirección ----
// si(k) dice si el animal está cumpliendo ahora el paso. "radio" pinta una zona en el suelo.
// casi(k): se le parece pero no llega, y "pero" dice por qué. Una bolita ahí ni suma ni resta.
// Cada paso tiene que distinguirse a la vista y en el texto que dice qué hace el animal.
J.ALZA = { patas: 0.38, pie: 0.8, arriba: 1.2 };       // a partir de qué altura cuenta cada postura
J.GIRO = [1.1, 2.9, 5.6];                                // radianes: un poco, media vuelta, entera
{
  const lejos = (k) => Math.hypot(k.rata.x - J.SITIOS.palanca.x, k.rata.y - J.SITIOS.palanca.y);
  const libre = (k) => k.accion?.tipo !== 'comer' && k.t - k.comio > 0.9;
  const zona = (txt, radio) => ({ txt, radio, si: (k) => libre(k) && lejos(k) < radio, casi: (k) => libre(k) && lejos(k) < radio * 1.3, pero: 'se ha quedado al borde de la zona' });
  const gira = (txt, rad, pero) => ({ txt, pero, si: (k) => k.accion?.tipo === 'girar' && k.accion.giro >= rad, casi: (k) => k.accion?.tipo === 'girar' });
  const pie = (txt, alza, pero) => ({ txt, pero, si: (k) => k.accion?.tipo === 'erguir' && k.rata.alza > alza, casi: (k) => ['erguir', 'asear'].includes(k.accion?.tipo) });
  const canica = (txt, n) => ({ txt, pero: 'se ha quedado a medias', si: (k) => k.accion?.tipo === 'canica' && (k.accion.hecho >= n || (n === 1 && k.accion.fase > 0.25)), casi: (k) => k.accion?.tipo === 'canica' && k.accion.llego });
  J.TAREAS = {
    acercarse: {
      nombre: { rata: 'Acercarse a la palanca', paloma: 'Acercarse al disco' }, habito: 'acercarse', pide: 'palanca',
      pasos: [zona('que entre en la zona marcada', 2.2), zona('que se acerque más', 1.5), zona('que se quede justo delante', 0.85),
        { txt: { rata: 'que apriete la palanca', paloma: 'que pique el disco' }, si: (k) => k.t - k.tocada < 0.25, casi: (k) => libre(k) && lejos(k) < 0.85, pero: { rata: 'está al lado, pero no la ha apretado', paloma: 'está al lado, pero no lo ha picado' } }],
      fin: 'Ya sabe para qué sirve. Ahora, bolita cada vez que apriete.',
    },
    erguir: { nombre: { rata: 'Ponerse de pie' }, habito: 'erguir', req: 'efecto', pasos: [pie('que levante las patas', J.ALZA.patas, 'apenas las ha levantado'), pie('que se ponga de pie', J.ALZA.pie, 'solo ha levantado las patas'), pie('que se estire hasta arriba', J.ALZA.arriba, 'se ha puesto de pie, pero no se ha estirado')], fin: 'De pie y estirada, cuando tú quieres.' },
    girar: { nombre: { rata: 'Dar vueltas', paloma: 'Dar vueltas' }, habito: 'girar', req: 'efecto', pasos: [gira('que gire un poco', J.GIRO[0], 'apenas ha girado'), gira('que dé media vuelta', J.GIRO[1], 'no ha llegado a media vuelta'), gira('que dé la vuelta entera', J.GIRO[2], 'no ha dado la vuelta entera')], fin: 'Una vuelta completa, a cambio de casi nada.' },
    cara: {
      nombre: { rata: 'Lavarse la cara' }, habito: 'patas', req: 'otras', imposible: true,
      pasos: [{ txt: 'que se lave la cara (con las patas en el hocico)', si: (k) => k.accion?.tipo === 'asear' && k.accion.parte === 'cara' && k.rata.alza > 0.25, casi: (k) => k.accion?.tipo === 'asear', pero: 'se estaba lavando otra cosa' }],
    },
    canica: { nombre: { rata: 'Llevar la canica' }, habito: 'canica', req: 'bateria', pide: 'canica', pasos: [canica('que tire de la cuerda', 1), canica('que coja la canica', 2), canica('que la lleve hasta el tubo', 3), canica('que la suelte dentro', 4)], fin: 'Cuerda, canica, tubo. La secuencia entera.' },
  };
}
J.MARGEN = 1.2;                       // segundos que tienes para dar la bolita después de que lo haga
J.ACIERTOS = 3;                       // bolitas que hacen falta en cada paso
J.texto = (v, especie) => (typeof v === 'string' ? v : v[especie]);
