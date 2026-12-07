import type { Rng } from "../../lib/rng";
import type { Chapter, Problem } from "../types";

const LORENTZ = "(q * 1e-6) * v * B";
const LORENTZ_ANG = "(q * 1e-6) * v * B * sin(theta * pi / 180)";
const WIRE_F = "I * len * B";
const WIRE_F_ANG = "I * len * B * sin(theta * pi / 180)";
const WIRE_B = "2e-7 * I / r";

function lorentzLesson(): Chapter["lessons"][number] {
  const perpendicular: Problem = {
    id: "perpendicular-charge",
    title: "Guided: straight across the field",
    intro: "The angle between the velocity and the field is 90°. Sine of that is 1, so it drops out. The micro prefix does not.",
    generate: (rng: Rng) => ({
      q: rng.pick([2, 4, 5, 10]),
      v: rng.pick([200, 400, 500]),
      B: rng.pick([0.1, 0.2, 0.4, 0.5]),
    }),
    steps: [
      {
        kind: "number",
        id: "force",
        prompt: "A {q} µC charge moves at {v} m/s perpendicular to a {B} T field. Magnitude of the force?",
        unit: "N",
        hints: [
          "The force is charge times speed times field, when the motion is square to the field. The charge is still in microcoulombs.",
          "F = |q| v B.",
          "({q}×10⁻⁶) × {v} × {B}.",
        ],
        solution: "F = |q|vB = ({q}×10⁻⁶)({v})({B}) newtons. The force is sideways: perpendicular to the velocity and to the field. It turns the charge. It does not speed it up.",
        expect: LORENTZ,
        mistakes: [
          { value: "q * v * B", message: "The charge is in microcoulombs. Without the 10⁻⁶ the force is a million times too big." },
          { value: "(q * 1e-6) * v / B", message: "The field is multiplied, not divided. A stronger field pushes harder." },
          { value: "(q * 1e-6) * v * B * B", message: "The field shows up once. Squaring it is the electric inverse-square habit, and it doesn't belong here." },
        ],
      },
      {
        kind: "number",
        id: "faster",
        prompt: "The speed doubles. The field and the charge stay. The new force is the old force times what number?",
        unit: "",
        hints: [
          "Look at where v sits in F = qvB. It is not squared.",
          "Doubling v doubles F.",
          "Speed appears once, so the force scales the same way the speed does.",
        ],
        solution: "F is proportional to v, not to v². Double the speed, double the force. This is a different dependence from Coulomb's law, where the squared quantity was the distance.",
        expect: "2",
        mistakes: [
          { value: "4", message: "4 would be right if speed were squared, the way distance is squared in Coulomb's law. Here speed appears once." },
          { value: "1/2", message: "Faster means a harder sideways push, not a weaker one." },
        ],
      },
    ],
  };

  const angled: Problem = {
    id: "angled-charge",
    title: "Guided: only the perpendicular piece pushes",
    intro: "The angle is between the velocity and the field. The parallel piece of the velocity does nothing.",
    generate: (rng: Rng) => ({
      q: rng.pick([4, 5, 8]),
      v: rng.pick([200, 500]),
      B: rng.pick([0.2, 0.4, 0.5]),
      theta: rng.pick([30, 60]),
    }),
    steps: [
      {
        kind: "choice",
        id: "parallel",
        prompt: "A charge moves exactly along the field, so the angle is 0°. The magnetic force is…",
        choices: [
          { id: "zero", label: "Zero. There is no perpendicular piece of velocity" },
          { id: "full", label: "qvB. The angle doesn't matter" },
          { id: "electric", label: "kq/r². A magnetic field is really an electric field" },
        ],
        correct: "zero",
        hints: [
          "sin 0° is 0. The formula has that sine in it.",
          "Motion parallel to B feels no magnetic force.",
          "The force is zero.",
        ],
        solution: "F = |q|vB sin θ, and sin 0° = 0. Charges coast along a magnetic field. They only get turned when they try to cross it.",
        wrong: {
          full: "qvB is the force at 90°. At 0° the sine kills it.",
          electric: "A magnetic field does not pull a resting charge at all. No velocity, no magnetic force. It is a different field.",
        },
      },
      {
        kind: "number",
        id: "force",
        prompt: "{q} µC at {v} m/s, field {B} T, angle {theta}° between velocity and field. Magnitude of the force?",
        unit: "N",
        hints: [
          "Take the perpendicular piece of the velocity, which means a factor of sin θ.",
          "F = |q| v B sin θ.",
          "({q}×10⁻⁶) × {v} × {B} × sin({theta}°).",
        ],
        solution: "F = |q|vB sin({theta}°). At 30° that's half of the perpendicular force. At 60° it's √3/2 of it.",
        expect: LORENTZ_ANG,
        mistakes: [
          { value: "(q * 1e-6) * v * B", message: "That's the 90° force. This angle isn't 90°, so multiply by sin of the angle." },
          { value: "(q * 1e-6) * v * B * cos(theta * pi / 180)", message: "Cosine is the parallel piece, and the parallel piece doesn't get pushed. The force uses sine." },
          { value: "q * v * B * sin(theta * pi / 180)", message: "The sine is right. The micro prefix on the charge is still missing." },
        ],
      },
    ],
  };

  const yours: Problem = {
    id: "yours-lorentz",
    title: "Your turn: one sideways push",
    intro: "Perpendicular motion. One number.",
    generate: (rng: Rng) => ({
      q: rng.pick([2, 5, 8]),
      v: rng.pick([250, 400, 800]),
      B: rng.pick([0.05, 0.1, 0.25]),
    }),
    steps: [
      {
        kind: "number",
        id: "force",
        prompt: "{q} µC moves at {v} m/s across a {B} T field, square to it. Force?",
        unit: "N",
        hints: [
          "θ = 90°, so sine is 1.",
          "F = |q| v B, charge in coulombs.",
          "({q}×10⁻⁶) × {v} × {B}.",
        ],
        solution: "F = ({q}×10⁻⁶)({v})({B}) N.",
        expect: LORENTZ,
        mistakes: [
          { value: "q * v * B", message: "Microcoulombs are not coulombs." },
          { value: "(q * 1e-6) * v / B", message: "Divide is the wrong rearrangement. The field multiplies." },
          { value: "(q * 1e-3) * v * B", message: "That's milli, 10⁻³. These charges are micro, 10⁻⁶." },
        ],
      },
    ],
  };

  return {
    id: "lorentz",
    title: "A moving charge gets shoved sideways",
    minutes: 16,
    summary: "F = |q|vB sin θ. The push is perpendicular to both the velocity and the field.",
    kind: "play",
    blocks: [
      { type: "art", art: "bfield" },
      {
        type: "p",
        text: "A still charge feels an electric field and feels nothing from a magnetic field. Give the charge a velocity and a magnetic field can push it, but only sideways. The force is perpendicular to the velocity, so it changes direction and not speed. That is why a charge in a uniform magnetic field moves in a circle or a helix instead of speeding up.",
      },
      { type: "math", tex: "F = |q|\\,v\\,B\\,\\sin\\theta" },
      {
        type: "p",
        text: "θ is the angle between the velocity and the field, not a compass heading you invent. At 90° the force is qvB. At 0° it is zero. For a positive charge, point the fingers of your right hand along the velocity and curl them toward the field. Your thumb is the force. A negative charge is pushed the opposite way. The rule is a memory aid for a cross product. The magnitude formula is the part the problems grade.",
      },
      {
        type: "callout",
        title: "Math pit stop: the sine of the angle between two arrows",
        text: "sin 0° = 0, sin 90° = 1, sin 30° = 1/2, sin 60° = √3/2. You want the piece of the velocity that is square to the field, and that piece is v sin θ. Cosine would hand you the parallel piece, which the magnetic field ignores.",
      },
    ],
    problems: [perpendicular, angled, yours],
  };
}

