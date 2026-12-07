import type { Rng } from "../../lib/rng";
import type { Chapter, Problem } from "../types";

const FLUX = "B * area * cos(theta * pi / 180)";
const EMF_FIELD = "N * area * dB / dt";
const BAR = "B * len * speed";
const PEAK = "N * B * area * 2 * pi * f";

function fluxLesson(): Chapter["lessons"][number] {
  const face: Problem = {
    id: "face-on-flux",
    title: "Guided: face-on, then tilted",
    intro: "θ is the angle between the field and the loop's normal, the direction the loop faces. Face-on means 0°.",
    generate: (rng: Rng) => ({
      B: rng.pick([0.2, 0.4, 0.5, 0.8]),
      area: rng.pick([0.01, 0.02, 0.04, 0.05]),
    }),
    steps: [
      {
        kind: "number",
        id: "max",
        prompt: "A loop of area {area} m² faces a {B} T field straight on. Flux through the loop?",
        unit: "Wb",
        hints: [
          "Face-on means cos 0° = 1. Flux is field times area, fully.",
          "Φ = B times A. Face-on, cosine of 0° is 1, so it drops out.",
          "Multiply {B} by {area}.",
        ],
        solution: "Φ = BA = {B} × {area} weber. One weber is one tesla times one square meter. The loop is collecting every field line that hits its face.",
        expect: "B * area",
        mistakes: [
          { value: "B / area", message: "Dividing would be a field per area, which isn't a thing we use. Flux multiplies." },
          { value: "B * area * 0", message: "Zero would be the edge-on case, when the field skims the loop and the cosine is zero. This loop faces the field." },
          { value: "area", message: "Area alone isn't flux. The field has to be in the product." },
        ],
      },
      {
        kind: "number",
        id: "tilt",
        prompt: "Same loop, now with a 60° angle between the field and the normal. Flux?",
        unit: "Wb",
        hints: [
          "60° from the normal means you're halfway, in cosine, to edge-on. cos 60° = 1/2.",
          "Φ = B A cos 60°.",
          "Half of the face-on flux.",
        ],
        solution: "Φ = BA cos 60° = BA/2. The cosine is doing the projecting: only the part of the field that punches through the face counts. Skimming along the loop counts as zero.",
        expect: "B * area * cos(60 * pi / 180)",
        mistakes: [
          { value: "B * area", message: "That's the face-on flux. At 60° to the normal, multiply by cos 60°, which is 1/2." },
          { value: "B * area * sin(60 * pi / 180)", message: "Sine of 60° is the complement: the angle with the plane of the loop, not with the normal. The formula uses the angle with the normal, and cosine." },
          { value: "0", message: "Zero is 90°, edge-on. 60° still lets half the face-on flux through." },
        ],
      },
    ],
  };

  const skim: Problem = {
    id: "skim-the-loop",
    title: "Guided: the field skims the loop",
    intro: "If you measure the angle from the plane of the loop instead of from the normal, this is the case you'll get backwards.",
    generate: (rng: Rng) => ({
      B: rng.pick([0.25, 0.5, 1]),
      area: rng.pick([0.02, 0.04, 0.08]),
    }),
    steps: [
      {
        kind: "choice",
        id: "which",
        prompt: "The field lies in the plane of the loop. It doesn't punch through the face at all. The flux is…",
        choices: [
          { id: "zero", label: "Zero. The angle with the normal is 90°, and cos 90° is 0" },
          { id: "full", label: "BA. The field is touching the wire, so all of it counts" },
          { id: "half", label: "BA/2. A skim is halfway" },
        ],
        correct: "zero",
        hints: [
          "Flux cares about field lines passing through the area, not about field lines running along the wire.",
          "θ = 90° to the normal, cos 90° = 0.",
          "The flux is zero.",
        ],
        solution: "No field line passes through the face. Φ = 0. 'The field is there' is not the same as 'the field goes through the loop.'",
        wrong: {
          full: "BA is the face-on flux, when the field is square to the loop. Skimming is the opposite situation.",
          half: "Half is cos 60°, a tilt. A skim is a zero.",
        },
      },
      {
        kind: "number",
        id: "flux",
        prompt: "Enter that flux. B = {B} T, A = {area} m², field in the plane of the loop.",
        unit: "Wb",
        hints: ["The choice already named it.", "Cosine of a right angle contributes nothing.", "Enter the flux when that cosine contributes nothing."],
        solution: "Φ = BA cos 90° = 0 Wb. The values of B and A don't get a vote once the cosine is zero.",
        expect: "0",
        mistakes: [
          { value: "B * area", message: "That's the flux if the loop faced the field. The field is in the plane of the loop, so nothing passes through." },
          { value: "B * area * 0.5", message: "Half would be a 60° tilt from the normal. This one is 90°." },
        ],
      },
    ],
  };

  const yours: Problem = {
    id: "yours-flux",
    title: "Your turn: one tilt",
    intro: "Normal angle given. Cosine, not sine.",
    generate: (rng: Rng) => ({
      B: rng.pick([0.3, 0.6, 1.2]),
      area: rng.pick([0.01, 0.03, 0.05]),
      theta: 60,
    }),
    steps: [
      {
        kind: "number",
        id: "flux",
        prompt: "B = {B} T, A = {area} m², angle with the normal {theta}°. Flux?",
        unit: "Wb",
        hints: [
          "Φ = B A cos θ, and θ is measured from the normal, not from the plane of the loop.",
          "cos 60° = 1/2.",
          "Half of {B} × {area}.",
        ],
        solution: "Φ = {B} × {area} × cos({theta}°) Wb.",
        expect: FLUX,
        mistakes: [
          { value: "B * area * sin(theta * pi / 180)", message: "That's the complement, the angle measured from the plane of the loop. Use cosine of the angle with the normal." },
          { value: "B * area", message: "BA is the face-on flux. This loop is tilted 60° from the normal, so multiply by cos 60°, which is 1/2." },
          { value: "B / area", message: "Flux is a product, not a ratio." },
        ],
      },
    ],
  };

  return {
    id: "flux",
    title: "Flux is field times area, with a cosine",
    minutes: 14,
    summary: "Φ = BA cos θ. θ is from the normal. Edge-on is zero. Face-on is everything.",
    kind: "play",
    blocks: [
      { type: "art", art: "flux" },
      {
        type: "p",
        text: "Flux is a count of how much magnetic field passes through a loop. Stronger field, more flux. Bigger loop, more flux. Tilt the loop and you catch less, the way a window catches less rain when you tip it. The cosine does the tipping.",
      },
      { type: "math", tex: "\\Phi = B A \\cos\\theta" },
      {
        type: "p",
        text: "θ is the angle between the field and the normal, the arrow that sticks straight out of the loop's face. When the loop faces the field, θ = 0° and the flux is BA. When the field lies in the plane of the loop, θ = 90° and the flux is zero. People who measure the angle from the plane of the loop swap sine and cosine. Decide which angle you were handed before you touch a calculator.",
      },
      {
        type: "callout",
        title: "Math pit stop: cosine of the angle you were actually given",
        text: "cos 0° = 1, cos 60° = 1/2, cos 90° = 0. If someone says 'the field makes a 30° angle with the plane of the loop,' the angle with the normal is 60°, not 30°. Convert first, then cosine.",
      },
    ],
    problems: [face, skim, yours],
  };
}

