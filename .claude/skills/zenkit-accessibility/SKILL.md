---
name: zenkit-accessibility
description: >-
  Audit and implement web accessibility (WCAG AA), semantic landmarks, keyboard
  navigation, focus management, ARIA roles, and reduced motion. Use when
  building or reviewing interactive components and pages.
---

# zenkit-accessibility

Make every interface usable by keyboard, screen reader, and assistive technology without extra visual clutter.

## Core Rules

1. **Native HTML First**: Use `<button>`, `<a>`, `<input>`, `<label>`, `<nav>`, `<main>`, `<header>`, and `<footer>` before reaching for `role` attributes. Include a skip link (`Skip to main content`) when top navigation precedes `<main>`.
2. **ARIA Only When Needed**: Add `aria-label` on icon-only buttons, `aria-expanded`/`aria-controls` on toggles, `aria-live="polite"` for dynamic status, and `aria-modal="true"` on dialogs.
3. **Accessible Forms**: Pair every input with a visible `<label for>` (or `aria-label` when minimalist), set `aria-invalid="true"` on invalid fields, and link error/hint text via `aria-describedby`.
4. **Keyboard & Focus**:
   - Every interactive element must be reachable via `Tab` and operable via `Enter`/`Space`.
   - Never remove `:focus-visible` outlines without a clear high-contrast replacement.
   - Trap focus inside open modals/sheets and restore focus to the trigger on close.
5. **Structure & Contrast**: Maintain a single `<h1>` and sequential headings (`h1` → `h2` → `h3`), `4.5:1` minimum text contrast (`3:1` for large text/UI), and descriptive `alt` text (empty `alt=""` for decorative images).
6. **Motion & Zoom**: Respect `prefers-reduced-motion` and never disable pinch-to-zoom (`user-scalable=no`).

## Workflow

1. Audit landmarks, heading order (`h1` → `h2` → `h3`), form labels, and contrast ratios.
2. Verify full keyboard navigation (`Tab`, `Shift+Tab`, `Enter`/`Space`, `Escape`) and focus restoration on overlays.
