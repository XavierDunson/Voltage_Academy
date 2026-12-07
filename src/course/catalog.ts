import type { Rng } from "../lib/rng";
import { electricChapter } from "./chapters/em-fields";
import { faradayChapter } from "./chapters/em-faraday";
import { magneticChapter } from "./chapters/em-magnetic";
import { emPreviewUnlocks } from "./preview";
import type { Chapter, Lesson } from "./types";

/**
 * Path order is the order of this array, not the `number` field.
 * Progress is stored as `chapterId/lessonId`, so a later realignment
 * (UAH's EE sequence is the planned one) can reorder chapters without
 * wiping XP. Update `number` when the displayed index should change too.
 * Lesson ids stay stable; don't rename them just to move a chapter.
 */

const pick = <T,>(rng: Rng, items: readonly T[]) => items[rng.int(0, items.length - 1)]!;

export const CHAPTERS: Chapter[] = [
  {
    id: "units",
    number: 1,
    title: "Math warm-up",
    blurb: "The language on every parts bag: prefixes, powers of ten, and rearranging a formula before the circuit gets interesting.",
    college: "Precalculus, intro physics, or the first week of a DC circuits lab",
    topics: ["SI prefixes", "Scientific notation", "Solving for a variable", "Ratios", "Law of Sines and Cosines"],
    art: "prefixes",
    lessons: [
      {
        id: "prefixes",
        title: "Prefixes are just scale",
        minutes: 12,
        summary: "milli, kilo, and mega are powers of ten with a nickname.",
        kind: "play",
        blocks: [
          { type: "art", art: "prefixes" },
          {
            type: "p",
            text: "A 4.7 kΩ resistor and a 4700 Ω resistor are the same part. The k is not decoration. It is a factor of 1000, written small so the label fits.",
          },
          {
            type: "p",
            text: "Engineering counts in steps of 1000. milli is 10⁻³, the plain unit is 10⁰, kilo is 10³, mega is 10⁶. Micro, 10⁻⁶, sits two steps below milli. You'll meet it the moment a capacitor shows up.",
          },
          { type: "math", tex: "1\\ \\text{k}\\Omega = 10^{3}\\ \\Omega, \\qquad 1\\ \\text{mA} = 10^{-3}\\ \\text{A}, \\qquad 1\\ \\mu\\text{F} = 10^{-6}\\ \\text{F}" },
          {
            type: "callout",
            title: "Why this is first",
            text: "Most wrong circuit answers in week one are right physics with the prefix dropped. Train the prefix before you train Ohm.",
          },
        ],
        problems: [
          {
            id: "guided-kilo",
            title: "Guided: read the label",
            intro: "Two small steps. The first is the prefix. The second is the part.",
            generate: (rng) => ({ kohm: pick(rng, [1, 2.2, 4.7, 10, 33]) }),
            steps: [
              {
                kind: "number",
                id: "factor",
                prompt: "What do you multiply by to turn kilohms into ohms? Enter the factor.",
                unit: "",
                hints: [
                  "You've used this prefix outside of circuits. A kilometer is not one meter.",
                  "kilo means 10³.",
                  "The factor is 1000.",
                ],
                solution: "kilo = 10³ = 1000. Multiply, and the prefix disappears.",
                expect: "1000",
                mistakes: [
                  { value: "100", message: "100 is hecto, as in hectare. Kilo is the next step up, a thousand." },
                  { value: "0.001", message: "That's milli, 10⁻³. Kilo points the other direction." },
                  { value: "1000000", message: "A million is mega. Kilo stops at a thousand." },
                ],
              },
              {
                kind: "number",
                id: "ohms",
                prompt: "A {kohm} kΩ resistor is how many ohms?",
                unit: "Ω",
                hints: [
                  "Take the number in front of the k and apply the factor you just found.",
                  "ohms = (kilohms) × 1000.",
                  "Multiply {kohm} by 1000.",
                ],
                solution: "{kohm} × 1000 = the resistance in ohms. The k was the factor, not part of the digits.",
                expect: "kohm * 1000",
                mistakes: [
                  { value: "kohm / 1000", message: "Dividing makes the number smaller. Leaving a kilo prefix means multiplying by 1000." },
                  { value: "kohm * 100", message: "Close prefix, wrong step. That's a factor of 100. Kilo is 1000." },
                  { value: "kohm", message: "That's the number printed in front of the k. The k still has to be applied." },
                ],
              },
            ],
          },
          {
            id: "milli-current",
            title: "Your turn: milliamps",
            intro: "Same idea, opposite direction. Meters often speak milliamps.",
            generate: (rng) => ({ mA: pick(rng, [4, 12, 25, 40, 80]) }),
            steps: [
              {
                kind: "number",
                id: "amps",
                prompt: "{mA} mA is how many amps?",
                unit: "A",
                hints: [
                  "milli means the number you see is a thousand times bigger than the plain unit.",
                  "amps = milliamps / 1000, or milliamps × 10⁻³.",
                  "Divide {mA} by 1000.",
                ],
                solution: "{mA} mA = {mA} × 10⁻³ A. Divide by 1000.",
                expect: "mA / 1000",
                mistakes: [
                  { value: "mA * 1000", message: "That goes the kilo direction. milli already means 'thousandths', so you divide by 1000 to get amps." },
                  { value: "mA / 100", message: "A factor of 100 would be centi. milli is 1000." },
                  { value: "mA", message: "Typing the same digits in amps makes the current a thousand times too big." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "scientific",
        title: "Scientific notation",
        minutes: 10,
        summary: "One digit in front of the decimal, and the exponent carries the prefix.",
        kind: "play",
        blocks: [
          {
            type: "p",
            text: "4700 and 4.7 × 10³ are the same number. Scientific notation just parks the decimal after the first digit and lets the exponent do the sliding. A negative exponent slides the other way: 4.7 × 10⁻⁶ is a small capacitor, not a huge one.",
          },
          { type: "math", tex: "4.7 \\times 10^{3} = 4700, \\qquad 4.7 \\times 10^{-6} = 0.0000047" },
          {
            type: "callout",
            title: "Calculator habit",
            text: "The EE key and the e in 4.7e3 mean the same thing: 'times ten to the'. A sign error on that exponent is a million-fold mistake. Say the exponent out loud.",
          },
        ],
        problems: [
          {
            id: "cap-sci",
            title: "A capacitor label",
            intro: "Microfarads are already scientific notation in disguise.",
            generate: (rng) => ({ uF: pick(rng, [1, 2.2, 4.7, 10, 47]) }),
            steps: [
              {
                kind: "number",
                id: "farads",
                prompt: "{uF} µF is how many farads? 4.7e-6 and 0.0000047 are both fine if the number matches.",
                unit: "F",
                hints: [
                  "micro is two steps of 1000 below the plain unit: past milli, then past the unit, into millionths.",
                  "micro means 10⁻⁶.",
                  "Multiply {uF} by 10⁻⁶.",
                ],
                solution: "{uF} µF = {uF} × 10⁻⁶ F. The exponent is negative because a microfarad is a small fraction of a farad.",
                expect: "uF * 1e-6",
                mistakes: [
                  { value: "uF * 1e6", message: "The exponent's sign flipped. micro is 10⁻⁶, a millionth, not a million." },
                  { value: "uF * 1e-3", message: "That would be millifarads. micro is three more decades down, 10⁻⁶." },
                  { value: "uF * 1e-9", message: "That's nano, one step smaller than micro. micro is 10⁻⁶." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "rearrange",
        title: "Rearrange before you calculate",
        minutes: 12,
        summary: "Do the same thing to both sides. The letters are just numbers you haven't met yet.",
        kind: "play",
        blocks: [
          {
            type: "p",
            text: "Circuits keep handing you a formula solved for the wrong letter. If V = IR, and you know V and I, you want R alone. Dividing both sides by I doesn't change the equality. It just moves the furniture.",
          },
          { type: "math", tex: "V = IR \\quad\\Rightarrow\\quad \\frac{V}{I} = R" },
          {
            type: "p",
            text: "Chapter 2 will explain what V, I, and R mean physically. Right now the skill is the algebra, because the physics won't save a flipped fraction.",
          },
        ],
        problems: [
          {
            id: "isolate-r",
            title: "Isolate R",
            intro: "A lab sheet uses V = IR. Don't plug in yet.",
            generate: (rng) => ({ V: pick(rng, [5, 9, 12, 15]), I: pick(rng, [0.02, 0.05, 0.1, 0.25]) }),
            steps: [
              {
                kind: "choice",
                id: "form",
                prompt: "Which rearrangement puts R by itself?",
                choices: [
                  { id: "div", label: "R = V / I" },
                  { id: "flip", label: "R = I / V" },
                  { id: "prod", label: "R = V · I" },
                  { id: "sum", label: "R = V + I" },
                ],
                correct: "div",
                hints: [
                  "Start from V = I·R. You want to undo the multiplication by I.",
                  "Divide both sides by I.",
                  "V / I = R.",
                ],
                solution: "Divide both sides of V = IR by I. The I cancels on the right, and R = V / I.",
                wrong: {
                  flip: "That's the reciprocal. Dividing by V would isolate I if the formula were I = V/R, but here I is already multiplied. Divide by I.",
                  prod: "Multiplying the two knowns doesn't undo a product. You already have a product equal to V. Divide.",
                  sum: "Nothing in V = IR is a sum, so adding the letters doesn't isolate one of them.",
                },
              },
              {
                kind: "number",
                id: "value",
                prompt: "Now compute it. V = {V} V and I = {I} A. What is R?",
                unit: "Ω",
                hints: [
                  "Use the form you just chose, not a new one.",
                  "R = V / I.",
                  "Divide {V} by {I}.",
                ],
                solution: "R = {V} / {I}. Units come along for the ride: volts divided by amps are ohms.",
                expect: "V / I",
                mistakes: [
                  { value: "I / V", message: "That's I/V, the upside-down fraction. Resistance is volts per amp, V/I." },
                  { value: "V * I", message: "That's the product. The I was already multiplied in V = IR, so you divide it out." },
                  { value: "V", message: "The voltage isn't the resistance. I still has to come into the division." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "ratios",
        title: "Ratios and fractions of a whole",
        minutes: 8,
        summary: "A ratio compares two pieces. A fraction of the total compares one piece to the sum.",
        kind: "play",
        blocks: [
          {
            type: "p",
            text: "Two resistors, 1 kΩ and 2 kΩ, are in the ratio 1:2. The bigger one is not half of anything. It is 2 parts out of 3 of the total resistance. Voltage dividers, which show up a few chapters from now, are this idea with a battery attached.",
          },
          { type: "math", tex: "\\frac{R_2}{R_1+R_2} = \\frac{2}{1+2} = \\frac{2}{3}" },
        ],
        problems: [
          {
            id: "share",
            title: "What fraction is the larger one?",
            intro: "Stay in resistance for now. No voltage yet.",
            generate: (rng) => {
              const a = pick(rng, [100, 220, 470]);
              const b = a * pick(rng, [2, 3, 4]);
              return { a, b, total: a + b };
            },
            steps: [
              {
                kind: "number",
                id: "total",
                prompt: "The two resistors are {a} Ω and {b} Ω. What is their sum?",
                unit: "Ω",
                hints: [
                  "The whole is the thing a fraction is 'out of'.",
                  "Add the two resistances.",
                  "{a} + {b}.",
                ],
                solution: "Total = {a} + {b}. You'll divide by this in the next step.",
                expect: "a + b",
                mistakes: [
                  { value: "a * b / (a + b)", message: "That's the parallel combination, which isn't this question. Right now you only need the sum, the 'whole'." },
                  { value: "b - a", message: "A difference isn't the whole. Add them." },
                ],
              },
              {
                kind: "number",
                id: "fraction",
                prompt: "What fraction of that total is the {b} Ω resistor? Enter the decimal.",
                unit: "",
                hints: [
                  "Fraction of the total means 'this piece, divided by the whole you just found'.",
                  "fraction = larger / (smaller + larger).",
                  "Divide {b} by the sum.",
                ],
                solution: "{b} / ({a} + {b}). A ratio like {b}:{a} is not yet a fraction of the whole until you divide by the sum.",
                expect: "b / (a + b)",
                mistakes: [
                  { value: "b / a", message: "That's the ratio of one to the other, not the share of the total. Divide by the sum, not by the smaller resistor." },
                  { value: "a / b", message: "That compares the smaller one to the larger one. The question asks for the larger one's share of the total." },
                  { value: "a / (a + b)", message: "That's the smaller resistor's share. Use {b} in the numerator." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "triangles",
        title: "Triangles for vectors",
        minutes: 15,
        summary: "Law of Sines, Law of Cosines, and the ambiguous case. You'll want these for phasors and the power triangle.",
        kind: "play",
        earlyAccess: true,
        blocks: [
          { type: "art", art: "triangle" },
          {
            type: "p",
            text: "Not every triangle in this course is a right triangle. Add two voltages that aren't along the same line, or a resistor and a capacitor later, and you get an oblique triangle. The tool below is the one to practice on: name the case, pick the law, then compute.",
          },
          {
            type: "callout",
            title: "Where this comes back",
            text: "AC power splits into a right triangle of real power, reactive power, and apparent power. Phasor addition is the oblique case. Learn the cases here, beside precalc, and the circuit chapter won't have to teach the trig from scratch.",
          },
        ],
        tool: "triangle",
      },
      {
        id: "boss-drawer",
        title: "Boss: the parts drawer",
        minutes: 12,
        summary: "A mixed label sheet. Clear it to open the circuit chapters.",
        kind: "play",
        boss: true,
        blocks: [
          {
            type: "p",
            text: "This is the check for the warm-up. New numbers every time you ask. Hints cost a little XP. The solution button is there if you're stuck, and it pays nothing for the problem.",
          },
        ],
        problems: [
          {
            id: "drawer",
            title: "Translate the sheet",
            intro: "Four labels, four steps. Keep the prefix and the exponent honest.",
            generate: (rng) => ({
              kohm: pick(rng, [1.5, 2.2, 3.3, 4.7, 6.8]),
              mA: pick(rng, [8, 15, 22, 47]),
              uF: pick(rng, [2.2, 4.7, 10]),
              exp: pick(rng, [3, 4, 5]),
              coef: pick(rng, [1.2, 2.5, 3.6, 8.2]),
            }),
            steps: [
              {
                kind: "number",
                id: "r",
                prompt: "Resistor marked {kohm} kΩ. Resistance in ohms?",
                unit: "Ω",
                hints: ["kilo first, then the digits.", "Multiply by 10³.", "{kohm} × 1000."],
                solution: "{kohm} kΩ = {kohm} × 1000 Ω.",
                expect: "kohm * 1000",
                mistakes: [
                  { value: "kohm / 1000", message: "The k means the printed number is already in thousands of ohms. Multiply to get ohms." },
                  { value: "kohm * 1e6", message: "That's mega, not kilo." },
                ],
              },
              {
                kind: "number",
                id: "i",
                prompt: "A meter reads {mA} mA. Current in amps?",
                unit: "A",
                hints: ["milli is a thousandth.", "Divide by 1000.", "{mA} × 10⁻³."],
                solution: "{mA} mA = {mA} / 1000 A.",
                expect: "mA / 1000",
                mistakes: [{ value: "mA * 1000", message: "Multiplying by 1000 turns milliamps into kiloamps. You wanted the prefix removed, so divide." }],
              },
              {
                kind: "number",
                id: "c",
                prompt: "Capacitor marked {uF} µF. Capacitance in farads?",
                unit: "F",
                hints: ["micro is 10⁻⁶.", "Not milli.", "{uF} × 10⁻⁶."],
                solution: "{uF} µF = {uF} × 10⁻⁶ F.",
                expect: "uF * 1e-6",
                mistakes: [
                  { value: "uF * 1e-3", message: "milli would be 10⁻³. The Greek mu is micro, 10⁻⁶." },
                  { value: "uF * 1e6", message: "Sign of the exponent: micro is small." },
                ],
              },
              {
                kind: "number",
                id: "sci",
                prompt: "A note says {coef} × 10^{exp} Ω. Enter that resistance in ohms.",
                unit: "Ω",
                hints: [
                  "The coefficient stays. The exponent moves the decimal.",
                  "Multiply the coefficient by 10 to the printed power.",
                  "Compute {coef} × 10^{exp}.",
                ],
                solution: "{coef} × 10^{exp} ohms. If the exponent were negative you'd be sliding toward zero. It isn't.",
                expect: "coef * 10^exp",
                mistakes: [
                  { value: "coef * 10^(-exp)", message: "The exponent on the sheet is positive. A minus sign there would be a different, much smaller resistor." },
                  { value: "coef * exp", message: "The 10 matters. It's ten to a power, not the coefficient times the exponent." },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "ohm",
    number: 2,
    title: "Charge, voltage, Ohm",
    blurb: "What current actually is, what a volt measures, and why V = IR is a definition you can build.",
    college: "Intro DC circuits, first laws chapter. Algebra from precalc or college algebra.",
    topics: ["Charge and current", "Voltage", "Resistance", "Ohm's law", "A first loop on the bench"],
    art: "ohm",
    lessons: [
      {
        id: "charge",
        title: "Current is charge going by",
        minutes: 10,
        summary: "I = Q/t. An amp is one coulomb passing a point each second.",
        kind: "play",
        blocks: [
          { type: "art", art: "electrons" },
          {
            type: "p",
            text: "Charge is a property of particles, measured in coulombs. Current is not 'the electrons'. Current is how much charge passes a point per second. If a lot of charge drifts past slowly, or a little charge rushes past, the current can be the same.",
          },
          { type: "math", tex: "I = \\frac{Q}{t}" },
          {
            type: "p",
            text: "One electron carries about 1.602 × 10⁻¹⁹ C. An amp is enormous next to that: about 6.24 × 10¹⁸ electrons every second. You don't need that count to solve circuits. You need it once, so 'coulomb' stops being a mystery word.",
          },
        ],
        problems: [
          {
            id: "current-from-charge",
            title: "Guided: from coulombs to amps",
            intro: "Find the rate, then say what the prefix did.",
            generate: (rng) => ({ Q: pick(rng, [2, 4, 6, 8, 12]), t: pick(rng, [2, 4, 5, 10]) }),
            steps: [
              {
                kind: "number",
                id: "amps",
                prompt: "{Q} C pass a point in {t} s. What is the current?",
                unit: "A",
                hints: [
                  "Current is a rate. Which quantity is 'how much', and which is 'how long'?",
                  "I = Q / t.",
                  "Divide {Q} by {t}.",
                ],
                solution: "I = Q/t = {Q}/{t} amps. Charge in the numerator, time in the denominator.",
                expect: "Q / t",
                mistakes: [
                  { value: "Q * t", message: "Multiplying charge by time doesn't make a rate. Rates are 'per second', so divide by time." },
                  { value: "t / Q", message: "That's seconds per coulomb, the reciprocal of current." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "voltage",
        title: "Voltage is energy per charge",
        minutes: 8,
        summary: "A volt is a joule per coulomb. The battery is a charge pump with a known energy budget.",
        kind: "play",
        blocks: [
          { type: "art", art: "voltage" },
          {
            type: "p",
            text: "Voltage between two points is the energy change, per coulomb, for a charge that moves from one to the other. A 9 V battery gives 9 J to each coulomb it pushes out the positive terminal and around the loop. It is not a store of '9 current'.",
          },
          { type: "math", tex: "V = \\frac{W}{Q}" },
          {
            type: "callout",
            title: "The pipe picture, and its limit",
            text: "People say voltage is pressure. That's a sketch: a battery keeps a difference, the way a pump keeps a pressure difference. The real statement is energy per charge. When the sketch and the joules disagree, trust the joules.",
          },
        ],
        problems: [
          {
            id: "volts-from-energy",
            title: "Energy per charge",
            intro: "Same move as current: a ratio of two quantities.",
            generate: (rng) => ({ W: pick(rng, [6, 12, 18, 24, 36]), Q: pick(rng, [2, 3, 4]) }),
            steps: [
              {
                kind: "number",
                id: "volts",
                prompt: "Moving {Q} C through a battery changes their energy by {W} J. What is the voltage?",
                unit: "V",
                hints: [
                  "Voltage is not the energy itself. It's the energy shared out per coulomb.",
                  "V = W / Q.",
                  "Divide {W} by {Q}.",
                ],
                solution: "V = W/Q = {W}/{Q} volts. One volt is one joule per coulomb.",
                expect: "W / Q",
                mistakes: [
                  { value: "W * Q", message: "That's energy times charge, in joule-coulombs. Voltage is energy divided by charge." },
                  { value: "Q / W", message: "Upside down. You want joules per coulomb, so energy goes on top." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "ohms-law",
        title: "Ohm's law, and why it isn't magic",
        minutes: 14,
        summary: "In a metal, current is proportional to voltage. The constant of proportionality is resistance.",
        kind: "play",
        blocks: [
          { type: "art", art: "pipe" },
          {
            type: "p",
            text: "Push harder on the charges (more volts) and more charge drifts past each second, if the material doesn't change. Double V, double I. The ratio V/I stays put. That ratio is the resistance, R. Ohm's law is the sentence 'this ratio is constant.'",
          },
          { type: "math", tex: "V = IR \\quad\\Leftrightarrow\\quad I = \\frac{V}{R} \\quad\\Leftrightarrow\\quad R = \\frac{V}{I}" },
          {
            type: "p",
            text: "A thin pipe resists flow more than a wide one. A long wire of the same metal resists more than a short one, and a higher-resistivity metal resists more than copper. Those are reasons R has the value it has. Once you measure R, or read it off the stripes, V = IR is enough to predict the current.",
          },
          {
            type: "callout",
            title: "Not every part obeys",
            text: "A lamp filament and a diode do not keep V/I constant. We still use Ohm's law for the resistors, and we model the others with a different rule. An LED in this bench is a roughly fixed forward drop plus a small resistance, not a pure ohmic part.",
          },
        ],
        problems: [
          {
            id: "find-i",
            title: "Guided: find the current",
            intro: "Total resistance first only if there's more than one part. Here there is one.",
            generate: (rng) => ({ V: pick(rng, [6, 9, 12]), R: pick(rng, [220, 470, 1000, 2200]) }),
            schematic: (v) => ({ kind: "series", volts: v.V!, resistors: [{ label: "R", ohms: v.R! }] }),
            steps: [
              {
                kind: "number",
                id: "amps",
                prompt: "The battery is {V} V and the resistor is {R} Ω. Current in amps?",
                unit: "A",
                hints: [
                  "Which letter is alone in I = V/R?",
                  "Current equals voltage divided by resistance.",
                  "I = {V} / {R}.",
                ],
                solution: "I = V/R = {V}/{R} A. If that looks small, remember a milliamp is a thousandth of an amp. You'll convert next.",
                expect: "V / R",
                mistakes: [
                  { value: "R / V", message: "That's R/V, ohms per volt. Current is the other way up: volts divided by ohms." },
                  { value: "V * R", message: "Multiplying volts by ohms makes a huge number that isn't current. Ohm's law divides." },
                  { value: "V", message: "The battery voltage isn't the current. The resistor still sets how much charge gets through." },
                ],
              },
              {
                kind: "number",
                id: "milli",
                prompt: "Express that current in milliamps.",
                unit: "A",
                hints: [
                  "You already have amps. milli asks for a bigger count of smaller units.",
                  "milliamps = amps × 1000, but type it as a current the checker understands, like 25 mA.",
                  "Multiply I by 1000 and call the unit mA. Numerically that's the same as typing the amp value if you include the prefix.",
                ],
                solution: "Multiply the amps by 1000 to get milliamps. {V}/{R} A is ({V}/{R})×1000 mA.",
                expect: "V / R",
                mistakes: [
                  { value: "(V / R) / 1000", message: "Dividing again makes micro-scale current. To go from amps to milliamps, multiply by 1000. You can also type the amp value with the unit A." },
                  { value: "V / R * 1000", message: "If you typed the milliamp number but left the unit as amps, the checker read it as amps. Write mA, or give the value in amps." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "bench-ohm",
        title: "Build the loop",
        minutes: 12,
        summary: "Place a battery and a resistor, wire pin to pin, press Run, read the meter.",
        kind: "play",
        blocks: [
          { type: "art", art: "ohm" },
          {
            type: "p",
            text: "The bench solves the circuit you actually wire. Conventional current is marked from high potential toward low potential through the resistor, out of the battery's positive terminal. Electrons drift the other way. Circuit math uses the conventional direction, and so does this bench.",
          },
        ],
        bench: "ohm",
        problems: [
          {
            id: "read-the-meter",
            title: "Say what the meter should show",
            intro: "Predict first, then build the same circuit on the bench and see if Run agrees.",
            generate: () => ({ V: 9, R: 1500 }),
            steps: [
              {
                kind: "number",
                id: "i",
                prompt: "9 V across 1.5 kΩ. What current should Run report?",
                unit: "A",
                hints: [
                  "1.5 kΩ is not 1.5 Ω. Translate the prefix before dividing.",
                  "I = V/R, with R in ohms.",
                  "R = 1500 Ω, so I = 9/1500 A.",
                ],
                solution: "1.5 kΩ = 1500 Ω. I = 9/1500 = 0.006 A = 6 mA.",
                expect: "V / R",
                mistakes: [
                  { value: "V / 1.5", message: "That treats 1.5 kΩ as 1.5 Ω. The k multiplies by 1000 before you divide." },
                  { value: "R / V", message: "Resistance over voltage, again. Current is V/R." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "ohm-sets",
        title: "Independent sets",
        minutes: 12,
        summary: "Missing voltage, missing resistance, same law.",
        kind: "play",
        problems: [
          {
            id: "missing",
            title: "Whichever letter is missing",
            intro: "Name the form, then the number. New values if you retry.",
            generate: (rng) => ({ I: pick(rng, [0.01, 0.02, 0.04, 0.05]), R: pick(rng, [150, 220, 470, 680]) }),
            steps: [
              {
                kind: "number",
                id: "v",
                prompt: "A resistor of {R} Ω carries {I} A. What is the voltage across it?",
                unit: "V",
                hints: [
                  "You know I and R. The law still reads V = IR. Nothing to rearrange if V is the unknown.",
                  "Multiply current by resistance.",
                  "V = {I} × {R}.",
                ],
                solution: "V = IR = {I} × {R} volts.",
                expect: "I * R",
                mistakes: [
                  { value: "R / I", message: "Dividing resistance by current gives ohms per amp, not volts. Voltage is the product I·R." },
                  { value: "I / R", message: "That's current over resistance. You were given both I and R already, and voltage is their product." },
                ],
              },
              {
                kind: "number",
                id: "p-preview",
                prompt: "Same resistor, same current. If you only knew the voltage you just found and the current, what resistance would you compute?",
                unit: "Ω",
                hints: [
                  "This is a check that the algebra runs backward to the resistor you started with.",
                  "R = V / I, and V was I·R, so it should collapse.",
                  "You should get {R} back.",
                ],
                solution: "R = V/I = (I·R)/I = R. You get {R} Ω back. If you didn't, the previous step and this one disagree.",
                expect: "R",
                mistakes: [{ value: "I * R", message: "That's the voltage again. This step wants the resistance, V/I, which should equal the original {R} Ω." }],
              },
            ],
          },
        ],
      },
      {
        id: "boss-current",
        title: "Boss: a safe current",
        minutes: 15,
        summary: "Pick a resistor so the current lands in a window, then build it.",
        kind: "play",
        boss: true,
        blocks: [
          {
            type: "p",
            text: "A small lamp or LED is happiest in a band of current, not at 'as much as possible'. You'll choose R for a plain resistor first. The bench version of an LED adds about 2 V of forward drop, which is a later refinement. Here the target is the resistor current itself.",
          },
        ],
        problems: [
          {
            id: "window",
            title: "Choose R, then the edges of the window",
            intro: "Aim for 20 mA from a 9 V battery. Then find the resistances that bound 15 mA and 25 mA.",
            generate: () => ({ V: 9, I: 0.02, Ilo: 0.015, Ihi: 0.025 }),
            steps: [
              {
                kind: "number",
                id: "r20",
                prompt: "What resistance draws 20 mA from 9 V?",
                unit: "Ω",
                hints: [
                  "20 mA has to become amps before it meets ohms.",
                  "R = V/I, with I = 0.020 A.",
                  "R = 9 / 0.02.",
                ],
                solution: "20 mA = 0.02 A. R = 9/0.02 = 450 Ω.",
                expect: "V / I",
                mistakes: [
                  { value: "V / 20", message: "20 mA is not 20 A. Convert to 0.02 A before dividing." },
                  { value: "V * I", message: "That's a product again. Resistance is voltage divided by the current you want." },
                  { value: "I / V", message: "Upside-down fraction." },
                ],
              },
              {
                kind: "number",
                id: "rhi",
                prompt: "Largest resistance that still keeps the current at or above 15 mA?",
                unit: "Ω",
                hints: [
                  "A larger resistor means a smaller current. The floor on current is a ceiling on resistance.",
                  "R_max = V / I_min.",
                  "9 / 0.015.",
                ],
                solution: "I = V/R, so the smallest allowed current uses the largest allowed R. R = 9/0.015 = 600 Ω.",
                expect: "V / Ilo",
                mistakes: [
                  { value: "V / Ihi", message: "25 mA is the high current, which needs the smaller resistor. 15 mA is the low current, so the resistance is larger." },
                  { value: "V * Ilo", message: "Multiply isn't the rearrangement of I = V/R." },
                ],
              },
            ],
          },
        ],
        bench: "target-current",
      },
    ],
  },
  {
    id: "power",
    number: 3,
    title: "Power and energy",
    blurb: "Why a resistor gets hot, and the three ways to compute the heat once you know the circuit.",
    college: "Intro DC circuits, energy and power section. Algebra: substitute one formula into another.",
    topics: ["P = VI", "P = I²R and P = V²/R", "Energy as power × time", "Heat in resistors"],
    art: "heat",
    lessons: [
      {
        id: "why-power",
        title: "Power is energy per second",
        minutes: 10,
        summary: "A volt is joules per coulomb. An amp is coulombs per second. Multiply, and the coulombs cancel.",
        kind: "play",
        blocks: [
          { type: "art", art: "heat" },
          {
            type: "p",
            text: "Each coulomb that falls through a voltage V gives up V joules. If I coulombs fall through every second, the energy per second is V times I. That quantity is power, in watts. A watt is a joule per second.",
          },
          { type: "math", tex: "P = VI = \\left(\\frac{J}{C}\\right)\\left(\\frac{C}{s}\\right) = \\frac{J}{s}" },
          {
            type: "p",
            text: "In a resistor, that energy doesn't become organized motion. It becomes random motion of the lattice: heat. A toaster is a resistor with a job. The warmth is not a side effect you can ignore. It is where the electrical energy went.",
          },
        ],
        problems: [
          {
            id: "p-vi",
            title: "Guided: watts from volts and amps",
            intro: "Cancel the units in your head, then the number.",
            generate: (rng) => ({ V: pick(rng, [5, 9, 12]), I: pick(rng, [0.05, 0.1, 0.2, 0.25]) }),
            steps: [
              {
                kind: "number",
                id: "p",
                prompt: "A part has {V} V across it and {I} A through it. What power does it take?",
                unit: "W",
                hints: [
                  "Power is the product of the two rates you already named: energy per charge, and charge per second.",
                  "P = V·I.",
                  "Multiply {V} by {I}.",
                ],
                solution: "P = VI = {V} × {I} watts.",
                expect: "V * I",
                mistakes: [
                  { value: "V / I", message: "That's resistance, volts per amp, not power. Power multiplies them." },
                  { value: "V + I", message: "You can't add volts and amps. They're different quantities. The coulombs cancel only in the product." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "three-forms",
        title: "Three formulas, one fact",
        minutes: 12,
        summary: "Substitute V = IR into P = VI and the other two forms fall out.",
        kind: "play",
        blocks: [
          {
            type: "p",
            text: "You don't memorize three unrelated laws. Start from P = VI and Ohm's law, and substitute. If V = IR, then P = (IR)·I = I²R. If I = V/R, then P = V·(V/R) = V²/R. Use whichever two measurements you actually have.",
          },
          { type: "math", tex: "P = VI = I^{2}R = \\frac{V^{2}}{R}" },
          {
            type: "callout",
            title: "Why doubling current is a big deal",
            text: "P = I²R. Current shows up squared. Double the current and the heat becomes four times as much, not twice. Fuses and resistor wattage ratings exist because of that square.",
          },
        ],
        problems: [
          {
            id: "derive-and-use",
            title: "Substitute, then compute",
            intro: "Same resistor both ways. The two powers have to agree.",
            generate: (rng) => ({ I: pick(rng, [0.02, 0.04, 0.05, 0.1]), R: pick(rng, [100, 220, 470]) }),
            steps: [
              {
                kind: "choice",
                id: "which",
                prompt: "You know I and R, and you want power. Which form uses only those?",
                choices: [
                  { id: "i2r", label: "P = I²R" },
                  { id: "vi", label: "P = VI, and I still need to go find V first... but this option means multiplying I by R as if that were P" },
                  { id: "v2", label: "P = V²/R, using V = I and forgetting to convert" },
                  { id: "sum", label: "P = I + R" },
                ],
                correct: "i2r",
                hints: [
                  "Look at the three forms. Which one's right-hand side contains only I and R?",
                  "P = I²R is already in I and R.",
                  "Square the current, then multiply by R.",
                ],
                solution: "P = I²R uses exactly the two things you were given. The others want a voltage you haven't written down yet.",
                wrong: {
                  vi: "P = VI is true, but this choice was the trap of treating I·R as power. I·R is voltage. Power needs another factor of I: I·(IR) = I²R.",
                  v2: "P = V²/R needs the voltage. If you stuff the current in where V goes, the units aren't watts.",
                  sum: "Adding amps and ohms doesn't produce a unit, let alone watts.",
                },
              },
              {
                kind: "number",
                id: "pwr",
                prompt: "I = {I} A and R = {R} Ω. Compute the power.",
                unit: "W",
                hints: [
                  "Square means the current times itself, not times two.",
                  "P = I²R.",
                  "({I})² × {R}.",
                ],
                solution: "P = I²R = ({I})² × {R} watts.",
                expect: "I^2 * R",
                mistakes: [
                  { value: "2 * I * R", message: "Doubling isn't squaring. I² is I times I. The 2 in the exponent is not a coefficient." },
                  { value: "I * R", message: "I·R is the voltage across the resistor, in volts. Power multiplies that voltage by I again." },
                  { value: "(I * R)^2", message: "That squares the voltage and forgets to divide by R. You wanted I²·R, which is (I·R)·I." },
                ],
              },
              {
                kind: "number",
                id: "times",
                prompt: "The current doubles and R stays the same. The new power is how many times the old power?",
                unit: "",
                hints: [
                  "Only I changed, and I is squared in the formula.",
                  "Replace I with 2I. (2I)² = 4 I².",
                  "The factor is 4.",
                ],
                solution: "P_new = (2I)² R = 4 I² R = 4 P. The heat quadruples.",
                expect: "4",
                mistakes: [
                  { value: "2", message: "That would be true if power were proportional to current. It's proportional to current squared, and 2² is 4." },
                  { value: "8", message: "Not a cube. The exponent on current in P = I²R is 2, so the factor is 2² = 4." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "energy",
        title: "Energy is power that kept happening",
        minutes: 10,
        summary: "E = Pt, and the t has to be in seconds if P is in watts.",
        kind: "play",
        blocks: [
          {
            type: "p",
            text: "A 2 W resistor left on for a minute does not deliver 2 joules. A watt is a joule per second, and a minute has 60 seconds. Energy is the area under a power-versus-time graph. If power is constant, that area is a rectangle: base times height.",
          },
          { type: "math", tex: "E = Pt" },
        ],
        problems: [
          {
            id: "joules",
            title: "How much heat?",
            intro: "Convert the clock, then multiply.",
            generate: (rng) => ({ P: pick(rng, [0.5, 1, 1.5, 2, 3]), minutes: pick(rng, [1, 2, 5]) }),
            steps: [
              {
                kind: "number",
                id: "seconds",
                prompt: "The resistor runs for {minutes} minute(s). How many seconds is that?",
                unit: "s",
                hints: ["The watt doesn't know what a minute is.", "60 seconds in a minute.", "{minutes} × 60."],
                solution: "{minutes} × 60 seconds.",
                expect: "minutes * 60",
                mistakes: [{ value: "minutes", message: "That's still in minutes. Energy wants seconds if power is in watts." }],
              },
              {
                kind: "number",
                id: "energy",
                prompt: "Power is {P} W the whole time. Energy delivered, in joules?",
                unit: "J",
                hints: [
                  "Energy is power times time, with time in seconds.",
                  "E = P × (minutes × 60).",
                  "Multiply {P} by the seconds you just found.",
                ],
                solution: "E = {P} × {minutes} × 60 joules.",
                expect: "P * minutes * 60",
                mistakes: [
                  { value: "P * minutes", message: "That multiplies watts by minutes and calls it joules. A watt is a joule per second, so convert minutes to seconds first." },
                  { value: "P / minutes", message: "Dividing would make a smaller power, not an energy." },
                ],
              },
            ],
          },
        ],
        bench: "heat",
      },
      {
        id: "boss-heat",
        title: "Boss: which one cooks",
        minutes: 12,
        summary: "Same voltage, two resistors. The smaller one runs hotter. Show the arithmetic.",
        kind: "play",
        boss: true,
        blocks: [
          {
            type: "p",
            text: "Both resistors are tied across the same battery, so they share a voltage. P = V²/R says the smaller resistance takes more power. That surprises people who think 'bigger resistor, bigger heater'. Compute both, then trust the one with the larger wattage.",
          },
        ],
        problems: [
          {
            id: "cook",
            title: "Two heaters, one battery",
            intro: "Use P = V²/R for each, since voltage is what they share.",
            generate: (rng) => ({ V: pick(rng, [9, 12]), Rsmall: pick(rng, [100, 150, 220]), Rbig: pick(rng, [470, 680, 1000]) }),
            schematic: (v) => ({
              kind: "parallel",
              volts: v.V!,
              resistors: [
                { label: "R1", ohms: v.Rsmall! },
                { label: "R2", ohms: v.Rbig! },
              ],
            }),
            steps: [
              {
                kind: "number",
                id: "ps",
                prompt: "Power in the {Rsmall} Ω resistor when the battery is {V} V.",
                unit: "W",
                hints: ["They share voltage, so V²/R is the direct path.", "P = V² / R.", "Square {V}, divide by {Rsmall}."],
                solution: "P₁ = {V}² / {Rsmall}.",
                expect: "V^2 / Rsmall",
                mistakes: [
                  { value: "V / Rsmall", message: "That's current, not power. Power is V times that current, which is V²/R." },
                  { value: "V^2 * Rsmall", message: "R belongs in the denominator when voltage is the given. A larger R must take less power from the same voltage." },
                ],
              },
              {
                kind: "number",
                id: "pb",
                prompt: "Power in the {Rbig} Ω resistor.",
                unit: "W",
                hints: ["Same voltage, other resistance.", "P = V² / Rbig.", "Square {V}, divide by {Rbig}."],
                solution: "P₂ = {V}² / {Rbig}. It should be the smaller wattage.",
                expect: "V^2 / Rbig",
                mistakes: [{ value: "V^2 / Rsmall", message: "That's the other resistor. This step uses {Rbig}." }],
              },
              {
                kind: "choice",
                id: "which",
                prompt: "Which resistor runs hotter?",
                choices: [
                  { id: "small", label: "The smaller resistance" },
                  { id: "big", label: "The larger resistance" },
                  { id: "same", label: "They run equally hot, because the voltage is the same" },
                ],
                correct: "small",
                hints: [
                  "Compare the two powers you just computed. Don't guess from the size of the part.",
                  "P = V²/R. Same V, so the smaller R makes the larger P.",
                  "The {Rsmall} Ω resistor takes more watts.",
                ],
                solution: "Smaller R, larger P, more heat. Equal voltage does not mean equal power unless the resistances match.",
                wrong: {
                  big: "A bigger resistance fights the current more, so fewer joules per second arrive. Your two power numbers should already show the smaller resistor ahead.",
                  same: "Same voltage means each coulomb loses the same energy. It does not mean the same number of coulombs per second. The smaller resistor lets more current through.",
                },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "networks",
    number: 4,
    title: "Series, parallel, combination",
    blurb: "One loop, then branches, then a circuit you simplify in pieces on the diagram.",
    college: "Intro DC circuits: series-parallel networks. Algebra of sums and reciprocals.",
    topics: ["Series resistance", "Parallel resistance", "Combination networks", "Step-by-step reduction"],
    art: "combo",
    lessons: [
      {
        id: "series",
        title: "Series: one current, voltages stack",
        minutes: 14,
        summary: "The same charges pass through every part. Resistances add. Voltages share the battery.",
        kind: "play",
        blocks: [
          { type: "art", art: "series" },
          {
            type: "p",
            text: "In series there is nowhere for charge to branch off. Whatever current leaves the battery has to pass through each resistor and come home. The battery voltage is the sum of the resistor voltages, because each coulomb spends some of its energy in each resistor. Since I is the same, V₁ = IR₁ and V₂ = IR₂, and V = I(R₁+R₂). So the resistors add.",
          },
          { type: "math", tex: "R_s = R_1 + R_2 + R_3, \\qquad I = \\frac{V}{R_s}, \\qquad V_k = IR_k" },
        ],
        problems: [
          {
            id: "series-steps",
            title: "Guided series reduction",
            intro: "Total resistance, then the one current, then the voltage on the middle resistor.",
            generate: (rng) => ({
              V: pick(rng, [12, 18, 24]),
              R1: pick(rng, [100, 150, 220]),
              R2: pick(rng, [330, 470]),
              R3: pick(rng, [100, 220, 560]),
            }),
            schematic: (v) => ({
              kind: "series",
              volts: v.V!,
              resistors: [
                { label: "R1", ohms: v.R1! },
                { label: "R2", ohms: v.R2! },
                { label: "R3", ohms: v.R3! },
              ],
            }),
            steps: [
              {
                kind: "number",
                id: "rt",
                prompt: "R1 = {R1} Ω, R2 = {R2} Ω, R3 = {R3} Ω, in series. Total resistance?",
                unit: "Ω",
                hints: [
                  "Series is the case where you are allowed to add.",
                  "Rtot = R1 + R2 + R3.",
                  "Add the three numbers.",
                ],
                solution: "Rtot = {R1} + {R2} + {R3}.",
                expect: "R1 + R2 + R3",
                mistakes: [
                  { value: "1 / (1/R1 + 1/R2 + 1/R3)", message: "That's the parallel formula. These resistors don't share nodes side by side. They're in one chain, so they add." },
                  { value: "R1 * R2 * R3", message: "A product of three resistances isn't a resistance you'd measure at the terminals. Add them." },
                ],
              },
              {
                kind: "number",
                id: "i",
                prompt: "The battery is {V} V. What is the current?",
                unit: "A",
                hints: [
                  "One loop, one current, set by the total resistance.",
                  "I = V / Rtot.",
                  "Divide {V} by the sum you just found.",
                ],
                solution: "I = {V} / ({R1}+{R2}+{R3}).",
                expect: "V / (R1 + R2 + R3)",
                mistakes: [
                  { value: "V / R1", message: "That pretends the other resistors aren't there. The current has to get through all three, so divide by the sum." },
                  { value: "(R1 + R2 + R3) / V", message: "Upside down. Current is voltage over resistance." },
                ],
              },
              {
                kind: "number",
                id: "v2",
                prompt: "Voltage across R2 only?",
                unit: "V",
                hints: [
                  "R2 doesn't see the whole battery. It sees I times its own resistance.",
                  "V2 = I · R2.",
                  "Multiply the current by {R2}.",
                ],
                solution: "V2 = I·R2, with the series current. It is not the battery voltage, and it is not V times R2/R1.",
                expect: "V / (R1 + R2 + R3) * R2",
                mistakes: [
                  { value: "V", message: "The battery voltage is shared. R2 only gets the slice I·R2." },
                  { value: "V * R2 / R1", message: "The share is R2 divided by the total, not by R1. Using only R1 drops R3 and mis-labels the fraction." },
                  { value: "V * R1 / (R1 + R2 + R3)", message: "That would be the voltage on R1. This step asks for R2." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "parallel",
        title: "Parallel: one voltage, currents add",
        minutes: 14,
        summary: "Each branch is its own Ohm's-law problem. The battery sees the sum of the currents.",
        kind: "play",
        blocks: [
          { type: "art", art: "parallel" },
          {
            type: "p",
            text: "Parallel resistors are tied to the same two nodes, so they have the same voltage. Each draws I = V/R, and the battery has to supply every one of those currents. More branches, more current, so the combination is easier for the battery than any single branch. The equivalent resistance is smaller than the smallest resistor, which is the opposite of series.",
          },
          { type: "math", tex: "\\frac{1}{R_p} = \\frac{1}{R_1} + \\frac{1}{R_2}, \\qquad R_p = \\frac{R_1 R_2}{R_1+R_2}" },
          {
            type: "callout",
            title: "The mistake this chapter exists to catch",
            text: "Adding parallel resistors as if they were in series makes the total too big, so the current comes out too small. If your equivalent is larger than one of the resistors you combined, it cannot be a parallel combination.",
          },
        ],
        problems: [
          {
            id: "parallel-steps",
            title: "Guided parallel",
            intro: "Equivalent first. If it isn't smaller than both resistors, stop and look again.",
            generate: (rng) => ({ V: pick(rng, [10, 12, 15]), R1: pick(rng, [100, 200, 300]), R2: pick(rng, [200, 300, 600]) }),
            schematic: (v) => ({
              kind: "parallel",
              volts: v.V!,
              resistors: [
                { label: "R1", ohms: v.R1! },
                { label: "R2", ohms: v.R2! },
              ],
            }),
            steps: [
              {
                kind: "number",
                id: "rp",
                prompt: "{R1} Ω in parallel with {R2} Ω. Equivalent resistance?",
                unit: "Ω",
                hints: [
                  "Two resistors: product over sum. Or add the reciprocals and flip.",
                  "Rp = (R1·R2) / (R1+R2).",
                  "Multiply them, then divide by their sum.",
                ],
                solution: "Rp = ({R1}×{R2}) / ({R1}+{R2}). It should be smaller than both.",
                expect: "(R1 * R2) / (R1 + R2)",
                mistakes: [
                  { value: "R1 + R2", message: "Adding is the series rule. In parallel the currents add, which makes the equivalent smaller than either resistor, not larger." },
                  { value: "R1 * R2", message: "You multiplied and forgot to divide by the sum. Product over sum, both halves." },
                  { value: "(R1 + R2) / (R1 * R2)", message: "That's the reciprocal of the equivalent, the sum of conductances. Flip it." },
                ],
              },
              {
                kind: "number",
                id: "it",
                prompt: "Battery voltage is {V} V. Total current from the battery?",
                unit: "A",
                hints: ["The battery only sees the equivalent.", "I = V / Rp.", "Divide {V} by the equivalent you found."],
                solution: "I = {V} / Rp, with Rp the parallel equivalent.",
                expect: "V * (R1 + R2) / (R1 * R2)",
                mistakes: [
                  { value: "V / (R1 + R2)", message: "That divides by the series sum. The battery sees the smaller parallel equivalent, so the current is larger than that." },
                  { value: "V / R1", message: "That's only the first branch. The battery also supplies the second branch." },
                ],
              },
              {
                kind: "number",
                id: "i1",
                prompt: "Current in the {R1} Ω branch alone?",
                unit: "A",
                hints: [
                  "This branch has the full battery voltage across it. It does not know the other resistor exists.",
                  "I1 = V / R1.",
                  "Divide {V} by {R1}.",
                ],
                solution: "I1 = {V}/{R1}. The other branch is a separate Ohm's-law problem with the same voltage.",
                expect: "V / R1",
                mistakes: [
                  { value: "V / (R1 + R2)", message: "That's a series current. This branch is across the battery by itself." },
                  { value: "V / R2", message: "That's the other branch." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "combo",
        title: "Combinations, one box at a time",
        minutes: 16,
        summary: "Find a group that is purely series or purely parallel. Replace it. Repeat.",
        kind: "play",
        blocks: [
          { type: "art", art: "combo" },
          {
            type: "p",
            text: "A combination circuit is not a new law. It's the same two laws, used on a piece of the picture. Look for two resistors that share both nodes (parallel) or two that share only one node and carry the same current (series). Replace that pair with one resistor, redraw, and the picture gets smaller. The order matters: combining the wrong pair first invents a resistor that isn't in the circuit.",
          },
          {
            type: "callout",
            title: "This chapter's picture",
            text: "One resistor in series with a parallel pair. The pair combines first, because those two share both nodes. The series resistor does not share that privilege. Add it after.",
          },
        ],
        problems: [
          {
            id: "reduce",
            title: "Reduce, then read the node",
            intro: "Parallel pair, then the series total, then the current, then the voltage across the pair.",
            generate: (rng) => ({
              V: pick(rng, [12, 18, 24]),
              Rs: pick(rng, [100, 150, 220]),
              Ra: pick(rng, [200, 300, 470]),
              Rb: pick(rng, [200, 300, 600]),
            }),
            schematic: (v) => ({
              kind: "combo",
              volts: v.V!,
              resistors: [
                { label: "Rs", ohms: v.Rs! },
                { label: "Ra", ohms: v.Ra! },
                { label: "Rb", ohms: v.Rb! },
              ],
            }),
            steps: [
              {
                kind: "number",
                id: "pair",
                prompt: "Ra = {Ra} Ω is in parallel with Rb = {Rb} Ω. That pair's equivalent?",
                unit: "Ω",
                hints: ["Ignore Rs until the pair is one resistor.", "Product over sum.", "({Ra}×{Rb}) / ({Ra}+{Rb})."],
                solution: "Rp = ({Ra}×{Rb}) / ({Ra}+{Rb}).",
                expect: "(Ra * Rb) / (Ra + Rb)",
                mistakes: [
                  { value: "Ra + Rb", message: "Those two are side by side, not in a chain. Parallel uses product over sum." },
                  { value: "Ra + Rb + Rs", message: "Adding all three treats the whole picture as series. The pair has to collapse first." },
                ],
              },
              {
                kind: "number",
                id: "rtot",
                prompt: "Rs = {Rs} Ω is in series with that pair. Total resistance the battery sees?",
                unit: "Ω",
                hints: ["Now it is a series problem: Rs plus the pair.", "Rtot = Rs + Rp.", "Add {Rs} to the equivalent you just found."],
                solution: "Rtot = Rs + Rp. The parallel pair is one resistor from here on.",
                expect: "Rs + (Ra * Rb) / (Ra + Rb)",
                mistakes: [
                  { value: "Rs", message: "Rs is only the series piece. The pair still sits between the far node and ground." },
                  { value: "(Ra * Rb) / (Ra + Rb)", message: "That's only the pair. Rs is in the same loop and has to be added." },
                ],
              },
              {
                kind: "number",
                id: "i",
                prompt: "Battery is {V} V. Current through Rs?",
                unit: "A",
                hints: ["Rs carries the full battery current. The pair splits it later.", "I = V / Rtot.", "Divide {V} by the total."],
                solution: "I = {V} / Rtot. That same current enters the parallel pair and splits.",
                expect: "V / (Rs + (Ra * Rb) / (Ra + Rb))",
                mistakes: [{ value: "V / Rs", message: "Dividing by Rs alone ignores the pair, so the current comes out high." }],
              },
              {
                kind: "number",
                id: "vp",
                prompt: "Voltage across the parallel pair?",
                unit: "V",
                hints: [
                  "The pair is the 'second resistor' in a series circuit of Rs and Rp.",
                  "Vpair = I · Rp.",
                  "Multiply the current by the pair's equivalent. It is not the full battery voltage.",
                ],
                solution: "Vpair = I·Rp = {V} · Rp / Rtot. It's the battery voltage minus the drop on Rs.",
                expect: "V * ((Ra * Rb) / (Ra + Rb)) / (Rs + (Ra * Rb) / (Ra + Rb))",
                mistakes: [
                  { value: "V", message: "The pair would see the full battery only if Rs were a wire. Rs takes a share." },
                  { value: "V * Rs / (Rs + (Ra * Rb) / (Ra + Rb))", message: "That's the voltage across Rs, not across the pair." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "boss-combo",
        title: "Boss: build the reduction",
        minutes: 18,
        summary: "Same shape, new numbers, then a bench that has to agree.",
        kind: "play",
        boss: true,
        blocks: [
          {
            type: "p",
            text: "Do the arithmetic before you wire. The bench mission uses 12 V, 100 Ω in series, and 200 Ω || 200 Ω. Your hand solution and Run should land on the same node voltage. If they don't, the diagram and the wires disagree, and the wires are what the solver believes.",
          },
        ],
        problems: [
          {
            id: "fixed-combo",
            title: "The bench circuit, on paper first",
            intro: "Rs = 100 Ω, Ra = Rb = 200 Ω, battery 12 V.",
            generate: () => ({ V: 12, Rs: 100, Ra: 200, Rb: 200 }),
            schematic: (v) => ({
              kind: "combo",
              volts: v.V!,
              resistors: [
                { label: "Rs", ohms: v.Rs! },
                { label: "Ra", ohms: v.Ra! },
                { label: "Rb", ohms: v.Rb! },
              ],
            }),
            steps: [
              {
                kind: "number",
                id: "pair",
                prompt: "Equivalent of the two 200 Ω resistors in parallel?",
                unit: "Ω",
                hints: ["Two equal resistors in parallel split in half.", "Rp = 200/2.", "100 Ω."],
                solution: "Two equal resistors: Rp = R/2 = 100 Ω. Product over sum gives the same thing.",
                expect: "(Ra * Rb) / (Ra + Rb)",
                mistakes: [
                  { value: "Ra + Rb", message: "400 Ω would be series. Parallel equal resistors come out at half of one of them." },
                  { value: "Ra", message: "One of them is 200 Ω. The pair is easier than either branch, so the equivalent is smaller." },
                ],
              },
              {
                kind: "number",
                id: "vpair",
                prompt: "Voltage across that pair, with 100 Ω in series and a 12 V battery?",
                unit: "V",
                hints: [
                  "After the reduction you have 100 Ω in series with 100 Ω. That's an even split.",
                  "Vpair = V · Rp / (Rs + Rp).",
                  "12 V split across two equal 100 Ω pieces.",
                ],
                solution: "Rtot = 200 Ω. The pair is half of that, so it gets 6 V. Current is 12/200 = 60 mA, and each 200 Ω branch takes 30 mA.",
                expect: "V * ((Ra * Rb) / (Ra + Rb)) / (Rs + (Ra * Rb) / (Ra + Rb))",
                mistakes: [
                  { value: "V", message: "12 V would mean Rs dropped nothing. The two 100 Ω pieces split it." },
                  { value: "V / 4", message: "A 3 V guess usually comes from treating all three resistors as series 100+200+200. The two 200s are in parallel." },
                ],
              },
            ],
          },
        ],
        bench: "combo",
      },
    ],
  },
  outlineChapter(5, "dividers", "Dividers", "divider", "Intro DC circuits, right after series-parallel", ["Voltage divider", "Loaded divider", "Current divider"], "Use the series and parallel results as formulas you can aim, not just compute.", [
    ["Voltage divider", "Why Vout = Vin·R2/(R1+R2), from the series current you already know.", "What a load does to that voltage, and why the unloaded formula is a special case."],
    ["Current divider", "How current splits in inverse proportion to resistance.", "A check that the branch currents still add to the total."],
    ["Boss: aim a divider", "Pick resistors for a target output from a real battery voltage.", "Say what changes when a load is attached."],
  ]),
  outlineChapter(6, "kirchhoff", "Kirchhoff and linear systems", "kvl", "DC circuits, mesh and nodal chapters. College algebra or precalc: systems of equations.", ["KVL", "KCL", "Substitution and elimination", "A first matrix"], "Two or three unknowns, written as a system, solved without guessing.", [
    ["KCL at a node", "Current in equals current out, and why that's charge conservation.", "Write one equation at a node with three branches."],
    ["KVL around a loop", "The sum of voltage rises and drops around a closed loop is zero.", "Pick a direction and keep the signs."],
    ["Two loops by elimination", "Substitution, then elimination, on a 2×2 system.", "Check the answer by putting it back into both equations."],
    ["Three unknowns, and a matrix preview", "The same elimination written as rows.", "What a matrix is doing, without pretending this is a linear-algebra course."],
    ["Boss: a two-source circuit", "Solve a circuit with two batteries.", "Report both loop currents and one node voltage."],
  ]),
  outlineChapter(7, "equivalents", "Thévenin and Norton", "thevenin", "Intro DC circuits, equivalent circuits", ["Thévenin voltage", "Thévenin resistance", "Norton current", "Source transformation"], "Replace everything the load sees with one source and one resistor.", [
    ["Voltage with the load removed", "Voc is the Thévenin voltage.", "Find it with the divider and KVL tools you already have."],
    ["Resistance with sources off", "Voltage sources become shorts, current sources become opens.", "Rth from the load's point of view."],
    ["Norton, the current twin", "IN = Vth/Rth, same R.", "When a current-source picture is the easier one."],
    ["Boss: a black box", "Measure two load points and rebuild the equivalent.", "Predict a third load without re-solving the inside."],
  ]),
  {
    id: "storage",
    number: 8,
    title: "Capacitors and the exponential",
    blurb: "A capacitor remembers voltage. The curve that gets it there is an exponential, and you already own that function from precalc.",
    college: "DC transients. Precalculus: exponential functions and logarithms.",
    topics: ["Capacitance", "τ = RC", "v(t) = V(1 − e^(−t/RC))", "Logarithms to solve for time"],
    art: "rc",
    lessons: [
      {
        id: "rc-play",
        title: "Watch one time constant",
        minutes: 12,
        summary: "A playable preview of the charging curve. The rest of this chapter is still an outline.",
        kind: "play",
        earlyAccess: true,
        blocks: [
          { type: "art", art: "rc" },
          {
            type: "p",
            text: "When you close the switch, the capacitor starts at 0 V and the resistor takes the whole battery. Current is large, so the capacitor voltage rises fast. As the capacitor catches up, less voltage is left for the resistor, so the current eases off. The math of 'rate proportional to how far you still have to go' is an exponential.",
          },
          { type: "math", tex: "v_C(t) = V_s\\left(1 - e^{-t/RC}\\right), \\qquad \\tau = RC" },
          {
            type: "p",
            text: "After one time constant, the exponent is −1, and 1 − e⁻¹ is about 0.632. The capacitor is at 63% of the battery, not halfway and not done. Halfway in time is not halfway in voltage. Logarithms undo the exponential when a lab question asks 'how long until 8 V?'",
          },
        ],
        bench: "rc",
        problems: [
          {
            id: "tau",
            title: "One time constant, by hand",
            intro: "These are the numbers the bench preset uses: 5 V, 10 kΩ, 100 µF.",
            generate: () => ({ V: 5, R: 10000, C: 100e-6 }),
            steps: [
              {
                kind: "number",
                id: "tau",
                prompt: "What is τ = RC, in seconds?",
                unit: "s",
                hints: ["Farads are not microfarads. 100 µF = 100 × 10⁻⁶ F.", "τ = R·C with both in base units.", "10000 × 0.0001."],
                solution: "100 µF = 10⁻⁴ F. τ = 10000 × 10⁻⁴ = 1 s.",
                expect: "R * C",
                mistakes: [
                  { value: "R * 100", message: "100 µF is not 100 F. Micro is 10⁻⁶, so 100 µF is 10⁻⁴ F." },
                  { value: "R / C", message: "The time constant is the product RC, in ohm-farads, which are seconds." },
                ],
              },
              {
                kind: "number",
                id: "at-tau",
                prompt: "Capacitor voltage at t = τ, starting from 0, battery 5 V.",
                unit: "V",
                hints: [
                  "Plug t/RC = 1 into the charging formula.",
                  "v = 5 (1 − e⁻¹). e⁻¹ is about 0.3679.",
                  "5 × (1 − 0.367879) ≈ 3.16 V.",
                ],
                solution: "v(τ) = 5(1 − e⁻¹) ≈ 3.16 V. About 63% of 5 V.",
                expect: "V * (1 - exp(-1))",
                mistakes: [
                  { value: "V / 2", message: "Half the battery would be a linear guess. The curve is steep at the start and flattens, and at one τ you're already past halfway, near 63%." },
                  { value: "V", message: "The capacitor only reaches the battery as t goes to infinity. One time constant is not 'done'." },
                  { value: "V * exp(-1)", message: "That's the discharge formula, or the voltage left on the resistor while charging. The capacitor has the rest: V(1 − e⁻¹)." },
                ],
              },
            ],
          },
        ],
      },
      ...outlineLessons([
        ["What a capacitor stores", "q = Cv, and why current is C dv/dt without a full calculus course.", "A derivative, in words: current is how fast the voltage is changing, scaled by C."],
        ["Discharge, and solving for time", "v = V0 e^(−t/RC).", "Take ln of both sides to get t out of the exponent."],
        ["Inductors, briefly", "An inductor remembers current. The RL curve is the same exponential with τ = L/R.", "Where the energy lives: a magnetic field, not a voltage."],
        ["Boss: how long until 8 V", "A charging problem that needs a logarithm.", "Check the answer by putting t back into the exponential."],
      ]),
    ],
  },
  {
    id: "ac",
    number: 9,
    title: "Sine waves and the unit circle",
    blurb: "AC is a point going around a circle, read off as a height. Frequency, amplitude, phase, and RMS.",
    college: "Precalculus trigonometry, then the first week of AC circuits.",
    topics: ["Unit circle", "sin and cos", "Amplitude, period, phase", "RMS"],
    art: "sine",
    lessons: [
      {
        id: "unit-circle",
        title: "The circle your sine wave comes from",
        minutes: 12,
        summary: "Drag the point. Exact values at the special angles. This is Xavier's unit-circle explorer, rebuilt for the browser.",
        kind: "play",
        earlyAccess: true,
        blocks: [
          { type: "art", art: "sine" },
          {
            type: "p",
            text: "Put a point on the unit circle at angle θ, measured from the positive x-axis. Its x-coordinate is cos θ and its y-coordinate is sin θ. Those are not two new functions to memorize. They are the coordinates of one point. A sine wave is what the y-coordinate does if θ keeps increasing at a steady rate.",
          },
        ],
        tool: "unit",
        problems: [
          {
            id: "exact",
            title: "Exact values, not decimals",
            intro: "The checker accepts √3/2 and 0.866, but the exact form is the one worth knowing.",
            generate: () => ({ one: 1 }),
            steps: [
              {
                kind: "number",
                id: "sin30",
                prompt: "sin 30°, or sin(π/6). Exact value as a decimal is fine too.",
                unit: "",
                hints: ["30° is the smaller acute angle in a 30-60-90 triangle.", "The side opposite 30° is half the hypotenuse.", "sin 30° = 1/2."],
                solution: "sin 30° = 1/2. On the circle, that's a height of 0.5.",
                expect: "1/2",
                mistakes: [
                  { value: "sqrt(3)/2", message: "That's sin 60° or cos 30°, the longer leg. 30° is the half." },
                  { value: "sqrt(2)/2", message: "That's the 45° value, where the two legs match." },
                ],
              },
              {
                kind: "number",
                id: "cos45",
                prompt: "cos 45°.",
                unit: "",
                hints: ["45° sits on the line y = x.", "Both coordinates are √2/2.", "cos 45° = √2/2."],
                solution: "cos 45° = sin 45° = √2/2 ≈ 0.7071.",
                expect: "sqrt(2)/2",
                mistakes: [{ value: "1/2", message: "1/2 is the 30° sine. At 45° the coordinates are equal, √2/2." }],
              },
            ],
          },
        ],
      },
      {
        id: "sine-wave",
        title: "From the circle to a wall outlet",
        minutes: 12,
        summary: "Amplitude, period, frequency, phase, and why RMS isn't the average.",
        kind: "play",
        earlyAccess: true,
        blocks: [
          {
            type: "p",
            text: "Let θ = ωt + φ. ω is how fast the point runs around the circle, in radians per second. Frequency f in hertz is revolutions per second, and ω = 2πf. The amplitude A is the radius, if you leave the unit circle. Phase φ is where the point was at t = 0. A US wall outlet is about 170 V peak, 60 times a second, which is 120 V RMS. RMS is the DC voltage that would heat a resistor the same amount, and for a sine it's the peak divided by √2.",
          },
          { type: "math", tex: "v(t) = A\\sin(2\\pi f t + \\varphi), \\qquad V_{\\mathrm{rms}} = \\frac{A}{\\sqrt{2}}" },
        ],
        tool: "sine",
        problems: [
          {
            id: "mains",
            title: "60 Hz, and the heating value",
            intro: "Two numbers every AC chapter assumes you can find.",
            generate: () => ({ f: 60, A: 170 }),
            steps: [
              {
                kind: "number",
                id: "period",
                prompt: "Period of a 60 Hz sine, in seconds.",
                unit: "s",
                hints: ["Frequency is cycles per second. Period is seconds per cycle.", "T = 1/f.", "1/60."],
                solution: "T = 1/60 ≈ 0.01667 s, about 16.7 ms.",
                expect: "1/60",
                mistakes: [
                  { value: "60", message: "60 is the frequency, in hertz. The period is the reciprocal." },
                  { value: "2 * pi * 60", message: "That's ω, radians per second, not the period." },
                ],
              },
              {
                kind: "number",
                id: "rms",
                prompt: "A sine peaks at 170 V. What is its RMS value?",
                unit: "V",
                hints: [
                  "RMS is not half, and not the average of the sine (that's zero).",
                  "For a sine, Vrms = A / √2.",
                  "170 / √2 ≈ 120.2 V.",
                ],
                solution: "Vrms = 170/√2 ≈ 120 V. That's the number appliances mean by '120 volts'.",
                expect: "A / sqrt(2)",
                mistakes: [
                  { value: "A / 2", message: "Half the peak is 85 V. A sine spends more of its time near the peak than a triangle wave would, and the heating value is peak/√2, about 0.707 times the peak." },
                  { value: "A", message: "The peak is not the RMS. RMS is smaller by a factor of √2." },
                  { value: "0", message: "The average of a full cycle of sine is zero, because the negative half cancels the positive half. Heat doesn't cancel. RMS squares first, so both halves count." },
                ],
              },
            ],
          },
        ],
      },
      ...outlineLessons([
        ["Phase as a head start", "Two sines of the same frequency, one shifted.", "Lead and lag on the circle, not as a new vocabulary list."],
        ["Average, peak, and peak-to-peak", "Why the average of a household sine is zero and that isn't a problem.", "Peak-to-peak is twice the amplitude."],
        ["Boss: read a scope", "A plotted sine with axis scales.", "Report amplitude, frequency, phase, and RMS."],
      ]),
    ],
  },
  {
    id: "phasors",
    number: 10,
    title: "Phasors and impedance",
    blurb: "Complex numbers, used as arrows. Rectangular, polar, De Moivre, then what a capacitor does to a sine.",
    college: "Precalculus or college algebra: complex numbers. AC circuits: impedance.",
    topics: ["Rectangular and polar form", "Euler and De Moivre", "Impedance", "Series AC"],
    art: "phasor",
    lessons: [
      {
        id: "convert",
        title: "Rectangular, polar, and the four names",
        minutes: 12,
        summary: "x = r cos θ, y = r sin θ, and the negative-r spellings of the same point.",
        kind: "play",
        earlyAccess: true,
        blocks: [
          { type: "art", art: "phasor" },
          {
            type: "p",
            text: "A phasor is a snapshot of a sine: a length (the amplitude) and an angle (the phase). Rectangular form a + bi is the same arrow written as 'so far east, so far north'. The converter and the practice below follow the unit-circle tool: r = √(x²+y²), and θ = atan2(y, x) so the quadrant is part of the answer, not an afterthought.",
          },
          { type: "math", tex: "x = r\\cos\\theta, \\quad y = r\\sin\\theta, \\quad r = \\sqrt{x^2+y^2}" },
        ],
        tool: "convert",
        problems: [
          {
            id: "to-polar",
            title: "A point in the second quadrant",
            intro: "The reference angle is not the whole story. The quadrant picks the sign.",
            generate: () => ({ x: -3, y: 4 }),
            steps: [
              {
                kind: "number",
                id: "r",
                prompt: "The point (−3, 4). What is r?",
                unit: "",
                hints: ["r is the distance from the origin, always taken positive here.", "r = √(x² + y²).", "√(9+16) = √25."],
                solution: "r = √(3² + 4²) = 5. The signs don't survive the squares.",
                expect: "sqrt(x^2 + y^2)",
                mistakes: [
                  { value: "x + y", message: "Adding the coordinates isn't a distance. Distance uses the squares, then a root." },
                  { value: "sqrt(x^2 - y^2)", message: "Both squares are added. A minus inside the root is a different curve." },
                ],
              },
              {
                kind: "number",
                id: "deg",
                prompt: "Smallest positive angle, in degrees. The point is left and up.",
                unit: "deg",
                hints: [
                  "The reference angle from the negative x-axis: tan⁻¹(4/3) ≈ 53.13°, and you're in quadrant II.",
                  "θ = 180° − tan⁻¹(|y/x|).",
                  "About 126.87°.",
                ],
                solution: "atan2(4, −3) ≈ 126.87°. Using tan⁻¹(4/3) alone lands you in quadrant I, at 53°, which is a different point.",
                expect: "180 - atan(abs(y/x)) * 180 / pi",
                mistakes: [
                  { value: "atan(y/x) * 180 / pi", message: "tan⁻¹(y/x) with a negative x still returns a negative or first-quadrant angle on most calculators, because it only sees the ratio −4/3. You're in quadrant II, so add 180° to the signed result, or use atan2." },
                  { value: "atan(abs(y/x)) * 180 / pi", message: "That's the reference angle, about 53°. The point is in quadrant II, so the polar angle is 180° minus that." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "demoivre",
        title: "De Moivre: powers and roots",
        minutes: 12,
        summary: "Multiply the angle by n. The n-th roots are equally spaced on a circle.",
        kind: "play",
        earlyAccess: true,
        blocks: [
          {
            type: "p",
            text: "In polar form, multiplying complex numbers adds the angles and multiplies the lengths. Raising to the n-th power is the same move n times: r becomes rⁿ and θ becomes nθ. That's De Moivre. The n-th roots undo it, and there are n of them, because adding 360° before you divide by n gives a different angle.",
          },
          { type: "math", tex: "\\left[r(\\cos\\theta + i\\sin\\theta)\\right]^n = r^n\\left(\\cos(n\\theta) + i\\sin(n\\theta)\\right)" },
        ],
        tool: "demoivre",
        problems: [
          {
            id: "one-plus-i",
            title: "(1 + i)⁴",
            intro: "Polar form makes this a one-liner. Rectangular multiplication is a mess of the same fact.",
            generate: () => ({ re: 1, im: 1, n: 4 }),
            steps: [
              {
                kind: "number",
                id: "real",
                prompt: "Real part of (1 + i)⁴.",
                unit: "",
                hints: [
                  "1 + i has r = √2 and θ = 45°. Raising to the 4th multiplies the angle by 4.",
                  "r⁴ = (√2)⁴ = 4, and 4×45° = 180°, which is the negative real axis.",
                  "The number is −4 + 0i.",
                ],
                solution: "(√2)⁴ at 180° is −4. The imaginary part is 0.",
                expect: "-4",
                mistakes: [
                  { value: "4", message: "The length is 4, but the angle is 180°, so the real part is negative." },
                  { value: "0", message: "0 would be the imaginary part. 180° lands on the real axis, at −4." },
                  { value: "-2", message: "That's a common stop after squaring 1+i once and losing a factor. (1+i)² = 2i, and (2i)² = −4." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "curves",
        title: "Polar curves, for the shape of r(θ)",
        minutes: 8,
        summary: "Roses, cardioids, and a spiral. Useful for precalc, and for seeing r as a function.",
        kind: "play",
        earlyAccess: true,
        tool: "graph",
        blocks: [
          {
            type: "p",
            text: "These curves are the grapher from the same explorer: r as a function of θ, drawn by x = r cos θ and y = r sin θ. A cardioid and a rose aren't circuit elements. They're practice at letting the radius change with the angle, which is the skill a phasor diagram grows out of.",
          },
        ],
        problems: [
          {
            id: "cardioid",
            title: "Read one point off a cardioid",
            intro: "r = 1.5 (1 − cos θ). You can check it against the grapher.",
            generate: () => ({ amp: 1.5 }),
            steps: [
              {
                kind: "number",
                id: "r180",
                prompt: "What is r at θ = 180°?",
                unit: "",
                hints: ["cos 180° is −1.", "1 − (−1) = 2.", "1.5 × 2 = 3."],
                solution: "cos 180° = −1, so r = 1.5 × (1 − (−1)) = 3. That's the far left of the heart, the long way from the origin.",
                expect: "amp * 2",
                mistakes: [
                  { value: "0", message: "That's θ = 0, where cos is +1 and the cardioid pinches at the origin. 180° is the opposite side." },
                  { value: "amp", message: "1.5 would be if the parenthesis were 1. At 180° it is 2." },
                ],
              },
            ],
          },
        ],
      },
      ...outlineLessons([
        ["Impedance", "A resistor is R. A capacitor is 1/(jωC). An inductor is jωL.", "Why j means a 90° rotation, tied to the derivative of a sine."],
        ["Series RC in AC", "Add impedances as complex numbers.", "Magnitude is the amplitude ratio. Angle is the phase between voltage and current."],
        ["Boss: one series impedance", "A resistor and a capacitor at a stated frequency.", "Current amplitude and phase, from a source voltage."],
      ]),
    ],
  },
  outlineChapter(
    11,
    "preview",
    "Calculus preview and devices",
    "devices",
    "Calculus I, then electronics: diodes, transistors, op-amps, digital logic",
    ["i = C dv/dt", "Diodes", "Transistors as switches", "Op-amps", "Boolean logic"],
    "A look ahead, after the algebra and trig are doing real work. Not a replacement for those courses.",
    [
      ["Rates, in words", "i = C dv/dt means current is capacitance times how fast voltage is changing.", "The matching inductor law, v = L di/dt."],
      ["Diodes", "One-way parts, and the 0.7 V sketch versus the exponential shockley curve.", "What the LED on the bench was approximating."],
      ["Transistors and op-amps", "A switch with a control pin. An op-amp as a very high-gain difference.", "The golden rules, and where they fail."],
      ["A little digital logic", "AND, OR, NOT, and why boolean algebra is a circuit.", "A truth table for a small gate network."],
    ],
  ),
  electricChapter,
  magneticChapter,
  faradayChapter,
];

function outlineLessons(items: [string, string, string][]): Lesson[] {
  return items.map((item, i) => ({
    id: `outline-${i + 1}`,
    title: item[0],
    minutes: 0,
    summary: item[1],
    kind: "outline" as const,
    objectives: [item[1], item[2]],
  }));
}

function outlineChapter(
  number: number,
  id: string,
  title: string,
  art: Chapter["art"],
  college: string,
  topics: string[],
  blurb: string,
  lessons: [string, string, string][],
): Chapter {
  return {
    id,
    number,
    title,
    blurb,
    college,
    topics,
    art,
    lessons: outlineLessons(lessons),
  };
}

export function lessonKey(chapterId: string, lessonId: string): string {
  return `${chapterId}/${lessonId}`;
}

export function findLesson(chapterId: string, lessonId: string): { chapter: Chapter; lesson: Lesson } | null {
  const chapter = CHAPTERS.find((c) => c.id === chapterId);
  const lesson = chapter?.lessons.find((l) => l.id === lessonId);
  if (!chapter || !lesson) return null;
  return { chapter, lesson };
}

/** Why a locked lesson is locked. Chapter order is still the CHAPTERS array. */
export function lockHint(chapter: Chapter, lesson: Lesson, done: string[]): string {
  if (chapter.number > 1) {
    const previous = [...CHAPTERS].reverse().find((item) => item.number < chapter.number && item.lessons.some((entry) => entry.boss));
    const boss = previous?.lessons.find((entry) => entry.boss);
    if (previous && boss && !done.includes(lessonKey(previous.id, boss.id))) {
      return `Clear “${boss.title}” in chapter ${previous.number} first`;
    }
  }
  const index = chapter.lessons.findIndex((entry) => entry.id === lesson.id);
  for (let i = 0; i < index; i++) {
    const prev = chapter.lessons[i]!;
    if (prev.kind === "outline") continue;
    if (!done.includes(lessonKey(chapter.id, prev.id))) return `Finish “${prev.title}” first`;
  }
  return "Locked";
}

export function isLessonOpen(chapter: Chapter, lesson: Lesson, done: string[]): boolean {
  if (emPreviewUnlocks(chapter.id)) return true;
  if (lesson.kind === "outline" || lesson.earlyAccess) return true;
  if (chapter.number > 1) {
    const previous = [...CHAPTERS].reverse().find((c) => c.number < chapter.number && c.lessons.some((l) => l.boss));
    const boss = previous?.lessons.find((l) => l.boss);
    if (previous && boss && !done.includes(lessonKey(previous.id, boss.id))) return false;
  }
  const index = chapter.lessons.findIndex((l) => l.id === lesson.id);
  for (let i = 0; i < index; i++) {
    const prev = chapter.lessons[i]!;
    if (prev.kind === "outline") continue;
    if (!done.includes(lessonKey(chapter.id, prev.id))) return false;
  }
  return true;
}

export function playableLessons(): { chapter: Chapter; lesson: Lesson }[] {
  return CHAPTERS.flatMap((chapter) => chapter.lessons.filter((l) => l.kind === "play").map((lesson) => ({ chapter, lesson })));
}
