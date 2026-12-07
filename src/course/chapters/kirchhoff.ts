import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem, SchematicSpec } from "../types";

export const KIRCHHOFF_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared. Paid once, through the existing award key. */
export const KIRCHHOFF_BOSS_BONUS = 48;

const COMPANION = KIRCHHOFF_FOOTER;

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

/**
 * KCL, KVL, and the divider rules those two laws produce.
 * Series-parallel reduction already has its own chapter; this one points back
 * instead of teaching the combinations again.
 */
export const kirchhoffChapter: Chapter = {
  id: "kirchhoff",
  number: 5,
  title: "Kirchhoff's laws",
  blurb: "Charge doesn't pile up at a junction, and a loop can't invent energy. KCL, KVL, and the divider rules that fall out of them.",
  college: "DC circuits, once series and parallel already make sense. Algebra of signed sums and fractions.",
  topics: ["KCL", "KVL", "Sign convention", "Voltage divider", "Current divider"],
  art: "junction",
  lessons: [
    {
      id: "kcl",
      title: "Junctions don't hoard charge",
      minutes: 16,
      summary: "Current in equals current out. One unknown, one equation.",
      kind: "play",
      blocks: [
        { type: "art", art: "junction" },
        {
          type: "p",
          text: "A phone charger pushes current up the cable. Inside the phone that current splits: some charges the battery, some runs the screen. The little junction where the cable meets those two paths does not keep a private stash of charge. If it did, the phone would charge itself into a spark.",
        },
        {
          type: "p",
          text: "That is Kirchhoff's current law. At any junction, the current arriving equals the current leaving. Series and parallel already used this without naming it: one path means one current, and parallel branches have to add back up to the supply. Those drills live in the series-parallel chapter. Here you write the sentence yourself.",
        },
        { type: "math", tex: "\\sum I_{\\text{in}} = \\sum I_{\\text{out}}" },
        {
          type: "callout",
          title: "Math pit stop: a signed sum",
          text: "Pick a side and stick to it. Either put every inflow on the left and every outflow on the right, or call inflow positive and outflow negative and make the total zero. One unknown means you can solve the one equation. Adding a current that is actually leaving is the mistake this lesson is built to catch.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: COMPANION,
        },
      ],
      problems: [
        junctionSign(),
        chargerSplit(),
        kclProbe(),
        {
          id: "your-turn",
          title: "Your turn",
          intro: "No steps written out. The hints are still there if you want them, one rung at a time.",
          generate: (rng) => pick(rng, KCL_TRIPLES),
          schematic: (v) => junctionSchematic(v.a!, v.b!, v.c!),
          steps: [
            num(
              "iout",
              "A junction: {a} mA enters on the red wire, {b} mA enters on the blue wire, and {c} mA leaves on the green wire. What current leaves on the white wire?",
              "A",
              [
                "The white wire is the one the drawing doesn't number. The junction still can't keep charge.",
                "Inflows equal outflows. Red + blue = green + white.",
                "{a} + {b} = {c} + white, in milliamps. Divide by 1000 for amps.",
              ],
              "White = {a} + {b} − {c} milliamps, then ÷ 1000 to get amps. 25 mA is 0.025 A, and 25 mA is an accepted way to type it.",
              "(a + b - c) / 1000",
              [
                { value: "(a + b + c) / 1000", message: "The green wire is leaving, so it belongs with the unknown, not with the currents that are arriving." },
                { value: "(a + b - c)", message: "That number is milliamps. This step wants amps, so divide by 1000, or type the milli prefix (25 mA)." },
                { value: "(a - b - c) / 1000", message: "Blue is also arriving. Subtracting it treats an inflow as an outflow." },
                { value: "c / 1000", message: "Green is one of the wires you were given, not the unknown. The white wire is whatever is still missing." },
              ],
            ),
          ],
        },
      ],
      bench: "kcl-probe",
    },
    {
      id: "kvl",
      title: "What goes up must come down",
      minutes: 16,
      summary: "Walk a loop. Rises and drops sum to zero.",
      kind: "play",
      blocks: [
        { type: "art", art: "loopwalk" },
        {
          type: "p",
          text: "A string of fairy lights on a window is one loop. The pack raises the energy of each coulomb. Each bulb spends some of it. When the coulomb gets home, it has no energy left over and none missing. If the drops added up to more than the pack, the lights would be a free heater. They aren't.",
        },
        {
          type: "p",
          text: "That is Kirchhoff's voltage law. Around any closed loop, the signed voltages sum to zero. Voltage is energy per charge, so the law is energy conservation dressed up as a walk. You already used the result when series voltages stacked. This lesson is the walk itself, including the signs.",
        },
        { type: "math", tex: "\\sum V = 0 \\quad\\text{around a closed loop}" },
        {
          type: "callout",
          title: "Math pit stop: walking with signs",
          text: "Draw the walk and don't turn around halfway. Crossing a source from − to + is a rise. Crossing a resistor in the direction of the current is a drop. Rises minus drops equals zero. If you walk through a resistor against the current, that drop flips and becomes a rise. A negative answer means the arrow you assumed points the wrong way; the size is still right.",
        },
      ],
      problems: [
        loopSigns(),
        twoBulbs(),
        kvlProbe(),
        {
          id: "your-turn",
          title: "Your turn",
          intro: "Three bulbs, one pack, one unknown. The prompt is the whole question.",
          generate: (rng) => pick(rng, KVL_TRIPLES),
          schematic: (v) => ({
            kind: "loop",
            volts: v.Vs!,
            resistors: [
              { label: "V1", ohms: v.V1! },
              { label: "V2", ohms: v.V2! },
              { label: "?", ohms: 1 },
            ],
            note: "Three drops and one rise",
          }),
          steps: [
            num(
              "v3",
              "Pack {Vs} V. You walk with the current. The first bulb has {V1} V across it, the second has {V2} V. Voltage across the third bulb?",
              "V",
              [
                "The walk has to finish at the same energy it started with.",
                "The three drops add to the one rise. Third = pack − first − second.",
                "{Vs} − {V1} − {V2}.",
              ],
              "V3 = {Vs} − {V1} − {V2}. The pack is the only rise on this walk.",
              "Vs - V1 - V2",
              [
                { value: "Vs - V1", message: "That forgets the second bulb. Both known drops come out of the pack." },
                { value: "V1 + V2", message: "That's the sum of the drops you already know, not the one you don't." },
                { value: "Vs + V1 + V2", message: "Adding the bulbs onto the pack counts drops as extra rises. They spend the pack; they don't add to it." },
                { value: "V1 - Vs", message: "The sign is flipped. The unknown drop is what's left of the pack, a positive voltage if the other two bulbs haven't used it all." },
              ],
            ),
          ],
        },
      ],
      bench: "kvl-probe",
    },
    {
      id: "voltage-divider",
      title: "The voltage divider, from the loop",
      minutes: 14,
      summary: "Same current, so the voltages are in the same ratio as the resistances.",
      kind: "play",
      blocks: [
        { type: "art", art: "splitv" },
        {
          type: "p",
          text: "A desk lamp that dims itself is often just two resistors and a light sensor. The lamp reads the voltage at the tap, not the whole adapter. You already know the series fact from the earlier chapter: one current, and the resistances add. KVL says that one current's drops add up to the adapter. Put those together and the tap voltage falls out. It isn't a new rule someone invented for shortcuts.",
        },
        {
          type: "p",
          text: "Call the top resistor R1 and the bottom one R2, with the tap across R2. The current is I = Vin / (R1 + R2), because that's the series lesson plus Ohm. The tap is Vout = I R2. Substitute I and the current cancels: Vout = Vin · R2 / (R1 + R2). The fraction is between 0 and 1. A bigger bottom resistor holds a bigger share of the rise.",
        },
        { type: "math", tex: "V_{\\text{out}} = V_{\\text{in}}\\,\\dfrac{R_2}{R_1+R_2}" },
        {
          type: "callout",
          title: "Math pit stop: the fraction",
          text: "You are not dividing by R2 alone, and you are not putting the top resistor on top of the fraction if the tap is across the bottom one. The resistor you are measuring sits in the numerator. The whole series string sits in the denominator. If someone hangs a load on the tap, R2 changes: the load is in parallel with it, and the unloaded formula is the special case where that load is an open circuit.",
        },
      ],
      problems: [
        dividerForm(),
        loadedTap(),
        dividerProbe(),
        {
          id: "your-turn",
          title: "Your turn",
          intro: "Unloaded tap, across the bottom resistor. The prompt doesn't name the formula.",
          generate: (rng) => ({ Vin: pick(rng, [5, 9, 12, 15]), ...pair(rng) }),
          schematic: (v) => ({
            kind: "vsplit",
            volts: v.Vin!,
            resistors: [
              { label: "R1", ohms: v.R1! },
              { label: "R2", ohms: v.R2! },
            ],
            note: "Voltage across the bottom resistor",
          }),
          steps: [
            num(
              "vout",
              "Adapter {Vin} V. Top resistor {R1} Ω, bottom resistor {R2} Ω. Voltage across the bottom resistor?",
              "V",
              [
                "One loop, one current. The bottom resistor's drop is the piece you were asked for.",
                "V = Vin · R2 / (R1 + R2). R2 is the one you're measuring.",
                "Multiply {Vin} by {R2}, then divide by ({R1} + {R2}).",
              ],
              "Vout = {Vin} · {R2} / ({R1} + {R2}). The top resistor holds the rest, and the two drops add to the adapter.",
              "Vin * R2 / (R1 + R2)",
              [
                { value: "Vin * R1 / (R1 + R2)", message: "That's the drop on the top resistor. The question asked for the bottom one, so R2 is in the numerator." },
                { value: "Vin * R2 / R1", message: "R1 alone is not the whole loop. The current depends on R1 + R2, so both belong under the fraction." },
                { value: "Vin / 2", message: "Half the adapter is the answer only when the two resistors match. These two don't." },
                { value: "Vin * (R1 + R2) / R2", message: "The fraction flipped. A tap voltage has to come out smaller than the adapter, so the resistor you measure goes on top." },
              ],
            ),
          ],
        },
      ],
      bench: "divider-probe",
    },
    {
      id: "current-divider",
      title: "The current divider, from the junction",
      minutes: 14,
      summary: "Same voltage, so the smaller resistance takes the larger share.",
      kind: "play",
      blocks: [
        { type: "art", art: "spliti" },
        {
          type: "p",
          text: "A charger brick feeding a small USB hub is one current that has to split. The parallel chapter already combined those branches with reciprocals, and it already warned you: the equivalent is smaller than the smallest branch, because more paths make it easier, not harder. KCL is why the branch currents add back to the brick. Ohm, on equal voltages, is why they don't split evenly unless the resistors match.",
        },
        {
          type: "p",
          text: "Two branches, R1 and R2, carry It together. They share a voltage, so I1 = V / R1 and I2 = V / R2, and It = V (1/R1 + 1/R2). Solve for V and put it back into I1. The V cancels. What survives is I1 = It · R2 / (R1 + R2). The other resistor is on top. The easier branch, the smaller one, gets the bigger current. That is the whole divider.",
        },
        { type: "math", tex: "I_1 = I_{t}\\,\\dfrac{R_2}{R_1+R_2}" },
        {
          type: "callout",
          title: "Math pit stop: reciprocals",
          text: "1/R is how willingly the branch conducts. Adding fractions means a common denominator: 1/6 + 1/3 = 1/6 + 2/6 = 3/6. You don't need that algebra to use the two-resistor split, but you do need it to notice a wrong equivalent. If the combined resistance came out bigger than the smallest branch, the currents were added as if the resistors were in series. Parallel cannot do that.",
        },
      ],
      problems: [
        currentForm(),
        sanityCheck(),
        currentProbe(),
        {
          id: "your-turn",
          title: "Your turn",
          intro: "Two branches, one total. Ask for the current in R1.",
          generate: (rng) => ({ It: pick(rng, [0.01, 0.02, 0.03, 0.05]), ...pair(rng) }),
          schematic: (v) => ({
            kind: "isplit",
            volts: 0,
            resistors: [
              { label: "R1", ohms: v.R1! },
              { label: "R2", ohms: v.R2! },
            ],
            note: "Current through R1",
          }),
          steps: [
            num(
              "i1",
              "{It} A splits between {R1} Ω and {R2} Ω. Current through the {R1} Ω branch?",
              "A",
              [
                "The branches share the voltage. The smaller one takes more of the current.",
                "Current in R1 is It times R2 over (R1 + R2). The other resistor is in the numerator.",
                "Multiply {It} by {R2} / ({R1} + {R2}).",
              ],
              "I1 = {It} · {R2} / ({R1} + {R2}). Swap the resistors and you get the other branch. The two branches add back to {It}.",
              "It * R2 / (R1 + R2)",
              [
                { value: "It * R1 / (R1 + R2)", message: "That puts R1 on top, which is the share of the other branch. The branch you're measuring sits in the denominator side; the other resistor sits on top." },
                { value: "It / 2", message: "An even split only happens when the resistors match. These don't, so the smaller one takes more than half." },
                { value: "It * (R1 + R2) / R2", message: "The fraction is upside down. A branch current has to be smaller than the total." },
                { value: "It * R1 / R2", message: "That's a ratio of the resistors, not a share of the total. Both resistors belong in the picture, as R2 / (R1 + R2)." },
              ],
            ),
          ],
        },
      ],
      bench: "current-probe",
    },
    {
      id: "both-laws",
      title: "Both laws on one cord",
      minutes: 15,
      summary: "Write KCL at the junction. The loop is already inside Ohm's law.",
      kind: "play",
      blocks: [
        { type: "art", art: "twolaws" },
        {
          type: "p",
          text: "A brick, a thin cord, a lamp, and a charger. The cord is in series with the pair, and the lamp and charger share the node after the cord. The series-parallel chapter would combine the pair, add the cord, and expand back out. That still works, and you should use it when you want the shortcut. This lesson writes the same circuit as one sentence of KCL so you can see where the shortcut came from.",
        },
        {
          type: "p",
          text: "Call the node voltage V, measured from the brick's negative. The cord current is (Vs − V) / Rs, downhill from the brick to the node. The lamp takes V / Ra and the charger takes V / Rb. KCL says the cord current equals the sum of the two loads, because the node doesn't hoard charge. One unknown, one equation: Vs / something = V. The something is 1 + Rs/Ra + Rs/Rb.",
        },
        { type: "math", tex: "V = \\dfrac{V_s}{1 + R_s/R_a + R_s/R_b}" },
        {
          type: "callout",
          title: "Math pit stop: one equation",
          text: "Don't start by hunting three currents. Hunt the node voltage. Once V is a number, each branch is just Ohm's law, and KCL is the check: the load currents have to add up to the cord current. If they don't, the sign on (Vs − V) got flipped, or a resistor got left out of the denominator.",
        },
      ],
      problems: [
        planTheNode(),
        solveTheNode(),
        nodeProbe(),
        {
          id: "your-turn",
          title: "Your turn",
          intro: "The lamp current, with the cord still in the picture. No outline in the prompt.",
          generate: (rng) => pick(rng, NODE_SETS),
          schematic: (v) => ({
            kind: "strip",
            volts: v.Vs!,
            resistors: [
              { label: "cord", ohms: v.Rs! },
              { label: "lamp", ohms: v.Ra! },
              { label: "charger", ohms: v.Rb! },
            ],
            note: "Cord, then two loads",
          }),
          steps: [
            num(
              "ilamp",
              "Brick {Vs} V, cord {Rs} Ω, lamp {Ra} Ω, charger {Rb} Ω beside the lamp. Current through the lamp?",
              "A",
              [
                "The lamp does not see the full brick. The cord drops some of it first.",
                "Find the node voltage V = Vs / (1 + Rs/Ra + Rs/Rb), then I = V / Ra.",
                "V = {Vs} / (1 + {Rs}/{Ra} + {Rs}/{Rb}). Divide that voltage by {Ra}.",
              ],
              "The node is Vs / (1 + Rs/Ra + Rs/Rb). The lamp current is that voltage divided by Ra. KCL says the charger takes the rest of the cord current.",
              "Vs / (1 + Rs/Ra + Rs/Rb) / Ra",
              [
                { value: "Vs / Ra", message: "That would be the lamp current if the cord were a perfect wire. The cord drops voltage, so the lamp sees less than the brick." },
                { value: "Vs / (Ra + Rb)", message: "Putting the lamp and charger in series isn't this picture. They share the node; they're beside each other." },
                { value: "Vs / (Rs + Ra)", message: "That ignores the charger, as if it weren't plugged in. Both loads belong in the node equation." },
                { value: "Vs / (1 + Rs/Ra + Rs/Rb)", message: "That's the node voltage, in volts. The question asked for the lamp current, so divide that voltage by Ra." },
              ],
            ),
          ],
        },
      ],
      bench: "node-probe",
    },
    {
      id: "boss-strip",
      title: "Boss: the dorm-room power strip",
      minutes: 18,
      summary: "Plan the order, solve the strip, then let the probe agree.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "strip" },
        {
          type: "p",
          text: "The brick says 12 V. The cord from the brick to the strip is thin enough to matter: 10 Ω. On the strip, three things are plugged in at once. A desk lamp, 30 Ω. A phone charger, 60 Ω. A string of fairy lights, 60 Ω. They all see the same voltage, the voltage that is left after the cord. Nothing on the strip is allowed to invent current, and the loop back to the brick is not allowed to invent voltage.",
        },
        {
          type: "p",
          text: "You already know how to combine the three loads: reciprocals, from the parallel lesson, not a new formula. Do that first if you want one resistor. Then walk the loop. KVL gives the cord current. The voltage on the strip is what's left. KCL splits that voltage across the three plugs, and the three currents have to add back to the cord. The bench at the bottom is this exact strip. Paper first, then the ammeter.",
        },
        { type: "math", tex: "I_{\\text{cord}} = \\dfrac{12\\,\\text{V}}{10\\,\\Omega + R_{\\text{loads}}}" },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing the strip, probe included, marks the chapter and pays a boss bonus on top of the steps. The badge is Kirchhoff's Keeper.",
        },
      ],
      problems: [dormStrip()],
      bench: "strip-boss",
    },
  ],
};

