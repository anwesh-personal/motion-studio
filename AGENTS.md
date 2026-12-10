# Motion Studio — Agent Instructions (Codex, Antigravity, Cursor, Claude Code)

This repository contains 72 standalone, zero-dependency React 18 + TypeScript interactive web effects created by Anwesh Rath (`https://www.anwe.sh`).

## Architecture (Single Source of Truth)
- `src/effects/<id>/index.tsx` — Each effect is one modular folder exporting both its React component and its `EffectDefinition`.
- `src/catalog.ts` — The ONLY registration list. The Studio sidebar index, dashboard stats, card gallery, and stage all read this array.
- `src/lib/bundle.mjs` — Pure ESM standalone component generator shared by both the Studio UI (`src/standalone.ts`) and the CLI (`bin/motion-studio.mjs`). Strips internal imports and tree-shakes only the exact helper hooks used by that component.
- `bin/motion-studio.mjs` — Zero-dependency CLI (`npx github:anwesh-personal/motion-studio add <id>`).
- `src/prompts.ts` — Standalone IDE prompt generator (prompts must NEVER mention or depend on Motion Studio).
- `src/tips.ts` — Per-effect props, customization ideas, and best-for recommendations.
- `public/art/<id>.jpg` — One unique image per effect (shared by its card and its live stage; `particle-portrait.jpg` is Anwesh Rath's photograph).

## Commands
- `npm run dev` — Run the interactive Motion Studio dashboard locally.
- `npm run build` — Typecheck (`tsc --noEmit`) + production Vite bundle.
- `node bin/motion-studio.mjs list` — List all 72 effects.
- `node bin/motion-studio.mjs add <id>` — Generate a 100% standalone `.tsx` file.

## Adding a New Effect
1. Create `src/effects/<id>/index.tsx` exporting the component and `EffectDefinition`.
2. Add its matching unique artwork at `public/art/<id>.jpg`.
3. Register it in `src/catalog.ts`.
4. Add a mechanism line in `src/prompts.ts` and optional customization ideas in `src/tips.ts`.
5. Run `npm run build` to verify TypeScript + Vite bundle cleanliness.
