# Razón variable (alfa)

Juego sobre un laboratorio de conducta: entrenas ratas en cajas de Skinner, montas varias investigaciones a la vez y avanzas por un árbol de descubrimientos reales del conductismo radical. Tiene final.

**Jugar: https://vilaboa0008.github.io/Juego-1/** (ordenador y móvil)

JavaScript y Canvas, sin librerías ni compilación. También se abre con doble clic en `index.html`. La partida se guarda en el navegador de cada persona (`localStorage`, clave `skinner-alfa-2`; las tres copias que puede guardar el jugador, en `skinner-hueco-1` a `3`) y no avanza con el juego cerrado.

## Pestañas

| Pestaña | Qué hay |
|---|---|
| Juego | El laboratorio de perfil y cada caja por dentro, en isométrica |
| Árbol | Las investigaciones, de izquierda a derecha: cuáles hay, cuáles se abren y cuáles están en marcha |
| Fichas | Los experimentos reales y enlaces a las fuentes |
| Aparatos | Qué era cada aparato y qué hace en el juego |
| Rumbo | Bucle, fases, por dónde tirar y qué falta |
| Estudios | Todos los estudios, los del juego y otros posibles, para marcar cuáles se quedan y copiarlo |
| Dudas | Decisiones pendientes, para contestar y copiar, y las ya tomadas |

Para probar sin jugarlo entero: Juego, Datos. Ahí están los premios, los precios, cómo va cada movimiento por dentro y los atajos para saltar a cualquier fase o acelerar el tiempo.

## Dónde tocar

| Quiero cambiar... | Archivo |
|---|---|
| Investigaciones: requisitos, sitio en el árbol, minutos, montaje y premio | `js/datos/descubrimientos.js` |
| Dibujos del árbol | `js/datos/iconos.js` |
| Fuentes y enlaces | `js/datos/fuentes.js` |
| Estudios posibles, que solo salen en Estudios | `js/datos/posibles.js` |
| Aparatos y precios | `js/datos/aparatos.js` |
| Textos de Rumbo y Dudas | `js/datos/textos.js` |
| Qué se puede moldear, en qué niveles y cuáles ve el sensor | `js/moldeo.js` |
| Caracteres, programas, movimiento y cómo aprende y olvida | `js/simulacion.js` |
| Marcha de las investigaciones, economía, guardado y atajos | `js/partida.js` |
| Dibujo de la rata, su manto y la paloma | `js/animales.js` |
| Formas de la caja y los aparatos | `js/modelos.js` |
| Vista del laboratorio, de la caja y el registro | `js/escenas.js` |
| Un estilo visual (cuaderno o plano) | `js/estilos/` |
| Pintado del árbol | `js/arbol.js` |
| Botones, paneles, ficha de investigación y bucle | `js/main.js` |
| Informe para arreglar fallos | `js/depura.js` |
| Diseño, también el de móvil | `css/estilo.css` |

Un objeto se modela una vez en 3D y sirve para todas las vistas y estilos. Un estilo es un «pincel» con siete funciones, `fondo`, `sombra`, `cara`, `trazo`, `bulto`, `vidrio` y `halo`, y cinco más para la rata: `piel`, `oreja`, `ojo`, `bigotes` y `dedos`.

## Probar los cambios

Hace falta Node 22 o posterior y Chrome. No hay nada que instalar.

| Orden | Qué hace | Tarda |
|---|---|---|
| `node pruebas/comprobar.js` | Errores de código, fuentes que faltan y partidas guardadas, también las antiguas | 2 s |
| `node pruebas/medir.js` | Cómo aprende, olvida y se mueve la rata, y tres partidas enteras. Solo enseña lo que ha cambiado | 15 s |
| `node pruebas/medir.js olvida` | Solo las medidas que empiezan así: `aprende`, `sensor`, `olvida`, `programa`, `ritmo`, `partida` | menos |
| `node pruebas/medir.js --guardar` | Da por buenas las cifras nuevas y rehace las tablas de Datos | 15 s |
| `node pruebas/ver.js` | Toca el juego en móvil y ordenador simulados. Fotos en `pruebas/salida` | 20 s |
| `node pruebas/ver.js --informe informe.txt` | Abre la partida de un informe copiado en Juego, Datos | 5 s |
| `node pruebas/todo.js` | Todo lo anterior | 30 s |

Saltan solas, así que no hace falta lanzarlas antes: `comprobar.js` al guardar una versión y `todo.js` al subir. Si algo falla, no se guarda o no se sube, y sale solo el error. Están en `pruebas/ganchos`. En otro ordenador se activan una vez con `git config core.hooksPath pruebas/ganchos`.

## Dinero

Llenar una barra da 3 $, y la última de cada movimiento, 6 $ (`J.PAGA`, en `js/partida.js`). Publicar da lo que diga `premio` en cada investigación. No hay paga fija. Con menos de 15 $, cambiar de rata es gratis, para que siempre se pueda ganar algo moldeando a otra.

## Fuentes

Cada ficha enlaza a su fuente y dice hasta dónde está comprobada: en el original, en el resumen o solo la referencia. Las de la última clase están por repasar.
