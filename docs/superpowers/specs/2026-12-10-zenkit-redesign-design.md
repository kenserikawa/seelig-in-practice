# Diario de la Buena Suerte — rediseño con Zenkit

Fecha: 2026-12-10 · Estado: aprobado («Sí, la paleta me vale, adelante con todo. A con los colores mejor»)

## Intención

La primera versión funciona, pero se siente como un formulario: escribes, contestas, guardas, miras una lista.
El autor quiere que sea **más interactiva** y que el proyecto siga las directrices de
[Zenkit](https://rgdlr.github.io/zenkit) (reglas de código + skills de UI, UX, accesibilidad, metadatos,
rendimiento, seguridad y verificación para agentes). Zenkit se instala **solo en este proyecto**
(`.claude/skills/zenkit-*` y `CLAUDE.md`) para que cualquier agente que toque el repo siga las mismas reglas.

## Objetivos

- Aspecto Zenkit tal cual (decisión B): fondo blanco / negro en oscuro, letra del sistema, un único acento azul
  `#0071e3`, líneas finas en lugar de cajas, contenedor de 720 px, márgenes 16/24 px, escala de espacios, radios
  y alturas de control de Zenkit.
- Color solo en los datos (decisión A del boceto): cada categoría conserva un color propio **únicamente** en su
  icono y en los granos del poso; la interfaz (botones, enlaces, foco, pestañas) usa solo el azul.
- Interacción inmediata y tranquila (zenkit-ux): respuesta al pulsar, entradas con muelle, hojas que suben desde
  abajo, deshacer en lugar de confirmar.
- Código según las reglas de Zenkit: identificadores en inglés, cero comentarios, HTML semántico, KISS.

## No objetivos

- No cambia el modelo ni las reglas de clasificación (spec del 10-12, tabla de categorías intacta).
- No cambia el formato de datos (`buenasuerte.v1`, `version: 1`): quien ya tenga apuntes los conserva.
- No se añaden cuentas, servidor, analítica ni peticiones a terceros.
- No se tocan la portada de `kenserikawa.github.io` ni su `robots.txt`/`sitemap.xml`.

## Anti-objetivos

- Que parezca un panel de control: nada de tarjetas por todas partes, sombras pesadas, degradados ni banners.
- Animaciones que estorben: nada que se repita sin que lo pidas, todo respeta `prefers-reduced-motion`.
- Perder datos al deshacer, al cambiar de pestaña o al cerrar una hoja.

## Enfoques considerados

- **A. Mantener la identidad propia** (títulos con serifa, colores del diario) y aplicar solo estructura,
  interacción y reglas de código de Zenkit.
- **B. Adoptar el aspecto de Zenkit tal cual.** ← elegido por el autor.
- Dentro de B, para las categorías: **color solo en los datos** ← elegido, frente a todo monocromo.

## Decisiones del autor

1. Instalar Zenkit y actualizar el proyecto con sus directrices.
2. Aspecto Zenkit (B), paleta por defecto de Zenkit.
3. Categorías con color propio solo en iconos y granos (A del boceto).
4. Propuestas del boceto aceptadas: pestañas abajo en móvil, «Guardar» al alcance del pulgar, pistas dentro del
   cuadro de texto, preguntas como interruptores de segmentos, el día se cambia tocando la fecha.

## Diseño

### Tokens

Zenkit por defecto (`zenkit-ui/references/tokens-and-patterns.md`), sin cambios:
`--bg #fff`, `--surface #f5f5f7`, `--surface-glass rgba(255,255,255,.82)`, `--ink #1d1d1f`,
`--ink-secondary #6e6e73`, `--ink-tertiary #8e8e93`, `--hairline rgba(0,0,0,.07)`,
`--hairline-strong rgba(0,0,0,.12)`, `--accent #0071e3`, `--ease-spring cubic-bezier(.22,1,.36,1)`,
espacios 4/8/12/16/24/32, radios 10/16/24/pill, controles 32/40/48, texto .875/1/1.25/1.75 rem, interlineado 1.2/1.5.
Oscuro: los valores de Zenkit (`#000`, `#1c1c1e`, `#f5f5f7`, `#98989d`, `#7c7c80`, líneas blancas al 10/18 %).

Mi decisión: en oscuro, el azul de texto y enlaces sube a `#2997ff` para cumplir 4,5:1 sobre negro; el botón
principal mantiene `#0071e3` con texto blanco.

Colores de categoría (mi decisión, ≥ 3:1 sobre su fondo, solo iconos y granos):

| Categoría | Claro | Oscuro |
|---|---|---|
| Buena Suerte | `#248A3D` | `#30D158` |
| Buena intención | `#C42B5D` | `#FF6482` |
| Por ver | `#A05A00` | `#FFB340` |
| Suerte | `#5856D6` | `#7D7AFF` |
| Espera | `#8E8E93` | `#98989D` |

### Estructura

- Contenedor 720 px centrado, márgenes 16 px (móvil) / 24 px (≥ 768 px), `min-height: 100dvh`,
  `env(safe-area-inset-*)`.
