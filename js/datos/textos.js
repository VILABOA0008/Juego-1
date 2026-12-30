// Textos de las pestañas Rumbo y Dudas. Todo editable sin tocar el código.
J.RUMBO = [
  { t: 'La idea en una frase', h: `<p class="grande">Llevas un laboratorio de conducta desde los años 30. Montas experimentos con ratas en cajas, esperas a que ocurra lo que tiene que ocurrir y lo publicas.</p>
    <p>Cada investigación te da algo nuevo que hacer: otra forma de programar el comedero, otro aparato, otra especie. Con el dinero vas comprando cajas, aparatos y mejores formas de hacer bolitas.</p>` },
  { t: 'El bucle', h: `<ol><li><b>Entrenar.</b> Un animal nuevo no sabe nada. Le enseñas a mano, paso a paso, o esperas a que descubra la palanca solo.</li><li><b>Montar.</b> Eliges una investigación del árbol, qué cajas participan y cómo se programa su comedero.</li><li><b>Esperar y mirar.</b> Cada una pide un tiempo y que pase algo concreto. Mientras tanto montas otra.</li><li><b>Publicar.</b> Cobras un premio fijo y se abren las siguientes.</li></ol>
    <p>Lo que frena es el tiempo y las cajas: cada caja solo puede estar en una investigación. Dos ratas en la misma van más rápido, y con cuatro tardas la mitad. La quinta ya no suma, así que compensa abrir otra investigación.</p>
    <p>La caja de control es opcional y vale para una sola investigación: con ella se tarda un cuarto menos.</p>` },
  { t: 'Las fases', h: `<div class="tabla"><table><thead><tr><th>Fase</th><th>Qué haces</th><th>Qué cambia</th></tr></thead><tbody>
    <tr><td>1. Una rata</td><td>Montas la palanca, moldeas a mano y programas el comedero</td><td>Todo es atención y puntería</td></tr>
    <tr><td>2. La mesa</td><td>Unas pocas cajas, los primeros programas y la de control</td><td>Dos o tres investigaciones a la vez</td></tr>
    <tr><td>3. La batería</td><td>Hasta 12 ratas, con ramas: miedo, paciencia, sed, cría, canica</td><td>Repartes cajas y miras curvas</td></tr>
    <tr><td>4. El palomar</td><td>Hasta 4 palomas, más rápidas y con sus rarezas</td><td>La máquina ya moldea por ti</td></tr>
    <tr><td>5. El final</td><td>Una última investigación</td><td>El sujeto eres tú</td></tr></tbody></table></div>
    <p>Un jugador automático, que no lee ni se distrae y casi siempre tiene cuatro investigaciones en marcha, termina en unas dos horas y cuarto. Una persona debería quedar dentro de las 3 a 6 que pediste, pero eso hay que comprobarlo jugando.</p>` },
  { t: 'Qué hay de real en cómo se porta la rata', h: `<p>He tomado como guía las cifras de <a href="https://www.bfskinner.org/wp-content/uploads/2016/02/BoO.pdf" target="_blank" rel="noopener">«The Behavior of Organisms»</a> (Skinner, 1938). En el juego todo va unas <b>tres veces más rápido</b>, para que no sea eterno.</p>
    <div class="tabla"><table><thead><tr><th>Situación</th><th>En sus ratas</th><th>En el juego</th></tr></thead><tbody>
    <tr><td>Dejas de darle comida tras unos 100 premios</td><td>86 respuestas en una hora, a rachas</td><td>Unas 80 en 20 minutos</td></tr>
    <tr><td>Una bolita cada cierto tiempo</td><td>De 3 a 6 respuestas por minuto, con esperas de 3 a 9 minutos</td><td>Unas 20 por minuto, con esperas de 20 segundos</td></tr>
    <tr><td>Una bolita cada muchas respuestas</td><td>Carreras de más de 100 por minuto y pausas al comer</td><td>Unas 70 por minuto contando las pausas</td></tr>
    <tr><td>Pedirle demasiado de golpe</td><td>Dos ratas no pasaron de 64 respuestas por bolita, y una dejó de responder</td><td>De 1 a 40 se planta. De 1 a 20 lo supera</td></tr>
    <tr><td>Comida gratis, haga lo que haga</td><td>Baja hasta una cuarta parte, sin llegar a cero</td><td>Baja más, de 19 a 2 o 3 por minuto, y tampoco llega a cero</td></tr></tbody></table></div>
    <p>Por eso ahora aprieta menos cuando ha medio aprendido: come despacio, se distrae y solo coge ritmo con práctica.</p>
    <p><b>Lo que es invención mía:</b> que haya pasos y aciertos contados, cuánto dura una manía y que una investigación se acorte con más cajas. Dar comida a destiempo sí debilita lo aprendido, pero nadie lo ha medido en aciertos.</p>` },
  { t: 'Qué se puede moldear y qué no', h: `<p>Preguntabas si es real que algunas cosas no se dejan. Lo es, con un matiz: <b>dar vueltas sí se puede</b>. Es casi el ejemplo clásico, Skinner lo hacía con palomas en minutos. Lo que se resiste son algunos gestos de aseo.</p>
    <p>En 1979 premiaron con comida tres gestos de aseo en ratas. Lavarse las patas y lavarse el cuerpo aumentaron. Lavarse la cara, no. Y al premiar la cara, lo que subía era lavarse las patas. En el juego pasa exactamente eso.</p>
    <p>Hay un segundo límite más adelante: la rata de la canica, que sabe hacer la secuencia perfecta y un día empieza a quedarse la canica para morderla. Es la «mala conducta» que describieron los Breland.</p>` },
  { t: 'Las descargas: qué se saca de ellas', h: `<p>Lo de «consecuencias» lo expliqué mal. No es un castigo para el jugador: es lo que enseña cada experimento.</p><ul>
    <li><b>El castigo</b> para la conducta en seco, pero no la borra. Al quitarlo, vuelve.</li>
    <li><b>El tono antes de la descarga</b> frena a la rata aunque la comida siga ahí. Así se aprendió a medir el miedo.</li>
    <li><b>La evitación</b> mantiene a una rata trabajando sin un solo premio, solo para que no pase nada.</li></ul>
    <p>Son tres investigaciones en cadena. No hacen falta más descargas que esas para avanzar.</p>` },
  { t: 'Por dónde tiraría', h: `<ul class="si">
    <li><b>La curva como protagonista.</b> Que un jugador experto sepa qué programa lleva una caja solo con mirar su línea.</li>
    <li><b>Descubrir por accidente.</b> El atasco, las bolitas que se acaban, la rata que se planta. Lo mejor aparece cuando algo sale mal.</li>
    <li><b>Más tareas para moldear a mano.</b> Es lo más original que tiene, y llena las esperas. Una que cansa, una entre dos ratas, una que solo le sale a las curiosas.</li>
    <li><b>Investigaciones que piden algo raro.</b> Una rata concreta, dos programas seguidos o no tocar nada en un buen rato.</li></ul>` },
  { t: 'Por dónde no', h: `<ul class="no">
    <li><b>Compras que no se notan.</b> Cada una tiene que verse al momento: otra cosa en la caja, más bolitas por tanda o las manos libres antes.</li>
    <li><b>Cada vez más ratas.</b> Doce ya llenan tres o cuatro investigaciones a la vez.</li>
    <li><b>Simular la conducta con rigor.</b> Basta con que las curvas tengan la forma correcta y los errores se noten.</li>
    <li><b>Trucos para que no lo sueltes.</b> Sin rachas, sin avisos y sin premio por volver.</li></ul>` },
  { t: 'Lo que falta', h: `<ul><li>Probarlo en móviles de verdad. Solo lo he visto en móviles simulados.</li><li>Ajustar tiempos con partidas de personas.</li><li>Aparcado porque aún no has llegado: las palomas, que ya se pueden jugar pero no he retocado, y las cajas que avisan cuando pasa algo raro, que he quitado hasta que hagan algo de verdad.</li><li>Ideas sin hacer: cafeína, principio de Premack, aversión al sabor, programas encadenados.</li><li>Repasar las fichas que solo tienen la referencia: existe, pero no he leído el texto original.</li></ul>` },
];

