// Textos de las pestañas Rumbo y Dudas. Todo editable sin tocar el código.
J.RUMBO = [
  { t: 'La idea en una frase', h: `<p class="grande">Llevas un laboratorio de conducta desde los años 30. Montas experimentos con ratas en cajas, esperas a que ocurra lo que tiene que ocurrir y lo publicas.</p>
    <p>Cada investigación te da algo nuevo que hacer: otra forma de programar el comedero, otro aparato, otra especie. Con el dinero vas comprando cajas, aparatos y mejores formas de hacer bolitas.</p>` },
  { t: 'El bucle', h: `<ol><li><b>Entrenar.</b> Un animal nuevo no sabe nada. Premias a mano lo que quieres que repita y vas llenando barras. Cada barra llena da dinero.</li><li><b>Montar.</b> Eliges una investigación del árbol, qué cajas participan y cómo se programa su comedero.</li><li><b>Esperar y mirar.</b> Cada una pide un tiempo y que pase algo concreto. Mientras tanto montas otra.</li><li><b>Publicar.</b> Cobras un premio fijo y se abren las siguientes. Las cifras están en Juego, Datos.</li></ol>
    <p>Cada investigación pide una cantidad de datos, y la barra es lo que llevas. Cuantas más ratas, más datos por segundo. Si quitas una, llegan más despacio, pero no pierdes ninguno.</p>
    <p>Lo que frena es el tiempo y las cajas: cada caja solo puede estar en una investigación. Con dos ratas en la misma acaba antes, y con cuatro tardas la mitad. La quinta ya no suma, así que compensa abrir otra investigación.</p>
    <p>La caja de control se compra después de la primera palanca y hace falta para casi todo lo demás. Es una rata a la que nunca le cae comida, y se lleva a una investigación para comparar su curva con las de esas ratas. Cuando publicas «Tener con qué comparar», llega un tercio más de datos por segundo en la investigación en la que esté. Lo de los datos por segundo es una regla del juego, no un cálculo de verdad.</p>` },
  { t: 'Las fases', h: `<div class="tabla"><table><thead><tr><th>Fase</th><th>Qué haces</th><th>Qué cambia</th></tr></thead><tbody>
    <tr><td>1. Una rata</td><td>Una caja vacía. Le enseñas a acercarse al comedero y, con lo que ganas, compras la palanca, la caja de control, el comedero y el sensor</td><td>Todo es atención y puntería</td></tr>
    <tr><td>2. La mesa</td><td>Unas pocas cajas, los primeros programas y comparar curvas con la de control</td><td>Dos o tres investigaciones a la vez</td></tr>
    <tr><td>3. La batería</td><td>Hasta 12 ratas, con ramas: miedo, paciencia, sed, cría, canica</td><td>Repartes cajas y miras curvas</td></tr>
    <tr><td>4. El palomar</td><td>Hasta 4 palomas, más rápidas y con sus rarezas</td><td>La máquina ya moldea por ti</td></tr>
    <tr><td>5. El final</td><td>Una última investigación</td><td>El sujeto eres tú</td></tr></tbody></table></div>
    <p>Un jugador automático, que no lee ni se distrae y casi siempre tiene cuatro investigaciones en marcha, termina en unas dos horas. Una persona debería quedar dentro de las 3 a 6 que pediste, pero eso hay que comprobarlo jugando.</p>` },
  { t: 'Qué hay de real en cómo se porta la rata', h: `<p>He tomado como guía las cifras de <a href="https://www.bfskinner.org/wp-content/uploads/2016/02/BoO.pdf" target="_blank" rel="noopener">«The Behavior of Organisms»</a> (Skinner, 1938). En el juego todo va unas <b>tres veces más rápido</b>, para que no sea eterno.</p>
    <div class="tabla"><table><thead><tr><th>Situación</th><th>En sus ratas</th><th>En el juego</th></tr></thead><tbody>
    <tr><td>Dejas de darle comida tras unos 100 premios</td><td>De 75 a 100 respuestas en una hora, a oleadas</td><td>Unas 70 en 20 minutos, 18 de ellas en el primero</td></tr>
    <tr><td>El primer minuto sin comida, si antes cobraba siempre</td><td><a href="${J.FUENTES.nist2021.url}" target="_blank" rel="noopener">A menudo insiste más</a>, aunque no siempre</td><td>De 14 por minuto a unas 33 durante 20 segundos</td></tr>
    <tr><td>Lo mismo, si cobraba solo a veces</td><td><a href="${J.FUENTES.lattal2020.url}" target="_blank" rel="noopener">Casi nunca aumenta</a></td><td>No aumenta, y aguanta algo más antes de aflojar</td></tr>
    <tr><td>Un rato después de haberlo dejado</td><td>A las 47 horas empezó muy por encima de como había acabado</td><td>Lo prueba otra vez a los pocos minutos, cada vez menos</td></tr>
    <tr><td>Una bolita cada cierto tiempo</td><td>De 3 a 6 respuestas por minuto, con esperas de 3 a 9 minutos</td><td>Unas 20 por minuto, con esperas de 20 segundos</td></tr>
    <tr><td>Una bolita cada muchas respuestas</td><td>Carreras de más de 100 por minuto y pausas al comer</td><td>Unas 65 por minuto contando las pausas</td></tr>
    <tr><td>Pedirle demasiado de golpe</td><td>Dos ratas no pasaron de 64 respuestas por bolita, y una dejó de responder</td><td>De 1 a 40 se planta. De 1 a 20 lo supera</td></tr>
    <tr><td>Comida gratis, haga lo que haga</td><td>Baja hasta una cuarta parte, sin llegar a cero</td><td>Baja más, de 17 a 1 por minuto, y tampoco llega a cero</td></tr>
    <tr><td>Pasa el tiempo sin ver la palanca</td><td>86 respuestas sin comida al momento, 69 tras 45 días</td><td>El tiempo no borra nada. Baja al hacerlo sin premio</td></tr></tbody></table></div>
    <p>Lo de olvidar y volver a aprender lo he sacado de aquí:</p>
    <div class="tabla"><table><thead><tr><th>Situación</th><th>En los estudios</th><th>En el juego</th></tr></thead><tbody>
    <tr><td>Se pone de pie sin que nadie la premie</td><td><a href="https://doi.org/10.1371/journal.pone.0185129" target="_blank" rel="noopener">19 veces en 5 minutos</a>, en un recinto nuevo: una cada 15 segundos</td><td>Una cada 20 segundos</td></tr>
    <tr><td>Se lava</td><td>Menos de una vez en esos 5 minutos</td><td>Una cada medio minuto. Exagerado, para que se vea</td></tr>
    <tr><td>Da una vuelta</td><td>No he encontrado ninguna cifra fiable</td><td>Gira cada 25 segundos y completa la vuelta cada 2 minutos. Es a ojo</td></tr>
    <tr><td>La vuelves a premiar cuando ya lo había dejado</td><td><a href="https://link.springer.com/article/10.3758/s13420-022-00552-2" target="_blank" rel="noopener">Aprende antes que la primera vez</a></td><td>De 2 a 3 bolitas, en vez de 6 a 8</td></tr>
    <tr><td>La vuelves a premiar después de castigarla</td><td>Ni antes ni después que la primera vez</td><td>Las mismas bolitas que la primera</td></tr></tbody></table></div>
    <p>También anda distinto. <a href="https://doi.org/10.1007/s004220050446" target="_blank" rel="noopener">Las ratas exploran</a> pegadas a las paredes y vuelven siempre a un mismo rincón, así que aquí hacen lo mismo. Y <a href="https://doi.org/10.1631/jzus.b2300562" target="_blank" rel="noopener">se lavan en orden</a>: patas, cara y cuerpo.</p>
    <p>Cuando ha medio aprendido aprieta poco: come despacio, se distrae y solo coge ritmo con práctica.</p>
    <p><b>Lo que es invención mía:</b> las barras y sus niveles, el ritmo al que se olvida un movimiento que no sea la palanca, cuánto queda de lo olvidado (entre el 6 y el 16 %, según la práctica) cuánto rato pasa junto a la palanca según lo que sepa, y que una investigación se acorte con más cajas. Que un solo sensor lo vea todo es una simplificación: el de <a href="${J.FUENTES.pear1987.url}" target="_blank" rel="noopener">1987</a> solo seguía la cabeza de una paloma. Y lo que castiga con descargas también es a ojo.</p>` },
  { t: 'Qué se puede moldear y qué no', h: `<p>Preguntabas si es real que algunas cosas no se dejan. Lo es, pero son pocas.</p>
    <p><b>Dar vueltas, sí.</b> Se ha entrenado a ratas a girar a cambio de agua (<a href="${J.FUENTES.szostak1986.url}" target="_blank" rel="noopener">1986</a>). Y una paloma de Skinner acabó dando vueltas por la jaula ella sola, porque la comida le caía justo entonces (<a href="${J.FUENTES.skinner1948.url}" target="_blank" rel="noopener">1948</a>).</p>
    <p><b>Lavarse la cara, no.</b> En <a href="${J.FUENTES.annable1979.url}" target="_blank" rel="noopener">1979</a> premiaron con comida tres gestos de aseo en ratas. Lavarse las patas y lavarse el cuerpo aumentaron. Lavarse la cara, no. Y al premiar la cara, lo que subía era lavarse las patas. En el juego pasa exactamente eso.</p>
    <p><b>Por qué.</b> La mejor pista viene de hámsteres (<a href="${J.FUENTES.shettleworth1980.url}" target="_blank" rel="noopener">1980</a>). Les daban un premio cada 30 segundos, hicieran lo que hicieran. Lo que hacían cuando el premio estaba al caer, como levantarse contra la pared, era después lo más fácil de enseñar. Lavarse la cara lo hacían en los ratos de en medio, y fue lo que menos subió. O sea: se enseña mejor lo que al animal ya le sale cuando espera comida. Los propios autores creen que hay más de una causa, así que no está cerrado.</p>
    <p><b>El segundo límite</b> llega más adelante, con la canica. La rata sabe hacer la secuencia perfecta y un día empieza a quedársela para morderla. Lo contaron los Breland con otros animales (<a href="${J.FUENTES.breland1961.url}" target="_blank" rel="noopener">1961</a>) y luego se vio en ratas, que tardaban en soltar unas bolas de metal y las roían (<a href="${J.FUENTES.boakes1978.url}" target="_blank" rel="noopener">1978</a>).</p>` },
  { t: 'Las descargas: qué se saca de ellas', h: `<p>Lo de «consecuencias» lo expliqué mal. No es un castigo para el jugador: es lo que enseña cada experimento.</p><ul>
    <li><b>El castigo</b> para la conducta en seco, pero no la borra. Al quitarlo, vuelve (<a href="${J.FUENTES.skinner1938.url}" target="_blank" rel="noopener">Skinner, 1938</a>; <a href="${J.FUENTES.estes1944.url}" target="_blank" rel="noopener">Estes, 1944</a>).</li>
    <li><b>El tono antes de la descarga</b> frena a la rata aunque la comida siga ahí. Así se aprendió a medir el miedo (<a href="${J.FUENTES.estesskinner1941.url}" target="_blank" rel="noopener">Estes y Skinner, 1941</a>).</li>
    <li><b>La evitación</b> mantiene a una rata trabajando sin un solo premio, solo para que no pase nada (<a href="${J.FUENTES.sidman1953.url}" target="_blank" rel="noopener">Sidman, 1953</a>).</li></ul>
    <p>Son tres investigaciones en cadena. No hacen falta más descargas que esas para avanzar.</p>` },
  { t: 'Por dónde tiraría', h: `<ul class="si">
    <li><b>La curva como protagonista.</b> Que un jugador experto sepa qué programa lleva una caja solo con mirar su línea.</li>
    <li><b>Descubrir por accidente.</b> El atasco, las bolitas que se acaban, la rata que se planta. Lo mejor aparece cuando algo sale mal.</li>
    <li><b>Más que hacer con una sola caja.</b> Es lo más original que tiene. Más movimientos que enseñar y más objetos, antes de llenar el laboratorio de ratas.</li>
    <li><b>Investigaciones que piden algo raro.</b> Una rata concreta, dos programas seguidos o no tocar nada en un buen rato.</li></ul>` },
  { t: 'Por dónde no', h: `<ul class="no">
    <li><b>Compras que no se notan.</b> Cada una tiene que verse al momento: otra cosa en la caja, más bolitas por tanda o las manos libres antes.</li>
    <li><b>Cada vez más ratas.</b> Doce ya llenan tres o cuatro investigaciones a la vez.</li>
    <li><b>Tiempos reales.</b> La forma de aprender y olvidar sale de los estudios, pero acelerada. Una rata de verdad tarda horas.</li>
    <li><b>Trucos para que no lo sueltes.</b> Sin rachas, sin avisos y sin premio por volver.</li></ul>` },
  { t: 'Lo que falta', h: `<ul><li>Probarlo en móviles de verdad. Solo lo he visto en móviles simulados.</li><li>Ajustar tiempos y precios con partidas de personas.</li><li>Decidido pero para más tarde: que pasen cosas mientras esperas.</li><li>Aparcado porque aún no has llegado: las palomas, que ya se pueden jugar pero siguen con el dibujo antiguo, y las cajas que avisan cuando pasa algo raro, que he quitado hasta que hagan algo de verdad.</li><li>Ideas sin hacer: cafeína, principio de Premack, aversión al sabor, programas encadenados.</li><li>Repasar las fichas que solo tienen la referencia: existe, pero no he leído el texto original.</li></ul>` },
];

