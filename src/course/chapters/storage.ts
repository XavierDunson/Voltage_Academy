import type { Chapter, Lesson } from "../types";

export const STORAGE_FOOTER = "Chapter 8 · Capacitors and the exponential · Unit F";
export const STORAGE_BOSS_BONUS = 48;

const CHARGE_SNAP_SETS = [
  { V: 12, Rk: 20, CuF: 50, t: 1.5 },
  { V: 10, Rk: 4, CuF: 100, t: 0.6 },
  { V: 15, Rk: 5, CuF: 200, t: 2 },
  { V: 16, Rk: 8, CuF: 250, t: 3 },
  { V: 18, Rk: 12, CuF: 50, t: 0.9 },
] as const;

const CAP_STORAGE_SETS = [
  { CmF: 2, V: 15 },
  { CmF: 4, V: 10 },
  { CmF: 5, V: 12 },
  { CmF: 8, V: 15 },
  { CmF: 10, V: 14 },
] as const;

const RAMP_SETS = [
  { CuF: 100, V1: 2, V2: 14, dtMs: 40, ImA: 25, tHoldMs: 30 },
  { CuF: 200, V1: 3, V2: 15, dtMs: 50, ImA: 40, tHoldMs: 35 },
  { CuF: 250, V1: 1, V2: 11, dtMs: 40, ImA: 50, tHoldMs: 45 },
  { CuF: 500, V1: 4, V2: 16, dtMs: 80, ImA: 60, tHoldMs: 75 },
  { CuF: 400, V1: 2, V2: 10, dtMs: 50, ImA: 80, tHoldMs: 30 },
] as const;

const DISCHARGE_DROP_SETS = [
  { V0: 12, Rk: 20, CuF: 50, t: 1.5 },
  { V0: 15, Rk: 8, CuF: 250, t: 3 },
  { V0: 16, Rk: 10, CuF: 50, t: 0.8 },
  { V0: 10, Rk: 4, CuF: 100, t: 0.7 },
  { V0: 18, Rk: 15, CuF: 100, t: 2.4 },
] as const;

const DISCHARGE_TIME_SETS = [
  { V0: 12, Vt: 3, Rk: 20, CuF: 50 },
  { V0: 16, Vt: 4, Rk: 5, CuF: 100 },
  { V0: 10, Vt: 2, Rk: 10, CuF: 200 },
  { V0: 15, Vt: 3, Rk: 4, CuF: 200 },
  { V0: 20, Vt: 5, Rk: 12, CuF: 100 },
] as const;

const RL_RISE_SETS = [
  { V: 12, R: 60, LmH: 300, tMs: 8 },
  { V: 10, R: 40, LmH: 400, tMs: 15 },
  { V: 15, R: 50, LmH: 200, tMs: 6 },
  { V: 16, R: 80, LmH: 640, tMs: 12 },
  { V: 18, R: 45, LmH: 270, tMs: 9 },
] as const;

const RL_ENERGY_SETS = [
  { V: 12, R: 6, LmH: 200 },
  { V: 15, R: 5, LmH: 400 },
  { V: 16, R: 8, LmH: 350 },
  { V: 18, R: 12, LmH: 400 },
  { V: 20, R: 8, LmH: 320 },
] as const;

const BOSS_8V_SETS = [
  { V: 10, Vt: 8, Rk: 20, CuF: 50 },
  { V: 12, Vt: 8, Rk: 15, CuF: 100 },
  { V: 20, Vt: 8, Rk: 5, CuF: 400 },
  { V: 10, Vt: 8, Rk: 8, CuF: 250 },
  { V: 12, Vt: 8, Rk: 6, CuF: 100 },
] as const;

const BOSS_TRIGGER_SETS = [
  { V: 15, Vt: 12, Rk: 10, CuF: 200 },
  { V: 18, Vt: 12, Rk: 8, CuF: 100 },
  { V: 16, Vt: 12, Rk: 25, CuF: 40 },
  { V: 20, Vt: 15, Rk: 12, CuF: 50 },
  { V: 15, Vt: 9, Rk: 4, CuF: 250 },
] as const;