function wireForceLesson(): Chapter["lessons"][number] {
  const straight: Problem = {
    id: "perpendicular-wire",
    title: "Guided: a wire is a parade of charges",
    intro: "Current across a field. Every moving charge in the wire feels the sideways push, and the wire feels the sum.",
    generate: (rng: Rng) => ({
      I: rng.pick([1, 2, 4, 5]),
      len: rng.pick([0.1, 0.2, 0.5, 0.8]),
      B: rng.pick([0.02, 0.05, 0.1, 0.2]),
    }),
    steps: [
      {
        kind: "number",
        id: "force",
        prompt: "A wire carries {I} A across a {B} T field. The length sitting in the field is {len} m, and the current is perpendicular to the field. Force on the wire?",
        unit: "N",
        hints: [
          "Same sideways push, written with current instead of one charge's qv. Current already counts the charges per second.",
          "F = I L B when the current is square to the field.",
          "Multiply {I} × {len} × {B}.",
        ],
        solution: "F = ILB = {I} × {len} × {B} newtons. A speaker coil and a simple motor are this force, arranged so the wire keeps getting pushed the same way around a circle.",
        expect: WIRE_F,
        mistakes: [
          { value: "I * B", message: "That leaves out the length. A longer wire in the same field carries more moving charges, so the total force grows with L." },
          { value: "I * len / B", message: "A stronger field means a stronger force. B is multiplied, not divided." },
          { value: "I + len + B", message: "Amps, meters, and tesla don't add. The force is their product." },
        ],
      },
      {
        kind: "number",
        id: "double-i",
        prompt: "The current doubles. Length and field stay. The force is multiplied by what?",
        unit: "",
        hints: ["I appears once.", "The force is proportional to the current.", "Doubling the current multiplies the force by the same doubling."],
        solution: "F is proportional to I. Doubling the current doubles the force. It does not square, the way doubling a point charge's distance squares in Coulomb's law.",
        expect: "2",
        mistakes: [
          { value: "4", message: "Current is not squared in F = ILB. The factor is 2." },
          { value: "1/2", message: "More current, more force." },
        ],
      },
    ],
  };

  const angled: Problem = {
    id: "angled-wire",
    title: "Guided: a wire that isn't square to the field",
    intro: "Only the perpendicular piece of the current is pushed. Same sine as the moving charge.",
    generate: (rng: Rng) => ({
      I: rng.pick([2, 3, 5]),
      len: rng.pick([0.2, 0.4, 0.5]),
      B: rng.pick([0.05, 0.1, 0.2]),
      theta: rng.pick([30, 60]),
    }),
    steps: [
      {
        kind: "number",
        id: "force",
        prompt: "{I} A through {len} m of wire, field {B} T, angle {theta}° between the current and the field. Force?",
        unit: "N",
        hints: [
          "sin θ keeps the perpendicular piece.",
          "F = I L B sin θ.",
          "{I} × {len} × {B} × sin({theta}°).",
        ],
        solution: "F = ILB sin({theta}°). At 0° the wire would feel nothing. At 90° the sine is 1 and you get the full ILB.",
        expect: WIRE_F_ANG,
        mistakes: [
          { value: "I * len * B", message: "That's the perpendicular force. This wire is at an angle, so include sin θ." },
          { value: "I * len * B * cos(theta * pi / 180)", message: "Cosine keeps the parallel piece, and the parallel piece feels no magnetic force." },
          { value: "I * B * sin(theta * pi / 180)", message: "The length dropped out. Every meter of wire in the field adds to the force." },
        ],
      },
    ],
  };

  const yours: Problem = {
    id: "yours-wire",
    title: "Your turn: turn the wire",
    intro: "First the wire lies along the field. Then you swing it square.",
    generate: (rng: Rng) => ({
      I: rng.pick([1, 2, 4]),
      len: rng.pick([0.25, 0.4, 0.5]),
      B: rng.pick([0.04, 0.08, 0.1]),
    }),
    steps: [
      {
        kind: "number",
        id: "along",
        prompt: "The wire runs parallel to the {B} T field, current {I} A, length {len} m. Force?",
        unit: "N",
        hints: ["Parallel means the current and the field point the same way.", "The sine of a flat angle contributes nothing.", "Enter the force the formula gives when that sine contributes nothing."],
        solution: "F = ILB sin 0° = 0. A wire along the field is not a motor. You have to cross the field.",
        expect: "0",
        mistakes: [
          { value: "I * len * B", message: "That's the force after you turn the wire to 90°. Parallel to the field, the sine is zero." },
          { value: "I * B", message: "Even the shortened product isn't the parallel case. The force is zero." },
        ],
      },
      {
        kind: "number",
        id: "across",
        prompt: "You turn that same wire so the current is perpendicular to the field. Force now?",
        unit: "N",
        hints: ["sin 90° = 1.", "F = I L B.", "{I} × {len} × {B}."],
        solution: "F = {I} × {len} × {B} N. Turning the wire switched the force on. That quarter-turn is the whole difference between a dead wire and a motor.",
        expect: WIRE_F,
        mistakes: [
          { value: "0", message: "That was the parallel answer. The wire is across the field now." },
          { value: "I * B", message: "Length still matters." },
          { value: "I * len / B", message: "The field multiplies." },
        ],
      },
    ],
  };

  return {
    id: "wire-force",
    title: "The same push, on a whole wire",
    minutes: 14,
    summary: "F = ILB sin θ. A current is a parade of the charges you just pushed.",
    kind: "play",
    blocks: [
      { type: "art", art: "wire" },
      {
        type: "p",
        text: "A current is many charges drifting together. Each one feels qvB sin θ. Add them up and the qv's become the current, and the crowd's length becomes L. The wire, the thing you can hold, feels F = ILB sin θ. That is the force in a motor, a meter movement, and a speaker coil.",
      },
      { type: "math", tex: "F = I\\,L\\,B\\,\\sin\\theta" },
      {
        type: "p",
        text: "θ is between the current and the field. A wire parallel to the field feels nothing. A wire square to the field feels ILB. The direction follows the same right-hand idea: fingers along the current, curl toward the field, thumb is the force. Reverse the current and the force reverses. That reversal, timed right, is how a motor keeps turning.",
      },
    ],
    problems: [straight, angled, yours],
  };
}

