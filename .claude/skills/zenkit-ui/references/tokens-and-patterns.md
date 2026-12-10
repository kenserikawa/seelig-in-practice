# Design Tokens & Patterns

Use `--container-sm` and `--container-lg` strictly across all pages. Treat palette, typography, scale, and motion tokens as adaptable defaults.

## Fixed Layout Tokens (Strict)

```css
:root {
  --container-sm: 720px;
  --container-lg: 1080px;
  --gutter-mobile: 16px;
  --gutter-desktop: 24px;
}
```

## Default Reference Tokens (Adaptable)

```css
:root {
  --bg: #ffffff;
  --surface: #f5f5f7;
  --surface-glass: rgba(255, 255, 255, 0.82);
  --ink: #1d1d1f;
  --ink-secondary: #6e6e73;
  --ink-tertiary: #8e8e93;
  --hairline: rgba(0, 0, 0, 0.07);
  --hairline-strong: rgba(0, 0, 0, 0.12);
  --accent: #0071e3;
  --ease-spring: cubic-bezier(0.22, 1, 0.36, 1);
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --radius-sm: 10px;
  --radius-md: 16px;
  --radius-lg: 24px;
  --radius-pill: 999px;
  --control-sm: 32px;
  --control-md: 40px;
  --control-lg: 48px;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.25rem;
  --text-xl: 1.75rem;
  --leading-tight: 1.2;
  --leading-normal: 1.5;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #000000;
    --surface: #1c1c1e;
    --surface-glass: rgba(28, 28, 30, 0.82);
    --ink: #f5f5f7;
    --ink-secondary: #98989d;
    --ink-tertiary: #7c7c80;
    --hairline: rgba(255, 255, 255, 0.1);
    --hairline-strong: rgba(255, 255, 255, 0.18);
  }
}
```

## Typography & Surfaces

Use `--ink-tertiary` only for placeholders, muted captions, or decorative icons—never for essential readable text (use `--ink` or `--ink-secondary` to meet WCAG AA `4.5:1` contrast).

```css
.container {
  width: 100%;
  max-width: var(--container-sm);
  margin-inline: auto;
  padding-inline: var(--gutter-mobile);
}

@media (min-width: 768px) {
  .container {
    padding-inline: var(--gutter-desktop);
  }
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display',
    'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  line-height: var(--leading-normal);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: var(--ink);
  background: var(--bg);
}

h1, h2 {
  letter-spacing: -0.025em;
  line-height: var(--leading-tight);
  font-weight: 600;
}

.glass-surface {
  background: var(--surface-glass);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border-bottom: 1px solid var(--hairline);
}

html {
  scroll-padding-top: 72px;
}
```

## Motion

- **Press**: `transition: transform 0.15s var(--ease-spring), background 0.2s ease;` with `:active { transform: scale(0.96); }`.
- **Entrance**: `0.32s var(--ease-spring)` (`opacity: 0 -> 1`, `translateY(8px) -> 0`).

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```
