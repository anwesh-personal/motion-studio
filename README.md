# Motion Studio

**Standalone, zero-dependency interactive React + TypeScript web effects** — built by [Anwesh Rath](https://www.anwe.sh).

Copy a self-contained `.tsx` file, install any component via the `npx` CLI (shadcn-style), import directly from GitHub, or hand the standalone prompt / skill to **Cursor, Codex, Antigravity, or Claude Code**.

![v1.1.0](https://img.shields.io/badge/v1.1.0-111111?style=flat-square)
![All Effects](https://img.shields.io/badge/All%20Effects-Catalog-f5f2eb?style=flat-square)
![License: MIT](https://img.shields.io/badge/License-MIT-e7ff6a?style=flat-square)
![React 18+](https://img.shields.io/badge/React-18%2B-61dafb?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=flat-square)
![Zero Runtime Deps](https://img.shields.io/badge/Runtime%20Deps-0-22c55e?style=flat-square)

## What's in v1.1.0

- **First-person 3D walkable multi-room tour** — `villa-tour` walks linked rooms in a spatial engine.
- **Webcam hand-gesture particles** — `gesture-particles` drives the field from your hands.
- **Radial orbital constellation graph** — `orbital-graph` is a zoomable relationship map.
- **14 newly engineered flagship interactive showcases** — `neural-loom`, `sculpture-study`, `material-foundry`, `bionic-telemetry`, `organic-circuit`, `dual-synthesis`, `xray-scanner`, `cloud-command`, `longevity-matrix`, `ferrofluid-canvas`, `blueprint-grid`, `clause-inspector`, `aurora-monolith`, `celestial-horizon`.

---

## 4 Ways to Use Motion Studio

### 1. CLI (`npx` — Fastest, Shadcn-style, Zero Runtime Deps)

Pull any effect straight into your project as a **100% standalone `.tsx` file** with only the exact helpers it needs inlined:

```bash
# Browse all effect IDs
npx github:anwesh-personal/motion-studio list

# Add one or more standalone components into src/components/motion/
npx github:anwesh-personal/motion-studio add book-flip sky-tear particle-portrait

# Specify a custom folder (Next.js App Router, Remix, Astro, Vite...)
npx github:anwesh-personal/motion-studio add shatter --dir components/motion

# Pull every standalone component at once
npx github:anwesh-personal/motion-studio add --all
```

Then drop it straight into JSX:

```tsx
import { BookFlip } from './components/motion/BookFlip'

export default function Hero() {
  return (
    <div style={{ height: 560 }}>
      <BookFlip src="/my-cover.jpg" />
    </div>
  )
}
```

> **Next.js App Router tip:** Add `'use client'` at line 1 of any generated `.tsx` file when importing it into a Server Component.

---

### 2. Interactive Studio Dashboard (Copy `.tsx`, Download, or Copy AI Prompt)

Run the live studio locally to test every effect, inspect standalone code, download `.tsx` files, or copy standalone IDE prompts:

```bash
git clone https://github.com/anwesh-personal/motion-studio.git
cd motion-studio
npm install
npm run dev
```

Inside the Studio you get:
- **Dashboard overview** with live catalog telemetry, interaction filters, and quick-install tabs.
- **Stage view** with `← Prev` / `Next →` keyboard navigation, `Replay`, and a 4-tab developer workbench:
  - **Standalone Code (`.tsx`)** — 1-click Copy or Download a zero-import `.tsx` file.
  - **CLI & Agents** — instant copyable `npx` and agent setup commands.
  - **Prompt for AI** — 100% standalone prompt (never references or depends on Motion Studio).
  - **Customize & Tips** — props, real-world creative ideas, and best-for use cases.

---

### 3. AI Agents (Cursor, Codex, Antigravity, Claude Code, Windsurf, Copilot)

Teach your AI coding assistant every effect and the integration rules in one command:

```bash
npx github:anwesh-personal/motion-studio init-agent --target all
```

This installs:
- `.cursor/rules/motion-studio.mdc` for **Cursor**
- `.agents/skills/motion-studio/SKILL.md` for **Codex, Antigravity, Claude Code, and compatible agent harnesses**

Then simply ask your agent:
> *"Add Motion Studio's `walk-through-zoom` to my landing hero using `/images/atrium.jpg` and tint the portal accent to `#38bdf8`."*

---

### 4. Direct Package Install (`npm`)

Prefer importing components directly?

```bash
npm install github:anwesh-personal/motion-studio
```

```tsx
import { Shatter, BookFlip, ParticlePortrait, SkyTear } from 'motion-studio'
```

*(For Next.js, add `transpilePackages: ['motion-studio']` to `next.config.*`.)*

---

## All Effects

| Category | Effects (`id`) |
| --- | --- |
| **3D, Spatial & Graphs (17)** | `villa-tour` ★ · `orbital-graph` ★ · `exploded-view` ★ · `depth-parallax` ★ · `book-flip` ★ · `walk-through-zoom` ★ · `shatter` ★ · `spiral-gallery` ★ · `cube-transition` · `bend` · `page-curl` · `screen-zoom` · `record-wall` · `video-ribbon` · `grid-collage` · `rift-transition` · `blinds-transition` |
| **Canvas, Camera & Particles (18)** | `gesture-particles` ★ · `particle-portrait` ★ · `before-after-hero` ★ · `sky-tear` ★ · `askew-reveal` ★ · `god-rays` ★ · `kaleidoscope` ★ · `galaxy-hover` ★ · `halftone-hover` ★ · `dither-explosion` ★ · `liquid-distortion` ★ · `liquid-drag` ★ · `heat-map` · `dot-matrix-reveal` · `prism` · `pixelate` · `warped-grid` · `ascii-animation` |
| **Kinetic Type & Editorial (11)** | `text-mask` ★ · `background-text` · `text-scramble` · `wave-text` · `variable-font` · `text-on-path` · `brush-stroke` · `line-boil` · `grainy-gradient` · `article-morph` · `floral-scramble` |
| **Transitions & Playful Motion (12)** | `venom-button` ★ · `image-accordion` · `push-transition` · `split-screen` · `eyes-follow` · `pixel-animals` · `season-swap` · `motion-path` · `repeater` · `stop-motion` · `wiggle` · `ping-pong` |
| **Flagship Plates (14)** | `neural-loom` ★ · `sculpture-study` ★ · `material-foundry` ★ · `bionic-telemetry` ★ · `organic-circuit` ★ · `dual-synthesis` ★ · `xray-scanner` ★ · `cloud-command` ★ · `longevity-matrix` ★ · `ferrofluid-canvas` ★ · `blueprint-grid` ★ · `clause-inspector` ★ · `aurora-monolith` ★ · `celestial-horizon` ★ |

★ = Highlighted **Premium** showcase effects.

---

## Customization Ideas & Pro Tips

- **Pass your own artwork:** Every visual effect accepts `src="/your-image.jpg"` and automatically cover-fits or contain-fits cleanly without distortion.
- **Swap brand tokens in 5 seconds:** Search for `#e7ff6a` (accent lime) or `Fraunces` / `Outfit` inside any standalone `.tsx` file to match your site's palette and typography.
- **Control scroll scenes programmatically:** Scroll effects (`exploded-view`, `liquid-distortion`, `dither-explosion`, `dot-matrix-reveal`, `article-morph`, `rift-transition`) work out of the box inside a sticky scroll track AND also accept a controlled `progress` prop (`0..1`) if you prefer GSAP ScrollTrigger or Framer Motion's `useScroll`.
- **Swap `BeforeAfterHero` layers:** Pass only `src` to auto-generate a live Sobel architectural blueprint on the left, or pass custom `before={<BeforeUI />}` and `after={<AfterUI />}` React nodes for Light/Dark or Redesign comparisons.
- **Accessibility built in:** Every time-driven loop respects `prefers-reduced-motion: reduce` automatically.

---

## Add Your Own Effect (4 Lines)

Motion Studio is designed to stay radically modular — **one catalog drives everything** (sidebar index, dashboard stats, card gallery, stage view, standalone `.tsx` bundler, and CLI):

1. Create `src/effects/<id>/index.tsx` exporting your React component and `EffectDefinition`.
2. Add its unique image at `public/art/<id>.jpg`.
3. Register it in `src/catalog.ts`.
4. Add one mechanism line in `src/prompts.ts` (and optional customization ideas in `src/tips.ts`).

```bash
npm run build
```

---

## Credits & License

- Created and maintained by **[Anwesh Rath](https://www.anwe.sh)** ([GitHub](https://github.com/anweshrath) · [LinkedIn](https://www.linkedin.com/in/anweshrath) · [AI Standards](https://aistandards.inc) · [Blog](https://aistandards.blog)).
- Vocabulary inspired by Charles Liu's public web-motion reels; all implementations, interactive physics, tooling, and standalone bundler are original code.
- Released under the **[MIT License](./LICENSE)** — use freely in personal and commercial projects. If it helped you ship something cool, drop a **★ Star**!