const rcPlayLesson: Lesson = {
  id: "rc-play",
  title: "Watch one time constant",
  minutes: 12,
  summary: "Close the switch, watch the curve climb to 63% at t = τ, and compute τ = RC by hand.",
  kind: "play",
  earlyAccess: true,
  blocks: [
    { type: "art", art: "rc" },
    {
      type: "p",
      text: "When you close the switch on an empty capacitor, it starts at $0\\text{ V}$ and the resistor takes the whole battery. Current starts at $I_0 = V_s/R$, so the capacitor voltage climbs fast. As $v_C$ catches up, less voltage is left across the resistor, so the current eases off. The curve whose slope is proportional to how far it still has to go is an exponential.",
    },
    { type: "math", tex: "v_C(t) = V_s\\left(1 - e^{-t/RC}\\right), \\qquad \\tau = RC" },
    {
      type: "p",
      text: "The product $\\tau = RC$ has units of seconds and sets the pace of the whole climb. At $t = \\tau$, the exponent is $-1$ and $1 - e^{-1} \\approx 0.632$: the capacitor is at $63.2\\%$ of the battery, not halfway and not finished. At $t = 2\\tau$ it reaches $86.5\\%$, and after $5\\tau$ it is above $99.3\\%$. Meanwhile, the loop current decays from its starting peak as $i(t) = (V_s/R)\\,e^{-t/RC}$.",
    },
    {
      type: "callout",
      title: "Two knobs on the same clock",
      text: "A larger resistor slows current down; a larger capacitor needs more charge per volt. Double either $R$ or $C$ and $\\tau = RC$ doubles.",
    },
  ],
  bench: "rc",
  problems: [
    {
      id: "tau",
      title: "One time constant, by hand",
      intro: "These are the numbers the bench preset uses: $5\\text{ V}$, $10\\text{ k}\\Omega$, $100\\text{ }\\mu\\text{F}$.",
      generate: () => ({ V: 5, R: 10000, C: 100e-6 }),
      schematic: (v) => ({
        kind: "rc-loop",
        volts: v.V!,
        farads: v.C!,
        resistors: [{ label: "R", ohms: v.R! }],
        note: `Series RC charging loop with ${v.V} V battery, ${v.R! / 1000} kΩ resistor, and ${v.C! * 1e6} µF capacitor`,
      }),
      steps: [
        {
          kind: "number",
          id: "tau",
          prompt: "What is $\\tau = RC$, in seconds?",
          unit: "s",
          hints: [
            "Convert both parts to base units before multiplying: ohms and farads.",
            "τ = R·C, with 1 kΩ = 10³ Ω and 1 µF = 10⁻⁶ F.",
            "Start with 10000 Ω × 0.0001 F.",
          ],
          solution: "$100\\text{ }\\mu\\text{F} = 10^{-4}\\text{ F}$, so $\\tau = 10000 \\times 10^{-4} = 1\\text{ s}$.",
          expect: "R * C",
          mistakes: [
            { value: "R * 100", message: "100 µF is not 100 F. Micro is 10⁻⁶, so 100 µF is 0.0001 F." },
            { value: "R / C", message: "The time constant is the product RC (ohm-farads = seconds), not the quotient R/C." },
          ],
        },
        {
          kind: "number",
          id: "at-tau",
          prompt: "Capacitor voltage at $t = \\tau$, starting from $0\\text{ V}$ with a $5\\text{ V}$ battery.",
          unit: "V",
          hints: [
            "At one time constant, the ratio t/RC equals 1.",
            "Use v(t) = Vs(1 − e^(−t/RC)) with t/RC = 1.",
            "Start with 5 × (1 − e⁻¹), where e⁻¹ is about 0.368.",
          ],
          solution: "$v_C(\\tau) = 5(1 - e^{-1}) \\approx 3.16\\text{ V}$, about $63.2\\%$ of $5\\text{ V}$.",
          expect: "V * (1 - exp(-1))",
          mistakes: [
            { value: "V / 2", message: "Half the battery would be a straight-line guess. At one τ you're already past halfway, near 63.2%." },
            { value: "V", message: "The capacitor only approaches the full battery voltage asymptotically. One τ is not done." },
            { value: "V * exp(-1)", message: "That's the voltage left on the resistor (or a discharge curve). The charging capacitor has Vs(1 − e⁻¹)." },
          ],
        },
      ],
    },
    {
      id: "charge-snap",
      title: "Voltage and current at a later instant",
      intro: "A ${V}\\text{ V}$ battery charges an empty ${CuF}\\text{ }\\mu\\text{F}$ capacitor through a ${Rk}\\text{ k}\\Omega$ resistor. Check the circuit at $t = {t}\\text{ s}$.",
      generate: (rng) => {
        const s = rng.pick(CHARGE_SNAP_SETS);
        return { V: s.V, Rk: s.Rk, CuF: s.CuF, R: s.Rk * 1000, C: s.CuF * 1e-6, t: s.t };
      },
      schematic: (v) => ({
        kind: "rc-loop",
        volts: v.V!,
        farads: v.C!,
        resistors: [{ label: "R", ohms: v.R! }],
        note: `Series RC charging loop with ${v.V} V battery, ${v.Rk} kΩ resistor, and ${v.CuF} µF capacitor`,
      }),
      steps: [
        {
          kind: "number",
          id: "tau",
          prompt: "First find the time constant $\\tau = RC$.",
          unit: "s",
          hints: [
            "Turn kilo-ohms into ohms and microfarads into farads so the prefixes cancel cleanly.",
            "τ = R · C, and kΩ × µF gives milliseconds (10⁻³ s).",
            "Start with ({Rk} × 10³) × ({CuF} × 10⁻⁶).",
          ],
          solution: "$\\tau = ({Rk}\\times 10^3\\text{ }\\Omega)({CuF}\\times 10^{-6}\\text{ F}) = R\\,C$ seconds.",
          expect: "R * C",
          mistakes: [
            { value: "Rk * CuF", message: "kΩ × µF gives milliseconds, not seconds — multiply by 10⁻³." },
            { value: "R / C", message: "Multiply R and C for τ = RC; dividing gives the wrong units." },
          ],
        },
        {
          kind: "number",
          id: "vc",
          prompt: "What is the capacitor voltage $v_C$ at $t = {t}\\text{ s}$?",
          unit: "V",
          hints: [
            "Compare the elapsed time t to your time constant τ, then evaluate the charging curve.",
            "Use vC(t) = Vs(1 − e^(−t/τ)).",
            "Substitute Vs = {V} V and t = {t} s into Vs(1 − e^(−t/τ)).",
          ],
          solution: "Plug $t = {t}\\text{ s}$ and $\\tau = RC$ into $v_C(t) = {V}(1 - e^{-t/\\tau})$.",
          expect: "V * (1 - exp(-t / (R * C)))",
          mistakes: [
            { value: "V * exp(-t / (R * C))", message: "That's the voltage remaining across the resistor. Subtract from 1 for the capacitor: Vs(1 − e^(−t/τ))." },
            { value: "V * (1 - exp(-1))", message: "That's the voltage at t = τ, not at t = {t} s. Use the ratio t/τ in the exponent." },
          ],
        },
        {
          kind: "number",
          id: "ic",
          prompt: "What current $i(t)$ is flowing through the resistor at $t = {t}\\text{ s}$?",
          unit: "A",
          hints: [
            "Current is driven by the leftover voltage across the resistor: Vs − vC(t).",
            "Either use i(t) = (Vs − vC(t))/R or the exponential i(t) = (Vs/R)e^(−t/τ).",
            "Start with I0 = {V} / ({Rk} × 10³), then multiply by e^(−{t}/τ).",
          ],
          solution: "By KVL, $v_R(t) = V_s - v_C(t) = V_s e^{-t/\\tau}$, so $i(t) = (V_s/R)\\,e^{-t/\\tau}$.",
          expect: "(V / R) * exp(-t / (R * C))",
          mistakes: [
            { value: "V / R", message: "That is the starting current at t = 0. By t = {t} s the capacitor pushes back and current has decayed." },
            { value: "(V / R) * (1 - exp(-t / (R * C)))", message: "Current falls while voltage climbs — use e^(−t/τ), not (1 − e^(−t/τ))." },
            { value: "V * exp(-t / (R * C))", message: "That's the resistor voltage in volts. Divide by R to get current in amps." },
          ],
        },
      ],
    },
  ],
};