function longWireLesson(): Chapter["lessons"][number] {
  const field: Problem = {
    id: "wire-field",
    title: "Guided: circles around a straight wire",
    intro: "A long straight wire's field is the one piece of the Biot–Savart law worth memorizing. It falls as 1/r, not 1/r².",
    generate: (rng: Rng) => ({
      I: rng.pick([2, 4, 5, 10]),
      r: rng.pick([0.01, 0.02, 0.04, 0.05, 0.1]),
    }),
    steps: [
      {
        kind: "number",
        id: "const",
        prompt: "μ₀ / (2π) is the constant in front of I/r. μ₀ = 4π×10⁻⁷. What is μ₀/(2π)?",
        unit: "",
        hints: [
          "The π in μ₀ and the π around the wire cancel. What remains is two times a small power of ten.",
          "Divide μ₀ by 2π. The π cancels and the 4 in front becomes a 2.",
          "Write 2, then e, then a negative exponent of 7.",
        ],
        solution: "μ₀/(2π) = 2.00×10⁻⁷ T·m/A. The π in μ₀ and the π in the circle around the wire cancel. That's why the working formula is so short.",
        expect: "2e-7",
        mistakes: [
          { value: "2e7", message: "The exponent's sign flipped. This constant is small, 2×10⁻⁷, because tesla are a big unit next to a household current." },
          { value: "4 * pi * 1e-7", message: "That's μ₀ itself. Divide by 2π. The π cancels and the 4 becomes a 2." },
          { value: "2e-6", message: "Close decade. 4/2 is 2, and 10⁻⁷ stays 10⁻⁷. The constant is 2×10⁻⁷, not 2×10⁻⁶." },
        ],
      },
      {
        kind: "number",
        id: "b",
        prompt: "The wire carries {I} A. How strong is the field {r} m from the center of the wire?",
        unit: "T",
        hints: [
          "B = (2×10⁻⁷) × I / r. One power of r, in the denominator.",
          "Multiply 2e-7 by the current and divide by the distance in meters.",
          "2e-7 × {I} / {r}.",
        ],
        solution: "B = (2×10⁻⁷)({I})/{r} tesla. The direction is a circle around the wire: thumb along the current, fingers curl with the field. The picture in this lesson draws those circles.",
        expect: WIRE_B,
        mistakes: [
          { value: "2e-7 * I / r^2", message: "That's the electric habit, inverse-square. A long wire's field spreads out around a cylinder, so it falls as 1/r, not 1/r²." },
          { value: "2e-7 * I * r", message: "Farther from the wire is weaker, not stronger. r is in the denominator." },
          { value: "2e-7 * I / (r * 100)", message: "If the distance was entered in centimeters by mistake, the field shrinks a hundredfold. The problem already gave meters." },
        ],
      },
    ],
  };

  const scale: Problem = {
    id: "wire-scale",
    title: "Guided: step back from the wire",
    intro: "This is the place the electric inverse-square reflex will lie to you.",
    generate: (rng: Rng) => ({
      I: rng.pick([5, 8, 10]),
      r: rng.pick([0.02, 0.04, 0.05]),
    }),
    steps: [
      {
        kind: "number",
        id: "b",
        prompt: "Field {r} m from a long wire carrying {I} A.",
        unit: "T",
        hints: ["B = (2×10⁻⁷) I / r.", "One power of distance.", "2e-7 × {I} / {r}."],
        solution: "B = (2×10⁻⁷)({I})/{r} T.",
        expect: WIRE_B,
        mistakes: [
          { value: "2e-7 * I / r^2", message: "Inverse-square is the point charge. This is a long wire." },
          { value: "2e-7 * I", message: "The distance still has to get into the denominator." },
        ],
      },
      {
        kind: "number",
        id: "factor",
        prompt: "You move to twice the distance. The new field is the old field multiplied by what?",
        unit: "",
        hints: [
          "B is proportional to 1/r. Not 1/r².",
          "Double r, half B.",
          "Doubling the distance halves a field that falls as one over r.",
        ],
        solution: "Twice as far, half the field. A point charge's electric field would have quartered. Don't spend the electric reflex here.",
        expect: "1/2",
        mistakes: [
          { value: "1/4", message: "1/4 is the electric inverse-square factor. A long wire's field is 1/r, so doubling the distance halves the field." },
          { value: "2", message: "Stepping back weakens the field. The factor is less than 1." },
          { value: "4", message: "Neither the direction nor the square. It's a half." },
        ],
      },
    ],
  };

  const yours: Problem = {
    id: "yours-wire-field",
    title: "Your turn: one distance",
    intro: "Constant, current, distance. In that order, in your head.",
    generate: (rng: Rng) => ({
      I: rng.pick([1, 3, 6]),
      r: rng.pick([0.02, 0.05, 0.1]),
    }),
    steps: [
      {
        kind: "number",
        id: "b",
        prompt: "{I} A in a long straight wire. Field at {r} m.",
        unit: "T",
        hints: ["2×10⁻⁷ times I over r.", "B = (2e-7) I / r.", "2e-7 × {I} / {r}."],
        solution: "B = (2×10⁻⁷)({I})/{r} T.",
        expect: WIRE_B,
        mistakes: [
          { value: "2e-7 * I / r^2", message: "Don't square the distance. Long-wire field is 1/r." },
          { value: "2e7 * I / r", message: "The constant is 2×10⁻⁷, not 2×10⁷. The sign on the exponent is the whole ballgame." },
          { value: "4 * pi * 1e-7 * I / r", message: "That's μ₀ I / r, missing the 2π. Use 2×10⁻⁷, which is μ₀ already divided by 2π." },
        ],
      },
    ],
  };

  return {
    id: "long-wire",
    title: "Circles around a straight wire",
    minutes: 16,
    summary: "B = μ₀ I / (2πr) = (2×10⁻⁷) I/r. Thumb along the current, fingers along the field.",
    kind: "play",
    viz: "wire",
    blocks: [
      { type: "art", art: "wire" },
      {
        type: "p",
        text: "Every current makes a magnetic field. For a long straight wire the field is circles, centered on the wire. Point your right thumb along the current and your fingers curl the way the field goes. The strength is μ₀ I / (2πr). μ₀ is 4π×10⁻⁷, so μ₀/(2π) is exactly 2×10⁻⁷. The working formula is B = (2×10⁻⁷) I/r.",
      },
      { type: "math", tex: "B = \\dfrac{\\mu_0 I}{2\\pi r} = \\left(2\\times 10^{-7}\\right)\\dfrac{I}{r}" },
      {
        type: "p",
        text: "This is the useful special case of the Biot–Savart law, which in general is an integral over every scrap of wire. You don't need that integral to use a straight wire, a loop, or a coil. Notice the shape: 1/r, not 1/r². The field of a point charge had a square because it spread over a sphere. This one spreads over a cylinder. Drag the probe in the picture and watch the readout fall off slowly.",
      },
      {
        type: "callout",
        title: "Math pit stop: scientific notation, again",
        text: "2×10⁻⁷ is 0.0000002. Type 2e-7. A minus on the exponent that you didn't mean turns a tiny field into a huge one, or the reverse. Household currents a few centimeters away make fields of tens of microtesla. Earth's field is about 50 µT, which is 5×10⁻⁵ T. You'll compare against that in the boss.",
      },
    ],
    problems: [field, scale, yours],
  };
}

