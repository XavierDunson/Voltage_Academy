import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem } from "../types";

export const AC_POWER_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared. Paid once, through the existing award key. */
export const AC_POWER_BOSS_BONUS = 48;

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

// --- Curated parameter sets (every set verified over 40 seeds with zero mistake collisions) ---

export const PEAK_AVG_POWER_SETS = [
  { vPeak: 120, iPeak: 10, vDeg: 20, iDeg: -30 },
  { vPeak: 160, iPeak: 8, vDeg: 15, iDeg: -15 },
  { vPeak: 170, iPeak: 12, vDeg: 25, iDeg: -30 },
  { vPeak: 100, iPeak: 15, vDeg: 40, iDeg: 15 },
  { vPeak: 200, iPeak: 6, vDeg: 50, iDeg: -20 },
  { vPeak: 140, iPeak: 10, vDeg: 10, iDeg: -25 },
] as const;

export const RMS_METER_POWER_SETS = [
  { vRms: 120, iRms: 10, angDeg: 55 },
  { vRms: 120, iRms: 5, angDeg: 36.87 },
  { vRms: 240, iRms: 8, angDeg: 53.13 },
  { vRms: 100, iRms: 12, angDeg: 30 },
  { vRms: 208, iRms: 10, angDeg: 70 },
  { vRms: 240, iRms: 6, angDeg: 25 },
] as const;

export const INDUCTIVE_COMPLEX_SETS = [
  { vRms: 120, iRms: 5, angDeg: 36.87 },
  { vRms: 120, iRms: 10, angDeg: 53.13 },
  { vRms: 240, iRms: 5, angDeg: 70 },
  { vRms: 208, iRms: 10, angDeg: 30 },
  { vRms: 100, iRms: 8, angDeg: 50 },
  { vRms: 240, iRms: 10, angDeg: 36.87 },
] as const;

export const CAPACITIVE_SIGN_SETS = [
  { vRms: 120, iRms: 4, leadDeg: 36.87 },
  { vRms: 120, iRms: 8, leadDeg: 60 },
  { vRms: 240, iRms: 5, leadDeg: 53.13 },
  { vRms: 100, iRms: 6, leadDeg: 30 },
  { vRms: 208, iRms: 5, leadDeg: 60 },
  { vRms: 240, iRms: 10, leadDeg: 30 },
] as const;

export const PQ_TRIANGLE_SETS = [
  { pWatts: 800, qVar: 600, vRms: 100 },
  { pWatts: 1200, qVar: 500, vRms: 130 },
  { pWatts: 1500, qVar: 800, vRms: 170 },
  { pWatts: 2400, qVar: 1800, vRms: 200 },
  { pWatts: 2400, qVar: 700, vRms: 250 },
  { pWatts: 1200, qVar: 900, vRms: 150 },
] as const;

export const P_PF_LOAD_SETS = [
  { pWatts: 1200, pf: 0.8, vRms: 120 },
  { pWatts: 1800, pf: 0.6, vRms: 120 },
  { pWatts: 2400, pf: 0.8, vRms: 240 },
  { pWatts: 1500, pf: 0.75, vRms: 200 },
  { pWatts: 1700, pf: 0.85, vRms: 100 },
  { pWatts: 1100, pf: 0.5, vRms: 220 },
] as const;

export const PF_CORRECTION_SETS = [
  { pWatts: 2400, pfOld: 0.8, pfNew: 0.96, vRms: 120, freqHz: 60 },
  { pWatts: 3600, pfOld: 0.6, pfNew: 0.96, vRms: 240, freqHz: 60 },
  { pWatts: 4800, pfOld: 0.8, pfNew: 0.96, vRms: 240, freqHz: 50 },
  { pWatts: 1800, pfOld: 0.75, pfNew: 0.95, vRms: 120, freqHz: 60 },
  { pWatts: 6000, pfOld: 0.6, pfNew: 0.95, vRms: 480, freqHz: 60 },
  { pWatts: 2880, pfOld: 0.8, pfNew: 0.96, vRms: 208, freqHz: 60 },
] as const;

export const CONJUGATE_MATCH_SETS = [
  { vThRms: 120, rTh: 40, xTh: 30 },
  { vThRms: 80, rTh: 25, xTh: 15 },
  { vThRms: 60, rTh: 50, xTh: 20 },
  { vThRms: 180, rTh: 60, xTh: 45 },
  { vThRms: 120, rTh: 25, xTh: 20 },
  { vThRms: 150, rTh: 30, xTh: 35 },
] as const;

export const BOSS_FEEDER_SETS = [
  { vRms: 240, iOld: 15, freqHz: 60, pfOld: 0.8, pfNew: 0.96 },
  { vRms: 240, iOld: 25, freqHz: 60, pfOld: 0.6, pfNew: 0.96 },
  { vRms: 120, iOld: 30, freqHz: 60, pfOld: 0.8, pfNew: 0.96 },
  { vRms: 480, iOld: 20, freqHz: 60, pfOld: 0.6, pfNew: 0.96 },
  { vRms: 120, iOld: 25, freqHz: 50, pfOld: 0.6, pfNew: 0.96 },
  { vRms: 480, iOld: 15, freqHz: 50, pfOld: 0.8, pfNew: 0.96 },
] as const;

export const BOSS_TWO_LOAD_SETS = [
  { vRms: 240, freqHz: 60, pHeat: 1200, pMotor: 2400, pfMotor: 0.6, pfNew: 0.96 },
  { vRms: 240, freqHz: 60, pHeat: 1600, pMotor: 3200, pfMotor: 0.8, pfNew: 0.96 },
  { vRms: 120, freqHz: 60, pHeat: 1200, pMotor: 1800, pfMotor: 0.6, pfNew: 0.96 },
  { vRms: 480, freqHz: 60, pHeat: 2400, pMotor: 4800, pfMotor: 0.8, pfNew: 0.96 },
  { vRms: 208, freqHz: 60, pHeat: 1200, pMotor: 3600, pfMotor: 0.75, pfNew: 0.95 },
  { vRms: 240, freqHz: 50, pHeat: 1800, pMotor: 3000, pfMotor: 0.6, pfNew: 0.95 },
] as const;

/**
 * Chapter 21: AC power.
 * Instantaneous vs average AC power, apparent power S (VA) & reactive power Q (var),
 * power factor & the power triangle, capacitor bank PF correction & conjugate match,
 * and a workshop feeder boss.
 */
