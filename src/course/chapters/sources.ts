import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, SchematicSpec } from "../types";

export const SOURCES_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss is cleared with at least one step solved without Show me. */
export const SOURCES_BOSS_BONUS = 48;

const COMPANION = SOURCES_FOOTER;

function pick<T>(rng: Rng, items: readonly T[]): T {
  return items[rng.int(0, items.length - 1)]!;
}

function num(
  id: string,
  prompt: string,
  unit: string,
  hints: [string, string, string],
  solution: string,
  expect: string,
  mistakes: { value: string; message: string }[],
): NumStep {
  return { kind: "number", id, prompt, unit, hints, solution, expect, mistakes };
}

function choice(
  id: string,
  prompt: string,
  choices: { id: string; label: string }[],
  correct: string,
  hints: [string, string, string],
  solution: string,
  wrong: Record<string, string>,
): ChoiceStep {
  return { kind: "choice", id, prompt, choices, correct, hints, solution, wrong };
}

const SIGN_PAIRS = [
  { V: 6, I: 0.2 },
  { V: 9, I: 0.2 },
  { V: 12, I: 0.25 },
  { V: 12, I: 0.4 },
  { V: 15, I: 0.1 },
] as const;

const SERIES_ROWS = [
  { Vs: 12, R1: 100, R2: 200 },
  { Vs: 12, R2: 400, R1: 200 },
  { Vs: 9, R1: 100, R2: 200 },
  { Vs: 18, R1: 300, R2: 600 },
  { Vs: 24, R1: 200, R2: 400 },
] as const;

const VCVS_ROWS = [
  { Vs: 12, R: 100, mu: 2 },
  { Vs: 12, R: 200, mu: 2 },
  { Vs: 18, R: 100, mu: 2 },
  { Vs: 12, R: 100, mu: 3 },
  { Vs: 24, R: 200, mu: 5 },
] as const;

const VCCS_ROWS = [
  { gm: 0.01, Vs: 4, RL: 500 },
  { gm: 0.02, Vs: 2, RL: 250 },
  { gm: 0.005, Vs: 4, RL: 1000 },
  { gm: 0.01, Vs: 5, RL: 200 },
] as const;

const CCVS_ROWS = [
  { Vs: 12, R: 100, rm: 50 },
  { Vs: 12, R: 200, rm: 100 },
  { Vs: 18, R: 100, rm: 50 },
  { Vs: 10, R: 150, rm: 50 },
  { Vs: 24, R: 300, rm: 100 },
] as const;

const CCCS_ROWS = [
  { Vs: 12, Rs: 1000, beta: 5, RL: 200 },
  { Vs: 12, Rs: 2000, beta: 4, RL: 500 },
  { Vs: 10, Rs: 1000, beta: 2, RL: 250 },
  { Vs: 6, Rs: 500, beta: 3, RL: 200 },
] as const;

const NODE_ROWS = [
  { Vs: 12, R: 1000, gm: 0.001 },
  { Vs: 12, R: 2000, gm: 0.001 },
  { Vs: 24, R: 1000, gm: 0.002 },
  { Vs: 18, R: 1000, gm: 0.001 },
  { Vs: 12, R: 1000, gm: 0.003 },
] as const;

function loopSchematic(volts: number, ohms: number, source: "VCVS" | "CCVS", gain: number): SchematicSpec {
  return {
    kind: "dependent",
    volts,
    resistors: [{ label: "R", ohms }],
    source,
    gain,
    note: "One loop. The diamond is a second drop.",
  };
}

/**
 * Passive sign convention, power balance, and the four dependent sources.
 * Small DC loops, solved with KCL and KVL. Math stays at precalculus:
 * signs, then two linear equations by substitution.
 */