// Lo que ya se contestó: [pregunta, respuesta, cómo ha quedado]
J.DECIDIDO = [
  ['¿Cómo se ve la caja por dentro?', 'Isométrica', 'Solo isométrica. El laboratorio entero sigue viéndose de perfil.'],
  ['¿Qué estilo visual?', 'Cuaderno', 'Cuaderno por defecto y Plano como alternativa, en Notas, Ajustes. Los otros cuatro están borrados.'],
  ['¿Qué hacemos con las descargas?', 'Jugable', 'Tres investigaciones: castigo, miedo y evitación. El peso está en lo que se aprende; lo explico en Rumbo.'],
  ['¿Cuánta fidelidad histórica?', 'Hechos reales, orden libre', 'Empiezas con la palanca y el moldeamiento, nada más. Acercarse, apretar, ponerse de pie, dar vueltas… y lavarse la cara, que no sale.'],
  ['¿A quién manejas?', 'Alguien anónimo', 'Nunca se dice tu nombre. Los investigadores reales salen en las fichas.'],
  ['¿Cuánto hace el jugador?', 'Manual al principio y para lo especial', 'El comedero se programa desde el primer minuto. Los animales nuevos y los trucos se moldean a mano.'],
  ['¿Las ratas son individuos?', 'Con nombre y carácter', 'Siete caracteres y una velocidad de aprendizaje. Puedes cambiar una rata pagando, criar ratas mejores o enriquecer la jaula para ayudar a las lentas.'],
  ['¿Aparatos por caja o para todas?', 'Por caja', 'Cada caja tiene los suyos y el primero de cada tipo es gratis. Con el taller, un botón prepara todas las cajas de una investigación.'],
  ['¿Bastan tres recursos?', 'Sí', 'Han quedado en dos, dinero y bolitas. Los datos los he quitado al dejar de ser un incremental.'],
  ['¿Metemos palomas?', 'Segunda especie', 'Un palomar con hasta 4, al convencer al departamento con 6 ratas.'],
  ['¿Tiene final?', 'De 3 a 6 horas', 'Sí. Se abre al cerrar las cuatro ramas del árbol y después puedes seguir.'],
  ['¿Cuánto texto?', 'Frase y ficha larga', 'La ficha larga se abre al publicar, con enlaces a las fuentes. Se puede desactivar en Ajustes.'],
  ['¿Dónde se juega?', 'Web, y en móvil ya', 'En móvil el juego ocupa la pantalla, con el botón abajo. Funciona en vertical y tumbado.'],
  ['¿El juego avisa de cuándo dar la bolita?', 'Solo en el tutorial', 'El botón se ilumina durante la primera investigación. Después hay que mirar.'],
  ['¿Y si la das a destiempo?', 'Un acierto menos', 'Ya no retrocede de paso ni olvida lo aprendido. Si te pasa mucho, puede coger una manía. En las primeras investigaciones pesa menos.'],
  ['¿Y si acaba de cambiar a otra cosa?', 'Cuenta', 'Tienes algo más de un segundo de margen. Y si casi lo hace, la bolita ni suma ni resta.'],
  ['¿Cómo sé en qué paso está?', 'Cada paso, su postura', 'Levantar las patas, ponerse de pie y estirarse hasta arriba se distinguen a la vista, y el texto de abajo a la derecha usa las mismas palabras que el paso. Dar vueltas y la canica van igual.'],
  ['¿Hace la rata solo lo que toca?', 'No, va por libre', 'Aunque esté aprendiendo se va a la otra esquina, y desde la palanca también. Puede apretarla antes de que se lo pidas: si la premias, se salta los pasos que faltaban.'],
  ['¿Fabricar bolitas es gratis?', 'Te ocupa las manos', 'Tres segundos por tanda, y mientras tanto no puedes dar ninguna ni empezar otra. El comedero sigue a lo suyo.'],
  ['¿Se puede ir comprando?', 'Sí, las compras siguen', 'Apartado de bolitas en la tienda desde el principio: molde, rodillo, máquina y tolva, con varios niveles cada uno.'],
  ['¿Cómo se comporta la rata?', 'Más real y algo más ágil', 'Ajustada a las cifras de Skinner, a triple velocidad. Aprieta poco cuando ha medio aprendido. La comparación está en Rumbo.'],
  ['¿Cuándo se programa el comedero?', 'Desde el inicio', 'Empiezas con «Apagado» y «Con cada palanca». Intervalos, razones y los demás llegan al publicar, y eliges el número.'],
  ['¿Cómo se eligen las investigaciones?', 'Un árbol como el de Civilization', 'Pestaña Árbol, de izquierda a derecha y con enlaces curvos. El dibujo de cada una es la curva que produce.'],
  ['¿Es un incremental?', 'No como tal', 'Varias investigaciones a la vez, cada una con su espera. Más de cuatro ratas en la misma no ayudan.'],
  ['¿Qué pasa con la rata que cambias?', 'Vuelve al criadero', 'Pagas y pierdes lo entrenado.'],
  ['¿Sigue cuando cierras el juego?', 'No', 'Se para del todo, también al cambiar de pestaña del navegador o apagar la pantalla.'],
  ['¿Se guarda la partida?', 'Sí, en cada navegador', 'Dinero, compras, investigaciones y cada caja con su animal, su nombre y lo que sabe. Dónde estaba cada rata no se guarda. Cada persona tiene su partida en su móvil.'],
  ['¿Cuánto debe enganchar?', 'Contenerse', 'Sin rachas, sin avisos en el móvil y con un final.'],
  ['¿Cómo se llama?', 'Razón variable', 'Nombre definitivo.'],
];

