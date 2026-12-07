import type { Rng } from "../../lib/rng";
import type { Chapter, NumStep, Problem } from "../types";

export const AC_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared. Paid once, through the existing award key. */
export const AC_BOSS_BONUS = 48;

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

/**
 * Chapter 9: Sine waves and the unit circle.
 * Unit-circle coordinates, wall-outlet frequency and RMS, phase lead/lag,
 * average vs peak/peak-to-peak/RMS power, and an oscilloscope-reading boss.
 */
export const acChapter: Chapter = {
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
              hints: [
                "30° is the smaller acute angle in a 30-60-90 triangle, so its vertical height y is the shorter leg.",
                "On a circle of radius 1, sin θ equals opposite divided by hypotenuse.",
                "In a 30-60-90 triangle, the leg opposite 30° is half the hypotenuse—write that ratio.",
              ],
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
              hints: [
                "45° sits on the diagonal line y = x, so cos 45° and sin 45° have the same length.",
                "Put x = y into the unit-circle equation x² + y² = 1 to get 2x² = 1.",
                "Take the positive square root of 0.5 for the first-quadrant x-coordinate.",
              ],
              solution: "cos 45° = sin 45° = √2/2 ≈ 0.7071.",
              expect: "sqrt(2)/2",
              mistakes: [
                { value: "1/2", message: "1/2 is the 30° sine. At 45° the coordinates are equal, √2/2." },
                { value: "sqrt(3)/2", message: "That's cos 30° (or sin 60°), where one leg is longer than the other. At 45° the two legs match." },
              ],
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
              hints: [
                "Frequency is cycles per second. Period is seconds per cycle.",
                "Use the reciprocal relation T = 1 / f.",
                "Divide 1 second by the frequency {f} Hz to find the length of one cycle.",
              ],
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
                "Divide the peak amplitude {A} V by √2 (about 1.414).",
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
    {
      id: "phase-shift",
      title: "Phase as a head start",
      minutes: 14,
      summary: "Two sines of the same frequency, one shifted. Lead and lag on the circle, in degrees and in time.",
      kind: "play",
      blocks: [
        { type: "art", art: "ac-phase" },
        {
          type: "p",
          text: "Picture two points moving counterclockwise around the circle at the same speed $\\omega$, like two runners on a circular track holding the exact same pace. Reference point A starts at $0^\\circ$ when $t = 0$; point B starts ahead at $+\\varphi$. Because B begins farther around the circle, it hits its top peak earlier in time—so its trace sits to the left of A on a time plot.",
        },
        {
          type: "p",
          text: "That head start is the phase angle $\\varphi$ in $v(t) = A\\sin(2\\pi f t + \\varphi)$. A positive phase ($+\\varphi$) means wave B leads wave A, hitting every peak and zero-crossing earlier by $\\Delta t$. A negative phase ($-\\varphi$) means B lags A, arriving later by $\\Delta t$ (shifted to the right). Because one full $360^\\circ$ revolution takes one period $T = 1/f$, the angle shift and time shift are the same fraction of a cycle:",
        },
        {
          type: "math",
          tex: "v(t) = A\\sin(2\\pi f t + \\varphi), \\qquad \\Delta t = \\frac{|\\Delta\\varphi|}{360^\\circ}\\,T, \\qquad |\\Delta\\varphi| = 360^\\circ\\,\\frac{\\Delta t}{T}",
        },
        {
          type: "p",
          text: "Worked check: two $100\\text{ Hz}$ sines ($T = 10\\text{ ms}$) share a scope screen, and wave B peaks $1.5\\text{ ms}$ earlier than reference wave A. As a fraction of one full cycle, $1.5\\text{ ms} / 10\\text{ ms} = 0.15$. Multiplying by $360^\\circ$ gives $\\Delta\\varphi = 54^\\circ$. Because B arrives earlier, it leads A with signed phase $\\varphi = +54^\\circ$.",
        },
        {
          type: "callout",
          title: "Lead means left on the time axis",
          text: "Time runs left to right, so earlier events appear farther left. A leading wave (+φ, head start on the circle) hits its peaks earlier—shifted left of the reference. A lagging wave (−φ) hits its peaks later—shifted right.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: AC_FOOTER,
        },
      ],
      problems: [phaseFromTimeProblem(), timeFromPhaseProblem()],
    },
    {
      id: "average-peak",
      title: "Average, peak, and peak-to-peak",
      minutes: 14,
      summary: "Why a household sine averages to zero yet still heats a resistor, plus peak-to-peak and RMS.",
      kind: "play",
      blocks: [
        { type: "art", art: "ac-peak" },
        {
          type: "p",
          text: "Average a pure sine wave over one full cycle and you get exactly $0\\text{ V}$. Every positive arch up to $+A$ is matched half a cycle later by an identical negative arch down to $-A$, so the signed areas cancel out completely.",
        },
        {
          type: "p",
          text: "That zero average does not stop a toaster or lamp from heating up, because instantaneous resistor power is $p(t) = v(t)^2 / R$. Squaring the voltage flips the negative half-cycle positive—current flowing backward through a resistor warms it just as much as current flowing forward.",
        },
        {
          type: "p",
          text: "Over a full cycle, $\\sin^2(\\theta)$ oscillates symmetrically between $0$ and $1$, so its average is exactly $\\tfrac{1}{2}$. That makes average power $P_{\\mathrm{avg}} = \\tfrac{1}{2}A^2 / R = (A/\\sqrt{2})^2 / R$, which is why the equivalent DC heating voltage is $V_{\\mathrm{rms}} = A/\\sqrt{2}$. On a scope, you also often read the full vertical span from trough to crest—the peak-to-peak voltage $V_{\\mathrm{pp}} = 2A$.",
        },
        {
          type: "math",
          tex: "V_{\\mathrm{avg}} = 0, \\qquad V_{\\mathrm{pp}} = 2A, \\qquad V_{\\mathrm{rms}} = \\frac{A}{\\sqrt{2}} = \\frac{V_{\\mathrm{pp}}}{2\\sqrt{2}}, \\qquad P_{\\mathrm{avg}} = \\frac{V_{\\mathrm{rms}}^2}{R}",
        },
        {
          type: "p",
          text: "Worked check: a pure sine measures $20\\text{ V}$ peak-to-peak across a $50\\ \\Omega$ resistor. Half the vertical span is the peak amplitude $A = 20 / 2 = 10\\text{ V}$, and $V_{\\mathrm{rms}} = 10/\\sqrt{2} \\approx 7.07\\text{ V}$. The average power is $P_{\\mathrm{avg}} = V_{\\mathrm{rms}}^2 / R = (100/2)/50 = 1\\text{ W}$—exact, because squaring $V_{\\mathrm{rms}}$ turns $\\sqrt{2}$ straight back into $2$.",
        },
        {
          type: "callout",
          title: "Always check which voltage a label quotes",
          text: "Wall outlets and AC multimeters report RMS (120 Vrms). Function generators and oscilloscopes often display peak (A) or peak-to-peak (Vpp). Convert to Vrms before plugging a sine into P = V² / R.",
        },
      ],
      problems: [vppToPowerProblem(), rmsToVppProblem()],
    },
    {
      id: "boss-scope",
      title: "Boss: read a scope",
      minutes: 18,
      summary: "Read amplitude, frequency, phase, and RMS straight off an oscilloscope grid.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "ac-scope" },
        {
          type: "p",
          text: "An oscilloscope plots voltage against time on a ruled grid of squares called divisions. Two scale numbers sit along the top bezel: volts per division (height of one square) and milliseconds per division (width of one square). Read a sine $v(t) = A\\sin(2\\pi f t + \\varphi)$ off the screen in four steps:",
        },
        {
          type: "math",
          tex: "A = (\\text{peak divs})\\times(\\text{V/div}), \\qquad T = (\\text{cycle divs})\\times(\\text{time/div}), \\qquad f = \\frac{1}{T}",
        },
        {
          type: "math",
          tex: "\\varphi = \\pm 360^\\circ\\,\\frac{\\text{shift divs}}{\\text{cycle divs}}, \\qquad V_{\\mathrm{rms}} = \\frac{A}{\\sqrt{2}}",
        },
        {
          type: "p",
          text: "Worked check on the scope above ($2\\text{ V/div}$, $2.5\\text{ ms/div}$): the solid trace climbs $3$ divisions above $0\\text{ V}$, so $A = 3 \\times 2 = 6\\text{ V}$ and $V_{\\mathrm{rms}} = 6/\\sqrt{2} \\approx 4.24\\text{ V}$. One full cycle spans $4$ horizontal divisions, so $T = 4 \\times 2.5\\text{ ms} = 10\\text{ ms}$ and $f = 1 / 0.01\\text{ s} = 100\\text{ Hz}$. Finally, the solid trace crosses upward $0.5$ division to the left of the dashed $0^\\circ$ reference at $t = 0$, giving $\\varphi = +360^\\circ \\times (0.5 / 4) = +45^\\circ$.",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both oscilloscope traces completes Chapter 9, pays the boss bonus on top of the step XP, and unlocks the Scope Reader badge.",
        },
      ],
      problems: [bossScopeLeadProblem(), bossScopeLagProblem()],
    },
  ],
};