const capacitorChargeLesson: Lesson = {
  id: "capacitor-charge",
  title: "What a capacitor stores",
  minutes: 14,
  summary: "q = Cv, stored energy ½Cv², and why current is C dv/dt without a full calculus course.",
  kind: "play",
  blocks: [
    { type: "art", art: "cap-charge" },
    {
      type: "p",
      text: "Inside a capacitor are two conductors separated by an insulator. Putting a voltage $V$ across them pushes $+Q$ coulombs onto one plate and pulls $-Q$ off the other. Capacitance $C$ (in farads, coulombs per volt) tells you how much charge fits per volt. Because the first bit of charge goes on at $0\\text{ V}$ and the last bit fights the full $V$, the average voltage during charging is $V/2$, giving stored energy $U = \\tfrac{1}{2}QV = \\tfrac{1}{2}CV^2$.",
    },
    { type: "math", tex: "Q = C V, \\qquad U = \\tfrac{1}{2} C V^2" },
    {
      type: "p",
      text: "What about current? Current is charge per second, $I = \\Delta Q / \\Delta t$. Since $Q = CV$, changing the voltage steadily by $\\Delta V$ over a time $\\Delta t$ moves $\\Delta Q = C\\,\\Delta V$ coulombs, so the current is $C$ times the slope of the voltage graph. In calculus notation that slope is written $dv/dt$, giving $i(t) = C\\,dv/dt$ — nothing mysterious, just how fast voltage is changing, scaled by $C$.",
    },
    { type: "math", tex: "I = C\\,\\frac{\\Delta V}{\\Delta t} \\quad \\left(\\text{in general, } i(t) = C\\,\\frac{dv}{dt}\\right)" },
    {
      type: "p",
      text: "For example, a $100\\text{ }\\mu\\text{F}$ capacitor ramped linearly from $0\\text{ V}$ to $10\\text{ V}$ in $50\\text{ ms}$ has a slope of $10 / 0.05 = 200\\text{ V/s}$, which draws $I = (100\\times 10^{-6})(200) = 0.02\\text{ A} = 20\\text{ mA}$. Once the voltage stops changing, the slope is $0$ and the current drops straight to $0\\text{ A}$.",
    },
    {
      type: "callout",
      title: "Why capacitor voltage cannot jump",
      text: "A flat voltage line means $I = 0$ (an open circuit in steady DC). A vertical jump would have an infinite slope $\\Delta V/\\Delta t$ and demand infinite current, so capacitor voltage always moves continuously.",
    },
  ],
  problems: [
    {
      id: "charge-and-energy",
      title: "Charge and energy on the plates",
      intro: "A ${CmF}\\text{ mF}$ capacitor is charged to a steady ${V}\\text{ V}$.",
      generate: (rng) => {
        const s = rng.pick(CAP_STORAGE_SETS);
        return { CmF: s.CmF, C: s.CmF * 1e-3, V: s.V };
      },
      steps: [
        {
          kind: "number",
          id: "q",
          prompt: "How much charge $Q$ sits on the positive plate?",
          unit: "C",
          hints: [
            "Capacitance is charge per volt, so multiply capacitance (in farads) by voltage.",
            "Use Q = C · V with 1 mF = 10⁻³ F.",
            "Start with ({CmF} × 10⁻³ F) × {V} V.",
          ],
          solution: "$Q = C V = ({CmF}\\times 10^{-3}\\text{ F})({V}\\text{ V})$ coulombs.",
          expect: "C * V",
          mistakes: [
            { value: "CmF * V", message: "Watch the milli prefix: {CmF} mF is {CmF} × 10⁻³ F, not {CmF} F." },
            { value: "C / V", message: "Capacitance is Q/V, so solving for Q multiplies by V instead of dividing." },
            { value: "V / C", message: "Dividing volts by farads does not give coulombs. Multiply Q = C · V." },
          ],
        },
        {
          kind: "number",
          id: "u",
          prompt: "How much energy $U$ is stored in the electric field between the plates?",
          unit: "J",
          hints: [
            "Voltage starts at 0 and climbs linearly to V as charge builds, so the average voltage is V/2.",
            "Use U = ½ C V² (which is also ½ Q V).",
            "Start with 0.5 × ({CmF} × 10⁻³) × {V}².",
          ],
          solution: "$U = \\tfrac{1}{2}CV^2 = \\tfrac{1}{2}({CmF}\\times 10^{-3})({V})^2$ joules.",
          expect: "0.5 * C * V^2",
          mistakes: [
            { value: "C * V^2", message: "That's CV², missing the factor of ½ from the rising voltage during charging." },
            { value: "0.5 * C * V", message: "Remember to square the voltage: U = ½CV², not ½CV." },
            { value: "C * V", message: "CV is the charge Q in coulombs, not the stored energy in joules." },
          ],
        },
      ],
    },
    {
      id: "voltage-ramp",
      title: "Current from a voltage slope",
      intro: "A ${CuF}\\text{ }\\mu\\text{F}$ capacitor's voltage ramps linearly from ${V1}\\text{ V}$ to ${V2}\\text{ V}$ in ${dtMs}\\text{ ms}$.",
      generate: (rng) => {
        const s = rng.pick(RAMP_SETS);
        return {
          CuF: s.CuF,
          C: s.CuF * 1e-6,
          V1: s.V1,
          V2: s.V2,
          dtMs: s.dtMs,
          dt: s.dtMs * 1e-3,
          ImA: s.ImA,
          Iin: s.ImA * 1e-3,
          tHoldMs: s.tHoldMs,
          tHold: s.tHoldMs * 1e-3,
        };
      },
      steps: [
        {
          kind: "number",
          id: "i-ramp",
          prompt: "What constant current flows into the capacitor during the ramp?",
          unit: "A",
          hints: [
            "Current depends on how much the voltage changes (ΔV = V2 − V1) divided by how long it takes.",
            "Use I = C · (ΔV / Δt) with C in farads and Δt in seconds.",
            "Start with ({CuF} × 10⁻⁶ F) × ({V2} − {V1}) / ({dtMs} × 10⁻³ s).",
          ],
          solution: "$\\Delta V = {V2} - {V1}\\text{ V}$ over $\\Delta t = {dtMs}\\text{ ms}$, so $I = C\\,\\Delta V / \\Delta t$.",
          expect: "C * (V2 - V1) / dt",
          mistakes: [
            { value: "C * V2 / dt", message: "Use the voltage change ΔV = {V2} − {V1} V, not the final voltage alone." },
            { value: "C * (V2 - V1) * dt", message: "A faster ramp (smaller Δt) needs more current, so divide by Δt rather than multiplying." },
            { value: "C * (V2 - V1) / dtMs", message: "Convert milliseconds to seconds first: {dtMs} ms = {dtMs} × 10⁻³ s." },
          ],
        },
        {
          kind: "number",
          id: "v-climb",
          prompt: "Now discharge the same ${CuF}\\text{ }\\mu\\text{F}$ capacitor to $0\\text{ V}$ and feed it a steady ${ImA}\\text{ mA}$ for ${tHoldMs}\\text{ ms}$. What voltage does it reach?",
          unit: "V",
          hints: [
            "Rearrange I = C · (ΔV / Δt) to solve for ΔV — or find charge Q = I · Δt first, then V = Q/C.",
            "ΔV = (I · Δt) / C with amps, seconds, and farads.",
            "Start with ({ImA} × 10⁻³ A × {tHoldMs} × 10⁻³ s) / ({CuF} × 10⁻⁶ F).",
          ],
          solution: "Steady current delivers $Q = I\\,\\Delta t$, raising the capacitor to $V = Q/C = (I\\,\\Delta t)/C$.",
          expect: "Iin * tHold / C",
          mistakes: [
            { value: "Iin * tHold * C", message: "A larger capacitor rises by fewer volts for the same charge, so divide by C." },
            { value: "Iin / (C * tHold)", message: "Longer charging time adds more charge and voltage, so multiply by Δt." },
            { value: "C / (Iin * tHold)", message: "That is inverted (C/Q instead of Q/C). Voltage is Q/C = I·Δt/C." },
          ],
        },
      ],
    },
  ],
};

