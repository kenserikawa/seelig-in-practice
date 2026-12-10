# Diseño — Diario de la Buena Suerte (`seelig-in-practice`)

Fecha: 2026-12-10 · Estado: pendiente de aprobación

## 1. Intención

Inspirado por la conversación de Tina Seelig en *The Diary of a CEO* (la suerte es como el viento: sopla para todos, lo que controlas es el tamaño de tu vela) y por *La Buena Suerte* de Álex Rovira y Fernando Trías de Bes (la suerte no depende de ti y no dura; la Buena Suerte consiste en crear circunstancias, y por eso dura).

La herramienta ayuda a **distinguir, al final de cada día, qué hechos fueron azar y cuáles fueron siembra**: qué hice que crea un buen poso de Buena Suerte y qué no. No mide resultados; mide lo que haces.

Es para el autor y para cualquiera que quiera usarla, publicada como página web pública.

## 2. Objetivos, no-objetivos y anti-objetivos

**Objetivos**
- Un repaso nocturno de ~5 minutos: apuntar hechos del día y clasificarlos con dos preguntas.
- Ver el «poso» semanal: cuánto se sembró, cuánto trajo el azar, qué quedó en espera y qué está por ver.
- Que alguien que no conoce a Seelig ni a Rovira entienda la idea en la primera visita.
- Que sea sencillo y fácil de validar, también en el código (lógica pura con tests).

**No-objetivos (v1)**
- Cuentas de usuario, sincronización entre dispositivos, servidor.
- Notificaciones push. (El recordatorio se resuelve con un evento de calendario.)
- App instalable / offline (PWA): candidata para v2, encima de esta misma base.
- Otros idiomas.

**Anti-objetivos** (si pasa esto, ha fallado aunque funcione)
- **Juzgar al usuario por el azar.** Lo que no dependía de ti nunca resta.
- **Gamificar.** Nada de rachas, puntos, medallas ni rankings: invitan a apuntar cosas para sumar.
- **Sacar datos del dispositivo.** La página no hace ninguna petición a terceros: sin analítica, sin CDNs, sin Google Fonts. Lo que escribes se queda en tu navegador.

## 3. El modelo: dos preguntas

Cada hecho se clasifica así:

1. **¿Dependía de ti?** Sí / No
   - **No** → **Suerte** (azar). Se apunta, no suma ni resta. La segunda pregunta no aparece.
2. **¿Abre una puerta nueva?** Sí / Quizá / No
   - **Sí** → **Buena Suerte** (siembra).
   - **Quizá** → **Por ver** (semilla plantada, aún sin saber si brota).
   - **No** → **Espera** (posponer, repetir lo de siempre, quedarse quieto).

«¿Dependía de ti?» es binaria a propósito. Si un hecho depende *en parte* de ti, se parte en dos: «me llamaron de la startup» (Suerte) y «les había mandado el CV» (Buena Suerte). La explicación de primera visita usa este ejemplo.

La pregunta mide **lo que hiciste**, no lo que salió: «Quizá» significa «no sé si esto cuenta como siembra».

**Por ver** se resuelve más tarde desde la vista semanal:
- **«Abrió algo»** → **Buena Suerte**.
- **«No abrió»** → **Buena intención**: actuaste y eso tiene valor, aunque no brotara. Se muestra en tono positivo, como lo que es; no cuenta como Buena Suerte ni como Espera y nunca resta.
- Si nunca se resuelve, se queda como semilla: no penaliza ni caduca.

Al resolver, la respuesta original («Quizá») se conserva; se añade el desenlace. El hecho sigue contando en la semana en que ocurrió, no en la que se resolvió.

| Dependía de ti | Abre una puerta | Desenlace | Categoría |
|---|---|---|---|
| No | — | — | Suerte |
| Sí | Sí | — | Buena Suerte |
| Sí | No | — | Espera |
| Sí | Quizá | sin resolver | Por ver |
| Sí | Quizá | abrió | Buena Suerte |
| Sí | Quizá | no abrió | Buena intención |

## 4. Pantallas

Tres vistas, navegación simple por pestañas arriba. Diseño *mobile-first*.

### 4.1 Hoy (el repaso)

