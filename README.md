# The Pointer — portfolio for Shubhadeep Dutta

A dark-first, editorial portfolio for an India-based web developer & designer, built around one persistent 3D “pointer instrument”: three obsidian arcs forming a scroll-wheel dial, a neutral glass orb, chrome orbit rings and a pearl cursor that rides a hairline rail. The palette is strictly neutral and switches between dark (“Lights on”) and light (“Lights off”).

The instrument lives in a single fixed WebGL canvas behind the content. As you scroll, the camera, the dial and the layout guide it between sections — tucking it against the right edge on desktop, letting it peek from the corner on mobile, and stepping it out of the way while you read long-form copy on inner pages.

> **Content notice** — the name and contact email are real; every other personal detail (socials, experience, education, services, résumé body, sample projects) is still placeholder data. Verify the facts on the OpenMouse case study before publishing. All of it lives in `data/` and can be replaced without touching components.

---

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack, `cacheComponents`) + React 19 + TypeScript |
| Styling | Tailwind CSS v4 (`@tailwindcss/turbopack`) + a small token/component layer in `app/globals.css` |
| Type | Inter Tight (display), Inter (body) + JetBrains Mono (UI labels) via `next/font/google` |
| Theming | CSS custom properties in `styles/tokens.css` (`[data-theme]` dark/light) wired into Tailwind v4 via `@theme inline` and read by the WebGL scene |
| 3D | Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing` |
| Motion | GSAP + ScrollTrigger, Framer Motion (page transitions / mobile nav), Lenis (smooth scroll) |
| Forms | Route Handler `/api/contact` → Supabase (`@supabase/supabase-js`), schema + RLS in `supabase/schema.sql` |
| Hosting | Vercel (static routes + one serverless route handler) |

There is no unused dependency: each package listed in `package.json` is imported somewhere in `app/`, `components/` or `lib/`.

---

## Getting started

Requires Node 20.9+ (developed on Node 26).

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint       # ESLint (Next.js core-web-vitals + TypeScript rules)
npm run build      # production build (prerenders all routes + OG image)
npm run start      # serve the production build
```

No environment variables are required to run the site: without Supabase credentials the contact form validates locally and falls back to a direct email link.

---

## Editing your content

Everything personal lives in `data/`; values that are still placeholders are marked `SAMPLE` (name and email are already set to the real ones):

| File | What it controls |
| --- | --- |
| `data/site.config.ts` | Name, role, location, timezone, email, canonical URL, résumé URL, availability, hero copy, manifesto, bio, facts, stack, services, experience, education, skills, principles, social links, contact options. Also exports `socialByKey`, `getNameParts`, `getInitials`. |
| `data/projects.ts` | Typed case studies. `openmouse` is the real open-source project (public facts verified); `atelier-nira` and `parcel` are flagged `sample: true` and render a “Sample project” badge. |
| `data/lab.ts` | The three experiments on `/lab` (Field, Kinetic, Matrix). |

No component hardcodes identity, contact, social, experience or service copy — the header, footer, hero, OG image, sitemap and metadata all read from `data/`. The only literals in components are structural labels (section indices, button text, form labels).

After editing `siteConfig.url` and `siteConfig.name`, also check:

- `public/resume-sample.pdf` — replace with your real résumé (the config links to `/resume-sample.pdf`).
- `public/images/pointer-static.png` — the pre-rendered fallback artwork (see “3D tiers” below for regenerating it).
- `app/opengraph-image.tsx` — generated from config at build time; no edit needed unless you want a different composition.

---

## Contact form + Supabase

1. Create a Supabase project.
2. In the SQL editor, run [`supabase/schema.sql`](supabase/schema.sql). It creates `public.messages` with length/format constraints, enables Row Level Security, and adds an **INSERT-only** policy for the `anon` role (no select, update or delete).
3. Copy `.env.example` → `.env.local` and fill in **Project Settings → API**:

   ```bash
   SUPABASE_URL=https://your-project-ref.supabase.co
   SUPABASE_ANON_KEY=your-anon-public-key
   ```

   Both variables are server-only (`app/api/contact/route.ts`) — they are intentionally not `NEXT_PUBLIC_`, so the key is never inlined into client JavaScript.

**Request flow** (`POST /api/contact`):

