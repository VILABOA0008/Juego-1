# Razón variable (nombre provisional, alfa)

Juego incremental sobre un laboratorio de conducta: ratas y palomas en cajas de Skinner, aparatos reales y los descubrimientos del conductismo radical como árbol de mejoras. Tiene final.

**Jugar: https://vilaboa0008.github.io/Juego-1/** (ordenador y móvil)

JavaScript y Canvas, sin librerías ni compilación. También se abre con doble clic en `index.html`. La partida se guarda en el navegador.

## Pestañas

| Pestaña | Qué hay |
|---|---|
| Juego | El laboratorio de perfil y cada caja por dentro, en isométrica |
| Investigaciones | Experimentos reales, cómo se juegan y enlaces a las fuentes |
| Aparatos | Qué era cada aparato y qué hace en el juego |
| Rumbo | Bucle, fases, por dónde tirar y qué falta |
| Dudas | Decisiones pendientes, para contestar y copiar, y las ya tomadas |

Para probar sin jugarlo entero: Juego, Notas, «Atajos para probar». Salta a cualquier fase o acelera el tiempo.

## Dónde tocar

| Quiero cambiar... | Archivo |
|---|---|
| Investigaciones, requisitos, costes y premios | `js/datos/descubrimientos.js` |
| Fuentes y enlaces | `js/datos/fuentes.js` |
| Aparatos y precios | `js/datos/aparatos.js` |
| Textos de Rumbo y Dudas | `js/datos/textos.js` |
| Qué se puede moldear y en qué pasos | `js/moldeo.js` |
| Caracteres, programas y comportamiento del animal | `js/simulacion.js` |
| Economía, guardado y fases de los atajos | `js/partida.js` |
| Dibujo de la rata y la paloma | `js/animales.js` |
| Formas de la caja y los aparatos | `js/modelos.js` |
| Vista del laboratorio, de la caja y el registro | `js/escenas.js` |
| Un estilo visual (cuaderno o plano) | `js/estilos/` |
| Botones, paneles y bucle | `js/main.js` |
| Diseño, también el de móvil | `css/estilo.css` |

Un objeto se modela una vez en 3D y sirve para todas las vistas y estilos. Un estilo es un «pincel» con siete funciones: `fondo`, `sombra`, `cara`, `trazo`, `bulto`, `vidrio` y `halo`.

## Fuentes

Cada ficha enlaza a su fuente y dice hasta dónde está comprobada: en el original, en el resumen o solo la referencia. Las de la última clase están por repasar.