// --- Curated parameter sets (every set verified for clean grid fit and zero mistake collisions) ---

export const PHASE_FROM_TIME_SETS = [
  { f: 50, Tms: 20, dtMs: 2.5, A: 6, vPerDiv: 2, msPerDiv: 5 },
  { f: 100, Tms: 10, dtMs: 2, A: 8, vPerDiv: 4, msPerDiv: 2.5 },
  { f: 125, Tms: 8, dtMs: 1, A: 10, vPerDiv: 5, msPerDiv: 2 },
  { f: 200, Tms: 5, dtMs: 1.5, A: 6, vPerDiv: 2, msPerDiv: 1 },
  { f: 250, Tms: 4, dtMs: 0.5, A: 4, vPerDiv: 2, msPerDiv: 1 },
  { f: 50, Tms: 20, dtMs: 3, A: 10, vPerDiv: 4, msPerDiv: 5 },
] as const;

export const PHASE_LAG_SETS = [
  { f: 50, Tms: 20, lagDeg: 30, A: 10, vPerDiv: 4, msPerDiv: 5 },
  { f: 100, Tms: 10, lagDeg: 60, A: 8, vPerDiv: 4, msPerDiv: 2.5 },
  { f: 200, Tms: 5, lagDeg: 30, A: 12, vPerDiv: 4, msPerDiv: 1 },
  { f: 250, Tms: 4, lagDeg: 60, A: 6, vPerDiv: 2, msPerDiv: 1 },
  { f: 100, Tms: 10, lagDeg: 30, A: 16, vPerDiv: 8, msPerDiv: 2.5 },
  { f: 50, Tms: 20, lagDeg: 60, A: 12, vPerDiv: 5, msPerDiv: 5 },
] as const;

