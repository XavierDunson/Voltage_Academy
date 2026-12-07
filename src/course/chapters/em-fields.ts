import type { Rng } from "../../lib/rng";
import type { Chapter, Problem } from "../types";

const FORCE = "9e9 * (q1 * 1e-6) * (q2 * 1e-6) / r^2";
const FIELD = "9e9 * (q * 1e-6) / r^2";
const POTENTIAL = "9e9 * (q * 1e-6) / r";

function coulombLesson(): Chapter["lessons"][number] {
  const guided: Problem = {
    id: "k-and-force",
    title: "Guided: how hard, and how fast it fades",
    intro: "Two charges on a desk. Name the constant before you multiply anything.",
    generate: (rng: Rng) => ({
      q1: rng.pick([1, 2, 3, 4]),
      q2: rng.pick([1, 2, 3]),
      r: rng.pick([0.1, 0.2, 0.3]),
    }),
    steps: [
      {
        kind: "number",
        id: "k",
        prompt: "Coulomb's constant k, in N·m²/C². Use 9×10⁹. 9e9 and 9000000000 are the same answer.",
        unit: "",
        hints: [
          "The exponent's sign decides whether this constant is huge or tiny. The force between ordinary charges is not tiny, so the constant is huge.",
          "k is nine times ten to a positive ninth power. The exponent is not negative.",
          "Write a 9, then e, then a positive exponent of nine.",
        ],
        solution: "k = 9.00×10⁹ N·m²/C². The real constant is 8.99×10⁹. We round to 9.00×10⁹ so the arithmetic stays honest and readable.",
        expect: "9e9",
        mistakes: [
          { value: "9e-9", message: "The exponent's sign flipped. 9×10⁻⁹ is a tiny number. Coulomb's constant is 9×10⁹, nine zeros the other way." },
          { value: "9e6", message: "That's a million, mega. k sits three more powers of ten up, at 10⁹." },
          { value: "9", message: "The 9 is only the coefficient. The 10⁹ is the part that makes the unit of force come out in newtons." },
        ],
      },
      {
        kind: "number",
        id: "force",
        prompt: "Both charges are positive: {q1} µC and {q2} µC, {r} m apart. How hard do they push?",
        unit: "N",
        hints: [
          "Each charge and the gap all matter. The gap is squared. A microcoulomb is not a coulomb.",
          "F = k |q1 q2| / r², with k = 9×10⁹ and each microcoulomb multiplied by 10⁻⁶.",
          "F = 9e9 × ({q1}×10⁻⁶) × ({q2}×10⁻⁶) / {r}².",
        ],
        solution:
          "F = (9×10⁹)({q1}×10⁻⁶)({q2}×10⁻⁶)/{r}² newtons. Like charges, so this push is a repulsion. The sign of the force is a direction you still have to state in words.",
        expect: FORCE,
        mistakes: [
          { value: "9e9 * (q1 * 1e-6) * (q2 * 1e-6) / r", message: "The distance has to be squared. This is an inverse-square law, so r belongs in the denominator as r²." },
          { value: "9e9 * q1 * q2 / r^2", message: "Those microcoulomb numbers were used as coulombs. A microcoulomb is 10⁻⁶ C, and both charges need that factor." },
          { value: "9 * (q1 * 1e-6) * (q2 * 1e-6) / r^2", message: "k is 9×10⁹, not 9. Dropping the exponent shrinks the force by a billion." },
          { value: "9e9 * (q1 * 1e-6) * (q2 * 1e-6) / (r * 100)^2", message: "The distance was already in meters. Treating the number as centimeters makes the gap a hundred times too big." },
        ],
      },
      {
        kind: "number",
        id: "doubled",
        prompt: "Same charges, but the gap doubles. The new force is the old force multiplied by what number?",
        unit: "",
        hints: [
          "Only the distance changed, and distance is squared in the denominator. Farther means weaker.",
          "New r is 2r. The denominator becomes (2r)² = 4 r², so the force is quartered.",
          "The new denominator is four times the old one, so the force gets that many times smaller.",
        ],
        solution: "(2r)² = 4 r², and that 4 is in the denominator. The force becomes 1/4 of what it was. Inverse-square is harsher than inverse.",
        expect: "1/4",
        mistakes: [
          { value: "1/2", message: "Halving would be right if the law were 1/r. The square turns a doubled gap into a factor of 4 in the denominator." },
          { value: "2", message: "Doubling the gap does not double the force. The charges are farther apart, so the push gets weaker." },
          { value: "4", message: "4 is the factor on r², but it sits in the denominator. The force is multiplied by 1/4, not by 4." },
        ],
      },
    ],
  };

  const unlike: Problem = {
    id: "unlike-and-scale",
    title: "Guided: opposite signs, same size rule",
    intro: "The sign tells you toward or away. It does not get its own formula.",
    generate: (rng: Rng) => ({
      q1: rng.pick([1, 2, 3]),
      q2: rng.pick([2, 3, 4]),
      r: rng.pick([0.2, 0.3, 0.4]),
    }),
    steps: [
      {
        kind: "choice",
        id: "way",
        prompt: "One charge is positive and the other is negative. What does the force do?",
        choices: [
          { id: "attract", label: "They pull toward each other" },
          { id: "repel", label: "They push apart, same as two positives" },
          { id: "zero", label: "Opposite signs cancel, so the force is zero" },
        ],
        correct: "attract",
        hints: [
          "Same sign is a shove. This pair is not the same sign.",
          "Opposite charges attract. The magnitude formula still uses the absolute values.",
          "The force points along the line joining them, and it points inward.",
        ],
        solution: "Opposite charges attract. The absolute values go into F = k|q1 q2|/r². The signs are the sentence you say afterward: toward, not away.",
        wrong: {
          repel: "Repulsion is the same-sign case. A positive and a negative pull on each other.",
          zero: "The signs don't cancel the force. They name its direction. Two nonzero charges a finite distance apart still pull.",
        },
      },
      {
        kind: "number",
        id: "mag",
        prompt: "Magnitude only. {q1} µC and {q2} µC, {r} m apart. How many newtons?",
        unit: "N",
        hints: [
          "Use the same formula as the repulsive case. Drop the signs for the magnitude.",
          "F = k |q1 q2| / r², charges in coulombs.",
          "9e9 × ({q1}×10⁻⁶) × ({q2}×10⁻⁶) / {r}².",
        ],
        solution: "The magnitude is (9×10⁹)({q1}×10⁻⁶)({q2}×10⁻⁶)/{r}² N, and the direction is inward.",
        expect: FORCE,
        mistakes: [
          { value: "9e9 * (q1 * 1e-6) * (q2 * 1e-6) / r", message: "Still an inverse-square law when the charges attract. Square the distance." },
          { value: "9e9 * q1 * q2 / r^2", message: "Microcoulombs still have to become coulombs. Multiply each charge by 10⁻⁶." },
          { value: "0", message: "Attraction is not a force of zero. Zero would mean the charges don't know about each other." },
        ],
      },
      {
        kind: "number",
        id: "both-double",
        prompt: "Both charges double and the gap stays. The force is multiplied by what number?",
        unit: "",
        hints: [
          "The force is proportional to each charge. Both of them doubled.",
          "Each charge contributes a doubling, and the force uses the product of the charges.",
          "The two doublings multiply, and the distance did not change.",
        ],
        solution: "F is proportional to q1 q2. Doubling both charges multiplies the product by 4, so the force quadruples.",
        expect: "4",
        mistakes: [
          { value: "2", message: "That would be one charge doubling. Both charges doubled, and the force depends on the product." },
          { value: "1/4", message: "That's the factor for doubling the distance. The charges grew, so the force grows." },
        ],
      },
    ],
  };

  const yours: Problem = {
    id: "yours-force",
    title: "Your turn: one push",
    intro: "No walkthrough in the prompt. The hint ladder is still there if you want it.",
    generate: (rng: Rng) => ({
      q1: rng.pick([2, 3, 5]),
      q2: rng.pick([1, 2, 4]),
      r: rng.pick([0.1, 0.25, 0.5]),
    }),
    steps: [
      {
        kind: "number",
        id: "force",
        prompt: "{q1} µC and {q2} µC are {r} m apart. Magnitude of the force?",
        unit: "N",
        hints: [
          "Inverse square, both charges in coulombs, k = 9×10⁹.",
          "F = k |q1 q2| / r².",
          "9e9 × ({q1}×10⁻⁶) × ({q2}×10⁻⁶) / {r}².",
        ],
        solution: "F = (9×10⁹)({q1}×10⁻⁶)({q2}×10⁻⁶)/{r}² N.",
        expect: FORCE,
        mistakes: [
          { value: "9e9 * (q1 * 1e-6) * (q2 * 1e-6) / r", message: "The gap has to be squared." },
          { value: "9e9 * (q1 * 1e-3) * (q2 * 1e-3) / r^2", message: "Milli is 10⁻³. The prefix on these charges is micro, 10⁻⁶." },
          { value: "9e9 * (q1 * 1e-6) * (q2 * 1e-6) * r^2", message: "r² is in the denominator. Multiplying by it makes a far-apart pair look stronger, which is backwards." },
        ],
      },
    ],
  };

  return {
    id: "coulomb",
    title: "Like charges shove",
    minutes: 16,
    summary: "Coulomb's law: the force falls as 1/r², and the sign only picks the direction.",
    kind: "play",
    blocks: [
      { type: "art", art: "coulomb" },
      {
        type: "p",
        text: "A sock stuck to a sweater and a proton shoved by another proton are the same rule at two sizes. Separate some charge, and the pieces push or pull. The push gets weak in a hurry as you step back.",
      },
      {
        type: "p",
        text: "Coulomb's law says the force is proportional to each charge and inversely proportional to the square of the distance. Double either charge, double the force. Double the distance, and the force becomes a quarter, not a half. Like signs repel. Opposite signs attract. The magnitude formula uses absolute values either way.",
      },
      { type: "math", tex: "F = k\\,\\dfrac{|q_1 q_2|}{r^2}, \\qquad k = 9.00\\times 10^{9}\\,\\mathrm{N\\,m^2/C^2}" },
      {
        type: "callout",
        title: "Math pit stop: scientific notation",
        text: "9×10⁹ means 9 followed by nine zeros. 9×10⁻⁹ is nine places the other way, a billionth of 9. The sign on the exponent is the whole decision. Say it out loud before you type it. A microcoulomb, µC, is 10⁻⁶ C. Two of those in the formula contribute 10⁻¹² together.",
      },
    ],
    problems: [guided, unlike, yours],
  };
}