// Lo que se abre con el signo de interrogación, al lado de las barras.
{
  const f = (id, txt) => `<a href="${J.FUENTES[id].url}" target="_blank" rel="noopener">${txt}</a>`;
  // Una rata del juego, que antes cobraba siempre. Veces por minuto, cada medio minuto; el comedero se apaga tras las cuatro primeras.
  const V = [12, 14, 16, 14, 32, 6, 6, 6, 0, 2, 6, 2, 2, 0, 8, 6, 4, 2, 2, 2, 0, 6, 4, 2], X = (i) => 34 + (i + 0.5) * 13, Y = (v) => 118 - v * 2.3;
  const curva = `<svg class="extingue" viewBox="0 0 352 150" role="img" aria-label="Veces por minuto que una rata del juego aprieta la palanca. Con comida, unas 14. Al quitarla sube a 32, baja a 6 en un minuto, y a los cinco minutos vuelve a subir a 8 un momento.">
    <path class="eje" d="M34 118H346M34 72H346M34 26H346"/><path class="corte" d="M${34 + 4 * 13} 12V118"/>
    <text x="28" y="122" text-anchor="end">0</text><text x="28" y="76" text-anchor="end">20</text><text x="28" y="30" text-anchor="end">40</text>
    <text x="${30 + 4 * 13}" y="136" text-anchor="end">Con comida</text><text x="${38 + 4 * 13}" y="136">Sin comida, 10 minutos</text>
    <path class="linea" d="M${V.map((v, i) => `${X(i)} ${Y(v)}`).join('L')}"/>
    <circle cx="${X(4)}" cy="${Y(32)}" r="4"/><circle cx="${X(5)}" cy="${Y(6)}" r="4"/><circle cx="${X(14)}" cy="${Y(8)}" r="4"/>
    <text class="di" x="${X(4) + 9}" y="${Y(32) + 5}">1. Insiste</text><text class="di" x="${X(6) - 6}" y="${Y(11)}">2. Se apaga</text><text class="di" x="${X(14) - 10}" y="${Y(8) - 14}">3. Lo prueba otra vez</text></svg>`;
  J.APRENDE = {
    globo: 'Lo que premias, lo repite. Si deja de caer comida, primero insiste, luego se apaga deprisa y de vez en cuando lo prueba otra vez. Pulsa para ver los estudios.',
    ficha: `<h2 id="fTitulo">Cómo aprende una rata</h2>
      <h3>Cómo se lee cada barra</h3><ul class="leeBarra">${[['fin crece', 60, '', 'Rayas claras: lo está aprendiendo. Acaba de caerle comida por hacerlo.'], ['fin baja', 60, '', 'Rayas rojas: se le está olvidando. Lo hace y no cae comida, o se lleva una descarga.'], ['fin', 60, '', 'Sin rayas: ahora mismo ni sube ni baja.'], ['fin', 60, '<u style="left:18%"></u>', 'La marca negra es lo que no olvidará nunca del todo.'], ['g0', 60, '', 'El color es el nivel. Azul, los primeros pasos; verde, el último. En medio puede haber morado o naranja.']].map(([c, n, u, t]) => `<li><div class="nivel ${c}"><i style="width:${n}%"></i>${u}</div><span>${t}</span></li>`).join('')}</ul>
      <h3>Lo que premias, lo repite</h3><p>Aprende rápido. De 78 ratas de Skinner, 20 apretaron a buen ritmo tras la primera bolita, y casi todas las demás tras unas pocas (${f('skinner1938', '1938')}). Las primeras son las que más enseñan. También midió que una bolita dos segundos tarde hace un tercio menos de efecto.</p>
      <h3>La palanca va por fases</h3><p>Primero se acerca, luego se pone delante y al final la aprieta. Es una sola barra, pero por dentro son pasos de una cadena, y cada paso se puede apagar por separado (${f('skinner1938', '1938')}). Pero están unidos: en ratas, al apagar el primer paso se debilitó el segundo (${f('thrailkill2015', 'Thrailkill y Bouton, 2015')}), y al revés también (${f('thrailkill2016', '2016')}). Por eso una rata que no se acerca casi no aprieta. En esos estudios los pasos eran apretar y tirar de una cadena; aplicarlo a acercarse es cosa mía.</p>
      <h3>Y se olvida al revés</h3><p>Sin comida, primero deja de apretar y todavía se acerca. Luego deja también de acercarse, y hay que volver a enseñárselo. Esto es una decisión del juego: para apretar hay que llegar hasta allí, pero no he encontrado ningún estudio que mida qué se apaga antes.</p>
      <h3>Si se atasca, pide menos</h3><p>Al moldear se pide algo que la rata ya hace a veces, y se ajusta a cómo va (${f('galbicka1994', 'Galbicka, 1994')}). Si se le pasa lo de acercarse, la zona del suelo vuelve a salir y se lo puedes enseñar otra vez.</p>
      <h3>Se puede pedir un poco más</h3><p>Cuando lo de siempre deja de tener premio, prueba cosas que casi nunca hacía (${f('neuringer2001', 'Neuringer y otros, 2001')}). Por eso, al llenarse «Girar un poco», empiezan a salir medias vueltas. Premias esas y sigues.</p>
      <h3>Si deja de caer comida</h3>${curva}<p class="pie">Una rata de este juego, simulada. Veces por minuto que aprieta la palanca.</p>
      <ol><li><b>Insiste.</b> Al principio lo hace más. No pasa siempre: se ve sobre todo en el primer minuto (${f('nist2021', 'Nist y Shahan, 2021')}), y casi nunca si antes ya cobraba solo a veces (${f('lattal2020', 'Lattal y otros, 2020')}).</li>
      <li><b>Se apaga.</b> Cae deprisa y a oleadas: para, vuelve, para más rato. Tras unas cien bolitas, las ratas de Skinner dieron de 75 a 100 respuestas en balde antes de dejarlo.</li>
      <li><b>Lo prueba otra vez.</b> Una de esas ratas volvió a la caja a las 47 horas y empezó a un ritmo muy superior al del final. Cada vez que pasa, dura menos.</li></ol>
      <h3>Nunca se borra del todo</h3><p>El tiempo solo no apaga casi nada: lo apaga hacerlo sin premio. Y si vuelves a premiarlo, lo recupera antes que la primera vez. Si lo quitaste con castigo, no hay esa ventaja (${f('broomer2023', 'Broomer y Bouton, 2023')}).</p>
      <h3>Hay cosas que casi no suben</h3><p>Lavarse la cara, por ejemplo. Al premiarla con comida, lo que subió fue lavarse las patas (${f('annable1979', 'Annable y Wearden, 1979')}). Parece que se enseña mejor lo que al animal ya le sale cuando espera comida (${f('shettleworth1980', 'Shettleworth y Juergensen, 1980')}), pero la causa no está cerrada.</p>
      <h3>Lo que hace por su cuenta</h3><p>Se pone de pie, gira y se lava sin que nadie la premie. En un recinto nuevo, unas 19 veces de pie en 5 minutos (<a href="https://doi.org/10.1371/journal.pone.0185129" target="_blank" rel="noopener">Hu y otros, 2017</a>).</p>
      <h3>Lo que cambia en el juego</h3><p>Todo va unas tres veces más deprisa, y al dejar de premiar cae todavía antes. La barra sube poco a poco para que se vea, pero en una rata concreta el cambio suele ser de golpe (${f('gallistel2004', 'Gallistel y otros, 2004')}). Y no he encontrado cuánto tarda en olvidarse un movimiento que no sea la palanca: esa parte es a ojo.</p>
      <p><button class="gordo">Cerrar</button></p>`,
  };
}

