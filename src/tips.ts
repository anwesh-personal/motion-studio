import type { EffectDefinition } from './types'

export type EffectTips = {
  props: string[]
  ideas: string[]
  bestFor: string
}

const custom: Record<string, EffectTips> = {
  'exploded-view': {
    props: ['src?: string', 'layers?: ExplodedLayer[]', 'progress?: number', 'className?: string'],
    ideas: [
      'Pass custom `layers` to explode a SaaS architecture stack (UI, API, Vector DB, Auth, Edge) as visitors scroll down your landing page.',
      'Pass a controlled `progress` prop (`0` to `1`) wired to a range slider or GSAP ScrollTrigger for custom easing.',
      'Swap the lime callout pills (`#e7ff6a`) to match your brand accent color.',
    ],
    bestFor: 'Product launch heroes, hardware teardowns, system architecture explainers',
  },
  'before-after-hero': {
    props: ['src?: string', 'before?: ReactNode', 'after?: ReactNode', 'beforeLabel?: string', 'afterLabel?: string', 'initial?: number'],
    ideas: [
      'Pass just `src` to auto-generate a live architectural edge-sketch blueprint on the left wiping into your full photo on the right.',
      'Or pass custom `before` and `after` JSX nodes to compare Light vs Dark mode UI, Raw vs Color-graded footage, or Old vs Redesign.',
      'Use `initial={0.35}` to bias the hero toward the finished "After" visual on first paint.',
    ],
    bestFor: 'Design agencies, photo/AI tools, architecture & renovation portfolios',
  },
  'book-flip': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Replace the `spreads` array with your real case-study pages, chapter summaries, or restaurant menu courses.',
      'Swap the right-page photo box for interactive React content (testimonials, pricing breakdown, or embedded video).',
      'Adjust `width: 240, height: 330` to match square art books (`300x300`) or landscape lookbooks.',
    ],
    bestFor: 'Editorial portfolios, book launches, interactive case-study monographs',
  },
  'sky-tear': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Swap the twilight gradient veil for a frosted brand color (`#0e1118`) or brushed paper texture so users physically scratch/rip open a surprise reveal.',
      'Increase `age > 240` (or remove auto-heal) to turn it into a permanent scratch-card promo reveal.',
      'Change the glowing rim `shadowColor` to gold (`#ffd166`) or cyan (`#5ce1e6`) to match your palette.',
    ],
    bestFor: 'Teaser launches, mystery drops, creative agency hero banners',
  },
  'askew-reveal': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Replace the `rows` telemetry copy with real product specs, EXIF metadata, or poetic brand copy.',
      'Increase the lens radius (`132` → `180`) for larger desktop hero banners, or remove `rotate(-3.5deg)` for a pure blur-to-sharp X-ray magnifier.',
      'Pair with a dark monochromatic product shot so the colored center lens feels like an optical instrument.',
    ],
    bestFor: 'Photography studios, camera/hardware specs, editorial feature intros',
  },
  'walk-through-zoom': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Give each entry in `chambers` its own distinct `src` image so every click walks the visitor into a completely new room or case study.',
      'Wire `onClick` to Next.js / React Router navigation after the 640ms fly-through animation completes for cinema-grade page transitions.',
      'Hook wheel events to trigger `stepThrough()` for a scroll-driven gallery walkthrough.',
    ],
    bestFor: 'Real estate tours, interactive storytelling, museum & portfolio transitions',
  },
  'particle-portrait': {
    props: ['src?: string', 'paint?: (ctx, w, h) => void', 'className?: string'],
    ideas: [
      'Pass a high-contrast portrait on a dark background — darker pixels drop out cleanly so your silhouette floats in space.',
      'Adjust `step` (`Math.min(w, h) / 130`) smaller for ultra-dense fine dust, or larger for bold retro LED dots.',
      'Trigger `burst()` programmatically on form submit or route exit for a memorable micro-interaction.',
    ],
    bestFor: 'Founder "About" heroes, speaker profiles, AI persona avatars',
  },
  'depth-parallax': {
    props: ['src?: string', 'strength?: number', 'className?: string'],
    ideas: [
      'Raise `strength` (default `76`, try `110`) for dramatic diorama depth, or lower to `36` for subtle luxury editorial tilt.',
      'For pinpoint foreground separation, feed a real AI depth map (Depth Anything / MiDaS grayscale PNG) instead of the auto luminance heuristic.',
      'Works best with landscape scenes that have a clear foreground subject and distant sky/horizon.',
    ],
    bestFor: 'Hero headers, game/film key art, luxury product showcases',
  },
  shatter: {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Change `cols = 6, rows = 4` to `10, 6` for fine crystalline glass dust, or `4, 3` for heavy architectural slabs.',
      'Use as an interactive 404 hero or a dramatic "Break the status quo" landing section.',
      'Zero out `s.vy += 0.32` for zero-gravity floating shards in space.',
    ],
    bestFor: '404 pages, bold campaign reveals, interactive hero posters',
  },
  'venom-button': {
    props: ['children?: ReactNode', 'src?: string', 'onClick?: () => void', 'className?: string'],
    ideas: [
      'Remove the background image div and drop the `<canvas>` + `<button>` right onto any dark CTA section.',
      'Swap `#e7ff6a` for electric crimson (`#ff3b5c`) or neon violet (`#a855f7`) to shift the mood from bio-tech to cyber.',
      'Increase `tips` from `11` to `18` for denser tendrils on wide primary CTA pills.',
    ],
    bestFor: 'High-impact CTAs, waitlists, ticket drops, creative portfolios',
  },
  'god-rays': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Pin `ox, oy` to a fixed skylight or window coordinate in your photograph for hyper-realistic ambient lighting.',
      'Switch the warm sun RGBA to icy blue (`rgba(150, 220, 255, ...)`) for underwater or sci-fi scenes.',
      'Adjust `rayCount` (`18`) and `alpha` to dial from subtle morning haze to dramatic cathedral beams.',
    ],
    bestFor: 'Atmospheric hero banners, music/film promos, travel & editorial stories',
  },
  kaleidoscope: {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Feed colorful botanical, stained-glass, or neon night photography — high-color-contrast images look astonishing inside 12-fold mirrors.',
      'Lock `slices` to `16` and slow `baseRot` (`0.00008`) for a meditative luxury background behind centered hero typography.',
      'Tie `zoom` to scroll progress so the mandala blooms open as users scroll.',
    ],
    bestFor: 'Music visuals, generative art headers, luxury fragrance & fashion sites',
  },
  'galaxy-hover': {
    props: ['src?: string', 'field?: string', 'className?: string'],
    ideas: [
      'Swap `field` (the revealed layer inside the lens) for ANY second image — X-ray hardware internals, wireframe UI, or night vs day.',
      'Adjust `radius` (`Math.min(w, h) * 0.24`) smaller for an inspection loupe or larger for a sweeping portal.',
      'Add a dark translucent ring shadow to match glassmorphic cards.',
    ],
    bestFor: 'Dual-state reveals, creative portraits, "under the hood" product demos',
  },
  'halftone-hover': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Force a single ink color (e.g., `#e7ff6a` or `#ff4d2e`) instead of `dot.color` for classic Risograph / Warhol screen-print vibes.',
      'Change `gap` (`Math.min(w, h) / 48`) to tune between fine newspaper print and chunky pop-art circles.',
      'Click anywhere to trigger the radial shockwave — try binding it to audio beats or button clicks.',
    ],
    bestFor: 'Editorial features, print/design studios, interactive album art',
  },
  'liquid-drag': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Lower decay (`0.92` → `0.97`) for thick honey-like smear trails that linger for seconds before settling.',
      'Increase `radius` (`38` → `64`) for bold wide-brush distortion waves.',
      'Works effortlessly on touchscreens too — pair with `touchAction: "none"` for mobile hero toys.',
    ],
    bestFor: 'Creative playgrounds, fashion lookbooks, interactive hero posters',
  },
  'orbital-graph': {
    props: ['initialNodes?: OrbitalNode[]', 'edges?: [string, string][]', 'className?: string'],
    ideas: [
      'The sample hub reads CENTRAL CORE / MESH HUB. Pass your own `initialNodes` & `edges` to map org charts, system graphs, API dependencies, or ecosystem integrations.',
      'Swap the three right-panel cards (`risk`, `mandate`, `solution`) for any domain schema (metrics, latency, pricing, documentation links).',
      'Users can drag any orb live, pan the background, zoom with the vertical control rail or ⌘/Ctrl+scroll, and filter entire rings by category.',
    ],
    bestFor: 'Enterprise security/governance storytelling, interactive system architecture, ecosystem maps',
  },
  'gesture-particles': {
    props: ['className?: string'],
    ideas: [
      'Click "Enable Hand Camera" to steer 1,400 particles in real time with bare hands — zero ML weights or external CDNs needed.',
      'Customize `buildHomes` to spell your brand logo or initials in particle coordinates so hands can scatter and reform your wordmark.',
      'Lower the frame-diff threshold (`diff > 68` → `45`) for dimmer rooms, or raise it (`95`) for bright sunlit offices.',
    ],
    bestFor: 'Interactive hero playgrounds, creative agency landing pages, keynote demos & kiosks',
  },
  'villa-tour': {
    props: ['rooms?: TourRoom[]', 'className?: string'],
    ideas: [
      'Traditional coders: pass your own `rooms` array (`{ id, name, parentId, accent, doors, artifacts }`) — connect doors across infinite nesting levels (`Entrance → Central Rotunda → Security Vault → Genesis Sanctum`) in plain JSON.',
      'AI coders (Cursor/Codex/AG): run `npx github:anwesh-personal/motion-studio add villa-tour` and tell your agent "Replace DEFAULT_TOUR_ROOMS with rooms for our product pillars [X, Y, Z] and add 2 corner pedestals per room."',
      'Visitors can roam every corner with WASD/Arrows or "Hold to Walk", drag 360° to look around, click any glowing doorway to walk straight through, and track their facing cone on the live radar.',
    ],
    bestFor: 'Interactive headquarters (Central Rotunda, Security Vault, Genesis Sanctum, Compute Nexus, Tooling Lab, Command Deck), 3D showrooms, virtual villas & museums',
  },
  'neural-loom': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Retarget the four capability cards by editing the `CAPS` copy so each pulse route names a real product pillar.',
      'Move `NODES` if your photo places the lattice higher or lower, so the amber edges sit on the physical rods.',
      'Swap the amber `#ffc27a` for a brand signal color; the glass cards pick it up on the active border.',
    ],
    bestFor: 'AI platform feature grids, infrastructure narratives, capability bento sections',
  },
  'sculpture-study': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Pass a product render via `src` and keep the Swiss telemetry frame as the museum plinth.',
      'Add a finish by extending `FINISHES` with a CSS filter and a specular spot color.',
      'Tighten `rotateX` / `rotateY` clamps for a heavier object that should not tumble.',
    ],
    bestFor: 'Furniture and object studies, material lookbooks, gallery landing pages',
  },
  'material-foundry': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Point `src` at a hero product shot. Each pass is baked from that photo, not a second asset.',
      'Add a pass inside `bakePass` if you need a brand-specific thermal or clay grade.',
      'The rim light follows the pointer; park the default at `light.current` for a still key light.',
    ],
    bestFor: 'Automotive and jewelry configurators, material science explainers, render studies',
  },
  'bionic-telemetry': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Move each anchor `x` / `y` onto the joint or surface you want called out in your hardware photo.',
      'Replace the four spec strings with live values from your own data before render.',
      'The chassis tilts a few degrees toward the pointer; lower the `14` / `16` multipliers for a heavier object.',
    ],
    bestFor: 'Robotics and medical device heroes, hardware spec sheets, product teardowns',
  },
  'organic-circuit': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Use a dark macro photo via `src` so the emerald tendrils and gold nodes read as growth on the plate.',
      'Add board nodes in `BOARDS` to trace a path through your own circuit photograph.',
      'The pulse counter is local state; wire it to a real event if the interaction should log engagement.',
    ],
    bestFor: 'Biotech and climate tech heroes, living-system diagrams, research lab landing pages',
  },
  'dual-synthesis': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Use one photo that already holds two moods, or any portrait, and let the seam do the comparison.',
      'Retune `MODES` seam values if your subject sits left or right of center.',
      'The machine half draws a Sobel overlay from `src`; no second image is required.',
    ],
    bestFor: 'Brand manifestos, human-plus-machine product stories, editorial split heroes',
  },
  'xray-scanner': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Pass an industrial or medical photograph. The blueprint band is a live Sobel of that same frame.',
      'Steer the laser by moving across the stage; leaving the stage resumes the automatic sweep.',
      'The luminance meter samples the edge column under the beam.',
    ],
    bestFor: 'Diagnostics, inspection tools, engineering case studies, security product heroes',
  },
  'cloud-command': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Place `REGIONS` on the bright nodes of your infrastructure photograph.',
      'Clicking a region runs a short failover and spikes the throughput sparkline.',
      'Rename the regions to match real points of presence before you ship the section.',
    ],
    bestFor: 'Cloud, CDN, and observability marketing pages, status storytelling, ops dashboards',
  },
  'longevity-matrix': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Keep the photo visible behind the rings; the strokes are transparent so the plate stays the subject.',
      'Edit `MARKERS` and `PROTOCOLS` so the score reflects your real biomarker story.',
      'Chronological age is the constant `41`; change it and the biological ring eases against it.',
    ],
    bestFor: 'Health and longevity products, clinic dashboards, wearable launch pages',
  },
  'ferrofluid-canvas': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Use a dark liquid photograph via `src`. The spikes bend that photo instead of covering it.',
      'Click the stage or the polarity pill to flip attract and repel.',
      'Raise `SPIKES` length for a denser field, or lower the pull cap for a heavier fluid.',
    ],
    bestFor: 'Creative coding heroes, materials brands, experimental campaign pages',
  },
  'blueprint-grid': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Pass an architectural sheet or model photo. The loupe magnifies that same image.',
      'Toggle elevation, grid, dimensions, and wireframe independently.',
      'Dimension readout maps the pointer to a 2400 by 1600 millimetre sheet; change the scale for your drawing.',
    ],
    bestFor: 'Architecture studios, CAD product marketing, planning and construction explainers',
  },
  'clause-inspector': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Replace `CLAUSES` with your own risky term and the rewrite you want counsel to accept.',
      'Turning on AI Redline previews every rewrite and drops the meter; Accept and Reject still stick per clause.',
      'Weights sum with a floor of 12, so a fully accepted document lands on Safe (12).',
    ],
    bestFor: 'Legal tech, policy review, contract AI, and editorial diff showcases',
  },
  'aurora-monolith': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Point `src` at a dusk or monolith photograph. The aurora and its reflection are painted over that frame.',
      'The command bar toggles limb intensity, water reflection, and band width.',
      'The call to action eases toward the pointer while the pointer is over the button.',
    ],
    bestFor: 'Luxury SaaS heroes, brand films, keynote openers, premium waitlists',
  },
  'celestial-horizon': {
    props: ['src?: string', 'className?: string'],
    ideas: [
      'Use a horizon photograph via `src`. Eclipse, corona, and zenith restyle that same plate.',
      'Pointer movement parallax-shifts the starfield layers without moving the planet limb.',
      'Edit the serif headline in place; it sits in the dark sky so the flare stays readable.',
    ],
    bestFor: 'Aerospace, luxury travel, observatory, and cinematic campaign heroes',
  },
}

export function tipsFor(effect: EffectDefinition): EffectTips {
  if (custom[effect.id]) return custom[effect.id]
  return {
    props: ['src?: string', 'className?: string'],
    ideas: [
      `Pass your own high-contrast image via \`src="/your-photo.jpg"\` so the motion highlights your subject instead of placeholder art.`,
      `Swap the accent color (\`#e7ff6a\`) and font family (\`Fraunces\` / \`Outfit\`) inside the standalone file to match your brand design tokens.`,
      `Wrap \`<${effect.componentName} />\` in a container with an explicit height (e.g. \`h-[540px]\` or \`min-h-screen\`) — the component fills 100% of its parent cleanly.`,
    ],
    bestFor: 'Hero banners, interactive feature cards, editorial case studies, creative portfolios',
  }
}