- Best-effort in-memory rate limit (5 requests / 10 minutes / IP, keyed by `x-forwarded-for` or `x-real-ip`). Serverless instances are ephemeral — pair with platform firewall/WAF rules if you need a hard guarantee.
- Honeypot field `company`: if filled, the API returns `200 { ok: true }` and inserts nothing.
- Server-side validation (`lib/validation.ts`, shared with the client): name 2–80 chars, valid email ≤ 160 chars, project type from the allowed list, optional budget from the allowed list, message 20–3000 chars; input is trimmed and control characters stripped.
- Inserts `{ name, email, project_type, budget, message }` into `public.messages`.
- Responses: `200` sent · `200` honeypot · `400` malformed JSON · `405` GET · `422` validation errors (field map) · `429` rate limited · `503 { code: "unconfigured" }` when env vars are missing · `502` on Supabase insert failure.

**Fallback behaviour:** if Supabase is unconfigured or unreachable, the UI shows a clear message with a `mailto:` link instead of pretending the message was sent. On success the form is replaced by a confirmation card; both states scroll themselves into view.

Reading messages: use the Supabase Table Editor / SQL editor with the service-role key or dashboard — the `anon` key cannot read the table by design.

---

## 3D architecture & performance tiers

- **One canvas, persistent across routes.** `components/three/SceneStage.tsx` is mounted in the root layout. `SceneCanvas` is `dynamic(..., { ssr: false })` and only requested after first paint. Three.js itself is not in the initial JS bundle: the loader pulls in drei's `Progress` module on demand, and the scene code arrives with the canvas chunk.
- **Procedural geometry only.** Arcs, orb, orbit rings, rail, pearl cursor and beads are built in code (`SceneCanvas.tsx`). The only textures are the generated local studio environment map (`public/textures/studio-soft.jpg`, 28 KB) and the fallback PNG. No third-party models or assets are used.
- **Scene direction.** `lib/scene-store.ts` holds a mutable `sceneStore` (scene name, scroll progress, pointer, theme, ready, paused) read inside `useFrame` — zero React re-renders per frame. `SceneTracker.tsx` picks the `[data-scene]` element containing the viewport midpoint and damps the instrument toward that preset (position, scale, rotation, arc spread, cursor visibility, glow, camera distance).
- **GPU budget.** The obsidian arcs, pearl cursor, pins, beads and orbit rings share one standard PBR shader program with the studio environment map; the orb is a glossy semi-transparent neutral shell layered over its core and halo (no depth-writing, no transmission render target). This keeps first-frame shader compilation short and leaves frame time for bloom and grain. In production, `renderer.debug.checkShaderErrors` is switched off so the driver links programs in parallel instead of blocking on every material.
- **DPR cap.** `[1, 2]` on high tier, `[1, 1.25]` on lite. High tier also steps its pixel ratio down once if a high-DPI display cannot hold ≥ 45 fps after warm-up (`AdaptivePixelRatio`).
- **Ambient particle field.** `components/three/ParticleField.tsx` adds a single `THREE.Points` object with a custom `ShaderMaterial` inside the persistent canvas, sitting above the page background and behind all page content. Every tunable lives in `lib/particles.config.ts` (`PARTICLES`): count (760 desktop / 280 mobile + low-power), dot size range, speck size range and opacity, fall speed range, opacity range and bias, sway/drift amount and frequency, scroll boost, pointer radius/push/swirl and easing, seed. The seeded generator creates static per-particle attributes once; fall, two-harmonic snow sway, seamless wrapping, scroll boost and cursor repulsion/swirl are all evaluated in the vertex shader, with the fragment shader drawing soft circular sprites (a widened `smoothstep` falloff for the few larger out-of-focus specks — no CSS blur filters). `useFrame` only updates scalar uniforms: integrated fall clock, eased scroll velocity, eased mouse pointer (mouse/pen only, so touch never triggers it), and the `--particle` colour lerped at the same rate as the scene palette on theme change. The field keeps rendering on the same canvas and is never recreated on toggle. The WebGL loop is paused (`frameloop="never"`) while the tab is hidden. Geometry, material and listeners are disposed on unmount. On the `static` tier, `components/three/StaticParticles.tsx` draws a frozen SVG copy from the same seeded data (no drift, scroll boost or cursor reaction).
- **Tiers** (`lib/device.ts`):

  | Tier | When | What renders |
  | --- | --- | --- |
  | `high` | Desktop with hardware WebGL, > 4 cores / memory and fine pointer | Full geometry, shared standard PBR materials + environment map, Bloom + Noise + Vignette (in a lazily loaded `SceneEffects` chunk), ambient particles, adaptive DPR [1, 2] |
  | `lite` | Small screens (≤ 767 px), coarse pointers, ≤ 4 cores or ≤ 4 GB memory, or software GL (SwiftShader, llvmpipe, WARP, Basic Render Driver in VMs / headless) | Simplified geometry, environment map, no post-processing (chunk never requested), reduced particle count, DPR [1, 1.25] |
  | `static` | `prefers-reduced-motion: reduce`, `navigator.connection.saveData`, or no WebGL | Pre-rendered `/images/pointer-static.png` + CSS glow and a frozen SVG particle field, **no WebGL context created** |

  Software rasterisers are detected via `WEBGL_debug_renderer_info` during the one-time WebGL probe so VMs, remote desktops and headless environments automatically drop to `lite` instead of compiling shaders on the CPU.