function inductionLesson(): Chapter["lessons"][number] {
  const changing: Problem = {
    id: "changing-field",
    title: "Guided: the field itself changes",
    intro: "The loop sits still. The field through it grows. Flux changes because B changes.",
    generate: (rng: Rng) => ({
      N: rng.pick([20, 50, 100, 200]),
      area: rng.pick([0.01, 0.02, 0.04]),
      dB: rng.pick([0.2, 0.4, 0.5]),
      dt: rng.pick([0.01, 0.02, 0.04, 0.05]),
    }),
    steps: [
      {
        kind: "number",
        id: "dflux",
        prompt: "One loop, area {area} m², facing the field. The field increases by {dB} T. How much does the flux through one loop change?",
        unit: "Wb",
        hints: [
          "Face-on, so Φ = BA and the change in flux is A times the change in B.",
          "ΔΦ = A ΔB.",
          "Multiply {area} by {dB}.",
        ],
        solution: "ΔΦ = A ΔB = {area} × {dB} Wb. The area didn't change. The field did. That's one of the two ways Faraday gets a voltage: change what's hitting the loop.",
        expect: "area * dB",
        mistakes: [
          { value: "dB / area", message: "The area multiplies the change in field. Dividing would shrink the flux when the loop gets bigger, which is backwards." },
          { value: "dB", message: "A change in tesla is not yet a change in flux. Multiply by the area." },
          { value: "area", message: "The area didn't change. The field did. The product is what changed." },
        ],
      },
      {
        kind: "number",
        id: "emf",
        prompt: "The coil has {N} turns, and the change takes {dt} s. Average induced emf?",
        unit: "V",
        hints: [
          "A rate is a change divided by how long it took. More turns means each turn contributes.",
          "emf = N ΔΦ / Δt.",
          "{N} × (the flux change) / {dt}.",
        ],
        solution: "Average emf = N (A ΔB) / Δt. The calculus course writes this as a derivative, the slope at an instant. Over a short interval the slope and the rise-over-run agree. The minus sign, Lenz's law, is the next lesson. This step is the size.",
        expect: EMF_FIELD,
        mistakes: [
          { value: "area * dB / dt", message: "That's the emf of a single turn. The coil has {N} turns, and they add." },
          { value: "N * area * dB", message: "That's N times the flux change, with no rate. Divide by the time, or a slow change looks just as violent as a fast one." },
          { value: "N * area * dB * dt", message: "Multiplying by the time makes a long, slow change look bigger. The rate has time in the denominator." },
        ],
      },
    ],
  };

  const bar: Problem = {
    id: "sliding-bar",
    title: "Guided: the area changes instead",
    intro: "A bar slides on two rails in a steady field. The field isn't changing. The loop's area is.",
    generate: (rng: Rng) => ({
      B: rng.pick([0.2, 0.4, 0.5, 0.8]),
      len: rng.pick([0.1, 0.2, 0.25, 0.5]),
      speed: rng.pick([2, 4, 5]),
    }),
    steps: [
      {
        kind: "choice",
        id: "why",
        prompt: "The field is constant. Why is there still an induced emf?",
        choices: [
          { id: "area", label: "The loop's area is growing, so the flux is growing" },
          { id: "none", label: "There isn't. Faraday needs a changing field" },
          { id: "speed", label: "Any moving metal has an emf, field or not" },
        ],
        correct: "area",
        hints: [
          "Flux is B times A times a cosine. Which of those is changing?",
          "B is steady. A is not. The rails and the bar enclose more area every second.",
          "The area is changing.",
        ],
        solution: "Φ = BA, and A is changing. Faraday cares about the flux changing, not about which letter you blame. A changing field and a changing area are the same law.",
        wrong: {
          none: "A changing field is one way. A changing area is the other. Generators usually change the angle, which is a third costume on the same law.",
          speed: "Motion alone, with no field and no changing flux, doesn't induce anything. The field has to be there so that a bigger loop catches more of it.",
        },
      },
      {
        kind: "number",
        id: "emf",
        prompt: "Field {B} T, pointing straight through the loop. The bar is {len} m wide and slides at {speed} m/s, square to its length and to the field. Induced emf?",
        unit: "V",
        hints: [
          "Each second the area grows by length times speed. ΔΦ/Δt = B × L × v.",
          "emf = B L v.",
          "Multiply {B} × {len} × {speed}.",
        ],
        solution: "emf = Bℓv = {B} × {len} × {speed} volts. This is N = 1. The three directions are mutually perpendicular. If the bar slid along the field, the area wouldn't grow and the emf would be zero.",
        expect: BAR,
        mistakes: [
          { value: "B * len / speed", message: "Faster motion changes the area faster, so the emf grows with speed. Speed is in the numerator." },
          { value: "B * speed", message: "The width of the bar is the side that's sweeping out area. Leave it out and a wider loop looks the same as a narrow one." },
          { value: "len * speed", message: "That's the area per second, with no field. Flux still needs B." },
        ],
      },
    ],
  };

  const yours: Problem = {
    id: "yours-rate",
    title: "Your turn: a rate",
    intro: "Field change, many turns, a stopwatch. Rise over run.",
    generate: (rng: Rng) => ({
      N: rng.pick([10, 40, 80]),
      area: rng.pick([0.02, 0.05]),
      dB: rng.pick([0.1, 0.3, 0.6]),
      dt: rng.pick([0.02, 0.05, 0.1]),
    }),
    steps: [
      {
        kind: "number",
        id: "emf",
        prompt: "{N} turns, area {area} m², face-on. The field changes by {dB} T in {dt} s. Average emf?",
        unit: "V",
        hints: ["emf = N A ΔB / Δt.", "Change in flux, divided by time, times turns.", "{N} × {area} × {dB} / {dt}."],
        solution: "emf = {N} × {area} × {dB} / {dt} V.",
        expect: EMF_FIELD,
        mistakes: [
          { value: "N * area * dB * dt", message: "Time goes in the denominator. This is a rate." },
          { value: "area * dB / dt", message: "Missing the turns." },
          { value: "N * dB / dt", message: "Missing the area. A bigger loop catches a bigger change in flux." },
        ],
      },
    ],
  };

  return {
    id: "induction",
    title: "A changing flux makes a voltage",
    minutes: 16,
    summary: "Average emf = N ΔΦ/Δt. Change the field, or change the area.",
    kind: "play",
    blocks: [
      { type: "art", art: "faraday" },
      {
        type: "p",
        text: "Faraday's law: if the flux through a coil changes, the coil becomes a source. The average voltage is the number of turns times how fast the flux is changing. Size only. The direction is the next lesson, and it gets its own minus sign.",
      },
      { type: "math", tex: "\\mathcal{E}_{\\mathrm{avg}} = N\\,\\dfrac{\\Delta\\Phi}{\\Delta t}" },
      {
        type: "p",
        text: "Two ways to change the flux show up constantly. Change the field, as when a current in a nearby coil ramps up. Or change the area, as when a bar slides along rails and the loop grows. A generator changes the angle instead, which changes the cosine. Same law, three costumes.",
      },
      {
        type: "callout",
        title: "Math pit stop: rates of change",
        text: "A rate is a change divided by how long the change took. Rise over run. ΔΦ/Δt is the slope of the flux graph across the interval you were given. A derivative is that same slope, squeezed onto an instant. You don't need the squeeze yet. If the interval is short and the change is steady, they match. Watch the units: webers per second come out in volts.",
      },
    ],
    problems: [changing, bar, yours],
  };
}

