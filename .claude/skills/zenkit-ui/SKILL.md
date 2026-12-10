---
name: zenkit-ui
description: >-
  Design and build minimalist, high-craft web interfaces with uniform
  mobile-first layouts, fixed container widths, clean single-purpose views,
  and clutter-free navigation. Use when creating or redesigning any UI, page,
  or component.
---

# zenkit-ui

Craft calm, high-craft interfaces inspired by Apple's Human Interface Guidelines. Be strict on layout structure and simplicity; stay flexible on visual styling to fit each project's identity.

## Layout Rules (Strict)

1. **Uniform Shell & Fixed Widths**: Keep all pages and subpages homogeneous—same layout shell, vertical rhythm, and gutters (`16px` mobile, `24px` desktop). Align content to one fixed centered container: `720px` (default/focused) or `1080px` (wide).
2. **Mobile-First Ergonomics**: Design mobile-first (`min-height: 100dvh`, `env(safe-area-inset-*)`, thumb-friendly bottom actions, `44px` touch targets), scaling cleanly to desktop.
3. **Clean, Simple Views (KISS & SOLID)**: Each view has a single responsibility—primary content and core action only. Reveal secondary controls contextually.
4. **Subpages & Clean Menus**: Split distinct elements or sections into dedicated subpages or a clean navigation menu. Tuck secondary options into one uncluttered menu (bottom sheet on mobile, compact modal on desktop).
5. **Minimal, Compact Copy**: Never repeat labels, actions, or status. Cut excess information and filler text—explain everything as briefly as possible.
6. **Avoid Cards by Default**: Present information with typography, whitespace, and `1px` hairlines rather than boxed cards whenever avoidable (cards are allowed when grouping distinct self-contained items).

## Aesthetic & Craft (Adaptable per Project)

7. **Calm Surfaces & Palette**: Use generous whitespace, restrained contrast, and a single intentional accent (with clean `prefers-color-scheme: dark` inversion if supported). Adapt colors, typography, and frosted-glass/elevation details to fit the project.
8. **Consistent Scale**: Maintain a coherent spacing, radius, and control-height scale across the UI (defaults in [tokens-and-patterns.md](./references/tokens-and-patterns.md)).
9. **Calm Motion**: Add subtle spring-like microinteractions and always support `prefers-reduced-motion`.

## Anti-Patterns

- Ad-hoc container widths instead of `720px` or `1080px`.
- Cramming distinct sections into one view instead of subpages or menus.
- Unnecessary boxed cards where plain typography, whitespace, and hairlines suffice.
- Multi-row headers, heavy shadows, loud gradients, or premature controls.
- Excess information or walls of explanatory text.

## Workflow

1. **Simplify**: Strip redundant elements, copy, and wrappers first.
2. **Check Tokens**: Read [tokens-and-patterns.md](./references/tokens-and-patterns.md) for fixed container widths and adaptable defaults.
3. **Build & Polish**: Nail uniform mobile-first layout first; then tailor surfaces, palette, and motion to the project.
4. **Review**: Verify uniform shell, fixed widths, and minimal copy across mobile and desktop.