function componentsLesson(): Chapter["lessons"][number] {
  const split: Problem = {
    id: "split-force",
    title: "Guided: one arrow, two pieces",
    intro: "The angle is measured from the +x axis, the usual precalc way.",
    generate: (rng: Rng) => ({
      F: rng.pick([4, 6, 8, 10, 12]),
      theta: rng.pick([30, 60]),
    }),
    steps: [
      {
        kind: "number",
        id: "fx",
        prompt: "A force of {F} N points {theta}° above the +x axis. What is the x component?",
        unit: "N",
        hints: [
          "The piece next to the angle, the one along x, uses cosine.",
          "Fx = F cos θ. Trig functions in the checker want radians, but you can just type the newtons.",
          "Multiply {F} by cos({theta}°).",
        ],
        solution: "Fx = {F} cos({theta}°). At 30°, cosine is the bigger piece (√3/2). At 60°, cosine is the smaller piece (1/2).",
        expect: "F * cos(theta * pi / 180)",
        mistakes: [
          { value: "F * sin(theta * pi / 180)", message: "That's the y component. From the +x axis, the neighbor of the angle is x, so x uses cosine." },
          { value: "F * theta", message: "The angle is not a factor you multiply straight through. It has to go through cosine or sine." },
          { value: "F", message: "The full force is the hypotenuse. The x piece is shorter, unless the angle is 0°." },
        ],
      },
      {
        kind: "number",
        id: "fy",
        prompt: "Same arrow. What is the y component?",
        unit: "N",
        hints: [
          "The piece opposite the angle uses sine.",
          "Fy = F sin θ.",
          "Multiply {F} by sin({theta}°).",
        ],
        solution: "Fy = {F} sin({theta}°). Check: the two pieces and the original force should make a right triangle. Fx² + Fy² comes back to F².",
        expect: "F * sin(theta * pi / 180)",
        mistakes: [
          { value: "F * cos(theta * pi / 180)", message: "That's the x component again. The vertical piece is F sin θ." },
          { value: "F / theta", message: "Dividing by the angle doesn't split a vector. Use sine." },
        ],
      },
    ],
  };

  const fieldPieces: Problem = {
    id: "split-field",
    title: "Guided: a field arrow splits the same way",
    intro: "Newtons per coulomb are still an arrow. The trig doesn't care what the unit is.",
    generate: (rng: Rng) => ({
      E: rng.pick([200, 400, 500, 800]),
      theta: rng.pick([30, 60]),
    }),
    steps: [
      {
        kind: "number",
        id: "ex",
        prompt: "An electric field of {E} N/C points {theta}° above +x. The x component, in N/C?",
        unit: "NC",
        hints: [
          "Same split as the force. x uses cosine when the angle is from the +x axis.",
          "Ex = E cos θ.",
          "{E} × cos({theta}°).",
        ],
        solution: "Ex = {E} cos({theta}°) N/C. You'll add x components to x components later. You never add an x piece to a y piece.",
        expect: "E * cos(theta * pi / 180)",
        mistakes: [
          { value: "E * sin(theta * pi / 180)", message: "Sine is the y piece. The x piece is E cos θ." },
          { value: "E", message: "That's the full arrow. The component is the shadow of it on the x axis." },
        ],
      },
      {
        kind: "number",
        id: "ey",
        prompt: "The y component of that same field?",
        unit: "NC",
        hints: ["Opposite the angle.", "Ey = E sin θ.", "{E} × sin({theta}°)."],
        solution: "Ey = {E} sin({theta}°) N/C.",
        expect: "E * sin(theta * pi / 180)",
        mistakes: [{ value: "E * cos(theta * pi / 180)", message: "That's the x component. Vertical is sine." }],
      },
    ],
  };

  const yours: Problem = {
    id: "yours-net",
    title: "Your turn: two forces on one line",
    intro: "They point opposite ways. Add them as signed numbers, not as lengths.",
    generate: (rng: Rng) => {
      const left = rng.pick([2, 3, 4, 5]);
      const extra = rng.pick([2, 3, 5]);
      return { left, right: left + extra };
    },
    steps: [
      {
        kind: "choice",
        id: "which-way",
        prompt: "{left} N pulls to the left and {right} N pulls to the right. Which way does the net force point?",
        choices: [
          { id: "right", label: "To the right" },
          { id: "left", label: "To the left" },
          { id: "cancel", label: "They cancel, because they're on one line" },
        ],
        correct: "right",
        hints: [
          "On one line, the bigger arrow wins. Compare the two numbers.",
          "The rightward force is larger.",
          "Net force points right.",
        ],
        solution: "{right} N to the right beats {left} N to the left. Being on one line lets them cancel partly. It doesn't make them equal.",
        wrong: {
          left: "The leftward force is the smaller one. The leftover points the other way.",
          cancel: "They would cancel only if the two magnitudes matched. These don't.",
        },
      },
      {
        kind: "number",
        id: "net",
        prompt: "Magnitude of the net force, in newtons?",
        unit: "N",
        hints: [
          "Subtract, because they oppose. Don't add the lengths.",
          "Net = right − left.",
          "{right} − {left}.",
        ],
        solution: "Net = {right} − {left} N, to the right. Adding the lengths would be right only if both arrows pointed the same way.",
        expect: "right - left",
        mistakes: [
          { value: "right + left", message: "Adding is for two arrows that point the same way. These oppose, so the overlap cancels and you subtract." },
          { value: "left - right", message: "That subtraction is negative, and the size of the net force is the positive difference. The direction was the previous step." },
          { value: "right", message: "The leftward force is still there. It cancels part of the rightward one." },
        ],
      },
    ],
  };

  return {
    id: "components",
    title: "Arrows have pieces",
    minutes: 16,
    summary: "Split a vector into x and y, add the pieces separately, then rebuild the length.",
    kind: "play",
    blocks: [
      { type: "art", art: "efield" },
      {
        type: "p",
        text: "A force, a field, and a velocity are arrows. An arrow has a length and a direction, which is more than a single number on a calculator line. The trick that makes them addable is to break each arrow into an east-west piece and a north-south piece.",
      },
      {
        type: "p",
        text: "If the angle is measured from the +x axis, the x piece is the neighbor of the angle, so it takes cosine. The y piece is opposite the angle, so it takes sine. Add every x piece into one pile and every y piece into another. Only then do you rebuild a single arrow. You never add two arrow-lengths unless they point the same way.",
      },
      { type: "math", tex: "F_x = F\\cos\\theta, \\qquad F_y = F\\sin\\theta, \\qquad F = \\sqrt{F_x^2 + F_y^2}" },
      {
        type: "callout",
        title: "Math pit stop: trig components",
        text: "At 30°, cosine is √3/2 ≈ 0.866 and sine is 1/2. At 60° they swap. At 45° they match, both √2/2. If your x piece is the bigger one at 60°, the names got swapped. The checker accepts decimals. 0.866 for √3/2 is inside the tolerance.",
      },
    ],
    problems: [split, fieldPieces, yours],
  };
}

