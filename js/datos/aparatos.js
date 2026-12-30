// Aparatos. Los que tienen "juego" se compran, los "fijo" vienen de serie y el resto son ideas.
//   para: 'caja' = se monta caja a caja;  'lab' = vale para todo el laboratorio
//   coste(n) recibe cuántos tienes ya. El primero de cada aparato de caja es gratis: lo pone el departamento.
//   solo: 'rata' o 'paloma'
J.APARATOS = [
  // ---- De cada caja ----
  { id: 'palanca', para: 'caja', nombre: 'Palanca', epoca: 'Años 30', real: 'Una barra horizontal que la rata baja con las patas y que cierra un interruptor. Sustituyó al pasillo y es el gesto que todo el mundo asocia a la caja.',
    juego: { efecto: 'Algo que la rata puede hacer. Las cajas nuevas ya la traen puesta.', coste: () => 5, req: [] } },
  { id: 'comedero', para: 'caja', nombre: 'Comedero automático', epoca: 'Años 30', real: 'Skinner lo hizo con un disco de madera con agujeros en el borde: al girar, caía una ración por un embudo. A veces se atascaba.',
    fijo: 'Viene de serie. Apagado, con cada palanca o con los programas que vayas descubriendo. También suelta las bolitas que das a mano.' },
  { id: 'registrador', para: 'caja', nombre: 'Registrador acumulativo', epoca: 'Años 30', real: 'Una pluma avanza un paso con cada respuesta sobre papel en movimiento. Antes se usaba el quimógrafo, un tambor con papel ahumado.',
    fijo: 'Viene de serie. Se ve en cada caja desde que publicas «La curva acumulativa».' },
  { id: 'insonora', para: 'caja', nombre: 'Aislamiento acústico', epoca: 'Años 30', real: 'Una caja dentro de otra para que ningún ruido estropeara la sesión. La idea venía de Pavlov: controla las condiciones y verás orden.',
    juego: { efecto: 'El animal se distrae casi la mitad, y su caja cuenta un 10 % más en las investigaciones.', coste: () => 25, req: ['extincion'] } },
  { id: 'luz', para: 'caja', nombre: 'Luz de señal', epoca: 'Años 30', real: 'Una bombilla pequeña sobre la palanca. Marca cuándo la respuesta tiene premio.',
    juego: { efecto: 'Permite «Solo con luz»: hay ratos en los que apretar sirve y ratos en los que no.', coste: () => 25, req: ['click'] } },
  { id: 'pulsador', para: 'caja', solo: 'rata', nombre: 'Botón de hocico', epoca: 'Posterior', real: 'Un botón o hueco que la rata acciona con el morro. Las palomas usaban algo parecido: un disco que picoteaban.',
    idea: 'Una segunda respuesta en la misma caja, para ver a cuál se dedica. Es la «segunda palanca» que falta.' },
  { id: 'golpeador', para: 'caja', solo: 'rata', nombre: 'Palanca con golpe', epoca: '1938', real: 'Un martillo eléctrico doble que levantaba la palanca de golpe contra las patas. Skinner lo prefirió a la descarga porque el efecto era más constante.',
    juego: { efecto: 'Permite «Golpe al apretar». Sirve para estudiar el castigo.', coste: () => 30, req: ['control'] } },
  { id: 'altavoz', para: 'caja', solo: 'rata', nombre: 'Altavoz', epoca: 'Años 40', real: 'Tonos y zumbidos como señal. Es el aparato clave en los estudios de supresión condicionada.',
    juego: { efecto: 'Con el suelo electrificado, permite «Tono y descarga».', coste: () => 30, req: ['castigo'] } },
  { id: 'rejilla', para: 'caja', solo: 'rata', nombre: 'Suelo electrificado', epoca: 'Años 30–60', real: 'Las varillas del suelo servían para dar descargas breves en los estudios de miedo y evitación.',
    juego: { efecto: 'Hace falta para estudiar el miedo y la evitación.', coste: () => 40, req: ['castigo'] } },
  { id: 'bebedero', para: 'caja', solo: 'rata', nombre: 'Bebedero', epoca: 'Años 60 en este contexto', real: 'Un tubo con agua. Con comida intermitente al lado aparece la bebida excesiva que describió Falk.',
    juego: { efecto: 'Agua al lado de la comida. Con intervalos pasa algo raro.', coste: () => 30, req: ['variables'] } },
  { id: 'rueda', para: 'caja', solo: 'rata', nombre: 'Rueda de actividad', epoca: 'Ya existía; 1958 en este contexto', real: 'Mide cuánto corre la rata. Conectada al programa sirve igual que una palanca.',
    juego: { efecto: 'La rata corre a ratos y se cuentan las vueltas.', coste: () => 60, req: ['polidipsia'] } },
  { id: 'canica', para: 'caja', solo: 'rata', nombre: 'Cuerda, canica y tubo', epoca: '1938', real: 'El montaje de la exhibición más famosa: la rata tira de una cuerda, coge la canica y la echa en un tubo.',
    juego: { efecto: 'Una secuencia de cuatro pasos para moldear a mano.', coste: () => 60, req: ['bateria', 'otras'] } },
  { id: 'disco2', para: 'caja', solo: 'paloma', nombre: 'Segundo disco', epoca: 'Años 50–60', real: 'Dos opciones a la vez para estudiar cómo elige el animal.',
    juego: { efecto: 'Permite el programa «Dos discos».', coste: () => 50, req: ['palomar'] } },

  // ---- De todo el laboratorio ----
  { id: 'caja', para: 'lab', nombre: 'Caja con rata', epoca: 'Años 30', real: 'La caja aislada para una sola rata. Él decía «cámara operante»; lo de «caja de Skinner» se lo pusieron otros.',
    juego: { efecto: 'Trae palanca, comedero y una rata sin entrenar, con su propio carácter.', coste: (n) => 40 + 10 * n, req: ['registro'], max: 12 } },
  { id: 'cajaPaloma', para: 'lab', nombre: 'Caja con paloma', epoca: 'Años 40', real: 'Un disco en la pared a la altura del pico y una tolva con grano. Picar es rapidísimo, así que las curvas son mucho más empinadas.',
    juego: { efecto: 'Pica más deprisa que una rata.', coste: (n) => 90 + 20 * n, req: ['palomar'], max: 4 } },
  { id: 'prensa', para: 'lab', nombre: 'Máquina de bolitas', epoca: 'Años 30', real: 'Una máquina de hacer píldoras convertía una pasta de pienso en una docena de bolitas, que se secaban un día. Laborioso, según su propio relato.',
    juego: { efecto: 'Veinte bolitas por minuto y una tolva más grande.', coste: (n) => [40, 70, 110, 160][n], req: ['intervalo'], max: 4 } },
  { id: 'taller', para: 'lab', nombre: 'Taller del departamento', epoca: 'Años 30', real: 'Skinner construía sus aparatos con piezas del trastero. Con la batería de 24 cajas ya hizo falta un taller y una beca.',
    juego: { efecto: 'Prepara de un toque todas las cajas de una investigación: aparatos, programa y modo.', coste: () => 90, req: ['control'], max: 1 } },
  { id: 'reles', para: 'lab', nombre: 'Armario de relés', epoca: 'Años 40–60', real: 'Racks llenos de relés y temporizadores que decidían cuándo tocaba comida. Programar era enchufar cables.',
    idea: 'Encadenar programas: primero intervalo, luego razón, luego apagado, sin tocar nada.' },
  { id: 'clicker', para: 'lab', nombre: 'Clic en lugar de bolita', epoca: '1938', real: 'El sonido del comedero, de tanto ir con la comida, premia por sí mismo durante un rato.',
    juego: { efecto: 'Una de cada tres veces basta con el ruido y no se gasta bolita.', coste: () => 90, req: ['click'], max: 1 } },
  { id: 'cria', para: 'lab', nombre: 'Cría selectiva', epoca: '1927–1941', real: 'Tryon y Heron cruzaron generación tras generación a las ratas que mejor resolvían el laberinto.',
    juego: { efecto: 'Las ratas nuevas aprenden antes, y las más lentas dejan de tocarte.', coste: (n) => [90, 140, 200][n], req: ['herencia'], max: 3 } },
  { id: 'enriquecida', para: 'lab', nombre: 'Jaula enriquecida', epoca: '1958', real: 'Rampas, túneles, columpios y pelotas en la jaula donde viven. Las ratas «torpes» casi alcanzaron a las «listas».',
    juego: { efecto: 'Las ratas que aprenden despacio pasan a aprender casi como las demás.', coste: () => 180, req: ['ambiente'], max: 1 } },
  { id: 'auto', para: 'lab', nombre: 'Automoldeamiento', epoca: '1968', real: 'Primero luz, después comida. El animal acaba tocando el disco o la palanca sin que nadie lo moldee.',
    juego: { efecto: 'Los animales nuevos aprenden solos en un par de minutos, sin moldearlos.', coste: () => 220, req: ['automoldeo'], max: 1 } },

  // ---- Ideas ----
  { id: 'quimografo', nombre: 'Quimógrafo', epoca: 'Siglo XIX en adelante', real: 'Tambor giratorio con papel cubierto de hollín donde una aguja rasca la línea.', idea: 'Primer registrador, barato y torpe: hay que cambiar el papel a mano.' },
  { id: 'promedio', nombre: 'Pieza de promedios', epoca: 'Finales de los 30', real: 'El añadido de Skinner a la batería: dibujaba una sola curva con la media de 24 ratas, y otras para grupos de 12 y de 6.', idea: 'Vista de grupo y comparaciones entre filas de cajas.' },
  { id: 'maquina', nombre: 'Máquina de enseñar', epoca: 'Años 50', real: 'Skinner llevó la idea a las aulas: preguntas pequeñas y corrección inmediata.', idea: 'Puerta a una posible fase fuera del laboratorio.' },
  { id: 'cuna', nombre: 'Cuna de aire', epoca: 'Años 40', real: 'Una cuna cerrada y climatizada que hizo para su hija. No era una caja de Skinner, aunque el bulo diga lo contrario.', idea: 'Evento de prensa: publicas algo inocente y se malinterpreta.' },
];
J.aparato = (id) => J.APARATOS.find((a) => a.id === id);