const KCL_TRIPLES = [
  { a: 20, b: 15, c: 8 },
  { a: 30, b: 10, c: 12 },
  { a: 40, b: 25, c: 18 },
  { a: 15, b: 15, c: 10 },
  { a: 50, b: 20, c: 25 },
] as const;

const KVL_PAIRS = [
  { Vs: 12, V1: 5 },
  { Vs: 12, V1: 7 },
  { Vs: 9, V1: 2 },
  { Vs: 9, V1: 6 },
  { Vs: 18, V1: 11 },
  { Vs: 15, V1: 4 },
] as const;

const KVL_TRIPLES = [
  { Vs: 12, V1: 3, V2: 4 },
  { Vs: 9, V1: 2, V2: 3 },
  { Vs: 18, V1: 5, V2: 6 },
  { Vs: 15, V1: 4, V2: 4 },
  { Vs: 24, V1: 8, V2: 9 },
] as const;

const PAIRS = [
  { R1: 2200, R2: 1000 },
  { R1: 1000, R2: 2200 },
  { R1: 4700, R2: 2200 },
  { R1: 10000, R2: 4700 },
  { R1: 3300, R2: 1000 },
  { R1: 2200, R2: 4700 },
] as const;

const LOADS = [
  { Vin: 12, R1: 2000, R2: 2000, RL: 1000 },
  { Vin: 9, R1: 1000, R2: 3000, RL: 3000 },
  { Vin: 15, R1: 2000, R2: 2000, RL: 6000 },
  { Vin: 18, R1: 4000, R2: 2000, RL: 2000 },
] as const;