function fieldLesson(): Chapter["lessons"][number] {
  const one: Problem = {
    id: "one-charge",
    title: "Guided: the field, then the force it causes",
    intro: "The field is the force per coulomb. Compute it before you know what charge will wander in.",
    generate: (rng: Rng) => ({
      q: rng.pick([1, 2, 3, 4]),
      r: rng.pick([0.2, 0.25, 0.5]),
      qt: rng.pick([1, 2, 3]),
    }),
    steps: [
      {
        kind: "number",
        id: "e",
        prompt: "A point charge of {q} µC. How strong is its field {r} m away?",
        unit: "NC",
        hints: [
          "Divide the Coulomb force by the test charge and the test charge cancels. What's left is kq/r².",
          "E = k |q| / r², with q in coulombs.",
          "9e9 × ({q}×10⁻⁶) / {r}².",
        ],
        solution: "E = (9×10⁹)({q}×10⁻⁶)/{r}² N/C, pointing away from the charge because the charge is positive. A negative charge's field points toward it.",
        expect: FIELD,
        mistakes: [
          { value: "9e9 * (q * 1e-6) / r", message: "That's the shape of potential, which uses r once. The field uses r²." },
          { value: "9e9 * q / r^2", message: "The micro prefix is still on the charge. Multiply by 10⁻⁶ before you call it coulombs." },
          { value: "9e9 * (q * 1e-6) * r^2", message: "r² is in the denominator. A farther point has a weaker field." },
        ],
      },
      {
        kind: "number",
        id: "f",
        prompt: "A {qt} µC test charge sits at that point. How hard is it pushed?",
        unit: "N",
        hints: [
          "The field was built to answer this. Force is field times the charge that feels it.",
          "F = q_test E. Convert the test charge to coulombs.",
          "({qt}×10⁻⁶) times the field you just found.",
        ],
        solution: "F = qE = ({qt}×10⁻⁶) × k({q}×10⁻⁶)/{r}². Which is Coulomb's law again. The field is just that law with one charge set aside.",
        expect: "(qt * 1e-6) * 9e9 * (q * 1e-6) / r^2",
        mistakes: [
          { value: "9e9 * (q * 1e-6) / r^2", message: "That's the field, in N/C, not the force. Multiply by the test charge in coulombs." },
          { value: "qt * 9e9 * (q * 1e-6) / r^2", message: "The test charge is in microcoulombs. It needs a 10⁻⁶ too, or the force comes out a million times too big." },
          { value: "(qt * 1e-6) / (9e9 * (q * 1e-6) / r^2)", message: "Dividing by the field isn't the relationship. F = qE, a product." },
        ],
      },
    ],
  };

  const between: Problem = {
    id: "between-opposites",
    title: "Guided: between a plus and a minus",
    intro: "Equal charges, opposite signs, and you stand halfway between them. Draw both arrows before you add.",
    generate: (rng: Rng) => ({
      q: rng.pick([1, 2, 3]),
      r: rng.pick([0.2, 0.25, 0.5]),
    }),
    steps: [
      {
        kind: "number",
        id: "one",
        prompt: "Each charge has magnitude {q} µC. You are {r} m from each, in the middle. Field due to the positive charge alone, in N/C?",
        unit: "NC",
        hints: [
          "One charge, ignore the other for this step.",
          "E = kq/r².",
          "9e9 × ({q}×10⁻⁶) / {r}².",
        ],
        solution: "E₊ = (9×10⁹)({q}×10⁻⁶)/{r}² N/C, pointing away from the positive charge, which is toward the negative one.",
        expect: FIELD,
        mistakes: [
          { value: "9e9 * (q * 1e-6) / r", message: "Field, not potential. Square the distance." },
          { value: "2 * 9e9 * (q * 1e-6) / r^2", message: "That's both charges already. This step is only the positive one." },
        ],
      },
      {
        kind: "choice",
        id: "add-or-not",
        prompt: "At the midpoint between +q and −q, what do the two field arrows do?",
        choices: [
          { id: "add", label: "They point the same way, so they add" },
          { id: "cancel", label: "They point opposite ways, so they cancel" },
          { id: "zero-each", label: "Each field is zero in the middle, because the charges balance" },
        ],
        correct: "add",
        hints: [
          "A positive charge's field points away from it. A negative charge's field points toward it. Sketch the midpoint.",
          "Away from the plus and toward the minus is the same direction.",
          "The arrows agree, so they add.",
        ],
        solution: "Between a plus and a minus, both arrows point from the plus toward the minus. They add. Outside the pair, on the line, they oppose. The picture decides. The formula doesn't know where you're standing.",
        wrong: {
          cancel: "Cancellation is what happens between two charges of the same sign. Here the signs differ, and in the middle the arrows agree.",
          "zero-each": "Neither field is zero. Each charge still has kq/r² at that distance. 'Balance' is about the sum, and only after you've drawn the arrows.",
        },
      },
      {
        kind: "number",
        id: "net",
        prompt: "Magnitude of the net field at that midpoint?",
        unit: "NC",
        hints: [
          "The two contributions are equal and point the same way.",
          "Net = 2 × (the one-charge field).",
          "Double the field you found in the first step.",
        ],
        solution: "E_net = 2kq/r². Doubling, not cancelling. The next lesson puts a potential on this same picture, and the potential does cancel. Fields and potentials are different kinds of thing.",
        expect: "2 * 9e9 * (q * 1e-6) / r^2",
        mistakes: [
          { value: "0", message: "Zero would be right for two equal positive charges. These signs are opposite, so the arrows in the middle point the same way." },
          { value: "9e9 * (q * 1e-6) / r^2", message: "That's only one of the two charges. The other one pushes the same direction and has to be included." },
          { value: "9e9 * (q * 1e-6) / r", message: "That's a potential shape. The field still carries r², and there are two of them." },
        ],
      },
    ],
  };

  const yours: Problem = {
    id: "yours-cancel",
    title: "Your turn: two pluses, same midpoint",
    intro: "Same distances, same magnitudes. Both charges are positive this time.",
    generate: (rng: Rng) => ({
      q: rng.pick([1, 2, 4]),
      r: rng.pick([0.2, 0.3, 0.5]),
    }),
    steps: [
      {
        kind: "choice",
        id: "way",
        prompt: "You stand halfway between two equal positive charges. The net field there is…",
        choices: [
          { id: "zero", label: "Zero. The arrows are equal and opposite" },
          { id: "double", label: "Twice one of them. The arrows agree" },
          { id: "kq", label: "Just kq/r² from the nearer one. The far one doesn't count" },
        ],
        correct: "zero",
        hints: [
          "Each positive charge points its field away from itself. At the middle, those aways are opposite directions.",
          "Equal length, opposite direction, same line.",
          "They cancel.",
        ],
        solution: "Away-from-the-left and away-from-the-right are opposite arrows. Equal magnitudes cancel. Move off the midpoint and the nearer charge wins.",
        wrong: {
          double: "Doubling was the opposite-sign picture. Two pluses point their arrows outward, so in the middle they face each other and cancel.",
          kq: "Both charges count. They're the same distance away, so neither is 'the far one.'",
        },
      },
      {
        kind: "number",
        id: "net",
        prompt: "Enter the net field, in N/C.",
        unit: "NC",
        hints: ["You already decided they cancel.", "Equal and opposite.", "Enter what is left when equal arrows oppose."],
        solution: "E_net = 0 N/C. Each charge still makes a field of kq/r². The sum of those two arrows is zero. Don't report kq/r² as if the other charge had left.",
        expect: "0",
        mistakes: [
          { value: "2 * 9e9 * (q * 1e-6) / r^2", message: "That's the opposite-sign midpoint, where the arrows agree. Both charges are positive here, so the arrows oppose." },
          { value: "9e9 * (q * 1e-6) / r^2", message: "That's one charge alone. The other equal arrow cancels it." },
        ],
      },
    ],
  };

  return {
    id: "field",
    title: "The field is the force per charge",
    minutes: 18,
    summary: "E = F/q = kq/r². Field arrows add. Draw them before you decide.",
    kind: "play",
    viz: "charges",
    blocks: [
      { type: "art", art: "efield" },
      {
        type: "p",
        text: "Put a 1 C test charge near another charge and it feels a force. Put a 2 C test charge there and it feels twice the force. The force per coulomb stays put. That ratio is the electric field. It is a property of the spot, ready before the test charge arrives.",
      },
      { type: "math", tex: "\\vec{E} = \\dfrac{\\vec{F}}{q}, \\qquad E = k\\,\\dfrac{|q|}{r^2}" },
      {
        type: "p",
        text: "Field arrows start on positive charges and end on negative charges. They never cross. Where they're crowded, the field is strong. To combine two charges, draw each arrow at the point you care about and add the arrows by components. The picture in this lesson is draggable: move the charges, watch the arrows, and read the probe. It uses the same kq/r² as the problems.",
      },
      {
        type: "callout",
        title: "Math pit stop: vectors, not a new algebra",
        text: "Superposition means the fields don't disturb each other's formula. Each charge contributes kq/r² as if it were alone, and you add the arrows afterward. Adding arrows is the component skill from the previous lesson. Adding the lengths is only right when the arrows already point the same way.",
      },
    ],
    problems: [one, between, yours],
  };
}