- **Reduced motion** is honoured beyond the 3D layer: Lenis smooth scroll, GSAP reveals, custom cursor, scroll-velocity type and the lab canvases all fall back to instant/static states. (Reduced-motion listeners also downgrade the scene live if the OS setting changes mid-session.)
- **Lab budget.** `/lab` is the only place with extra heavy 3D. The instanced `Field` experiment (~1,900 points) is lazy-mounted only when its card approaches the viewport, pauses the persistent background canvas while on screen, and shows a designed resting state under reduced motion. `Kinetic` uses GSAP scroll velocity; `Matrix` is a lightweight Canvas 2D pointer field.
- **Loader.** `components/layout/Loader.tsx` renders its shell straight from server HTML, then subscribes to drei's `useProgress` store (loaded on demand) for real asset progress from the studio environment map. It waits on `document.fonts.ready` and the scene's readiness signal (`sceneStore.setReady`, fired when the environment map resolves or the static tier activates), with a 1.35 s minimum on first visit (0.7 s for repeats in the same session) and a 6.5 s safety timeout. No spinner, no fake progress bar.
- **Smooth scroll + transitions.** Lenis drives GSAP ScrollTrigger; Framer Motion animates route changes in `app/template.tsx` while the canvas stays mounted; theme changes use a circular View Transition from the toggle with a graceful fallback.

### If you add glTF / GLB models later

None are used today, but if you introduce one (for example in `/lab`):

1. Compress geometry with **Draco** (`gltf-transform draco in.glb out.glb`) or Meshopt, and textures to KTX2/WebP. Commit the compressed file under `public/models/`.
2. Copy the Draco decoder from `node_modules/three/examples/jsm/libs/draco/` to `public/draco/` (self-hosted — no CDN dependency) and configure drei’s `useGLTF(url, "/draco/gltf/")` or `<DracoMesh>`.
3. Preload with `useGLTF.preload(url)` only inside the lazily imported lab chunk, keep each model to a few hundred KB, and dispose geometries/materials on unmount.
4. Respect the tier: render glTF only on `high`/`lite`, never on `static`.

### Regenerating the static fallback

`public/images/pointer-static.png` is a 840×840 transparent capture of the hero instrument. If you materially change the scene, recapture it from the running dev site (hide everything except `.scene-layer`, screenshot with transparent background clipped to the object area) and overwrite the file.

---

## Routes

| Route | Notes |
| --- | --- |
| `/` | Hero (GSAP intro synced to loader), manifesto, featured work cards with hover tilt/parallax, about snippet + stack cards, services, frosted contact CTA band |
| `/work/[slug]` | Static case studies (`openmouse`, `atelier-nira`, `parcel`): problem, approach, process, results, links, next project; `generateStaticParams` + per-project metadata; unknown slugs 404 |
| `/about` | Story, principles, experience timeline, education, skills |
| `/lab` | Field (lazy WebGL), Kinetic (GSAP velocity), Matrix (Canvas 2D) |
| `/contact` | Supabase-backed validated form + direct email/socials |
| `not-found` | Designed 404 with instrument |
| `/api/contact` | `POST` only; `GET` returns 405 |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, `/icon.svg` | Generated from config / metadata |

Theme (dark “Lights on” / light “Lights off”) persists in `localStorage` under `theme`, falls back to `prefers-color-scheme` on first load, and is applied before paint by an inline script in `app/layout.tsx`. All colours come from the tokens in `styles/tokens.css`; the WebGL scene reads the same computed variables and eases between them when the theme changes. The single allowed chromatic element is the scroll-velocity RGB split on large display type and project preview cards (`components/layout/ChromaticAberration.tsx`), skipped under reduced motion.

---

## Accessibility

- Semantic landmarks (`header`, `main`, `footer`, `nav[aria-label]`), skip link, visible `:focus-visible` rings, keyboard-accessible mobile menu (Escape to close, focus moves into the panel), `aria-expanded`/`aria-controls`.
- Form: real `<label>`s, `aria-invalid`, `aria-describedby` error wiring, `role="alert"` for server errors, `aria-live` success card, focus moved to first invalid field, generous touch targets (≥ 44 px).
- Decorative 3D scene is `aria-hidden`; `StaticArtwork` has empty alt; meaningful icons are labelled or paired with text.
- Contrast: neutral token pairs verified against WCAG AA in both themes — dark: primary 18.6:1, secondary 10.8:1, muted 6.6:1; light: primary 8.4:1, secondary 6.0:1, muted 4.8:1. White card surfaces (`.stack-card`, `.cta-band`, `.lab-card`, `.form-status`, media frames) switch to dedicated dark on-surface ink so they stay legible in both themes. Active nav and hovered project cards use an inverted chip (`--text` background, `--bg` text).
- Motion: `prefers-reduced-motion` disables smooth scroll, custom cursor, non-essential animation and all WebGL.

