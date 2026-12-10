---
name: zenkit-performance
description: >-
  Measure and optimize Lighthouse scores and Core Web Vitals (LCP, INP, CLS),
  bundles, code splitting, images, fonts, and caching. Use when auditing or
  improving web performance.
---

# zenkit-performance

Hit fast real-world load and runtime metrics using measurable targets.

## Targets (Core Web Vitals)

- **LCP** `<= 2.5s`: Prioritize hero media (`fetchpriority="high"`), preload critical assets, avoid render-blocking CSS/JS.
- **INP** `<= 200ms`: Minimize main-thread blocking, keep event handlers lean, defer non-urgent work, and animate only GPU-composited properties (`transform`, `opacity`).
- **CLS** `<= 0.1`: Always set explicit `width`/`height` or `aspect-ratio` on images/embeds; reserve space for dynamic content.

## Optimization Checklist

1. **Images & Media**: Serve modern formats (`webp`/`avif`), responsive `srcset`, and `loading="lazy"` below the fold (never on the LCP image).
2. **Fonts**: Use `font-display: swap` (or system fonts), subset glyphs, and avoid loading unused weights.
3. **Bundles & Splitting**: Apply route-based code splitting, lazy-load heavy below-the-fold modules, tree-shake dependencies, and eliminate unused CSS/JS.
4. **Third-Party & Network**: Defer non-critical scripts (`async`/`defer`), enable compression (`br`/`gzip`), use immutable cache headers for hashed assets, and preconnect only to critical origins.

## Workflow

1. Measure baseline with Lighthouse / DevTools, or inspect production build chunk sizes and asset weights via CLI when no browser is attached.
2. Fix the largest bottleneck first (LCP, CLS, or long tasks).
3. Re-measure after changes to verify real metric gains.