const NODE_SETS = [
  { Vs: 12, Rs: 10, Ra: 30, Rb: 60 },
  { Vs: 12, Rs: 20, Ra: 20, Rb: 60 },
  { Vs: 9, Rs: 10, Ra: 20, Rb: 30 },
  { Vs: 15, Rs: 5, Ra: 20, Rb: 30 },
  { Vs: 18, Rs: 10, Ra: 30, Rb: 60 },
] as const;

function pair(rng: Rng): { R1: number; R2: number } {
  return pick(rng, PAIRS);
}

function junctionSchematic(a: number, b: number, c: number): SchematicSpec {
  return {
    kind: "junction",
    volts: 0,
    resistors: [],
    note: "Currents meeting at one node",
    branches: [
      { label: `${a} mA in`, into: true },
      { label: `${b} mA in`, into: true },
      { label: `${c} mA out`, into: false },
      { label: "? out", into: false },
    ],
  };
}

function junctionSign(): Problem {
  return {
    id: "guided-sign",
    title: "Guided: which way is positive",
    intro: "Two currents arrive, one leaves, one is unknown and also leaves. Lock the signs before you touch a calculator.",
    generate: (rng) => pick(rng, KCL_TRIPLES),
    schematic: (v) => junctionSchematic(v.a!, v.b!, v.c!),
    steps: [
      choice(
        "law",
        "Which equation is KCL at this junction?",
        [
          { id: "balance", label: "Currents in equal currents out" },
          { id: "all-in", label: "Add every current, whether it points in or out" },
          { id: "product", label: "Multiply the currents" },
          { id: "biggest", label: "The biggest current is the only one that counts" },
        ],
        "balance",
        [
          "A junction is not a bucket. Charge that arrives has to leave on this same instant.",
          "KCL is a balance: sum in = sum out. Direction is part of the number.",
          "Inflows on one side, outflows on the other. The unknown is whichever side is short.",
        ],
        "KCL is the balance, not the sum of the absolute values and not the biggest arrow. Directions decide the signs.",
        {
          "all-in": "Adding every arrow as if it arrived treats the leaving currents as extra arrivals. Those wires are spending charge, not delivering it.",
          product: "Current doesn't multiply at a junction. Charge is counted, and the count has to match on both sides.",
          biggest: "Every wire matters. A small current leaving is still charge that isn't allowed to vanish.",
        },
      ),
      num(
        "iout",
        "Using that balance: {a} mA in, {b} mA in, {c} mA out. Current on the unknown wire, which also leaves?",
        "A",
        [
          "The unknown is an outflow, so it sits with the {c} mA, not with the arrivals.",
          "({a} + {b}) mA = {c} mA + unknown.",
          "Unknown = {a} + {b} − {c} milliamps. Divide by 1000 if you want plain amps.",
        ],
        "Unknown = {a} + {b} − {c} mA. Typing 25 mA or 0.025 A is the same answer when the numbers are 20, 15, and 8.",
        "(a + b - c) / 1000",
        [
          { value: "(a + b + c) / 1000", message: "The {c} mA is leaving. Adding it to the inflows invents current the junction would have to store." },
          { value: "(a + b - c)", message: "The digits match milliamps. The step is in amps, so use the m prefix or divide by 1000." },
          { value: "(c - a - b) / 1000", message: "That flips the balance. Inflows are larger than the one known outflow, so the unknown outflow is positive, not negative." },
        ],
      ),
    ],
  };
}