const dischargeAndTimeLesson: Lesson = {
  id: "discharge-and-time",
  title: "Discharge, and solving for time",
  minutes: 15,
  summary: "v = V₀ e^(−t/RC), and taking ln of both sides to get t out of the exponent.",
  kind: "play",
  blocks: [
    { type: "art", art: "rc-discharge" },
    {
      type: "p",
      text: "Disconnect the battery and let a capacitor charged to $V_0$ drain through a resistor $R$. With no supply pushing back, the voltage starts at $V_0$ and decays along the pure exponential:",
    },
    { type: "math", tex: "v_C(t) = V_0\\,e^{-t/RC}" },
    {
      type: "p",
      text: "Often you already know the target voltage $v$ and need the time $t$. Because $t$ is trapped inside the exponent of $e$, you undo it with the natural logarithm $\\ln$ (base $e$, not base-10 $\\log_{10}$). Always isolate the exponential factor first:",
    },
    { type: "math", tex: "\\frac{v}{V_0} = e^{-t/RC} \\implies \\ln\\!\\left(\\frac{v}{V_0}\\right) = -\\frac{t}{RC} \\implies t = -RC\\,\\ln\\!\\left(\\frac{v}{V_0}\\right)" },
    {
      type: "p",
      text: "Notice the signs: since $v < V_0$, the fraction $v/V_0$ is smaller than $1$, so $\\ln(v/V_0)$ is negative, and the leading minus sign turns $t$ positive. For example, a $10\\text{ V}$ capacitor with $\\tau = 2\\text{ s}$ drops to half voltage ($5\\text{ V}$) at $t = -2\\ln(0.5) = 2\\ln(2) \\approx 1.386\\text{ s}$ — about $0.693\\tau$, well before one full time constant.",
    },
    {
      type: "callout",
      title: "Isolate before you log",
      text: "Never take $\\ln$ while $V_0$ is still multiplying $e^{-t/RC}$. Divide by $V_0$ first so $e^{-t/RC}$ stands alone, and double-check that you pressed $\\ln$ rather than $\\log_{10}$.",
    },
  ],
  problems: [
    {
      id: "discharge-drop",
      title: "Voltage during discharge",
      intro: "A ${CuF}\\text{ }\\mu\\text{F}$ capacitor starts at $V_0 = {V0}\\text{ V}$ and discharges through a ${Rk}\\text{ k}\\Omega$ resistor with no battery connected.",
      generate: (rng) => {
        const s = rng.pick(DISCHARGE_DROP_SETS);
        return { V0: s.V0, Rk: s.Rk, CuF: s.CuF, R: s.Rk * 1000, C: s.CuF * 1e-6, t: s.t };
      },
      schematic: (v) => ({
        kind: "rc-loop",
        volts: 0,
        volts2: v.V0!,
        farads: v.C!,
        resistors: [{ label: "R", ohms: v.R! }],
        note: `Discharging RC loop with ${v.Rk} kΩ resistor and ${v.CuF} µF capacitor starting at ${v.V0} V`,
      }),
      steps: [
        {
          kind: "number",
          id: "tau",
          prompt: "What is the discharge time constant $\\tau = RC$?",
          unit: "s",
          hints: [
            "The time constant is the same product RC for both charging and discharging.",
            "Convert kΩ to Ω and µF to F, then multiply.",
            "Start with ({Rk} × 10³) × ({CuF} × 10⁻⁶).",
          ],
          solution: "$\\tau = RC = ({Rk}\\times 10^3)({CuF}\\times 10^{-6})$ seconds.",
          expect: "R * C",
          mistakes: [
            { value: "Rk * CuF", message: "kΩ × µF gives milliseconds, not seconds — multiply by 10⁻³." },
            { value: "R / C", message: "Use the product τ = RC, not R/C." },
          ],
        },
        {
          kind: "number",
          id: "vt",
          prompt: "What voltage remains on the capacitor after $t = {t}\\text{ s}$?",
          unit: "V",
          hints: [
            "Discharging falls from V0 toward 0, so there is no '1 −' in front of the exponential.",
            "Use v(t) = V0 · e^(−t/τ).",
            "Start with {V0} × e^(−{t} / τ).",
          ],
          solution: "$v_C({t}) = {V0}\\,e^{-{t}/\\tau}$ volts.",
          expect: "V0 * exp(-t / (R * C))",
          mistakes: [
            { value: "V0 * (1 - exp(-t / (R * C)))", message: "That is the charging formula. Discharging starts at V0 and decays as V0·e^(−t/τ)." },
            { value: "V0 * exp(t / (R * C))", message: "The exponent needs a minus sign — without it the voltage grows past V0 instead of falling." },
            { value: "V0 / 2", message: "Half voltage only happens at t = 0.693τ. Evaluate V0·e^(−t/τ) at t = {t} s." },
          ],
        },
      ],
    },
    {
      id: "solve-discharge-time",
      title: "Solving for time with ln",
      intro: "A ${CuF}\\text{ }\\mu\\text{F}$ capacitor charged to ${V0}\\text{ V}$ discharges through ${Rk}\\text{ k}\\Omega$. Find when it reaches ${Vt}\\text{ V}$.",
      generate: (rng) => {
        const s = rng.pick(DISCHARGE_TIME_SETS);
        return { V0: s.V0, Vt: s.Vt, Rk: s.Rk, CuF: s.CuF, R: s.Rk * 1000, C: s.CuF * 1e-6 };
      },
      schematic: (v) => ({
        kind: "rc-loop",
        volts: 0,
        volts2: v.V0!,
        farads: v.C!,
        resistors: [{ label: "R", ohms: v.R! }],
        note: `Discharging RC loop with ${v.Rk} kΩ resistor and ${v.CuF} µF capacitor starting at ${v.V0} V`,
      }),
      steps: [
        {
          kind: "number",
          id: "ratio",
          prompt: "Isolate the exponential first: what is the fraction $v / V_0 = e^{-t/RC}$?",
          unit: "",
          hints: [
            "Divide the target voltage by the starting voltage.",
            "Compute v / V0 (a plain number less than 1).",
            "Divide {Vt} by {V0}.",
          ],
          solution: "$e^{-t/RC} = v/V_0 = {Vt}/{V0}$.",
          expect: "Vt / V0",
          mistakes: [
            { value: "V0 / Vt", message: "That ratio is upside down: v/V0 must be less than 1 because the voltage is falling." },
            { value: "1 - Vt / V0", message: "Subtracting from 1 is for charging. In discharge, v/V0 already equals e^(−t/RC)." },
          ],
        },
        {
          kind: "number",
          id: "t-hit",
          prompt: "Take $\\ln$ of both sides and solve for the time $t$ when $v_C = {Vt}\\text{ V}$.",
          unit: "s",
          hints: [
            "Take ln of your fraction v/V0 to get −t/τ, then multiply by −τ.",
            "t = −RC · ln(v/V0), using natural log ln (not log₁₀).",
            "Start with −τ × ln({Vt}/{V0}), where τ = ({Rk} × 10³)({CuF} × 10⁻⁶).",
          ],
          solution: "$t = -RC\\,\\ln({Vt}/{V0}) = RC\\,\\ln({V0}/{Vt})$ seconds.",
          expect: "-R * C * ln(Vt / V0)",
          mistakes: [
            { value: "-R * C * log(Vt / V0)", message: "That used base-10 log instead of natural log ln. Base-e exponentials undo with ln." },
            { value: "R * C * ln(Vt / V0)", message: "Time has to be positive — keep the minus sign from −t/RC so it cancels the negative ln(v/V0)." },
            { value: "-R * C * ln(1 - Vt / V0)", message: "You used 1 − v/V0 (charging), but this capacitor is discharging so the ratio is simply v/V0." },
            { value: "R * C * (Vt / V0)", message: "Multiplying τ by v/V0 skips the logarithm. Take ln(v/V0) to get t out of the exponent." },
          ],
        },
      ],
    },
  ],
};

