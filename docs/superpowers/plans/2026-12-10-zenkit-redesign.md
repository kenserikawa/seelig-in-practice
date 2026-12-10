# Rediseño Zenkit — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Rehacer la interfaz del Diario con el aspecto y la interacción de Zenkit sin tocar el modelo ni los datos.

**Architecture:** Igual que v1: HTML/CSS/JS estático sin build; lógica pura en `site/js/core.js` con `node:test`;
vistas en `site/js/views/`; `site/js/ui.js` gana primitivas de hoja (`<dialog>`) y aviso con deshacer.

**Tech Stack:** Vanilla ES modules, CSS custom properties, `node --test`, Chrome headless para PNG.

**Spec:** `docs/superpowers/specs/2026-12-10-zenkit-redesign-design.md` (y el modelo de
`docs/superpowers/specs/2026-12-10-seelig-in-practice-design.md`).

## Global Constraints

- Tokens Zenkit por defecto, contenedor 720 px, márgenes 16/24 px, objetivos táctiles ≥ 44 px.
- Acento único `#0071e3` (texto/enlaces en oscuro `#2997ff`); colores de categoría solo en iconos y granos.
- Inglés en ficheros, símbolos, clases y tokens; cero comentarios en HTML/CSS/JS; texto visible en español.
- Formato de datos `buenasuerte.v1` / `version: 1` intacto; ids de categoría intactos.
- Texto del usuario solo por nodos de texto; CSP `'self'` sin `unsafe-inline`; ninguna petición a terceros.
- Movimiento: pulsar 0,15 s, entradas y hojas 0,32 s con `--ease-spring`; nada con `prefers-reduced-motion`.

## Review Focus

1. Deshacer tras borrar o resolver cuando entre medias otra pestaña ha guardado: no debe perder lo de la otra.
2. Hoja abierta y la página se repinta (evento `storage`, `visibilitychange`): la edición en curso no se pierde ni
   queda una hoja huérfana sin foco de vuelta.
3. Teclado y lector de pantalla en hojas y avisos: Escape, foco atrapado y devuelto, aviso anunciado sin robar foco.
4. Barra inferior fija y botón «Guardar» fijo: no tapan contenido ni el teclado virtual; zonas seguras respetadas.
5. CSP: nada de estilos o scripts en línea que el navegador bloquee en producción (consola limpia).

---

### Task 1: Zenkit en el proyecto e higiene de código

**Files:** `.claude/skills/**`, `CLAUDE.md`, todos los de `site/` y `test/` (solo comentarios y nombres).

- [ ] Commit de la instalación de Zenkit (`.claude/skills/zenkit-*`, `ZENKIT-LICENSE`, `CLAUDE.md`), spec y plan.
- [ ] Quitar todos los comentarios de HTML/CSS/JS y renombrar símbolos en español (`posoJar`, `.poso`…).
- [ ] `npm test` → 29/29 en ambas zonas. Commit.

### Task 2: Lógica nueva en core.js (TDD)

**Produces:** `reviewTitle(dateKey: string, now: Date): string` → `'Hoy'` si es la fecha por defecto del repaso
de `now`, `'Ayer'` si es el día anterior a esa, si no `formatDayTitle(dateKey)`; `hintAt(n: number): string`
(cíclico sobre las 4 pistas); `withoutEntry(entries, id)`; `withEntry(entries, entry)` (sustituye por id o añade).

- [ ] Tests: `reviewTitle` (hoy, ayer, otro día, madrugada antes de las 4:00), `hintAt` (0..3, 4 → 0, negativos),
  `withoutEntry`/`withEntry` (sustituye sin duplicar, añade si no existe, no muta). RED.
- [ ] Implementar. GREEN en ambas zonas. Commit.

### Task 3: Armazón, tokens y primitivas

**Files:** `site/index.html`, `site/css/styles.css` (reescrito), `site/js/ui.js`, `site/js/app.js`.
**Produces:** `openSheet({ title, render, onClose }) → { close }`, `showToast({ message, action?, onAction? })`,
`segmented({ name, legend, options, value })`, `icon(category)`, `tabIcon(name)`.

- [ ] `index.html`: saltar al contenido, cabecera de una fila, pestañas (abajo en móvil), región de aviso,
  metadatos (título, descripción, canonical, robots, theme-color ×2, manifest, apple-touch-icon, OG, Twitter,
  JSON-LD), CSP y `referrer` por `<meta>`.
- [ ] `styles.css`: tokens, base, contenedor, cabecera/pestañas, controles (botón, segmentos, campo), filas,
  hoja, aviso, poso, movimiento y oscuro.
- [ ] `ui.js` y `app.js`: hoja y aviso; fallos de guardado como aviso; deshacer vía `ctx.update`.
- [ ] Comprobar en navegador: sin errores de CSP, hoja abre/cierra con Escape y devuelve foco. Commit.

### Task 4: Vista Hoy

- [ ] Título relativo + fecha como selector; cuadro con pista; segmentos; vista previa; «Guardar» fijo en móvil.
- [ ] Filas «Apuntado hoy»; tocar abre hoja de edición con «Borrar»; borrar con aviso y Deshacer.
- [ ] Borrador conservado (comportamiento de v1), foco al cuadro tras guardar. Comprobar en navegador. Commit.

### Task 5: Vista Semana

- [ ] Título + rango con flechas; poso con granos y recuentos; Por ver con aviso y Deshacer al resolver;
  día a día. Comprobar en navegador. Commit.

### Task 6: La idea, intro y ajustes en hojas

- [ ] Texto breve, leyenda, filas de ajustes que abren hojas (recordatorio, copia), privacidad y créditos en una
  línea; intro con «Empezar el repaso de hoy». Comprobar en navegador. Commit.

### Task 7: Imágenes, manifiesto y README

- [ ] `site/img/apple-touch-icon.png` (180×180), `site/img/og.png` (1200×630, < 300 KB) renderizados con Chrome
  headless desde SVG/HTML propio; `site/manifest.webmanifest`. README con el nuevo aspecto y Zenkit. Commit.

### Task 8: Verificación Zenkit

- [ ] zenkit-verify (375/1280, claro/oscuro, consola, Tab, Escape, movimiento reducido), contraste por script,
  zenkit-accessibility, zenkit-audit (`quick-audit.sh`, `npm audit`). Corregir lo que salga. Commit.
