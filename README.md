# Al-Anayat Air Engineering — website redesign

Next.js 16 (App Router, React Compiler, Cache Components) · React 19 · TypeScript (strict) · Tailwind CSS 4.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Preview server at http://localhost:3000 |
| `npm run build` / `npm start` | Production build (all routes prerendered static) |
| `npm run typecheck` · `npm run lint` · `npm run format` | Quality gates |
| `npm run images -- <raw-dir>` | Re-optimise original assets into `src/assets/images` (trim, resize, WebP, app icons) |
| `npm run screenshots` | Visual QA at 7 breakpoints; fails on horizontal overflow or console errors (needs dev server + Chrome) |

## Structure

- `src/content/` — typed, single source of truth for products, industries, clients, projects, testimonials, company facts. Items marked `CONFIRM` need client verification.
- `src/components/ui` — design-system primitives (Container, SectionHeading, ButtonLink, SpecChip, AirflowLines).
- `src/components/layout` — header (native `<dialog>` mobile menu), footer, mobile quick-contact bar.
- `src/components/sections` — one file per homepage section; only `product-tabs`, `site-header` and `mobile-action-bar` are client components.
- Design tokens live in `src/app/globals.css` (`@theme`): brand blue scale from the logo `#1898D0`, steel scale from `#A3AAAC`, ink surfaces, fluid type utilities (`type-display`, `type-h2`, …).
- Animations are CSS-only (scroll-driven reveals, marquee, airflow) and disabled under `prefers-reduced-motion`.