export const VPP_POWER_SETS = [
  { Vpp: 24, R: 36, f: 100, Tms: 10, msPerDiv: 2.5 },
  { Vpp: 40, R: 50, f: 50, Tms: 20, msPerDiv: 5 },
  { Vpp: 16, R: 32, f: 250, Tms: 4, msPerDiv: 1 },
  { Vpp: 32, R: 64, f: 200, Tms: 5, msPerDiv: 1 },
  { Vpp: 28, R: 49, f: 125, Tms: 8, msPerDiv: 2 },
  { Vpp: 60, R: 90, f: 100, Tms: 10, msPerDiv: 2.5 },
] as const;

export const RMS_BACKWARD_SETS = [
  { Vrms: 12 },
  { Vrms: 15 },
  { Vrms: 24 },
  { Vrms: 36 },
  { Vrms: 120 },
  { Vrms: 230 },
] as const;

export const BOSS_LEAD_SETS = [
  { ampDivs: 2.5, vPerDiv: 2, periodDivs: 4, msPerDiv: 2.5, shiftDivs: 0.5 },
  { ampDivs: 3, vPerDiv: 2, periodDivs: 5, msPerDiv: 1, shiftDivs: 1 },
  { ampDivs: 2, vPerDiv: 5, periodDivs: 4, msPerDiv: 5, shiftDivs: 0.5 },
  { ampDivs: 2.5, vPerDiv: 4, periodDivs: 5, msPerDiv: 2, shiftDivs: 1 },
  { ampDivs: 3, vPerDiv: 4, periodDivs: 4, msPerDiv: 1, shiftDivs: 0.5 },
  { ampDivs: 2, vPerDiv: 4, periodDivs: 5, msPerDiv: 4, shiftDivs: 1 },
] as const;

export const BOSS_LAG_SETS = [
  { ampDivs: 2, vPerDiv: 3, periodDivs: 5, msPerDiv: 1, shiftDivs: 0.5 },
  { ampDivs: 2.5, vPerDiv: 4, periodDivs: 4, msPerDiv: 2.5, shiftDivs: 0.5 },
  { ampDivs: 3, vPerDiv: 5, periodDivs: 5, msPerDiv: 4, shiftDivs: 1 },
  { ampDivs: 2, vPerDiv: 4, periodDivs: 4, msPerDiv: 0.5, shiftDivs: 0.5 },
  { ampDivs: 3, vPerDiv: 2, periodDivs: 5, msPerDiv: 2, shiftDivs: 1 },
  { ampDivs: 2.5, vPerDiv: 2, periodDivs: 4, msPerDiv: 1, shiftDivs: 0.5 },
] as const;

// --- Lesson 3 problems (Phase as a head start) ---