// rec = índice de la opción que recomiendo
J.DUDAS = [
  { id: 'control2', p: '¿Así la caja de control?', por: 'Te la dejaste sin contestar porque aún no la habías probado. La he hecho como decías: mejora solo la investigación en la que la pones.', rec: 0,
    ops: [['Sí, así', 'Opcional. Apartas una rata y esa investigación tarda un cuarto menos.'], ['Obligatoria en más', 'Ahora solo la exige una. Podría pedirla también el castigo, la superstición o la comida porque sí.'], ['Que cambie el resultado', 'Sin control se puede publicar, pero la ficha queda con un «quizá» hasta que la repitas.']] },
  { id: 'espera', p: '¿Cuánto debe durar una investigación?', por: 'Las primeras, de 2 a 10 minutos con una rata. Las últimas, cerca de 40, que con cuatro ratas se quedan en 20.', rec: 0,
    ops: [['Como está', 'Con tres o cuatro a la vez, siempre hay alguna a punto.'], ['Más cortas', 'Partidas de unas dos horas.'], ['Más largas', 'Para dejarlo abierto y volver de vez en cuando.']] },
  { id: 'mientras', p: '¿Qué haces mientras esperas?', por: 'Ahora entrenas ratas, montas otra investigación o miras. A mitad de partida puede haber ratos sin nada urgente.', rec: 1,
    ops: [['Nada más', 'Mirar también es el juego.'], ['Que pasen cosas', 'Una palanca atascada, una rata que se escapa, un visitante. Algo que decidir, no un botón que pulsar.'], ['Más trucos para moldear', 'Cosas que enseñar a mano solo porque hacen gracia.']] },
  { id: 'arbol', p: '¿El árbol lo enseña todo desde el principio?', por: 'Ahora se ven los nombres de todas, aunque estén cerradas.', rec: 1,
    ops: [['Sí', 'Como en Civilization: planeas el camino.'], ['Solo lo siguiente', 'Lo lejano se ve como dibujo sin nombre. Queda sorpresa.'], ['Nada', 'Cada una aparece al abrirse.']] },
  { id: 'taller2', p: '¿Cuándo dejas de configurar cajas a mano?', por: 'El taller cuesta 90 $ y aparece tras la investigación de la caja de control. Desde ahí, un botón lo prepara todo.', rec: 0,
    ops: [['Ahí está bien', 'Ya has hecho varias a mano y sabes qué hace cada cosa.'], ['Más tarde', 'Montar es parte de la gracia.'], ['Nunca del todo', 'Que prepare los aparatos, pero el programa lo eliges tú.']] },
  { id: 'cuantas', p: '¿Doce ratas son suficientes?', por: 'Dan para tres o cuatro investigaciones a la vez con varias ratas en cada una.', rec: 0,
    ops: [['Sí', 'Todavía recuerdas cómo se llama cada una.'], ['Menos', 'Seis u ocho, y cada una importa más.'], ['Más', 'Hasta 24, como la batería real.']] },
  { id: 'copia', p: '¿Quieres poder llevarte la partida a otro aparato?', por: 'Cada navegador guarda la suya y no se comparten. Si cambias de móvil o borras los datos, se pierde.', rec: 0,
    ops: [['Con un código', 'Un botón copia la partida como texto y otro la pega. Sencillo y sin servidor.'], ['Con cuenta', 'Entras con usuario y la tienes en todas partes. Hace falta un servidor, y eso ya no es solo GitHub Pages.'], ['No hace falta', 'Cada móvil con la suya.']] },
  { id: 'manos', p: '¿Está bien lo que tarda fabricar?', por: 'Una tanda de 6 son tres segundos con las manos ocupadas. Con todas las compras, 30 bolitas en un segundo.', rec: 0,
    ops: [['Está bien', 'Obliga a elegir el momento, sin aburrir.'], ['Más largo', 'Que quedarse sin bolitas a mitad de un paso duela de verdad.'], ['Más corto', 'Casi un pestañeo.']] },
];