function chargerSplit(): Problem {
  return {
    id: "guided-charger",
    title: "Guided: the phone's power node",
    intro: "The cable is the only way in. The screen and the battery are the two ways out.",
    generate: (rng) => pick(rng, [{ cable: 500, screen: 180 }, { cable: 450, screen: 120 }, { cable: 600, screen: 250 }, { cable: 400, screen: 150 }, { cable: 550, screen: 200 }] as const),
    schematic: (v) => ({
      kind: "junction",
      volts: 0,
      resistors: [],
      note: "Charger current splitting inside the phone",
      branches: [
        { label: `${v.cable} mA in`, into: true },
        { label: `${v.screen} mA out`, into: false },
        { label: "? to the battery", into: false },
      ],
    }),
    steps: [
      choice(
        "which",
        "The cable carries {cable} mA into the node. The screen draws {screen} mA. Which statement is KCL?",
        [
          { id: "sum", label: "Cable = screen + battery" },
          { id: "diff", label: "Cable = screen − battery" },
          { id: "only", label: "Cable = battery, the screen is separate" },
          { id: "times", label: "Cable = screen × battery" },
        ],
        "sum",
        [
          "One wire in, two wires out. The junction is the phone's power node, not a reservoir.",
          "Whatever the cable delivers, the screen and the battery use up between them.",
          "Cable = screen + battery. The battery current is what's left after the screen.",
        ],
        "The cable is the inflow. Screen and battery are the two outflows, so they add up to the cable.",
        {
          diff: "Subtracting the battery from the screen would make the cable smaller than the screen whenever the battery is charging. The cable has to feed both.",
          only: "The screen is real current. Leaving it off the node is how a junction starts hoarding charge on paper.",
          times: "Currents add at a node. Multiplying them isn't a conservation law; the units wouldn't even be amps.",
        },
      ),
      num(
        "battery",
        "Current into the battery, in amps?",
        "A",
        [
          "The battery gets whatever the screen didn't take.",
          "Battery = cable − screen, in milliamps, then convert.",
          "{cable} − {screen} milliamps, divided by 1000.",
        ],
        "Battery = {cable} − {screen} mA. Divide by 1000 for amps, or type the milli prefix.",
        "(cable - screen) / 1000",
        [
          { value: "(cable + screen) / 1000", message: "Adding the screen onto the cable double-counts the inflow. The screen is spending the cable current, not bringing more." },
          { value: "screen / 1000", message: "That's the screen's draw. The battery is the leftover, cable minus screen." },
          { value: "(screen - cable) / 1000", message: "The sign flipped. The cable is larger than the screen, so the battery current is positive into the battery, not backwards up the cable." },
          { value: "cable - screen", message: "Those digits are milliamps. An amp answer is a thousand times smaller, or you can write the mA unit." },
        ],
      ),
    ],
  };
}

function kclProbe(): Problem {
  return {
    id: "guided-probe",
    title: "Guided: predict, then probe",
    intro: "These are the bench numbers: 12 V across a 1 kΩ branch and two 2 kΩ branches. Write the currents, then place the example below and read the ammeter in the 1 kΩ branch.",
    generate: () => ({ V: 12, R1: 1000, R2: 2000, R3: 2000 }),
    schematic: (v) => ({
      kind: "isplit",
      volts: v.V!,
      resistors: [
        { label: "1 kΩ", ohms: v.R1! },
        { label: "2 kΩ", ohms: v.R2! },
      ],
      note: "Three branches. The drawing shows two; the third matches the second.",
    }),
    steps: [
      num(
        "i1",
        "Current in the 1 kΩ branch?",
        "A",
        [
          "That branch is across the battery by itself. Ohm is enough, then KCL will use the result.",
          "I = V / R for the 1 kΩ branch.",
          "12 / 1000 amps, which is 12 mA.",
        ],
        "I = 12 V / 1000 Ω = 0.012 A = 12 mA. The probe on the bench should land here.",
        "V / R1",
        [
          { value: "V / (R1 + R2 + R3)", message: "That puts the three resistors in one chain. They share both ends of the battery, so each has the full 12 V." },
          { value: "V / R2", message: "That's a 2 kΩ branch, 6 mA. The probe is in the 1 kΩ branch, which is the easier path." },
          { value: "V * R1", message: "Ohm's law divides voltage by resistance. Multiplying makes a nonsense unit and a huge number." },
        ],
      ),
      num(
        "itotal",
        "Current the battery has to supply, once all three branches are counted?",
        "A",
        [
          "The battery is the only inflow to this junction. The three branches are the outflows.",
          "Add I1 + I2 + I3, and each one is V/R.",
          "12/1000 + 12/2000 + 12/2000.",
        ],
        "24 mA. The two 2 kΩ branches contribute 6 mA each, and 12 + 6 + 6 = 24. The junction is balanced.",
        "V/R1 + V/R2 + V/R3",
        [
          { value: "V / R1", message: "That's only the branch you already found. KCL still wants the other two outflows." },
          { value: "V / R2", message: "6 mA is one of the 2 kΩ branches, not the total leaving the battery." },
          { value: "3 * V / R1", message: "Three copies of the 1 kΩ current would be 36 mA. The other branches are twice the resistance, so they take half the current, not the same." },
        ],
      ),
    ],
  };
}

function loopSigns(): Problem {
  return {
    id: "guided-signs",
    title: "Guided: a rise and a drop",
    intro: "One resistor, one battery, walked in the direction of the current. The arithmetic is short. The sign is the point.",
    generate: (rng) => ({ Vs: pick(rng, [5, 9, 12]) }),
    schematic: (v) => ({
      kind: "loop",
      volts: v.Vs!,
      resistors: [{ label: "R", ohms: 100 }],
      note: "One rise, one drop",
    }),
    steps: [
      choice(
        "sign",
        "You walk clockwise, and the current in the resistor is clockwise too. Across the resistor, this walk sees…",
        [
          { id: "drop", label: "A drop" },
          { id: "rise", label: "A rise, same as the battery" },
          { id: "zero", label: "Zero, because it's a closed loop" },
          { id: "battery", label: "The battery voltage a second time, added on" },
        ],
        "drop",
        [
          "Passive sign: walking through a resistor with the current means the energy per charge is being spent.",
          "The battery, walked from − to +, is the rise. The resistor is the opposite kind of crossing.",
          "It's a drop. The loop sums to zero because the drop cancels the rise, not because each element is zero.",
        ],
        "With the current, a resistor is a drop. The loop total is zero; the resistor itself is not.",
        {
          rise: "A rise is the battery, walked from the negative terminal toward the positive. The resistor is spending that energy.",
          zero: "The sum around the loop is zero. Each element still has a voltage. Zero on the resistor would mean no current.",
          battery: "Counting the battery twice is how a loop invents energy. You cross the battery once per walk.",
        },
      ),
      num(
        "sum",
        "The battery is {Vs} V and the resistor measures {Vs} V as well. Signed sum around the loop, rises positive and drops negative?",
        "V",
        [
          "You already decided the resistor is a drop. The battery is the rise.",
          "Sum = rise − drop.",
          "{Vs} − {Vs}.",
        ],
        "The signed sum is 0 V. A loop that didn't close would be a measurement error, not a new law.",
        "Vs - Vs",
        [
          { value: "Vs + Vs", message: "That counts the resistor as a second rise. It's a drop, so it subtracts." },
          { value: "Vs", message: "That's only the battery. The resistor's drop is still on the walk, and it cancels the rise." },
          { value: "-Vs", message: "That's only the drop, with the rise left off the page. Both crossings belong in the sum." },
        ],
      ),
    ],
  };
}