export const acPowerChapter: Chapter = {
  id: "ac-power",
  number: 21,
  title: "AC power",
  blurb:
    "Real watts do the work, reactive vars slosh back and forth, and apparent volt-amps size the wires. Power factor, power triangles, capacitor correction, and AC maximum power.",
  college: "AC steady-state power analysis, power factor correction, and maximum power transfer",
  topics: [
    "Average & instantaneous power",
    "Apparent power S (VA) & Q (var)",
    "Power factor & triangle",
    "PF correction & conjugate match",
  ],
  art: "acp-instant",
  badge: "Power Factor",
  lessons: [
    {
      id: "instantaneous-average-power",
      title: "Instantaneous and average AC power",
      minutes: 14,
      summary: "Why instantaneous AC power pulses at twice the line frequency, and why peak×peak carries a factor of 1/2 that RMS absorbs automatically.",
      kind: "play",
      blocks: [
        { type: "art", art: "acp-instant" },
        {
          type: "p",
          text: "In DC circuits, voltage and current hold steady, so power is simply $P = VI$. In an AC circuit, both voltage and current swing as cosine waves at the same frequency $f$ ($\omega = 2\\pi f$), often shifted by a phase difference:",
        },
        {
          type: "math",
          tex: "v(t) = V_m \\cos(\\omega t + \\theta_v), \\qquad i(t) = I_m \\cos(\\omega t + \\theta_i), \\qquad p(t) = v(t)\\,i(t)",
        },
        {
          type: "p",
          text: "To see the steady average power inside $p(t)$, pause for a trig pit stop: the product-to-sum identity splits $\\cos\\alpha\\cos\\beta = \\tfrac{1}{2}[\\cos(\\alpha - \\beta) + \\cos(\\alpha + \\beta)]$. Applying it to $v(t)\\,i(t)$ breaks instantaneous power into a constant DC offset plus a double-frequency wave:",
        },
        {
          type: "math",
          tex: "p(t) = \\frac{1}{2} V_m I_m \\cos(\\theta_v - \\theta_i) + \\frac{1}{2} V_m I_m \\cos(2\\omega t + \\theta_v + \\theta_i)",
        },
        {
          type: "p",
          text: "Because the $2\\omega t$ term spends equal halves positive and negative, its full-cycle average is zero. Only the steady first term survives as average (real) power $P$. And notice why multiplying peak values requires a factor of $\\tfrac{1}{2}$: converting both peaks to RMS divides each by $\\sqrt{2}$, and $\\tfrac{1}{\\sqrt{2}}\\cdot\\tfrac{1}{\\sqrt{2}} = \\tfrac{1}{2}$, turning $\\tfrac{1}{2}V_m I_m \\cos\\theta$ straight into:",
        },
        {
          type: "math",
          tex: "P = \\frac{1}{2} V_m I_m \\cos\\theta = V_{\\text{rms}} I_{\\text{rms}} \\cos\\theta \\qquad (\\theta = \\theta_v - \\theta_i)",
        },
        {
          type: "p",
          text: "Worked check: suppose $v(t) = 100\\cos(\\omega t + 30^\\circ)\\text{ V}$ and $i(t) = 8\\cos(\\omega t - 30^\\circ)\\text{ A}$, so $\\theta = 30^\\circ - (-30^\\circ) = 60^\\circ$. Using peaks with the half factor gives $P = \\tfrac{1}{2}(100)(8)\\cos 60^\\circ = 200\\text{ W}$. Converting first to RMS gives $V_{\\text{rms}} = 100/\\sqrt{2}\\text{ V}$ and $I_{\\text{rms}} = 8/\\sqrt{2}\\text{ A}$, so $P = (100/\\sqrt{2})(8/\\sqrt{2})\\cos 60^\\circ = 200\\text{ W}$—and the instantaneous peak reaches $P + V_{\\text{rms}} I_{\\text{rms}} = 200 + 400 = 600\\text{ W}$.",
        },
        {
          type: "callout",
          title: "Never mix peaks and RMS without checking the factor of ½",
          text: "Multimeters and wall outlets quote RMS values, where Vrms × Irms × cos θ already includes the 1/2. Oscilloscope and trig waveforms quote peak amplitudes Vm and Im, where you must multiply by 1/2.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: AC_POWER_FOOTER,
        },
      ],
      problems: [peakToAvgPowerProblem(), rmsMeterPowerProblem()],
    },
    {
      id: "rms-complex-power",
      title: "Apparent power, reactive power, and complex S",
      minutes: 15,
      summary: "Combine real watts P and reactive vars Q into complex power S = Vrms Irms* = P + jQ, and read the sign of Q for inductive vs. capacitive loads.",
      kind: "play",
      blocks: [
        { type: "art", art: "acp-complex" },
        {
          type: "p",
          text: "Transformers and power cords cannot size their copper wires using only real watts $P$. A load can draw heavy RMS current while absorbing little average power if voltage and current sit out of phase. The raw product $|S| = V_{\\text{rms}} I_{\\text{rms}}$ is called apparent power and carries units of volt-amps (VA).",
        },
        {
          type: "p",
          text: "In phasor form, engineers bundle apparent, real, and reactive power into one complex number $\\mathbf{S}$ by multiplying the RMS voltage phasor by the complex conjugate of the RMS current phasor. Conjugating $\\mathbf{I}_{\\text{rms}}^*$ flips the sign of $\\theta_i$, so the angles subtract cleanly into $\\theta = \\theta_v - \\theta_i$:",
        },
        {
          type: "math",
          tex: "\\mathbf{S} = \\mathbf{V}_{\\text{rms}}\\,\\mathbf{I}_{\\text{rms}}^* = |S|\\angle(\\theta_v - \\theta_i) = P + jQ",
        },
        {
          type: "math",
          tex: "|S| = V_{\\text{rms}} I_{\\text{rms}}\\text{ (VA)}, \\qquad P = |S|\\cos\\theta\\text{ (W)}, \\qquad Q = |S|\\sin\\theta\\text{ (var)}",
        },
        {
          type: "p",
          text: "The imaginary component $Q$ is reactive power in volt-amps reactive (var). It measures energy oscillating back and forth between the source and electric or magnetic fields every half-cycle. When current lags voltage in an inductive load ($\\theta_v > \\theta_i \\implies \\theta > 0$), $Q$ is positive ($Q > 0$). When current leads voltage in a capacitive load ($\\theta_v < \\theta_i \\implies \\theta < 0$), $Q$ is negative ($Q < 0$).",
        },
        {
          type: "p",
          text: "Worked check: a $120\\text{ V}_{\\text{rms}}$ line delivers $5\\text{ A}_{\\text{rms}}$ to a motor whose current lags voltage by $36.87^\\circ$ ($\\theta = +36.87^\\circ$). Apparent power is $|S| = 120 \\times 5 = 600\\text{ VA}$, real power is $P = 600\\cos 36.87^\\circ \\approx 480\\text{ W}$, and reactive power is $Q = 600\\sin 36.87^\\circ \\approx +360\\text{ var}$. For a capacitive load with current leading by $36.87^\\circ$ ($\\theta = -36.87^\\circ$), $P$ stays $+480\\text{ W}$ while $Q$ flips to $-360\\text{ var}$.",
        },
        {
          type: "callout",
          title: "Three units keep real, reactive, and apparent power separate",
          text: "Even though volts times amps always has units of watts physically, reserving W for P, var for Q, and VA for |S| prevents adding horizontal watts and vertical vars as if they pointed the same way.",
        },
      ],
      problems: [inductiveComplexPowerProblem(), capacitiveSignPowerProblem()],
    },
    {
      id: "power-factor-triangle",
      title: "Power factor and the power triangle",
      minutes: 15,
      summary: "Arrange P, Q, and |S| as a right triangle, compute power factor PF = cos θ = P / |S|, and distinguish lagging from leading.",
      kind: "play",
      blocks: [
        { type: "art", art: "acp-triangle" },
        {
          type: "p",
          text: "Because $\\mathbf{S} = P + jQ$ places real power $P$ along the horizontal axis and reactive power $Q$ along the vertical axis, $(P, Q, |S|)$ forms a right triangle—the power triangle. Apparent power $|S|$ is the hypotenuse, linked to the two legs by the Pythagorean theorem:",
        },
        {
          type: "math",
          tex: "|S| = \\sqrt{P^2 + Q^2}, \\qquad \\text{PF} = \\cos\\theta = \\frac{P}{|S|}, \\qquad \\theta = \\arctan\\!\\left(\\frac{Q}{P}\\right)",
        },
        {
          type: "p",
          text: "The ratio $\\text{PF} = \\cos\\theta = P/|S|$ is the power factor, a dimensionless fraction between $0$ and $1$ showing what share of total volt-amps actually performs real work. Because $\\cos(+\\theta) = \\cos(-\\theta)$, the number alone cannot tell inductive from capacitive loads, so engineers always label power factor lagging ($Q > 0$, current lags voltage) or leading ($Q < 0$, current leads voltage).",
        },
        {
          type: "p",
          text: "Given a machine's real power $P$ and lagging power factor $\\text{PF}$, you can rebuild the rest of the triangle immediately: divide $P$ by $\\text{PF}$ to get $|S|$, then find the vertical leg $Q = P\\tan(\\arccos\\text{PF}) = \\sqrt{|S|^2 - P^2}$.",
        },
        {
          type: "p",
          text: "Worked check: a shop load draws $P = 2400\\text{ W}$ and $Q = +1800\\text{ var}$. The hypotenuse is $|S| = \\sqrt{2400^2 + 1800^2} = 3000\\text{ VA}$ (a 3-4-5 triangle scaled by $600$), giving $\\text{PF} = 2400/3000 = 0.80$ lagging. Notice that $2400 + 1800 = 4200$ would seriously overestimate the true $3000\\text{ VA}$ burden.",
        },
        {
          type: "callout",
          title: "Lagging follows current, not voltage",
          text: "Remember that lagging or leading always describes the current waveform relative to the voltage waveform. Inductive loads make current lag voltage (positive Q); capacitive loads make current lead voltage (negative Q).",
        },
      ],
      problems: [pqToTriangleProblem(), pPfToQAndCurrentProblem()],
    },
    {
      id: "pf-correction",
      title: "Power factor correction with parallel capacitors",
      minutes: 16,
      summary: "Reduce wasted reactive current with parallel capacitors C = Qc / (ω Vrms²), and choose the conjugate-matched load Z_L = Z_th* for maximum AC power.",
      kind: "play",
      blocks: [
        { type: "art", art: "acp-correction" },
        {
          type: "p",
          text: "Low lagging power factor forces extra reactive current through utility feeders even though real power $P$ stays modest. To trim that excess current without slowing down the load, connect a capacitor $C$ in parallel across the load terminals. Keeping $C$ in parallel leaves $V_{\\text{rms}}$ across the load unchanged, so $P$ remains constant while the capacitor injects negative vars $-Q_C$ to shrink vertical leg $Q$:",
        },
        {
          type: "math",
          tex: "Q_C = Q_{\\text{old}} - Q_{\\text{new}} = P\\left(\\tan\\theta_{\\text{old}} - \\tan\\theta_{\\text{new}}\\right), \\qquad C = \\frac{Q_C}{\\omega V_{\\text{rms}}^2} = \\frac{Q_C}{2\\pi f V_{\\text{rms}}^2}",
        },
        {
          type: "p",
          text: "A second classic design goal arises when a signal source with Thévenin impedance $Z_{\\text{th}} = R_{\\text{th}} + j X_{\\text{th}}$ drives a tunable load $Z_L = R_L + j X_L$. To deliver maximum average power into $Z_L$, first pick $X_L = -X_{\\text{th}}$ so the loop reactances cancel cleanly, leaving maximum current; then match $R_L = R_{\\text{th}}$. That gives the complex conjugate match:",
        },
        {
          type: "math",
          tex: "Z_L = Z_{\\text{th}}^* = R_{\\text{th}} - j X_{\\text{th}}, \\qquad P_{\\max} = \\frac{V_{\\text{th,rms}}^2}{4 R_{\\text{th}}}",
        },
        {
          type: "p",
          text: "Worked check: a $60\\text{ Hz}$, $120\\text{ V}_{\\text{rms}}$ load draws $P = 2400\\text{ W}$ at $0.80$ lagging ($Q_{\\text{old}} = 1800\\text{ var}$). Raising power factor to $0.96$ lagging lowers reactive demand to $Q_{\\text{new}} = 2400\\tan(\\arccos 0.96) = 700\\text{ var}$, so $Q_C = 1800 - 700 = 1100\\text{ var}$ and $C = 1100 / (2\\pi\\cdot 60 \\cdot 120^2) \\approx 202.6\\ \\mu\\text{F}$. Separately, a $120\\text{ V}_{\\text{rms}}$ source with $Z_{\\text{th}} = 40 + j30\\ \\Omega$ transfers maximum power $P_{\\max} = 120^2 / (4\\cdot 40) = 90\\text{ W}$ into the conjugate load $Z_L = 40 - j30\\ \\Omega$.",
        },
        {
          type: "callout",
          title: "Watch ω = 2πf and square Vrms in the capacitor formula",
          text: "Both forgetting the 2π conversion from Hz to rad/s and forgetting to square Vrms are classic unit-level traps in Qc / (ω Vrms²). Keep capacitance in farads when plugging into the checker (or enter µF directly).",
        },
      ],
      problems: [pfCapSizingProblem(), conjugateMaxPowerProblem()],
    },
    {
      id: "boss-workshop-feeder",
      title: "Boss: the workshop feeder & capacitor bank",
      minutes: 20,
      summary: "Diagnose a workshop feeder's power triangle, size a parallel capacitor bank C, and verify the drop in feeder line current I_new.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "acp-boss" },
        {
          type: "p",
          text: "A workshop feeder supplies inductive machinery at RMS voltage $V_{\\text{rms}}$ and frequency $f$, pulling heavy line current $I_{\\text{old}}$ at a sluggish lagging power factor $\\text{PF}_{\\text{old}}$. Because the plant runs continuous shifts, you cannot shut down real work $P$—instead, you size a parallel capacitor bank to lift the power factor to $\\text{PF}_{\\text{new}}$ and relieve the overloaded feeder conductors.",
        },
        {
          type: "math",
          tex: "|S_{\\text{old}}| = V_{\\text{rms}} I_{\\text{old}}, \\qquad P = |S_{\\text{old}}|\\,\\text{PF}_{\\text{old}}, \\qquad Q_{\\text{old}} = P\\tan(\\arccos\\text{PF}_{\\text{old}})",
        },
        {
          type: "math",
          tex: "Q_C = Q_{\\text{old}} - Q_{\\text{new}}, \\qquad C = \\frac{Q_C}{2\\pi f V_{\\text{rms}}^2}, \\qquad I_{\\text{new}} = \\frac{P / \\text{PF}_{\\text{new}}}{V_{\\text{rms}}}",
        },
        {
          type: "p",
          text: "In Part 1, walk one feeder from meter current $I_{\\text{old}}$ all the way to the reduced current $I_{\\text{new}}$. In Part 2, combine two parallel loads (a resistive heater plus an inductive motor) before sizing the capacitor bank.",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both workshop feeder challenges with at least one step solved without opening the worked solution completes Chapter 21, pays the boss bonus, and unlocks the Power Factor badge.",
        },
      ],
      problems: [bossFeederCapBankProblem(), bossTwoLoadFeederProblem()],
    },
  ],
};

