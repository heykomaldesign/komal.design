# Komal.Design

Next.js (App Router) + Tailwind CSS v4.

## Setup

```bash
npm install
npm run dev
```

## Fonts

- **Archivo** — loaded automatically via `next/font/google`.
- **IBM Plex Serif** — included in `public/fonts/` (Thin → Bold + italics, `.ttf`), licensed under SIL OFL 1.1 (see `public/fonts/OFL.txt`). Free for commercial use.

## Images

All images are grey (`bg-ghost`) placeholders. Replace the placeholder `div`s in `Hero.tsx`, `Projects.tsx` and `Testimonials.tsx` with `next/image` when you have assets.

## Structure

- `app/globals.css` — Tailwind theme tokens (colors, font families)
- `components/ui.tsx` — `Em` (italic serif accent), `Pill`, `LogoMark`, `GridGlyph`, `Wordmark`
- `components/*` — one file per homepage section

## GSAP later

Each section is its own component and the headings use consistent markup, so
stagger/scroll animations can be attached with refs or `data-*` hooks
without restructuring.
