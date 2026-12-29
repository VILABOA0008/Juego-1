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
{
  const lejos = (k) => Math.hypot(k.rata.x - J.SITIOS.palanca.x, k.rata.y - J.SITIOS.palanca.y);
  const zona = (txt, radio) => ({ txt, radio, si: (k) => k.accion?.tipo !== 'comer' && k.t - k.comio > 0.9 && lejos(k) < radio });
  const gira = (txt, rad) => ({ txt, si: (k) => k.accion?.tipo === 'girar' && k.accion.giro >= rad });
  const pie = (txt, alza, aguanta = 0) => ({ txt, si: (k) => k.accion?.tipo === 'erguir' && k.rata.alza > alza && k.accion.t > aguanta });
  const canica = (txt, n) => ({ txt, si: (k) => k.accion?.tipo === 'canica' && k.accion.hecho >= n });
  J.TAREAS = {
    acercarse: {
      nombre: { rata: 'Acercarse a la palanca', paloma: 'Acercarse al disco' }, habito: 'acercarse', pide: 'palanca',
      pasos: [zona('que entre en la zona marcada', 2.2), zona('que se acerque más', 1.5), zona('que se quede justo delante', 0.85),
        { txt: { rata: 'que apriete la palanca', paloma: 'que pique el disco' }, si: (k) => k.t - k.tocada < 0.25 }],
      fin: 'Ya sabe para qué sirve. A partir de aquí lo hará cada vez más.',
    },
    erguir: { nombre: { rata: 'Ponerse de pie' }, habito: 'erguir', req: 'efecto', premio: 25, pasos: [pie('que levante las patas de delante', 0.3), pie('que se ponga de pie del todo', 0.62), pie('que aguante de pie', 0.62, 1.1)], fin: 'De pie y cuando tú quieres.' },
    girar: { nombre: { rata: 'Dar vueltas', paloma: 'Dar vueltas' }, habito: 'girar', req: 'efecto', premio: 25, pasos: [gira('que gire un poco', 1.1), gira('que dé media vuelta', 2.9), gira('que dé la vuelta entera', 5.6)], fin: 'Una vuelta completa, a cambio de casi nada.' },
    cara: {
      nombre: { rata: 'Lavarse la cara' }, habito: 'patas', req: 'otras', imposible: true,
      pasos: [{ txt: 'que se lave la cara (con las patas en el hocico)', si: (k) => k.accion?.tipo === 'asear' && k.accion.parte === 'cara' && k.rata.alza > 0.6 }],
    },
    canica: { nombre: { rata: 'Llevar la canica' }, habito: 'canica', req: 'bateria', pide: 'canica', premio: 400, pasos: [canica('que tire de la cuerda', 1), canica('que coja la canica', 2), canica('que la lleve hasta el tubo', 3), canica('que la suelte dentro', 4)], fin: 'Cuerda, canica, tubo. La prensa pide fotos.' },
  };
}
J.ACIERTOS = 3;                       // bolitas que hacen falta en cada paso
J.texto = (v, especie) => (typeof v === 'string' ? v : v[especie]);
