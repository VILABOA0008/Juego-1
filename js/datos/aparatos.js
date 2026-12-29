// Aparatos. Los que tienen "juego" se compran; el resto son ideas.
//   para: 'caja' = se monta caja a caja;  'lab' = vale para todo el laboratorio
//   coste(n) recibe cuántos tienes ya (en los de caja, el precio no cambia)
//   solo: 'rata' o 'paloma'
J.APARATOS = [
  // ---- De cada caja ----
  { id: 'palanca', para: 'caja', nombre: 'Palanca', epoca: 'Años 30', real: 'Una barra horizontal que la rata baja con las patas y que cierra un interruptor. Sustituyó al pasillo y es el gesto que todo el mundo asocia a la caja.',
    juego: { efecto: 'Algo que la rata puede hacer. Las cajas nuevas ya la traen puesta.', coste: () => 5, req: [] } },
  { id: 'comedero', para: 'caja', nombre: 'Comedero automático', epoca: 'Años 30', real: 'Skinner lo hizo con un disco de madera con agujeros en el borde: al girar, caía una ración por un embudo. A veces se atascaba.',
    juego: { efecto: 'Da la bolita solo, según el programa de la caja.', coste: () => 30, req: ['efecto'] } },
  { id: 'registrador', para: 'caja', nombre: 'Registrador acumulativo', epoca: 'Años 30', real: 'Una pluma avanza un paso con cada respuesta sobre papel en movimiento. Antes se usaba el quimógrafo, un tambor con papel ahumado.',
    juego: { efecto: 'Anota los datos de la caja aunque no la mires, y también cuando cierras el juego.', coste: () => 30, req: ['registro'] } },
  { id: 'insonora', para: 'caja', nombre: 'Aislamiento acústico', epoca: 'Años 30', real: 'Una caja dentro de otra para que ningún ruido estropeara la sesión. La idea venía de Pavlov: controla las condiciones y verás orden.',
    juego: { efecto: 'El animal se distrae casi la mitad.', coste: () => 45, req: ['extincion'] } },
  { id: 'luz', para: 'caja', nombre: 'Luz de señal', epoca: 'Años 30', real: 'Una bombilla pequeña sobre la palanca. Marca cuándo la respuesta tiene premio.',
    juego: { efecto: 'Permite «Solo con luz»: +20 % de datos cuando ya distingue.', coste: () => 50, req: ['razon'] } },
  { id: 'pulsador', para: 'caja', solo: 'rata', nombre: 'Botón de hocico', epoca: 'Posterior', real: 'Un botón o hueco que la rata acciona con el morro. Las palomas usaban algo parecido: un disco que picoteaban.',
    juego: { efecto: 'Tres de cada diez respuestas van aquí y dan el doble.', coste: () => 90, req: ['discriminacion'] } },
  { id: 'golpeador', para: 'caja', solo: 'rata', nombre: 'Palanca con golpe', epoca: '1938', real: 'Un martillo eléctrico doble que levantaba la palanca de golpe contra las patas. Skinner lo prefirió a la descarga porque el efecto era más constante.',
    juego: { efecto: 'Activa «Golpe»: cada respuesta asusta a la rata. Sirve para estudiar el castigo.', coste: () => 70, req: ['control'] } },
  { id: 'altavoz', para: 'caja', solo: 'rata', nombre: 'Altavoz', epoca: 'Años 40', real: 'Tonos y zumbidos como señal. Es el aparato clave en los estudios de supresión condicionada.',
    juego: { efecto: 'Con el suelo electrificado, permite «Tono y descarga».', coste: () => 60, req: ['discriminacion', 'castigo'] } },
  { id: 'rejilla', para: 'caja', solo: 'rata', nombre: 'Suelo electrificado', epoca: 'Años 30–60', real: 'Las varillas del suelo servían para dar descargas breves en los estudios de miedo y evitación.',
    juego: { efecto: 'Hace falta para estudiar el miedo y la evitación.', coste: () => 140, req: ['castigo'] } },
  { id: 'bebedero', para: 'caja', solo: 'rata', nombre: 'Bebedero', epoca: 'Años 60 en este contexto', real: 'Un tubo con agua. Con comida intermitente al lado aparece la bebida excesiva que describió Falk.',
    juego: { efecto: 'Con intervalos, la rata bebe después de cada bolita y eso da datos.', coste: () => 55, req: ['variables'] } },
  { id: 'rueda', para: 'caja', solo: 'rata', nombre: 'Rueda de actividad', epoca: 'Ya existía; 1958 en este contexto', real: 'Mide cuánto corre la rata. Conectada al programa sirve igual que una palanca.',
    juego: { efecto: 'La rata corre a ratos. Cada vuelta da 2 datos.', coste: () => 180, req: ['bateria'] } },
  { id: 'canica', para: 'caja', solo: 'rata', nombre: 'Cuerda, canica y tubo', epoca: '1938', real: 'El montaje de la exhibición más famosa: la rata tira de una cuerda, coge la canica y la echa en un tubo.',
    juego: { efecto: 'Una secuencia de cuatro pasos para moldear a mano.', coste: () => 160, req: ['bateria', 'otras'] } },
  { id: 'disco2', para: 'caja', solo: 'paloma', nombre: 'Segundo disco', epoca: 'Años 50–60', real: 'Dos opciones a la vez para estudiar cómo elige el animal.',
    juego: { efecto: 'Permite el programa «Dos discos».', coste: () => 220, req: ['palomar'] } },

  // ---- De todo el laboratorio ----
  { id: 'caja', para: 'lab', nombre: 'Caja con rata', epoca: 'Años 30', real: 'La caja aislada para una sola rata. Él decía «cámara operante»; lo de «caja de Skinner» se lo pusieron otros.',
    juego: { efecto: 'Trae palanca y una rata sin entrenar, con su propio carácter.', coste: (n) => Math.round(45 * Math.pow(1.19, n - 1)), max: 24, req: ['registro'] } },
  { id: 'cajaPaloma', para: 'lab', nombre: 'Caja con paloma', epoca: 'Años 40', real: 'Un disco en la pared a la altura del pico y una tolva con grano. Picar es rapidísimo, así que las curvas son mucho más empinadas.',
    juego: { efecto: 'Pica más deprisa que una rata y cada respuesta vale el doble.', coste: (n) => Math.round(900 * Math.pow(1.3, n)), max: 8, req: ['palomar'] } },
  { id: 'prensa', para: 'lab', nombre: 'Máquina de bolitas', epoca: 'Años 30', real: 'Una máquina de hacer píldoras convertía una pasta de pienso en una docena de bolitas, que se secaban un día. Laborioso, según su propio relato.',
    juego: { efecto: '+0,5 bolitas por segundo.', coste: (n) => Math.round(40 * Math.pow(1.5, n)), max: 16, req: ['efecto'] } },
  { id: 'taller', para: 'lab', nombre: 'Taller del departamento', epoca: 'Años 30', real: 'Skinner construía sus aparatos con piezas del trastero. Con la batería de 24 cajas ya hizo falta un taller y una beca.',
    juego: { efecto: 'Compra y programa varias cajas a la vez. Las cajas nuevas llegan con comedero y registrador.', coste: () => 260, max: 1, req: ['control'] } },
  { id: 'reles', para: 'lab', nombre: 'Armario de relés', epoca: 'Años 40–60', real: 'Racks llenos de relés y temporizadores que decidían cuándo tocaba comida. Programar era enchufar cables.',
    juego: { efecto: '+40 % de datos en todas las cajas.', coste: (n) => Math.round(700 * Math.pow(2.3, n)), max: 5, req: ['bateria'] } },
  { id: 'clicker', para: 'lab', nombre: 'Clic en lugar de bolita', epoca: '1938', real: 'El sonido del comedero, de tanto ir con la comida, premia por sí mismo durante un rato.',
    juego: { efecto: 'Una de cada tres veces basta con el ruido y no se gasta bolita.', coste: () => 420, max: 1, req: ['click'] } },
  { id: 'cria', para: 'lab', nombre: 'Cría selectiva', epoca: '1927–1941', real: 'Tryon y Heron cruzaron generación tras generación a las ratas que mejor resolvían el laberinto.',
    juego: { efecto: 'Las ratas nuevas aprenden antes, y las más lentas dejan de tocarte.', coste: (n) => Math.round(650 * Math.pow(1.9, n)), max: 5, req: ['herencia'] } },
  { id: 'enriquecida', para: 'lab', nombre: 'Jaula enriquecida', epoca: '1958', real: 'Rampas, túneles, columpios y pelotas en la jaula donde viven. Las ratas «torpes» casi alcanzaron a las «listas».',
    juego: { efecto: 'Las ratas que aprenden despacio pasan a aprender casi como las demás.', coste: () => 2400, max: 1, req: ['ambiente'] } },
  { id: 'auto', para: 'lab', nombre: 'Automoldeamiento', epoca: '1968', real: 'Primero luz, después comida. El animal acaba tocando el disco o la palanca sin que nadie lo moldee.',
    juego: { efecto: 'Los animales nuevos con comedero aprenden solos en un minuto.', coste: () => 4500, max: 1, req: ['automoldeo'] } },

  // ---- Ideas ----
  { id: 'quimografo', nombre: 'Quimógrafo', epoca: 'Siglo XIX en adelante', real: 'Tambor giratorio con papel cubierto de hollín donde una aguja rasca la línea.', idea: 'Primer registrador, barato y torpe: hay que cambiar el papel a mano.' },
  { id: 'promedio', nombre: 'Pieza de promedios', epoca: 'Finales de los 30', real: 'El añadido de Skinner a la batería: dibujaba una sola curva con la media de 24 ratas, y otras para grupos de 12 y de 6.', idea: 'Vista de grupo y comparaciones entre filas de cajas.' },
  { id: 'maquina', nombre: 'Máquina de enseñar', epoca: 'Años 50', real: 'Skinner llevó la idea a las aulas: preguntas pequeñas y corrección inmediata.', idea: 'Puerta a una posible fase fuera del laboratorio.' },
  { id: 'cuna', nombre: 'Cuna de aire', epoca: 'Años 40', real: 'Una cuna cerrada y climatizada que hizo para su hija. No era una caja de Skinner, aunque el bulo diga lo contrario.', idea: 'Evento de prensa: publicas algo inocente y se malinterpreta.' },
];
J.aparato = (id) => J.APARATOS.find((a) => a.id === id);