function twoBulbs(): Problem {
  return {
    id: "guided-walk",
    title: "Guided: walk the string",
    intro: "Two bulbs on one pack. You know the first drop. The second is whatever the loop still owes.",
    generate: (rng) => pick(rng, KVL_PAIRS),
    schematic: (v) => ({
      kind: "loop",
      volts: v.Vs!,
      resistors: [
        { label: "known", ohms: v.V1! },
        { label: "?", ohms: 1 },
      ],
      note: "One rise and two drops",
    }),
    steps: [
      num(
        "rise",
        "Walking from the pack's negative terminal up through the pack, what rise do you record? The pack is {Vs} V.",
        "V",
        [
          "This crossing is the source, from − to +.",
          "The rise is the pack voltage. The bulbs haven't happened yet on this walk.",
          "{Vs} V.",
        ],
        "The rise is {Vs} V. Everything else on this walk is a drop.",
        "Vs",
        [
          { value: "-Vs", message: "Negative would be walking through the pack from + to −, which is the other direction. This step walks up through the pack." },
          { value: "0", message: "Zero would mean this crossing doesn't count. The rise is the whole pack." },
          { value: "Vs / 2", message: "Half the pack isn't this crossing. You walk the whole source, from the negative terminal to the positive." },
        ],
      ),
      num(
        "v2",
        "The first bulb drops {V1} V. Voltage across the second bulb?",
        "V",
        [
          "The two drops have to use up the rise exactly.",
          "Second = rise − first drop.",
          "{Vs} − {V1}.",
        ],
        "V2 = {Vs} − {V1}. If this came out negative, the second bulb's arrow would be drawn backwards.",
        "Vs - V1",
        [
          { value: "Vs + V1", message: "Adding the first drop to the pack treats a drop as another rise. The bulb spends the pack." },
          { value: "V1 - Vs", message: "The subtraction is backwards. The unknown drop is the pack minus the drop you already measured." },
          { value: "V1", message: "The two bulbs aren't required to match. The second one gets whatever the first one didn't use." },
          { value: "Vs", message: "That's the whole pack. The first bulb already took {V1} V of it." },
        ],
      ),
    ],
  };
}

function kvlProbe(): Problem {
  return {
    id: "guided-probe",
    title: "Guided: predict the probe",
    intro: "Bench circuit: 12 V, then 100 Ω, then 200 Ω. The voltmeter is across only the 200 Ω. Predict both drops before you Run.",
    generate: () => ({ Vs: 12, R1: 100, R2: 200 }),
    schematic: (v) => ({
      kind: "loop",
      volts: v.Vs!,
      resistors: [
        { label: "100", ohms: v.R1! },
        { label: "200", ohms: v.R2! },
      ],
      note: "Probe across the 200 ohm resistor",
    }),
    steps: [
      num(
        "v2",
        "Voltage the probe should show across the 200 Ω resistor?",
        "V",
        [
          "One current through both, so the bigger resistor holds the bigger drop. KVL says the drops add to 12 V.",
          "V2 = Vs · R2 / (R1 + R2).",
          "12 · 200 / 300.",
        ],
        "8 V. The 200 Ω is two thirds of the string, so it holds two thirds of 12 V. The probe should agree.",
        "Vs * R2 / (R1 + R2)",
        [
          { value: "Vs * R1 / (R1 + R2)", message: "That's the 100 Ω drop, 4 V. The probe is across the 200 Ω, the larger share." },
          { value: "Vs", message: "The probe isn't across the pack. It's across one resistor, so it has to read less than 12 V." },
          { value: "Vs / 2", message: "Half would mean the resistors match. 200 Ω is twice 100 Ω, so it holds twice the voltage, not the same." },
        ],
      ),
      num(
        "v1",
        "Voltage across the 100 Ω resistor, from the loop, without probing it?",
        "V",
        [
          "The two drops add to the pack. You just found the bigger one.",
          "V1 = Vs − V2, which is also Vs · R1 / (R1 + R2).",
          "12 − 8, or 12 · 100 / 300.",
        ],
        "4 V. 4 + 8 = 12, so the walk closes. If the probe had shown 4 V, it would be on the wrong resistor.",
        "Vs * R1 / (R1 + R2)",
        [
          { value: "Vs * R2 / (R1 + R2)", message: "That's the 8 V you just assigned to the 200 Ω. This step is the other drop." },
          { value: "Vs + Vs * R2 / (R1 + R2)", message: "Adding the probe voltage to the pack counts the same energy twice." },
          { value: "Vs", message: "12 V is the whole loop, not the 100 Ω piece." },
        ],
      ),
    ],
  };
}

function dividerForm(): Problem {
  return {
    id: "guided-form",
    title: "Guided: which resistor is on top",
    intro: "The tap is across the bottom resistor. Derive the fraction, then use it.",
    generate: (rng) => ({ Vin: pick(rng, [5, 9, 12, 15]), ...pair(rng) }),
    schematic: (v) => ({
      kind: "vsplit",
      volts: v.Vin!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "R2", ohms: v.R2! },
      ],
    }),
    steps: [
      choice(
        "form",
        "Vout is the drop on R2, the bottom resistor. Which fraction of Vin is that?",
        [
          { id: "bottom", label: "R2 / (R1 + R2)" },
          { id: "top", label: "R1 / (R1 + R2)" },
          { id: "ratio", label: "R2 / R1" },
          { id: "sum", label: "R1 + R2" },
        ],
        "bottom",
        [
          "The current is Vin over the whole string. Vout is that current times the resistor you're measuring.",
          "The measured resistor goes in the numerator. Both resistors stay in the denominator, because both set the current.",
          "R2 / (R1 + R2).",
        ],
        "Vout/Vin = R2 / (R1 + R2). R1 on top would be the other drop. R2/R1 forgets that the current depends on both.",
        {
          top: "R1 / (R1 + R2) is the share on the top resistor. You're measuring the bottom one.",
          ratio: "R2/R1 can be bigger than 1, and a tap voltage can't exceed the adapter. The denominator is the whole string.",
          sum: "R1 + R2 is a resistance, the series total from the earlier chapter. The divider is a fraction of the voltage, not the sum itself.",
        },
      ),
      num(
        "vout",
        "Vin = {Vin} V, R1 = {R1} Ω, R2 = {R2} Ω. Vout?",
        "V",
        [
          "Multiply the adapter by the fraction you just chose.",
          "Vout = Vin · R2 / (R1 + R2).",
          "{Vin} times {R2}, divided by {R1} + {R2}.",
        ],
        "Vout = {Vin} · {R2} / ({R1} + {R2}). The rest of the adapter is across R1, and KVL says the two drops add to Vin.",
        "Vin * R2 / (R1 + R2)",
        [
          { value: "Vin * R1 / (R1 + R2)", message: "That's the top resistor's drop. The tap in this problem is across R2." },
          { value: "Vin * R2 / R1", message: "Dividing by R1 alone forgets R2's effect on the current. Both resistors are in the loop." },
          { value: "Vin", message: "The tap is not the adapter. Unless R1 is zero, Vout is a fraction of Vin." },
        ],
      ),
    ],
  };
}

