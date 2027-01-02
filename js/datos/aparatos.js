// Aparatos. Los que tienen "juego" se compran, los "fijo" vienen de serie y el resto son ideas.
//   para: 'caja' = se monta caja a caja;  'lab' = vale para todo el laboratorio
//   coste(n) recibe cuántos tienes ya. El primero de cada aparato de caja es gratis: lo pone el departamento.
//   paga = se paga siempre, también el primero;  sabe = aparece cuando alguna rata ya hace uno de esos movimientos;  pide = aparato que tiene que llevar antes
//   fuentes = claves de fuentes.js;  sinFuente = por qué no hay ninguna
//   solo: 'rata' o 'paloma';  bolitas = sale en su propio apartado de la tienda
J.APARATOS = [
  // ---- De cada caja ----
  { id: 'palanca', para: 'caja', nombre: 'Palanca', epoca: 'Años 30', fuentes: ['skinner1938', 'skinner1956'], real: 'Una barra horizontal que la rata baja con las patas y que cierra un interruptor. Sustituyó al pasillo y es el gesto que todo el mundo asocia a la caja.',
    juego: { efecto: 'Algo que la rata puede apretar. Las cajas nuevas ya la traen puesta.', coste: () => 15, req: [], paga: true } },
  { id: 'comedero', para: 'caja', nombre: 'Comedero automático', epoca: 'Años 30', fuentes: ['skinner1956'], real: 'Skinner lo hizo con un disco de madera con agujeros en el borde: al girar, caía una ración por un embudo. A veces se atascaba.',
    juego: { efecto: 'Suelta una bolita cada vez que la rata aprieta la palanca, sin que hagas nada. Las cajas nuevas ya lo traen.', coste: () => 30, req: ['efecto'], paga: true } },
  { id: 'sensor', para: 'caja', nombre: 'Sensor de movimiento', epoca: '1987 en este contexto', fuentes: ['pear1987', 'critchfield1993', 'szostak1986'], real: 'Al principio hacía falta un aparato por movimiento: para saber si se estiraba, un sensor cerca del techo como el de las puertas del ascensor, que avisa cuando algo corta la luz; para las vueltas, un arnés con contador. En 1987 un ordenador siguió todo el rato la cabeza de una paloma y la fue premiando cada vez que se acercaba más a un punto. La moldeó sin que nadie mirara.',
    juego: { efecto: 'Uno solo ve todos los movimientos. Enseña a la rata a acercarse a la palanca sin ti, y el comedero puede premiar también lo que ya hayas enseñado a alguna: estirarse, dar la vuelta, lavarse. Se queda en la caja aunque cambies de animal. Enseña más despacio que tú.', coste: () => 35, req: ['efecto'], sabe: ['palanca', 'erguir', 'girar', 'patas'], pide: 'comedero', paga: true } },
  { id: 'registrador', para: 'caja', nombre: 'Registrador acumulativo', epoca: 'Años 30', fuentes: ['skinner1956'], real: 'Una pluma avanza un paso con cada respuesta sobre papel en movimiento. Antes se usaba el quimógrafo, un tambor con papel ahumado.',
    fijo: 'Viene de serie en las cajas con palanca y comedero automático. Solo apunta la palanca.' },
  { id: 'insonora', para: 'caja', nombre: 'Aislamiento acústico', epoca: 'Años 30', fuentes: ['skinner1956'], real: 'Una caja dentro de otra para que ningún ruido estropeara la sesión. La idea venía de Pavlov: controla las condiciones y verás orden.',
    juego: { efecto: 'El animal se distrae casi la mitad, y su caja da hasta un 10 % más de datos en las investigaciones.', coste: () => 25, req: ['extincion'] } },
  { id: 'luz', para: 'caja', nombre: 'Luz de señal', epoca: 'Años 30', fuentes: ['skinner1938'], real: 'Una bombilla pequeña sobre la palanca. Marca cuándo la respuesta tiene premio.',
    juego: { efecto: 'Permite «Solo con luz»: con la luz encendida se puede ganar comida, y con la luz apagada no.', coste: () => 25, req: ['click'] } },
  { id: 'pulsador', para: 'caja', solo: 'rata', nombre: 'Botón de hocico', epoca: 'Posterior', fuentes: ['schindler1993'], real: 'Un botón o hueco que la rata acciona con el morro. Las palomas usaban algo parecido: un disco que picoteaban.',
    idea: 'Una segunda respuesta en la misma caja, para ver a cuál se dedica. Es la «segunda palanca» que falta.' },
  { id: 'golpeador', para: 'caja', solo: 'rata', nombre: 'Palanca con golpe', epoca: '1938', fuentes: ['skinner1938'], real: 'Un martillo eléctrico doble que levantaba la palanca de golpe contra las patas. Skinner lo prefirió a la descarga porque el efecto era más constante.',
    juego: { efecto: 'Permite «Golpe al apretar»: la palanca golpea las patas de la rata cada vez que la aprieta. Sirve para estudiar el castigo.', coste: () => 30, req: ['control'] } },
  { id: 'altavoz', para: 'caja', solo: 'rata', nombre: 'Altavoz', epoca: 'Años 40', fuentes: ['estesskinner1941'], real: 'Tonos y zumbidos como señal. Es el aparato clave en los estudios de supresión condicionada.',
    juego: { efecto: 'Con el suelo electrificado, permite «Tono y descarga»: suena un tono y después llega una descarga.', coste: () => 30, req: ['castigo'] } },
  { id: 'rejilla', para: 'caja', solo: 'rata', nombre: 'Suelo electrificado', epoca: 'Años 30–60', fuentes: ['estesskinner1941', 'sidman1953'], real: 'Las varillas del suelo servían para dar descargas breves en los estudios de miedo y evitación.',
    juego: { efecto: 'Hace falta para estudiar el miedo y la evitación. Con el sensor, también castiga otros movimientos.', coste: () => 40, req: ['castigo'] } },
  { id: 'bebedero', para: 'caja', solo: 'rata', nombre: 'Bebedero', epoca: 'Años 60 en este contexto', fuentes: ['falk1961'], real: 'Un tubo con agua. Con comida intermitente al lado aparece la bebida excesiva que describió Falk.',
    juego: { efecto: 'Agua al lado de la comida. Si la comida llega cada cierto tiempo, pasa algo raro.', coste: () => 30, req: ['variables'] } },
  { id: 'rueda', para: 'caja', solo: 'rata', nombre: 'Rueda de actividad', epoca: 'Ya existía; 1958 en este contexto', fuentes: ['skinnermorse1958'], real: 'Mide cuánto corre la rata. Conectada al programa sirve igual que una palanca.',
    juego: { efecto: 'La rata corre a ratos y se cuentan las vueltas.', coste: () => 60, req: ['polidipsia'] } },
  { id: 'canica', para: 'caja', solo: 'rata', nombre: 'Cuerda, canica y tubo', epoca: '1938', fuentes: ['skinner1938'], real: 'El montaje de la exhibición más famosa: la rata tira de una cuerda, coge la canica y la echa en un tubo.',
    juego: { efecto: 'Cuatro pasos seguidos que se enseñan a mano: tirar de la cuerda, coger la canica, llevarla hasta el tubo y soltarla dentro.', coste: () => 60, req: ['bateria', 'otras'] } },
  { id: 'disco2', para: 'caja', solo: 'paloma', nombre: 'Segundo disco', epoca: 'Años 50–60', fuentes: ['herrnstein1961'], real: 'Dos opciones a la vez para estudiar cómo elige el animal.',
    juego: { efecto: 'Permite el programa «Dos discos»: uno da más comida que el otro, y la paloma elige dónde picar.', coste: () => 50, req: ['palomar'] } },

  // ---- De todo el laboratorio ----
  { id: 'caja', para: 'lab', nombre: 'Caja con rata', epoca: 'Años 30', fuentes: ['skinner1938', 'skinner1956'], real: 'La caja aislada para una sola rata. Lo de «caja de Skinner» se lo pusieron otros: él creía que fue Hull, y contaba que nunca la llamó así.',
    juego: { efecto: 'Trae palanca, comedero y una rata sin entrenar, con su propio carácter.', coste: (n) => 40 + 10 * n, req: ['registro'], max: 12 } },
  { id: 'cajaControl', para: 'lab', nombre: 'Caja de control', epoca: 'Años 30', fuentes: ['skinner1938'], real: 'Una rata a la que nunca le cae comida por apretar la palanca también la aprieta de vez en cuando. Skinner medía primero eso, y daba una cifra de unas diez veces por hora. Sin ese dato no se sabe cuánto ha cambiado la conducta.',
    juego: { efecto: 'Otra rata, a la que nunca le cae comida. Solo sirve para comparar: la llevas a una investigación y su curva sale junto a las de esas ratas. Hace falta tenerla para empezar casi todas.', coste: () => 15, req: ['efecto'], max: 1 } },
  { id: 'cajaPaloma', para: 'lab', nombre: 'Caja con paloma', epoca: 'Años 40', fuentes: ['brown1968', 'ferster1957'], real: 'Un disco en la pared a la altura del pico y una tolva con grano. Picar es rapidísimo, así que las curvas son mucho más empinadas.',
    juego: { efecto: 'Trae disco, comedero y una paloma sin entrenar. Pica el disco más deprisa de lo que una rata aprieta la palanca.', coste: (n) => 90 + 20 * n, req: ['palomar'], max: 4 } },
  { id: 'molde', para: 'lab', bolitas: true, nombre: 'Molde más grande', epoca: 'Años 30', fuentes: ['skinner1956'], real: 'Skinner hacía las bolitas a mano con una máquina de píldoras: una pasta de pienso, una docena por tanda y un día de secado. Laborioso, según su propio relato.',
    juego: { efecto: 'Seis bolitas más en cada tanda que fabricas a mano.', coste: (n) => [5, 12, 25, 45][n], req: ['moldeamiento'], max: 4 } },
  { id: 'rodillo', para: 'lab', bolitas: true, nombre: 'Rodillo de cortar', epoca: 'De farmacia', fuentes: ['skinner1956'], real: 'Las máquinas de píldoras tenían una tabla acanalada: la pasta se estiraba en un cilindro y se cortaba de una pasada.',
    juego: { efecto: 'Fabricas cada tanda en menos tiempo, y antes vuelves a tener las manos libres.', coste: (n) => [5, 12, 25][n], req: ['moldeamiento'], max: 3 } },
  { id: 'prensa', para: 'lab', bolitas: true, nombre: 'Máquina de bolitas', epoca: 'Invento del juego', sinFuente: 'Es un invento del juego, así que no hay nada que citar.', real: 'La idea de una prensa que trabaja sola mientras tú miras a las ratas. Hoy las bolitas se compran ya hechas.',
    juego: { efecto: 'Diez bolitas por minuto, sin que hagas nada.', coste: (n) => [30, 45, 60, 80, 100, 125, 150, 180][n], req: ['efecto'], max: 8 } },
  { id: 'tolva', para: 'lab', bolitas: true, nombre: 'Tolva más grande', epoca: 'Años 30', sinFuente: 'Pieza corriente de cualquier comedero. No he buscado un estudio sobre ella.', real: 'El depósito donde esperan las bolitas antes de caer al comedero.',
    juego: { efecto: 'Caben 60 bolitas más.', coste: (n) => [15, 30, 50, 75, 100][n], req: ['efecto'], max: 5 } },
  { id: 'taller', para: 'lab', nombre: 'Taller del departamento', epoca: 'Años 30', fuentes: ['skinner1956'], real: 'Skinner construía sus aparatos con piezas del trastero. Con la batería de 24 cajas ya hizo falta un taller y una beca.',
    juego: { efecto: 'Prepara de un toque todas las cajas de una investigación: monta los aparatos que pide y programa los comederos.', coste: () => 90, req: ['bateria'], max: 1 } },
  { id: 'reles', para: 'lab', nombre: 'Armario de relés', epoca: 'Años 40–60', fuentes: ['escobar2014'], real: 'Racks llenos de relés y temporizadores que decidían cuándo tocaba comida. Programar era enchufar cables.',
    idea: 'Encadenar programas: primero intervalo, luego razón, luego apagado, sin tocar nada.' },
  { id: 'clicker', para: 'lab', nombre: 'Clic en lugar de bolita', epoca: '1938', fuentes: ['skinner1938'], real: 'El sonido del comedero, de tanto ir con la comida, premia por sí mismo durante un rato.',
    juego: { efecto: 'Una de cada tres veces, al animal le basta con oír el comedero y no se gasta bolita.', coste: () => 90, req: ['click'], max: 1 } },
  { id: 'cria', para: 'lab', nombre: 'Cría selectiva', epoca: '1927–1941', fuentes: ['tryon1940', 'heron1941'], real: 'Tryon y Heron cruzaron generación tras generación a las ratas que mejor resolvían el laberinto.',
    juego: { efecto: 'Las ratas nuevas aprenden antes, y las más lentas dejan de tocarte.', coste: (n) => [90, 140, 200][n], req: ['herencia'], max: 3 } },
  { id: 'enriquecida', para: 'lab', nombre: 'Jaula enriquecida', epoca: '1958', fuentes: ['cooper1958'], real: 'Rampas, túneles, columpios y pelotas en la jaula donde viven. Las ratas «torpes» casi alcanzaron a las «listas».',
    juego: { efecto: 'Las ratas que aprenden despacio pasan a aprender casi como las demás.', coste: () => 180, req: ['ambiente'], max: 1 } },
  { id: 'auto', para: 'lab', nombre: 'Automoldeamiento', epoca: '1968', fuentes: ['brown1968'], real: 'Primero luz, después comida. Las palomas acababan picando el disco iluminado sin que nadie las moldeara.',
    juego: { efecto: 'Los animales nuevos aprenden solos en un par de minutos, sin moldearlos.', coste: () => 220, req: ['automoldeo'], max: 1 } },

  // ---- Ideas ----
  { id: 'quimografo', nombre: 'Quimógrafo', epoca: 'Siglo XIX en adelante', fuentes: ['skinner1956'], real: 'Tambor giratorio con papel cubierto de hollín donde una aguja rasca la línea.', idea: 'Primer registrador, barato y torpe: hay que cambiar el papel a mano.' },
  { id: 'promedio', nombre: 'Pieza de promedios', epoca: 'Finales de los 30', fuentes: ['skinner1956'], real: 'El añadido de Skinner a la batería: dibujaba una sola curva con la media de 24 ratas, y otras para grupos de 12 y de 6.', idea: 'Vista de grupo y comparaciones entre filas de cajas.' },
  { id: 'maquina', nombre: 'Máquina de enseñar', epoca: 'Años 50', fuentes: ['skinner1958'], real: 'Skinner llevó la idea a las aulas: pasos pequeños y saber al momento si has acertado.', idea: 'Puerta a una posible fase fuera del laboratorio.' },
  { id: 'cuna', nombre: 'Cuna de aire', epoca: 'Años 40', fuentes: ['skinner1945', 'cunaaps'], real: 'Una cuna cerrada y climatizada que hizo para su hija. No era una caja de Skinner, aunque el bulo diga lo contrario.', idea: 'Evento de prensa: publicas algo inocente y se malinterpreta.' },
];
J.aparato = (id) => J.APARATOS.find((a) => a.id === id);
