# Motion Studio

A catalog of named web effects, kept by [Anwesh Rath](https://www.anwe.sh).

Each effect is one React component. The studio is the place you try it, then copy a prompt into whatever IDE you are using.

## Try one

```bash
npm install
npm run dev
```

Open the local address Vite prints. **Show index** opens the list. **Cards** and **Effect** switch the main pane. The index stays beside the cards until you hide it.

1. Open a card and watch the effect.
2. Press **Copy prompt**.
3. Paste that prompt into your IDE and say which file, or which part of the page, should receive it.

The prompt stays on the screen, so if the copy fails you can select it yourself. **Copy import** is only for code that already depends on this folder.

## Use a component from this repo

```tsx
import { Shatter, ParticlePortrait } from "motion-studio";
```

In another app:

```json
{ "dependencies": { "motion-studio": "file:../motion-studio" } }
```

Next.js also needs `transpilePackages: ["motion-studio"]`.

Every component renders a working sample with no props. Pass `src` or `children` where the component accepts them, and use your own picture or content.

## What a prompt contains

The button builds the prompt from the effect's name, the one-line behaviour, and one mechanism sentence in `src/prompts.ts`. It tells the IDE to:

- add only that effect
- make a component that works with no props
- accept an image or children so you can reuse it
- leave idle motion off when the person prefers reduced motion
- stand alone in their own project, with no import from this folder

## Add an effect

1. Create `src/effects/<id>/index.tsx`.
2. Export the component and an `EffectDefinition`.
3. Append that definition in `src/catalog.ts`.
4. Add one sentence for that id in `src/prompts.ts`.

The card list is the catalog. There is no second list. If you skip the sentence in `src/prompts.ts`, Copy prompt still works and uses the summary.

```tsx
export const yourStyle: EffectDefinition = {
  id: "your-style",
  name: "Your style",
  summary: "What a person does, and what the picture does.",
  drivers: ["pointer"],
  componentName: "YourStyle",
  Component: YourStyle,
}
```

`drivers` is any of `scroll`, `pointer`, `drag`, `hover`, `time`.

## Pictures

Each effect has one picture at `public/art/<effect-id>.jpg`. The card and the effect use that same file. Particle portrait uses Anwesh Rath’s photograph. The rest are original generated art.

## Where the names came from

The names are the public vocabulary from Charles Liu's reels: the ten website effects, the twenty motion-design effects, the portfolio interactions, the hover and scroll set, and the grain, prism, bend, brush, and god-ray pass. The components here are original implementations of those named behaviours.
