# Heredeu Gold Gym: pitch demo

A presentation site for the 3 Heredeu Gold Gym locations in Oradea. Content is in Romanian. Direction: **„Standardul de aur"** (see `concept.md`).

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # production, for Lighthouse
```

Requirements: Node 20.9+ (tested on Node 22). Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, Motion, GSAP ScrollTrigger + Lenis, React Three Fiber + drei + postprocessing.

## Pages
| Route | Content |
|---|---|
| `/` | 3D gold plate hero (PBR + light sweep), brand story, pinned timeline 2014→2026 with counters, schematic Oradea map with the 3 gyms, horizontal gallery with WebGL distortion, „De ce noi”, coaches, real reviews, memberships with a location filter, CTA |
| `/gold-gym` | Real photo hero, zones, gallery, facilities, map, hours with a live open/closed indicator, directions |
| `/gold-gym-two` | CSS-3D corridor you walk down on scroll (from the reviews: „long corridor layout”) |
| `/gold-gym-three` | **Interactive 3D model of the 3 levels**: separates on scroll; click a level to bring it forward |

Every location page has JSON-LD for `ExerciseGym` plus its own meta, and the homepage has JSON-LD for `Organization`.

## Performance and accessibility
- WebGL loads lazily (`next/dynamic` + `requestIdleCallback` + IntersectionObserver). A canvas only renders while it is on screen (`frameloop="never"` otherwise). The gallery's distortion canvas is created only on the first hover.
- DPR is capped (1.75 desktop / 1.25 mobile). Postprocessing (bloom, a very subtle chromatic aberration, vignette) runs only on powerful desktops.
- Fallback without WebGL for `prefers-reduced-motion`, Save-Data, ≤2 cores or ≤2 GB RAM: a static SVG plate and an SVG axonometric drawing of the 3 levels.
- No GLB/HDR files: all the geometry and lighting is procedural (Lightformers), so there is nothing to compress with Draco/KTX2.
- The hero H1 is animated in pure CSS, so the LCP doesn't wait for JS. Google Maps loads only after a click.
- Skip link, visible focus states, `aria-live` on the open/closed indicator, alt text, gold `#D4AF5A` on black at about 9.6:1.
- The custom cursor appears only on a precise pointer (mouse).

### Measured (Lighthouse 12, mobile, local production build, 16.10.2026)
| Page | Performance | Accessibility | Best practices |
|---|---|---|---|
| `/` | 76–85 (median ~81; varies between runs) | 100 | 100 |
| `/gold-gym` | 86–87 | 100 | 100 |
| `/gold-gym-two` | 89–92 | 100 | 100 |
| `/gold-gym-three` | 81–85 | 100 | 100 |

The real (observed) LCP is ~0.4 s. The ~3.8 s reported comes from Lighthouse's simulated throttling, which charges the JS bundle against LCP. SEO scores low **only because the demo has `robots: noindex`** (`src/app/layout.tsx`); remove it at launch. On mobile, the 3D starts after the first touch or scroll, and the static SVG plate is shown until then.

## What is a placeholder
Everything unknown appears **visibly** on the site as an orange dashed marker („de completat: …”). What's still left:
- Number of members and number of machines (timeline counters).
- The closest OTL stop for each location.
- The domain (`SITE.url`).
- Which muscle groups are on each level of Gold Gym Three. The split is labeled **„exemplu”**.

**Already real (no longer a placeholder):** prices and memberships (Instagram, 17.09.2026), coaches with photos (Remus Heredeu, Barbara Bartos, Paul Boiț), photos of all three gyms, equipment brands, the exact address and coordinates of Three, and the ONE opening date (13.04.2025). Sources are in `research.md` §7 and `ASSETS.md`.

## What we need from the owners
1. **Logo** in vector form (SVG/AI/PDF) and permission to use the emblem. Official brand colors, if any (today it is black and white).
2. **Prices** and package rules (single gym / all gyms, students, PT, day pass).
3. **Coach list**: name, specialization, a short bio, results, portrait.
4. **Gold Gym Three**: what is on each level, total area, opening details, any architectural plans or renders (they would let us model the real building).
5. **Pro photos and videos** for each location: wide shots, details, people training (with consent), and the owners.
6. Equipment brands, number of machines, number of members.
7. Confirmation of addresses and phone numbers, the closest public transport stop, parking rules.
8. Permission to quote Google reviews by name (only initials are used now) and the reviews that mention Elena and the IFBB Pro athletes.
9. Competitions („Cupa Heredeu Gold Gym”), athletes' results, the partnership with CS Crișul: photos and dates.

## Sources
All facts are in `research.md`, with URLs. The creative directions are in `concept.md`.