function lenzLesson(): Chapter["lessons"][number] {
  const approach: Problem = {
    id: "approach",
    title: "Guided: a magnet coming in",
    intro: "The induced current opposes the change. It does not oppose the field itself.",
    generate: (rng: Rng) => ({
      N: rng.pick([50, 100]),
      dFlux: rng.pick([0.002, 0.004, 0.005]),
      dt: rng.pick([0.01, 0.02, 0.05]),
    }),
    steps: [
      {
        kind: "choice",
        id: "dir",
        prompt: "The north pole of a magnet approaches a loop, so the flux away-from-you through the loop is increasing. The induced current makes its own field that…",
        choices: [
          { id: "repel", label: "Points toward you, opposing the increase, which repels the incoming north pole" },
          { id: "help", label: "Points away from you, helping the increase, which pulls the magnet in" },
          { id: "zero", label: "Is zero, because Lenz only applies when the magnet is leaving" },
        ],
        correct: "repel",
        hints: [
          "Nature resists the change in flux. The flux away-from-you is growing, so the induced field tries to cancel that growth.",
          "The induced field points against the incoming field. Two norths repel.",
          "The loop repels the approaching magnet.",
        ],
        solution: "The induced field opposes the increase. It points back at the incoming north pole, and the magnet feels a push away. You have to do work to shove the magnet in. That work is where the electrical energy comes from. Lenz is energy conservation in a costume.",
        wrong: {
          help: "Helping the change would make a free energy machine: the magnet would get sucked in and the current would grow by itself. The induced field opposes the change.",
          zero: "Approaching is a change. Leaving is a different change. Both induce a current.",
        },
      },
      {
        kind: "number",
        id: "size",
        prompt: "Separate question, just the size. {N} turns, flux through one turn increases by {dFlux} Wb in {dt} s. Average emf?",
        unit: "V",
        hints: [
          "The direction was the choice. The size is still N ΔΦ/Δt.",
          "emf = N × ΔΦ / Δt.",
          "{N} × {dFlux} / {dt}.",
        ],
        solution: "emf = {N} × {dFlux} / {dt} volts. The minus sign in the full statement of Faraday's law is the direction you already chose. Don't put a minus on this magnitude.",
        expect: "N * dFlux / dt",
        mistakes: [
          { value: "dFlux / dt", message: "That's one turn. Multiply by {N}." },
          { value: "N * dFlux * dt", message: "Time is in the denominator. A quicker shove is a bigger voltage." },
          { value: "-(N * dFlux / dt)", message: "The size is positive. The minus sign was the direction, and you already answered that as a choice." },
        ],
      },
    ],
  };

  const leaving: Problem = {
    id: "leaving",
    title: "Guided: the magnet leaves",
    intro: "The change reversed. The opposition reverses with it.",
    generate: () => ({ one: 1 }),
    steps: [
      {
        kind: "choice",
        id: "dir",
        prompt: "The north pole is pulled back out of the loop, so the away-from-you flux is decreasing. The induced current…",
        choices: [
          { id: "attract", label: "Attracts the magnet back, trying to keep the flux from falling" },
          { id: "repel", label: "Repels the magnet, same as when it was approaching" },
          { id: "same", label: "Stops, because a decreasing flux is not a changing flux" },
        ],
        correct: "attract",
        hints: [
          "Oppose the change. The change is a decrease, so the loop tries to maintain the flux.",
          "To maintain an away-from-you flux, the loop's field points away from you, which attracts the departing north pole.",
          "The loop tugs the magnet back in.",
        ],
        solution: "Decreasing flux is opposed by a current that tries to keep the old flux. The loop attracts the leaving magnet. You do work pulling it out. Approaching repels, leaving attracts. Both are 'please stop changing the flux.'",
        wrong: {
          repel: "Repel was the approaching case. The change has flipped, so the opposition flips.",
          same: "A decrease is a change. ΔΦ is negative, and it is not zero.",
        },
      },
    ],
  };

  const yours: Problem = {
    id: "yours-lenz",
    title: "Your turn: the bulb makes the crank harder",
    intro: "A coil spinning in a field, connected to a bulb. Then the bulb is unscrewed.",
    generate: () => ({ one: 1 }),
    steps: [
      {
        kind: "choice",
        id: "hard",
        prompt: "Why is the crank harder to turn when the bulb is lit?",
        choices: [
          { id: "lenz", label: "The induced current makes a torque that opposes the spin. You push against it" },
          { id: "friction", label: "The bulb adds friction inside the coil" },
          { id: "lighter", label: "It isn't harder. Lighting the bulb makes the crank easier, because energy is leaving" },
        ],
        correct: "lenz",
        hints: [
          "If the crank got easier when you took energy out, you'd have a free generator.",
          "Induced current opposes the change that made it. The change is the spinning.",
          "The magnetic torque fights the crank.",
        ],
        solution: "The lit bulb means current is flowing. That current, in the magnetic field, feels a force, and the force opposes the motion. The electrical energy in the bulb is the mechanical work you did against that opposition. Unscrew the bulb, the current stops, the opposing torque stops, and the crank goes light.",
        wrong: {
          friction: "The bulb isn't rubbing on the coil. The opposition is magnetic, and it vanishes when the circuit opens.",
          lighter: "Easier would be energy for free. Lenz says the opposite: taking energy out makes the source of the change harder to drive.",
        },
      },
    ],
  };

  return {
    id: "lenz",
    title: "The induced current fights the change",
    minutes: 14,
    summary: "Lenz's law is the minus sign. Oppose the change in flux, not the field itself.",
    kind: "play",
    blocks: [
      { type: "art", art: "faraday" },
      {
        type: "p",
        text: "The size of the induced voltage was the previous lesson. The direction is this one. The induced current flows so that its own field opposes the change in flux. Not the flux. The change. If the flux is growing, the induced field tries to cancel the growth. If the flux is shrinking, the induced field tries to replace what's leaving.",
      },
      {
        type: "p",
        text: "That opposition is why generators feel heavy when you draw current, and why a magnet falling through a copper tube drifts down slowly. The tube's induced currents repel the magnet on the way in and attract it on the way out. Both drag. If the law went the other way, the magnet would accelerate itself and you'd get energy from nowhere.",
      },
      {
        type: "callout",
        title: "Say it this way",
        text: "Oppose the change. Approaching magnet: repel it. Leaving magnet: attract it back. Switch a current on nearby: the neighbor fights the rise. Switch it off: the neighbor tries to keep it going. That last one is an inductor in one sentence.",
      },
    ],
    problems: [approach, leaving, yours],
  };
}