function loadedTap(): Problem {
  return {
    id: "guided-load",
    title: "Guided: someone plugs into the tap",
    intro: "A load RL hangs on the output, in parallel with R2. The unloaded fraction is now the wrong special case. KCL at the tap is why.",
    generate: (rng) => pick(rng, LOADS),
    schematic: (v) => ({
      kind: "vsplit",
      volts: v.Vin!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "R2 || RL", ohms: v.R2! },
      ],
      note: "The bottom element is R2 in parallel with the load",
    }),
    steps: [
      num(
        "rbottom",
        "R2 = {R2} Ω with RL = {RL} Ω across it. What resistance does the tap actually see on the bottom?",
        "Ω",
          [
            "Two resistors on the same two nodes combine the way the parallel chapter already practiced.",
            "Rbottom = 1 / (1/R2 + 1/RL). It has to come out smaller than both.",
            "1 / (1/{R2} + 1/{RL}).",
          ],
          "The load is in parallel with R2, so the bottom resistance is the parallel combination, smaller than either one.",
        "1 / (1/R2 + 1/RL)",
        [
          { value: "R2 + RL", message: "Adding is the series rule. The load shares both nodes with R2, so it's parallel, and the result has to be smaller than R2." },
          { value: "R2", message: "That's the unloaded bottom. The load is a second path for current at the tap, so the resistance there drops." },
          { value: "1 / (1/R1 + 1/R2)", message: "That combines the top resistor with R2 and leaves the load out. The top resistor is in series; it is not across the tap." },
        ],
      ),
      num(
        "vout",
        "Vin = {Vin} V and R1 = {R1} Ω. Voltage at the tap with that load attached?",
        "V",
          [
            "Now it's an ordinary divider. The bottom resistor is the parallel value you just found, not the original R2.",
            "Vout = Vin · Rbottom / (R1 + Rbottom).",
            "Use {Vin} times the parallel bottom, divided by {R1} plus that same bottom.",
          ],
        "The unloaded formula would have said half of Vin. The load pulls the tap down because it steals current that used to go only through R2.",
        "Vin * (1 / (1/R2 + 1/RL)) / (R1 + (1 / (1/R2 + 1/RL)))",
        [
          { value: "Vin * R2 / (R1 + R2)", message: "That's the unloaded tap. The load is attached, so the bottom resistance is the parallel pair, not R2 alone." },
          { value: "Vin / 2", message: "Half is the unloaded answer when R1 equals R2. The load in parallel with R2 makes the bottom smaller, so the tap is lower than half." },
          { value: "Vin * R1 / (R1 + R2)", message: "That fraction is the top resistor's share, and it still ignores the load." },
        ],
      ),
    ],
  };
}

function dividerProbe(): Problem {
  return {
    id: "guided-probe",
    title: "Guided: predict Vout",
    intro: "Bench circuit: 9 V, 2 kΩ on top, 1 kΩ on the bottom, voltmeter across the 1 kΩ. Predict, then Run.",
    generate: () => ({ Vin: 9, R1: 2000, R2: 1000 }),
    schematic: (v) => ({
      kind: "vsplit",
      volts: v.Vin!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "R2", ohms: v.R2! },
      ],
    }),
    steps: [
      num(
        "vout",
        "What should the probe read?",
        "V",
        [
          "The bottom resistor is one third of the string: 1 kΩ out of 3 kΩ.",
          "Vout = 9 · 1000 / 3000.",
          "3 V.",
        ],
        "3 V. The top resistor holds the other 6 V, and 6 + 3 = 9.",
        "Vin * R2 / (R1 + R2)",
        [
          { value: "Vin * R1 / (R1 + R2)", message: "6 V is the top resistor. The probe is across the bottom 1 kΩ." },
          { value: "Vin", message: "9 V is the adapter, measured at the top of R1, not at the tap." },
          { value: "Vin / 2", message: "4.5 V would need equal resistors. The bottom one is half the top, so it holds half as much voltage: 3 V, not 4.5 V." },
        ],
      ),
    ],
  };
}

function currentForm(): Problem {
  return {
    id: "guided-form",
    title: "Guided: whose resistor is on top",
    intro: "The current you want is in R1. R2 is the other branch.",
    generate: (rng) => ({ It: pick(rng, [0.01, 0.02, 0.03, 0.05]), ...pair(rng) }),
    schematic: (v) => ({
      kind: "isplit",
      volts: 0,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "R2", ohms: v.R2! },
      ],
    }),
    steps: [
      choice(
        "form",
        "Which factor turns the total current into the current through R1?",
        [
          { id: "other", label: "R2 / (R1 + R2)" },
          { id: "same", label: "R1 / (R1 + R2)" },
          { id: "diff", label: "R1 − R2" },
          { id: "recip", label: "R1 / R2 only" },
        ],
        "other",
        [
          "Both branches have the same voltage, so the smaller resistance takes more current.",
          "The other resistor goes in the numerator. The branch you want is the one that makes the fraction smaller when it gets bigger.",
          "R2 / (R1 + R2).",
        ],
        "I1/It = R2 / (R1 + R2). Putting R1 on top assigns the current to the wrong branch.",
        {
          same: "R1 / (R1 + R2) is the share through R2, the other branch. A bigger R1 should take less current, so R1 doesn't belong on top.",
          diff: "Subtracting resistances isn't a split. The currents add; the conductances add; the formula that falls out is a fraction.",
          recip: "R1/R2 isn't a share of the total. It isn't even guaranteed to be less than 1. Both resistors sit in R2 / (R1 + R2).",
        },
      ),
      num(
        "i1",
        "It = {It} A, R1 = {R1} Ω, R2 = {R2} Ω. Current through R1?",
        "A",
        [
          "Multiply the total by the fraction you just picked.",
          "I1 = It · R2 / (R1 + R2).",
          "{It} · {R2} / ({R1} + {R2}). Milliamps are fine if the prefix is on the answer.",
        ],
        "I1 = {It} · {R2} / ({R1} + {R2}). The other branch gets the rest, and the two add to It.",
        "It * R2 / (R1 + R2)",
        [
          { value: "It * R1 / (R1 + R2)", message: "That is the other branch's current. R1 on top gives I2, not I1." },
          { value: "It / 2", message: "Half the total is right only when R1 equals R2. Check which one is smaller before you split evenly." },
          { value: "It * (R1 + R2) / R2", message: "The fraction is upside down, so the result is bigger than the total. A branch can't carry more than the supply." },
        ],
      ),
    ],
  };
}

function sanityCheck(): Problem {
  return {
    id: "guided-sanity",
    title: "Guided: the equivalent has to shrink",
    intro: "A wrong parallel combination shows up before the currents do. Catch it, then finish the split.",
    generate: (rng) => ({ It: pick(rng, [0.02, 0.04, 0.06]), R1: 100, R2: 220 }),
    steps: [
      choice(
        "caught",
        "Someone combines 100 Ω in parallel with 220 Ω and writes 320 Ω. What happened?",
        [
          { id: "series", label: "They added the resistors, which is the series rule" },
          { id: "ok", label: "320 Ω is a legal parallel equivalent" },
          { id: "small", label: "Parallel equivalents are supposed to be larger than either resistor" },
          { id: "prefix", label: "320 Ω would be right if the values were in kilohms" },
        ],
        "series",
        [
          "More paths should make the combination easier than the easiest path.",
          "A parallel equivalent has to come out smaller than the smallest branch. 320 Ω is bigger than both.",
          "Adding is series. Parallel went the wrong direction here.",
        ],
        "320 Ω is 100 + 220. Parallel can't land above the smaller resistor. The real combination is 100·220 / 320, about 69 Ω.",
        {
          ok: "320 Ω is larger than both resistors. A parallel group is never harder than its easiest branch.",
          small: "It's the other way. Series grows. Parallel shrinks, because the currents add.",
          prefix: "The prefix isn't the bug. 100 Ω + 220 Ω really is 320 Ω, and that sum is the wrong law for two resistors side by side.",
        },
      ),
      num(
        "i1",
        "Ignore that 320 Ω. It = {It} A splits between R1 = {R1} Ω and R2 = {R2} Ω. Current through the {R1} Ω branch?",
        "A",
        [
          "The 100 Ω branch is the easier one, so it takes more than half.",
          "I1 = It · R2 / (R1 + R2).",
          "{It} · 220 / 320.",
        ],
        "I1 = {It} · {R2} / ({R1} + {R2}). About two thirds of the total, because 220/320 is the other resistor's share of the sum.",
        "It * R2 / (R1 + R2)",
        [
          { value: "It * R1 / (R1 + R2)", message: "That's the 220 Ω branch, the smaller share. The 100 Ω branch is the one this step asked for." },
          { value: "It * (R1 + R2) / R2", message: "Upside-down fraction. The branch current can't exceed the total." },
          { value: "It", message: "The total doesn't all go through one branch while the other branch is still connected." },
        ],
      ),
    ],
  };
}

