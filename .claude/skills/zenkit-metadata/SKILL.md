---
name: zenkit-metadata
description: >-
  Configure and audit SEO metadata, Open Graph, Twitter/X Cards, JSON-LD
  structured data, favicons, and social preview image guidelines. Use when
  setting up or reviewing page heads, sharing previews, or SEO.
---

# zenkit-metadata

Ensure every page is discoverable, accurately indexed, and renders crisp link previews.

## Core SEO & Head Tags

1. **Document Base**: Set `<html lang="...">` matching the page language and `<meta name="viewport" content="width=device-width, initial-scale=1">` (never `user-scalable=no`).
2. **Unique Per-Page Meta**: Set concise `<title>` (`50–60` chars) and `<meta name="description">` (`120–155` chars) per route.
3. **Indexing & URLs**: Include `<link rel="canonical">`, proper `robots` directives (`index, follow` or `noindex` for private/utility pages), `sitemap.xml`, and `robots.txt`.
4. **Structured Data**: Add valid JSON-LD (`schema.org`) matching visible page content when relevant (Organization, Article, Product, WebSite).
5. **App Icons & Theme**: Provide SVG/PNG favicons, `apple-touch-icon`, `manifest.webmanifest`, and `<meta name="theme-color">` (with `media="(prefers-color-scheme: dark)"` if dark mode is supported).

## Social Sharing & Image Guidelines

- **Open Graph**: `og:title`, `og:description`, `og:type`, `og:url`, `og:site_name`, `og:image`, `og:image:alt`.
- **Twitter/X**: `twitter:card` (`summary_large_image`), `twitter:title`, `twitter:description`, `twitter:image`.
- **Social Image Specs**:
  - Generation: For public, indexable pages, if no social preview image exists in the project, generate one matching these specs and reference it in `og:image` and `twitter:image`.
  - Dimensions: `1200×630` px (`1.91:1` aspect ratio), `png`/`jpg`/`webp`, `< 1MB` (ideally `< 300KB`).
  - Composition: Keep text/logos inside the central safe zone (`~15%` margin), high contrast, minimal copy, no edge clipping.
  - Always use absolute `https://` URLs for `og:image` and `twitter:image`.

## Workflow

1. Check `<head>` tags, `lang`, `canonical`, `robots`, and social tags on every public route.
2. Verify `og:image` / `twitter:image` resolve to valid `1200×630` assets and JSON-LD matches visible content.
