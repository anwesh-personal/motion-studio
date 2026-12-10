import type { EffectDefinition } from './types'
import { driverLabel } from './types'

/**
 * One extra sentence per effect so the copied prompt tells an IDE the mechanism,
 * not only the name. A missing line still produces a usable prompt from the summary.
 */
const how: Record<string, string> = {
  'exploded-view': 'Stack labelled layers on top of each other. On scroll, separate them on X, Y, and Z, then ease them back together before the section ends.',
  'before-after-hero': 'Put two full-bleed pictures in the same frame. Clip the top one with a vertical divider the pointer can drag. Arrow keys must move it too.',
  shatter: 'On click, cut the card into a grid of pieces, send each piece outward with friction and a little rotation, then let a second click restore the card.',
  'text-scramble': 'Show random letters, then lock the real characters from left to right until the word is readable.',
  pixelate: 'Draw the picture, scale it down with smoothing off, scale it back up, and step the block size toward 1 on click.',
  'page-curl': 'Peel the top page from the corner the pointer is near. Show the page underneath, and draw the folded flap with a lighter underside.',
  'wave-text': 'Split the sentence into letters. Each letter moves up and down on a delay after the one before it.',
  'cube-transition': 'Keep the next face ready. On click, rotate the card 90 degrees in Y so the next face turns in.',
  kaleidoscope: 'Draw one wedge, then mirror and rotate it around the centre. Let the pointer shift the colour.',
  'text-mask': 'Set a picture as the text background and clip it to the glyphs so the photo shows only inside the letters.',
  'push-transition': 'Line the scenes up in a row. On click, slide the row by one scene so the new one shoves the old one out.',
  'variable-font': 'Animate the letters from thin and wide to heavy and tight, then back. If the font cannot interpolate weight, animate font-weight, letter-spacing, and scaleX together.',
  'motion-path': 'Draw a curve and move one mark along that curve with CSS offset-path, or an equivalent position over time.',
  'blinds-transition': 'Cover the next scene with vertical strips. On click, scale each strip shut in sequence so the next scene shows through.',
  repeater: 'Place one shape on a circle, copy it evenly around the circle, and rotate the ring slowly.',
  'text-on-path': 'Put the sentence on an SVG textPath so it follows a curve.',
  'stop-motion': 'Move the subject in held poses at about eight frames a second. Do not ease between poses.',
  wiggle: 'Apply a small random translation and rotation every frame, and stop that idle motion when reduced motion is on.',
  'ping-pong': 'Move the subject one way, then reverse it, and repeat.',
  'line-boil': 'Redraw a hand-drawn line every frame with its points nudged a few pixels so the stroke wobbles.',
  'split-screen': 'Show several scenes side by side in one frame. Accept the scenes as children.',
  'liquid-distortion': 'Put the picture in an SVG displacement filter. On scroll, raise the distortion, then return it to zero so the picture is sharp again.',
  'venom-button': 'Draw tendrils from the button toward the pointer when it is near, and pull the button a few pixels toward the pointer when they connect.',
  'spiral-gallery': 'Place cards on a helix around a fixed headline. Drag or the wheel rotates the helix. Front cards are larger.',
  'particle-portrait': 'Sample the photo into points. Give each point depth from its brightness. The pointer pushes nearby points aside and they spring back.',
  'image-accordion': 'Lay the frames in a row. The hovered or focused frame grows and the others shrink.',
  'ascii-animation': 'Draw each frame to a small canvas and replace every pixel with a character from a ramp based on brightness.',
  'depth-parallax': 'Split the picture into depth bands from far to near. Tilt the stack toward the pointer, and move each nearer band farther than the one behind it.',
  'dither-explosion': 'Turn the photo into Bayer dots. On scroll, move each dot outward from the centre and draw a streak behind it.',
  'dot-matrix-reveal': 'Start as a grid of plain dots. On scroll, colour them from the photo and fade the sharp picture in.',
  'liquid-drag': 'Keep a displacement field. While the pointer is down, push nearby pixels toward it, then relax the field so the photo settles.',
  'article-morph': 'Represent the card as pieces. On scroll they burst apart at the middle and reform into the next arrangement.',
  'record-wall': 'A hover lifts the sleeve. A click slides the disc out of that sleeve.',
  'rift-transition': 'Cover the next scene with vertical strips. On scroll, narrow the strips so the next scene tears through.',
  'floral-scramble': 'Place flowers both in front of and behind the headline. Push them away from the pointer.',
  'grid-collage': 'Cut the picture into tiles. Flip one tile at a time to another design.',
  'book-flip': 'A hover pulls the book forward. A click widens it into an open page.',
  'warped-grid': 'Draw a wire grid. Bend the points nearest the pointer inward, and let the bend pulse.',
  'walk-through-zoom': 'Show a room through an opening. A click moves the view into the next room.',
  'galaxy-hover': 'Draw the head. A circular lens follows the pointer and reveals a star field only inside that circle.',
  'sky-tear': 'Keep a picture under a solid sky. The pointer opens a tear in the sky so the picture shows through.',
  'heat-map': 'Lay out dots. Dots near the pointer heat toward red and grow, then cool when the pointer leaves.',
  'askew-reveal': 'Fill the background with tiny text and blur it. A sharp circular mask follows the pointer.',
  'eyes-follow': 'Move each pupil toward the pointer, clamped inside the eye.',
  'video-ribbon': 'Slice a moving picture into segments and bend those segments through a 3D twist.',
  'halftone-hover': 'Render the photo as round halftone dots. The pointer pushes them aside and they spring back.',
  'pixel-animals': 'Draw a few pixel animals that swim behind a solid page panel.',
  'season-swap': 'One click cycles the scene: snow, falling leaves, then bloom. Keep the same tree.',
  'screen-zoom': 'A click scales the screen until its contents fill the page. Another click returns.',
  'grainy-gradient': 'Paint a soft gradient and lay fractal-noise grain over it. Put the real content above the grain.',
  prism: 'Draw a glass wedge. Move a rainbow gradient across it as the pointer moves.',
  'background-text': 'Set huge outline type behind the foreground and tilt that type in perspective toward the pointer.',
  bend: 'Tilt one card in rotateX and rotateY toward the pointer, and ease it flat when the pointer leaves.',
  'brush-stroke': 'Draw one thick brush curve across the picture by animating the stroke from hidden to fully drawn.',
  'god-rays': 'Rotate soft light shafts from one point over a dark scene and a simple foreground shape.',
  'orbital-graph': 'Render an interactive radial hub-and-spoke constellation in SVG with glowing color-coded orbital nodes, animated dashed energy curves, category filter pills, drag-to-rearrange nodes, zoom/pan controls, and a side inspector panel showing the clicked node’s cards. Label the center hub CENTRAL CORE / MESH HUB.',
  'gesture-particles': 'Render 1,400 glowing particles on a canvas with switchable formations (orb, vortex, nebula, wave). Connect the webcam via getUserMedia and run lightweight mirrored frame-differencing optical motion tracking on an offscreen canvas so hand swipes push currents, pinches pull a vortex, and big waves detonate a burst — with instant pointer fallback when the camera is off.',
  'villa-tour': 'Build a true first-person 3D walkable multi-room tour on HTML5 canvas with zero 3D libraries: project 3D perspective floor tiles, ceiling skylight, 4 walls, glowing nested doorway portals (north/east/south/west), and floating 3D corner artifact pedestals. Support WASD/Arrow walking with wall collision, drag-to-look 360°, click-a-doorway auto-walk transitions into nested deeper rooms (with breadcrumb trail), and a live radar minimap showing player position and sight cone. Default sample rooms use universal architectural names: Central Rotunda, Security Vault, Genesis Sanctum, Compute Nexus, Tooling Lab, and Command Deck.',
  'neural-loom': 'Draw the photo, then a glowing amber lattice over it. Hovering or clicking a capability card routes travelling pulses along the edges toward that card.',
  'sculpture-study': 'Frame the photo inside a perspective pedestal. Drag to orbit it, move the pointer to steer a specular highlight, and switch obsidian, titanium, and alabaster finishes.',
  'material-foundry': 'Process the same photo into wireframe, clay, liquid chrome, and subsurface amber passes. A specular rim follows the pointer across the active pass.',
  'bionic-telemetry': 'Show the photo with a slight 3D tilt toward the pointer. Anchor four hardware specs with animated leader lines that expand a drawer on hover or click.',
  'organic-circuit': 'Lay emerald tendrils and gold circuit nodes over the photo. They grow toward the pointer and fire a travelling pulse on move or click.',
  'dual-synthesis': 'Split the photo with a pointer-reactive curved seam. One side stays warm and the other carries a cool edge overlay. Mode pills lock the seam toward human, balanced, or machine.',
  'xray-scanner': 'Sweep a vertical laser across the photo, and let the pointer steer it. Inside the band, draw a Sobel edge blueprint and a live luminance meter.',
  'cloud-command': 'Place the photo under orbital packet arcs between regions. Clicking a region simulates failover and spikes a throughput sparkline.',
  'longevity-matrix': 'Keep the photo visible behind concentric age rings. Toggling biomarker protocols eases the biological-age ring and the score.',
  'ferrofluid-canvas': 'Bend the photo into liquid-chrome spikes that lean toward the pointer. A click flips the field between attract and repel.',
  'blueprint-grid': 'Overlay live crosshairs, a drafting grid, dimension ticks, and a circular zoom loupe on the photo. Toggles show or hide elevation, grid, dimensions, and wireframe.',
  'clause-inspector': 'Float a frosted document over the photo. Redline or accept clauses to strike risky terms, reveal rewrites, and drop a risk meter from high to safe.',
  'aurora-monolith': 'Paint a pointer-steered aurora and its reflection over the photo, with a serif headline, a glass command bar, and a button that pulls toward the pointer.',
  'celestial-horizon': 'Frame the photo with a parallax starfield and a solar flare. Phase buttons move the scene between eclipse, corona, and zenith.',
}

export function aiPrompt(effect: EffectDefinition): string {
  const drivers = effect.drivers.map((driver) => driverLabel[driver]).join(', ')
  const mechanism = how[effect.id] ?? effect.summary
  return `Build a standalone React component. Do not import it from a library. Do not mention or depend on any studio, catalog, or package. The person will paste this into an empty file in their own project.

Effect: ${effect.name}
Component: ${effect.componentName}
Behaviour: ${effect.summary}
Interaction: ${drivers}

Build it like this:
${mechanism}

Rules:
- The file exports one component, ${effect.componentName}, and nothing else is required to use it.
- It works with no props, and it accepts an optional image src or children so their own content can replace the sample.
- If it needs a picture and they did not attach one, draw a simple original scene in code. Do not fetch a stock URL. Do not use their personal photos unless they attach one.
- Honour prefers-reduced-motion. Idle animation stays still. Clicks, dragging, and the pointer still work.
- Do not add a dependency unless the effect cannot exist without it.

Done when <${effect.componentName} /> dropped into their page shows this behaviour on its own.`
}