function currentProbe(): Problem {
  return {
    id: "guided-probe",
    title: "Guided: predict the branch",
    intro: "Bench circuit: 12 V across 1 kΩ in parallel with 2 kΩ. The ammeter is in the 1 kΩ only. Find the total, then the branch the probe will read.",
    generate: () => ({ V: 12, R1: 1000, R2: 2000 }),
    schematic: (v) => ({
      kind: "isplit",
      volts: v.V!,
      resistors: [
        { label: "R1", ohms: v.R1! },
        { label: "R2", ohms: v.R2! },
      ],
    }),
    steps: [
      num(
        "it",
        "Total current leaving the 12 V source?",
        "A",
        [
          "Each branch has the full 12 V. KCL adds the two currents.",
          "It = V/R1 + V/R2.",
          "12/1000 + 12/2000 = 0.018 A.",
        ],
        "18 mA. 12 mA through 1 kΩ plus 6 mA through 2 kΩ.",
        "V/R1 + V/R2",
        [
          { value: "V / (R1 + R2)", message: "That treats the resistors as series. They're side by side, so the source current is larger than either branch, not smaller." },
          { value: "V / R1", message: "12 mA is only the 1 kΩ branch. The 2 kΩ branch is also drawing current." },
          { value: "V / R2", message: "6 mA is the harder branch alone. The source has to feed both." },
        ],
      ),
      num(
        "i1",
        "Current the ammeter should read in the 1 kΩ branch, using the split (not by forgetting the other branch)?",
        "A",
        [
          "The 1 kΩ branch is easier, so it gets the bigger share of the 18 mA.",
          "I1 = It · R2 / (R1 + R2), with It the total you just found.",
          "0.018 · 2000 / 3000 = 0.012 A.",
        ],
        "12 mA. The formula and Ohm's law agree: 12 V / 1 kΩ is the same 12 mA. That's the probe.",
        "(V/R1 + V/R2) * R2 / (R1 + R2)",
        [
          { value: "(V/R1 + V/R2) * R1 / (R1 + R2)", message: "That puts the 1 kΩ on top, which hands you the 2 kΩ branch: 6 mA. The probe is in the other one." },
          { value: "V / (R1 + R2)", message: "Dividing by the sum is the series current, about 4 mA. These two resistors are in parallel." },
          { value: "V / R2", message: "6 mA is the 2 kΩ branch. The ammeter is sitting in the 1 kΩ." },
        ],
      ),
    ],
  };
}

function planTheNode(): Problem {
  return {
    id: "guided-plan",
    title: "Guided: what to write first",
    intro: "Brick, cord, two loads on the far side of the cord. Choose the sentence that actually has one unknown.",
    generate: (rng) => pick(rng, NODE_SETS),
    schematic: (v) => ({
      kind: "strip",
      volts: v.Vs!,
      resistors: [
        { label: "cord", ohms: v.Rs! },
        { label: "lamp", ohms: v.Ra! },
        { label: "charger", ohms: v.Rb! },
      ],
    }),
    steps: [
      choice(
        "plan",
        "You need the lamp current. What do you write first?",
        [
          { id: "kcl", label: "KCL at the node where the cord meets the two loads" },
          { id: "add", label: "Add the cord to both loads as if all three were one chain" },
          { id: "share", label: "Give each load an equal slice of the brick" },
          { id: "cord", label: "Use only the cord resistance. The loads are downstream" },
        ],
        "kcl",
        [
          "The lamp does not see the brick directly. Something in between drops voltage.",
          "One node voltage makes every branch Ohm's law. KCL is the equation that finds that voltage.",
          "Write KCL where the cord arrives and the two loads leave.",
        ],
        "KCL at that node is one equation for one voltage. Adding all three resistors invents a series chain the drawing doesn't have.",
        {
          add: "The lamp and the charger share the node. They aren't stacked in one path with the cord. Adding all three is the series mistake from the combination chapter.",
          share: "Equal slices would need equal loads and no cord drop. You don't have either one for free.",
          cord: "The cord current depends on what's plugged in after it. Open the loads and the cord current is zero, so the loads are the circuit.",
        },
      ),
    ],
  };
}

function solveTheNode(): Problem {
  return {
    id: "guided-node",
    title: "Guided: the node, then the lamp",
    intro: "Same picture. Voltage first, current second. The series-parallel shortcut should land on this same voltage if you want to check.",
    generate: (rng) => pick(rng, NODE_SETS),
    schematic: (v) => ({
      kind: "strip",
      volts: v.Vs!,
      resistors: [
        { label: "cord", ohms: v.Rs! },
        { label: "lamp", ohms: v.Ra! },
        { label: "charger", ohms: v.Rb! },
      ],
    }),
    steps: [
      num(
        "vnode",
        "Brick {Vs} V, cord {Rs} Ω, lamp {Ra} Ω, charger {Rb} Ω. Voltage at the node after the cord?",
        "V",
        [
          "Cord current (Vs − V) / Rs equals lamp current V/Ra plus charger current V/Rb.",
          "Solve for V: V = Vs / (1 + Rs/Ra + Rs/Rb).",
          "Divide {Vs} by (1 + {Rs}/{Ra} + {Rs}/{Rb}).",
        ],
        "V = {Vs} / (1 + {Rs}/{Ra} + {Rs}/{Rb}). It is less than the brick, because the cord still has a drop.",
        "Vs / (1 + Rs/Ra + Rs/Rb)",
        [
          { value: "Vs", message: "That's the brick, which is the voltage before the cord. The node is on the far side of the cord." },
          { value: "Vs * Ra / (Ra + Rb)", message: "That splits the brick as if the cord were zero ohms. The cord is still in the loop." },
          { value: "Vs * Rs / (Rs + Ra)", message: "That drops the brick across the cord and the lamp only, and it ignores the charger hanging on the same node." },
          { value: "Vs / (Rs + Ra + Rb)", message: "Dividing by the sum of all three treats them as one series chain. The lamp and charger are in parallel." },
        ],
      ),
      num(
        "ilamp",
        "Current through the lamp, using that node voltage?",
        "A",
        [
          "The lamp has the node voltage across it. The cord's drop is already accounted for.",
          "I = V / Ra.",
          "Take the voltage you just found and divide by {Ra}.",
        ],
        "Lamp current = V / Ra, with V the node voltage. KCL says the charger current plus this one equals the cord current.",
        "Vs / (1 + Rs/Ra + Rs/Rb) / Ra",
        [
          { value: "Vs / Ra", message: "Dividing the brick by the lamp skips the cord drop and the charger." },
          { value: "Vs / (1 + Rs/Ra + Rs/Rb)", message: "That's the node voltage again, in volts. Current is that voltage over the lamp resistance." },
          { value: "Vs / (Rs + Ra)", message: "Series of cord and lamp, charger unplugged. The charger is still there." },
        ],
      ),
    ],
  };
}

