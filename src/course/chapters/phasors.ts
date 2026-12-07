import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem } from "../types";

export const PHASORS_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared. Paid once, through the existing award key. */
export const PHASORS_BOSS_BONUS = 54;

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

// --- Curated parameter sets (every set verified against src/lib/complex.ts & AC phasor algebra) ---

export const QUAD2_RECT_SETS = [
  { x: -3, y: 4 },
  { x: -4, y: 3 },
  { x: -5, y: 12 },
  { x: -12, y: 5 },
  { x: -8, y: 15 },
  { x: -15, y: 8 },
] as const;

export const POLAR_Q34_SETS = [
  { r: 10, deg: 210 },
  { r: 8, deg: 240 },
  { r: 12, deg: 300 },
  { r: 10, deg: 330 },
  { r: 6, deg: 240 },
  { r: 12, deg: 210 },
] as const;

export const DEMOIVRE_POWER_SETS = [
  { r: 2, deg: 45, n: 4 },
  { r: 2, deg: 60, n: 3 },
  { r: 3, deg: 40, n: 3 },
  { r: 2, deg: 30, n: 4 },
  { r: 2, deg: 40, n: 3 },
  { r: 3, deg: 60, n: 2 },
] as const;

export const DEMOIVRE_ROOT_SETS = [
  { r: 16, deg: 80, n: 4 },
  { r: 64, deg: 90, n: 3 },
  { r: 81, deg: 120, n: 4 },
  { r: 32, deg: 100, n: 5 },
  { r: 64, deg: 180, n: 6 },
  { r: 125, deg: 150, n: 3 },
] as const;

export const CARDIOID_AMPS = [1.5, 2.5, 3, 3.5, 5, 6] as const;

export const ROSE_SETS = [
  { amp: 2, k: 3 },
  { amp: 3, k: 5 },
  { amp: 4, k: 3 },
  { amp: 5, k: 3 },
  { amp: 4, k: 5 },
  { amp: 2, k: 5 },
] as const;

export const CAP_REACTANCE_SETS = [
  { f: 100, CuF: 10 },
  { f: 200, CuF: 20 },
  { f: 500, CuF: 4 },
  { f: 1000, CuF: 0.5 },
  { f: 250, CuF: 5 },
  { f: 400, CuF: 2 },
] as const;

export const IND_REACTANCE_SETS = [
  { f: 100, LmH: 50 },
  { f: 200, LmH: 40 },
  { f: 500, LmH: 25 },
  { f: 1000, LmH: 15 },
  { f: 400, LmH: 80 },
  { f: 250, LmH: 100 },
] as const;

export const FREQ_SCALING_SETS = [
  { Xc0: 120, Xl0: 40 },
  { Xc0: 160, Xl0: 60 },
  { Xc0: 200, Xl0: 80 },
  { Xc0: 240, Xl0: 100 },
  { Xc0: 180, Xl0: 50 },
  { Xc0: 300, Xl0: 75 },
] as const;

export const SERIES_RC_TRIANGLE_SETS = [
  { Vs: 10, R: 30, Xc: 40 },
  { Vs: 20, R: 80, Xc: 60 },
  { Vs: 26, R: 50, Xc: 120 },
  { Vs: 26, R: 120, Xc: 50 },
  { Vs: 17, R: 80, Xc: 150 },
  { Vs: 15, R: 60, Xc: 80 },
] as const;

export const SERIES_RC_VOLTAGE_SETS = [
  { Vs: 25, R: 150, Xc: 200 },
  { Vs: 30, R: 90, Xc: 120 },
  { Vs: 39, R: 50, Xc: 120 },
  { Vs: 34, R: 80, Xc: 150 },
  { Vs: 40, R: 160, Xc: 120 },
  { Vs: 26, R: 120, Xc: 50 },
] as const;

export const BOSS_SERIES_RC_SETS = [
  { Vs: 12, f: 1000, R: 120, CuF: 1 },
  { Vs: 15, f: 500, R: 100, CuF: 4 },
  { Vs: 20, f: 250, R: 100, CuF: 5 },
  { Vs: 10, f: 400, R: 250, CuF: 2 },
  { Vs: 18, f: 100, R: 100, CuF: 10 },
  { Vs: 24, f: 2000, R: 200, CuF: 0.25 },
] as const;

export const BOSS_SERIES_RL_SETS = [
  { Vs: 12, f: 1000, R: 120, LmH: 15 },
  { Vs: 15, f: 500, R: 60, LmH: 25 },
  { Vs: 20, f: 200, R: 80, LmH: 40 },
  { Vs: 18, f: 250, R: 100, LmH: 100 },
  { Vs: 24, f: 400, R: 150, LmH: 80 },
  { Vs: 10, f: 100, R: 50, LmH: 50 },
] as const;

/**
 * Chapter 10: Phasors and impedance.
 * Rectangular/polar conversion, De Moivre's theorem, polar curves,
 * complex impedance of R/C/L, series RC AC phasors, and a series-impedance boss.
 */
