---
name: zenkit-ux
description: >-
  Optimize user flow, interaction feedback, perceived speed, and frictionless
  states. Use when designing interactions, states, forms, or client-side
  responsiveness.
---

# zenkit-ux

Make every interaction feel immediate, predictable, and effortless.

## Principles

1. **Instant Feedback**: Acknowledge actions immediately with subtle state changes, optimistic updates, or quiet progress indicators—never leave the user guessing.
2. **Calm States**: Keep loading, empty, and error states understated, clear, and actionable (e.g., inline retry or next step, no alarmist banners).
3. **Perceived Speed**: Use calm skeletons instead of blocking spinners, optimistic updates for reversible actions, and intent-based prefetching for likely next views.
4. **Frictionless Input**: Validate inline on blur/submit (not prematurely), preserve user input on errors, prevent double submits (`disabled`/pending state), and support `Escape`/backdrop dismissal on overlays.
5. **Touch & Context**: Keep scroll position, filter state, and focus stable across updates; set `overscroll-behavior: contain` on modals/sheets and never hide essential actions behind `:hover`.

## Anti-Patterns

- Blocking the whole screen with spinners for minor background actions.
- Showing validation errors before the user finishes typing.
- Allowing duplicate form submissions while a request is in flight.
- Destructive actions without confirmation or undo.

## Workflow

1. Map primary user flows along with loading, empty, and error states.
2. Verify immediate feedback, double-submit protection, and preserved input/context on errors.