function generatorLesson(): Chapter["lessons"][number] {
  const peak: Problem = {
    id: "spin-peak",
    title: "Guided: from turns per second to a peak voltage",
    intro: "A coil spins at a steady rate in a steady field. The angle changes. The flux is a cosine. The voltage is a sine.",
    generate: (rng: Rng) => ({
      N: rng.pick([50, 100, 200]),
      B: rng.pick([0.1, 0.2, 0.5]),
      area: rng.pick([0.005, 0.01, 0.02]),
      f: rng.pick([5, 10, 20]),
    }),
    steps: [
      {
        kind: "number",
        id: "omega",
        prompt: "The coil spins at {f} revolutions per second. What is ω, in radians per second?",
        unit: "",
        hints: [
          "One revolution is 2π radians. Frequency is revolutions per second.",
          "ω = 2π times the frequency. One full turn is 2π radians.",
          "2 × π × {f}.",
        ],
        solution: "ω = 2πf = 2π×{f} rad/s. Hertz are full turns. The calculus, and the sine wave, want radians.",
        expect: "2 * pi * f",
        mistakes: [
          { value: "f", message: "That's the frequency in hertz, not the angular speed. Multiply by 2π." },
          { value: "2 * f", message: "2π is about 6.28, not 2. A full circle is 2π radians." },
          { value: "pi * f", message: "That's half a circle per turn. A full revolution is 2π." },
        ],
      },
      {
        kind: "number",
        id: "peak",
        prompt: "{N} turns, field {B} T, area {area} m², spinning at {f} Hz. Peak emf?",
        unit: "V",
        hints: [
          "The flux is NBA cos(ωt). The rate of change of a cosine is a sine, and the amplitude picks up a factor of ω.",
          "Peak emf = N B A ω.",
          "{N} × {B} × {area} × 2π × {f}.",
        ],
        solution: "Peak emf = NBAω = {N}×{B}×{area}×2π×{f} volts. The picture in this lesson draws the coil and both curves. Flux is the cosine. Voltage is the sine.",
        expect: PEAK,
        mistakes: [
          { value: "N * B * area * f", message: "That uses frequency instead of angular speed. Multiply by 2π as well." },
          { value: "N * B * area", message: "That's the maximum flux linkage, in weber-turns, not the voltage. Voltage is how fast that linkage is changing, so ω has to enter." },
          { value: "B * area * 2 * pi * f", message: "Missing the turns. Every turn contributes." },
        ],
      },
    ],
  };

  const when: Problem = {
    id: "when-peak",
    title: "Guided: the voltage peaks when the flux doesn't",
    intro: "The slope is largest where the cosine is crossing zero, not where the cosine is at its peak.",
    generate: (rng: Rng) => ({
      N: rng.pick([40, 80]),
      B: rng.pick([0.2, 0.5]),
      area: rng.pick([0.01, 0.02]),
      f: rng.pick([10, 15]),
    }),
    steps: [
      {
        kind: "choice",
        id: "when",
        prompt: "At what position is the induced emf largest?",
        choices: [
          { id: "edge", label: "Edge-on, when the flux is zero and changing the fastest" },
          { id: "face", label: "Face-on, when the flux is at its maximum" },
          { id: "always", label: "It's constant. A steady spin means a steady voltage" },
        ],
        correct: "edge",
        hints: [
          "Voltage follows the rate of change of flux, not the flux.",
          "A cosine is flat at its peak. The slope there is zero. The slope is steepest as it crosses zero.",
          "Edge-on. The flux is changing fastest there, so the emf peaks.",
        ],
        solution: "Face-on, the flux is max and, for that instant, not changing. The emf is zero. Edge-on, the flux is zero and whipping through its fastest change. The emf peaks. Generators are built so you remember this, usually the hard way.",
        wrong: {
          face: "Maximum flux is a flat hilltop on the graph. The slope there is zero, so the emf is zero. The peak voltage is at the steepest slope.",
          always: "A steady spin makes a sine wave, not a constant. The angle keeps changing, and the cosine of a changing angle is not a constant slope.",
        },
      },
      {
        kind: "number",
        id: "at-30",
        prompt: "Same coil: {N} turns, {B} T, {area} m², {f} Hz. The instantaneous emf when the angle is 30° past face-on? sin 30° = 1/2.",
        unit: "V",
        hints: [
          "The instantaneous emf is (peak) times sin θ, if θ = 0 is face-on.",
          "At 30°, that's half the peak.",
          "Half of N B A ω.",
        ],
        solution: "emf = NBAω sin 30° = half the peak. Using cosine here would describe the flux, not the voltage.",
        expect: "N * B * area * 2 * pi * f * sin(30 * pi / 180)",
        mistakes: [
          { value: "N * B * area * 2 * pi * f", message: "That's the peak, which happens at 90°, not at 30°. Multiply by sin 30°." },
          { value: "N * B * area * 2 * pi * f * cos(30 * pi / 180)", message: "Cosine tracks the flux. The voltage tracks the sine." },
          { value: "N * B * area * sin(30 * pi / 180)", message: "Half of the max flux linkage, not half of the peak voltage. ω still has to be in there." },
        ],
      },
    ],
  };

  const transformer: Problem = {
    id: "step-down",
    title: "Your turn: a transformer is Faraday, shared",
    intro: "Two coils on the same changing flux. Each turn gets the same emf. More turns, more voltage.",
    generate: (rng: Rng) =>
      rng.pick([
        { Vp: 120, Np: 600, Ns: 30 },
        { Vp: 120, Np: 600, Ns: 50 },
        { Vp: 120, Np: 480, Ns: 40 },
        { Vp: 24, Np: 400, Ns: 50 },
        { Vp: 12, Np: 300, Ns: 75 },
      ]),
    steps: [
      {
        kind: "number",
        id: "vs",
        prompt: "An ideal transformer. Primary {Vp} V, {Np} turns. Secondary {Ns} turns. Secondary voltage?",
        unit: "V",
        hints: [
          "The same changing flux threads every turn of both coils, so the volts per turn match.",
          "Vs / Vp = Ns / Np.",
          "{Vp} × {Ns} / {Np}.",
        ],
        solution: "Vs = Vp × Ns / Np. Fewer secondary turns, lower voltage. This is a step-down. It is not a source of free energy: the secondary current is larger by the same ratio, and the power out matches the power in, ignoring heat.",
        expect: "Vp * Ns / Np",
        mistakes: [
          { value: "Vp * Np / Ns", message: "The turns ratio is upside down. Voltage follows the coil you're asking about. Fewer secondary turns means less voltage, not more." },
          { value: "Ns / Np", message: "That's the ratio, not the voltage. Multiply by the primary voltage." },
          { value: "Vp * Ns * Np", message: "The primary turns belong in the denominator. Volts per turn is Vp/Np." },
        ],
      },
      {
        kind: "choice",
        id: "current",
        prompt: "The secondary has fewer turns, so its voltage is lower. For an ideal transformer, the secondary current is…",
        choices: [
          { id: "higher", label: "Higher than the primary current, so the power can match" },
          { id: "lower", label: "Lower, because everything on the secondary got smaller" },
          { id: "same", label: "The same. Current doesn't know about turns" },
        ],
        correct: "higher",
        hints: [
          "Power in equals power out, ideally. P = VI.",
          "If V goes down, I goes up to keep VI the same.",
          "The current steps up.",
        ],
        solution: "Vs Is = Vp Ip, so Is / Ip = Np / Ns. Voltage steps down, current steps up. A transformer moves the product around. It doesn't create it.",
        wrong: {
          lower: "Both dropping would throw power away. The current goes the other direction from the voltage.",
          same: "Same current and a lower voltage would be less power out than in. The turns set both ratios.",
        },
      },
    ],
  };

  return {
    id: "generator",
    title: "A spinning coil, and a transformer",
    minutes: 18,
    summary: "Peak emf = NBAω, and it happens when the flux is zero. A transformer shares that changing flux between two coils.",
    kind: "play",
    viz: "generator",
    blocks: [
      { type: "art", art: "flux" },
      {
        type: "p",
        text: "Spin a coil in a steady field and the angle does the changing for you. If the coil faces the field at t = 0, the flux is NBA cos(ωt). The voltage is the rate of change of that, N times larger than one turn: emf = NBAω sin(ωt). The peak is NBAω. It happens when the sine is 1, which is when the coil is edge-on and the flux is racing through zero.",
      },
      { type: "math", tex: "\\mathcal{E}_{\\mathrm{peak}} = NBA\\omega, \\qquad \\dfrac{V_s}{V_p} = \\dfrac{N_s}{N_p}" },
      {
        type: "p",
        text: "A transformer puts two coils on the same changing flux, usually with an iron core so almost every field line hits both. Each turn, primary or secondary, gets the same emf. The voltage ratio is the turns ratio. Step down the voltage and the available current steps up. The spinning picture next to the problems plots flux and emf together, so you can see the peak of one sit on the zero of the other.",
      },
      {
        type: "callout",
        title: "Math pit stop: hertz and radians",
        text: "Frequency f is turns per second. Angular speed ω is radians per second, and one turn is 2π radians, so ω = 2πf. Leaving off the 2π is the standard miss. It shrinks the peak voltage by about 6.28.",
      },
    ],
    problems: [peak, when, transformer],
  };
}

