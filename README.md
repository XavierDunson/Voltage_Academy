# Voltage Academy

A browser companion for a first electrical-engineering course, written for someone who knows precalculus and is heading into circuits. It is practice for the class, not a substitute for it. College is still where you show up, work with people, and stay with a hard thing longer than a tab will.

**Design rules:** every UI change must follow [DESIGN.md](DESIGN.md), the project's hard design ruleset.

**Agents:** read [AGENTS.md](AGENTS.md) before changing the course or the app.

Chapters 1–9 and 12 are playable: units, Ohm's law, power, series-parallel networks, Kirchhoff's laws, linear systems, Thévenin and Norton equivalents, capacitors and the exponential, sine waves and the unit circle, and Chapter 12 — Boolean algebra and gates (truth tables, basic gates, Boolean laws, De Morgan's laws and bubble pushing, multi-stage gate circuits, and a safety-interlock boss). Each has short readings, step-by-step problems, hints, and a boss. Chapters 10–11 carry playable tools and outlines. The electricity and magnetism chapters at the end of the path (35–37) are playable too: electric fields and potential, magnetic fields, and changing fields (Faraday, Lenz, generators, transformers, and Maxwell's four laws as a story). They use draggable field pictures instead of the circuit bench. Progress, XP, levels, and the daily streak stay in `localStorage`.

Those field chapters stay locked behind the earlier bosses. In a dev build, visit `/#/preview` (or open the app with `?preview=em`) to unlock them in this browser for review. That switch is not in the menu, and it is absent from production builds.

The unit-circle explorer, polar converter, De Moivre roots, and polar grapher are based on Xavier's original [unit_circle_polar](https://github.com/XavierDunson/unit_circle_polar). The oblique-triangle practice, including the ambiguous SSA case, is based on Xavier's original Oblique Triangle Builder. Both were private desktop or single-file tools. This repo ports the ideas and the math into TypeScript and SVG. It does not include those repositories' other files.

## Run it

```bash
npm install
npm test
npm run dev
```

`npm run build` writes a static site to `dist/`. The app uses hash routing, so that folder can be hosted without a server rewrite.

## Add a lesson

Lessons are data in `src/course/catalog.ts`. Path order is the order of the `CHAPTERS` array, which is the knob to turn when a program (UAH's EE sequence is the planned realignment) wants a different map. Progress is stored as `chapterId/lessonId`, so reordering does not wipe XP. Keep lesson ids stable.

A playable lesson looks like this:

```ts
{
  id: "my-lesson",
  title: "What the learner will be able to do",
  minutes: 10,
  summary: "One sentence on the path.",
  kind: "play",
  blocks: [
    { type: "p", text: "Short reading. Inline math uses $V = IR$." },
    { type: "math", tex: "P = I^2 R" },
    { type: "art", art: "ohm" },
  ],
  problems: [
    {
      id: "guided",
      title: "Guided",
      intro: "Say what this problem is for.",
      generate: (rng) => ({ V: rng.pick([9, 12]), R: 470 }),
      steps: [
        {
          kind: "number",
          id: "current",
          prompt: "Current when V = {V} V and R = {R} Ω.",
          unit: "A",
          hints: ["How to think about it.", "Which formula.", "The first arithmetic step."],
          solution: "I = V/R.",
          expect: "V / R",
          mistakes: [{ value: "R / V", message: "That fraction is upside down." }],
        },
      ],
    },
  ],
}
```

`expect` and mistake `value` are expressions in the generated variables. The checker accepts equivalent forms (`0.5 A`, `500 mA`, `1/2`, `5e-1`) within a tolerance. Set `boss: true` on the last lesson of a chapter to gate the next one. `kind: "outline"` with `objectives` holds a lesson that is not built yet. Illustrations live in `src/ui/art.tsx` and are original SVG.

## Design system

Light paper only. Tokens live in `src/ui/theme/tokens.css` and `src/ui/theme/tokens.ts`. `unitFor(chapterId)` in `src/ui/theme/units.ts` picks the accent; unknown chapters fall back to unit A. Add one line there for a new chapter. Don't put theme fields on lesson data.

New UI should use the kit in `src/ui/kit/`. A chapter screen can look like this:

```tsx
<UnitTheme chapterId={chapter.id}>
  <Card accent kicker={<Kicker n="01">Practice</Kicker>} title="Find the current">
    <Steps items={[{ lead: "Write Ohm's law.", text: "Then isolate I." }]} />
    <Feedback tone="hint">The first hint is how to think about it.</Feedback>
  </Card>
</UnitTheme>
```

`ArtCallout` in `src/ui/art.tsx` is the numbered leader for diagram labels. Legacy classes such as `.btn`, `.kicker`, `.practice`, and `.feedback` still render in this skin.

## Tests

`npm test` covers the nodal solver (series, parallel, combination, switches, current sources), KCL/KVL and the divider rules, RC charging and discharge against the exponential, answer checking with units and prefixes, De Moivre, the triangle cases including ambiguous SSA, the workbench netlist, the Karnaugh-map solver and Quine-McCluskey truth-table verifier (`src/lib/kmap.ts`, Chapter 13 in `src/course/chapters/kmaps.ts`, SVG art in `public/art/chapter-13/`, brief in `art-briefs/chapter-13.md`), and the field-chapter solvers (Coulomb, potential, capacitance, long-wire field, Faraday, generators, transformers) plus scripted play-throughs. Chapter 5 lives in `src/course/chapters/kirchhoff.ts`. Its illustrations are the SVG files in `public/art/chapter-05/`, described in `art-briefs/chapter-05.md`. Placeholder art for the field chapters is described in `art-briefs/chapter-35.md` and the two chapters after it.

## License

[MIT](LICENSE).
