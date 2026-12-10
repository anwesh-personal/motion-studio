---
name: motion-studio
description: Add, customize, or build any of the 72 standalone React + TypeScript web animation effects from Motion Studio (Cursor, Codex, Antigravity, Claude Code, Windsurf, Copilot).
---

# Motion Studio Agent Skill

Use this skill whenever the user asks to add a high-craft interactive web effect (3D parallax, book flip, sky tear, particle portrait, before/after blueprint wipe, liquid drag, shatter, god rays, galaxy hover, askew reveal, walk-through zoom, venom button, etc.) to a React / Next.js / Vite project.

## Instant CLI Installation (Zero Runtime Dependencies)

Pull any effect directly as a 100% standalone `.tsx` file into the user's codebase — no runtime npm package required:

```bash
# List all 72 effects
npx github:anwesh-personal/motion-studio list

# Add one or more standalone components into src/components/motion/
npx github:anwesh-personal/motion-studio add book-flip sky-tear particle-portrait

# Specify a custom destination folder (e.g. Next.js app router)
npx github:anwesh-personal/motion-studio add shatter --dir components/motion

# Add all 72 standalone components
npx github:anwesh-personal/motion-studio add --all
```

## Available Effects (72)

- **3D, Spatial & Graphs:** `villa-tour`, `orbital-graph`, `exploded-view`, `depth-parallax`, `book-flip`, `cube-transition`, `bend`, `page-curl`, `walk-through-zoom`, `screen-zoom`, `record-wall`, `video-ribbon`, `grid-collage`, `shatter`, `rift-transition`, `blinds-transition`, `spiral-gallery`
- **Canvas, Camera & Particles:** `gesture-particles`, `particle-portrait`, `before-after-hero`, `sky-tear`, `askew-reveal`, `god-rays`, `kaleidoscope`, `galaxy-hover`, `heat-map`, `halftone-hover`, `dither-explosion`, `dot-matrix-reveal`, `liquid-distortion`, `liquid-drag`, `prism`, `pixelate`, `warped-grid`, `ascii-animation`
- **Kinetic Type & Editorial:** `text-mask`, `background-text`, `text-scramble`, `wave-text`, `variable-font`, `text-on-path`, `brush-stroke`, `line-boil`, `grainy-gradient`, `article-morph`, `floral-scramble`
- **Transitions & Playful Motion:** `venom-button`, `image-accordion`, `push-transition`, `split-screen`, `eyes-follow`, `pixel-animals`, `season-swap`, `motion-path`, `repeater`, `stop-motion`, `wiggle`, `ping-pong`
- **Flagship Plates:** `neural-loom`, `sculpture-study`, `material-foundry`, `bionic-telemetry`, `organic-circuit`, `dual-synthesis`, `xray-scanner`, `cloud-command`, `longevity-matrix`, `ferrofluid-canvas`, `blueprint-grid`, `clause-inspector`, `aurora-monolith`, `celestial-horizon`

## Rules When Integrating Into a User's Project

1. **Next.js App Router:** Add `'use client'` at line 1 of the generated `.tsx` component if it is imported inside a Server Component.
2. **Real Images:** Replace the default `'/your-image.jpg'` placeholder with the user's real asset path (from `public/` or an imported static image) so the effect renders their actual content.
3. **Container Height:** Wrap the component in a parent with an explicit height (e.g., `h-[560px]` or `min-h-screen`), because every component fills `width: 100%; height: 100%` cleanly.
4. **Brand Customization:** Swap the accent hex (`#e7ff6a`) and typography (`Fraunces` / `Outfit`) to match the project's Tailwind or CSS theme variables.
5. **Accessibility:** Keep `prefers-reduced-motion` handling intact — idle animation loops automatically pause when reduced motion is enabled.