const inductorsRlLesson: Lesson = {
  id: "inductors-rl",
  title: "Inductors, briefly",
  minutes: 14,
  summary: "An inductor remembers current; the RL curve is the same exponential with τ = L/R, and energy lives in a magnetic field.",
  kind: "play",
  blocks: [
    { type: "art", art: "rl-curve" },
    {
      type: "p",
      text: "A capacitor stores energy in an electric field and resists sudden changes in voltage. Its dual is the inductor — a coil of wire that stores energy in a magnetic field and resists sudden changes in current. Its law mirrors the capacitor with voltage and current swapped: $v(t) = L\\,di/dt$, where inductance $L$ is measured in henries ($\\text{H}$).",
    },
    {
      type: "p",
      text: "Switch a battery $V_s$ onto a series resistor $R$ and inductor $L$ starting from $i(0) = 0$. At the first instant, current cannot jump, so $i = 0$ and the whole battery voltage appears across the coil. As current builds, the coil's voltage fades until current settles at the steady DC ceiling $I_{\\text{max}} = V_s/R$ (where an ideal inductor acts like a plain wire). The climb follows the exact same exponential shape, with a new time constant:",
    },
    { type: "math", tex: "i(t) = \\frac{V_s}{R}\\left(1 - e^{-t/\\tau}\\right), \\qquad \\tau = \\frac{L}{R}" },
    {
      type: "p",
      text: "Notice why $R$ moved to the denominator: a larger inductance $L$ holds more magnetic flux and slows current changes down, while a larger resistance $R$ dissipates energy faster and shortens the transient. Once current reaches $I$, the energy living in the coil's magnetic field is:",
    },
    { type: "math", tex: "U_L = \\tfrac{1}{2} L I^2" },
    {
      type: "callout",
      title: "RC versus RL at a glance",
      text: "Capacitors store voltage ($\\tau = RC$, $U = \\tfrac{1}{2}CV^2$, open in steady DC). Inductors store current ($\\tau = L/R$, $U = \\tfrac{1}{2}LI^2$, short in steady DC). Bigger $R$ makes RC slower and RL faster.",
    },
  ],
  problems: [
    {
      id: "rl-rise",
      title: "RL time constant and current rise",
      intro: "A ${V}\\text{ V}$ battery is switched across a ${R}\\text{ }\\Omega$ resistor in series with a ${LmH}\\text{ mH}$ inductor, starting from $0\\text{ A}$.",
      generate: (rng) => {
        const s = rng.pick(RL_RISE_SETS);
        return { V: s.V, R: s.R, LmH: s.LmH, L: s.LmH * 1e-3, tMs: s.tMs, t: s.tMs * 1e-3 };
      },
      schematic: (v) => ({
        kind: "rl-loop",
        volts: v.V!,
        henries: v.L!,
        resistors: [{ label: "R", ohms: v.R! }],
        note: `Series RL loop with ${v.V} V battery, ${v.R} Ω resistor, and ${v.LmH} mH inductor`,
      }),
      steps: [
        {
          kind: "number",
          id: "tau-rl",
          prompt: "What is the RL time constant $\\tau = L/R$?",
          unit: "s",
          hints: [
            "For an inductor, larger resistance makes the transient finish sooner, so R goes in the denominator.",
            "Use τ = L / R with L in henries (1 mH = 10⁻³ H).",
            "Start with ({LmH} × 10⁻³ H) / {R} Ω.",
          ],
          solution: "$\\tau = L/R = ({LmH}\\times 10^{-3}\\text{ H})/{R}\\text{ }\\Omega$ seconds.",
          expect: "L / R",
          mistakes: [
            { value: "L * R", message: "That's the RC pattern (product). For an RL circuit, τ = L/R." },
            { value: "R / L", message: "R/L is upside down (units of 1/s). Put inductance on top: τ = L/R." },
            { value: "LmH / R", message: "Convert millihenries to henries first: {LmH} mH = {LmH} × 10⁻³ H." },
          ],
        },
        {
          kind: "number",
          id: "imax",
          prompt: "What steady-state current $I_{\\text{max}}$ flows after many time constants?",
          unit: "A",
          hints: [
            "Once current stops changing, vL = L di/dt = 0, so the ideal inductor acts like a plain wire.",
            "Apply Ohm's law to the battery and resistor: Imax = Vs / R.",
            "Divide {V} V by {R} Ω.",
          ],
          solution: "In steady DC the inductor drops $0\\text{ V}$, leaving $I_{\\text{max}} = {V}/{R}$ amps.",
          expect: "V / R",
          mistakes: [
            { value: "V / L", message: "Inductance limits how fast current changes, not the final DC current. Divide Vs by R." },
            { value: "V * R", message: "Ohm's law divides voltage by resistance: I = V/R." },
          ],
        },
        {
          kind: "number",
          id: "it",
          prompt: "What is the inductor current at $t = {tMs}\\text{ ms}$?",
          unit: "A",
          hints: [
            "Compare t (in seconds) to τ = L/R, then scale the final current by the rising exponential.",
            "Use i(t) = Imax(1 − e^(−t/τ)).",
            "Start with ({V}/{R}) × (1 − e^(−({tMs} × 10⁻³) / τ)).",
          ],
          solution: "$i({tMs}\\text{ ms}) = ({V}/{R})(1 - e^{-t/\\tau})$ amps.",
          expect: "(V / R) * (1 - exp(-t / (L / R)))",
          mistakes: [
            { value: "(V / R) * exp(-t / (L / R))", message: "That decays from Imax instead of rising from 0 A. Rising current uses (1 − e^(−t/τ))." },
            { value: "V * (1 - exp(-t / (L / R)))", message: "Multiply by Imax = Vs/R (amps), not by Vs (volts)." },
          ],
        },
      ],
    },
    {
      id: "inductor-energy",
      title: "Energy in the magnetic field",
      intro: "A ${LmH}\\text{ mH}$ coil sits in series with a ${R}\\text{ }\\Omega$ resistor across a ${V}\\text{ V}$ supply and has reached steady state.",
      generate: (rng) => {
        const s = rng.pick(RL_ENERGY_SETS);
        return { V: s.V, R: s.R, LmH: s.LmH, L: s.LmH * 1e-3 };
      },
      schematic: (v) => ({
        kind: "rl-loop",
        volts: v.V!,
        henries: v.L!,
        resistors: [{ label: "R", ohms: v.R! }],
        note: `Steady-state RL loop with ${v.V} V battery, ${v.R} Ω resistor, and ${v.LmH} mH inductor`,
      }),
      steps: [
        {
          kind: "number",
          id: "i-ss",
          prompt: "First find the steady-state current $I$ through the coil.",
          unit: "A",
          hints: [
            "In steady DC the ideal inductor has zero voltage across it.",
            "Use I = Vs / R.",
            "Divide {V} V by {R} Ω.",
          ],
          solution: "$I = {V}/{R}$ amps.",
          expect: "V / R",
          mistakes: [
            { value: "V / L", message: "Steady DC current is set by the resistor R, not by L." },
            { value: "R / V", message: "Ohm's law puts voltage on top: I = V/R." },
          ],
        },
        {
          kind: "number",
          id: "ul",
          prompt: "How much energy $U_L$ is stored in the coil's magnetic field?",
          unit: "J",
          hints: [
            "An inductor's energy formula mirrors the capacitor's ½CV², with L replacing C and I replacing V.",
            "Use UL = ½ L I² with L in henries.",
            "Start with 0.5 × ({LmH} × 10⁻³) × I².",
          ],
          solution: "$U_L = \\tfrac{1}{2}LI^2 = \\tfrac{1}{2}({LmH}\\times 10^{-3})({V}/{R})^2$ joules.",
          expect: "0.5 * L * (V / R)^2",
          mistakes: [
            { value: "L * (V / R)^2", message: "That's LI², missing the ½ factor." },
            { value: "0.5 * L * (V / R)", message: "Remember to square the current: UL = ½LI²." },
            { value: "0.5 * L * V^2", message: "An inductor stores energy from current I, not from the supply voltage V." },
          ],
        },
      ],
    },
  ],
};