```
┌─ Repaso del jueves 10 de diciembre ──────────┐
│  Pistas para recordar el día:                │
│   · ¿Qué te pasó que no esperabas?           │
│   · ¿Qué pequeño riesgo asumiste?            │
│   · ¿A quién diste las gracias?              │
│   · ¿Qué dejaste para otro día?              │
│                                              │
│  [ Escribe un hecho…                     ]   │
│  ¿Dependía de ti?          ( Sí ) ( No )     │
│  ¿Abre una puerta nueva?   ( Sí ) ( Quizá ) ( No )
│                              [ Guardar ]     │
│  Hoy                                         │
│   Buena Suerte · Le escribí a Ana            │
│   Suerte       · Me crucé con Ana            │
│   Por ver      · Comenté mi idea en la reunión│
│   Espera       · Pospuse llamar al banco     │
└──────────────────────────────────────────────┘
```

- Las pistas salen de las claves de Seelig (pequeños riesgos, gratitud, darle la vuelta a lo malo) y de Rovira (no dejar para mañana). Son ayuda para recordar, no un formulario.
- Cada hecho del día se puede editar y borrar.
- **Cambio de día:** si se abre antes de las 04:00, el repaso corresponde por defecto al día anterior (el repaso nocturno a veces pasa de medianoche). Se puede cambiar la fecha.

### 4.2 Semana (el poso)

- Semana natural (lunes a domingo), con navegación a semanas anteriores.
- Recuento por categoría (Suerte, Buena Suerte, Buena intención, Por ver, Espera) y la lista de hechos agrupada por día.
- Lista **Por ver** con todas las semillas sin resolver (de cualquier semana), cada una con «Abrió algo» / «No abrió».
- Sin gráficos de rendimiento ni comparaciones; como mucho una representación visual sencilla del poso acumulado.

### 4.3 Sobre la idea (y primera visita)

- En la primera visita se muestra una explicación breve antes de empezar: el viento y la vela (Seelig), crear circunstancias (Rovira), las dos preguntas y el ejemplo del CV. Se puede volver a abrir desde la pestaña «Sobre la idea».
- Créditos y enlaces a las fuentes. Ideas parafraseadas, sin citar texto largo del libro.
- Aquí también: **recordatorio** (elegir hora → descargar `.ics`), **exportar** e **importar** datos.

## 5. Datos y privacidad

- Todo en `localStorage` del navegador, bajo una única clave versionada (p. ej. `buenasuerte.v1`), con un campo `version` para migraciones futuras.
- Cada hecho: `id`, `date` (día al que pertenece, `YYYY-MM-DD`), `text`, `dependedOnMe` (bool), `opensDoor` (`yes` | `maybe` | `no` | `null`), `outcome` (`opened` | `not-opened` | `null`, solo para `maybe`), `createdAt`, `resolvedAt`.
- La categoría se **deriva** de las respuestas, no se guarda.
- **Exportar:** descarga un `.json`. **Importar** es *restaurar una copia*, no sincronizar: valida el fichero, muestra cuántos hechos trae y, tras confirmar, **reemplaza** los datos actuales. (Sin fusión: no hay `updatedAt` ni marcas de borrado, y la sincronización es un no-objetivo.)
- **Riesgo de borrado:** `localStorage` es la única copia y los navegadores pueden vaciarlo (Safari borra el almacenamiento de un sitio tras 7 días de uso sin visitarlo; otros, cuando falta espacio). Mitigación v1: pedir `navigator.storage.persist()` al guardar el primer hecho; explicarlo en la primera visita; y en «Sobre la idea», junto a Exportar, una línea discreta «Última copia: hace N días» / «Aún no has hecho ninguna copia». Nada de avisos emergentes.
- **Recordatorio:** se genera en el navegador un `.ics` con un evento diario (`RRULE:FREQ=DAILY`) a la hora elegida, en hora local (sin zona fija), con enlace a la página. Funciona con cualquier calendario.

## 6. Enfoques considerados