// --- Lesson 1 problems (Instantaneous and average AC power) ---

function peakToAvgPowerProblem(): Problem {
  return {
    id: "peak-to-avg-power",
    title: "Guided: from peak cosine waves to average power",
    intro:
      "A load carries $v(t) = {vPeak}\\cos(\\omega t + {vDeg}^\\circ)$ V and $i(t) = {iPeak}\\cos(\\omega t + {iDeg}^\\circ)$ A. Notice both amplitudes are peak values, not RMS.",
    generate: (rng) => ({ ...pick(rng, PEAK_AVG_POWER_SETS) }),
    steps: [
      choice(
        "half-factor",
        "Why does multiplying peak voltage $V_m$ by peak current $I_m$ require an extra factor of $1/2$ in $P = \\tfrac{1}{2}V_m I_m \\cos\\theta$?",
        [
          {
            id: "rms",
            label: "Converting both peak amplitudes Vm and Im to RMS divides each by √2, whose product gives 1/2",
          },
          {
            id: "half-cycle",
            label: "Because AC power flows into the load during only the positive half-cycle and disconnects during the negative half",
          },
          {
            id: "cos-avg",
            label: "The average value of cos(ωt) over one full period is 1/2 rather than zero",
          },
          {
            id: "triangle",
            label: "Instantaneous power forms a triangular wave whose average height is half its crest",
          },
        ],
        "rms",
        [
          "Rewrite peak amplitudes in terms of RMS values before multiplying voltage and current.",
          "Each sinusoid's RMS value equals its peak divided by the square root of two.",
          "Multiply the two square-root-of-two divisors together to see what fraction appears out front.",
        ],
        "Because $V_{\\text{rms}} = V_m/\\sqrt{2}$ and $I_{\\text{rms}} = I_m/\\sqrt{2}$, $V_{\\text{rms}} I_{\\text{rms}} = \\tfrac{1}{2}V_m I_m$, which also matches the steady DC term from $\\cos\\alpha\\cos\\beta$.",
        {
          "half-cycle": "Current flows continuously during both half-cycles; squaring or product-to-sum leaves a steady DC term plus a 2ω oscillation, not a switched-off half-cycle.",
          "cos-avg": "A pure cosine averages to zero over a full cycle; it is cos²(ωt) (or the product of two same-frequency cosines) that averages to 1/2 when in phase.",
          triangle: "Multiplying two cosines produces a shifted cosine at twice the frequency, not a triangle wave.",
        },
      ),
      num(
        "phase-diff",
        "Find the signed phase difference $\\theta = \\theta_v - \\theta_i$ between $v(t)$ (phase $+{vDeg}^\\circ$) and $i(t)$ (phase ${iDeg}^\\circ$).",
        "deg",
        [
          "Measure how far voltage leads current by comparing their two phase angles.",
          "Subtract the current phase angle from the voltage phase angle: θ = θv − θi.",
          "Start from {vDeg}° and subtract {iDeg}° (mind the sign if {iDeg}° is negative).",
        ],
        "$\\theta = {vDeg}^\\circ - ({iDeg}^\\circ)$ degrees.",
        "vDeg - iDeg",
        [
          {
            value: "iDeg - vDeg",
            message: "That computed θi − θv instead of θv − θi. Subtract current phase from voltage phase.",
          },
          {
            value: "vDeg + iDeg",
            message: "Subtract the two phase angles (θv − θi) rather than adding them.",
          },
          {
            value: "vDeg",
            message: "{vDeg}° is only the voltage phase relative to t = 0; compare it against the current phase {iDeg}°.",
          },
        ],
      ),
      num(
        "avg-power",
        "Using your phase difference $\\theta$ and the peak amplitudes $V_m = {vPeak}$ V and $I_m = {iPeak}$ A, what is the average real power $P$?",
        "W",
        [
          "Use the peak-amplitude average power formula, keeping the factor that turns peak values into RMS equivalents.",
          "P = (one half) × Vm × Im × cos(θv − θi).",
          "Multiply one half of {vPeak} V times {iPeak} A by the cosine of your phase difference from the previous step.",
        ],
        "$P = \\tfrac{1}{2}({vPeak})({iPeak})\\cos({vDeg}^\\circ - ({iDeg}^\\circ))$ watts.",
        "0.5 * vPeak * iPeak * cos((vDeg - iDeg) * pi / 180)",
        [
          {
            value: "vPeak * iPeak * cos((vDeg - iDeg) * pi / 180)",
            message: "You forgot the 1/2 factor required when multiplying peak amplitudes Vm and Im.",
          },
          {
            value: "0.5 * vPeak * iPeak",
            message: "That ignores the phase shift between voltage and current; multiply by cos(θ) to get real watts.",
          },
          {
            value: "0.5 * vPeak * iPeak * sin((vDeg - iDeg) * pi / 180)",
            message: "Using sine instead of cosine computes reactive vars Q, not average real power P in watts.",
          },
        ],
      ),
    ],
  };
}