// Lo que ya se contestó: [pregunta, respuesta, cómo ha quedado]
J.DECIDIDO = [
  ['¿Cómo se ve la caja por dentro?', 'Isométrica', 'Solo isométrica. El laboratorio entero sigue viéndose de perfil.'],
  ['¿Qué estilo visual?', 'Cuaderno', 'Cuaderno por defecto y Plano como alternativa, en Notas, Ajustes. Los otros cuatro están borrados.'],
  ['¿Qué hacemos con las descargas?', 'Jugable', 'Tres investigaciones: castigo, miedo y evitación. El peso está en lo que se aprende; lo explico en Rumbo.'],
  ['¿Cuánta fidelidad histórica?', 'Hechos reales, orden libre', 'Primero, que se acerque al comedero, como hacía Skinner. Luego la palanca, y después ponerse de pie, dar vueltas… y lavarse la cara, que no sale.'],
  ['¿A quién manejas?', 'Alguien anónimo', 'Nunca se dice tu nombre. Los investigadores reales salen en las fichas.'],
  ['¿Cuánto hace el jugador?', 'Manual al principio y para lo especial', 'Las bolitas las das tú hasta que compras el comedero. El sensor hace el moldeamiento inicial por ti, más despacio. Los trucos, siempre a mano.'],
  ['¿Las ratas son individuos?', 'Con nombre y carácter', 'Siete caracteres y una velocidad de aprendizaje. Puedes cambiar una rata pagando, criar ratas mejores o enriquecer la jaula para ayudar a las lentas.'],
  ['¿Aparatos por caja o para todas?', 'Por caja', 'Cada caja tiene los suyos. Se pagan la palanca, el comedero y el sensor; de lo demás, el primero es gratis. Con el taller, un botón prepara todas las cajas de una investigación.'],
  ['¿Bastan tres recursos?', 'Sí', 'Han quedado en dos, dinero y bolitas. Los datos los he quitado al dejar de ser un incremental.'],
  ['¿Metemos palomas?', 'Segunda especie', 'Un palomar con hasta 4, al convencer al departamento con 6 ratas.'],
  ['¿Tiene final?', 'De 3 a 6 horas', 'Sí. Se abre al cerrar las cuatro ramas del árbol y después puedes seguir.'],
  ['¿Cuánto texto?', 'Frase y ficha larga', 'La ficha larga se abre al publicar, con enlaces a las fuentes. Se puede desactivar en Ajustes.'],
  ['¿Dónde se juega?', 'Web, y en móvil ya', 'En móvil el juego ocupa la pantalla, con el botón abajo. Funciona en vertical y tumbado.'],
  ['¿Y si el móvil es pequeño?', 'Dos formas de bajar', 'Si arrastras abajo, se mueve solo el panel. Si arrastras sobre la rata, sube todo y el panel gana sitio. Arriba a la derecha, el zoom, que sigue a la rata.'],
  ['¿Se ve qué está haciendo?', 'Sí, de momento siempre', 'El texto de arriba a la izquierda, y un contorno amarillo cuando una bolita contaría para algo. Puestos para probar: se cambian en Datos. Más adelante habrá que conseguirlos.'],
  ['¿Cada cuánto cambia de acción?', 'Un segundo como poco', 'Hace una pausa entre una cosa y otra, y el texto ya no parpadea.'],
  ['¿De dónde sale cada cosa?', 'De un estudio, con enlace', 'En las fichas, en los aparatos y en Rumbo. Lo que es invento del juego o está a ojo, lo pone.'],
  ['¿El juego avisa de cuándo dar la bolita?', 'Solo en el tutorial', 'El botón se ilumina en las dos primeras investigaciones. Después hay que mirar.'],
  ['¿Y si la das a destiempo?', 'Un poco menos', 'La rata tiene menos claro que la comida viene de la palanca, y gastas la bolita. Ningún nivel se pierde.'],
  ['¿Y si acaba de cambiar a otra cosa?', 'Cuenta', 'Tienes algo más de un segundo de margen. Y si casi lo hace, la bolita ni suma ni resta.'],
  ['¿Hay que elegir qué se moldea?', 'No, y sin pasos', 'La bolita premia lo que estuviera haciendo. Cada movimiento tiene su barra. Al llenarse se vacía, cambia de color y pide algo más: girar un poco, media vuelta, la vuelta entera.'],
  ['¿Cómo sé por dónde va?', 'Cada nivel, su postura y su color', 'Levantar las patas, ponerse de pie y estirarse hasta arriba se distinguen a la vista, y el texto de arriba a la izquierda usa las mismas palabras que la barra.'],
  ['¿Cómo se consigue dinero?', 'Moldeando y publicando', 'Cada barra llena da 3 $, y la última de cada movimiento, 6 $. Publicar da entre 20 y 220 $. No hay paga fija. Si te quedas sin dinero, cambiar de rata es gratis, y moldear a la nueva vuelve a pagar.'],
  ['¿Acercarse y apretar son lo mismo?', 'Una barra con tres fases', 'Acercarse, ponerse justo delante y apretar. Sin comida va al revés: deja de apretar, aún se acerca un rato y al final también eso se le pasa. Entonces se le vuelve a enseñar.'],
  ['¿Con qué se empieza?', 'Sin palanca', 'Lo primero es enseñarle a acercarse al comedero. Con eso compras la palanca, 15 $, que va al lado, y luego el comedero automático, 30 $.'],
  ['¿El comedero premia otras cosas?', 'Sí, con un solo sensor', 'Se paga una vez en cada caja y ve todos los movimientos: estirarse, dar la vuelta, lavarse y los que vengan. También puedes elegir que premie acercarse a la palanca. Si cambias de rata, se queda.'],
  ['¿Qué cuenta la curva acumulativa?', 'Lo que se está premiando', 'Apretar la palanca, acercarse, estirarse, dar vueltas o lavarse, cada cosa con su color. Con el comedero apagado, cuenta lo que premies tú a mano, desde la segunda bolita seguida por lo mismo. Una raya blanca marca cada cambio de premio o de programa. Si haces varios en menos de cinco segundos, solo queda el último.'],
  ['¿Cómo aprende y cómo olvida?', 'Como en los estudios', 'Si deja de caer comida, primero insiste, luego cae deprisa y de vez en cuando lo prueba otra vez. Se explica en el signo de interrogación, junto a las barras.'],
  ['¿Dónde están los números?', 'En Datos', 'Un apartado para probar: dinero, premios, precios y cómo va cada movimiento por dentro.'],
  ['¿Hace la rata solo lo que toca?', 'No, va por libre', 'Aunque esté aprendiendo se va a la otra esquina, y desde la palanca también. Puede apretarla antes de que se lo pidas: si la premias, cuenta el doble que acercarse.'],
  ['¿Da vueltas o se levanta sin enseñárselo?', 'Sí, de vez en cuando', 'Al azar, cada 20 o 30 segundos. Solo lo hace mucho si lo premias.'],
  ['¿Se olvida lo que aprende?', 'Sí, hasta un mínimo', 'Se va el doble de rápido que antes: en un minuto lo hace la mitad, y en dos, un tercio. Queda más cuanto más lo hayas practicado.'],
  ['¿Y si lo vuelves a premiar?', 'Lo aprende mucho antes', 'Tenías razón, está medido en ratas. La barra sube hasta tres veces más deprisa. Hay una investigación sobre esto, «Lo olvidado vuelve antes».'],
  ['¿Cómo se ve lo que sabe?', 'Una barra por movimiento', 'En la caja, con las veces que lo hace por minuto y una marca negra en lo que conservaría. Con rayas claras, lo está aprendiendo. Con rayas rojas, se le está olvidando.'],
  ['¿Cómo es la rata?', 'Dibujo nuevo', 'Columna que se dobla, patas de verdad, hocico, pelo y manchas distintas en cada una. El manto sale del nombre, así que siempre es el mismo.'],
  ['¿Cómo se mueve?', 'Menos artificial', 'Hace curvas, acelera, frena, se para a oler y mira a los lados. Va pegada a la pared y tiene su rincón. Arrastra la cola y come sentada.'],
  ['¿Se ven todas las cajas desde el inicio?', 'Sí, con un botón', '«Ver todas las cajas» enseña los estantes de perfil, aunque solo tengas una.'],
  ['¿Fabricar bolitas es gratis?', 'Te ocupa las manos', 'Tres segundos por tanda, y mientras tanto no puedes dar ninguna ni empezar otra. El comedero sigue a lo suyo.'],
  ['¿Se puede ir comprando?', 'Sí, las compras siguen', 'Apartado de bolitas en la tienda desde el principio: molde, rodillo, máquina y tolva, con varios niveles cada uno.'],
  ['¿Cómo se comporta la rata?', 'Más real y algo más ágil', 'Ajustada a las cifras de Skinner, a triple velocidad. Aprieta poco cuando ha medio aprendido. La comparación está en Rumbo.'],
  ['¿Cuándo se programa el comedero?', 'En cuanto lo compras', 'Empieza con «Apagado» y «Cada vez que apriete». Intervalos, razones y los demás llegan al publicar, y eliges el número.'],
  ['¿Cómo se eligen las investigaciones?', 'Un árbol como el de Civilization', 'Pestaña Árbol, de izquierda a derecha y con enlaces curvos. Solo se ve el nombre de lo siguiente; lo lejano es un dibujo sin nombre.'],
  ['¿Es un incremental?', 'No como tal', 'Varias investigaciones a la vez, cada una con su espera. Más de cuatro ratas en la misma no ayudan.'],
  ['¿Y la caja de control?', 'Obligatoria y barata', 'Cuesta 15 $ y se compra tras publicar «Condicionamiento operante». Es una rata a la que nunca le cae comida, y solo sirve para comparar. Hace falta tenerla para empezar las demás investigaciones con ratas. Se asigna a una, y su curva sale en azul solo en las ratas de esa, contando lo mismo que se le premia a cada una. Se puede mover cuando quieras. Siempre es una rata del montón: ni de las que más se mueven ni de las que menos.'],
  ['¿Y una rata de control que sea un clon?', 'Sí, para probar', 'Mientras una rata participa en una investigación, el juego lleva una copia de cómo estaba al entrar, a la que no le cambia nada. Es la línea amarilla a rayas, tanto en la curva de la caja como al publicar. Si la rata cambia de investigación, estrena clon. En un laboratorio de verdad no se puede hacer.'],
  ['¿Cómo avanza una investigación?', 'Por datos', 'Cada una pide una cantidad fija y empieza en cero. Más ratas, más datos por segundo. Si quitas una, lo reunido se queda.'],
  ['¿Vale cualquier rata?', 'Depende del estudio', 'Cada uno dice qué tiene que saber la rata. Para la extinción, la barra de apretar llena. Si no cumple, no cuenta todavía, y hay un botón para que aprenda sola. Solo la canica se enseña a mano.'],
  ['¿Cómo sé si una rata no sabe usar la palanca?', 'Un aviso amarillo', 'Sobre la caja y en la estantería: «Sin moldear», «A medio moldear» o «Ya no usa la palanca».'],
  ['¿Se castigan otros movimientos?', 'Sí, más adelante', 'Con suelo electrificado y el sensor, una descarga cada vez que lo haga. Al quitarla, vuelve.'],
  ['¿Cuándo llega el taller?', 'Más tarde', 'Ahora se abre al publicar la batería. Hasta entonces, las cajas se preparan a mano.'],
  ['¿Doce ratas?', 'Sí', 'Y hasta cuatro palomas.'],
  ['¿Que pasen cosas mientras esperas?', 'Sí, pero más tarde', 'Primero, más que hacer con una sola caja.'],
  ['¿Llevarse la partida a otro aparato?', 'No hace falta', 'Cada móvil con la suya.'],
  ['¿Qué pasa con la rata que cambias?', 'Vuelve al criadero', 'Pagas y pierdes lo entrenado.'],
  ['¿Sigue cuando cierras el juego?', 'No', 'Se para del todo, también al cambiar de pestaña del navegador o apagar la pantalla.'],
  ['¿Se guarda la partida?', 'Sí, en cada navegador', 'Dinero, compras, investigaciones y cada caja con su animal, su nombre y lo que sabe. Dónde estaba cada rata no se guarda. Cada persona tiene su partida en su móvil.'],
  ['¿Se pueden guardar varias partidas?', 'Sí, tres copias', 'En «Partidas», sobre el dibujo de la caja. Son aparte de la que se guarda sola, y puedes volver a cualquiera.'],
  ['¿Se puede ir más deprisa?', '×1, ×2, ×3 y ×5', 'Los botones están sobre el dibujo de la caja. En Datos hay además un ×20, para probar.'],
  ['¿Qué se ve al publicar?', 'La curva de cada rata', 'Las de todas las que participaban, una al lado de otra y a la misma escala. Con menos y más eliges cuánto rato se ve.'],
  ['¿Cuánto debe enganchar?', 'Contenerse', 'Sin rachas, sin avisos en el móvil y con un final.'],
  ['¿Cómo se llama?', 'Razón variable', 'Nombre definitivo.'],
];

