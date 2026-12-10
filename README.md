# Motion Studio

Reusable web effects, one component each. The studio is the preview. Other apps import the components.

With no props, each effect draws its own sample. Pass your layers, pictures, or nodes to use it on a real page.

## Run the studio

```bash
npm install
npm run dev
```

## Use an effect

```tsx
import { VenomButton, ExplodedView } from "motion-studio";
```

In another app, depend on this folder (`"motion-studio": "file:../motion-studio"`). Next.js needs `transpilePackages: ["motion-studio"]`.

## Add a style

1. Create `src/effects/<id>/index.tsx`.
2. Export the component and an `EffectDefinition`.
3. Append that definition in `src/catalog.ts`.

The studio list is that array. There is no second registry.

## Styles

1. Exploded view — scroll, labelled parts separate, then reassemble
2. Before / after hero — drag the divider
3. Liquid distortion — scroll to ripple, then settle sharp
4. Venom button — tendrils grab the pointer
5. Spiral gallery — cards orbit a headline
6. Particle portrait — a picture as a depth cloud
7. Image accordion — hover opens one frame
8. ASCII animation — a moving picture as text
9. 3D parallax — a depth map follows the pointer
10. Dither explosion — scroll bursts the picture into streaks