function solenoidLesson(): Chapter["lessons"][number] {
  const inside: Problem = {
    id: "solenoid-field",
    title: "Guided: the field inside a long coil",
    intro: "n is turns per meter, not the total number of turns. A tight coil beats a loose one.",
    generate: (rng: Rng) => ({
      n: rng.pick([200, 500, 1000, 2000]),
      I: rng.pick([0.5, 1, 2, 4]),
    }),
    steps: [
      {
        kind: "number",
        id: "b",
        prompt: "A long solenoid has {n} turns per meter and carries {I} A. Field inside?",
        unit: "T",
        hints: [
          "Inside a long coil the field is nearly uniform, and nearly zero outside. The formula is short.",
          "B = μ₀ n I, with μ₀ = 4π×10⁻⁷.",
          "4π×10⁻⁷ × {n} × {I}.",
        ],
        solution: "B = μ₀ n I = (4π×10⁻⁷)({n})({I}) tesla, along the axis. Outside, the loops' fields cancel and you're left with almost nothing. That's why a coil can hide a strong field in a small space.",
        expect: "4 * pi * 1e-7 * n * I",
        mistakes: [
          { value: "4 * pi * 1e-7 * n * n * I", message: "n² shows up in the inductance, not in the field. The field inside is μ₀ n I, one factor of n." },
          { value: "2e-7 * I / n", message: "That's a mangled wire formula. A solenoid is not 'a wire, and n is the distance.' Use μ₀ n I." },
          { value: "n * I", message: "n times I is turns per meter times amps, not tesla. μ₀ has to come along." },
        ],
      },
    ],
  };

  const inductance: Problem = {
    id: "solenoid-l",
    title: "Guided: why inductance grows with n squared",
    intro: "Inductance says how much flux-linkage you get per amp. The field grows with n, and n turns collect that field. Two factors.",
    generate: (rng: Rng) => ({
      n: rng.pick([500, 1000, 2000]),
      areaCm: rng.pick([2, 4, 5]),
      lengthCm: rng.pick([10, 20]),
    }),
    steps: [
      {
        kind: "number",
        id: "area",
        prompt: "The coil's cross section is {areaCm} cm². Area in square meters?",
        unit: "",
        hints: ["A square centimeter is a ten-thousandth of a square meter.", "Move the square-centimeter count four decimal places smaller.", "Multiply that count by ten to the minus four."],
        solution: "{areaCm} cm² = {areaCm}×10⁻⁴ m².",
        expect: "areaCm * 1e-4",
        mistakes: [
          { value: "areaCm / 100", message: "That's the length conversion. Area uses 10⁻⁴." },
          { value: "areaCm", message: "Square centimeters are not square meters." },
        ],
      },
      {
        kind: "choice",
        id: "why-square",
        prompt: "Why does L depend on n², not on n?",
        choices: [
          { id: "twice", label: "The field grows with n, and n turns each collect that field" },
          { id: "wire", label: "Because the wire's field was 1/r², and two squares make n²" },
          { id: "typo", label: "It doesn't. The square is only in the electric field" },
        ],
        correct: "twice",
        hints: [
          "One n makes a stronger field. A second n counts how many turns are bathed in that field.",
          "Flux linkage is (turns) times (field) times (area), and the field already has a turns-per-meter in it.",
          "Both factors carry an n.",
        ],
        solution: "B = μ₀ n I, so the field knows about n. The flux through one turn is B times area. The coil has n turns per meter, over its whole length, so the linkage knows about n again. Product: n².",
        wrong: {
          wire: "The long-wire field is 1/r, and it isn't where this square comes from. The square is 'field times number of turns.'",
          typo: "The square is real. Leave it off and a 1000-turn coil looks a thousand times less inductive than it is.",
        },
      },
      {
        kind: "number",
        id: "l",
        prompt: "n = {n} per meter, area {areaCm} cm², length {lengthCm} cm. Inductance? Use L = μ₀ n² A ℓ.",
        unit: "H",
        hints: [
          "Length in centimeters becomes meters by dividing by 100. Area uses 10⁻⁴. Then n is squared.",
          "L = μ₀ n² A ℓ.",
          "(4π×10⁻⁷) × {n}² × (area in m²) × (length in m).",
        ],
        solution: "L = μ₀ n² A ℓ. Square the turns per meter, convert both lengths, then multiply by μ₀. The henry is a big unit. A small coil comes out in microhenries or millihenries, and that is fine.",
        expect: "4 * pi * 1e-7 * n^2 * (areaCm * 1e-4) * (lengthCm / 100)",
        mistakes: [
          { value: "4 * pi * 1e-7 * n * (areaCm * 1e-4) * (lengthCm / 100)", message: "That's one factor of n, which would be right for the field. Inductance has n²." },
          { value: "4 * pi * 1e-7 * n^2 * areaCm * lengthCm", message: "The centimeters never got converted. Area needs ×10⁻⁴ and length needs /100." },
          { value: "n^2 * (areaCm * 1e-4) * (lengthCm / 100)", message: "The geometry is right and μ₀ is missing. Without it the number is not in henries." },
        ],
      },
    ],
  };

  const yours: Problem = {
    id: "yours-solenoid",
    title: "Your turn: field in the bore",
    intro: "Just the field. Turns per meter, current, μ₀.",
    generate: (rng: Rng) => ({
      n: rng.pick([400, 800, 1500]),
      I: rng.pick([0.25, 0.5, 1.5, 3]),
    }),
    steps: [
      {
        kind: "number",
        id: "b",
        prompt: "{n} turns per meter, {I} A. Field inside the solenoid?",
        unit: "T",
        hints: ["B = μ₀ n I.", "μ₀ = 4π×10⁻⁷.", "(4π×10⁻⁷) × {n} × {I}."],
        solution: "B = (4π×10⁻⁷)({n})({I}) T.",
        expect: "4 * pi * 1e-7 * n * I",
        mistakes: [
          { value: "4 * pi * 1e-7 * n^2 * I", message: "n² is the inductance. The field is linear in n." },
          { value: "2e-7 * n * I", message: "2×10⁻⁷ is the wire constant, μ₀/(2π). A solenoid uses μ₀ itself." },
          { value: "n * I", message: "Missing μ₀. Turns per meter times amps is not yet a field in tesla." },
        ],
      },
    ],
  };

  return {
    id: "solenoid",
    title: "A coil with the field kept inside",
    minutes: 16,
    summary: "Inside a long solenoid, B = μ₀ n I. Inductance is L = μ₀ n² A ℓ.",
    kind: "play",
    blocks: [
      { type: "art", art: "solenoid" },
      {
        type: "p",
        text: "Wind the wire into a tight tube and the circles stack. Inside, the field is strong and nearly uniform, pointing along the tube. Outside, it nearly cancels. n is how many turns you packed into each meter. The field inside is B = μ₀ n I. More turns per meter, or more current, and the field grows in proportion. Not squared. Not inverse.",
      },
      { type: "math", tex: "B = \\mu_0 n I, \\qquad L = \\mu_0 n^2 A \\ell" },
      {
        type: "p",
        text: "Inductance is the magnetic cousin of capacitance. Capacitance said how much charge you get per volt. Inductance says how much flux-linkage you get per amp. Linkage is 'how many turns, times the flux through each.' The field already grew with n, and the number of turns grew with n, so L grows with n². A bigger cross section catches more flux. A longer coil, at the same turns per meter, has more turns. Both show up once.",
      },
    ],
    problems: [inside, inductance, yours],
  };
}

