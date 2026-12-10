# Diario de la Buena Suerte

Un repaso de cinco minutos al final del día para separar **el azar** de **lo que siembras**.

Publicado en https://kenserikawa.github.io/seelig-in-practice/

## La idea

Tina Seelig compara la suerte con el viento: sopla para todo el mundo, pero cada cual decide el tamaño de su vela. Álex Rovira y Fernando Trías de Bes lo cuentan en *La Buena Suerte*: la suerte no depende de ti y dura poco; la Buena Suerte consiste en crear circunstancias, y por eso dura.

Cada noche apuntas lo que ha pasado y respondes dos preguntas:

| ¿Dependía de ti? | ¿Abre una puerta nueva? | Queda como |
|---|---|---|
| No | — | **Suerte** (ni suma ni resta) |
| Sí | Sí | **Buena Suerte** |
| Sí | Quizá | **Por ver** (lo resuelves más adelante) |
| Sí | No | **Espera** |

Un «Por ver» que abre algo pasa a Buena Suerte; si no abre nada, queda como **Buena intención**: haber actuado también cuenta.

La vista **Semana** muestra el poso: un frasco que se llena con un grano por cada hecho. Sin rachas, puntos ni comparaciones.

Toca un hecho para corregirlo o borrarlo; borrar y resolver un «Por ver» se pueden deshacer desde el aviso que aparece abajo. En el móvil se puede añadir a la pantalla de inicio.

## Privacidad

La página no envía tus datos a ningún sitio y no carga nada de terceros (ni analítica, ni fuentes externas). Todo se guarda en el `localStorage` de tu navegador. El navegador puede borrarlo si no usas la página en mucho tiempo, así que exporta una copia de vez en cuando desde «La idea» → «Copia de tus apuntes».

## Diseño

Sigue las directrices de [Zenkit](https://rgdlr.github.io/zenkit): blanco y negro, la letra del sistema y un único azul; el color de cada categoría aparece solo en sus iconos y en los granos del poso. Tiene modo oscuro, respeta «reducir movimiento», se usa entera con teclado y cumple los contrastes WCAG AA. Las reglas de Zenkit para agentes están en `.claude/skills/` (licencia MIT, ver `ZENKIT-LICENSE`) y las normas de código en `CLAUDE.md`.

## Desarrollo

HTML, CSS y JavaScript sin framework ni compilación. La lógica está en `site/js/core.js` y tiene tests.

```bash
npm test          # tests con node:test, en tu zona horaria y en America/Los_Angeles
npm run serve     # http://localhost:8080
npm run deploy    # publica site/ en kenserikawa.github.io/seelig-in-practice con dirploy
```

```
site/            lo que se publica
  js/core.js     clasificación, fechas, copia, recordatorio (sin DOM)
  js/store.js    guardado en localStorage
  js/ui.js       piezas de interfaz: iconos, segmentos, hojas y avisos
  js/app.js      rutas, guardado y repintado
  js/views/      Hoy, Semana y La idea
test/            tests de core y store
docs/superpowers diseño y plan
```

## Créditos

Inspirado en Tina Seelig (*The little risks you can take to increase your luck*, TED 2018; *The Diary of a CEO*) y en *La Buena Suerte* de Álex Rovira y Fernando Trías de Bes (2004). Las ideas están contadas con palabras propias; este proyecto no está vinculado a sus autores.
