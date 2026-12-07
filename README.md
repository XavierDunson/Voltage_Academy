# Voltage Academy

A browser companion for a first electrical-engineering course, written for someone who knows precalculus and is heading into circuits. It is practice for the class, not a substitute for it. College is still where you show up, work with people, and stay with a hard thing longer than a tab will.

**Design rules:** every UI change must follow [DESIGN.md](DESIGN.md), the project's hard design ruleset.

**Agents:** read [AGENTS.md](AGENTS.md) before changing the course or the app.

Chapters 1–9 and 15–21 are playable: units, Ohm's law, power, series-parallel networks, Kirchhoff's laws (KCL, KVL, and the voltage and current dividers those laws explain), linear systems, Thévenin and Norton equivalents, capacitors and the exponential, sine waves and the unit circle, flip-flops and finite-state machines (with an interactive Moore FSM explorer), rates of change (secant-to-tangent slope, derivative rules, and reactive component rates), accumulation, e and ln (definite integrals as area, antiderivatives and net change, exponential decay timing, capacitor/inductor energy, and pulse budgets), superposition and source transforms (linearity and scaling vs. quadratic power, single-source slicing, mixed voltage/current sources, Thévenin ↔ Norton branch flips, and the dual-supply summing boss), operational amplifiers (ideal golden rules and unity-gain buffer, inverting and non-inverting stages, weighted summing, balanced difference amps, rail clipping, and a cascaded bridge sensor front-end), AC steady-state analysis (complex impedance/admittance, series and parallel phasors, AC dividers, Thévenin equivalents, and an AC crossover boss), and AC power (instantaneous vs. average power, apparent S in VA and reactive Q in var, power factor and the power triangle, parallel capacitor correction, conjugate-matched maximum AC power, and the workshop feeder boss). Each has short readings, step-by-step problems, hints, and a boss. Other middle chapters hold outlines plus playable tools for polar form, De Moivre, and polar curves. The electricity and magnetism chapters at the end of the path are playable too: electric fields and potential, magnetic fields, and changing fields (Faraday, Lenz, generators, transformers, and Maxwell's four laws as a story). They use draggable field pictures instead of the circuit bench. Progress, XP, levels, and the daily streak stay in `localStorage`.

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

Lessons are data in `src/course/catalog.ts`. Path order is the order of the `CHAPTERS` array, which is the knob to turn when a curriculum alignment wants a different map. Progress is stored as `chapterId/lessonId`, so reordering does not wipe XP. Keep lesson ids stable.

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

`npm test` covers the nodal solver (series, parallel, combination, switches, current sources), KCL/KVL and the divider rules, RC charging and discharge against the exponential, sequential logic (latches, D/T/JK flip-flops, timing limits, mod-N counters, and the Moore crosswalk FSM), derivative and reactive-rate helpers (secant slopes, power/sine/exponential rules, `i = C dv/dt`, `v = L di/dt`, and central-difference checks), accumulation/exponential/capacitor-energy integrals, superposition and source transformation helpers (`src/lib/superposition.ts`), ideal operational-amplifier transfers and supply-rail clamping, AC steady-state impedance/admittance/divider helpers (`src/lib/ac-analysis.ts`), AC power helpers (`src/lib/ac-power.ts`: apparent/real/reactive power, power-factor triangle, capacitor correction, and conjugate matching), answer checking with units and prefixes, De Moivre, the triangle cases including ambiguous SSA, the workbench netlist, and the field-chapter solvers (Coulomb, potential, capacitance, long-wire field, Faraday, generators, transformers) plus scripted play-throughs of those chapters. Chapter 5 lives in `src/course/chapters/kirchhoff.ts`, Chapter 15 lives in `src/course/chapters/flip-flops-fsm.ts` with art in `public/art/chapter-15/` and `art-briefs/chapter-15.md`, Chapter 16 lives in `src/course/chapters/rates.ts` (backed by `src/lib/calculus.ts`) with art in `public/art/chapter-16/` and `art-briefs/chapter-16.md`, Chapter 17 lives in `src/course/chapters/accumulation.ts` with solvers in `src/lib/accumulation.ts`, art in `public/art/chapter-17/`, and `art-briefs/chapter-17.md`, Chapter 18 lives in `src/course/chapters/superposition.ts` with solvers in `src/lib/superposition.ts`, art in `public/art/chapter-18/`, and `art-briefs/chapter-18.md`, Chapter 19 lives in `src/course/chapters/op-amps.ts` with solvers in `src/lib/opamp.ts`, art in `public/art/chapter-19/`, and `art-briefs/chapter-19.md`, Chapter 20 lives in `src/course/chapters/ac-steady-state.ts` with solvers in `src/lib/ac-analysis.ts`, art in `public/art/chapter-20/`, and `art-briefs/chapter-20.md`, and Chapter 21 lives in `src/course/chapters/ac-power.ts` with solvers in `src/lib/ac-power.ts`, art in `public/art/chapter-21/`, and `art-briefs/chapter-21.md`. Placeholder art for the field chapters is described in `art-briefs/chapter-35.md` and the two chapters after it.

## License

[MIT](LICENSE).