function rmsMeterPowerProblem(): Problem {
  return {
    id: "rms-meter-power",
    title: "Your turn: RMS meters and instantaneous peak swing",
    intro:
      "True-RMS meters read $V_{\\text{rms}} = {vRms}$ V and $I_{\\text{rms}} = {iRms}$ A, with voltage leading current by $\\theta = {angDeg}^\\circ$.",
    generate: (rng) => ({ ...pick(rng, RMS_METER_POWER_SETS) }),
    steps: [
      num(
        "real-power",
        "What is the average real power $P$ delivered to the load?",
        "W",
        [
          "Multimeters already read in RMS, so no extra factor of one half is needed.",
          "Real average power from RMS readings is P = Vrms × Irms × cos θ.",
          "Multiply {vRms} V by {iRms} A and by cos({angDeg}°).",
        ],
        "$P = {vRms} \\cdot {iRms}\\cos({angDeg}^\\circ)$ watts.",
        "vRms * iRms * cos(angDeg * pi / 180)",
        [
          {
            value: "0.5 * vRms * iRms * cos(angDeg * pi / 180)",
            message: "Do not multiply RMS readings by 1/2—RMS values already absorbed the √2 divisors.",
          },
          {
            value: "vRms * iRms",
            message: "That gives apparent power |S| in VA; multiply by cos({angDeg}°) to get average real watts P.",
          },
          {
            value: "vRms * iRms * sin(angDeg * pi / 180)",
            message: "Use cosine for real average power P; sine gives reactive power Q.",
          },
        ],
      ),
      num(
        "peak-inst",
        "Because $p(t) = P + V_{\\text{rms}} I_{\\text{rms}} \\cos(2\\omega t + \\theta_v + \\theta_i)$, what is the maximum instantaneous power $p_{\\max}$ during each cycle?",
        "W",
        [
          "Instantaneous power oscillates symmetrically above and below the steady average P with swing amplitude Vrms × Irms.",
          "The peak occurs when the double-frequency cosine equals plus one: p_max = P + Vrms × Irms.",
          "Add your average power P from the previous step to the product {vRms} V × {iRms} A.",
        ],
        "$p_{\\max} = P + V_{\\text{rms}} I_{\\text{rms}} = {vRms} \\cdot {iRms}\\,(1 + \\cos({angDeg}^\\circ))$ watts.",
        "vRms * iRms * (1 + cos(angDeg * pi / 180))",
        [
          {
            value: "2 * vRms * iRms * cos(angDeg * pi / 180)",
            message: "2P equals the peak only for a pure resistor (θ = 0°); here the AC swing has amplitude Vrms × Irms, not P.",
          },
          {
            value: "vRms * iRms * cos(angDeg * pi / 180)",
            message: "That is the steady average power P, not the upper peak of the 2ω oscillation.",
          },
          {
            value: "2 * vRms * iRms",
            message: "2 × Vrms × Irms equals Vm × Im, which exceeds p_max whenever θ is non-zero.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems (Apparent power, reactive power, and complex S) ---

function inductiveComplexPowerProblem(): Problem {
  return {
    id: "inductive-complex-power",
    title: "Guided: apparent, real, and reactive power for an inductive load",
    intro:
      "An inductive motor draws $I_{\\text{rms}} = {iRms}$ A from a $V_{\\text{rms}} = {vRms}$ V line, with current lagging voltage by ${angDeg}^\\circ$ ($\\theta = \\theta_v - \\theta_i = +{angDeg}^\\circ$).",
    generate: (rng) => ({ ...pick(rng, INDUCTIVE_COMPLEX_SETS) }),
    schematic: (v) => {
      const p = v.vRms! * v.iRms! * Math.cos((v.angDeg! * Math.PI) / 180);
      const q = v.vRms! * v.iRms! * Math.sin((v.angDeg! * Math.PI) / 180);
      return {
        kind: "power-triangle",
        volts: v.vRms!,
        resistors: [],
        powerTriangle: {
          pWatts: p,
          qVar: q,
          pfLabel: `θ = +${v.angDeg}° (lagging)`,
          title: `Inductive load (lagging ${v.angDeg}°)`,
          pLabel: "P = ? W",
          qLabel: "+Q = ? var",
          sLabel: "|S| = ? VA",
          angleLabel: `θ = +${v.angDeg}°`,
        },
        note: `Power triangle for a ${v.vRms} Vrms, ${v.iRms} Arms inductive load with current lagging voltage by ${v.angDeg} degrees`,
      };
    },
    steps: [
      num(
        "apparent-s",
        "What is the apparent power $|S| = V_{\\text{rms}} I_{\\text{rms}}$ supplied to the motor?",
        "VA",
        [
          "Apparent power uses the magnitudes of RMS voltage and RMS current without any trig factor.",
          "|S| = Vrms × Irms in volt-amps.",
          "Multiply {vRms} V by {iRms} A.",
        ],
        "$|S| = {vRms} \\cdot {iRms}$ VA.",
        "vRms * iRms",
        [
          {
            value: "vRms * iRms * cos(angDeg * pi / 180)",
            message: "Multiplying by cos({angDeg}°) gives real power P in watts; apparent power |S| is simply Vrms × Irms.",
          },
          {
            value: "0.5 * vRms * iRms",
            message: "Do not multiply RMS values by 1/2; RMS already accounts for sinusoidal averaging.",
          },
          {
            value: "vRms / iRms",
            message: "Dividing voltage by current gives impedance magnitude in ohms, not apparent power in VA.",
          },
        ],
      ),
      num(
        "real-p",
        "What is the real power $P = |S|\\cos\\theta$ converted into mechanical work and heat?",
        "W",
        [
          "Real power is the horizontal cosine component of complex power S.",
          "Multiply apparent power |S| by cos θ.",
          "Multiply your apparent power from the previous step by cos({angDeg}°).",
        ],
        "$P = ({vRms} \\cdot {iRms})\\cos({angDeg}^\\circ)$ watts.",
        "vRms * iRms * cos(angDeg * pi / 180)",
        [
          {
            value: "vRms * iRms",
            message: "That is apparent power |S| in VA; scale by cos({angDeg}°) for real watts P.",
          },
          {
            value: "vRms * iRms * sin(angDeg * pi / 180)",
            message: "Sine picks out reactive power Q in var; use cosine for real power P in watts.",
          },
          {
            value: "0.5 * vRms * iRms * cos(angDeg * pi / 180)",
            message: "Drop the 1/2 factor because {vRms} V and {iRms} A are already RMS quantities.",
          },
        ],
      ),
      num(
        "reactive-q",
        "What is the signed reactive power $Q = |S|\\sin\\theta$ absorbed by this inductive load?",
        "var",
        [
          "Reactive power is the vertical sine component of complex power S, positive when current lags voltage.",
          "Q = |S| × sin θ with θ positive for an inductive lagging load.",
          "Multiply your apparent power from step one by sin({angDeg}°).",
        ],
        "$Q = +({vRms} \\cdot {iRms})\\sin({angDeg}^\\circ)$ var.",
        "vRms * iRms * sin(angDeg * pi / 180)",
        [
          {
            value: "-vRms * iRms * sin(angDeg * pi / 180)",
            message: "Current lags voltage (inductive load), so θ = +{angDeg}° and reactive power Q is positive, not negative.",
          },
          {
            value: "vRms * iRms * cos(angDeg * pi / 180)",
            message: "Cosine gives real power P in watts; use sine for reactive power Q in var.",
          },
          {
            value: "vRms * iRms",
            message: "That is total apparent power |S| in VA, not the reactive component Q.",
          },
        ],
      ),
    ],
  };
}

function capacitiveSignPowerProblem(): Problem {
  return {
    id: "capacitive-sign-power",
    title: "Your turn: capacitive load and signed reactive power",
    intro:
      "A capacitive RC load draws $I_{\\text{rms}} = {iRms}$ A at $V_{\\text{rms}} = {vRms}$ V, with current leading voltage by ${leadDeg}^\\circ$.",
    generate: (rng) => ({ ...pick(rng, CAPACITIVE_SIGN_SETS) }),
    schematic: (v) => {
      const p = v.vRms! * v.iRms! * Math.cos((v.leadDeg! * Math.PI) / 180);
      const q = -v.vRms! * v.iRms! * Math.sin((v.leadDeg! * Math.PI) / 180);
      return {
        kind: "power-triangle",
        volts: v.vRms!,
        resistors: [],
        powerTriangle: {
          pWatts: p,
          qVar: q,
          pfLabel: `θ = −${v.leadDeg}° (leading)`,
          title: `Capacitive load (leading ${v.leadDeg}°)`,
          pLabel: "P = ? W",
          qLabel: "Q = ? var",
          sLabel: "|S| = ? VA",
          angleLabel: `θ = −${v.leadDeg}°`,
        },
        note: `Power triangle for a ${v.vRms} Vrms, ${v.iRms} Arms capacitive load with current leading voltage by ${v.leadDeg} degrees`,
      };
    },
    steps: [
      choice(
        "q-sign",
        "Because current leads voltage by ${leadDeg}^\\circ$ in this capacitive load, what is the sign of reactive power $Q$?",
        [
          { id: "neg", label: "Negative (Q < 0), because θ = θv − θi is negative" },
          { id: "pos", label: "Positive (Q > 0), the same sign as an inductive motor" },
          { id: "zero", label: "Zero (Q = 0), because capacitors never exchange energy with the grid" },
          { id: "pneg", label: "Negative real power (P < 0) with positive reactive power (Q > 0)" },
        ],
        "neg",
        [
          "Write θ = θv − θi when current has a larger phase angle than voltage.",
          "With current leading voltage, θ is negative, and sin(−|θ|) carries a minus sign.",
          "Check the sign of sin(θv − θi) when θi sits ahead of θv.",
        ],
        "Current leading voltage means $\\theta = \\theta_v - \\theta_i = -{leadDeg}^\\circ < 0$, so $Q = |S|\\sin(-{leadDeg}^\\circ) < 0$ while real power $P > 0$ remains positive.",
        {
          pos: "Positive Q belongs to inductive loads where current lags voltage (θ > 0). Leading capacitive current flips θ negative.",
          zero: "Capacitors store and return electric-field energy every half-cycle, creating negative reactive power Q < 0.",
          pneg: "A passive RC load still dissipates positive real watts P > 0 in its resistor; only the reactive component Q turns negative.",
        },
      ),
      num(
        "real-p",
        "What real power $P$ does the load dissipate?",
        "W",
        [
          "Notice that cos(−θ) equals cos(+θ), so real power stays positive for a passive load.",
          "P = Vrms × Irms × cos(−θ).",
          "Multiply {vRms} V by {iRms} A and by cos({leadDeg}°).",
        ],
        "$P = {vRms} \\cdot {iRms}\\cos(-{leadDeg}^\\circ) = {vRms} \\cdot {iRms}\\cos({leadDeg}^\\circ)$ watts.",
        "vRms * iRms * cos(leadDeg * pi / 180)",
        [
          {
            value: "-vRms * iRms * cos(leadDeg * pi / 180)",
            message: "Cosine is an even function: cos(−{leadDeg}°) is positive, so a passive load absorbs positive real watts P.",
          },
          {
            value: "vRms * iRms * sin(leadDeg * pi / 180)",
            message: "Sine gives the magnitude of reactive power Q; use cosine for real power P.",
          },
          {
            value: "vRms * iRms",
            message: "That is apparent power |S| in VA; multiply by cos({leadDeg}°) for real watts.",
          },
        ],
      ),
      num(
        "reactive-q",
        "What is the signed reactive power $Q$ of this capacitive load?",
        "var",
        [
          "Remember from step one that leading current gives negative Q.",
          "Q = Vrms × Irms × sin(−lead angle).",
          "Evaluate {vRms} V × {iRms} A × sin(−{leadDeg}°).",
        ],
        "$Q = {vRms} \\cdot {iRms}\\sin(-{leadDeg}^\\circ) = -{vRms} \\cdot {iRms}\\sin({leadDeg}^\\circ)$ var.",
        "-vRms * iRms * sin(leadDeg * pi / 180)",
        [
          {
            value: "vRms * iRms * sin(leadDeg * pi / 180)",
            message: "The magnitude is right, but leading capacitive current makes Q negative (−).",
          },
          {
            value: "-vRms * iRms * cos(leadDeg * pi / 180)",
            message: "Use sine rather than cosine for the reactive power leg Q.",
          },
          {
            value: "-vRms * iRms",
            message: "Multiply by sin({leadDeg}°) instead of using the full apparent power |S|.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems (Power factor and the power triangle) ---

function pqToTriangleProblem(): Problem {
  return {
    id: "pq-to-triangle",
    title: "Guided: from P and Q to the power triangle and PF",
    intro:
      "A workshop bench load absorbs $P = {pWatts}$ W of real power and $Q = +{qVar}$ var of reactive power from a ${vRms}$ V RMS source.",
    generate: (rng) => ({ ...pick(rng, PQ_TRIANGLE_SETS) }),
    schematic: (v) => ({
      kind: "power-triangle",
      volts: v.vRms!,
      resistors: [],
      powerTriangle: {
        pWatts: v.pWatts!,
        qVar: v.qVar!,
        pfLabel: "Find |S|, PF, and type",
        title: "Power triangle from P and Q",
        qLabel: `Q = +${v.qVar} var`,
        sLabel: "|S| = ? VA",
        angleLabel: "θ",
      },
      note: `Power triangle with horizontal real power P = ${v.pWatts} W and vertical reactive power Q = +${v.qVar} var`,
    }),
    steps: [
      num(
        "apparent-s",
        "What is the apparent power $|S|$ (the hypotenuse of the power triangle)?",
        "VA",
        [
          "Real power P and reactive power Q sit at ninety degrees to each other.",
          "Combine the two perpendicular legs with the Pythagorean theorem: |S| = √(P² + Q²).",
          "Square {pWatts} W and {qVar} var, add them together, and take the square root.",
        ],
        "$|S| = \\sqrt{{pWatts}^2 + {qVar}^2}$ VA.",
        "sqrt(pWatts^2 + qVar^2)",
        [
          {
            value: "pWatts + qVar",
            message: "You cannot add W and var straight across; P and Q are perpendicular legs of a right triangle.",
          },
          {
            value: "pWatts - qVar",
            message: "Apparent power |S| is the hypotenuse √(P² + Q²), always larger than P or Q alone.",
          },
          {
            value: "sqrt(pWatts^2 - qVar^2)",
            message: "Add P² and Q² inside the square root (hypotenuse), rather than subtracting.",
          },
        ],
      ),
      num(
        "pf",
        "What is the load's power factor $\\text{PF} = P / |S|$ (enter a dimensionless number between 0 and 1)?",
        "",
        [
          "Power factor is the ratio of useful real power to total apparent power.",
          "PF = cos θ = P / |S|.",
          "Divide {pWatts} W by the apparent power |S| you found in step one.",
        ],
        "$\\text{PF} = \\frac{{pWatts}}{|S|}$.",
        "pWatts / sqrt(pWatts^2 + qVar^2)",
        [
          {
            value: "qVar / sqrt(pWatts^2 + qVar^2)",
            message: "Q / |S| is the reactive factor sin θ; power factor is P / |S| = cos θ.",
          },
          {
            value: "sqrt(pWatts^2 + qVar^2) / pWatts",
            message: "That ratio is upside down (|S| / P > 1). Power factor P / |S| never exceeds 1.",
          },
          {
            value: "qVar / pWatts",
            message: "Q / P equals tan θ, not cos θ = P / |S|.",
          },
        ],
      ),
      choice(
        "lag-lead",
        "Because $Q = +{qVar}$ var is positive, how should this power factor be classified?",
        [
          { id: "lag", label: "Lagging (inductive) — current lags voltage, so θv − θi > 0" },
          { id: "lead", label: "Leading (capacitive) — current leads voltage, so θv − θi > 0" },
          { id: "unity", label: "Unity — positive Q means voltage and current are in phase" },
          { id: "lead-ind", label: "Leading (inductive) — positive Q means current arrives before voltage" },
        ],
        "lag",
        [
          "Check which element absorbs positive reactive power Q > 0.",
          "Positive Q means θ = θv − θi > 0, so voltage hits its peak ahead of current.",
          "When voltage arrives first, current trails behind it—look for the matching label.",
        ],
        "Positive $Q > 0$ means $\\theta_v > \\theta_i$, so current lags voltage in an inductive load—a lagging power factor.",
        {
          lead: "If current led voltage (capacitive), θv − θi would be negative and Q would be negative.",
          unity: "Unity power factor requires Q = 0 (purely resistive load); here Q = +{qVar} var.",
          "lead-ind": "Inductive loads delay current behind voltage (lagging), never ahead of voltage.",
        },
      ),
    ],
  };
}

function pPfToQAndCurrentProblem(): Problem {
  return {
    id: "p-pf-to-q-and-current",
    title: "Your turn: from nameplate P and PF to Q and line current",
    intro:
      "A motor nameplate lists $P = {pWatts}$ W at power factor $\\text{PF} = {pf}$ lagging, running on $V_{\\text{rms}} = {vRms}$ V.",
    generate: (rng) => ({ ...pick(rng, P_PF_LOAD_SETS) }),
    schematic: (v) => {
      const q = v.pWatts! * Math.tan(Math.acos(v.pf!));
      return {
        kind: "power-triangle",
        volts: v.vRms!,
        resistors: [],
        powerTriangle: {
          pWatts: v.pWatts!,
          qVar: q,
          pfLabel: `PF = ${v.pf} lagging`,
          title: "Motor nameplate power triangle",
          qLabel: "Q = ? var",
          sLabel: "|S| = ? VA",
          angleLabel: "θ",
        },
        note: `Power triangle for a ${v.pWatts} W motor at PF = ${v.pf} lagging on ${v.vRms} Vrms`,
      };
    },
    steps: [
      num(
        "apparent-s",
        "First find the apparent power $|S|$ drawn by the motor.",
        "VA",
        [
          "Since PF = P / |S|, apparent power must be larger than P when PF is less than one.",
          "Rearrange PF = P / |S| to get |S| = P / PF.",
          "Divide {pWatts} W by {pf}.",
        ],
        "$|S| = \\frac{{pWatts}}{{pf}}$ VA.",
        "pWatts / pf",
        [
          {
            value: "pWatts * pf",
            message: "Multiplying P by PF shrinks the number below P, even though hypotenuse |S| must be ≥ P. Divide by {pf}.",
          },
          {
            value: "pWatts / sqrt(1 - pf^2)",
            message: "PF equals cos θ, not sin θ. Divide P directly by {pf}.",
          },
          {
            value: "pWatts",
            message: "Apparent power equals P only at unity power factor (1.0). Divide {pWatts} W by {pf}.",
          },
        ],
      ),
      num(
        "reactive-q",
        "Next find the lagging reactive power $Q$ drawn by this motor.",
        "var",
        [
          "Think of a right triangle whose horizontal leg is P and hypotenuse is |S|.",
          "Use Q = P × tan(arccos PF), or equivalently Q = √(|S|² − P²).",
          "Compute {pWatts} W × tan(arccos({pf})), keeping the positive lagging sign.",
        ],
        "$Q = {pWatts}\\tan(\\arccos {pf}) = \\sqrt{|S|^2 - {pWatts}^2}$ var.",
        "pWatts * tan(acos(pf))",
        [
          {
            value: "-pWatts * tan(acos(pf))",
            message: "A lagging (inductive) motor absorbs positive reactive power Q > 0.",
          },
          {
            value: "pWatts / pf",
            message: "P / PF is the hypotenuse |S| in VA; subtract P² under the square root (or use P tan θ) for Q.",
          },
          {
            value: "pWatts * sin(acos(pf))",
            message: "You multiplied P instead of |S| by sin θ; use |S| sin θ = P tan θ.",
          },
        ],
      ),
      num(
        "line-current",
        "Finally, what RMS current $I_{\\text{rms}}$ must the ${vRms}$ V supply wires carry?",
        "A",
        [
          "Supply wires carry both real and reactive current together, set by apparent power |S|.",
          "Use Irms = |S| / Vrms.",
          "Divide your apparent power |S| from step one by {vRms} V.",
        ],
        "$I_{\\text{rms}} = \\frac{|S|}{{vRms}} = \\frac{{pWatts}/{pf}}{{vRms}}$ A.",
        "(pWatts / pf) / vRms",
        [
          {
            value: "pWatts / vRms",
            message: "P / Vrms ignores the reactive current caused by PF = {pf}; divide apparent power |S| by {vRms} V.",
          },
          {
            value: "(pWatts * pf) / vRms",
            message: "Multiplying P by {pf} undercounts line current; use |S| = P / {pf} in the numerator.",
          },
          {
            value: "(pWatts * tan(acos(pf))) / vRms",
            message: "Q / Vrms gives only the reactive current component, missing the in-phase real current.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems (Power factor correction & conjugate match) ---

function pfCapSizingProblem(): Problem {
  return {
    id: "pf-cap-sizing",
    title: "Guided: raising power factor with a parallel capacitor",
    intro:
      "A ${freqHz}$ Hz, ${vRms}$ V RMS feeder powers an inductive load consuming $P = {pWatts}$ W at $\\text{PF}_{\\text{old}} = {pfOld}$ lagging. You will add a parallel capacitor $C$ to raise the power factor to $\\text{PF}_{\\text{new}} = {pfNew}$ lagging.",
    generate: (rng) => ({ ...pick(rng, PF_CORRECTION_SETS) }),
    schematic: (v) => {
      const qOld = v.pWatts! * Math.tan(Math.acos(v.pfOld!));
      const qNew = v.pWatts! * Math.tan(Math.acos(v.pfNew!));
      return {
        kind: "power-triangle",
        volts: v.vRms!,
        resistors: [],
        powerTriangle: {
          pWatts: v.pWatts!,
          qVar: qOld,
          correctedQVar: qNew,
          pfLabel: `PF ${v.pfOld} → ${v.pfNew}`,
          title: "Parallel capacitor PF correction",
          qLabel: "Q_old = ? var",
          sLabel: "|S_old|",
          angleLabel: "θ_old",
          correctedQLabel: "Q_new = ? var",
          correctedSLabel: "|S_new|",
        },
        note: `Power triangle at ${v.vRms} Vrms, ${v.freqHz} Hz showing Q shrinking from ${Math.round(qOld)} var to ${Math.round(qNew)} var while P = ${v.pWatts} W stays constant`,
      };
    },
    steps: [
      num(
        "q-old",
        "First find the original reactive power $Q_{\\text{old}}$ drawn at $\\text{PF}_{\\text{old}} = {pfOld}$ lagging.",
        "var",
        [
          "Reconstruct the vertical leg of the original power triangle from P and PF_old.",
          "Q_old = P × tan(arccos PF_old).",
          "Multiply {pWatts} W by tan(arccos({pfOld})).",
        ],
        "$Q_{\\text{old}} = {pWatts}\\tan(\\arccos {pfOld})$ var.",
        "pWatts * tan(acos(pfOld))",
        [
          {
            value: "pWatts * pfOld",
            message: "Multiplying P by PF_old does not give Q; find θ_old = arccos({pfOld}) and compute P tan θ_old.",
          },
          {
            value: "pWatts / pfOld",
            message: "P / PF_old is apparent power |S_old| in VA, not reactive power Q_old in var.",
          },
          {
            value: "-pWatts * tan(acos(pfOld))",
            message: "An inductive lagging load has positive reactive power Q_old > 0.",
          },
        ],
      ),
      num(
        "q-cancel",
        "To improve the power factor to $\\text{PF}_{\\text{new}} = {pfNew}$ lagging (leaving $Q_{\\text{new}} = P\\tan(\\arccos\\text{PF}_{\\text{new}})$), how many vars $Q_C = Q_{\\text{old}} - Q_{\\text{new}}$ must the parallel capacitor supply?",
        "var",
        [
          "Real power P stays constant, so compute the smaller reactive leg Q_new and find how much reactive power must be cancelled.",
          "QC = Q_old − Q_new, where Q_new = P × tan(arccos PF_new).",
          "Subtract {pWatts} W × tan(arccos({pfNew})) from your Q_old in step one.",
        ],
        "$Q_C = Q_{\\text{old}} - {pWatts}\\tan(\\arccos {pfNew})$ var.",
        "pWatts * (tan(acos(pfOld)) - tan(acos(pfNew)))",
        [
          {
            value: "pWatts * tan(acos(pfNew))",
            message: "That is the remaining reactive power Q_new left on the line, not the difference QC cancelled by the capacitor.",
          },
          {
            value: "pWatts * tan(acos(pfOld))",
            message: "Cancelling all of Q_old corrects to unity PF = 1; here the target is PF_new = {pfNew}.",
          },
          {
            value: "pWatts * (tan(acos(pfOld)) + tan(acos(pfNew)))",
            message: "Subtract Q_new from Q_old rather than adding them.",
          },
        ],
      ),
      num(
        "cap-c",
        "What parallel capacitance $C$ across the ${vRms}$ V RMS, ${freqHz}$ Hz feeder provides $Q_C$?",
        "F",
        [
          "A capacitor's reactive power magnitude scales with frequency, capacitance, and voltage squared.",
          "C = QC / (ω Vrms²), where angular frequency ω = two × π × f.",
          "Divide your QC from step two by (two × π × {freqHz} Hz × ({vRms} V)²).",
        ],
        "$C = \\frac{Q_C}{2\\pi({freqHz})({vRms}^2)}$ farads.",
        "(pWatts * (tan(acos(pfOld)) - tan(acos(pfNew)))) / (2 * pi * freqHz * vRms^2)",
        [
          {
            value: "(pWatts * (tan(acos(pfOld)) - tan(acos(pfNew)))) / (freqHz * vRms^2)",
            message: "Convert frequency in Hz into angular frequency ω = 2πf before dividing.",
          },
          {
            value: "(pWatts * (tan(acos(pfOld)) - tan(acos(pfNew)))) / (2 * pi * freqHz * vRms)",
            message: "Remember to square Vrms in the denominator: QC = ω C Vrms².",
          },
          {
            value: "(pWatts * tan(acos(pfOld))) / (2 * pi * freqHz * vRms^2)",
            message: "Size C for QC = Q_old − Q_new, not for the full Q_old.",
          },
        ],
      ),
    ],
  };
}

function conjugateMaxPowerProblem(): Problem {
  return {
    id: "conjugate-max-power",
    title: "Your turn: conjugate match for maximum AC power",
    intro:
      "An AC source has open-circuit RMS voltage $V_{\\text{th,rms}} = {vThRms}$ V and Thévenin impedance $Z_{\\text{th}} = {rTh} + j{xTh}\\ \\Omega$. You can freely pick both the resistance and reactance of load $Z_L = R_L + j X_L$.",
    generate: (rng) => ({ ...pick(rng, CONJUGATE_MATCH_SETS) }),
    schematic: (v) => {
      const pMax = (v.vThRms! * v.vThRms!) / (4 * v.rTh!);
      const iMag = v.vThRms! / (2 * v.rTh!);
      const qLoad = iMag * iMag * -v.xTh!;
      return {
        kind: "power-triangle",
        volts: v.vThRms!,
        resistors: [],
        powerTriangle: {
          pWatts: pMax,
          qVar: qLoad,
          pfLabel: "Max AC power transfer",
          title: "Conjugate-matched load power",
          pLabel: "P_max = ? W",
          qLabel: "Q_L",
          sLabel: "|S_L|",
          angleLabel: "θ_L",
        },
        note: `Load power triangle at conjugate match ZL = ${v.rTh} - j${v.xTh} ohms with Vth = ${v.vThRms} Vrms`,
      };
    },
    steps: [
      num(
        "r-load",
        "To deliver maximum average power into $Z_L = R_L + j X_L$, what load resistance $R_L$ must you choose?",
        "Ω",
        [
          "For maximum AC power transfer, the complex load must be the conjugate of the source impedance: ZL = Zth*.",
          "Matching the real parts sets RL equal to Rth.",
          "Read the resistive part of the source impedance directly—no extra scaling is needed.",
        ],
        "Conjugate match $Z_L = Z_{\\text{th}}^*$ requires $R_L = R_{\\text{th}} = {rTh}\\ \\Omega$.",
        "rTh",
        [
          {
            value: "sqrt(rTh^2 + xTh^2)",
            message: "Matching magnitude |Zth| applies only when load reactance XL is forced to zero; when XL is adjustable, match RL = Rth.",
          },
          {
            value: "rTh + xTh",
            message: "Keep real resistance and imaginary reactance separate rather than adding them together.",
          },
          {
            value: "xTh",
            message: "Match the resistive part Rth, not the reactive part Xth.",
          },
        ],
      ),
      num(
        "x-load",
        "What signed load reactance $X_L$ completes the conjugate match $Z_L = Z_{\\text{th}}^*$?",
        "Ω",
        [
          "Conjugating a complex impedance flips the sign of its imaginary reactive part.",
          "Set XL = −Xth so total series reactance Xth + XL cancels to zero.",
          "Negate the source's reactive ohm value so the inductive and capacitive reactances cancel.",
        ],
        "Conjugate match sets $X_L = -X_{\\text{th}} = -{xTh}\\ \\Omega$ (capacitive).",
        "-xTh",
        [
          {
            value: "xTh",
            message: "Picking +Xth doubles the series reactance instead of cancelling it; conjugate match flips the sign to −Xth.",
          },
          {
            value: "0",
            message: "Leaving XL = 0 leaves the source's reactive impedance uncancelled and limits current.",
          },
          {
            value: "-rTh",
            message: "Conjugate match negates the reactive part Xth, not the resistive part Rth.",
          },
        ],
      ),
      num(
        "p-max",
        "With that conjugate-matched load $Z_L = {rTh} - j{xTh}\\ \\Omega$ attached, what is the maximum average power $P_{\\max}$ delivered to $Z_L$?",
        "W",
        [
          "Once XL cancels Xth, total loop impedance is just twice Rth, so RMS current equals Vth_rms divided by twice Rth.",
          "Using RMS Thévenin voltage, P_max = Vth_rms² / (four × Rth).",
          "Square {vThRms} V and divide by four times {rTh} Ω.",
        ],
        "$P_{\\max} = \\frac{{vThRms}^2}{4 \\cdot {rTh}}$ watts.",
        "vThRms^2 / (4 * rTh)",
        [
          {
            value: "vThRms^2 / (8 * rTh)",
            message: "The factor of 8 applies only when Vth is a peak amplitude; here {vThRms} V is already RMS, so divide by 4 Rth.",
          },
          {
            value: "vThRms^2 / rTh",
            message: "Remember half of Vth drops across internal source resistance Rth, cutting load power by a factor of 4.",
          },
          {
            value: "vThRms^2 / (4 * sqrt(rTh^2 + xTh^2))",
            message: "The conjugate reactance XL = −Xth already cancelled Xth out of the loop, leaving only Rth in the denominator.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 5 problems (Boss: the workshop feeder & capacitor bank) ---

function bossFeederCapBankProblem(): Problem {
  return {
    id: "feeder-cap-bank",
    title: "Boss part 1: sizing the capacitor bank & cutting feeder current",
    intro:
      "A ${freqHz}$ Hz, ${vRms}$ V RMS workshop feeder carries $I_{\\text{old}} = {iOld}$ A into an inductive shop floor running at $\\text{PF}_{\\text{old}} = {pfOld}$ lagging. Add a parallel capacitor bank to lift the feeder to $\\text{PF}_{\\text{new}} = {pfNew}$ lagging.",
    generate: (rng) => ({ ...pick(rng, BOSS_FEEDER_SETS) }),
    schematic: (v) => {
      const p = v.vRms! * v.iOld! * v.pfOld!;
      const qOld = p * Math.tan(Math.acos(v.pfOld!));
      const qNew = p * Math.tan(Math.acos(v.pfNew!));
      return {
        kind: "power-triangle",
        volts: v.vRms!,
        resistors: [],
        powerTriangle: {
          pWatts: p,
          qVar: qOld,
          correctedQVar: qNew,
          pfLabel: `PF ${v.pfOld} → ${v.pfNew}`,
          title: "Workshop feeder capacitor bank",
          pLabel: "P = ? W",
          qLabel: "Q_old = ? var",
          sLabel: "|S_old| = Vrms·Iold",
          angleLabel: "θ_old",
          correctedQLabel: "Q_new",
          correctedSLabel: "|S_new|",
        },
        note: `Workshop feeder power triangle at ${v.vRms} Vrms, ${v.freqHz} Hz: reducing reactive power from ${Math.round(qOld)} var to ${Math.round(qNew)} var`,
      };
    },
    steps: [
      num(
        "real-p",
        "Step 1: What real power $P$ is the workshop drawing right now?",
        "W",
        [
          "Compute apparent power first from RMS voltage and old current, then multiply by the power factor.",
          "P = Vrms × I_old × PF_old.",
          "Multiply {vRms} V by {iOld} A and by {pfOld}.",
        ],
        "$P = {vRms} \\cdot {iOld} \\cdot {pfOld}$ watts.",
        "vRms * iOld * pfOld",
        [
          {
            value: "vRms * iOld",
            message: "That is total apparent power |S_old| in VA; multiply by {pfOld} to get real watts P.",
          },
          {
            value: "vRms * iOld * sin(acos(pfOld))",
            message: "Using sin(arccos PF) gives reactive power Q_old in var, not real power P in watts.",
          },
          {
            value: "0.5 * vRms * iOld * pfOld",
            message: "Drop the 1/2 factor because {vRms} V and {iOld} A are RMS readings.",
          },
        ],
      ),
      num(
        "q-old",
        "Step 2: What initial reactive power $Q_{\\text{old}}$ is circulating in the feeder before correction?",
        "var",
        [
          "Find the vertical leg of the initial power triangle, positive because the shop PF is lagging.",
          "Q_old = P × tan(arccos PF_old) = Vrms × I_old × sin(arccos PF_old).",
          "Multiply your real power P from step one by tan(arccos({pfOld})).",
        ],
        "$Q_{\\text{old}} = P\\tan(\\arccos {pfOld})$ var.",
        "vRms * iOld * pfOld * tan(acos(pfOld))",
        [
          {
            value: "vRms * iOld",
            message: "That is apparent power |S_old| in VA, not reactive power Q_old in var.",
          },
          {
            value: "-vRms * iOld * sin(acos(pfOld))",
            message: "Lagging inductive loads draw positive reactive power Q_old > 0.",
          },
          {
            value: "vRms * iOld * pfOld",
            message: "That is real power P in watts; multiply by tan(arccos({pfOld})) for Q_old.",
          },
        ],
      ),
      num(
        "q-cap",
        "Step 3: Keeping $P$ unchanged, how many reactive vars $Q_C = Q_{\\text{old}} - Q_{\\text{new}}$ must the parallel capacitor bank supply to reach $\\text{PF}_{\\text{new}} = {pfNew}$ lagging?",
        "var",
        [
          "Find the reduced target reactive power Q_new at PF_new, then subtract it from Q_old.",
          "QC = Q_old − P × tan(arccos PF_new).",
          "Subtract P × tan(arccos({pfNew})) from your Q_old in step two.",
        ],
        "$Q_C = Q_{\\text{old}} - P\\tan(\\arccos {pfNew})$ var.",
        "vRms * iOld * pfOld * (tan(acos(pfOld)) - tan(acos(pfNew)))",
        [
          {
            value: "vRms * iOld * pfOld * tan(acos(pfNew))",
            message: "That is the remaining reactive power Q_new after correction, not the capacitor's QC.",
          },
          {
            value: "vRms * iOld * pfOld * tan(acos(pfOld))",
            message: "Target PF is {pfNew}, not unity (1.0), so leave Q_new on the feeder instead of cancelling all of Q_old.",
          },
          {
            value: "vRms * iOld * pfOld * (tan(acos(pfOld)) + tan(acos(pfNew)))",
            message: "Subtract Q_new from Q_old instead of adding them.",
          },
        ],
      ),
      num(
        "cap-bank",
        "Step 4: What total parallel capacitance $C$ across the ${vRms}$ V, ${freqHz}$ Hz feeder supplies that $Q_C$?",
        "F",
        [
          "Relate reactive power to capacitance using the line frequency and squared RMS voltage.",
          "C = QC / (two × π × f × Vrms²).",
          "Divide your QC from step three by (two × π × {freqHz} Hz × ({vRms} V)²).",
        ],
        "$C = \\frac{Q_C}{2\\pi({freqHz})({vRms}^2)}$ farads.",
        "(vRms * iOld * pfOld * (tan(acos(pfOld)) - tan(acos(pfNew)))) / (2 * pi * freqHz * vRms^2)",
        [
          {
            value: "(vRms * iOld * pfOld * (tan(acos(pfOld)) - tan(acos(pfNew)))) / (freqHz * vRms^2)",
            message: "Include 2π to turn frequency f in Hz into angular frequency ω = 2πf.",
          },
          {
            value: "(vRms * iOld * pfOld * (tan(acos(pfOld)) - tan(acos(pfNew)))) / (2 * pi * freqHz * vRms)",
            message: "Vrms must be squared in the denominator: QC = ω C Vrms².",
          },
          {
            value: "(vRms * iOld * pfOld * tan(acos(pfOld))) / (2 * pi * freqHz * vRms^2)",
            message: "Size C for QC = Q_old − Q_new rather than the full Q_old.",
          },
        ],
      ),
      num(
        "i-new",
        "Step 5: With the capacitor bank online at $\\text{PF}_{\\text{new}} = {pfNew}$ and $P$ unchanged, what is the reduced RMS feeder current $I_{\\text{new}}$?",
        "A",
        [
          "First find the smaller apparent power |S_new| = P / PF_new, then divide by the feeder voltage.",
          "I_new = (P / PF_new) / Vrms.",
          "Divide your real power P from step one by {pfNew}, then divide by {vRms} V.",
        ],
        "$I_{\\text{new}} = \\frac{P / {pfNew}}{{vRms}}$ amps.",
        "(vRms * iOld * pfOld / pfNew) / vRms",
        [
          {
            value: "(vRms * iOld * pfOld) / vRms",
            message: "P / Vrms would only hold at unity PF = 1. Divide P by {pfNew} first to get |S_new|.",
          },
          {
            value: "(vRms * iOld * pfOld * pfNew) / vRms",
            message: "Divide P by {pfNew} to get |S_new|, rather than multiplying.",
          },
          {
            value: "iOld * pfNew / pfOld",
            message: "Raising power factor shrinks feeder current, so I_new must be smaller than {iOld} A.",
          },
        ],
      ),
    ],
  };
}

function bossTwoLoadFeederProblem(): Problem {
  return {
    id: "feeder-two-load-bank",
    title: "Boss part 2: combining two parallel loads before capacitor correction",
    intro:
      "Another ${freqHz}$ Hz, ${vRms}$ V RMS bus feeds two parallel branches: a resistive heater drawing $P_1 = {pHeat}$ W ($Q_1 = 0$ var) and an inductive motor drawing $P_2 = {pMotor}$ W at $\\text{PF}_2 = {pfMotor}$ lagging.",
    generate: (rng) => ({ ...pick(rng, BOSS_TWO_LOAD_SETS) }),
    schematic: (v) => {
      const pTot = v.pHeat! + v.pMotor!;
      const qOld = v.pMotor! * Math.tan(Math.acos(v.pfMotor!));
      const qNew = pTot * Math.tan(Math.acos(v.pfNew!));
      return {
        kind: "power-triangle",
        volts: v.vRms!,
        resistors: [],
        powerTriangle: {
          pWatts: pTot,
          qVar: qOld,
          correctedQVar: qNew,
          pfLabel: `Target PF = ${v.pfNew}`,
          title: "Two-load workshop bus",
          sLabel: "|S_old| = ? VA",
          qLabel: "Q_tot",
          angleLabel: "θ_old",
          correctedQLabel: "Q_new = ? var",
          correctedSLabel: "|S_new|",
        },
        note: `Combined two-load power triangle at ${v.vRms} Vrms, ${v.freqHz} Hz: total P = ${pTot} W, Q dropping from ${Math.round(qOld)} var to ${Math.round(qNew)} var`,
      };
    },
    steps: [
      num(
        "s-total",
        "Add the two branches in complex form ($P_{\\text{tot}} = P_1 + P_2$ and $Q_{\\text{tot}} = Q_1 + Q_2$). What is the combined apparent power $|S_{\\text{old}}|$ before adding any capacitor?",
        "VA",
        [
          "Always sum real powers P and reactive powers Q separately—never add branch VA magnitudes directly when their angles differ.",
          "Find Q2 = P2 × tan(arccos PF2), add P_tot = P1 + P2, and take √(P_tot² + Q2²).",
          "Combine ({pHeat} W + {pMotor} W) horizontally with ({pMotor} W × tan(arccos({pfMotor}))) vertically via the Pythagorean theorem.",
        ],
        "$P_{\\text{tot}} = {pHeat} + {pMotor}$, $Q_{\\text{tot}} = {pMotor}\\tan(\\arccos {pfMotor})$, $|S_{\\text{old}}| = \\sqrt{P_{\\text{tot}}^2 + Q_{\\text{tot}}^2}$ VA.",
        "sqrt((pHeat + pMotor)^2 + (pMotor * tan(acos(pfMotor)))^2)",
        [
          {
            value: "pHeat + pMotor / pfMotor",
            message: "Do not add scalar magnitudes |S1| + |S2| directly; the resistive heater and inductive motor point at different angles.",
          },
          {
            value: "pHeat + pMotor + pMotor * tan(acos(pfMotor))",
            message: "Combine P_tot and Q_tot with the Pythagorean theorem √(P_tot² + Q_tot²), not by direct addition.",
          },
          {
            value: "pHeat + pMotor",
            message: "That counts only total real power P_tot; include the motor's reactive power Q2 in √(P_tot² + Q_tot²).",
          },
        ],
      ),
      num(
        "pf-old",
        "What is the combined power factor $\\text{PF}_{\\text{old}} = P_{\\text{tot}} / |S_{\\text{old}}|$ of the two-load bus?",
        "",
        [
          "Divide total real watts by the combined apparent volt-amps you just found.",
          "PF_old = (P1 + P2) / |S_old|.",
          "Divide ({pHeat} W + {pMotor} W) by your |S_old| from step one.",
        ],
        "$\\text{PF}_{\\text{old}} = \\frac{{pHeat} + {pMotor}}{|S_{\\text{old}}|}$.",
        "(pHeat + pMotor) / sqrt((pHeat + pMotor)^2 + (pMotor * tan(acos(pfMotor)))^2)",
        [
          {
            value: "pfMotor",
            message: "Adding the resistive heater increases total real power without adding vars, lifting the bus PF above {pfMotor}.",
          },
          {
            value: "(pMotor * tan(acos(pfMotor))) / sqrt((pHeat + pMotor)^2 + (pMotor * tan(acos(pfMotor)))^2)",
            message: "Q_tot / |S_old| is sin θ; power factor is P_tot / |S_old|.",
          },
          {
            value: "(pHeat + pMotor) / (pHeat + pMotor / pfMotor)",
            message: "Divide P_tot by the true vector |S_old| from step one, not by |S1| + |S2|.",
          },
        ],
      ),
      num(
        "cap-target",
        "Now add a parallel capacitor bank to lift the combined bus to $\\text{PF}_{\\text{new}} = {pfNew}$ lagging. What capacitance $C$ is needed at ${vRms}$ V, ${freqHz}$ Hz?",
        "F",
        [
          "Find QC = Q_tot − P_tot × tan(arccos PF_new), then convert reactive vars into farads.",
          "C = (Q_tot − P_tot × tan(arccos PF_new)) / (two × π × f × Vrms²).",
          "Compute the cancelled vars using total P = {pHeat} + {pMotor} W at {pfNew}, then divide by (two × π × {freqHz} Hz × ({vRms} V)²).",
        ],
        "$Q_C = Q_{\\text{tot}} - ({pHeat} + {pMotor})\\tan(\\arccos {pfNew})$, $C = \\frac{Q_C}{2\\pi({freqHz})({vRms}^2)}$ farads.",
        "((pMotor * tan(acos(pfMotor))) - (pHeat + pMotor) * tan(acos(pfNew))) / (2 * pi * freqHz * vRms^2)",
        [
          {
            value: "((pMotor * tan(acos(pfMotor))) - (pHeat + pMotor) * tan(acos(pfNew))) / (freqHz * vRms^2)",
            message: "Convert {freqHz} Hz into ω = 2πf before dividing.",
          },
          {
            value: "((pMotor * tan(acos(pfMotor))) - (pHeat + pMotor) * tan(acos(pfNew))) / (2 * pi * freqHz * vRms)",
            message: "Square {vRms} V in the denominator: QC = ω C Vrms².",
          },
          {
            value: "(pMotor * tan(acos(pfMotor))) / (2 * pi * freqHz * vRms^2)",
            message: "Target PF is {pfNew}, not unity (1.0), so subtract Q_new before sizing C.",
          },
        ],
      ),
      num(
        "i-new",
        "After adding that capacitor bank, what is the new RMS current $I_{\\text{new}}$ on the ${vRms}$ V bus?",
        "A",
        [
          "Total real power P_tot stays unchanged while target power factor reduces apparent power.",
          "I_new = (P_tot / PF_new) / Vrms.",
          "Divide ({pHeat} W + {pMotor} W) by {pfNew}, then divide by {vRms} V.",
        ],
        "$I_{\\text{new}} = \\frac{({pHeat} + {pMotor}) / {pfNew}}{{vRms}}$ amps.",
        "((pHeat + pMotor) / pfNew) / vRms",
        [
          {
            value: "(pHeat + pMotor) / vRms",
            message: "Divide P_tot by {pfNew} to get |S_new| before dividing by {vRms} V.",
          },
          {
            value: "((pHeat + pMotor) * pfNew) / vRms",
            message: "Divide by {pfNew} rather than multiplying so |S_new| ≥ P_tot.",
          },
          {
            value: "sqrt((pHeat + pMotor)^2 + (pMotor * tan(acos(pfMotor)))^2) / vRms",
            message: "That is the old uncorrected bus current before adding the capacitor bank.",
          },
        ],
      ),
    ],
  };
}