function twoWiresLesson(): Chapter["lessons"][number] {
  const attract: Problem = {
    id: "same-direction",
    title: "Guided: two wires, currents the same way",
    intro: "Find the field of wire 1 at wire 2, then the force on a length of wire 2. The direction is a separate sentence.",
    generate: (rng: Rng) => ({
      I: rng.pick([4, 5, 10]),
      sep: rng.pick([0.02, 0.04, 0.05]),
      len: rng.pick([0.5, 0.8, 2]),
    }),
    steps: [
      {
        kind: "number",
        id: "b",
        prompt: "Two long parallel wires, {sep} m apart, each carrying {I} A in the same direction. Field of wire 1 at wire 2?",
        unit: "T",
        hints: [
          "Wire 2 is just a place, {sep} meters from a long wire. Use the long-wire formula.",
          "B = (2×10⁻⁷) I / r, and r is the separation.",
          "2e-7 × {I} / {sep}.",
        ],
        solution: "B = (2×10⁻⁷)({I})/{sep} T. The circles around wire 1 pass through wire 2. Their direction, crossed with wire 2's current, points back toward wire 1.",
        expect: "2e-7 * I / sep",
        mistakes: [
          { value: "2e-7 * I / sep^2", message: "Still 1/r. The separation is not squared." },
          { value: "4 * pi * 1e-7 * I / sep", message: "That skipped the 2π. Use 2×10⁻⁷." },
        ],
      },
      {
        kind: "number",
        id: "force",
        prompt: "Force on {len} m of wire 2, sitting in that field. The currents are perpendicular to the line joining the wires, which they always are for parallel wires. sin θ = 1.",
        unit: "N",
        hints: [
          "F = I L B, and B is the field you just found. Both wires carry the same current.",
          "F = I × L × B.",
          "Multiply {I} by {len} by the field.",
        ],
        solution: "F = I L B = (2×10⁻⁷) I² L / r. Same current in both wires is why the current shows up twice: once to make the field, once to feel it.",
        expect: "I * len * (2e-7 * I / sep)",
        mistakes: [
          { value: "2e-7 * I / sep", message: "That's the field, in tesla, not the force. Multiply by the current and the length." },
          { value: "I * (2e-7 * I / sep)", message: "Missing the length. Force on a wire grows with how much wire is there." },
          { value: "I * len / (2e-7 * I / sep)", message: "Dividing by the field runs the formula backwards." },
        ],
      },
      {
        kind: "choice",
        id: "way",
        prompt: "The two currents run in the same direction. The force is…",
        choices: [
          { id: "attract", label: "Attractive. The wires pull toward each other" },
          { id: "repel", label: "Repulsive. Same direction means they shove apart" },
          { id: "zero", label: "Zero. Parallel wires don't interact" },
        ],
        correct: "attract",
        hints: [
          "Use the right-hand rule twice, or remember the one-line result and check it against a sketch later.",
          "Same direction: attract. Opposite direction: repel.",
          "They pull together.",
        ],
        solution: "Parallel currents in the same direction attract. Opposite directions repel. It's the reverse of charges, and people swap them. The field of one, crossed into the current of the other, points toward a partner that's going your way.",
        wrong: {
          repel: "Repulsion is the opposite-current case, and it's also what like charges do. Like currents attract.",
          zero: "The field at wire 2 wasn't zero, and the force you just computed wasn't zero. Parallel wires pull or push.",
        },
      },
    ],
  };

  const middle: Problem = {
    id: "opposite-midpoint",
    title: "Guided: opposite currents, standing in the middle",
    intro: "Equal currents, opposite directions. At the midpoint the two circular fields point the same way.",
    generate: (rng: Rng) => ({
      I: rng.pick([5, 10, 20]),
      sep: rng.pick([0.04, 0.08, 0.1]),
    }),
    steps: [
      {
        kind: "number",
        id: "one",
        prompt: "Wires {sep} m apart. The midpoint is half that, {sep}/2 meters from each. Field of one wire at the midpoint?",
        unit: "T",
        hints: [
          "r = separation / 2. Don't use the full separation.",
          "B = (2×10⁻⁷) I / (sep/2).",
          "2e-7 × {I} / ({sep}/2).",
        ],
        solution: "Each wire contributes (2×10⁻⁷) I / (d/2) = (4×10⁻⁷) I/d. Half the distance means twice the field you'd compute from the full gap.",
        expect: "2e-7 * I / (sep / 2)",
        mistakes: [
          { value: "2e-7 * I / sep", message: "That uses the full separation. The midpoint is only half as far from each wire." },
          { value: "2e-7 * I / (sep / 2)^2", message: "Don't square it. And do use half the separation." },
        ],
      },
      {
        kind: "number",
        id: "net",
        prompt: "The currents are opposite. Net field at the midpoint?",
        unit: "T",
        hints: [
          "Opposite currents make the circular fields agree in the middle. They add.",
          "Net = 2 × (one wire's field at the midpoint).",
          "Double the previous answer.",
        ],
        solution: "Net B = 2 × (2×10⁻⁷) I / (d/2) = (8×10⁻⁷) I/d. Same-direction currents would have cancelled here. The direction of the currents picks add or cancel, the way the signs of charges did for the electric field.",
        expect: "2 * 2e-7 * I / (sep / 2)",
        mistakes: [
          { value: "0", message: "Zero is the same-direction midpoint. These currents oppose, so the circles in the middle point the same way." },
          { value: "2e-7 * I / (sep / 2)", message: "That's one wire. The other wire adds an equal field." },
          { value: "2e-7 * I / sep", message: "That isn't either the half-distance field or the sum of two of them." },
        ],
      },
    ],
  };

  const yours: Problem = {
    id: "yours-cancel-b",
    title: "Your turn: same direction, midpoint",
    intro: "Equal currents, same direction. Stand halfway between.",
    generate: (rng: Rng) => ({
      I: rng.pick([2, 6, 12]),
      sep: rng.pick([0.04, 0.06, 0.1]),
    }),
    steps: [
      {
        kind: "number",
        id: "net",
        prompt: "Two wires, {sep} m apart, both carrying {I} A in the same direction. Net field at the midpoint?",
        unit: "T",
        hints: [
          "Each wire makes a field. Same-direction currents put those fields in opposite directions at the midpoint.",
          "Equal magnitudes, opposite directions.",
          "Equal arrows in opposite directions leave nothing. Enter what is left.",
        ],
        solution: "The two fields are equal and opposite, so the net field is 0. Step off the midpoint and the nearer wire wins. This is the magnetic twin of two equal positive charges.",
        expect: "0",
        mistakes: [
          { value: "2 * 2e-7 * I / (sep / 2)", message: "That's the opposite-current sum. These currents run the same way, so the midpoint fields cancel." },
          { value: "2e-7 * I / (sep / 2)", message: "That's one wire alone. The other wire's field is right there, pointing the other way." },
        ],
      },
    ],
  };

  return {
    id: "two-wires",
    title: "Two cables in the same trench",
    minutes: 16,
    summary: "Same direction attracts. At the midpoint, same-direction fields cancel and opposite-direction fields add.",
    kind: "play",
    blocks: [
      { type: "art", art: "bfield" },
      {
        type: "p",
        text: "Put a second wire in the first wire's field and it feels ILB. Two long wires, parallel, each make the field the other one sits in. Run the currents the same way and the wires attract. Run them opposite ways and they repel. It is the reverse of the charge rule, and worth saying out loud once so it sticks.",
      },
      {
        type: "p",
        text: "At the midpoint, draw both sets of circles. Same-direction currents give opposite arrows in the middle, so equal currents cancel there. Opposite currents give arrows that agree, so the fields add. Same drawing habit as the electric midpoint. The formula is still the long-wire formula, used twice.",
      },
    ],
    problems: [attract, middle, yours],
  };
}