function potentialLesson(): Chapter["lessons"][number] {
  const one: Problem = {
    id: "one-potential",
    title: "Guided: energy per charge",
    intro: "Potential is a scalar. One number, with a sign, and no direction to track.",
    generate: (rng: Rng) => ({
      q: rng.pick([1, 2, 3]),
      r: rng.pick([0.2, 0.25, 0.5]),
      qt: rng.pick([1, 2]),
    }),
    steps: [
      {
        kind: "choice",
        id: "sign",
        prompt: "The source charge is positive. The potential a finite distance from it is…",
        choices: [
          { id: "pos", label: "Positive. A positive test charge has positive potential energy there" },
          { id: "neg", label: "Negative. Positive charges always sit at negative potential" },
          { id: "zero", label: "Zero. Potential only exists between two plates" },
        ],
        correct: "pos",
        hints: [
          "We take potential to be zero very far away. Bringing a positive test charge in from far away, against the repulsion, takes positive work.",
          "Positive source, positive potential.",
          "The potential is positive.",
        ],
        solution: "V = kq/r is positive when q is positive. A positive test charge parked there has positive potential energy, U = qV. A negative source charge makes a negative potential.",
        wrong: {
          neg: "That's the negative-source case. A positive source makes a positive potential everywhere around it.",
          zero: "Plates are a later picture, and even there the potential difference is not zero. A point charge already has a potential, kq/r, zero only at infinity.",
        },
      },
      {
        kind: "number",
        id: "v",
        prompt: "Source charge {q} µC. Potential {r} m away, in volts?",
        unit: "V",
        hints: [
          "Potential falls as 1/r, not 1/r². One fewer power than the field.",
          "V = kq/r, q in coulombs.",
          "9e9 × ({q}×10⁻⁶) / {r}.",
        ],
        solution: "V = (9×10⁹)({q}×10⁻⁶)/{r} volts. No square. No direction. The sign follows the source charge.",
        expect: POTENTIAL,
        mistakes: [
          { value: "9e9 * (q * 1e-6) / r^2", message: "That's the field, which is squared in the denominator. Potential is energy per charge and uses a single r." },
          { value: "9e9 * q / r", message: "The charge is in microcoulombs. Multiply by 10⁻⁶ or the voltage comes out a million times too high." },
          { value: "-(9e9 * (q * 1e-6) / r)", message: "The source charge is positive, so the potential is positive. A minus sign would be a negative source." },
        ],
      },
      {
        kind: "number",
        id: "u",
        prompt: "A {qt} µC test charge is placed at that spot. Its potential energy, in joules?",
        unit: "J",
        hints: [
          "Potential was defined so this step is a multiplication. Watch the micro prefix on the test charge.",
          "U = q_test V.",
          "({qt}×10⁻⁶) times the potential.",
        ],
        solution: "U = qV = ({qt}×10⁻⁶) × k({q}×10⁻⁶)/{r} joules. The volt is a joule per coulomb, so the coulombs cancel and joules fall out.",
        expect: "(qt * 1e-6) * 9e9 * (q * 1e-6) / r",
        mistakes: [
          { value: "9e9 * (q * 1e-6) / r", message: "That's the potential, in volts, not the energy. Multiply by the test charge in coulombs." },
          { value: "qt * 9e9 * (q * 1e-6) / r", message: "The test charge was left in microcoulombs. It needs ×10⁻⁶, the same way the source charge did." },
          { value: "(qt * 1e-6) * 9e9 * (q * 1e-6) / r^2", message: "That squares the distance, which turns potential energy into a field times a charge (a force). Energy uses the potential, so r appears once." },
        ],
      },
    ],
  };

  const midpoint: Problem = {
    id: "midpoint-potential",
    title: "Guided: the field added, the potential cancels",
    intro: "Same midpoint as the field lesson: +q and −q, equal distances. Don't reuse the field answer.",
    generate: (rng: Rng) => ({
      q: rng.pick([1, 2, 3]),
      r: rng.pick([0.2, 0.25, 0.5]),
    }),
    steps: [
      {
        kind: "number",
        id: "vp",
        prompt: "Potential due to the +{q} µC charge alone, {r} m away.",
        unit: "V",
        hints: ["Scalars still superpose. Do one charge first.", "V = kq/r.", "9e9 × ({q}×10⁻⁶) / {r}."],
        solution: "V₊ = kq/r. Positive.",
        expect: POTENTIAL,
        mistakes: [
          { value: "9e9 * (q * 1e-6) / r^2", message: "That's the field of this charge. Potential does not square the distance." },
          { value: "0", message: "Zero is the total at the midpoint, after the negative charge is included. This step is only the positive charge." },
        ],
      },
      {
        kind: "number",
        id: "vn",
        prompt: "Potential due to the −{q} µC charge alone, same distance. Keep the sign.",
        unit: "V",
        hints: [
          "A negative source makes a negative potential. The distance is the same, so the size matches the previous step.",
          "V₋ = −kq/r.",
          "The negative of the number you just found.",
        ],
        solution: "V₋ = −kq/r. Same distance, opposite source, opposite potential.",
        expect: "-(9e9 * (q * 1e-6) / r)",
        mistakes: [
          { value: "9e9 * (q * 1e-6) / r", message: "That's the positive charge's potential. This source is negative, so the potential is negative." },
          { value: "-(9e9 * (q * 1e-6) / r^2)", message: "The sign is right and the power is wrong. Potential uses r, not r²." },
        ],
      },
      {
        kind: "number",
        id: "total",
        prompt: "Total potential at the midpoint. Potentials add as ordinary numbers.",
        unit: "V",
        hints: [
          "Add the two numbers you have, signs included.",
          "A number plus its negative is zero.",
          "A number plus its own negative cancels. Enter what is left.",
        ],
        solution: "V = kq/r + (−kq/r) = 0. The field at this same spot was not zero. Potential is not 'the field, but a scalar.' It is a different quantity, and it can vanish where the field does not.",
        expect: "0",
        mistakes: [
          { value: "2 * 9e9 * (q * 1e-6) / r", message: "Adding the absolute values throws away the minus sign. The negative charge contributes a negative potential." },
          { value: "2 * 9e9 * (q * 1e-6) / r^2", message: "That's the net field from the field lesson, where the arrows agreed. This question asks for potential, and the two potentials cancel." },
          { value: "9e9 * (q * 1e-6) / r", message: "That's only the positive charge. The negative charge is sitting the same distance away." },
        ],
      },
    ],
  };

  const plates: Problem = {
    id: "plates",
    title: "Guided: a uniform field between plates",
    intro: "Close to a big sheet of charge, the field is the same strength almost everywhere in the gap. Potential then becomes a slope.",
    generate: (rng: Rng) => ({
      volts: rng.pick([12, 24, 48, 100]),
      gapMm: rng.pick([1, 2, 4, 5]),
    }),
    steps: [
      {
        kind: "number",
        id: "gap",
        prompt: "The plates are {gapMm} mm apart. What is that gap in meters?",
        unit: "",
        hints: [
          "Milli means a thousandth. The field formula wants meters.",
          "meters = millimeters / 1000.",
          "Divide the millimeter count by one thousand.",
        ],
        solution: "{gapMm} mm = {gapMm}×10⁻³ m. Leaving the gap in millimeters makes the field a thousand times too small.",
        expect: "gapMm / 1000",
        mistakes: [
          { value: "gapMm", message: "That's still millimeters. A millimeter is not a meter." },
          { value: "gapMm / 100", message: "A hundredth would be centimeters. Milli is a thousandth." },
          { value: "gapMm * 1000", message: "Multiplying makes the gap enormous. Millimeters are smaller than meters, so you divide by 1000." },
        ],
      },
      {
        kind: "number",
        id: "e",
        prompt: "The potential difference is {volts} V. How strong is the uniform field in the gap?",
        unit: "NC",
        hints: [
          "In a uniform field the potential drops at a steady rate. The rate is volts per meter.",
          "E = V / d, with d in meters.",
          "Divide {volts} by the gap in meters.",
        ],
        solution: "E = V/d = {volts} / ({gapMm}×10⁻³) N/C, or V/m. Same unit. The field points from the higher-potential plate toward the lower one.",
        expect: "volts / (gapMm / 1000)",
        mistakes: [
          { value: "volts / gapMm", message: "That divides by millimeters as if they were meters. The field comes out a thousand times too small." },
          { value: "volts * gapMm / 1000", message: "The gap belongs in the denominator. A wider gap, same voltage, means a weaker field." },
          { value: "volts", message: "Volts are not the field. The field is how many volts you lose per meter." },
        ],
      },
    ],
  };

  return {
    id: "potential",
    title: "Potential is energy per charge",
    minutes: 18,
    summary: "V = kq/r is a scalar. Between plates, a uniform field is just V/d.",
    kind: "play",
    viz: "potential",
    blocks: [
      { type: "art", art: "plates" },
      {
        type: "p",
        text: "A volt was already energy per charge, back in the circuit chapters. Out here in the space around a charge, that idea still holds. The electric potential at a point is the potential energy a 1 C test charge would have there, with zero chosen far away. Positive charges make positive potentials. Negative charges make negative potentials.",
      },
      { type: "math", tex: "V = k\\,\\dfrac{q}{r}, \\qquad U = qV, \\qquad E = \\dfrac{V}{d}\\ \\text{(uniform)}" },
      {
        type: "p",
        text: "Potential is not a quieter version of the field. The field is an arrow and uses r². The potential is a number and uses r. Numbers add without a picture: +40 V and −40 V is 0 V, full stop. Between two large plates the field is nearly uniform, so the potential changes at a steady rate and E = V/d. The probe on the picture reads both, so you can stand at the midpoint and watch one of them vanish.",
      },
      {
        type: "callout",
        title: "Math pit stop: a rate, hiding in E = V/d",
        text: "V/d is a slope: how many volts you drop per meter. A slope is a rate of change with distance, not with time. If the field is uniform, the slope is constant and you don't need a derivative. Divide, and keep the meters in the denominator.",
      },
    ],
    problems: [one, midpoint, plates],
  };
}