// rec = índice de la opción que recomiendo
J.DUDAS = [
  { id: 'control', p: '¿Cómo mejoramos la caja de control?', por: 'Ahora es una rata a la que nunca le cae comida, y solo puede estar en una investigación. Si tienes tres en marcha, dos se quedan sin ella. Enseña lo que haría una rata sin aprender nada. Se parece a las demás en la caja, en las horas que lleva dentro y en el carácter, que es del montón. No se parece en lo que sabe: al quitar la comida o al castigar, lo justo sería comparar con otra rata entrenada igual, a la que no se le cambia nada. El clon amarillo hace justo eso, pero es un truco del juego. Las palomas aún no tienen la suya.', rec: 0,
    ops: [['Poder comprar varias', 'Hasta cuatro, a 15 $ cada una, para que cada investigación tenga la suya.'], ['Poder elegir qué rata es', 'Dos clases de control: la que nunca cobra y la que aprende igual que las demás y sigue cobrando. Cada investigación dice cuál le va mejor.'], ['Dejarla así', 'Una sola, y la mueves de una investigación a otra.']] },
  { id: 'sensor2', p: '¿El sensor viene puesto en las cajas nuevas?', por: 'Ahora hay uno solo para todos los movimientos. Se paga una vez, 35 $, y se queda en esa caja aunque cambies de rata. Pero cada caja necesita el suyo.', rec: 0,
    ops: [['Se compra en cada caja', 'La mayoría de las ratas trabajan con la palanca y no lo necesitan.'], ['Viene puesto', 'Compras el primero y las cajas nuevas ya lo traen, como la palanca y el comedero.'], ['Uno para todo el laboratorio', 'Un pago y vale para todas las cajas, también las que ya tienes.']] },
  { id: 'ver', p: '¿Cómo se consiguen el texto y el contorno amarillo?', por: 'Dijiste que en el futuro se desbloquearan por separado. Ahora los dos están puestos, para probar.', rec: 0,
    ops: [['Comprándolos', 'El texto, barato y pronto: un cuaderno de observación. El contorno, después y movimiento a movimiento.'], ['Al llenar una barra', 'Cuando la rata completa el primer nivel de un movimiento, ya sabes reconocerlo y se marca.'], ['Con el sensor', 'La caja que lo tiene los enseña. Sin sensor, hay que mirar a la rata.']] },
  { id: 'olvido2', p: '¿Ahora olvida al ritmo adecuado?', por: 'Dijiste que era lento. Ahora, sin bolitas, en un minuto lo hace la mitad de veces y en dos, un tercio. Algo que solo has premiado cinco veces se va en un minuto.', rec: 0,
    ops: [['Sí, así', 'Se nota enseguida, y lo muy practicado aguanta algo más.'], ['Más rápido todavía', 'Medio minuto y casi fuera.'], ['Un poco más lento', 'Que dé tiempo a enseñar dos cosas a la vez.']] },
  { id: 'paga', p: '¿Cuánto debe pagar una barra?', por: 'Ahora da 3 $, y la última de cada movimiento, 6 $. Una rata que lo aprende todo te da unos 40 $. La palanca cuesta 15 $ y el comedero, 30 $.', rec: 0,
    ops: [['Así está bien', 'Moldear paga las primeras compras. Luego mandan las investigaciones.'], ['Más', 'Que entrenar ratas nuevas sea una forma de vivir.'], ['Solo la primera vez', 'La segunda rata que aprende lo mismo ya no da nada.']] },
  { id: 'una', p: '¿Qué añado primero a una sola caja?', por: 'Dijiste que aún queda mucho que hacer con una caja. Estas son las que veo.', rec: 0,
    ops: [['Más movimientos', 'Saltar, tirar de una cuerda, meter el hocico en un agujero. Cada uno con su barra. El sensor que ya tengas los verá sin pagar más.'], ['Enseñar secuencias', 'Que haga una cosa y luego otra para cobrar: girar y después apretar.'], ['Más objetos', 'Una rampa, un túnel, una pelota. Cambian lo que hace por su cuenta.'], ['Medir antes de premiar', 'Un minuto sin tocar nada para saber cuánto lo hace sola, como en un experimento de verdad.']] },
  { id: 'nivel', p: '¿Una barra puede bajar de nivel?', por: 'Ahora la barra se vacía si no lo premias, pero el nivel que pide no baja nunca.', rec: 0,
    ops: [['No', 'Lo que ya entendió, entendido está.'], ['Sí, si lo dejas mucho', 'Tendrías que volver a empezar por «Girar un poco».']] },
  { id: 'rata2', p: '¿Qué le toca ahora al dibujo?', por: 'La rata es nueva: cuerpo, patas, pelo y manchas.', rec: 0,
    ops: [['La paloma igual', 'Sigue con el dibujo antiguo y ahora desentona.'], ['Más vida en la rata', 'Que duerma, que se asuste, que se acerque cuando vas a dar comida.'], ['La caja', 'Mejor luz, cristal y materiales.'], ['Nada, vale', 'Primero más cosas que hacer.']] },
  { id: 'datos', p: '¿Qué hago con el apartado Datos cuando esté acabado?', por: 'Lo he puesto porque estamos probando. Enseña los premios y cómo va cada movimiento por dentro.', rec: 1,
    ops: [['Quitarlo', 'En el juego final se mira a la rata, no a una tabla.'], ['Dejar solo lo de la rata', 'Como el cuaderno del laboratorio, sin precios ni trampas.'], ['Dejarlo entero', 'A quien le gusten los números, que los tenga.']] },
  { id: 'cajas', p: '¿Se entiende ahora lo de las cajas?', por: 'Una caja es una rata. Eliges cuáles participan en cada investigación y, con más ratas en la misma, acaba antes. Al tocar una rata libre te propone dónde ponerla.', rec: 0,
    ops: [['Sí, así', 'Repartir ratas es la decisión principal a partir de la segunda caja.'], ['Que se repartan solas', 'Cada rata libre se apunta a lo que más falta haga, y tú la cambias si quieres.'], ['Una rata, una investigación', 'Sin equipos. Más cajas solo sirven para tener más cosas a la vez.']] },
  { id: 'espera', p: '¿Cuánto debe durar una investigación?', por: 'Las primeras, de 2 a 10 minutos con una rata. Las últimas, cerca de 40, que con cuatro ratas se quedan en 20.', rec: 0,
    ops: [['Como está', 'Con tres o cuatro a la vez, siempre hay alguna a punto.'], ['Más cortas', 'Partidas de unas dos horas.'], ['Más largas', 'Para dejarlo abierto y volver de vez en cuando.']] },
];