- Enlace «Saltar al contenido» antes de la navegación.
- Navegación: en móvil, barra de pestañas fija abajo con superficie translúcida (Hoy · Semana · La idea, icono +
  texto); en ≥ 768 px, una sola fila arriba con la marca y las pestañas.
- Títulos grandes de una palabra por vista; el resto de la jerarquía con tamaño y peso, sin cajas.

### Hoy

- Título: «Hoy», «Ayer» o «jueves, 3 de diciembre» según el día que se repasa; debajo, la fecha completa como
  control que abre el selector de fecha (el `input type=date` nativo, accesible, sin texto extra).
- Cuadro de texto sobre `--surface`, radio 16; su texto de ayuda es una de las cuatro pistas y cambia con cada
  hecho guardado (no con un temporizador). Desaparece la lista de pistas.
- Preguntas como interruptores de segmentos (radios nativos dentro de `fieldset`/`legend`). La segunda aparece
  con una transición al contestar «Sí» y se vacía al contestar «No».
- Vista previa «Quedará como [icono] Categoría».
- «Guardar»: en móvil, botón ancho fijo sobre la barra de pestañas; en escritorio, al final del formulario.
  Deshabilitado hasta que el hecho es válido.
- Al guardar: el hecho entra en la lista con la animación de entrada, el cuadro se vacía y recibe el foco.
- «Apuntado hoy»: filas separadas por líneas finas (icono de color, texto, categoría en gris). Tocar una fila abre
  una **hoja** con el formulario de edición y la acción «Borrar».
- Borrar no pregunta: borra y muestra un aviso «Borrado» con **Deshacer** durante unos segundos.

### Semana

- Título «Semana» y debajo «7–13 de diciembre» entre flechas anterior/siguiente (siguiente deshabilitada en la
  semana en curso).
- El poso: los granos (iconos de color) caen en orden al entrar en la vista, una vez; recuentos por categoría
  en una fila de cifras con su icono.
- Por ver: filas con «Abrió algo» / «No abrió». Al resolver, la fila sale con transición y aparece un aviso
  («Ahora es Buena Suerte» / «Ahora es Buena intención») con **Deshacer**.
- Día a día: listas agrupadas por día, mismas filas que en Hoy (solo lectura).

### La idea

- Texto breve: la frase central, la diferencia suerte / Buena Suerte en dos líneas y la leyenda de las cinco
  categorías como filas con su icono. Fuera los muros de texto.
- Ajustes como filas que abren **hojas**: «Recordatorio diario» (hora + añadir al calendario) y «Copia de tus
  apuntes» (exportar, importar con su confirmación, última copia).
- Privacidad en una línea; créditos en una línea.
- Primera visita: la misma vista con «Empezar el repaso de hoy» como acción principal (sin pestañas).

### Hojas y avisos

- Hoja: `<dialog>` modal nativo; en móvil sube desde abajo con radio 24 arriba, en escritorio es una ventana
  compacta centrada. Se cierra con Escape, tocando fuera o con «Cerrar»; devuelve el foco a quien la abrió;
  `overscroll-behavior: contain`.
- Aviso: una sola línea sobre la barra de pestañas, `role="status"`, con acción opcional «Deshacer»; desaparece
  a los 6 s o al pulsar otra cosa. Los fallos de guardado usan el mismo aviso, sin alarmas.

### Movimiento

- Pulsar: `scale(.96)` 0,15 s con muelle. Entradas: opacidad + 8 px, 0,32 s con muelle. Hojas: deslizamiento
  0,32 s. Granos: caída escalonada, máximo 10 escalones.
- Con `prefers-reduced-motion: reduce`, duraciones y retardos a 0.

### Metadatos, rendimiento y seguridad

- `<title>` y descripción de 50–60 / 120–155 caracteres, `canonical`, `robots index, follow`,
  `theme-color` claro/oscuro, `manifest.webmanifest`, `apple-touch-icon`, Open Graph y Twitter con imagen
  1200×630 propia en `site/img/`. JSON-LD `WebApplication`.
- CSP por `<meta>` (Pages no permite cabeceras): solo `'self'`, sin `unsafe-inline`; `referrer` `no-referrer`.
- Sin fuentes ni recursos externos.

### Código

- Reglas Zenkit: inglés en ficheros, símbolos, clases CSS y tokens; cero comentarios en HTML/CSS/JS (también en
  tests); HTML semántico.
- Mi decisión: los identificadores de categoría guardados (`buena-suerte`, `por-ver`…) se mantienen porque son
  datos ya guardados en navegadores, no símbolos; los títulos de los tests, los mensajes y todo el texto visible
  siguen en español.

## Verificación

- `npm test` en las dos zonas horarias.
- zenkit-verify: 375 px y 1280 px sin desbordes, claro y oscuro, consola limpia, Tab, Escape en hojas,
  movimiento reducido.
- Contraste: texto ≥ 4,5:1; iconos, foco y bordes de control ≥ 3:1, en ambos temas.
- zenkit-audit: `quick-audit.sh` y `npm audit`.

## Lo que queda al constructor

Medidas finas, iconos de pestañas, textos breves de La idea dentro de lo dicho, y la imagen social.