function bossLesson(): Chapter["lessons"][number] {
  const compass: Problem = {
    id: "compass",
    title: "A compass next to a lamp cord",
    intro: "One conductor of a lamp cord, close to a compass. The return conductor is far enough, for this model, that we ignore it. Earth's field is about 50 µT.",
    generate: (rng: Rng) => ({
      I: rng.pick([2, 4, 5, 8]),
      r: rng.pick([0.02, 0.04, 0.05]),
      len: rng.pick([0.1, 0.2]),
    }),
    steps: [
      {
        kind: "number",
        id: "b",
        prompt: "The cord carries {I} A. Field at the compass, {r} m away.",
        unit: "T",
        hints: ["Long-wire formula.", "B = (2×10⁻⁷) I / r.", "2e-7 × {I} / {r}."],
        solution: "B = (2×10⁻⁷)({I})/{r} T. Circles around the cord. A real lamp cord has two conductors with opposite currents, and their fields partly cancel, which is why the cord doesn't throw a compass across the desk. One conductor is the honest model for this boss.",
        expect: WIRE_B,
        mistakes: [
          { value: "2e-7 * I / r^2", message: "Inverse-square is the electric field of a point charge. The cord is a long wire." },
          { value: "4 * pi * 1e-7 * I / (2 * pi * r^2)", message: "The 2π is already handled by using 2×10⁻⁷, and the distance is not squared." },
        ],
      },
      {
        kind: "number",
        id: "earth",
        prompt: "Earth's field here is 50 µT, which is 5×10⁻⁵ T. Earth's field is how many times the cord's field?",
        unit: "",
        hints: [
          "A ratio of two fields. Same unit on top and bottom, so use tesla for both.",
          "Ratio = (5×10⁻⁵) / B_cord.",
          "Divide 5e-5 by the field you just found.",
        ],
        solution: "Ratio = 5×10⁻⁵ / B. If the ratio is bigger than 1, Earth still wins and the needle barely notices the cord. If it's near 1, the cord can visibly tug the needle. Distance and current decide which world you're in.",
        expect: "5e-5 / (2e-7 * I / r)",
        mistakes: [
          { value: "(2e-7 * I / r) / 5e-5", message: "That's the cord divided by Earth, the upside-down ratio. The question asks how many times Earth is, compared with the cord." },
          { value: "50 / (2e-7 * I / r)", message: "50 µT was used as if it were 50 T. 50 µT is 5×10⁻⁵ T." },
          { value: "5e-5 * (2e-7 * I / r)", message: "A ratio is a division. Multiplying the two fields doesn't compare them." },
        ],
      },
      {
        kind: "number",
        id: "force",
        prompt: "A second wire, {len} m long, carries 1 A perpendicular to the cord's field at that same distance. Force on it?",
        unit: "N",
        hints: [
          "F = I L B, with I = 1 A and B the cord's field.",
          "The 1 A is not the cord's current unless the cord happens to be 1 A.",
          "1 × {len} × B.",
        ],
        solution: "F = (1 A)({len})B. This is a small force, micronewtons or less. Magnetic forces between household wires are real and usually gentle. The motor wins by using many turns and a small gap, not by using a huge current.",
        expect: "1 * len * (2e-7 * I / r)",
        mistakes: [
          { value: "I * len * (2e-7 * I / r)", message: "That uses the cord's current as the current being pushed. The second wire carries 1 A." },
          { value: "2e-7 * I / r", message: "That's the field, not the force." },
          { value: "len / (2e-7 * I / r)", message: "Dividing by the field is not F = ILB." },
        ],
      },
      {
        kind: "choice",
        id: "needle",
        prompt: "What does the compass needle do, if Earth's field is several times the cord's field?",
        choices: [
          { id: "tug", label: "It mostly stays on north, with a small tug from the cord" },
          { id: "spin", label: "It ignores Earth and spins around the cord" },
          { id: "none", label: "It feels nothing. Compass needles only respond to Earth" },
        ],
        correct: "tug",
        hints: [
          "The needle aligns with the total field, Earth's plus the cord's.",
          "If Earth is several times larger, the total still points mostly north.",
          "A small tug, not a spin.",
        ],
        solution: "The needle follows the vector sum. A small added field shifts it a little. Get close enough, or use enough current, and the cord can rival Earth. That comparison is why the ratio in step 2 was worth computing.",
        wrong: {
          spin: "Spinning around the cord would mean the cord's field completely dominates. You just computed a ratio. If Earth is larger, Earth still sets the direction.",
          none: "A compass is a small magnet. It aligns with whatever field is actually there, not with a label that says 'Earth only.'",
        },
      },
    ],
  };

  return {
    id: "boss-compass",
    title: "Boss: the compass on the desk",
    minutes: 18,
    summary: "A lamp cord, Earth's field, and a force on a second wire. Badge: Compass Hand.",
    kind: "play",
    boss: true,
    viz: "wire",
    blocks: [
      { type: "art", art: "bfield" },
      {
        type: "p",
        text: "The cord is a long wire. The compass reads the total field, not a special 'Earth' channel. Compute the cord, compare it with 50 µT, then put a second wire in that field and find the force. The picture next to the problems is the same formula with a slider.",
      },
      {
        type: "callout",
        title: "Badge",
        text: "Clearing this boss awards Compass Hand. The field chapters stay in order: this one opened because the poster boss is done.",
      },
    ],
    problems: [compass],
  };
}

export const magneticChapter: Chapter = {
  id: "bfields",
  number: 36,
  title: "Magnetic fields",
  blurb: "Moving charges and wires feel a sideways force. A long wire makes circles that fall as 1/r. A coil keeps its field inside, and inductance counts that field once per turn.",
  college: "Electricity and magnetism: forces on charges and wires, the long straight wire, coils and inductance",
  topics: ["Force on a moving charge", "Force on a wire", "Field of a long wire", "Solenoids", "Inductance", "Two-wire forces"],
  art: "bfield",
  badge: "Compass Hand",
  lessons: [lorentzLesson(), wireForceLesson(), longWireLesson(), solenoidLesson(), twoWiresLesson(), bossLesson()],
};