export const sourcesChapter: Chapter = {
  id: "sources",
  number: 6,
  title: "Active and passive elements",
  blurb: "Who is paying for the heat, and the four sources that copy a voltage or a current.",
  college: "DC circuits, once loops and junctions are familiar. Algebra of signs and two equations.",
  topics: ["Passive sign convention", "Power balance", "VCVS", "VCCS", "CCVS", "CCCS"],
  art: "sign",
  badge: "Source Keeper",
  tutorGate: true,
  bossBonus: SOURCES_BOSS_BONUS,
  footer: COMPANION,
  lessons: [
    {
      id: "sign",
      title: "Which way the power goes",
      minutes: 16,
      summary: "Current into the plus terminal means the element absorbs power.",
      kind: "play",
      blocks: [
        { type: "art", art: "sign" },
        {
          type: "p",
          text: "A desk lamp on a battery gets hot. The battery is the one that runs down. The same current visits both parts, so the difference is not the current. It is the sign of the power.",
        },
        {
          type: "p",
          text: "The passive sign convention is a bookkeeping rule. Mark plus and minus on the element, and draw a current arrow. If the arrow enters the plus terminal, the element absorbs power, and P = VI is positive. If the arrow leaves the plus terminal, the element delivers power, and the absorbed power is negative. A resistor in a DC loop always absorbs: current enters at the higher-voltage end, and that end is the plus you just marked. A battery feeding that loop delivers: current leaves its positive terminal.",
        },
        { type: "math", tex: "P_{\\text{absorbed}} = VI \\quad\\text{(current into the + terminal)}" },
        {
          type: "callout",
          title: "Math pit stop: signs",
          text: "A negative power is not a broken calculator. It means you asked how much the element absorbs, and the honest answer is that it supplies. Keep one question per column. Don't mix 'what it absorbs' with 'what it delivers' and then add them as if they were the same kind of number.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: COMPANION,
        },
      ],
      problems: [
        {
          id: "which-way",
          title: "Guided: read the arrow",
          intro: "The lamp is not a source. The sign still comes from the arrow and the plus mark.",
          generate: () => ({ one: 1 }),
          steps: [
            choice(
              "role",
              "You marked plus on the lamp terminal the current enters. What is the lamp doing with power?",
              [
                { id: "absorb", label: "The lamp absorbs" },
                { id: "deliver", label: "The lamp delivers" },
                { id: "zero", label: "Power is zero, because a lamp is not a battery" },
                { id: "skip", label: "The sign does not matter for a resistor" },
              ],
              "absorb",
              [
                "Look at which terminal the arrow enters, not at the name of the part.",
                "Passive sign convention: current into the marked plus means energy is coming in.",
                "The lamp gets hot. Heat is energy arriving, so the absorbed number is positive.",
              ],
              "Current enters the plus terminal, so the lamp absorbs. P = VI is positive. The heat is that power.",
              {
                deliver: "Delivering would mean the arrow leaves the plus terminal. Here it enters. The lamp is taking energy, not giving it.",
                zero: "A lamp is not a battery, and that is why it doesn't deliver. It still absorbs. Zero would mean no heat.",
                skip: "The sign is the whole point of this chapter. A resistor absorbs, and the convention is how you know.",
              },
            ),
          ],
        },
        {
          id: "resistor-power",
          title: "Guided: power the lamp absorbs",
          intro: "Voltage and current are both given. The arrow enters the plus.",
          generate: (rng) => pick(rng, SIGN_PAIRS),
          steps: [
            num(
              "p",
              "The lamp has {V} V across it, and {I} A enters the plus terminal. Power absorbed?",
              "W",
              [
                "The arrow enters the plus mark, so this element is taking energy in.",
                "Absorbed power is voltage times current in that case.",
                "Multiply the voltage by the current. Leave the sign positive.",
              ],
              "P = {V} × {I} watts, positive because the current enters the plus terminal.",
              "V * I",
              [
                { value: "V / I", message: "Voltage over current is resistance, in ohms. Power multiplies them." },
                { value: "-(V * I)", message: "That negative sign is for an element whose current leaves the plus terminal. Here the current enters, so the lamp absorbs a positive power." },
                { value: "V * I * I", message: "Squaring the current is the I²R form, and you don't have a lone resistance to multiply. You already have voltage and current, so one product is enough." },
              ],
            ),
          ],
        },
        {
          id: "battery-power",
          title: "Guided: power the pack absorbs",
          intro: "Same numbers idea, opposite sign. The current leaves the positive terminal.",
          generate: (rng) => pick(rng, SIGN_PAIRS),
          steps: [
            num(
              "p",
              "A pack is {V} V. {I} A leaves the positive terminal. Power absorbed, using the passive sign convention?",
              "W",
              [
                "Leaving the plus terminal is the opposite of the absorbing arrow.",
                "Start from voltage times current, then flip the sign because the arrow leaves the plus.",
                "Multiply the voltage by the current and make the result negative.",
              ],
              "The pack delivers {V} × {I} watts, so the power it absorbs is the negative of that product.",
              "-(V * I)",
              [
                { value: "V * I", message: "That's the power it delivers, which is positive. This step asks for absorbed power. The arrow leaves the plus, so absorbed power is negative." },
                { value: "V / I", message: "That's resistance, not power." },
                { value: "-(V / I)", message: "The sign is the right idea and the operation isn't. Power is a product, not a quotient." },
              ],
            ),
          ],
        },
        {
          id: "your-turn",
          title: "Your turn",
          intro: "No steps written out. The hints are still there, one rung at a time.",
          generate: (rng) => pick(rng, SIGN_PAIRS),
          steps: [
            num(
              "p",
              "A {V} V pack pushes {I} A out of its positive terminal. What power does the pack absorb?",
              "W",
              [
                "Out of the positive terminal means the pack is the one supplying energy.",
                "Absorbed power is negative when current leaves the plus terminal.",
                "Multiply voltage by current, then negate.",
              ],
              "Absorbed power is −({V} × {I}) watts. The positive product is what the pack delivers.",
              "-(V * I)",
              [
                { value: "V * I", message: "Positive VI is what the pack delivers. Absorbed power carries the minus." },
                { value: "V / I", message: "That quotient is ohms. Power is the product, with a minus for a delivering source." },
              ],
            ),
          ],
        },
      ],
    },
    {
      id: "balance",
      title: "The powers have to add to zero",
      minutes: 16,
      summary: "Absorbed power, signs included, sums to zero around the whole circuit.",
      kind: "play",
      blocks: [
        { type: "art", art: "balance" },
        {
          type: "p",
          text: "The lamp's heat and the pack's lost energy are the same joules. Nothing is left over and nothing appears from nowhere. That is power balance. If you write every element's absorbed power with the passive sign, the list sums to zero. The resistors are positive. The battery is negative, and the size of that negative number is exactly the heat.",
        },
        {
          type: "p",
          text: "You can say the same fact the other way: power delivered by the sources equals power absorbed by the resistors. Those are equal positive numbers. They are not a second law. They are the signed sum, with the source's minus sign moved across the equals sign. A sum that doesn't close means a sign got dropped or a part got counted twice.",
        },
        { type: "math", tex: "\\sum P_{\\text{absorbed}} = 0" },
        {
          type: "callout",
          title: "Math pit stop: a signed sum",
          text: "Pick the absorbed column and stay there. Delivered power is useful, but it is the opposite sign of absorbed power. Add absorbed numbers only to absorbed numbers. The battery's contribution in that column is negative. If the total isn't zero, the first place to look is that sign.",
        },
      ],
      problems: [
        {
          id: "series-balance",
          title: "Guided: one pack, two resistors",
          intro: "Series loop. Find the current, one resistor's heat, what the pack delivers, then the signed sum.",
          generate: (rng) => pick(rng, SERIES_ROWS),
          steps: [
            num(
              "i",
              "Battery {Vs} V. R1 = {R1} Ω in series with R2 = {R2} Ω. Loop current?",
              "A",
              [
                "One loop means one current, and both resistors are in its way.",
                "Current is the battery voltage divided by the sum of the resistances.",
                "Add the two resistances, then divide the battery voltage by that sum.",
              ],
              "I = {Vs} / ({R1} + {R2}). Both resistors carry it.",
              "Vs / (R1 + R2)",
              [
                { value: "Vs / R1", message: "That ignores R2. The current has to get through both." },
                { value: "(R1 + R2) / Vs", message: "The fraction is upside down. Current is voltage over resistance." },
                { value: "Vs * (1/R1 + 1/R2)", message: "That's the parallel formula. These two resistors share one current, so the resistances add." },
              ],
            ),
            num(
              "pr1",
              "Power absorbed by R1?",
              "W",
              [
                "R1 absorbs. You already have the current through it.",
                "Power in a resistor is the current squared, times its own resistance.",
                "Square the loop current, then multiply by the first resistance.",
              ],
              "P1 = I² × {R1}. The current is the battery over the sum of the resistances.",
              "(Vs / (R1 + R2))^2 * R1",
              [
                { value: "Vs^2 / R1", message: "That pretends R1 has the whole battery across it. R2 takes a share of the voltage." },
                { value: "Vs / (R1 + R2) * R1", message: "That's the voltage across R1, in volts. Power multiplies that voltage by the current again, which is I²R." },
                { value: "(Vs / (R1 + R2))^2 * R2", message: "That's R2's heat. This step is the first resistor." },
              ],
            ),
            num(
              "delivered",
              "Power delivered by the battery? Give the positive amount it supplies.",
              "W",
              [
                "This step asks for what the pack gives away, as a positive number.",
                "Delivered power is the battery voltage times the loop current.",
                "Multiply the battery voltage by the current. Do not negate it on this step.",
              ],
              "The pack delivers {Vs} × I watts. That should equal the heat in both resistors together.",
              "Vs * Vs / (R1 + R2)",
              [
                { value: "-(Vs * Vs / (R1 + R2))", message: "That negative number is absorbed power. This step asks for the positive power the pack delivers." },
                { value: "Vs / (R1 + R2)", message: "That's the current, in amps. Multiply by the battery voltage to get watts." },
                { value: "(Vs / (R1 + R2))^2 * R1", message: "That's only R1. The pack also supplies the heat in R2." },
              ],
            ),
            num(
              "sum",
              "Add every absorbed power, pack included. What is the signed sum?",
              "W",
              [
                "The pack belongs in the absorbed column too, with the sign from the previous lesson.",
                "The pack's absorbed power is the opposite of what it delivers. Add that to both resistor powers.",
                "The signed sum is the balance check. It closes.",
              ],
              "Absorbed: the pack contributes the negative of what it delivers, and the two resistors contribute that same amount between them. The sum is zero.",
              "0",
              [
                { value: "Vs * Vs / (R1 + R2)", message: "That's the delivered power, one positive number. The signed sum of absorbed powers still has to include the pack as a negative, and then the total is zero." },
                { value: "(Vs / (R1 + R2))^2 * (R1 + R2)", message: "That's only the resistors. The pack's absorbed power is the negative of that, so the column sums to zero." },
              ],
            ),
          ],
        },
        {
          id: "missed-sign",
          title: "Guided: a sum that doesn't close",
          intro: "The arithmetic was neat and the total was positive. The physics isn't optional.",
          generate: () => ({ one: 1 }),
          steps: [
            choice(
              "why",
              "Your absorbed-power column sums to a positive number. What did you most likely do?",
              [
                { id: "sign", label: "The source was given a positive absorbed sign" },
                { id: "parallel", label: "The resistors were combined in parallel" },
                { id: "units", label: "Milliwatts were added to watts without converting" },
                { id: "kcl", label: "Kirchhoff's current law was used instead of power" },
              ],
              "sign",
              [
                "A positive total means something that should have been negative was written as positive.",
                "Resistors absorb, so they are the positive entries. The source is the one that changes sign.",
                "If the source is listed as absorbing a positive power, the column can't cancel.",
              ],
              "The usual miss is writing the source's delivered power as if it were absorbed. Flip that one sign and the sum closes.",
              {
                parallel: "Parallel versus series changes the current. It doesn't by itself make a signed power sum positive. The sign of the source is the entry that cancels the heat.",
                units: "A prefix mistake makes one number huge or tiny. A tidy positive total, the same size as the heat, is a sign error on the source.",
                kcl: "Current balance is a different column. This total is watts. The source's sign is what was missing.",
              },
            ),
          ],
        },
        {
          id: "probe",
          title: "Guided: predict, then probe",
          intro: "These are the bench numbers. Say the current, then place the example and read the ammeter.",
          generate: () => ({ Vs: 12, R1: 100, R2: 200 }),
          steps: [
            num(
              "i",
              "12 V, then 100 Ω in series with 200 Ω. What current should the ammeter read?",
              "A",
              [
                "The meter is in the only loop, so it reads the series current.",
                "Divide the battery voltage by the sum of the two resistances.",
                "Add the resistances first, then divide the battery by that sum.",
              ],
              "I = 12 / (100 + 200) = 0.04 A, which is 40 mA. R1 absorbs 0.16 W and R2 absorbs 0.32 W. The pack delivers 0.48 W. The signed sum is zero.",
              "Vs / (R1 + R2)",
              [
                { value: "Vs / R1", message: "100 Ω alone would pass more current. The 200 Ω is in the same loop." },
                { value: "Vs / R2", message: "That's the battery over only the second resistor." },
                { value: "(R1 + R2) / Vs", message: "Upside down. The meter reads amps, voltage over ohms." },
              ],
            ),
          ],
        },
        {
          id: "your-turn",
          title: "Your turn",
          intro: "New resistances. One number: what the pack delivers.",
          generate: (rng) => pick(rng, SERIES_ROWS),
          steps: [
            num(
              "delivered",
              "Battery {Vs} V, series resistors {R1} Ω and {R2} Ω. Power delivered by the battery?",
              "W",
              [
                "Delivered power is a positive number on this step.",
                "Find the one current, then multiply by the battery voltage.",
                "Battery voltage squared, divided by the sum of the resistances.",
              ],
              "P = {Vs}² / ({R1} + {R2}). That equals the heat in both resistors.",
              "Vs^2 / (R1 + R2)",
              [
                { value: "Vs / (R1 + R2)", message: "That's the current. Multiply by the battery voltage to get watts." },
                { value: "Vs^2 / R1", message: "The second resistor is still in the loop, so it belongs in the denominator." },
              ],
            ),
          ],
        },
      ],
      bench: "balance-probe",
    },
    {
      id: "voltage-controlled",
      title: "A source that listens to a voltage",
      minutes: 18,
      summary: "VCVS copies a voltage. VCCS turns a voltage into a current.",
      kind: "play",
      blocks: [
        { type: "art", art: "listenv" },
        {
          type: "p",
          text: "A volume knob doesn't power the speaker by itself. A small voltage goes in, and something in the middle puts out a larger voltage, or a current, paid for by the supply. The ideal version on a diagram is a diamond. This chapter draws the diamond and not the supply pins. The gain is written beside it.",
        },
        {
          type: "p",
          text: "A voltage-controlled voltage source, VCVS, sets its own voltage to μ times a controlling voltage. μ is volts per volt, so it has no units. A voltage-controlled current source, VCCS, sets its current to gm times a controlling voltage. gm is siemens, amps per volt. The diamond with plus and minus is the voltage source. The diamond with an arrow is the current source. Either way you still write KVL or KCL. The diamond is just one more equation: its output is tied to the controlling voltage.",
        },
        { type: "math", tex: "v = \\mu\\, v_x \\qquad i = g_m\\, v_x" },
        {
          type: "callout",
          title: "One unknown is still enough",
          text: "In the loops here, the controlling voltage is the resistor's own drop, or the battery itself. You do not have a second unknown yet. Write KVL, replace the diamond with gain times that voltage, and solve for the one current. Two unknowns show up a lesson from now, with a short stop on substitution.",
        },
      ],
      problems: [
        {
          id: "name-vccs",
          title: "Guided: name the diamond",
          intro: "Output first, then what it listens to.",
          generate: () => ({ one: 1 }),
          steps: [
            choice(
              "kind",
              "A diamond carries an arrow, and the label is a gain times a voltage. Which source is it?",
              [
                { id: "vccs", label: "Voltage-controlled current source" },
                { id: "vcvs", label: "Voltage-controlled voltage source" },
                { id: "cccs", label: "Current-controlled current source" },
                { id: "ccvs", label: "Current-controlled voltage source" },
              ],
              "vccs",
              [
                "The arrow means the output is a current. Plus and minus would mean a voltage.",
                "The label multiplies a voltage, so the controlling quantity is a voltage.",
                "Voltage in, current out. The gain has units of amps per volt.",
              ],
              "Arrow means current out. A voltage in the label means voltage-controlled. That pair is a VCCS.",
              {
                vcvs: "A VCVS would show plus and minus, and its output would be a voltage, not an arrow.",
                cccs: "A current-controlled source listens to a current. This label multiplies a voltage.",
                ccvs: "That one listens to a current and puts out a voltage. This diamond does the opposite pairing.",
              },
            ),
          ],
        },
        {
          id: "vcvs-loop",
          title: "Guided: a VCVS in the loop",
          intro: "The diamond is a second drop, equal to μ times the resistor voltage. Walk the loop once.",
          generate: (rng) => pick(rng, VCVS_ROWS),
          schematic: (v) => loopSchematic(v.Vs!, v.R!, "VCVS", v.mu!),
          steps: [
            num(
              "i",
              "Battery {Vs} V, resistor {R} Ω, and a VCVS of gain {mu} whose voltage is that gain times the resistor voltage. The diamond is a drop. Loop current?",
              "A",
              [
                "One loop. The diamond's voltage is the gain times the resistor's voltage.",
                "The battery equals the resistor drop plus the gain times that same drop.",
                "Current equals the battery voltage divided by the resistance times one plus the gain.",
              ],
              "KVL: {Vs} = IR + μIR = IR(1+μ). I = {Vs} / ({R} × (1+{mu})).",
              "Vs / (R * (1 + mu))",
              [
                { value: "Vs / R", message: "That forgets the diamond. The diamond is another drop, so the current is smaller." },
                { value: "Vs / (R * mu)", message: "The resistor drop is still in the loop. The denominator is R times (one plus the gain), not R times the gain alone." },
                { value: "Vs * (1 + mu) / R", message: "The gain makes the current smaller, not larger. It belongs in the denominator." },
              ],
            ),
            num(
              "vd",
              "Voltage across the diamond?",
              "V",
              [
                "The diamond equals the gain times the resistor voltage, not times the current alone.",
                "Resistor voltage is current times resistance. Scale it by the gain.",
                "Multiply the gain by the current and by the resistance.",
              ],
              "v_d = μ × I × {R} = {mu} × {Vs} / (1+{mu}). The resistor holds the rest of the battery.",
              "mu * Vs / (1 + mu)",
              [
                { value: "Vs", message: "The battery is shared. The diamond does not take all of it unless the resistor is a wire." },
                { value: "Vs / (1 + mu)", message: "That's the resistor's voltage. The diamond is the gain times that." },
                { value: "mu * Vs", message: "That skips the share. The resistor and the diamond split the battery." },
                { value: "Vs / (R * (1 + mu))", message: "That's the current, in amps. This step wants the diamond's voltage." },
              ],
            ),
          ],
        },
        {
          id: "vccs-load",
          title: "Guided: a VCCS and a load",
          intro: "The controlling voltage is the battery, fixed. The diamond's current feeds one resistor.",
          generate: (rng) => pick(rng, VCCS_ROWS),
          schematic: (v) => ({
            kind: "dependent",
            volts: v.Vs!,
            resistors: [{ label: "RL", ohms: v.RL! }],
            source: "VCCS",
            gain: v.gm!,
            note: "The diamond listens to the battery and feeds the load.",
          }),
          steps: [
            num(
              "vl",
              "VCCS gain {gm} S, controlled by a {Vs} V battery, feeding a {RL} Ω load. Voltage across the load?",
              "V",
              [
                "The controlling voltage is the battery. The diamond's current is the gain times that voltage.",
                "The load voltage is that current times the load resistance.",
                "Multiply the gain by the battery voltage, then by the load resistance.",
              ],
              "i = {gm} × {Vs}. The load then has that current times {RL} across it.",
              "gm * Vs * RL",
              [
                { value: "gm * Vs", message: "That's the current, in amps. The load turns it into a voltage by multiplying by its resistance." },
                { value: "Vs", message: "The battery is the controlling voltage, not the voltage on the load." },
                { value: "Vs * RL", message: "That drops the gain. The diamond's current is the gain times the battery, not the battery alone." },
                { value: "gm * RL", message: "The controlling voltage still has to be multiplied in." },
              ],
            ),
          ],
        },
        {
          id: "probe",
          title: "Guided: the bench loop",
          intro: "12 V, 100 Ω, gain 2. Predict the resistor voltage, then read the voltmeter on the bench.",
          generate: () => ({ Vs: 12, R: 100, mu: 2 }),
          schematic: (v) => loopSchematic(v.Vs!, v.R!, "VCVS", v.mu!),
          steps: [
            num(
              "vr",
              "Voltage across the 100 Ω resistor? The VCVS gain is 2, and the diamond is a drop equal to that gain times this voltage.",
              "V",
              [
                "The resistor and the diamond split the battery. The diamond is the gain times the resistor.",
                "Resistor voltage equals the battery divided by one plus the gain.",
                "Divide the battery by one plus the gain. The resistance cancels.",
              ],
              "v_R = 12 / (1+2) = 4 V. The diamond holds 8 V. Current is 40 mA. KVL: 4 + 8 = 12.",
              "Vs / (1 + mu)",
              [
                { value: "Vs", message: "12 V would mean the diamond dropped nothing." },
                { value: "mu * Vs / (1 + mu)", message: "That's the diamond, 8 V. This step is the resistor." },
                { value: "Vs / R", message: "Dividing volts by ohms gives a current. This step wants the resistor's voltage." },
              ],
            ),
          ],
        },
        {
          id: "your-turn",
          title: "Your turn",
          intro: "Same loop, new numbers, one voltage.",
          generate: (rng) => pick(rng, VCVS_ROWS),
          schematic: (v) => loopSchematic(v.Vs!, v.R!, "VCVS", v.mu!),
          steps: [
            num(
              "vd",
              "Battery {Vs} V, resistor {R} Ω, VCVS gain {mu}, diamond equal to the gain times the resistor voltage and oriented as a drop. Voltage of the diamond?",
              "V",
              [
                "Find the share first. The diamond is the gain times the resistor's share.",
                "Diamond voltage is the gain times the battery, divided by one plus the gain.",
                "The resistance cancels. Multiply the gain by the battery and divide by one plus the gain.",
              ],
              "v_d = {mu} × {Vs} / (1+{mu}).",
              "mu * Vs / (1 + mu)",
              [
                { value: "Vs / (1 + mu)", message: "That's the resistor. The diamond is the gain times larger." },
                { value: "Vs / (R * (1 + mu))", message: "That's the current. Multiply by the gain and by the resistance to get the diamond's voltage." },
              ],
            ),
          ],
        },
      ],
      bench: "vcvs-probe",
    },
    {
      id: "current-controlled",
      title: "A source that listens to a current",
      minutes: 18,
      summary: "CCVS turns a current into a voltage. CCCS copies a current.",
      kind: "play",
      blocks: [
        { type: "art", art: "listeni" },
        {
          type: "p",
          text: "Sometimes the small thing you can measure is a current, not a voltage. A sensor in a motor lead is that kind of measurement. The dependent source on the diagram listens to that current.",
        },
        {
          type: "p",
          text: "A current-controlled voltage source, CCVS, sets its voltage to rm times the controlling current. rm is ohms, a transresistance: it turns amps into volts. A current-controlled current source, CCCS, sets its current to β times the controlling current. β is amps per amp, so it has no units. You still need KVL or KCL. The new sentence is only the diamond's rule. For a CCCS, the sense resistor is often on its own branch, and the copied current shows up in a different branch. For a CCVS in series, the diamond is one more drop in the same loop.",
        },
        { type: "math", tex: "v = r_m\\, i_x \\qquad i = \\beta\\, i_x" },
      ],
      problems: [
        {
          id: "name-ccvs",
          title: "Guided: name this diamond",
          intro: "Plus and minus on the diamond. The label multiplies a current.",
          generate: () => ({ one: 1 }),
          steps: [
            choice(
              "kind",
              "The diamond shows plus and minus. The label is a gain times a current. Which source is it?",
              [
                { id: "ccvs", label: "Current-controlled voltage source" },
                { id: "vcvs", label: "Voltage-controlled voltage source" },
                { id: "cccs", label: "Current-controlled current source" },
                { id: "vccs", label: "Voltage-controlled current source" },
              ],
              "ccvs",
              [
                "Plus and minus mean the output is a voltage.",
                "The label multiplies a current, so the controlling quantity is a current.",
                "Current in, voltage out. The gain is a resistance: volts per amp.",
              ],
              "Voltage out, current in. That is a CCVS, and the gain rm is in ohms.",
              {
                vcvs: "A VCVS listens to a voltage. This label multiplies a current.",
                cccs: "A CCCS would be drawn with an arrow, because its output is a current.",
                vccs: "That one listens to a voltage and puts out a current. Both halves are the other way around here.",
              },
            ),
          ],
        },
        {
          id: "ccvs-loop",
          title: "Guided: a CCVS in series",
          intro: "The diamond voltage is rm times the loop current, and it is a drop.",
          generate: (rng) => pick(rng, CCVS_ROWS),
          schematic: (v) => loopSchematic(v.Vs!, v.R!, "CCVS", v.rm!),
          steps: [
            num(
              "i",
              "Battery {Vs} V, resistor {R} Ω, CCVS of {rm} Ω listening to the loop current. Diamond oriented as a drop. Loop current?",
              "A",
              [
                "The diamond's voltage is the transresistance times the same current that goes through the resistor.",
                "The battery equals current times resistance, plus current times the transresistance.",
                "Current equals the battery divided by the resistance plus the transresistance.",
              ],
              "KVL: {Vs} = I×{R} + I×{rm}. I = {Vs} / ({R}+{rm}).",
              "Vs / (R + rm)",
              [
                { value: "Vs / R", message: "That ignores the diamond. The transresistance is in series with the resistor, in the voltage sense." },
                { value: "Vs / rm", message: "The resistor is still a drop. Add it to the transresistance before you divide." },
                { value: "(R + rm) / Vs", message: "Upside down. Current is voltage over the sum of those two ohms." },
              ],
            ),
            num(
              "vd",
              "Voltage across the diamond?",
              "V",
              [
                "The diamond is the transresistance times the current you just found.",
                "Multiply the transresistance by the loop current.",
                "Transresistance times the battery, divided by the resistance plus the transresistance.",
              ],
              "v_d = {rm} × I = {rm} × {Vs} / ({R}+{rm}).",
              "rm * Vs / (R + rm)",
              [
                { value: "Vs * R / (R + rm)", message: "That's the resistor's voltage. The diamond uses the transresistance in the numerator." },
                { value: "Vs", message: "The battery is split between the resistor and the diamond." },
                { value: "Vs / (R + rm)", message: "That's the current. Multiply by the transresistance." },
              ],
            ),
          ],
        },
        {
          id: "cccs-load",
          title: "Guided: a copied current",
          intro: "The sense resistor is alone across the battery. The diamond feeds a different resistor.",
          generate: (rng) => pick(rng, CCCS_ROWS),
          schematic: (v) => ({
            kind: "dependent",
            volts: v.Vs!,
            resistors: [
              { label: "Rs", ohms: v.Rs! },
              { label: "RL", ohms: v.RL! },
            ],
            source: "CCCS",
            gain: v.beta!,
            note: "Sense current on the left. Copied current in the load.",
          }),
          steps: [
            num(
              "il",
              "Battery {Vs} V across a sense resistor of {Rs} Ω. A CCCS of gain {beta} copies that current into a {RL} Ω load. Current in the load?",
              "A",
              [
                "The sense resistor has the battery across it, so its current is voltage over that resistance.",
                "The diamond's current is the gain times the sense current.",
                "Multiply the gain by the battery voltage and divide by the sense resistance. The load is not in this current.",
              ],
              "i_s = {Vs}/{Rs}. The load current is {beta} times that.",
              "beta * Vs / Rs",
              [
                { value: "Vs / Rs", message: "That's the sense current. The diamond multiplies it by the gain." },
                { value: "beta * Vs / RL", message: "The load resistance sets the load voltage, not this current. The sense resistor sets the current the diamond copies." },
                { value: "beta * Vs", message: "The gain times the battery is not yet a current. Divide by the sense resistance." },
                { value: "Vs / (Rs * beta)", message: "The gain scales the current up, so it belongs in the numerator." },
              ],
            ),
          ],
        },
        {
          id: "probe",
          title: "Guided: the bench copy",
          intro: "12 V, 1 kΩ sense resistor, gain 5, 200 Ω load. Predict the load current, then read the ammeter.",
          generate: () => ({ Vs: 12, Rs: 1000, beta: 5, RL: 200 }),
          schematic: (v) => ({
            kind: "dependent",
            volts: v.Vs!,
            resistors: [
              { label: "Rs", ohms: v.Rs! },
              { label: "RL", ohms: v.RL! },
            ],
            source: "CCCS",
            gain: v.beta!,
            note: "The ammeter is in the load.",
          }),
          steps: [
            num(
              "il",
              "What current should the load ammeter read?",
              "A",
              [
                "Sense current first: the battery across the sense resistor.",
                "Then scale that current by the gain. The load resistance does not change the copied current.",
                "Gain times battery, divided by the sense resistance.",
              ],
              "Sense current is 12/1000 = 12 mA. The load gets 5 × 12 mA = 60 mA. The load voltage is 12 V.",
              "beta * Vs / Rs",
              [
                { value: "Vs / Rs", message: "12 mA is the sense branch. The load carries the gain times that." },
                { value: "Vs / (Rs + RL)", message: "Adding the load to the sense resistor invents a series loop that isn't there. The diamond sets the load current from the sense current alone." },
                { value: "beta * Vs / RL", message: "The sense resistor is 1 kΩ, not the load. Divide by the sense resistance." },
              ],
            ),
          ],
        },
        {
          id: "your-turn",
          title: "Your turn",
          intro: "One diamond voltage. The loop is the same shape as the guided CCVS.",
          generate: (rng) => pick(rng, CCVS_ROWS),
          schematic: (v) => loopSchematic(v.Vs!, v.R!, "CCVS", v.rm!),
          steps: [
            num(
              "vd",
              "Battery {Vs} V, resistor {R} Ω, CCVS transresistance {rm} Ω, in one loop, diamond as a drop. Diamond voltage?",
              "V",
              [
                "The current is the battery divided by the sum of the two ohm values.",
                "The diamond voltage is the transresistance times that current.",
                "Transresistance times the battery, over the resistance plus the transresistance.",
              ],
              "v_d = {rm} × {Vs} / ({R} + {rm}).",
              "rm * Vs / (R + rm)",
              [
                { value: "Vs * R / (R + rm)", message: "That's the resistor's drop. The diamond uses the transresistance." },
                { value: "Vs / (R + rm)", message: "That's the current, not the voltage." },
              ],
            ),
          ],
        },
      ],
      bench: "cccs-probe",
    },
    {
      id: "two-equations",
      title: "Two equations, one substitution",
      minutes: 18,
      summary: "The controlling voltage is the unknown node. Substitute, then solve.",
      kind: "play",
      blocks: [
        { type: "art", art: "twoline" },
        {
          type: "p",
          text: "The easy diamonds listened to a battery or to the only current in the loop. A real node is less polite. The voltage that controls the source is the voltage you are trying to find, and the source's current also leaves that same node. Two facts, two unknowns.",
        },
        {
          type: "p",
          text: "Picture a battery, a resistor to a node, another equal resistor from that node to ground, and a VCCS from the node to ground whose current is gm times the node voltage. Ohm says the top resistor's current is (battery − v) / R. KCL says that current splits into the bottom resistor and the diamond. Neither sentence is enough alone. Substitution is the move: take the current from Ohm and write it into KCL, so only v is left.",
        },
        { type: "math", tex: "\\dfrac{V_s - v}{R} = \\dfrac{v}{R} + g_m v" },
        {
          type: "callout",
          title: "Math pit stop: substitution",
          text: "Two linear equations means each sentence is a sum of the unknowns, equal to a number. Substitution: solve one sentence for one letter, then replace that letter in the other sentence. A toy, not one of the problems: suppose 3 = x + 2y and y = x. Replace y. Then 3 = x + 2x = 3x, so x = 1, and y = 1. You already did this move when you put I = V/R into P = VI. Same habit, two letters.",
        },
      ],
      problems: [
        {
          id: "which-move",
          title: "Guided: name the algebra",
          intro: "The circuit is the one in the reading. Don't compute yet.",
          generate: () => ({ one: 1 }),
          steps: [
            choice(
              "move",
              "Ohm says the top current is (battery − v) / R. KCL says that same current equals v/R plus the gain times v. What solves it?",
              [
                { id: "sub", label: "Put the Ohm current into the junction equation" },
                { id: "series", label: "Add the two resistances and ignore the diamond" },
                { id: "half", label: "Set the node to half the battery and stop" },
                { id: "swap", label: "Swap the two equations and stop writing" },
              ],
              "sub",
              [
                "Two sentences, two unknowns. One letter is already alone in the Ohm sentence.",
                "Substitution means writing that letter into the other sentence.",
                "The Ohm sentence has the current by itself. Put it into the junction sentence so only the node voltage remains.",
              ],
              "Replace the current in KCL with (battery − v) / R. One equation, one unknown.",
              {
                series: "Adding the resistances would be right if the diamond weren't there. The diamond is a third current at the node.",
                half: "Half the battery is the answer only when the two resistors match and nothing else pulls current. The diamond pulls current.",
                swap: "Swapping the lines doesn't remove a letter. You still have to substitute.",
              },
            ),
          ],
        },
        {
          id: "node",
          title: "Guided: the node voltage",
          intro: "Both resistors equal R. The diamond from the node to ground is gm times v.",
          generate: (rng) => pick(rng, NODE_ROWS),
          schematic: (v) => ({
            kind: "dependent",
            volts: v.Vs!,
            resistors: [
              { label: "R", ohms: v.R! },
              { label: "R", ohms: v.R! },
            ],
            source: "VCCS",
            gain: v.gm!,
            note: "KCL at the node. The diamond listens to v.",
          }),
          steps: [
            num(
              "v",
              "Battery {Vs} V, both resistors {R} Ω, VCCS gain {gm} S listening to the node. Node voltage?",
              "V",
              [
                "After you substitute, every term except the battery has the node voltage in it.",
                "Move those terms together. The battery stays on the other side.",
                "The node voltage is the battery divided by two plus the gain times the resistance.",
              ],
              "({Vs} − v)/{R} = v/{R} + {gm}·v. Multiply through by {R}: {Vs} − v = v + {gm}×{R}×v. So v = {Vs} / (2 + {gm}×{R}).",
              "Vs / (2 + gm * R)",
              [
                { value: "Vs / 2", message: "Half the battery is the divider with the diamond turned off. The diamond pulls the node down." },
                { value: "Vs / (1 + gm * R)", message: "That drops one of the resistor terms. Both resistors contribute a v/R, and together those are 2v/R before the diamond is added." },
                { value: "gm * Vs", message: "The gain times the battery is not the node voltage. The node voltage is in volts, and the denominator has to include the resistors." },
              ],
            ),
            num(
              "id",
              "Current in the diamond?",
              "A",
              [
                "The diamond's current is the gain times the node voltage.",
                "Multiply the gain by the voltage you just found.",
                "Gain times the battery, divided by the same denominator as the node voltage.",
              ],
              "i = {gm} × v = {gm} × {Vs} / (2 + {gm}×{R}).",
              "gm * Vs / (2 + gm * R)",
              [
                { value: "Vs / (2 + gm * R)", message: "That's the node voltage, in volts. Multiply by the gain to get the diamond's current." },
                { value: "(Vs - Vs / (2 + gm * R)) / R", message: "That's the top resistor's current. Part of it goes through the bottom resistor. The diamond gets only the gain times the node voltage." },
                { value: "gm * Vs", message: "That uses the battery instead of the node voltage. The diamond listens to the node." },
              ],
            ),
          ],
        },
        {
          id: "top-current",
          title: "Guided: what the battery supplies",
          intro: "Same circuit. The battery's current is the top resistor's current.",
          generate: (rng) => pick(rng, NODE_ROWS),
          steps: [
            num(
              "itop",
              "Battery {Vs} V, both resistors {R} Ω, gain {gm} S. Current leaving the battery?",
              "A",
              [
                "The battery only sees the top resistor. Its current is (battery − node voltage) over R.",
                "You already know the node voltage from the substitution: battery over (two plus gain times R).",
                "Subtract that node voltage from the battery, then divide by R.",
              ],
              "i = ({Vs} − v) / {R}, with v = {Vs} / (2 + {gm}×{R}).",
              "(Vs - Vs / (2 + gm * R)) / R",
              [
                { value: "Vs / R", message: "That would be right if the node were at zero. The node is above ground, so the top resistor sees less than the full battery." },
                { value: "Vs / (2 + gm * R)", message: "That's the node voltage, not a current." },
                { value: "gm * Vs / (2 + gm * R)", message: "That's the diamond's current. The battery also supplies the bottom resistor." },
              ],
            ),
          ],
        },
        {
          id: "your-turn",
          title: "Your turn",
          intro: "New numbers. Only the node voltage. The hints still climb one at a time.",
          generate: (rng) => pick(rng, NODE_ROWS),
          schematic: (v) => ({
            kind: "dependent",
            volts: v.Vs!,
            resistors: [
              { label: "R", ohms: v.R! },
              { label: "R", ohms: v.R! },
            ],
            source: "VCCS",
            gain: v.gm!,
            note: "Substitute, then solve for v.",
          }),
          steps: [
            num(
              "v",
              "Battery {Vs} V, two equal resistors of {R} Ω, VCCS of {gm} S from the node to ground. Node voltage?",
              "V",
              [
                "Write Ohm for the top resistor and KCL at the node, then substitute.",
                "The node voltage ends up equal to the battery over (two plus the gain times R).",
                "Divide the battery by two plus the product of the gain and the resistance.",
              ],
              "v = {Vs} / (2 + {gm}×{R}).",
              "Vs / (2 + gm * R)",
              [
                { value: "Vs / 2", message: "That's the plain divider. The diamond is an extra path to ground." },
                { value: "gm * Vs * R", message: "That product is not the node voltage. The gain belongs in the denominator, with the two resistor terms." },
              ],
            ),
          ],
        },
      ],
    },
    {
      id: "boss-desk",
      title: "Boss: the practice amp",
      minutes: 16,
      summary: "One gain knob, one lamp, and a power column that has to close.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "desk" },
        {
          type: "p",
          text: "The practice amp on the desk is a small box with one knob. The knob is the gain of a VCVS. A 10 V brick feeds a 100 Ω lamp resistor, and the diamond — gain 3 — sits in the same loop as a second drop, equal to 3 times the lamp voltage. The lamp is the thing that has to get warm. The brick is the thing that pays.",
        },
        {
          type: "p",
          text: "Plan it before you punch numbers. One current. KVL around the loop. Then the lamp's absorbed power, and the signed sum of every absorbed power, diamond included. The bench has the same circuit. The voltmeter is across the lamp. It should agree with the voltage you get on paper. Clearing this, probe included, marks the chapter. The boss bonus is extra XP, and it is paid only if at least one of these steps was yours, without Show me.",
        },
        {
          type: "callout",
          title: "Beside the course",
          text: COMPANION,
        },
      ],
      problems: [
        {
          id: "amp",
          title: "The desk amp, on paper",
          intro: "10 V brick, 100 Ω lamp, VCVS gain 3. The diamond drops the gain times the lamp voltage.",
          generate: () => ({ Vs: 10, R: 100, mu: 3 }),
          schematic: (v) => loopSchematic(v.Vs!, v.R!, "VCVS", v.mu!),
          steps: [
            choice(
              "plan",
              "What is the plan for this loop?",
              [
                { id: "kvl", label: "One current, and the diamond is a second drop" },
                { id: "short", label: "Treat the diamond as a wire and use only the lamp" },
                { id: "open", label: "Treat the diamond as an open and say the current is zero" },
                { id: "parallel", label: "Put the lamp in parallel with the brick and ignore the gain" },
              ],
              "kvl",
              [
                "The diamond is in the loop, so it takes a voltage. It is not a wire and not an open.",
                "There is still only one current. KVL splits the brick between the lamp and the diamond.",
                "Write one current, with the diamond equal to the gain times the lamp voltage.",
              ],
              "One loop current. KVL: the brick equals the lamp drop plus the gain times that drop.",
              {
                short: "A wire would drop zero. This diamond drops the gain times the lamp voltage, which is most of the brick.",
                open: "An open would mean no current and a cold lamp. The diamond is a voltage in the loop, and current still flows.",
                parallel: "The lamp is in series with the diamond, not straight across the brick. The gain has to be in the equation.",
              },
            ),
            num(
              "i",
              "Loop current?",
              "A",
              [
                "The brick equals the lamp drop plus the gain times that drop.",
                "Current equals the brick voltage divided by the resistance times one plus the gain.",
                "Divide the brick by the resistance, and also by one plus the gain.",
              ],
              "I = 10 / (100 × (1+3)) = 0.025 A = 25 mA.",
              "Vs / (R * (1 + mu))",
              [
                { value: "Vs / R", message: "100 mA forgets the diamond. The gain is another drop, so the current is smaller." },
                { value: "Vs / (R * mu)", message: "The lamp drop is still there. Divide by R times (one plus the gain), not by R times the gain alone." },
                { value: "(1 + mu) * Vs / R", message: "The gain belongs in the denominator. A larger gain means less current, not more." },
              ],
            ),
            num(
              "vr",
              "Voltage across the lamp resistor?",
              "V",
              [
                "The lamp's voltage is the current times its resistance.",
                "It is also the brick divided by one plus the gain.",
                "Divide the brick by one plus the gain.",
              ],
              "v_lamp = 10 / (1+3) = 2.5 V. The diamond holds the other 7.5 V.",
              "Vs / (1 + mu)",
              [
                { value: "Vs", message: "The lamp does not see the whole brick. The diamond takes the larger share." },
                { value: "mu * Vs / (1 + mu)", message: "That's the diamond, 7.5 V. The lamp is the smaller share." },
                { value: "Vs / R", message: "Volts over ohms is the current you would get with no diamond. This step wants volts." },
              ],
            ),
            num(
              "plamp",
              "Power absorbed by the lamp?",
              "W",
              [
                "The lamp absorbs. Current enters its plus end.",
                "Square the current and multiply by the lamp resistance.",
                "Or multiply the lamp voltage by the loop current. Same watts.",
              ],
              "P = I² × 100 = 0.0625 W, which is 62.5 mW. The lamp is warm. It is not where most of the brick's power went.",
              "(Vs / (R * (1 + mu)))^2 * R",
              [
                { value: "Vs^2 / R", message: "That is the heat if the lamp had the whole 10 V. It has 2.5 V." },
                { value: "Vs / (1 + mu)", message: "That's the lamp voltage, not the power. Multiply by the current." },
                { value: "Vs * Vs / (R * (1 + mu))", message: "That's everything the brick delivers. The diamond absorbs most of it. The lamp gets only I²R." },
              ],
            ),
            num(
              "sum",
              "Signed sum of absorbed power for the brick, the lamp, and the diamond?",
              "W",
              [
                "The brick absorbs a negative power, equal in size to what it delivers.",
                "The lamp and the diamond both absorb. Their watts add up to what the brick delivers.",
                "The signed sum is the balance check. It closes.",
              ],
              "The brick delivers 0.25 W, so it absorbs −0.25 W. The lamp absorbs 0.0625 W and the diamond absorbs 0.1875 W. The sum is zero.",
              "0",
              [
                { value: "Vs * Vs / (R * (1 + mu))", message: "That's the power the brick delivers, one positive number. In the absorbed column the brick is negative, and the sum of the column is zero." },
                { value: "(Vs / (R * (1 + mu)))^2 * R", message: "That's only the lamp. The diamond absorbs the rest, and the brick's absorbed power cancels both." },
              ],
            ),
          ],
        },
      ],
      bench: "desk-boss",
    },
  ],
};