---

## Deploying to Vercel

1. Push this directory to a Git repository (Git was not initialized by the scaffold — run `git init` yourself if needed).
2. Import the repo in Vercel; the Next.js preset is detected automatically (`npm run build`, output handled by Next).
3. Add environment variables in **Project → Settings → Environment Variables** (Production + Preview): `SUPABASE_URL`, `SUPABASE_ANON_KEY`. They are optional for the build; without them the contact form shows the email fallback.
4. Deploy, then update `siteConfig.url` in `data/site.config.ts` to the production domain and redeploy so canonical URLs, Open Graph metadata, sitemap and robots point at the right host.
5. Post-deploy checklist: submit the form once in production and confirm a row appears in `public.messages`; verify `/opengraph-image` renders; check the OG debugger for your domain; test the résumé link.

No `vercel.json` is needed. The `/api/contact` route runs on the default Node.js runtime.

---

## Project structure

```
app/
  api/contact/route.ts       # contact endpoint (rate limit, honeypot, validation, Supabase insert)
  about/page.tsx  lab/page.tsx  contact/page.tsx
  work/[slug]/page.tsx       # static case-study pages
  page.tsx                   # home (composes components/home/*)
  layout.tsx  template.tsx  globals.css
  opengraph-image.tsx  icon.svg  sitemap.ts  robots.ts  not-found.tsx
components/
  home/       Hero, Manifesto, FeaturedWork, ProjectCard, AboutSnippet, Services, ContactCta
  three/      SceneStage, SceneCanvas, SceneEffects, SceneTracker, ParticleField, StaticArtwork, StaticParticles
  layout/     Header, MobileNav, Footer, Loader, Cursor, SmoothScroll, PageTransition, ThemeProvider, ThemeToggle
  lab/        FieldExperiment, FieldScene, KineticType, DotMatrix
  contact/    ContactForm
  ui/         Magnetic, Reveal, CoverArt, Icons
data/         site.config.ts, projects.ts, lab.ts
lib/          device.ts, scene-store.ts, particles.config.ts, gsap.ts, validation.ts, supabase.ts, utils.ts
public/       images/pointer-static.png, textures/studio-soft.jpg, resume-sample.pdf
supabase/     schema.sql
```

---

## QA notes

- Verified in Chrome at 1440×900 and 390×844 in dark and light themes, on both tiers (hardware WebGL → `high`, SwiftShader → `lite`), plus reduced-motion mode (static artwork, no WebGL context).
- Automated flow checks (Playwright, system Chrome) covered: loader exit, persistent canvas across client-side navigation, custom cursor, theme toggle + reload persistence, mobile menu open/Escape/navigate, contact validation, success state, unconfigured fallback, API contract (400/405/422/429/503/honeypot) and lazy-mounted Field experiment — 24/24 passing against the production build.
- Type check (`npx tsc --noEmit`) and `npm run lint` pass; `npm run build` prerenders every route including `/opengraph-image`.
- **Lighthouse 13.9** against `npm run start` (headless Chrome, Desktop preset, RTX 4060):

  | Preset | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
  | --- | --- | --- | --- | --- | --- | --- | --- |
  | Desktop | 96 | 100 | 100 | 100 | 0.2 s | 0.006 | 160 ms |
  | Mobile (4× CPU, slow 4G) | 73 | 100 | 100 | 100 | 0.9 s | 0.003 | 1.65 s |

  Mobile TBT is dominated by Lighthouse's throttled CPU emulation of the first WebGL context and the lite scene's first frame; LCP is the hero copy, not the canvas. Real-device rendering (hardware GL) is much cheaper. Re-run Lighthouse after changing content or scene code, since scores vary with machine load.
- In software-GL environments (headless servers, VMs) the site automatically uses the `lite` tier; the high tier's bloom/grain pass is never requested there.
- Supabase inserts could not be tested live here because no project credentials exist; run the SQL and a single real submission after adding env vars (see above).
- The résumé (`public/resume-sample.pdf`, sample body carrying the real name and email) and `public/images/pointer-static.png` are generated placeholders, as is all `SAMPLE`-marked data in `data/`.