function maxwellLesson(): Chapter["lessons"][number] {
  const stories: Problem = {
    id: "four-stories",
    title: "Guided: four sentences",
    intro: "Maxwell's equations are four facts. The college course writes them with integrals. The facts are these.",
    generate: () => ({ one: 1 }),
    steps: [
      {
        kind: "choice",
        id: "gauss-e",
        prompt: "Electric field lines start and end on charges. Which sentence is that?",
        choices: [
          { id: "charge", label: "Charges are the source of electric field" },
          { id: "mono", label: "Magnetic field lines never start or end" },
          { id: "faraday", label: "A changing magnetic field makes an electric field" },
          { id: "ampere", label: "A changing electric field makes a magnetic field" },
        ],
        correct: "charge",
        hints: [
          "This is the electric chapter, said in one line. Field lines began on plus and ended on minus.",
          "The source of E is charge.",
          "Pick the sentence about charges, not about a field that is changing.",
        ],
        solution: "Gauss's law for electricity: charges source the electric field. No charge, and the lines that enter a region leave it. A point charge is the picture you already drew.",
        wrong: {
          mono: "That's the magnetic twin: no magnetic charge, so magnetic lines close on themselves.",
          faraday: "That's Faraday, a changing B making an E. No charge required for that electric field. It's a different sentence.",
          ampere: "That's Maxwell's addition, a changing E making a B.",
        },
      },
      {
        kind: "choice",
        id: "faraday-which",
        prompt: "Which sentence is Faraday's law, the one this chapter has been calculating?",
        choices: [
          { id: "faraday", label: "A changing magnetic field makes an electric field" },
          { id: "charge", label: "Charges are the source of electric field" },
          { id: "mono", label: "Magnetic field lines close on themselves" },
          { id: "ampere", label: "A changing electric field makes a magnetic field" },
        ],
        correct: "faraday",
        hints: [
          "You computed N ΔΦ/Δt. Φ was magnetic flux. The result was a voltage, which is an electric field pushing charges around a wire.",
          "Changing B makes E.",
          "Pick the sentence whose cause is a magnetic field that is changing.",
        ],
        solution: "Faraday: a changing magnetic field produces an electric field. The emf around a loop is minus the rate of change of magnetic flux. You have been using the size of that statement since the induction lesson.",
        wrong: {
          charge: "Charges also make electric fields, but they don't have to be changing, and that isn't Faraday.",
          mono: "Closed magnetic lines are the 'no monopoles' fact. Faraday is about change.",
          ampere: "That's the mirror sentence. Faraday is changing B makes E. Maxwell's extra term is changing E makes B.",
        },
      },
      {
        kind: "choice",
        id: "mirror",
        prompt: "Maxwell added the mirror sentence. It says…",
        choices: [
          { id: "ampere", label: "A changing electric field makes a magnetic field" },
          { id: "faraday", label: "A changing magnetic field makes an electric field" },
          { id: "mono", label: "There is a magnetic charge, and it sources B the way charge sources E" },
        ],
        correct: "ampere",
        hints: [
          "Faraday already said changing B makes E. The mirror swaps the roles.",
          "Changing E makes B.",
          "Pick the sentence whose cause is an electric field that is changing.",
        ],
        solution: "A changing electric field produces a magnetic field. That term is why a capacitor can have a magnetic field in its gap while it charges, even though no charge crosses the gap. It's also why the two fields can keep each other going, which is a light wave. The wave itself is a later course.",
        wrong: {
          faraday: "That's Faraday, which you already have. Maxwell's addition is the swap.",
          mono: "There is no magnetic charge in this story. Magnetic lines stay closed. Maxwell didn't add a monopole. He added a changing electric field.",
        },
      },
    ],
  };

  const gap: Problem = {
    id: "capacitor-gap",
    title: "Guided: the gap in a charging capacitor",
    intro: "No charges jump the gap. The electric field in the gap is still changing. That is enough.",
    generate: (rng: Rng) => ({
      dV: rng.pick([6, 12, 24]),
      dtMs: rng.pick([1, 2, 4, 5]),
    }),
    steps: [
      {
        kind: "number",
        id: "rate",
        prompt: "The voltage across a capacitor rises by {dV} V in {dtMs} ms. Average rate of change of voltage, in volts per second?",
        unit: "",
        hints: [
          "A rate is the change divided by the time. Milliseconds are not seconds.",
          "Rate = ΔV / Δt, with Δt in seconds.",
          "{dV} / ({dtMs}×10⁻³).",
        ],
        solution: "ΔV/Δt = {dV} / ({dtMs}×10⁻³) V/s. The electric field in the gap is V/d, so it is changing at the same pace. That changing field is Maxwell's term.",
        expect: "dV / (dtMs / 1000)",
        mistakes: [
          { value: "dV / dtMs", message: "That treats milliseconds as seconds. A millisecond is a thousandth of a second, so the rate is a thousand times larger than dividing by the printed number." },
          { value: "dV * dtMs / 1000", message: "A rate divides by time. Multiplying makes a slow change look like a small one, backwards." },
          { value: "dtMs / 1000", message: "That's the time in seconds, not the rate. The voltage change still has to go on top." },
        ],
      },
      {
        kind: "choice",
        id: "gap-b",
        prompt: "While the capacitor is charging, is there a magnetic field in the gap?",
        choices: [
          { id: "yes", label: "Yes. The changing electric field makes one, even with no current in the gap" },
          { id: "no", label: "No. Magnetic fields come only from moving charges, and none cross the gap" },
          { id: "steady", label: "Only after the capacitor is full and the voltage has stopped changing" },
        ],
        correct: "yes",
        hints: [
          "This is the sentence you just matched. A changing electric field makes a magnetic field.",
          "The gap has a changing E and no conduction current. Maxwell's term is exactly this situation.",
          "Yes, while it's changing.",
        ],
        solution: "Yes. During the charge, E in the gap is changing, and that changing E produces B, the same way a current in the wire produces B. Once the capacitor is full and V is steady, that term shuts off. 'Only currents make B' was the story before Maxwell finished it.",
        wrong: {
          no: "That was Ampère's law before the extra term. The gap is the example that forced the extra term: the magnetic field doesn't suddenly stop at the plates.",
          steady: "Steady is when the term turns off. The magnetic field from this effect exists while the electric field is changing.",
        },
      },
    ],
  };

  const yours: Problem = {
    id: "yours-monopole",
    title: "Your turn: the missing charge",
    intro: "One fact left. Break a magnet and see what you don't get.",
    generate: () => ({ one: 1 }),
    steps: [
      {
        kind: "choice",
        id: "break",
        prompt: "You cut a bar magnet in half, hoping to isolate a north pole. What do you actually have?",
        choices: [
          { id: "two", label: "Two smaller magnets, each with a north and a south. Magnetic lines still close" },
          { id: "poles", label: "A pure north and a pure south, separated at last" },
          { id: "electric", label: "Two electric charges. Magnetism was electricity all along, and cutting releases it" },
        ],
        correct: "two",
        hints: [
          "Magnetic field lines don't start or end. Cutting the metal doesn't give them a place to stop.",
          "Each piece is a dipole.",
          "Two smaller magnets.",
        ],
        solution: "Each half is a magnet. There is no magnetic charge to isolate. Field lines that went through the bar still close through each piece. That's the second of the four facts, and it's why every B-field picture in the previous chapter was a loop.",
        wrong: {
          poles: "That's the thing the fact forbids. Nobody has isolated a magnetic monopole by cutting a magnet. You get two dipoles.",
          electric: "Cutting a magnet doesn't turn it into separated electric charge. The lines were magnetic, and they stay closed.",
        },
      },
    ],
  };

  return {
    id: "maxwell",
    title: "Four laws, told as a story",
    minutes: 16,
    summary: "Charges source E. No magnetic charge. Changing B makes E. Changing E makes B.",
    kind: "play",
    blocks: [
      { type: "art", art: "maxwell" },
      {
        type: "p",
        text: "Everything in the last three chapters is four sentences. Electric charges are where electric field lines start and end. Magnetic field lines never start or end. A changing magnetic field makes an electric field. A changing electric field makes a magnetic field. Maxwell's equations are those four sentences written so you can compute with them. This lesson stops at the sentences.",
      },
      {
        type: "p",
        text: "The third sentence is Faraday, which you can already calculate as N ΔΦ/Δt. The fourth is the one Maxwell added. Without it, a charging capacitor is an embarrassment: the wire has a current and a magnetic field, and the gap has no current, so the magnetic field would have to end. It doesn't. The changing electric field in the gap carries the magnetic field across. Put the third and fourth sentences together and a ripple of E makes a ripple of B makes a ripple of E, and the pair can travel. That's light. Building the wave is a later course, not this one.",
      },
      {
        type: "callout",
        title: "What this chapter is not",
        text: "You are not replacing the course that writes these with integrals and derivatives. You are walking in able to say what each one is for, and able to compute the Faraday piece at the level of a rate.",
      },
    ],
    problems: [stories, gap, yours],
  };
}