function capacitorLesson(): Chapter["lessons"][number] {
  const build: Problem = {
    id: "area-and-c",
    title: "Guided: from centimeters to farads",
    intro: "A parallel-plate capacitor is the uniform-field picture with a job: store charge.",
    generate: (rng: Rng) => ({
      areaCm: rng.pick([50, 100, 200]),
      gapMm: rng.pick([0.5, 1, 2]),
    }),
    steps: [
      {
        kind: "number",
        id: "area",
        prompt: "Each plate has area {areaCm} cm². What is that in square meters?",
        unit: "",
        hints: [
          "A centimeter is 0.01 m, so a square centimeter is 0.01 × 0.01 square meters.",
          "1 cm² = 10⁻⁴ m².",
          "Multiply the square-centimeter count by ten to the minus four.",
        ],
        solution: "{areaCm} cm² = {areaCm}×10⁻⁴ m². Dividing by 100 would be right for a length in centimeters, not for an area.",
        expect: "areaCm * 1e-4",
        mistakes: [
          { value: "areaCm / 100", message: "Dividing by 100 converts centimeters to meters. Area is centimeters squared, so the factor is 100² = 10,000. Divide by 10,000, or multiply by 10⁻⁴." },
          { value: "areaCm", message: "A square centimeter is not a square meter. The plate would be the size of a room." },
          { value: "areaCm * 1e-2", message: "10⁻² converts cm to m. For cm² you need 10⁻⁴." },
        ],
      },
      {
        kind: "number",
        id: "cap",
        prompt: "The gap is {gapMm} mm of air. Use ε₀ = 8.85×10⁻¹² F/m. Capacitance?",
        unit: "F",
        hints: [
          "Bigger plates store more. A wider gap stores less. Air is close enough to empty space for this formula.",
          "C = ε₀ A / d, with A in m² and d in meters.",
          "8.85e-12 × (area in m²) / ({gapMm}×10⁻³).",
        ],
        solution:
          "C = ε₀ A/d = (8.85×10⁻¹²)({areaCm}×10⁻⁴)/({gapMm}×10⁻³) farads. A plastic sheet in the gap would multiply this by a dielectric constant. Air is about 1, so we leave it off.",
        expect: "8.85e-12 * (areaCm * 1e-4) / (gapMm * 1e-3)",
        mistakes: [
          { value: "8.85e-12 * areaCm / (gapMm * 1e-3)", message: "The area is still in cm². Convert it to m² (×10⁻⁴) before multiplying by ε₀." },
          { value: "8.85e-12 * (areaCm * 1e-4) / gapMm", message: "The gap is in millimeters. Divide by meters, which means ×10⁻³ on the millimeter number first." },
          { value: "(areaCm * 1e-4) / (gapMm * 1e-3)", message: "That's A/d, in meters. Capacitance still needs ε₀, 8.85×10⁻¹², or the number isn't in farads." },
        ],
      },
    ],
  };

  const charge: Problem = {
    id: "stored-charge",
    title: "Guided: how much charge at this voltage",
    intro: "Capacitance is the charge stored per volt. Rearrange it the same way you rearranged Ohm's law.",
    generate: (rng: Rng) => ({
      areaCm: rng.pick([100, 200]),
      gapMm: rng.pick([1, 2]),
      volts: rng.pick([10, 12, 24]),
    }),
    steps: [
      {
        kind: "choice",
        id: "form",
        prompt: "You know C and V and you want the charge on one plate. Which form?",
        choices: [
          { id: "cv", label: "Q = C V" },
          { id: "c-over-v", label: "Q = C / V" },
          { id: "v-over-c", label: "Q = V / C" },
        ],
        correct: "cv",
        hints: [
          "Capacitance is defined as charge per volt, C = Q/V.",
          "Multiply both sides by V.",
          "Q = C times V. Multiply the capacitance by the voltage.",
        ],
        solution: "C = Q/V means Q = CV. The coulomb is a farad times a volt.",
        wrong: {
          "c-over-v": "Dividing by V would make C/V, farads per volt. The definition C = Q/V already has Q on top. Multiply both sides by V.",
          "v-over-c": "V/C is not a charge. From C = Q/V, the charge is the product CV.",
        },
      },
      {
        kind: "number",
        id: "q",
        prompt: "Plates of {areaCm} cm², gap {gapMm} mm, ε₀ = 8.85×10⁻¹². Charged to {volts} V. Charge on a plate?",
        unit: "C",
        hints: [
          "Find C from the geometry, then multiply by the voltage.",
          "Q = (ε₀ A / d) V.",
          "Use A in m² and d in meters, then multiply by {volts}.",
        ],
        solution: "Q = CV = ε₀ A V / d. The two plates carry +Q and −Q. The charge is not ε₀ by itself, and it is not the voltage.",
        expect: "8.85e-12 * (areaCm * 1e-4) / (gapMm * 1e-3) * volts",
        mistakes: [
          { value: "8.85e-12 * (areaCm * 1e-4) / (gapMm * 1e-3)", message: "That's the capacitance, in farads. The charge is capacitance times the voltage." },
          { value: "volts", message: "The voltage is not the charge. A volt is a joule per coulomb, not a coulomb." },
          { value: "8.85e-12 * (areaCm * 1e-4) / (gapMm * 1e-3) / volts", message: "C/V isn't the charge. Multiply C by V." },
        ],
      },
    ],
  };

  const yours: Problem = {
    id: "yours-energy",
    title: "Your turn: the energy in the gap",
    intro: "Charging a capacitor is not free. The last coulomb has to be pushed on against the charge already there.",
    generate: (rng: Rng) => ({
      areaCm: rng.pick([50, 100, 200]),
      gapMm: rng.pick([1, 2]),
      volts: rng.pick([10, 12, 24]),
    }),
    steps: [
      {
        kind: "number",
        id: "energy",
        prompt: "Same geometry: {areaCm} cm², gap {gapMm} mm, ε₀ = 8.85×10⁻¹², voltage {volts} V. Energy stored?",
        unit: "J",
        hints: [
          "The first coulomb goes on easy. The last one fights the full voltage. The average fight is half the voltage, so the energy is ½QV, which is ½CV².",
          "U = ½ C V², and C = ε₀ A / d.",
          "Half of (ε₀ A / d) times {volts} squared.",
        ],
        solution: "U = ½CV² = ½ ε₀ A V² / d joules. Forgetting the ½ counts every coulomb as if it had climbed the full voltage. Forgetting the square turns the energy back into something like a charge.",
        expect: "0.5 * 8.85e-12 * (areaCm * 1e-4) / (gapMm * 1e-3) * volts^2",
        mistakes: [
          { value: "8.85e-12 * (areaCm * 1e-4) / (gapMm * 1e-3) * volts^2", message: "That's CV², missing the ½. The average voltage during charging is V/2, so the energy is half of QV." },
          { value: "0.5 * 8.85e-12 * (areaCm * 1e-4) / (gapMm * 1e-3) * volts", message: "The voltage has to be squared. ½CV is not an energy. ½CV² is." },
          { value: "8.85e-12 * (areaCm * 1e-4) / (gapMm * 1e-3) * volts", message: "That's Q = CV, the charge, not the energy." },
        ],
      },
    ],
  };

  return {
    id: "capacitor",
    title: "A sandwich that stores energy",
    minutes: 16,
    summary: "C = ε₀A/d, then Q = CV and U = ½CV².",
    kind: "play",
    blocks: [
      { type: "art", art: "plates" },
      {
        type: "p",
        text: "Two plates, a gap, a voltage. The field in the gap is roughly V/d, and the charge the plates hold is proportional to that voltage. The constant of proportionality is the capacitance. A bigger plate holds more charge. A wider gap holds less, because the field (and the pull on each new charge) is weaker for the same voltage.",
      },
      { type: "math", tex: "C = \\varepsilon_0 \\dfrac{A}{d}, \\qquad Q = CV, \\qquad U = \\tfrac{1}{2} C V^2" },
      {
        type: "p",
        text: "ε₀ is 8.85×10⁻¹² F/m, three digits, which is plenty here. The energy formula has a ½ because the voltage grew from 0 to V while you were charging it. The average voltage the charge had to climb was V/2. U = Q × (V/2) = ½CV². A dielectric, the plastic in a real capacitor, multiplies C by a number bigger than 1. We stay with air.",
      },
      {
        type: "callout",
        title: "Math pit stop: square centimeters",
        text: "1 cm = 10⁻² m, so 1 cm² = 10⁻⁴ m². The square hits the prefix too. 100 cm² is 0.01 m², not 1 m². Millimeters of gap are 10⁻³ m. Both conversions happen before ε₀ gets involved.",
      },
    ],
    problems: [build, charge, yours],
  };
}