function phaseFromTimeProblem(): Problem {
  return {
    id: "phase-from-time",
    title: "Guided: from a time shift to phase angle",
    intro: "Wave A (dashed) is the $0^\\circ$ reference sine $v_A(t) = A\\sin(2\\pi f t)$. Wave B (solid) runs at the same frequency $f$, but hits every landmark $\\Delta t$ earlier (shifted left).",
    generate: (rng) => ({ ...pick(rng, PHASE_FROM_TIME_SETS) }),
    schematic: (v) => ({
      kind: "scope",
      volts: v.A!,
      resistors: [],
      scope: {
        amp: v.A!,
        vPerDiv: v.vPerDiv!,
        periodMs: v.Tms!,
        msPerDiv: v.msPerDiv!,
        phaseDeg: (360 * v.dtMs!) / v.Tms!,
        refAmp: v.A!,
        waveLabel: "Wave B",
        refLabel: "Wave A",
      },
      note: `Oscilloscope showing reference Wave A at ${v.f} Hz and leading Wave B shifted ${v.dtMs} ms earlier`,
    }),
    steps: [
      num(
        "period",
        "Both waves run at frequency $f = {f}$ Hz. What is the period $T$ of one complete cycle?",
        "s",
        [
          "Frequency counts cycles per second; period is seconds per cycle.",
          "Use the reciprocal relation T = 1 / f.",
          "Take the reciprocal of {f} Hz (1 divided by {f}).",
        ],
        "$T = 1 / f = 1 / {f}\\text{ s} = {Tms}\\text{ ms}$.",
        "1 / f",
        [
          {
            value: "f",
            message: "{f} is the frequency in hertz (cycles per second). Invert it to get the period in seconds.",
          },
          {
            value: "2 * pi * f",
            message: "That is angular frequency ω in radians per second, not the period T.",
          },
          {
            value: "1 / (2 * pi * f)",
            message: "Drop the 2π—period T is 1 / f, not 1 / ω.",
          },
        ],
      ),
      num(
        "phase",
        "Wave B reaches its peaks ${dtMs}$ ms earlier than reference wave A (shifted left). What is wave B's signed phase angle $\\varphi$ in degrees?",
        "deg",
        [
          "Find what fraction of one full cycle {dtMs} ms is, then convert that fraction of a circle into degrees. Earlier means leading (+).",
          "φ = +360° × (Δt / T), with Δt and T in the same time unit.",
          "Start by dividing {dtMs} ms by the period {Tms} ms to get the cycle fraction, then scale by 360°.",
        ],
        "Cycle fraction is ${dtMs} / {Tms}$. Multiplying by $360^\\circ$ with a positive leading sign gives $\\varphi = +360^\\circ \\cdot ({dtMs}/{Tms})$.",
        "360 * dtMs / Tms",
        [
          {
            value: "-360 * dtMs / Tms",
            message: "The magnitude is right, but wave B arrives earlier (shifted left), so it leads A with a positive phase angle.",
          },
          {
            value: "180 * dtMs / Tms",
            message: "One full cycle around the circle is 360°, not 180° (180° is only half a cycle).",
          },
          {
            value: "2 * pi * dtMs / Tms",
            message: "That is the phase shift in radians. Multiply the cycle fraction by 360° instead of 2π to get degrees.",
          },
          {
            value: "360 * (1 - dtMs / Tms)",
            message: "Measure the direct head start: multiply Δt / T by 360° rather than subtracting from 360°.",
          },
        ],
      ),
    ],
  };
}