export const phasorsChapter: Chapter = {
  id: "phasors",
  number: 10,
  title: "Phasors and impedance",
  blurb: "Complex numbers, used as arrows. Rectangular, polar, De Moivre, then what a capacitor does to a sine.",
  college: "Precalculus or college algebra: complex numbers. AC circuits: impedance.",
  topics: ["Rectangular and polar form", "Euler and De Moivre", "Impedance", "Series AC"],
  art: "phasor",
  badge: "Phasor Pilot",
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
          text: "A phasor is a snapshot of a sine wave: a length (the amplitude $r$) and an angle (the phase $\\theta$). Rectangular form $a + jb$ is the exact same arrow written as horizontal and vertical steps. The converter and the practice below use $r = \\sqrt{x^2+y^2}$ and $\\theta = \\operatorname{atan2}(y, x)$ so the quadrant is part of the answer, not an afterthought.",
        },
        {
          type: "math",
          tex: "x = r\\cos\\theta, \\quad y = r\\sin\\theta, \\quad r = \\sqrt{x^2+y^2}, \\quad \\theta = \\operatorname{atan2}(y, x)",
        },
        {
          type: "callout",
          title: "Why circuits use j instead of i",
          text: "Math classes write $i = \\sqrt{-1}$, while electrical circuits already reserved $i$ for current. Engineers write $j = \\sqrt{-1}$ instead—same $90^\\circ$ rotation, same algebra. The math tools below display $i$, and the AC circuit lessons switch to $j$.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: PHASORS_FOOTER,
        },
      ],
      tool: "convert",
      problems: [toPolarQuad2Problem(), polarToRectNegRProblem()],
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
          text: "In polar form, multiplying complex numbers multiplies their lengths and adds their angles. Raising to the $n$-th power repeats that move $n$ times: $r$ becomes $r^n$ and $\\theta$ becomes $n\\theta$. That is De Moivre's theorem. Notice what it says about $j = 1\\angle 90^\\circ$: multiplying by $j$ simply rotates any phasor counterclockwise by $90^\\circ$, and dividing by $j$ rotates it clockwise by $90^\\circ$.",
        },
        {
          type: "math",
          tex: "\\left[r(\\cos\\theta + i\\sin\\theta)\\right]^n = r^n\\left(\\cos(n\\theta) + i\\sin(n\\theta)\\right)",
        },
        {
          type: "p",
          text: "The $n$-th roots undo the power: take the positive $n$-th root of the length, $r^{1/n}$, and divide the angle by $n$. Adding full $360^\\circ$ turns before dividing produces $n$ distinct roots spaced evenly by $360^\\circ/n$ around a circle.",
        },
      ],
      tool: "demoivre",
      problems: [demoivrePowerProblem(), demoivreRootsProblem()],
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
          text: "These curves come from letting the radius depend on the angle: $r(\\theta)$, plotted via $x = r\\cos\\theta$ and $y = r\\sin\\theta$. Whenever $r(\\theta)$ turns negative, the point plots at distance $|r|$ along the opposite ray $\\theta + 180^\\circ$. Seeing how radius and angle move together is the geometric habit behind reading phasor diagrams and frequency plots.",
        },
      ],
      problems: [cardioidProblem(), rosePetalsProblem()],
    },
    {
      id: "impedance",
      title: "Impedance",
      minutes: 16,
      summary: "A resistor is R. A capacitor is 1/(jωC). An inductor is jωL. Why j means a 90° rotation tied to the derivative of a sine.",
      kind: "play",
      blocks: [
        { type: "art", art: "impedance-parts" },
        {
          type: "p",
          text: "In DC circuits, Ohm's law is $V = IR$ and resistance is a single real number. In steady-state AC at angular frequency $\\omega = 2\\pi f$, a resistor still keeps voltage and current in lockstep, but capacitors and inductors shift the phase by $90^\\circ$ because their laws link voltage and current through time rates: $i = C\\,dv/dt$ and $v = L\\,di/dt$.",
        },
        {
          type: "p",
          text: "Take the derivative of a cosine wave: $\\frac{d}{dt}\\cos(\\omega t) = -\\omega\\sin(\\omega t) = \\omega\\cos(\\omega t + 90^\\circ)$. Differentiating a sinusoid multiplies its amplitude by $\\omega$ and advances its phase by $+90^\\circ$. On the complex plane, a $+90^\\circ$ rotation is multiplication by $j = 1\\angle 90^\\circ$, so every time derivative turns into multiplying by $j\\omega$.",
        },
        {
          type: "math",
          tex: "Z_R = R\\angle 0^\\circ, \\qquad Z_C = \\frac{1}{j\\omega C} = -j X_C = X_C\\angle{-90^\\circ}, \\qquad Z_L = j\\omega L = +j X_L = X_L\\angle{+90^\\circ}",
        },
        {
          type: "math",
          tex: "\\omega = 2\\pi f, \\qquad X_C = \\frac{1}{\\omega C} = \\frac{1}{2\\pi f C}, \\qquad X_L = \\omega L = 2\\pi f L",
        },
        {
          type: "p",
          text: "Put those impedances into AC Ohm's law, $\\mathbf{V} = Z\\,\\mathbf{I}$. Because $Z_L = X_L\\angle{+90^\\circ}$, an inductor's voltage **leads** its current by $90^\\circ$, and $X_L = 2\\pi f L$ grows linearly with frequency. Because $Z_C = X_C\\angle{-90^\\circ}$, a capacitor's voltage lags its current by $90^\\circ$ (**current leads voltage** by $90^\\circ$), and $X_C = 1/(2\\pi f C)$ shrinks as frequency rises—blocking DC ($f = 0$) while passing high frequencies easily.",
        },
        {
          type: "callout",
          title: "Watch the factor of 2π",
          text: "Frequency $f$ is measured in cycles per second (Hz), while angular frequency $\\omega = 2\\pi f$ is measured in radians per second. Dropping the $2\\pi$ leaves every reactance off by a factor of about $6.28$.",
        },
      ],
      problems: [capReactanceProblem(), indReactanceProblem(), freqScalingProblem()],
    },
    {
      id: "series-rc-ac",
      title: "Series RC in AC",
      minutes: 18,
      summary: "Add impedances as complex numbers. Magnitude is the amplitude ratio, angle is the phase between voltage and current, and VR and VC add by Pythagoras.",
      kind: "play",
      blocks: [
        { type: "art", art: "series-rc-ac" },
        {
          type: "p",
          text: "Put a resistor $R$ and a capacitor $C$ in series across an AC source $\\mathbf{V}_s = V_s\\angle 0^\\circ$. Just as in DC, the same current passes through both parts and series impedances add—except now they add as complex numbers: $Z = Z_R + Z_C = R - jX_C$.",
        },
        {
          type: "p",
          text: "Because $R$ points right along the real axis and $-jX_C$ points straight down along the negative imaginary axis, they form the two perpendicular legs of the **impedance triangle**. The total impedance magnitude is the hypotenuse $|Z| = \\sqrt{R^2 + X_C^2}$, and the impedance angle sits in Quadrant IV: $\\theta_Z = -\\arctan(X_C/R)$.",
        },
        {
          type: "math",
          tex: "Z = R - jX_C, \\qquad |Z| = \\sqrt{R^2 + X_C^2}, \\qquad \\theta_Z = -\\arctan\\!\\left(\\frac{X_C}{R}\\right)",
        },
        {
          type: "p",
          text: "Now divide in polar form: $\\mathbf{I} = \\mathbf{V}_s / Z = (V_s / |Z|)\\angle(0^\\circ - \\theta_Z)$. The current amplitude is $I = V_s/|Z|$, and its phase angle is $\\varphi_I = -\\theta_Z > 0$. Current leads the source voltage, though by less than $90^\\circ$ because the resistor pulls the angle partway back toward $0^\\circ$.",
        },
        {
          type: "math",
          tex: "I = \\frac{V_s}{|Z|}, \\qquad \\varphi_I = -\\theta_Z, \\qquad \\sqrt{V_R^2 + V_C^2} = V_s",
        },
        {
          type: "callout",
          title: "Why VR + VC exceeds Vs",
          text: "The resistor voltage $V_R = I R$ is in phase with current, while the capacitor voltage $V_C = I X_C$ lags current by $90^\\circ$. Because those two sine waves peak a quarter-cycle apart, their amplitudes never add straight across as $V_R + V_C$; they add by Pythagoras, $\\sqrt{V_R^2 + V_C^2} = V_s$. For example, with $R = 30\\ \\Omega$, $X_C = 40\\ \\Omega$, and $V_s = 10\\text{ V}$, $|Z| = 50\\ \\Omega$, $I = 0.2\\text{ A}$, $V_R = 6\\text{ V}$, and $V_C = 8\\text{ V}$—notice $6 + 8 = 14\\text{ V} > 10\\text{ V}$, yet $\\sqrt{6^2 + 8^2} = 10\\text{ V}$ exactly.",
        },
      ],
      problems: [rcImpedanceTriangleProblem(), rcVoltagePythagorasProblem()],
    },
    {
      id: "boss-series-impedance",
      title: "Boss: one series impedance",
      minutes: 20,
      summary: "A resistor and a reactive part at a stated frequency. Find reactance, impedance, current amplitude and phase, and check voltages by Pythagoras.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "boss-impedance" },
        {
          type: "p",
          text: "Here is the complete AC phasor workflow from bench specifications to circuit numbers. Given a source amplitude $V_s\\angle 0^\\circ$, a frequency $f$, and physical part values ($R$ with $C$ in microfarads, then $R$ with $L$ in millihenries), run the chain end to end:",
        },
        {
          type: "math",
          tex: "Z = R \\pm jX, \\qquad \\mathbf{I} = \\frac{V_s}{|Z|}\\angle(-\\theta_Z), \\qquad \\sqrt{V_R^2 + V_X^2} = V_s",
        },
        {
          type: "p",
          text: "Watch the sign of the imaginary part on each challenge: a capacitor gives $Z = R - jX_C$ so $\\theta_Z < 0$ and current **leads** ($\\varphi_I > 0$), while an inductor gives $Z = R + jX_L$ so $\\theta_Z > 0$ and current **lags** ($\\varphi_I < 0$). Use $\\sqrt{V_R^2 + V_X^2} = V_s$ as your built-in check on both.",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both series-impedance challenges completes Chapter 10 (and Unit E's phasor track), pays the boss bonus on top of the step XP, and unlocks the Phasor Pilot badge.",
        },
      ],
      problems: [bossSeriesRcProblem(), bossSeriesRlProblem()],
    },
  ],
};

// --- Lesson 1 problems ---