function bossLesson(): Chapter["lessons"][number] {
  const crank: Problem = {
    id: "crank",
    title: "A hand-crank light",
    intro: "One coil, one magnet, one bulb. Face-on flux, then a shove from face-on to edge-on, then a steady spin. The bulb is why your arm gets tired.",
    generate: (rng: Rng) => ({
      N: rng.pick([20, 40, 50]),
      B: rng.pick([0.4, 0.5]),
      area: rng.pick([0.02, 0.04]),
      dt: rng.pick([0.01, 0.02, 0.05]),
      f: rng.pick([5, 10]),
    }),
    steps: [
      {
        kind: "number",
        id: "flux",
        prompt: "One turn, area {area} m², faces a {B} T magnet. Flux through that one turn?",
        unit: "Wb",
        hints: ["Face-on, cosine is 1.", "Φ = B times A. The cosine drops out.", "{B} × {area}."],
        solution: "Φ_max = BA = {B} × {area} Wb. Edge-on, this same turn has zero flux. The whole generator lives between those two numbers.",
        expect: "B * area",
        mistakes: [
          { value: "B / area", message: "Flux multiplies field by area." },
          { value: "0", message: "Zero is the edge-on flux. This step is face-on." },
        ],
      },
      {
        kind: "number",
        id: "shove",
        prompt: "You crank the {N}-turn coil from face-on to edge-on in {dt} s. The flux through one turn goes from its maximum to zero. Average emf during that shove?",
        unit: "V",
        hints: [
          "ΔΦ for one turn is the maximum flux, because it fell to zero. Then multiply by turns and divide by time.",
          "emf = N Φ_max / Δt.",
          "{N} × (B × A) / {dt}.",
        ],
        solution: "Average emf = N BA / Δt. The flux fell by BA, the turns multiply, the time divides. This is the 'changing angle' costume of Faraday, done as one big step instead of a sine wave.",
        expect: "N * B * area / dt",
        mistakes: [
          { value: "B * area / dt", message: "That's a single turn. The coil has {N}." },
          { value: "N * B * area * dt", message: "Time divides. A slower crank is a smaller voltage." },
          { value: "N * B / area / dt", message: "Area multiplies inside the flux. Don't divide by it." },
        ],
      },
      {
        kind: "number",
        id: "peak",
        prompt: "You settle into a steady {f} turns per second. Peak emf? ω = 2πf.",
        unit: "V",
        hints: [
          "Steady spin: peak is N B A ω.",
          "Don't forget the 2π when you turn hertz into radians per second.",
          "{N} × {B} × {area} × 2π × {f}.",
        ],
        solution: "Peak = NBAω = {N}×{B}×{area}×2π×{f} V. That peak arrives at the edge-on moment, not at the face-on moment. The shove in the previous step was one pass through that neighborhood, averaged.",
        expect: PEAK,
        mistakes: [
          { value: "N * B * area * f", message: "Hertz instead of radians per second. Multiply by 2π." },
          { value: "N * B * area", message: "That's the flux linkage at face-on, not the peak voltage." },
          { value: "N * B * area / dt", message: "That's the average from the shove, which used the stopwatch. The steady spin uses the frequency, not that Δt." },
        ],
      },
      {
        kind: "choice",
        id: "tired",
        prompt: "The bulb is connected, and it lights. Compared with spinning the same coil with the wires open, the crank is…",
        choices: [
          { id: "harder", label: "Harder. The induced current opposes the spin, and the bulb's energy is your work" },
          { id: "easier", label: "Easier. The bulb is helping, because light is leaving the coil" },
          { id: "same", label: "The same. Lenz's law is about magnets, not about bulbs" },
        ],
        correct: "harder",
        hints: [
          "Open wires, no current, no opposing torque. Closed wires, current, torque.",
          "Lenz: the induced current opposes the change, and the change is your cranking.",
          "The crank fights you, because the induced current opposes the motion.",
        ],
        solution: "Harder. The lit bulb is current in the coil, and that current fights the motion that created it. The joules in the light are the joules your arm added. Open the circuit and the fight disappears. That's the whole energy story of a generator, in one crank.",
        wrong: {
          easier: "Easier would be free light. The opposition is the reason a generator needs a drive.",
          same: "Lenz applies whenever the induced current can flow. The bulb is what lets it flow.",
        },
      },
    ],
  };

  return {
    id: "boss-crank",
    title: "Boss: the crank light",
    minutes: 18,
    summary: "Flux, a shove, a steady spin, and why the bulb makes you work. Badge: Flux Keeper.",
    kind: "play",
    boss: true,
    viz: "generator",
    blocks: [
      { type: "art", art: "faraday" },
      {
        type: "p",
        text: "The crank light is Faraday with a handle. Face-on flux, then a timed trip to edge-on, then a steady spin with a peak you can put next to the picture. The last step is Lenz, and it's why the device needs you. The four Maxwell sentences are the frame around it: a magnet's field, no monopoles, a changing flux making a voltage, and, if you were charging a capacitor with that voltage, a changing electric field making its own magnetic field.",
      },
      {
        type: "callout",
        title: "Badge",
        text: "Clearing this boss awards Flux Keeper. Voltage Academy is a practice companion to your college coursework, not a replacement for it.",
      },
    ],
    problems: [crank],
  };
}

export const faradayChapter: Chapter = {
  id: "faraday",
  number: 37,
  title: "Changing fields",
  blurb: "Flux is field times area times a cosine. A changing flux induces a voltage, the induced current fights the change, and Maxwell's four laws are that story plus one mirror sentence.",
  college: "Electricity and magnetism: flux, Faraday's law, Lenz's law, generators, transformers, and Maxwell's equations as a story",
  topics: ["Magnetic flux", "Faraday's law", "Lenz's law", "Generators", "Transformers", "Maxwell's equations"],
  art: "faraday",
  badge: "Flux Keeper",
  lessons: [fluxLesson(), inductionLesson(), lenzLesson(), generatorLesson(), maxwellLesson(), bossLesson()],
};