function timeFromPhaseProblem(): Problem {
  return {
    id: "time-from-phase",
    title: "Your turn: lagging wave, time delay, and t = 0 height",
    intro: "Now wave B (solid) lags reference wave A (dashed) by a given angle, shifting right on the time axis: $v_B(t) = A\\sin(2\\pi f t - \\varphi_{\\text{lag}})$.",
    generate: (rng) => ({ ...pick(rng, PHASE_LAG_SETS) }),
    schematic: (v) => ({
      kind: "scope",
      volts: v.A!,
      resistors: [],
      scope: {
        amp: v.A!,
        vPerDiv: v.vPerDiv!,
        periodMs: v.Tms!,
        msPerDiv: v.msPerDiv!,
        phaseDeg: -v.lagDeg!,
        refAmp: v.A!,
        waveLabel: "Wave B",
        refLabel: "Wave A",
      },
      note: `Oscilloscope showing reference Wave A at ${v.f} Hz and lagging Wave B delayed by ${v.lagDeg} degrees`,
    }),
    steps: [
      num(
        "delay",
        "Both waves run at $f = {f}$ Hz ($T = {Tms}$ ms), and wave B lags wave A by ${lagDeg}^\\circ$ (shifted right). How many seconds later does wave B reach its positive peak compared to wave A?",
        "s",
        [
          "Turn the phase lag into a fraction of one full 360° revolution, then take that fraction of one period T.",
          "Δt = (|Δφ| / 360°) × T = (|Δφ| / 360°) / f.",
          "Start by dividing {lagDeg}° by 360° to find the fraction of a cycle, then multiply by {Tms} ms (in seconds).",
        ],
        "$\\Delta t = ({lagDeg}^\\circ / 360^\\circ) \\cdot {Tms}\\text{ ms} = ({lagDeg}/360) / {f}\\text{ s}$.",
        "(lagDeg / 360) / f",
        [
          {
            value: "(lagDeg / 180) / f",
            message: "Divide by 360° for one full cycle, not 180° (180° is a half-cycle).",
          },
          {
            value: "(360 / lagDeg) / f",
            message: "That ratio is upside down—the delay is a fraction of one period, so put {lagDeg}° over 360°.",
          },
          {
            value: "(lagDeg / 360) * f",
            message: "Multiply the cycle fraction by the period T = 1/f, not by the frequency f.",
          },
        ],
      ),
      num(
        "v0",
        "Wave B has amplitude $A = {A}$ V and lags by ${lagDeg}^\\circ$, so $v_B(t) = {A}\\sin(2\\pi f t - {lagDeg}^\\circ)$. What is its voltage $v_B(0)$ right at $t = 0$?",
        "V",
        [
          "Substitute t = 0 into vB(t) = A sin(2πft − φ_lag); the 2πft term vanishes, leaving A sin(−φ_lag).",
          "Because sin(−θ) = −sin(θ), a lagging wave starts below zero at t = 0: vB(0) = −A sin(φ_lag).",
          "Evaluate −sin({lagDeg}°) from the unit circle and scale by {A} V.",
        ],
        "At $t = 0$, $v_B(0) = {A}\\sin(-{lagDeg}^\\circ) = -{A}\\sin({lagDeg}^\\circ)$.",
        "A * sin(-lagDeg * pi / 180)",
        [
          {
            value: "A * sin(lagDeg * pi / 180)",
            message: "The magnitude is right, but wave B lags (φ = −{lagDeg}°), so at t = 0 it sits below the 0 V axis (negative).",
          },
          {
            value: "-A * cos(lagDeg * pi / 180)",
            message: "That used cosine instead of sine. For v(t) = A sin(ωt + φ), use sin(φ) at t = 0.",
          },
          {
            value: "0",
            message: "Reference wave A starts at 0 V when t = 0, but lagging wave B starts behind it at angle −{lagDeg}°.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems (Average, peak, and peak-to-peak) ---

function vppToPowerProblem(): Problem {
  return {
    id: "vpp-to-power",
    title: "Guided: from peak-to-peak to RMS and average power",
    intro: "A function generator drives a pure sine wave across a resistor $R$. You measure the total vertical span $V_{\\mathrm{pp}}$ from trough to crest on the scope.",
    generate: (rng) => ({ ...pick(rng, VPP_POWER_SETS) }),
    schematic: (v) => ({
      kind: "scope",
      volts: v.Vpp! / 2,
      resistors: [],
      scope: {
        amp: v.Vpp! / 2,
        vPerDiv: v.Vpp! / 4,
        periodMs: v.Tms!,
        msPerDiv: v.msPerDiv!,
        phaseDeg: 0,
        waveLabel: "CH1",
      },
      note: `Oscilloscope showing a ${v.Vpp} V peak-to-peak sine wave centered at 0 V`,
    }),
    steps: [
      num(
        "amp",
        "The sine wave spans $V_{\\mathrm{pp}} = {Vpp}$ V peak-to-peak (centered at $0$ V). What is its peak amplitude $A$?",
        "V",
        [
          "Peak-to-peak measures the full height from the bottom trough (−A) to the top crest (+A).",
          "Amplitude is half the peak-to-peak span: A = Vpp / 2.",
          "Split the full {Vpp} V vertical span in half.",
        ],
        "Peak amplitude is half of peak-to-peak: $A = {Vpp} / 2$.",
        "Vpp / 2",
        [
          {
            value: "Vpp",
            message: "{Vpp} V is the full peak-to-peak span from −A to +A. Amplitude A is measured from 0 V to one peak.",
          },
          {
            value: "2 * Vpp",
            message: "Peak-to-peak is already twice the amplitude—divide by 2 instead of multiplying.",
          },
          {
            value: "Vpp / sqrt(2)",
            message: "Divide Vpp by 2 first to get the single-sided peak amplitude A; √2 comes in when converting peak to RMS.",
          },
        ],
      ),
      num(
        "vrms",
        "What is the RMS voltage $V_{\\mathrm{rms}}$ of this sine wave?",
        "V",
        [
          "RMS is the equivalent DC heating voltage, scaled down from the peak amplitude A.",
          "For a pure sine, Vrms = A / √2 = Vpp / (2√2).",
          "Divide your peak amplitude A from step 1 by √2 (about 1.414).",
        ],
        "$V_{\\mathrm{rms}} = A / \\sqrt{2} = ({Vpp}/2)/\\sqrt{2}$.",
        "(Vpp / 2) / sqrt(2)",
        [
          {
            value: "Vpp / sqrt(2)",
            message: "You divided Vpp by √2 instead of the peak amplitude A. Halve Vpp first, then divide by √2.",
          },
          {
            value: "Vpp / 4",
            message: "That is A / 2. A sine spends more of its cycle near the peaks, so divide A by √2 (≈ 1.414), not by 2.",
          },
          {
            value: "0",
            message: "The signed average voltage over a cycle is zero, but RMS squares first so both half-cycles contribute heat.",
          },
        ],
      ),
      num(
        "pavg",
        "This sine wave drives a resistive load $R = {R}$ Ω. What average power $P_{\\mathrm{avg}}$ does the resistor dissipate?",
        "W",
        [
          "Average power in a resistor uses Vrms in the exact same DC power formula you already know.",
          "Pavg = Vrms² / R = A² / (2R).",
          "Square your Vrms from step 2 (which simplifies cleanly to A² / 2) and divide by {R} Ω.",
        ],
        "$P_{\\mathrm{avg}} = V_{\\mathrm{rms}}^2 / R = ({Vpp}/2)^2 / (2 \\cdot {R})$.",
        "((Vpp / 2) / sqrt(2))^2 / R",
        [
          {
            value: "(Vpp / 2)^2 / R",
            message: "That is the instantaneous peak power A²/R at the crests and troughs. Average power is half as large: Vrms²/R.",
          },
          {
            value: "Vpp^2 / R",
            message: "That squared peak-to-peak instead of Vrms—eight times too large for average power.",
          },
          {
            value: "0",
            message: "Average voltage is zero, but power is v²/R ≥ 0—both positive and negative half-cycles heat the resistor.",
          },
        ],
      ),
    ],
  };
}

function rmsToVppProblem(): Problem {
  return {
    id: "rms-to-vpp",
    title: "Your turn: working backward from an AC meter reading",
    intro: "An AC multimeter reports $V_{\\mathrm{rms}}$ for a sinusoidal supply. Find the peak voltage $A$ and the full peak-to-peak swing $V_{\\mathrm{pp}}$ you would see on a scope.",
    generate: (rng) => ({ ...pick(rng, RMS_BACKWARD_SETS) }),
    steps: [
      num(
        "peak",
        "An AC voltmeter reads $V_{\\mathrm{rms}} = {Vrms}$ V for a pure sine wave. What is its peak amplitude $A$?",
        "V",
        [
          "Because a sine only touches its crest briefly each half-cycle, the peak sits higher than the RMS reading.",
          "Rearrange Vrms = A / √2 to get A = √2 · Vrms.",
          "Multiply the meter reading {Vrms} V by √2 (about 1.414).",
        ],
        "$A = \\sqrt{2}\\,V_{\\mathrm{rms}} = \\sqrt{2} \\cdot {Vrms}\\text{ V}$.",
        "Vrms * sqrt(2)",
        [
          {
            value: "Vrms / sqrt(2)",
            message: "You divided by √2 instead of multiplying—the peak amplitude is always larger than the RMS voltage.",
          },
          {
            value: "2 * Vrms",
            message: "Peak is √2 times RMS (about 1.414×), not 2× RMS.",
          },
          {
            value: "Vrms",
            message: "An AC voltmeter reports RMS, not peak. Scale up by √2 to find the crest height.",
          },
        ],
      ),
      num(
        "vpp",
        "What peak-to-peak voltage $V_{\\mathrm{pp}}$ would an oscilloscope show from trough to crest for that same ${Vrms}$ V RMS sine?",
        "V",
        [
          "Peak-to-peak spans from the negative trough (−A) all the way up to the positive crest (+A).",
          "Vpp = 2A = 2√2 · Vrms.",
          "Double the peak amplitude A you found in step 1.",
        ],
        "$V_{\\mathrm{pp}} = 2A = 2\\sqrt{2} \\cdot {Vrms}\\text{ V}$.",
        "2 * Vrms * sqrt(2)",
        [
          {
            value: "2 * Vrms",
            message: "Doubling Vrms skips the √2 factor between RMS and peak. Double the peak amplitude A instead.",
          },
          {
            value: "Vrms * sqrt(2)",
            message: "That is the single-sided peak amplitude A. Peak-to-peak runs from −A to +A, so multiply by 2.",
          },
          {
            value: "Vrms / sqrt(2)",
            message: "Peak-to-peak is the largest of the three ratings (2√2 × Vrms), not smaller than Vrms.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 5 (Boss: read a scope) problems ---

function bossScopeLeadProblem(): Problem {
  return {
    id: "boss-scope-lead",
    title: "Boss part 1: leading trace on the scope",
    intro: "Read all four parameters of the solid CH1 sine wave straight off the oscilloscope grid, using the dashed $0^\\circ$ trace as your phase reference.",
    generate: (rng) => ({ ...pick(rng, BOSS_LEAD_SETS) }),
    schematic: (v) => ({
      kind: "scope",
      volts: v.ampDivs! * v.vPerDiv!,
      resistors: [],
      scope: {
        amp: v.ampDivs! * v.vPerDiv!,
        vPerDiv: v.vPerDiv!,
        periodMs: v.periodDivs! * v.msPerDiv!,
        msPerDiv: v.msPerDiv!,
        phaseDeg: (360 * v.shiftDivs!) / v.periodDivs!,
        refAmp: v.ampDivs! * v.vPerDiv!,
        waveLabel: "CH1",
        refLabel: "REF",
      },
      note: `Oscilloscope grid at ${v.vPerDiv} V/div and ${v.msPerDiv} ms/div: CH1 peaks ${v.ampDivs} divisions above 0 V, completes one cycle in ${v.periodDivs} divisions, and crosses upward ${v.shiftDivs} divisions left of t = 0`,
    }),
    steps: [
      num(
        "amp",
        "Vertical scale is ${vPerDiv}$ V/div. The solid CH1 trace rises ${ampDivs}$ divisions from the $0$ V centerline to its crest. What is its peak amplitude $A$?",
        "V",
        [
          "Multiply the number of vertical divisions from centerline to crest by the volts-per-division scale.",
          "A = (peak divisions) × (V/div).",
          "Multiply {ampDivs} divisions by {vPerDiv} V/div.",
        ],
        "$A = {ampDivs}\\text{ div} \\times {vPerDiv}\\text{ V/div}$.",
        "ampDivs * vPerDiv",
        [
          {
            value: "2 * ampDivs * vPerDiv",
            message: "That is the full peak-to-peak span from trough to crest. Peak amplitude A is measured from 0 V to one crest.",
          },
          {
            value: "ampDivs",
            message: "That is the height in grid divisions, not volts. Multiply by {vPerDiv} V/div.",
          },
          {
            value: "ampDivs / vPerDiv",
            message: "Multiply divisions by V/div so the division units cancel, rather than dividing.",
          },
        ],
      ),
      num(
        "freq",
        "Timebase is ${msPerDiv}$ ms/div, and one complete cycle spans ${periodDivs}$ horizontal divisions. What is the frequency $f$?",
        "Hz",
        [
          "First find the period T of one full cycle in seconds, then take its reciprocal to get hertz.",
          "T = (cycle divisions) × (ms/div), converted to seconds (1 ms = 0.001 s), then f = 1 / T.",
          "Start by multiplying {periodDivs} divisions by {msPerDiv} ms/div to get T in milliseconds, then convert to seconds before inverting.",
        ],
        "$T = {periodDivs} \\times {msPerDiv}\\text{ ms}$, so $f = 1 / T = 1000 / ({periodDivs} \\cdot {msPerDiv})\\text{ Hz}$.",
        "1000 / (periodDivs * msPerDiv)",
        [
          {
            value: "periodDivs * msPerDiv / 1000",
            message: "That is the period T in seconds. Invert it (f = 1 / T) to get frequency in hertz.",
          },
          {
            value: "1 / (periodDivs * msPerDiv)",
            message: "You inverted milliseconds directly instead of seconds—multiply by 1000 (1 ms = 0.001 s) to get hertz.",
          },
          {
            value: "2 * pi * 1000 / (periodDivs * msPerDiv)",
            message: "That is angular frequency ω in rad/s. Frequency f in hertz is 1 / T without the 2π.",
          },
        ],
      ),
      num(
        "phase",
        "Compared with the dashed $0^\\circ$ reference crossing at $t = 0$, the solid CH1 trace crosses upward ${shiftDivs}$ divisions to the left of $t = 0$. What is its signed phase angle $\\varphi$?",
        "deg",
        [
          "Write the shift as a fraction of one full cycle, then multiply by 360°. Crossing earlier (to the left) means leading (+).",
          "φ = +360° × (shift divisions / cycle divisions).",
          "Divide {shiftDivs} divisions by {periodDivs} divisions to get the cycle fraction, then scale by 360°.",
        ],
        "Crossing to the left of $t = 0$ means CH1 leads: $\\varphi = +360^\\circ \\cdot ({shiftDivs}/{periodDivs})$.",
        "360 * shiftDivs / periodDivs",
        [
          {
            value: "-360 * shiftDivs / periodDivs",
            message: "The angle size is right, but crossing upward to the left of t = 0 means earlier in time—a positive (+) leading phase.",
          },
          {
            value: "180 * shiftDivs / periodDivs",
            message: "One full cycle spans 360°, not 180° (180° is a half-cycle).",
          },
          {
            value: "shiftDivs * msPerDiv",
            message: "That is the time shift in milliseconds, not the phase angle in degrees.",
          },
        ],
      ),
      num(
        "vrms",
        "Using your peak amplitude $A$ from step 1, what RMS voltage $V_{\\mathrm{rms}}$ would an AC multimeter read for this trace?",
        "V",
        [
          "RMS scales down from the peak amplitude A you already read off the screen.",
          "For a pure sine wave, Vrms = A / √2.",
          "Divide your peak amplitude A from step 1 by √2 (about 1.414).",
        ],
        "$V_{\\mathrm{rms}} = A / \\sqrt{2} = ({ampDivs} \\cdot {vPerDiv}) / \\sqrt{2}$.",
        "(ampDivs * vPerDiv) / sqrt(2)",
        [
          {
            value: "(ampDivs * vPerDiv) / 2",
            message: "Half the peak is too low for a sine wave—divide A by √2 (≈ 1.414), not by 2.",
          },
          {
            value: "(2 * ampDivs * vPerDiv) / sqrt(2)",
            message: "That divided Vpp by √2 instead of the peak amplitude A. Divide A by √2.",
          },
          {
            value: "ampDivs * vPerDiv",
            message: "That is the peak amplitude A. Divide by √2 to get the RMS value.",
          },
        ],
      ),
    ],
  };
}

function bossScopeLagProblem(): Problem {
  return {
    id: "boss-scope-lag",
    title: "Boss part 2: lagging trace and peak-to-peak check",
    intro: "Second channel on the bench: this trace lags the dashed $0^\\circ$ reference, and this time you start from the full peak-to-peak span.",
    generate: (rng) => {
      const s = pick(rng, BOSS_LAG_SETS);
      return { ...s, vppDivs: 2 * s.ampDivs };
    },
    schematic: (v) => ({
      kind: "scope",
      volts: v.ampDivs! * v.vPerDiv!,
      resistors: [],
      scope: {
        amp: v.ampDivs! * v.vPerDiv!,
        vPerDiv: v.vPerDiv!,
        periodMs: v.periodDivs! * v.msPerDiv!,
        msPerDiv: v.msPerDiv!,
        phaseDeg: (-360 * v.shiftDivs!) / v.periodDivs!,
        refAmp: v.ampDivs! * v.vPerDiv!,
        waveLabel: "CH2",
        refLabel: "REF",
      },
      note: `Oscilloscope grid at ${v.vPerDiv} V/div and ${v.msPerDiv} ms/div: CH2 spans ${v.vppDivs} divisions peak-to-peak, completes one cycle in ${v.periodDivs} divisions, and crosses upward ${v.shiftDivs} divisions right of t = 0`,
    }),
    steps: [
      num(
        "vpp",
        "Vertical scale is ${vPerDiv}$ V/div. From bottom trough to top crest, the solid CH2 trace spans ${vppDivs}$ divisions. What is its peak-to-peak voltage $V_{\\mathrm{pp}}$?",
        "V",
        [
          "Peak-to-peak is the entire vertical swing from trough to crest.",
          "Vpp = (trough-to-crest divisions) × (V/div).",
          "Multiply {vppDivs} divisions by {vPerDiv} V/div.",
        ],
        "$V_{\\mathrm{pp}} = {vppDivs}\\text{ div} \\times {vPerDiv}\\text{ V/div}$.",
        "vppDivs * vPerDiv",
        [
          {
            value: "ampDivs * vPerDiv",
            message: "That is the single-sided peak amplitude A. This step asks for the full peak-to-peak span Vpp = 2A.",
          },
          {
            value: "vppDivs",
            message: "That is the span in divisions, not volts. Multiply by {vPerDiv} V/div.",
          },
          {
            value: "(vppDivs * vPerDiv) / sqrt(2)",
            message: "Do not divide by √2 yet—peak-to-peak is simply the full vertical span in volts.",
          },
        ],
      ),
      num(
        "freq",
        "Timebase is ${msPerDiv}$ ms/div and one complete cycle spans ${periodDivs}$ horizontal divisions. What is the frequency $f$?",
        "Hz",
        [
          "Find the period T in seconds from the cycle width, then invert it.",
          "T = (cycle divisions) × (ms/div) × 0.001 s/ms, and f = 1 / T.",
          "Multiply {periodDivs} divisions by {msPerDiv} ms/div to get T in ms, convert to seconds, and invert.",
        ],
        "$T = {periodDivs} \\times {msPerDiv}\\text{ ms}$, giving $f = 1000 / ({periodDivs} \\cdot {msPerDiv})\\text{ Hz}$.",
        "1000 / (periodDivs * msPerDiv)",
        [
          {
            value: "periodDivs * msPerDiv / 1000",
            message: "That is the period T in seconds. Invert T (1 / T) to find frequency in hertz.",
          },
          {
            value: "1 / (periodDivs * msPerDiv)",
            message: "Convert milliseconds to seconds before inverting (multiply your result by 1000 to get hertz).",
          },
          {
            value: "2 * pi * 1000 / (periodDivs * msPerDiv)",
            message: "That is angular frequency ω in rad/s, not frequency f in hertz.",
          },
        ],
      ),
      num(
        "phase",
        "The solid CH2 trace crosses upward ${shiftDivs}$ divisions to the right of $t = 0$ (lagging the dashed reference). What is its signed phase angle $\\varphi$?",
        "deg",
        [
          "Express the horizontal offset as a fraction of one full cycle and multiply by 360°. Crossing later (to the right) means lagging (−).",
          "φ = −360° × (shift divisions / cycle divisions).",
          "Divide {shiftDivs} divisions by {periodDivs} divisions, multiply by 360°, and keep the negative lagging sign.",
        ],
        "Crossing to the right of $t = 0$ means CH2 lags: $\\varphi = -360^\\circ \\cdot ({shiftDivs}/{periodDivs})$.",
        "-360 * shiftDivs / periodDivs",
        [
          {
            value: "360 * shiftDivs / periodDivs",
            message: "Crossing upward to the right of t = 0 means later in time, so CH2 lags with a negative (−) phase angle.",
          },
          {
            value: "-180 * shiftDivs / periodDivs",
            message: "One full cycle is 360°, not 180°.",
          },
          {
            value: "-shiftDivs * msPerDiv",
            message: "That is the time delay in milliseconds, not the phase angle in degrees.",
          },
        ],
      ),
      num(
        "vrms",
        "What is the RMS voltage $V_{\\mathrm{rms}}$ of this CH2 trace?",
        "V",
        [
          "Remember step 1 gave you the full peak-to-peak span Vpp, which is twice the peak amplitude A.",
          "First halve Vpp to get A, then divide by √2: Vrms = A / √2 = Vpp / (2√2).",
          "Take half of your Vpp from step 1 to get A, then divide by √2 (about 1.414).",
        ],
        "$A = V_{\\mathrm{pp}} / 2 = {ampDivs} \\cdot {vPerDiv}\\text{ V}$, so $V_{\\mathrm{rms}} = A / \\sqrt{2}$.",
        "(ampDivs * vPerDiv) / sqrt(2)",
        [
          {
            value: "(vppDivs * vPerDiv) / sqrt(2)",
            message: "You divided Vpp by √2 instead of the peak amplitude A. Halve Vpp first, then divide by √2.",
          },
          {
            value: "(ampDivs * vPerDiv) / 2",
            message: "Half of A is too low for a sine wave—divide A by √2 (≈ 1.414), not by 2.",
          },
          {
            value: "ampDivs * vPerDiv",
            message: "That is the peak amplitude A. Divide by √2 to get Vrms.",
          },
        ],
      ),
    ],
  };
}