1. **Página estática sin compilación (elegido).** HTML + CSS + JavaScript con módulos nativos, sin framework. La lógica va en un módulo puro testeado con `node --test` (Node 22, sin dependencias). Se publica la carpeta `site/` tal cual. Única dependencia de desarrollo: `dirploy`. Coste: sin framework, ordenar la UI cuesta más si creciera mucho; con tres vistas no aplica.
2. **Vite + Preact/Svelte.** Componentes y recarga rápida, a cambio de compilación y decenas de dependencias para una pantalla y media. Contradice «sencillo y fácil de validar».
3. **PWA.** No es alternativa sino añadido a la 1; queda para v2.

Descartado todo lo que necesite servidor o cuentas: dirploy solo publica estáticos y los datos se quedan en el dispositivo.

## 7. Decisiones de implementación ya tomadas

**Estructura**
```
site/                 ← lo que se publica
  index.html
  css/
  js/core.js          ← lógica pura (clasificar, resolver, resumen semanal, fecha por defecto, .ics, validar/fusionar import)
  js/store.js         ← lectura/escritura en localStorage
  js/app.js           ← UI
test/core.test.js     ← node --test
package.json          ← scripts test y deploy; devDependency dirploy
dirploy.config.json
docs/superpowers/specs/
```
- Todas las rutas **relativas** (se sirve bajo `/seelig-in-practice/`).
- Para ver en local hace falta un servidor HTTP (los módulos no cargan con `file://`), p. ej. `python3 -m http.server -d site`.

**Diseño visual** (base: skill *ui-ux-pro-max*, adaptada)
- Paleta cálida de diario (la skill propone «Diary & Journal App»: marrón tinta `#92400E`, fondo crema `#FFFBEB`) más un verde trébol para Buena Suerte. Cada categoría tiene color **y** etiqueta/forma: nunca solo color.
- **Modo oscuro cálido** siguiendo `prefers-color-scheme`: se usa de noche.
- Tipografías del sistema (serif tipo Georgia/`ui-serif` para títulos, `system-ui` para el cuerpo): cero peticiones externas.
- Accesibilidad: contraste ≥ 4.5:1, objetivos táctiles ≥ 44 px, navegación por teclado con foco visible, `prefers-reduced-motion`, etiquetas visibles en el formulario. Iconos SVG en línea, no emojis.
- Movimiento mínimo: transiciones suaves de 150–250 ms, sin librerías de animación.

**Git y publicación**
- Repo local con la identidad personal del autor (configurada a nivel de repo, no global).
- Repo en GitHub: `kenserikawa/seelig-in-practice`.
- Publicación con dirploy en el *user site* `KenSerikawa.github.io`:
  - `path: "seelig-in-practice"` → `https://kenserikawa.github.io/seelig-in-practice/`
  - `branch: "master"` (dirploy asume `main`; el user site usa `master`).
  - `index: false`: el user site ya tiene portada propia; dirploy no debe tocarla. Nunca `--force`.
  - `nojekyll: false` (valor por defecto): no tocar la raíz del user site.
  - `localRepo: "../KenSerikawa.github.io"` (ya hay un clon local; acelera el despliegue).
  - Primer despliegue siempre con `--dry-run` antes.
- **Mismo origen que la portada:** la app vive en `kenserikawa.github.io`, el mismo origen que la portada del user site, que carga scripts de `unpkg.com` y fuentes de Google. Cualquier script de ese origen podría leer el `localStorage` de la app. Se acepta en v1: la promesa de privacidad se redacta con precisión («esta página no envía tus datos a ningún sitio»). Si se quisiera aislar del todo, la solución es un dominio propio, no código.

**Validación**
- Tests de `core.js`: las seis filas de la tabla de §3, resolver Por ver (conserva `opensDoor`, cuenta en la semana del hecho), resumen semanal (lunes–domingo), fecha por defecto antes/después de las 04:00, `.ics` bien formado, import válido/inválido y fusión por `id`.
- Comprobación manual en navegador (móvil 375 px y escritorio, claro y oscuro) antes de publicar.

## 8. Lo que queda al criterio de quien lo construya

- Diseño concreto de los componentes, espaciados y la representación visual del poso semanal, dentro de lo anterior.
- Textos de las pistas y de la explicación (tono cercano, breve, en español).
- Formato exacto del `.ics` y del JSON exportado, mientras cumplan lo descrito.
