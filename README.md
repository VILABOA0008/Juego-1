# Razón variable (nombre provisional)

Borrador de un juego incremental sobre un laboratorio de conducta: ratas en cajas de Skinner, aparatos reales y los descubrimientos del conductismo radical como árbol de mejoras.

JavaScript y Canvas, sin librerías ni compilación. **Para abrirlo, doble clic en `index.html`.**

## Pestañas

| Pestaña | Qué hay |
|---|---|
| Juego | Laboratorio en vista lateral y cada caja por dentro, en isométrica, cenital o las dos |
| Investigaciones | Experimentos reales, con su traducción a mecánica y lo fiable que es cada dato |
| Aparatos | Qué era cada aparato y qué hace en el juego |
| Estilos visuales | Seis estilos con los mismos modelos y una cámara que se puede mover |
| Rumbo | Bucle, fases, por dónde tirar y por dónde no, ejemplos de textos |
| Dudas | Decisiones pendientes, para contestar y copiar |

En «Atajos del borrador» (pestaña Juego) se puede acelerar el tiempo o ver el laboratorio completo.

## Dónde tocar

| Quiero cambiar... | Archivo |
|---|---|
| Investigaciones, costes y premios | `js/datos/descubrimientos.js` |
| Aparatos y precios | `js/datos/aparatos.js` |
| Textos de Rumbo y Dudas | `js/datos/textos.js` |
| Cómo se comporta la rata | `js/simulacion.js` |
| Economía y guardado | `js/partida.js` |
| Formas de la caja, los aparatos y la rata | `js/modelos.js` |
| Un estilo visual | `js/estilos/` |
| Vistas (ángulos de cámara) | `J.VISTAS` en `js/camara.js` |

Un objeto se modela una vez en 3D y sirve para todas las vistas y todos los estilos. Un estilo es un «pincel» con siete funciones: `fondo`, `sombra`, `cara`, `trazo`, `bulto`, `vidrio` y `halo`.

## Fuentes consultadas

- B. F. Skinner (1956), *A Case History in Scientific Method*, [PDF](https://aubreydaniels.com/sites/default/files/pdf/Skinner%20case%20history.pdf)
- B. F. Skinner (1938), *The Behavior of Organisms*, [PDF](https://www.bfskinner.org/wp-content/uploads/2016/02/BoO.pdf)
- G. B. Peterson (2004), sobre el descubrimiento del moldeamiento, [PMC1285014](https://pmc.ncbi.nlm.nih.gov/articles/PMC1285014)

Las fichas marcadas «Por contrastar» están escritas de memoria.