function bossLesson(): Chapter["lessons"][number] {
  const poster: Problem = {
    id: "poster",
    title: "The poster that won't lie flat",
    intro: "A plastic poster, rubbed and stuck to a wall. Model the poster and the wall as two charges of equal size and opposite sign. The numbers have to agree with each other.",
    generate: (rng: Rng) => ({
      q: rng.pick([1, 2, 3]),
      r: rng.pick([0.2, 0.25, 0.5]),
    }),
    steps: [
      {
        kind: "number",
        id: "force",
        prompt: "Poster {q} µC, wall −{q} µC, gap {r} m. How hard does the wall pull on the poster?",
        unit: "N",
        hints: [
          "Opposite signs tell you it's a pull. The size is still Coulomb's law.",
          "F = k q q / r².",
          "9e9 × ({q}×10⁻⁶)² / {r}².",
        ],
        solution: "F = kq²/r² = (9×10⁹)({q}×10⁻⁶)²/{r}² N, toward the wall. A real poster is a spread-out charge, not a point. The point-charge model is the first sketch, and it already shows why stepping back lets the poster fall.",
        expect: "9e9 * (q * 1e-6)^2 / r^2",
        mistakes: [
          { value: "9e9 * (q * 1e-6) * (q * 1e-6) / r", message: "Square the gap. Inverse-square, even for a poster." },
          { value: "9e9 * (q * 1e-6) / r^2", message: "That's the field of one charge, not the force between two. Both charges belong in the product." },
          { value: "0", message: "Opposite signs mean attraction, not 'no force.' The poster is stuck because the force is real." },
        ],
      },
      {
        kind: "number",
        id: "field",
        prompt: "Field of the wall's charge alone, at the poster. Magnitude in N/C.",
        unit: "NC",
        hints: [
          "One charge now. The poster is just the place where you measure.",
          "E = kq/r².",
          "9e9 × ({q}×10⁻⁶) / {r}².",
        ],
        solution: "E = kq/r². Point it toward the wall, because the wall's charge is negative and fields point toward negative charges. You can check the previous step: force should equal this field times the poster's charge.",
        expect: FIELD,
        mistakes: [
          { value: "9e9 * (q * 1e-6)^2 / r^2", message: "That's the force from the previous step. The field is the force per coulomb, so one factor of q comes off." },
          { value: "9e9 * (q * 1e-6) / r", message: "Single r is the potential. The field keeps the square." },
        ],
      },
      {
        kind: "number",
        id: "check",
        prompt: "Consistency check. Divide the force by the poster's charge in coulombs. What field do you get?",
        unit: "NC",
        hints: [
          "F/q should come back to the field. If it doesn't, one of the two earlier answers is off, but you can also compute it fresh.",
          "F/q = (kq²/r²) / q = kq/r².",
          "Same number as the field in the previous step.",
        ],
        solution: "F/q = kq/r², the field again. This is the definition E = F/q paying you back. If your force and your field disagreed, the arithmetic, not the physics, was the problem.",
        expect: FIELD,
        mistakes: [
          { value: "9e9 * (q * 1e-6)^2 / r^2", message: "That's the force, not the force per coulomb. Divide by the charge in coulombs." },
          { value: "9e9 * (q * 1e-6)^2 / r^2 / q", message: "Dividing by the microcoulomb number, not by coulombs, leaves a 10⁶ behind. The charge in the denominator is {q}×10⁻⁶ C." },
        ],
      },
      {
        kind: "number",
        id: "voltage",
        prompt: "Potential of the wall's charge at the poster, in volts. Take the magnitude.",
        unit: "V",
        hints: [
          "Potential uses one power of r, and the magnitude drops the minus from the wall's charge.",
          "V = kq/r.",
          "9e9 × ({q}×10⁻⁶) / {r}.",
        ],
        solution: "The magnitude is kq/r. The signed potential is negative because the wall's charge is negative. In the uniform-field sketch, V = Ed would give the same product: (kq/r²)×r = kq/r. The two pictures agree.",
        expect: POTENTIAL,
        mistakes: [
          { value: "9e9 * (q * 1e-6) / r^2", message: "That's the field again. Potential is kq/r." },
          { value: "9e9 * (q * 1e-6)^2 / r", message: "An extra charge snuck in. Potential of one charge depends on that one charge." },
        ],
      },
      {
        kind: "number",
        id: "retreat",
        prompt: "You pull the poster out to twice the gap. The force becomes the original force multiplied by…",
        unit: "",
        hints: [
          "Nothing about the charges changed. Only r, and r is squared.",
          "(2r)² = 4 r² in the denominator.",
          "The new denominator is four times the old one, so the force gets that many times smaller.",
        ],
        solution: "Twice as far, a quarter of the force. That's why a poster that survives a brush of a sleeve lets go if you peel it out even a little. Inverse-square is the whole story of 'almost stuck, then suddenly not.'",
        expect: "1/4",
        mistakes: [
          { value: "1/2", message: "Half would be a 1/r law. The magnetic field of a long wire behaves that way. This force does not." },
          { value: "2", message: "Farther is weaker, not stronger." },
          { value: "4", message: "4 is how much the denominator grew. The force is multiplied by 1/4." },
        ],
      },
    ],
  };

  return {
    id: "boss-poster",
    title: "Boss: the poster on the wall",
    minutes: 18,
    summary: "One stuck poster, four quantities that have to agree, and a badge if they do.",
    kind: "play",
    boss: true,
    viz: "charges",
    blocks: [
      { type: "art", art: "efield" },
      {
        type: "p",
        text: "The poster is the whole chapter in one object. The force is Coulomb. The field is that force per coulomb. The potential is the energy per coulomb, and it uses one less power of r. Double the gap and the force quarters. Work the steps in order. Each one is a check on the one before it.",
      },
      {
        type: "callout",
        title: "Badge",
        text: "Clear this boss and the chapter badge is Field Walker. Hints spend stars. Show me, after you've tried a step, spends the rest of the problem.",
      },
    ],
    problems: [poster],
  };
}

export const electricChapter: Chapter = {
  id: "efields",
  number: 35,
  title: "Electric fields and potential",
  blurb: "Charges push with an inverse-square force. The field is that push per coulomb. Potential is the energy per coulomb, and a capacitor is the uniform-field version with a job.",
  college: "Electricity and magnetism: charges, fields, potential, and capacitance from the shape of the plates",
  topics: ["Coulomb's law", "Vector components", "Electric field", "Electric potential", "Parallel plates", "Capacitance"],
  art: "efield",
  badge: "Field Walker",
  lessons: [coulombLesson(), componentsLesson(), fieldLesson(), potentialLesson(), capacitorLesson(), bossLesson()],
};