function toPolarQuad2Problem(): Problem {
  return {
    id: "to-polar",
    title: "Guided: rectangular to polar in Quadrant II",
    intro: "The reference angle is not the whole story. Plot the signs of $x$ and $y$ so the angle lands in the right quadrant.",
    generate: (rng) => ({ ...pick(rng, QUAD2_RECT_SETS) }),
    steps: [
      num(
        "r",
        "The point $({x}, {y})$ sits in Quadrant II. What is its radius $r$?",
        "",
        [
          "r is the straight-line distance from the origin, always taken positive in standard polar form.",
          "Use Pythagoras: r = √(x² + y²). Squaring drops any minus signs.",
          "Square {x} and {y}, add the two squares, then take the square root.",
        ],
        "$r = \\sqrt{({x})^2 + ({y})^2}$. The negative sign on $x$ disappears when squared.",
        "sqrt(x^2 + y^2)",
        [
          {
            value: "abs(x) + abs(y)",
            message: "Adding the side lengths isn't the straight-line distance. Square both coordinates, add, then take the square root.",
          },
          {
            value: "x^2 + y^2",
            message: "That is r² = x² + y². Take the square root to get r.",
          },
          {
            value: "abs(abs(x) - abs(y))",
            message: "Use Pythagoras (add the squares, then take a root) instead of subtracting the legs.",
          },
        ],
      ),
      num(
        "deg",
        "What is the principal polar angle $\\theta \\in [0^\\circ, 360^\\circ)$ for $({x}, {y})$, in degrees?",
        "deg",
        [
          "Because x < 0 and y > 0, the arrow sits in Quadrant II (between 90° and 180°).",
          "Compute the acute reference angle α = tan⁻¹(|y/x|), then subtract it from 180°: θ = 180° − α.",
          "Take the positive ratio |{y} / ({x})|, apply tan⁻¹ in degrees, and subtract that acute angle from 180°.",
        ],
        "In Quadrant II, $\\theta = 180^\\circ - \\arctan(|{y}/({x})|)$. Using $\\arctan(y/x)$ alone ignores the quadrant.",
        "180 - atan(abs(y / x)) * 180 / pi",
        [
          {
            value: "atan(y / x) * 180 / pi",
            message: "Plain tan⁻¹(y/x) returns a negative Quadrant IV angle when x < 0. Add 180° to move to Quadrant II.",
          },
          {
            value: "atan(abs(y / x)) * 180 / pi",
            message: "That is only the acute reference angle in Quadrant I. Subtract it from 180° to land in Quadrant II.",
          },
          {
            value: "180 + atan(abs(y / x)) * 180 / pi",
            message: "Adding the reference angle to 180° lands in Quadrant III (y < 0). Subtract it from 180° for Quadrant II.",
          },
          {
            value: "90 + atan(abs(y / x)) * 180 / pi",
            message: "The reference angle α = tan⁻¹(|y/x|) is measured up from the negative x-axis (180°), not from 90°.",
          },
        ],
      ),
    ],
  };
}