const bossRcTimeLesson: Lesson = {
  id: "boss-rc-time",
  title: "Boss: how long until 8 V",
  minutes: 18,
  summary: "A charging problem that needs a logarithm — isolate the exponential, solve for t, and verify by plugging t back in.",
  kind: "play",
  boss: true,
  blocks: [
    { type: "art", art: "rc-boss" },
    {
      type: "p",
      text: "Here is the classic lab question: an empty capacitor is charging toward $V_s$, and you want to know the exact time it crosses a target threshold like $8\\text{ V}$. Because charging has a $1 -$ in front of the exponential, taking $\\ln(v/V_s)$ directly gives the wrong answer. Isolate the exponential first by finding the fraction still left to climb:",
    },
    {
      type: "math",
      tex: "1 - \\frac{v_{\\text{target}}}{V_s} = e^{-t/RC} \\implies t = -RC\\,\\ln\\!\\left(1 - \\frac{v_{\\text{target}}}{V_s}\\right)",
    },
    {
      type: "p",
      text: "Check your work two ways before moving on: plug your $t$ straight back into $V_s(1 - e^{-t/RC})$ to confirm it lands on $v_{\\text{target}}$, and verify the loop current at that exact moment — by KVL the resistor sees $V_s - v_{\\text{target}}$, so $i(t) = (V_s - v_{\\text{target}})/R$ must agree with $(V_s/R)\\,e^{-t/RC}$.",
    },
    {
      type: "callout",
      title: "Clear both timing runs",
      text: "Solve both charging circuits below — first the $8\\text{ V}$ threshold, then a comparator trigger — to earn the Time Constant badge.",
    },
  ],
  problems: [
    {
      id: "boss-eight-volts",
      title: "Round 1: how long until 8 V",
      intro: "A ${V}\\text{ V}$ battery charges an empty ${CuF}\\text{ }\\mu\\text{F}$ capacitor through a ${Rk}\\text{ k}\\Omega$ resistor. Find when the capacitor crosses ${Vt}\\text{ V}$ and check the current at that instant.",
      generate: (rng) => {
        const s = rng.pick(BOSS_8V_SETS);
        return { V: s.V, Vt: s.Vt, Rk: s.Rk, CuF: s.CuF, R: s.Rk * 1000, C: s.CuF * 1e-6 };
      },
      schematic: (v) => ({
        kind: "rc-loop",
        volts: v.V!,
        farads: v.C!,
        resistors: [{ label: "R", ohms: v.R! }],
        note: `Boss RC charging circuit: ${v.V} V supply, ${v.Rk} kΩ resistor, ${v.CuF} µF capacitor charging to ${v.Vt} V`,
      }),
      steps: [
        {
          kind: "number",
          id: "tau",
          prompt: "Find the time constant $\\tau = RC$.",
          unit: "s",
          hints: [
            "Convert kΩ and µF into base units first.",
            "τ = R · C (kΩ × µF gives milliseconds, so multiply by 10⁻³).",
            "Start with ({Rk} × 10³) × ({CuF} × 10⁻⁶).",
          ],
          solution: "$\\tau = ({Rk}\\times 10^3\\text{ }\\Omega)({CuF}\\times 10^{-6}\\text{ F})$ seconds.",
          expect: "R * C",
          mistakes: [
            { value: "Rk * CuF", message: "kΩ × µF gives milliseconds, not seconds — multiply by 10⁻³." },
            { value: "R / C", message: "Multiply R and C to get τ = RC." },
          ],
        },
        {
          kind: "number",
          id: "rem",
          prompt: "Isolate $e^{-t/RC}$: what remaining fraction $1 - {Vt}/{V}$ is left to climb?",
          unit: "",
          hints: [
            "Divide the target by the supply to get the fraction already climbed, then subtract from 1.",
            "e^(−t/RC) = 1 − v_target / Vs.",
            "Compute 1 − ({Vt} / {V}).",
          ],
          solution: "$e^{-t/RC} = 1 - {Vt}/{V} = ({V} - {Vt})/{V}$.",
          expect: "1 - Vt / V",
          mistakes: [
            { value: "Vt / V", message: "That is the fraction already climbed (v/Vs). Subtract it from 1 to isolate e^(−t/RC)." },
            { value: "V - Vt", message: "That's the remaining volts, not a dimensionless fraction. Divide by {V} V." },
          ],
        },
        {
          kind: "number",
          id: "t-hit",
          prompt: "How many seconds until the capacitor reaches ${Vt}\\text{ V}$? Check by plugging $t$ back into $V_s(1 - e^{-t/\\tau})$.",
          unit: "s",
          hints: [
            "Take the natural log ln of your remaining fraction, then multiply by −τ.",
            "t = −RC · ln(1 − v_target / Vs).",
            "Start with −τ × ln(1 − {Vt}/{V}).",
          ],
          solution: "$t = -RC\\,\\ln(1 - {Vt}/{V})$. Plugging $t$ back into ${V}(1 - e^{-t/\\tau})$ returns ${Vt}\\text{ V}$ exactly.",
          expect: "-R * C * ln(1 - Vt / V)",
          mistakes: [
            { value: "-R * C * ln(Vt / V)", message: "You took ln(v/Vs) instead of ln(1 − v/Vs). Isolate e^(−t/RC) = 1 − v/Vs first." },
            { value: "-R * C * log(1 - Vt / V)", message: "That used base-10 log instead of natural log ln. Exponentials in e undo with ln." },
            { value: "R * C * (Vt / V)", message: "That assumes a straight-line climb. The curve flattens as it rises, so use the logarithm." },
          ],
        },
        {
          kind: "number",
          id: "i-hit",
          prompt: "Cross-check with KVL: what current is flowing through the resistor at the exact instant $v_C = {Vt}\\text{ V}$?",
          unit: "A",
          hints: [
            "The battery is {V} V and the capacitor is at {Vt} V, so the resistor holds the difference.",
            "i = (Vs − v_target) / R (which also equals (Vs/R)·e^(−t/τ)).",
            "Start with ({V} − {Vt}) / ({Rk} × 10³).",
          ],
          solution: "At $v_C = {Vt}\\text{ V}$, the resistor drops ${V} - {Vt}\\text{ V}$, so $i = ({V} - {Vt})/R$, matching $(V_s/R)\\,e^{-t/\\tau}$.",
          expect: "(V - Vt) / R",
          mistakes: [
            { value: "V / R", message: "That's the initial current at t = 0. Subtract the {Vt} V now sitting on the capacitor." },
            { value: "Vt / R", message: "{Vt} V is across the capacitor, not the resistor. The resistor sees {V} − {Vt} V." },
          ],
        },
      ],
    },
    {
      id: "boss-trigger-check",
      title: "Round 2: comparator trigger",
      intro: "A timing circuit charges an empty ${CuF}\\text{ }\\mu\\text{F}$ capacitor from a ${V}\\text{ V}$ rail through ${Rk}\\text{ k}\\Omega$. A comparator flips when $v_C$ reaches ${Vt}\\text{ V}$.",
      generate: (rng) => {
        const s = rng.pick(BOSS_TRIGGER_SETS);
        return { V: s.V, Vt: s.Vt, Rk: s.Rk, CuF: s.CuF, R: s.Rk * 1000, C: s.CuF * 1e-6 };
      },
      schematic: (v) => ({
        kind: "rc-loop",
        volts: v.V!,
        farads: v.C!,
        resistors: [{ label: "R", ohms: v.R! }],
        note: `Comparator RC timer: ${v.V} V rail, ${v.Rk} kΩ resistor, ${v.CuF} µF capacitor triggering at ${v.Vt} V`,
      }),
      steps: [
        {
          kind: "number",
          id: "tau",
          prompt: "What is the time constant $\\tau = RC$?",
          unit: "s",
          hints: [
            "Convert kΩ and µF into ohms and farads.",
            "τ = R · C.",
            "Start with ({Rk} × 10³) × ({CuF} × 10⁻⁶).",
          ],
          solution: "$\\tau = ({Rk}\\times 10^3)({CuF}\\times 10^{-6})$ seconds.",
          expect: "R * C",
          mistakes: [
            { value: "Rk * CuF", message: "kΩ × µF gives milliseconds, not seconds — multiply by 10⁻³." },
            { value: "R / C", message: "Multiply R and C to get τ = RC." },
          ],
        },
        {
          kind: "number",
          id: "t-trigger",
          prompt: "How long after power-on does the comparator flip at $v_C = {Vt}\\text{ V}$?",
          unit: "s",
          hints: [
            "Find the remaining fraction 1 − v_target/Vs first, then undo the exponential with ln.",
            "t = −RC · ln(1 − v_target / Vs).",
            "Start with −τ × ln(1 − {Vt}/{V}).",
          ],
          solution: "$t = -RC\\,\\ln(1 - {Vt}/{V})$. Checking ${V}(1 - e^{-t/\\tau})$ lands right back on ${Vt}\\text{ V}$.",
          expect: "-R * C * ln(1 - Vt / V)",
          mistakes: [
            { value: "-R * C * ln(Vt / V)", message: "Use 1 − v/Vs for a charging curve, not v/Vs." },
            { value: "-R * C * log(1 - Vt / V)", message: "Use natural log ln, not base-10 log." },
            { value: "R * C * (Vt / V)", message: "Charging slows down over time, so a linear ratio underestimates t. Use ln." },
          ],
        },
        {
          kind: "number",
          id: "i-trigger",
          prompt: "What is the charging current right as the comparator flips?",
          unit: "A",
          hints: [
            "Find the remaining voltage across the resistor at the trigger instant, then use Ohm's law.",
            "i = (Vs − v_target) / R.",
            "Start with ({V} − {Vt}) / ({Rk} × 10³).",
          ],
          solution: "$i = ({V} - {Vt})/R = (V_s/R)\\,e^{-t/\\tau}$ amps.",
          expect: "(V - Vt) / R",
          mistakes: [
            { value: "V / R", message: "That's the t = 0 surge current. At the trigger, {Vt} V is already on the capacitor." },
            { value: "Vt / R", message: "Divide the resistor voltage ({V} − {Vt} V) by R, not the capacitor voltage." },
          ],
        },
      ],
    },
  ],
};

export const storageChapter: Chapter = {
  id: "storage",
  number: 8,
  title: "Capacitors and the exponential",
  blurb: "A capacitor remembers voltage. The curve that gets it there is an exponential, and you already own that function from precalc.",
  college: "DC transients. Precalculus: exponential functions and logarithms.",
  topics: ["Capacitance", "τ = RC", "v(t) = V(1 − e^(−t/RC))", "Logarithms to solve for time"],
  art: "rc",
  badge: "Time Constant",
  lessons: [
    rcPlayLesson,
    capacitorChargeLesson,
    dischargeAndTimeLesson,
    inductorsRlLesson,
    bossRcTimeLesson,
  ],
};