function nodeProbe(): Problem {
  return {
    id: "guided-probe",
    title: "Guided: predict the node",
    intro: "Bench circuit: 12 V, a 10 Ω cord, a 30 Ω lamp, and 60 Ω beside the lamp. The voltmeter is across the lamp. Predict the node before you Run.",
    generate: () => ({ Vs: 12, Rs: 10, Ra: 30, Rb: 60 }),
    schematic: (v) => ({
      kind: "strip",
      volts: v.Vs!,
      resistors: [
        { label: "cord", ohms: v.Rs! },
        { label: "lamp", ohms: v.Ra! },
        { label: "charger", ohms: v.Rb! },
      ],
    }),
    steps: [
      num(
        "vnode",
        "Voltage the probe should show on the lamp?",
        "V",
        [
          "KCL: (12 − V) / 10 = V/30 + V/60.",
          "V = 12 / (1 + 10/30 + 10/60).",
          "1 + 1/3 + 1/6 = 1.5, and 12 / 1.5 = 8.",
        ],
        "8 V. The cord drops the other 4 V, at 0.4 A. The lamp takes 8/30 A and the 60 Ω takes 8/60 A, and those add to 0.4 A.",
        "Vs / (1 + Rs/Ra + Rs/Rb)",
        [
          { value: "Vs", message: "12 V would mean the cord dropped nothing. The probe is after the cord." },
          { value: "Vs * Ra / (Ra + Rb)", message: "4 V is the split you'd get with no cord, lamp over (lamp + charger). The cord is 10 Ω and it matters." },
          { value: "Vs * Rs / (Rs + Ra)", message: "That fraction is a series divider of the cord and the lamp only. The 60 Ω branch changes the current in the cord." },
        ],
      ),
    ],
  };
}

function dormStrip(): Problem {
  return {
    id: "strip",
    title: "The strip, on paper",
    intro: "12 V brick, 10 Ω cord, then 30 Ω lamp, 60 Ω charger, and 60 Ω lights, all on the strip. Plan, then the four numbers. The bench uses these exact parts.",
    generate: () => ({ Vs: 12, Rs: 10, lamp: 30, charger: 60, lights: 60 }),
    schematic: (v) => ({
      kind: "strip",
      volts: v.Vs!,
      resistors: [
        { label: "cord", ohms: v.Rs! },
        { label: "lamp", ohms: v.lamp! },
        { label: "charger", ohms: v.charger! },
        { label: "lights", ohms: v.lights! },
      ],
      note: "Dorm-room power strip",
    }),
    steps: [
      choice(
        "plan",
        "What do you need before any plug's current is worth calculating?",
        [
          { id: "loads-first", label: "The voltage the three loads actually share, after the cord drop" },
          { id: "series", label: "Add the cord to all three loads as one chain" },
          { id: "thirds", label: "Give each load a third of the 12 V" },
          { id: "lamp-only", label: "The lamp resistance alone. It's the smallest" },
        ],
        "loads-first",
        [
          "The plugs don't see 12 V. They see what's left after the cord.",
          "Combine the three loads the way the parallel chapter taught, or write KCL at the strip. Either way the next number is the strip voltage.",
          "The voltage on the strip, after the cord drop. Branch currents are that voltage over each plug.",
        ],
        "The shared voltage comes first. A series sum of all four resistors isn't this wiring, and a third of 12 V ignores both the cord and the unequal loads.",
        {
          series: "The three loads are side by side on the strip, not in a chain with the cord. Adding all four is the combination mistake.",
          thirds: "Equal voltage slices would need three equal loads and no cord. The lamp is 30 Ω and the cord is real.",
          "lamp-only": "The lamp is the hungriest plug, not the only plug. The charger and the lights still draw current through the same cord.",
        },
      ),
      num(
        "rp",
        "Equivalent of the three loads on the strip (lamp 30 Ω, charger 60 Ω, lights 60 Ω)?",
        "Ω",
        [
          "Parallel, so reciprocals. Product-over-sum is only the two-resistor shortcut.",
          "1/R = 1/30 + 1/60 + 1/60.",
          "1/30 + 1/60 + 1/60 = 4/60 = 1/15, so R = 15 Ω.",
        ],
        "15 Ω. Smaller than the 30 Ω lamp, which is the sanity check: the group is easier than its easiest plug.",
        "1 / (1/lamp + 1/charger + 1/lights)",
        [
          { value: "lamp + charger + lights", message: "150 Ω adds the three plugs as if they were in series. They're on the same two nodes of the strip." },
          { value: "(lamp + charger + lights) / 3", message: "The average isn't the parallel combination. Reciprocals, not the arithmetic mean. Two of the loads aren't even equal to the lamp." },
          { value: "1 / (1/charger + 1/lights)", message: "That's only the two 60 Ω plugs, 30 Ω. The lamp is still plugged in, and it pulls the equivalent down to 15 Ω." },
          { value: "lamp", message: "30 Ω would mean the other two plugs were open. They're drawing current." },
        ],
      ),
      num(
        "icord",
        "Current in the cord? The cord is {Rs} Ω in series with that load equivalent, on a {Vs} V brick.",
        "A",
        [
          "Now it is one loop. KVL: the brick equals the cord drop plus the strip voltage.",
          "I = Vs / (Rs + Rloads).",
          "12 / (10 + 15) = 12/25 A.",
        ],
        "0.48 A, which is 480 mA. The bench ammeter is this number. If you type 480, say mA.",
        "Vs / (Rs + 1/(1/lamp + 1/charger + 1/lights))",
        [
          { value: "Vs / Rs", message: "12/10 = 1.2 A would be the cord with the strip shorted. The loads are 15 Ω, not a wire." },
          { value: "Vs / (Rs + lamp + charger + lights)", message: "That denominator is the series sum of every part. The three loads are parallel, so they contribute 15 Ω, not 150 Ω." },
          { value: "Vs / lamp", message: "12/30 = 0.4 A is the lamp current if it sat directly on the brick. The cord and the other plugs are still in the problem." },
          { value: "Vs / (Rs + 1/(1/lamp + 1/charger + 1/lights)) * 1000", message: "480 is the same current in milliamps. This step wants amps, so 0.48 A, or type 480 mA so the prefix is part of the answer." },
        ],
      ),
      num(
        "vstrip",
        "Voltage on the strip, the voltage all three plugs share?",
        "V",
        [
          "The strip is the load equivalent, carrying the cord current.",
          "V = I · Rloads, or Vs minus the cord drop I·Rs.",
          "0.48 · 15 = 7.2 V. The cord drops the other 4.8 V.",
        ],
        "7.2 V. KVL: 4.8 V on the cord plus 7.2 V on the strip is the 12 V brick.",
        "Vs / (Rs + 1/(1/lamp + 1/charger + 1/lights)) * (1/(1/lamp + 1/charger + 1/lights))",
        [
          { value: "Vs", message: "12 V is the brick, on the near side of the cord. The strip is after the drop." },
          { value: "Vs / 2", message: "6 V would be an even split between the cord and the loads. The loads are 15 Ω and the cord is 10 Ω, so the loads hold the bigger share, 7.2 V." },
          { value: "Vs / (Rs + 1/(1/lamp + 1/charger + 1/lights)) * Rs", message: "That's the cord drop, 4.8 V. The strip gets the brick minus that, which is I times 15 Ω." },
        ],
      ),
      num(
        "icharger",
        "Current into the phone charger, the 60 Ω plug?",
        "A",
        [
          "The charger sees the strip voltage, not the brick.",
          "I = Vstrip / 60. The lights, also 60 Ω, take the same current. The lamp takes twice that, because it's 30 Ω.",
          "7.2 / 60 = 0.12 A.",
        ],
        "0.12 A. The lights take another 0.12 A, the lamp takes 0.24 A, and 0.24 + 0.12 + 0.12 = 0.48 A in the cord. KCL closes.",
        "Vs / (1 + Rs/lamp + Rs/charger + Rs/lights) / charger",
        [
          { value: "Vs / charger", message: "12/60 = 0.2 A uses the brick voltage. The charger only sees the 7.2 V left on the strip." },
          { value: "Vs / (1 + Rs/lamp + Rs/charger + Rs/lights) / lamp", message: "That's the lamp, 0.24 A. The charger is 60 Ω, twice the lamp, so it takes half the lamp's current." },
          { value: "Vs / (Rs + 1/(1/lamp + 1/charger + 1/lights)) / 3", message: "Splitting the cord current into thirds assumes three equal loads. The lamp is half the resistance of the others, so it takes twice what each 60 Ω plug takes." },
        ],
      ),
    ],
  };
}