function polarToRectNegRProblem(): Problem {
  return {
    id: "polar-to-rect-neg-r",
    title: "Your turn: polar to rectangular and a negative-r name",
    intro: "Convert a Quadrant III or IV phasor back to $(x, y)$, then write an equivalent polar angle using a negative radius.",
    generate: (rng) => ({ ...pick(rng, POLAR_Q34_SETS) }),
    steps: [
      num(
        "x",
        "A phasor has polar form $r = {r}$ at $\\theta = {deg}^\\circ$. What is its horizontal coordinate $x$?",
        "",
        [
          "Horizontal projection uses cosine; check whether cosine is positive or negative in this quadrant.",
          "x = r · cos(θ).",
          "Multiply {r} by cos({deg}°), keeping the sign of cosine.",
        ],
        "$x = {r}\\cos({deg}^\\circ)$.",
        "r * cos(deg * pi / 180)",
        [
          {
            value: "r * sin(deg * pi / 180)",
            message: "Sine gives the vertical coordinate y. Use cosine for the horizontal coordinate x.",
          },
          {
            value: "-r * cos(deg * pi / 180)",
            message: "The size matches, but the sign is flipped. Check whether {deg}° sits left or right of the y-axis.",
          },
        ],
      ),
      num(
        "y",
        "What is its vertical coordinate $y$?",
        "",
        [
          "Vertical projection uses sine; every angle between 180° and 360° points below the real axis.",
          "y = r · sin(θ).",
          "Multiply {r} by sin({deg}°), keeping the negative sign below the horizontal axis.",
        ],
        "$y = {r}\\sin({deg}^\\circ)$.",
        "r * sin(deg * pi / 180)",
        [
          {
            value: "r * cos(deg * pi / 180)",
            message: "Cosine gives the horizontal coordinate x. Use sine for the vertical coordinate y.",
          },
          {
            value: "-r * sin(deg * pi / 180)",
            message: "Because {deg}° lies below the real axis, sin({deg}°) is negative.",
          },
        ],
      ),
      num(
        "neg-deg",
        "You can name the same point with a negative radius $r' = -{r}$. What angle $\\theta' \\in [0^\\circ, 180^\\circ)$ pairs with $r' = -{r}$?",
        "deg",
        [
          "Flipping the sign of r walks backward through the origin, so aim along the exact opposite ray.",
          "Opposite rays differ by 180°: θ' = θ − 180°.",
          "Subtract 180° from {deg}° so a negative radius lands back on the original point.",
        ],
        "Negating $r$ reverses direction by $180^\\circ$, so $(- {r}, {deg}^\\circ - 180^\\circ)$ names the exact same point.",
        "deg - 180",
        [
          {
            value: "360 - deg",
            message: "360° − θ reflects across the x-axis instead of pointing along the opposite ray. Subtract 180° from {deg}°.",
          },
          {
            value: "deg",
            message: "Keeping the same angle while flipping r puts the point across the origin. Shift the angle by 180° too.",
          },
          {
            value: "deg - 90",
            message: "90° is a quarter-turn. Reversing a ray requires a half-turn (180°).",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems ---

function demoivrePowerProblem(): Problem {
  return {
    id: "demoivre-power",
    title: "Guided: raise a polar phasor to the n-th power",
    intro: "Polar form turns repeated multiplication into one power on $r$ and one multiplication on $\\theta$.",
    generate: (rng) => ({ ...pick(rng, DEMOIVRE_POWER_SETS) }),
    steps: [
      num(
        "mag",
        "A complex number has polar form $z = {r}\\angle {deg}^\\circ$. What is the magnitude $|z^{n}|$?",
        "",
        [
          "Multiplying a complex number by itself n times multiplies its length by itself n times.",
          "By De Moivre's theorem, |zⁿ| = rⁿ.",
          "Raise the radius {r} to the power {n} (do not multiply {r} by {n}).",
        ],
        "$|z^{n}| = {r}^{n}$. Lengths multiply on every factor.",
        "r^n",
        [
          {
            value: "r * n",
            message: "De Moivre multiplies the angle by n, but raises the radius to the n-th power: rⁿ, not n·r.",
          },
          {
            value: "r",
            message: "Only numbers on the unit circle (r = 1) keep the same radius when raised to a power. Compute {r}^{n}.",
          },
        ],
      ),
      num(
        "ang",
        "What is the angle of $z^{n}$, in degrees?",
        "deg",
        [
          "Each multiplication adds another copy of the original angle.",
          "De Moivre's rule for the angle is n · θ.",
          "Multiply {deg}° by the exponent {n}.",
        ],
        "The angle multiplies by the exponent: $n\\theta = {n} \\times {deg}^\\circ$.",
        "n * deg",
        [
          {
            value: "deg + n",
            message: "Multiplying n copies adds θ to itself n times (n·θ), rather than adding the number n to θ.",
          },
          {
            value: "deg / n",
            message: "Dividing the angle by n finds an n-th root, not an n-th power.",
          },
          {
            value: "deg",
            message: "Raising to the {n}-th power rotates the arrow {n} times to {n}·{deg}°.",
          },
        ],
      ),
      num(
        "re",
        "What is the real part of $z^{n}$?",
        "",
        [
          "Once you have the new magnitude and angle, project back onto the real axis with cosine.",
          "Re(zⁿ) = rⁿ · cos(nθ).",
          "Multiply your magnitude from step 1 by cos of your angle from step 2, keeping the sign of cosine.",
        ],
        "$\\operatorname{Re}(z^{n}) = {r}^{n}\\cos({n} \\cdot {deg}^\\circ)$.",
        "r^n * cos(n * deg * pi / 180)",
        [
          {
            value: "r^n * sin(n * deg * pi / 180)",
            message: "Sine gives the imaginary part. Use cosine for the real part.",
          },
          {
            value: "-r^n * cos(n * deg * pi / 180)",
            message: "The size is right, but check the quadrant of nθ: cosine is negative there.",
          },
          {
            value: "r^n",
            message: "That is the full magnitude |zⁿ|. Multiply by cos(nθ) to project onto the real axis.",
          },
        ],
      ),
    ],
  };
}

function demoivreRootsProblem(): Problem {
  return {
    id: "demoivre-roots",
    title: "Your turn: n-th roots on a circle",
    intro: "Find the circle radius and angular spacing of all $n$ roots without multiplying out rectangular polynomials.",
    generate: (rng) => ({ ...pick(rng, DEMOIVRE_ROOT_SETS) }),
    steps: [
      num(
        "root-r",
        "Consider all {n}-th roots of $z = {r}\\angle {deg}^\\circ$. What is the radius of every root?",
        "",
        [
          "Every n-th root sits on the same circle, undoing the rⁿ step of De Moivre.",
          "Root radius = r^(1/n).",
          "Find the positive number whose {n}-th power equals {r}.",
        ],
        "Every {n}-th root has radius ${r}^{1/{n}}$.",
        "r^(1 / n)",
        [
          {
            value: "r / n",
            message: "Undoing rⁿ takes the n-th root r^(1/n), not division by n.",
          },
          {
            value: "r",
            message: "The roots sit on a smaller circle of radius r^(1/n), not r.",
          },
        ],
      ),
      num(
        "spacing",
        "The {n} distinct roots sit equally spaced on that circle. How many degrees apart are neighboring roots?",
        "deg",
        [
          "The n roots form the corners of a regular n-gon centered at the origin.",
          "One full turn is 360°, split into n equal steps: Δθ = 360° / n.",
          "Divide one full circle (360°) by {n}.",
        ],
        "Adding $360^\\circ k$ before dividing by ${n}$ spaces consecutive roots by $360^\\circ / {n}$.",
        "360 / n",
        [
          {
            value: "180 / n",
            message: "Roots divide a full 360° circle, not a 180° half-circle.",
          },
          {
            value: "deg / n",
            message: "θ/n is the angle of the first (k = 0) root, not the spacing between neighboring roots.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems ---

function cardioidProblem(): Problem {
  return {
    id: "cardioid",
    title: "Guided: read points off a cardioid",
    intro: "Evaluate $r(\\theta) = {amp}(1 - \\cos\\theta)$ at key angles and verify the shape on the grapher above.",
    generate: (rng) => ({ amp: pick(rng, CARDIOID_AMPS) }),
    steps: [
      num(
        "r180",
        "For the cardioid $r(\\theta) = {amp}(1 - \\cos\\theta)$, what is $r$ at $\\theta = 180^\\circ$?",
        "",
        [
          "Evaluate cos(180°) first, then watch the double negative inside the parentheses.",
          "Since cos(180°) = −1, the factor (1 − cos 180°) equals 1 − (−1).",
          "Double the scale factor {amp} to get the farthest point on the cardioid.",
        ],
        "$\\cos(180^\\circ) = -1$, so $r(180^\\circ) = {amp}(1 - (-1)) = 2\\cdot{amp}$, the far-left tip of the cardioid.",
        "amp * 2",
        [
          {
            value: "0",
            message: "0 occurs at θ = 0°, where cos 0° = +1 and the cardioid pinches at the origin. 180° is the opposite side.",
          },
          {
            value: "amp",
            message: "{amp} occurs at 90° and 270°, where cos θ = 0. At 180°, cos θ = −1 so (1 − cos θ) = 2.",
          },
        ],
      ),
      num(
        "r60",
        "For the same cardioid $r(\\theta) = {amp}(1 - \\cos\\theta)$, what is $r$ at $\\theta = 60^\\circ$?",
        "",
        [
          "Recall the exact unit-circle value of cos(60°).",
          "Substitute the exact value of cos(60°) into r = {amp} · (1 − cos 60°).",
          "Take half of the scale factor {amp}.",
        ],
        "$\\cos(60^\\circ) = 1/2$, so $r(60^\\circ) = {amp}(1 - 1/2) = {amp}/2$.",
        "amp * 0.5",
        [
          {
            value: "amp * 1.5",
            message: "Subtract cos(60°) from 1 instead of adding it.",
          },
          {
            value: "amp",
            message: "cos(60°) is 1/2, not 0, so the parenthesis evaluates to 1/2 rather than 1.",
          },
        ],
      ),
    ],
  };
}

function rosePetalsProblem(): Problem {
  return {
    id: "rose-petals",
    title: "Your turn: a rose curve and negative r",
    intro: "Track when a rose $r(\\theta) = {amp}\\cos({k}\\theta)$ crosses the origin and what happens once $r$ turns negative.",
    generate: (rng) => ({ ...pick(rng, ROSE_SETS) }),
    steps: [
      num(
        "first-zero",
        "For the rose $r(\\theta) = {amp}\\cos({k}\\theta)$, what is the smallest positive angle $\\theta$ (in degrees) where the curve hits the origin ($r = 0$)?",
        "deg",
        [
          "Cosine first reaches zero at 90°, so set the entire expression inside cosine equal to 90°.",
          "Solve {k} · θ = 90° for θ.",
          "Divide 90° by the petal multiplier {k}.",
        ],
        "$\\cos({k}\\theta) = 0$ first happens when ${k}\\theta = 90^\\circ$, giving $\\theta = 90^\\circ/{k}$.",
        "90 / k",
        [
          {
            value: "180 / k",
            message: "At 180°/{k}, cos({k}θ) = cos(180°) = −1, which is a petal tip rather than the origin.",
          },
          {
            value: "90",
            message: "Don't forget the factor {k} multiplying θ inside the cosine.",
          },
        ],
      ),
      choice(
        "neg-r-behavior",
        "Just past that zero, $r(\\theta)$ becomes negative. Where does the polar grapher plot those points?",
        [
          { id: "flip", label: "At distance |r| along the opposite ray (θ + 180°)" },
          { id: "skip", label: "It skips them because polar radii cannot be negative" },
          { id: "reflect", label: "Reflected across the x-axis at angle −θ" },
          { id: "origin", label: "Pinned at the origin until r turns positive again" },
        ],
        "flip",
        [
          "Think back to Lesson 1's four polar spellings of the same point.",
          "A negative radius walks backward through the origin instead of forward along ray θ.",
          "Walking backward from angle θ shifts the plotted ray by a half-turn.",
        ],
        "In polar coordinates, $(-|r|, \\theta)$ is the same point as $(|r|, \\theta + 180^\\circ)$, which is how an odd-petal rose traces its remaining petals.",
        {
          skip: "Polar curves do not drop negative r values—they plot them backward along the opposite ray, which completes the rose.",
          reflect: "Flipping the sign of r reverses both x and y (a 180° rotation through the origin), not just a mirror across the x-axis.",
          origin: "Only r = 0 sits at the origin; any nonzero negative r sits at distance |r| along the opposite ray.",
        },
      ),
    ],
  };
}

// --- Lesson 4 problems ---

function capReactanceProblem(): Problem {
  return {
    id: "cap-reactance",
    title: "Guided: angular frequency, capacitive reactance, and phase",
    intro: "Turn frequency $f$ and capacitance $C$ into $\\omega$, $X_C$, and the polar angle of $Z_C$.",
    generate: (rng) => ({ ...pick(rng, CAP_REACTANCE_SETS) }),
    steps: [
      num(
        "omega",
        "An AC source runs at $f = {f}$ Hz. What is its angular frequency $\\omega$, in rad/s? (Enter the number.)",
        "",
        [
          "Each complete cycle sweeps through 2π radians around the unit circle.",
          "Use ω = 2π f to convert cycles per second into radians per second.",
          "Multiply {f} by 2π (about 6.2832).",
        ],
        "$\\omega = 2\\pi f = 2\\pi({f})$ rad/s.",
        "2 * pi * f",
        [
          {
            value: "f",
            message: "{f} is the cyclic frequency f in Hz. Multiply by 2π to convert cycles/s into rad/s.",
          },
          {
            value: "pi * f",
            message: "One full cycle is 2π radians, not π radians. Multiply {f} by 2π.",
          },
          {
            value: "f / (2 * pi)",
            message: "Multiply f by 2π to get rad/s, rather than dividing.",
          },
        ],
      ),
      num(
        "xc",
        "A capacitor of $C = {CuF}$ µF sits in that $f = {f}$ Hz circuit. Find its capacitive reactance $X_C$.",
        "Ω",
        [
          "Higher frequency or larger capacitance makes it easier for AC to pass, so both sit in the denominator.",
          "X_C = 1 / (ωC) = 1 / (2π f C), with C converted from µF to farads (×10⁻⁶).",
          "Multiply your ω from step 1 by {CuF} × 10⁻⁶ F, then take the reciprocal.",
        ],
        "$X_C = \\dfrac{1}{2\\pi({f})({CuF}\\times 10^{-6})}$.",
        "1 / (2 * pi * f * CuF * 1e-6)",
        [
          {
            value: "1 / (f * CuF * 1e-6)",
            message: "Use angular frequency ω = 2πf in the denominator, not plain f.",
          },
          {
            value: "2 * pi * f * CuF * 1e-6",
            message: "That is ωC (susceptance in siemens). Capacitive reactance is the reciprocal 1 / (ωC).",
          },
          {
            value: "1 / (2 * pi * f * CuF)",
            message: "Convert {CuF} µF into farads ({CuF} × 10⁻⁶ F) before dividing.",
          },
        ],
      ),
      num(
        "zc-angle",
        "Written in polar form $Z_C = X_C\\angle\\theta_C$, what is the impedance angle $\\theta_C$ of an ideal capacitor (between $-180^\\circ$ and $+180^\\circ$)?",
        "deg",
        [
          "Use 1/j = −j to pull j out of the denominator of Z_C = 1 / (jωC).",
          "−j points straight down along the negative imaginary axis.",
          "A quarter-turn clockwise from the positive real axis is a negative right angle.",
        ],
        "$Z_C = 1/(j\\omega C) = -jX_C = X_C\\angle{-90^\\circ}$, so voltage lags current by $90^\\circ$ (current leads voltage).",
        "-90",
        [
          {
            value: "90",
            message: "+90° belongs to +j, which is an inductor. Because 1/j = −j, a capacitor sits at −90°.",
          },
          {
            value: "0",
            message: "0° belongs to a pure resistor, where voltage and current are in phase.",
          },
          {
            value: "180",
            message: "180° corresponds to −1 (a full flip), not −j (a quarter-turn clockwise).",
          },
        ],
      ),
    ],
  };
}

function indReactanceProblem(): Problem {
  return {
    id: "ind-reactance",
    title: "Your turn: inductive reactance and lead/lag",
    intro: "Compute $X_L = \\omega L$ for a coil in millihenries and identify whether voltage or current leads.",
    generate: (rng) => ({ ...pick(rng, IND_REACTANCE_SETS) }),
    steps: [
      num(
        "xl",
        "An inductor of $L = {LmH}$ mH carries a sinusoidal current at $f = {f}$ Hz. Find its inductive reactance $X_L$.",
        "Ω",
        [
          "An inductor opposes rapid changes in current, so its reactance grows with both frequency and inductance.",
          "X_L = ωL = 2π f L, with L converted from mH to henries (×10⁻³).",
          "Compute ω = 2π × {f} first, then multiply by {LmH} × 10⁻³ H.",
        ],
        "$X_L = 2\\pi({f})({LmH}\\times 10^{-3})$.",
        "2 * pi * f * LmH * 1e-3",
        [
          {
            value: "f * LmH * 1e-3",
            message: "Don't drop the 2π when converting f (Hz) into ω (rad/s).",
          },
          {
            value: "2 * pi * f * LmH",
            message: "Convert {LmH} mH to henries ({LmH} × 10⁻³ H) so the result is in ohms, not kilohms.",
          },
          {
            value: "1 / (2 * pi * f * LmH * 1e-3)",
            message: "1/(ωC) is capacitive reactance. Inductive reactance is directly proportional to frequency: X_L = ωL.",
          },
        ],
      ),
      choice(
        "zl-phase",
        "In that ideal inductor ($Z_L = +jX_L$), how do voltage and current compare in phase?",
        [
          { id: "v-leads", label: "Voltage leads current by 90°" },
          { id: "i-leads", label: "Current leads voltage by 90°" },
          { id: "in-phase", label: "Voltage and current are in phase (0°)" },
          { id: "opposite", label: "Voltage and current are 180° out of phase" },
        ],
        "v-leads",
        [
          "Look at AC Ohm's law V = Z_L · I = (+jX_L) · I on the complex plane.",
          "Multiplying I by +j rotates the voltage phasor counterclockwise by a quarter-turn ahead of I.",
          "A positive phase angle on Z = V/I means the voltage phasor reaches its peak ahead of the current phasor.",
        ],
        "Since $\\mathbf{V} = (X_L\\angle{+90^\\circ})\\mathbf{I}$, the inductor's voltage sits $+90^\\circ$ ahead of its current.",
        {
          "i-leads": "Current leads voltage in a capacitor (Z_C = −jX_C). In an inductor (Z_L = +jX_L), the sign is positive so voltage leads.",
          "in-phase": "0° phase shift belongs to a pure resistor, where Z_R = R is real.",
          opposite: "180° would correspond to a negative real number, not +j.",
        },
      ),
    ],
  };
}

function freqScalingProblem(): Problem {
  return {
    id: "freq-scaling",
    title: "Frequency intuition: double f, watch Xc and XL move",
    intro: "Before touching a calculator, check which way capacitive and inductive reactances move when frequency doubles.",
    generate: (rng) => ({ ...pick(rng, FREQ_SCALING_SETS) }),
    steps: [
      choice(
        "double-f-choice",
        "At frequency $f_1$, a capacitor has $X_C = {Xc0}\\ \\Omega$ and an inductor has $X_L = {Xl0}\\ \\Omega$. If you double the frequency to $2f_1$, what happens to their reactances?",
        [
          { id: "c-half-l-double", label: "XC cuts in half, and XL doubles" },
          { id: "both-double", label: "Both XC and XL double" },
          { id: "c-double-l-half", label: "XC doubles, and XL cuts in half" },
          { id: "both-same", label: "Both stay unchanged because C and L did not change" },
        ],
        "c-half-l-double",
        [
          "Check whether frequency sits in the numerator or denominator of each reactance formula.",
          "X_C = 1/(2πfC) is inversely proportional to f, while X_L = 2πfL is directly proportional to f.",
          "Replacing f with 2f divides the capacitive term by 2 and multiplies the inductive term by 2.",
        ],
        "Doubling $f$ cuts $X_C = 1/(2\\pi f C)$ in half and doubles $X_L = 2\\pi f L$.",
        {
          "both-double": "Only X_L grows with frequency; X_C has f in the denominator, so higher frequency lowers X_C.",
          "c-double-l-half": "That swaps the two formulas: capacitors pass high frequencies more easily (smaller X_C), while inductors block them (larger X_L).",
          "both-same": "C and L are fixed physical parts, but reactance measures how strongly they oppose AC at a given frequency.",
        },
      ),
      num(
        "xc-new",
        "At that doubled frequency $2f_1$, what is the capacitor's new reactance?",
        "Ω",
        [
          "At higher frequency, the capacitor offers less opposition to AC.",
          "Because X_C ∝ 1/f, doubling f cuts X_C by a factor of 2.",
          "Divide the starting reactance {Xc0} Ω by 2.",
        ],
        "$X_C(2f_1) = {Xc0}/2\\ \\Omega$.",
        "Xc0 / 2",
        [
          {
            value: "Xc0 * 2",
            message: "X_C is inversely proportional to frequency: doubling f shrinks X_C instead of doubling it.",
          },
          {
            value: "Xc0",
            message: "Reactance depends on frequency even when C stays fixed.",
          },
          {
            value: "Xc0 / 4",
            message: "X_C scales as 1/f, not 1/f². Doubling f divides X_C by 2, not 4.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 5 problems ---

function rcImpedanceTriangleProblem(): Problem {
  return {
    id: "rc-impedance-triangle",
    title: "Guided: impedance triangle and current phasor",
    intro: "Add $R$ and $-jX_C$ as perpendicular legs, then use polar division to get both the amplitude and phase of the loop current.",
    generate: (rng) => ({ ...pick(rng, SERIES_RC_TRIANGLE_SETS) }),
    schematic: (v) => ({
      kind: "ac-series-rc",
      volts: v.Vs!,
      resistors: [{ label: "R", ohms: v.R! }],
      reactanceOhms: v.Xc!,
      note: "Series RC AC circuit with source amplitude Vs at 0 degrees, resistor R, and capacitor reactance Xc",
    }),
    steps: [
      num(
        "zmag",
        "Source $V_s = {Vs}$ V ($\\angle 0^\\circ$) drives $R = {R}$ Ω in series with capacitive reactance $X_C = {Xc}$ Ω ($Z = {R} - j{Xc}\\ \\Omega$). Find the impedance magnitude $|Z|$.",
        "Ω",
        [
          "R lies along the real axis and −jX_C points straight down, forming the two legs of a right triangle.",
          "|Z| = √(R² + X_C²).",
          "Square {R} and {Xc}, add the two squares, then take the square root.",
        ],
        "$|Z| = \\sqrt{{R}^2 + {Xc}^2}\\ \\Omega$.",
        "sqrt(R^2 + Xc^2)",
        [
          {
            value: "R + Xc",
            message: "R and −jX_C are 90° apart, so they do not add arithmetically. Use Pythagoras: √(R² + X_C²).",
          },
          {
            value: "abs(R - Xc)",
            message: "The minus sign in R − jX_C means −90° on the imaginary axis, not subtraction along the real axis.",
          },
          {
            value: "R^2 + Xc^2",
            message: "That is |Z|². Take the square root to get |Z| in ohms.",
          },
        ],
      ),
      num(
        "zang",
        "What is the impedance phase angle $\\theta_Z$ (in degrees, negative because $Z$ lies in Quadrant IV)?",
        "deg",
        [
          "With positive R and negative imaginary part −X_C, the impedance arrow points into Quadrant IV.",
          "θ_Z = −tan⁻¹(X_C / R).",
          "Divide {Xc} by {R}, take tan⁻¹ in degrees, and attach the minus sign.",
        ],
        "$\\theta_Z = -\\arctan({Xc}/{R})$ in Quadrant IV.",
        "-atan(Xc / R) * 180 / pi",
        [
          {
            value: "atan(Xc / R) * 180 / pi",
            message: "The size is right, but Z = R − jX_C points below the real axis, so θ_Z is negative.",
          },
          {
            value: "-atan(R / Xc) * 180 / pi",
            message: "Tangent is imaginary over real (−X_C / R), not real over imaginary (−R / X_C).",
          },
          {
            value: "-90",
            message: "−90° would be a pure capacitor with R = 0. The resistor pulls θ_Z partway back toward 0°.",
          },
        ],
      ),
      num(
        "imag",
        "What is the loop current amplitude $I$?",
        "A",
        [
          "Ohm's law for AC amplitudes uses the impedance magnitude |Z| just like R in DC.",
          "I = V_s / |Z|.",
          "Divide {Vs} V by the |Z| you found in step 1.",
        ],
        "$I = V_s / |Z| = {Vs} / \\sqrt{{R}^2 + {Xc}^2}$ A.",
        "Vs / sqrt(R^2 + Xc^2)",
        [
          {
            value: "Vs / (R + Xc)",
            message: "Divide Vs by the vector impedance magnitude |Z|, not by the arithmetic sum R + X_C.",
          },
          {
            value: "Vs / R",
            message: "The capacitor also limits AC current; divide by total |Z|, not R alone.",
          },
          {
            value: "Vs / Xc",
            message: "Both R and X_C limit current in series; use |Z| in the denominator.",
          },
        ],
      ),
      num(
        "iphase",
        "Relative to the source voltage ($V_s\\angle 0^\\circ$), what is the phase angle $\\varphi_I$ of the current phasor $\\mathbf{I} = \\mathbf{V}_s / Z$?",
        "deg",
        [
          "In polar division, subtract the denominator's angle from the numerator's angle.",
          "φ_I = 0° − θ_Z = −θ_Z, which is positive because current leads voltage in an RC loop.",
          "Flip the sign of your θ_Z from step 2 so the current phase is positive.",
        ],
        "$\\varphi_I = 0^\\circ - \\theta_Z = +\\arctan({Xc}/{R})$: current leads the source voltage.",
        "atan(Xc / R) * 180 / pi",
        [
          {
            value: "-atan(Xc / R) * 180 / pi",
            message: "That is θ_Z, the impedance angle. Dividing V_s∠0° by |Z|∠θ_Z flips the sign: φ_I = −θ_Z > 0.",
          },
          {
            value: "atan(R / Xc) * 180 / pi",
            message: "Check the tangent ratio: θ_Z uses X_C / R, so φ_I = +tan⁻¹(X_C / R).",
          },
          {
            value: "90",
            message: "Current leads voltage by 90° only for a pure capacitor. With R in series, φ_I is strictly less than 90°.",
          },
        ],
      ),
    ],
  };
}

function rcVoltagePythagorasProblem(): Problem {
  return {
    id: "rc-voltage-pythagoras",
    title: "Your turn: orthogonal voltages VR and VC",
    intro: "Find the individual voltage amplitudes across $R$ and $C$ and see why $\\sqrt{V_R^2 + V_C^2} = V_s$ rather than $V_R + V_C = V_s$.",
    generate: (rng) => ({ ...pick(rng, SERIES_RC_VOLTAGE_SETS) }),
    schematic: (v) => ({
      kind: "ac-series-rc",
      volts: v.Vs!,
      resistors: [{ label: "R", ohms: v.R! }],
      reactanceOhms: v.Xc!,
      note: "Series RC AC circuit for finding orthogonal voltage amplitudes VR and VC",
    }),
    steps: [
      num(
        "vr",
        "For $V_s = {Vs}$ V, $R = {R}$ Ω, and $X_C = {Xc}$ Ω in series, find the voltage amplitude $V_R$ across the resistor.",
        "V",
        [
          "Find the series current amplitude I = V_s / |Z| first, then apply Ohm's law to the resistor.",
          "V_R = I · R = V_s · R / √(R² + X_C²).",
          "Compute |Z| from {R} Ω and {Xc} Ω, find I = {Vs} / |Z|, then multiply by {R} Ω.",
        ],
        "$V_R = I R = {Vs}\\cdot{R} / \\sqrt{{R}^2 + {Xc}^2}$ V.",
        "Vs * R / sqrt(R^2 + Xc^2)",
        [
          {
            value: "Vs * R / (R + Xc)",
            message: "In AC, the denominator of the voltage ratio is |Z| = √(R² + X_C²), not R + X_C.",
          },
          {
            value: "Vs * Xc / sqrt(R^2 + Xc^2)",
            message: "That is the capacitor voltage V_C. Multiply I by R to find V_R.",
          },
          {
            value: "Vs",
            message: "The source voltage splits vectorially between R and C, so V_R is smaller than {Vs} V.",
          },
        ],
      ),
      num(
        "vc",
        "Now find the voltage amplitude $V_C$ across the capacitor.",
        "V",
        [
          "The exact same series current I flows through the capacitor, so V_C = I · X_C.",
          "V_C = I · X_C = V_s · X_C / √(R² + X_C²).",
          "Multiply the series current I by {Xc} Ω (and check that √(V_R² + V_C²) equals {Vs} V).",
        ],
        "$V_C = I X_C = {Vs}\\cdot{Xc} / \\sqrt{{R}^2 + {Xc}^2}$ V, and $\\sqrt{V_R^2 + V_C^2} = {Vs}$ V.",
        "Vs * Xc / sqrt(R^2 + Xc^2)",
        [
          {
            value: "Vs - Vs * R / sqrt(R^2 + Xc^2)",
            message: "Because V_R and V_C are 90° out of phase, V_C does not equal V_s − V_R. Use V_C = I · X_C.",
          },
          {
            value: "Vs * Xc / (R + Xc)",
            message: "Divide by |Z| = √(R² + X_C²), not by the plain sum R + X_C.",
          },
          {
            value: "Vs * R / sqrt(R^2 + Xc^2)",
            message: "That is V_R. Multiply I by X_C for the capacitor voltage.",
          },
        ],
      ),
      choice(
        "pythag-why",
        "Notice that $V_R + V_C$ is larger than $V_s = {Vs}$ V. Why doesn't that break Kirchhoff's voltage law?",
        [
          { id: "quadrature", label: "VR and VC peak a quarter-cycle apart, so instantaneous voltages still sum to Vs while amplitudes add by Pythagoras" },
          { id: "extra-energy", label: "The capacitor injects extra power into the loop so the amplitudes exceed Vs" },
          { id: "kvl-fails", label: "KVL only applies to DC circuits and stops holding in AC" },
          { id: "double-count", label: "Sine-wave amplitudes always count both the positive and negative halves" },
        ],
        "quadrature",
        [
          "KVL still holds at every instant t: v_R(t) + v_C(t) = v_s(t).",
          "When one sine wave hits its peak, a wave 90° out of phase is crossing through zero.",
          "Because the two drops never reach their maxima at the same instant, their amplitudes combine as perpendicular legs of a right triangle.",
        ],
        "At every instant $v_R(t) + v_C(t) = v_s(t)$, and in phasor form $\\mathbf{V}_R + \\mathbf{V}_C = \\mathbf{V}_s$. Because $\\mathbf{V}_R \\perp \\mathbf{V}_C$, their magnitudes satisfy $\\sqrt{V_R^2 + V_C^2} = V_s$.",
        {
          "extra-energy": "A passive capacitor stores and returns energy each cycle; it never adds net power. The sum exceeds Vs only because the peaks happen at different times.",
          "kvl-fails": "KVL holds in AC at every instant and for complex phasors—just not for scalar amplitudes when phases differ.",
          "double-count": "Amplitude is peak height from zero (peak-to-peak is twice the amplitude); the extra sum comes from the 90° phase offset.",
        },
      ),
    ],
  };
}

// --- Lesson 6 (Boss) problems ---

function bossSeriesRcProblem(): Problem {
  return {
    id: "boss-series-rc",
    title: "Boss part 1: series RC at a stated frequency",
    intro: "Start from a source voltage, a frequency in Hz, a resistor, and a capacitor in µF. Solve all the way to current amplitude, phase, and capacitor voltage.",
    generate: (rng) => ({ ...pick(rng, BOSS_SERIES_RC_SETS) }),
    schematic: (v) => ({
      kind: "ac-series-rc",
      volts: v.Vs!,
      freqHz: v.f!,
      resistors: [{ label: "R", ohms: v.R! }],
      capLabel: `${v.CuF} µF`,
      note: "Series RC AC boss circuit driven at frequency f with resistor R and capacitor C",
    }),
    steps: [
      num(
        "xc",
        "An AC source $V_s = {Vs}$ V ($\\angle 0^\\circ$) at $f = {f}$ Hz drives $R = {R}$ Ω in series with $C = {CuF}$ µF. First, compute the capacitive reactance $X_C$.",
        "Ω",
        [
          "Convert f to angular frequency ω = 2πf and convert C from µF to farads.",
          "X_C = 1 / (2π f C).",
          "Compute ω = 2π × {f}, multiply by {CuF} × 10⁻⁶ F, then take the reciprocal.",
        ],
        "$X_C = 1 / (2\\pi \\cdot {f} \\cdot {CuF}\\times 10^{-6})\\ \\Omega$.",
        "1 / (2 * pi * f * CuF * 1e-6)",
        [
          {
            value: "1 / (f * CuF * 1e-6)",
            message: "Remember the 2π factor in ω = 2πf.",
          },
          {
            value: "2 * pi * f * CuF * 1e-6",
            message: "That is ωC. Take the reciprocal 1/(ωC) to get X_C in ohms.",
          },
          {
            value: "1 / (2 * pi * f * CuF)",
            message: "Convert {CuF} µF to farads ({CuF} × 10⁻⁶ F) first.",
          },
        ],
      ),
      num(
        "zmag",
        "Combine $R = {R}$ Ω and $-jX_C$ in series to find the impedance magnitude $|Z|$.",
        "Ω",
        [
          "R and −jX_C are perpendicular legs of the impedance triangle.",
          "|Z| = √(R² + X_C²).",
          "Square {R} Ω and your X_C from step 1, add the squares, then take the square root.",
        ],
        "$|Z| = \\sqrt{{R}^2 + X_C^2}\\ \\Omega$.",
        "sqrt(R^2 + (1 / (2 * pi * f * CuF * 1e-6))^2)",
        [
          {
            value: "R + 1 / (2 * pi * f * CuF * 1e-6)",
            message: "Series impedances add as vectors: √(R² + X_C²), not R + X_C.",
          },
          {
            value: "abs(R - 1 / (2 * pi * f * CuF * 1e-6))",
            message: "The minus sign in R − jX_C is a 90° phase direction, not real subtraction.",
          },
          {
            value: "R",
            message: "Include the capacitor's reactance in |Z| = √(R² + X_C²).",
          },
        ],
      ),
      num(
        "imag",
        "Find the loop current amplitude $I$.",
        "A",
        [
          "Use AC Ohm's law with the total impedance magnitude |Z|.",
          "I = V_s / |Z|.",
          "Divide the source amplitude {Vs} V by your |Z| from step 2.",
        ],
        "$I = {Vs} / |Z|$ A.",
        "Vs / sqrt(R^2 + (1 / (2 * pi * f * CuF * 1e-6))^2)",
        [
          {
            value: "Vs / (R + 1 / (2 * pi * f * CuF * 1e-6))",
            message: "Divide Vs by |Z| = √(R² + X_C²), not by R + X_C.",
          },
          {
            value: "Vs / R",
            message: "The capacitor limits current too; divide {Vs} V by the total |Z|.",
          },
          {
            value: "Vs * (2 * pi * f * CuF * 1e-6)",
            message: "That divides by X_C alone and ignores R. Use the full |Z|.",
          },
        ],
      ),
      num(
        "iphase",
        "Find the phase angle $\\varphi_I$ of the current relative to the source voltage $V_s\\angle 0^\\circ$, in degrees.",
        "deg",
        [
          "First find the impedance angle θ_Z = −tan⁻¹(X_C / R), then divide V_s∠0° by |Z|∠θ_Z.",
          "φ_I = 0° − θ_Z = +tan⁻¹(X_C / R) > 0 (current leads voltage in an RC circuit).",
          "Take tan⁻¹(X_C / {R}) in degrees and keep it positive.",
        ],
        "$\\theta_Z = -\\arctan(X_C/{R})$, so $\\varphi_I = -\\theta_Z = +\\arctan(X_C/{R})$ (current leads source voltage).",
        "atan((1 / (2 * pi * f * CuF * 1e-6)) / R) * 180 / pi",
        [
          {
            value: "-atan((1 / (2 * pi * f * CuF * 1e-6)) / R) * 180 / pi",
            message: "That is θ_Z, the impedance angle. Current phase is φ_I = −θ_Z, positive because current leads voltage in an RC loop.",
          },
          {
            value: "atan(R / (1 / (2 * pi * f * CuF * 1e-6))) * 180 / pi",
            message: "The ratio is imaginary over real (X_C / R), not R / X_C.",
          },
          {
            value: "90",
            message: "+90° is a pure capacitor. The resistor {R} Ω keeps φ_I smaller than 90°.",
          },
        ],
      ),
      num(
        "vc",
        "Find the voltage amplitude $V_C$ across the capacitor (cross-check: $\\sqrt{V_R^2 + V_C^2} = {Vs}$ V).",
        "V",
        [
          "The loop current amplitude I flows straight through the capacitor.",
          "V_C = I · X_C.",
          "Multiply your loop current I from step 3 by your reactance X_C from step 1.",
        ],
        "$V_C = I\\cdot X_C$, and with $V_R = I\\cdot{R}$ you get $\\sqrt{V_R^2 + V_C^2} = {Vs}$ V.",
        "Vs * (1 / (2 * pi * f * CuF * 1e-6)) / sqrt(R^2 + (1 / (2 * pi * f * CuF * 1e-6))^2)",
        [
          {
            value: "Vs * R / sqrt(R^2 + (1 / (2 * pi * f * CuF * 1e-6))^2)",
            message: "That is V_R across the resistor. Multiply I by X_C to get V_C.",
          },
          {
            value: "Vs * (1 / (2 * pi * f * CuF * 1e-6)) / (R + 1 / (2 * pi * f * CuF * 1e-6))",
            message: "Divide by |Z| = √(R² + X_C²), not by R + X_C.",
          },
          {
            value: "Vs - Vs * R / sqrt(R^2 + (1 / (2 * pi * f * CuF * 1e-6))^2)",
            message: "V_R and V_C are 90° apart, so V_C ≠ V_s − V_R. Use V_C = I · X_C (or √(V_s² − V_R²)).",
          },
        ],
      ),
    ],
  };
}

function bossSeriesRlProblem(): Problem {
  return {
    id: "boss-series-rl",
    title: "Boss part 2: series RL at a stated frequency",
    intro: "Swap the capacitor for an inductor in millihenries. The triangle flips above the real axis ($+jX_L$), so watch the phase sign.",
    generate: (rng) => ({ ...pick(rng, BOSS_SERIES_RL_SETS) }),
    schematic: (v) => ({
      kind: "ac-series-rl",
      volts: v.Vs!,
      freqHz: v.f!,
      resistors: [{ label: "R", ohms: v.R! }],
      indLabel: `${v.LmH} mH`,
      note: "Series RL AC boss circuit driven at frequency f with resistor R and inductor L",
    }),
    steps: [
      num(
        "xl",
        "An AC source $V_s = {Vs}$ V ($\\angle 0^\\circ$) at $f = {f}$ Hz drives $R = {R}$ Ω in series with an inductor $L = {LmH}$ mH. Compute the inductive reactance $X_L$.",
        "Ω",
        [
          "Convert f to angular frequency ω = 2πf and L from mH to henries.",
          "X_L = 2π f L.",
          "Compute ω = 2π × {f} first, then multiply by {LmH} × 10⁻³ H.",
        ],
        "$X_L = 2\\pi({f})({LmH}\\times 10^{-3})\\ \\Omega$.",
        "2 * pi * f * LmH * 1e-3",
        [
          {
            value: "f * LmH * 1e-3",
            message: "Don't forget 2π in ω = 2πf.",
          },
          {
            value: "2 * pi * f * LmH",
            message: "Convert {LmH} mH to henries ({LmH} × 10⁻³ H) before multiplying.",
          },
          {
            value: "1 / (2 * pi * f * LmH * 1e-3)",
            message: "1/(ωC) is for capacitors. For an inductor, X_L = ωL.",
          },
        ],
      ),
      num(
        "zmag",
        "Find the series impedance magnitude $|Z|$ of $Z = R + jX_L$.",
        "Ω",
        [
          "R lies along the real axis and +jX_L points straight up, forming a right triangle in Quadrant I.",
          "|Z| = √(R² + X_L²).",
          "Square {R} Ω and your X_L from step 1, add the squares, then take the square root.",
        ],
        "$|Z| = \\sqrt{{R}^2 + X_L^2}\\ \\Omega$.",
        "sqrt(R^2 + (2 * pi * f * LmH * 1e-3)^2)",
        [
          {
            value: "R + 2 * pi * f * LmH * 1e-3",
            message: "R and +jX_L are perpendicular, so combine them with Pythagoras √(R² + X_L²), not R + X_L.",
          },
          {
            value: "abs(R - 2 * pi * f * LmH * 1e-3)",
            message: "Add the squares of R and X_L under the square root instead of subtracting.",
          },
          {
            value: "R",
            message: "Include the inductor's reactance in |Z| = √(R² + X_L²).",
          },
        ],
      ),
      num(
        "iphase",
        "Find the phase angle $\\varphi_I$ of the current relative to $V_s\\angle 0^\\circ$, in degrees. Watch the sign for an inductor.",
        "deg",
        [
          "For Z = R + jX_L, the impedance angle θ_Z = +tan⁻¹(X_L / R) is positive in Quadrant I.",
          "Dividing V_s∠0° by |Z|∠θ_Z gives φ_I = 0° − θ_Z = −tan⁻¹(X_L / R) < 0 (current lags voltage).",
          "Take tan⁻¹(X_L / {R}) in degrees, then attach a minus sign because current lags voltage in an RL loop.",
        ],
        "$\\theta_Z = +\\arctan(X_L/{R})$, so $\\varphi_I = -\\theta_Z = -\\arctan(X_L/{R})$ (current lags source voltage).",
        "-atan((2 * pi * f * LmH * 1e-3) / R) * 180 / pi",
        [
          {
            value: "atan((2 * pi * f * LmH * 1e-3) / R) * 180 / pi",
            message: "That is θ_Z, the impedance angle. In an RL circuit current lags voltage, so φ_I = −θ_Z is negative.",
          },
          {
            value: "-atan(R / (2 * pi * f * LmH * 1e-3)) * 180 / pi",
            message: "Tangent is imaginary over real (X_L / R), not R / X_L.",
          },
          {
            value: "-90",
            message: "−90° would be a pure inductor with R = 0. The resistor keeps φ_I between −90° and 0°.",
          },
        ],
      ),
      num(
        "vr",
        "Find the resistor voltage amplitude $V_R$ across $R = {R}$ Ω (cross-check: $\\sqrt{V_R^2 + V_L^2} = {Vs}$ V).",
        "V",
        [
          "Find the loop current amplitude I = V_s / |Z|, then multiply by R.",
          "V_R = I · R = V_s · R / |Z|.",
          "Divide {Vs} V by your |Z| from step 2, then multiply by {R} Ω.",
        ],
        "$V_R = ({Vs}/|Z|)\\cdot{R}$ V, and with $V_L = I X_L$ you get $\\sqrt{V_R^2 + V_L^2} = {Vs}$ V.",
        "Vs * R / sqrt(R^2 + (2 * pi * f * LmH * 1e-3)^2)",
        [
          {
            value: "Vs * (2 * pi * f * LmH * 1e-3) / sqrt(R^2 + (2 * pi * f * LmH * 1e-3)^2)",
            message: "That is the inductor voltage V_L. Multiply I by R to find V_R.",
          },
          {
            value: "Vs * R / (R + 2 * pi * f * LmH * 1e-3)",
            message: "Divide by |Z| = √(R² + X_L²), not by the arithmetic sum R + X_L.",
          },
          {
            value: "Vs - Vs * (2 * pi * f * LmH * 1e-3) / sqrt(R^2 + (2 * pi * f * LmH * 1e-3)^2)",
            message: "V_R and V_L are 90° apart, so V_R ≠ V_s − V_L. Use V_R = I · R.",
          },
        ],
      ),
    ],
  };
}
