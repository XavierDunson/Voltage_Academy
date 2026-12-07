import {
  EPS_SI_F_PER_CM,
  MU_N_SI,
  MU_P_SI,
  NI_SI_300K,
  Q_E,
  VT_300K,
} from "../../lib/semiconductors";
import type { Rng } from "../../lib/rng";
import type { Chapter, ChoiceStep, NumStep, Problem } from "../types";

export const SEMICONDUCTORS_FOOTER =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";

/** Extra XP when the boss lesson is cleared without opening the solution on every step. */
export const SEMICONDUCTORS_BOSS_BONUS = 48;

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
  abs?: number,
): NumStep {
  return abs === undefined
    ? { kind: "number", id, prompt, unit, hints, solution, expect, mistakes }
    : { kind: "number", id, prompt, unit, hints, solution, expect, mistakes, abs };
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

// --- Curated parameter sets (verified over all seeds for clean units, zero hint leaks, and zero mistake collisions) ---

export const INTRINSIC_CARRIER_SETS = [
  { volMm3: 2 },
  { volMm3: 4 },
  { volMm3: 6 },
  { volMm3: 8 },
  { volMm3: 12 },
  { volMm3: 16 },
] as const;

export const INTRINSIC_BAR_SETS = [
  { lengthCm: 0.08, areaCm2: 0.5 },
  { lengthCm: 0.1, areaCm2: 0.5 },
  { lengthCm: 0.1, areaCm2: 0.4 },
  { lengthCm: 0.12, areaCm2: 0.4 },
  { lengthCm: 0.08, areaCm2: 0.2 },
  { lengthCm: 0.15, areaCm2: 0.3 },
] as const;

export const DONOR_DOPING_SETS = [
  { ndCoef: 1.5, ndExp: 16, ndCm3: 1.5e16 },
  { ndCoef: 2.25, ndExp: 16, ndCm3: 2.25e16 },
  { ndCoef: 3, ndExp: 16, ndCm3: 3e16 },
  { ndCoef: 4.5, ndExp: 15, ndCm3: 4.5e15 },
  { ndCoef: 7.5, ndExp: 15, ndCm3: 7.5e15 },
  { ndCoef: 6, ndExp: 16, ndCm3: 6e16 },
] as const;

export const ACCEPTOR_DOPING_SETS = [
  { naCoef: 1.5, naExp: 13, naCm3: 1.5e13 },
  { naCoef: 1.5, naExp: 14, naCm3: 1.5e14 },
  { naCoef: 1.5, naExp: 15, naCm3: 1.5e15 },
  { naCoef: 1.5, naExp: 16, naCm3: 1.5e16 },
  { naCoef: 1.5, naExp: 17, naCm3: 1.5e17 },
  { naCoef: 1.5, naExp: 18, naCm3: 1.5e18 },
] as const;

export const N_BAR_SETS = [
  { ndCoef: 1, ndExp: 16, ndCm3: 1e16, lengthCm: 0.2, areaCoef: 2, areaCm2: 2e-4, vApplied: 3 },
  { ndCoef: 2, ndExp: 16, ndCm3: 2e16, lengthCm: 0.15, areaCoef: 1.5, areaCm2: 1.5e-4, vApplied: 2.5 },
  { ndCoef: 4, ndExp: 16, ndCm3: 4e16, lengthCm: 0.25, areaCoef: 2, areaCm2: 2e-4, vApplied: 4 },
  { ndCoef: 5, ndExp: 15, ndCm3: 5e15, lengthCm: 0.12, areaCoef: 3, areaCm2: 3e-4, vApplied: 1.8 },
  { ndCoef: 2.5, ndExp: 16, ndCm3: 2.5e16, lengthCm: 0.18, areaCoef: 3, areaCm2: 3e-4, vApplied: 3.6 },
  { ndCoef: 5, ndExp: 16, ndCm3: 5e16, lengthCm: 0.3, areaCoef: 2.5, areaCm2: 2.5e-4, vApplied: 5 },
] as const;

export const P_BAR_SETS = [
  { naCoef: 2, naExp: 16, naCm3: 2e16, lengthCm: 0.1, areaCoef: 2, areaCm2: 2e-4, vApplied: 3 },
  { naCoef: 4, naExp: 16, naCm3: 4e16, lengthCm: 0.16, areaCoef: 2, areaCm2: 2e-4, vApplied: 4 },
  { naCoef: 5, naExp: 16, naCm3: 5e16, lengthCm: 0.2, areaCoef: 4, areaCm2: 4e-4, vApplied: 2.5 },
  { naCoef: 1, naExp: 17, naCm3: 1e17, lengthCm: 0.25, areaCoef: 2.5, areaCm2: 2.5e-4, vApplied: 5 },
  { naCoef: 2.5, naExp: 16, naCm3: 2.5e16, lengthCm: 0.15, areaCoef: 3, areaCm2: 3e-4, vApplied: 3.6 },
  { naCoef: 8, naExp: 16, naCm3: 8e16, lengthCm: 0.12, areaCoef: 1.5, areaCm2: 1.5e-4, vApplied: 4.8 },
] as const;

export const EQ_PN_SETS = [
  { naCoef: 5, naExp: 16, naCm3: 5e16, ndCoef: 1, ndExp: 16, ndCm3: 1e16 },
  { naCoef: 8, naExp: 16, naCm3: 8e16, ndCoef: 2, ndExp: 16, ndCm3: 2e16 },
  { naCoef: 1, naExp: 17, naCm3: 1e17, ndCoef: 2, ndExp: 16, ndCm3: 2e16 },
  { naCoef: 2, naExp: 17, naCm3: 2e17, ndCoef: 2.5, ndExp: 16, ndCm3: 2.5e16 },
  { naCoef: 1, naExp: 17, naCm3: 1e17, ndCoef: 4, ndExp: 16, ndCm3: 4e16 },
  { naCoef: 6, naExp: 16, naCm3: 6e16, ndCoef: 1.5, ndExp: 16, ndCm3: 1.5e16 },
] as const;

export const ASYM_PN_SETS = [
  { naCoef: 1, naExp: 16, naCm3: 1e16, ndCoef: 4, ndExp: 16, ndCm3: 4e16 },
  { naCoef: 1, naExp: 16, naCm3: 1e16, ndCoef: 5, ndExp: 16, ndCm3: 5e16 },
  { naCoef: 2, naExp: 16, naCm3: 2e16, ndCoef: 1, ndExp: 17, ndCm3: 1e17 },
  { naCoef: 2, naExp: 16, naCm3: 2e16, ndCoef: 5, ndExp: 16, ndCm3: 5e16 },
  { naCoef: 1.5, naExp: 16, naCm3: 1.5e16, ndCoef: 6, ndExp: 16, ndCm3: 6e16 },
  { naCoef: 2.5, naExp: 16, naCm3: 2.5e16, ndCoef: 2, ndExp: 17, ndCm3: 2e17 },
] as const;

export const BOSS_BAR_JUNCTION_SETS = [
  { ndCoef: 1, ndExp: 16, ndCm3: 1e16, naCoef: 1, naExp: 17, naCm3: 1e17, lengthCm: 0.2, areaCoef: 2, areaCm2: 2e-4, vTest: 3, vrV: 4 },
  { ndCoef: 2, ndExp: 16, ndCm3: 2e16, naCoef: 2, naExp: 17, naCm3: 2e17, lengthCm: 0.15, areaCoef: 1.5, areaCm2: 1.5e-4, vTest: 4, vrV: 5 },
  { ndCoef: 2.5, ndExp: 16, ndCm3: 2.5e16, naCoef: 2, naExp: 17, naCm3: 2e17, lengthCm: 0.25, areaCoef: 2.5, areaCm2: 2.5e-4, vTest: 3.5, vrV: 6 },
  { ndCoef: 4, ndExp: 16, ndCm3: 4e16, naCoef: 4, naExp: 17, naCm3: 4e17, lengthCm: 0.18, areaCoef: 1.5, areaCm2: 1.5e-4, vTest: 2.4, vrV: 3 },
  { ndCoef: 1.5, ndExp: 16, ndCm3: 1.5e16, naCoef: 3, naExp: 17, naCm3: 3e17, lengthCm: 0.12, areaCoef: 2, areaCm2: 2e-4, vTest: 4.5, vrV: 4 },
  { ndCoef: 5, ndExp: 16, ndCm3: 5e16, naCoef: 5, naExp: 17, naCm3: 5e17, lengthCm: 0.3, areaCoef: 2, areaCm2: 2e-4, vTest: 5, vrV: 8 },
] as const;

export const BOSS_DEPLETION_SETS = [
  { naCoef: 8, naExp: 16, naCm3: 8e16, ndCoef: 1, ndExp: 16, ndCm3: 1e16, vrV: 4 },
  { naCoef: 1, naExp: 17, naCm3: 1e17, ndCoef: 2, ndExp: 16, ndCm3: 2e16, vrV: 5 },
  { naCoef: 1.5, naExp: 17, naCm3: 1.5e17, ndCoef: 2.5, ndExp: 16, ndCm3: 2.5e16, vrV: 6 },
  { naCoef: 2, naExp: 17, naCm3: 2e17, ndCoef: 4, ndExp: 16, ndCm3: 4e16, vrV: 3 },
  { naCoef: 1.2, naExp: 17, naCm3: 1.2e17, ndCoef: 1.5, ndExp: 16, ndCm3: 1.5e16, vrV: 7 },
  { naCoef: 2.5, naExp: 17, naCm3: 2.5e17, ndCoef: 5, ndExp: 16, ndCm3: 5e16, vrV: 8 },
] as const;

/**
 * Chapter 25: Semiconductors 101.
 * Silicon crystal lattices and intrinsic carriers, n/p doping and the mass-action law,
 * drift and diffusion in doped silicon bars, the equilibrium p-n junction and built-in potential,
 * and a combined doped ballast bar + step junction boss.
 */
export const semiconductorsChapter: Chapter = {
  id: "semiconductors",
  number: 25,
  title: "Semiconductors 101",
  blurb: "How silicon lattices, thermal carriers, impurity doping, drift conductivity, and built-in p-n barriers turn pure crystal into electronic devices.",
  college: "Intro electronics and solid-state devices: crystal lattices, doping, mass-action balance, drift resistivity, and the equilibrium p-n junction.",
  topics: [
    "Lattices & thermal carriers",
    "Doping & mass-action law",
    "Drift & silicon bars",
    "Equilibrium p-n junction",
  ],
  art: "semi-lattice",
  badge: "Carrier Guide",
  lessons: [
    {
      id: "crystals-covalent-bands",
      title: "Silicon lattices, covalent bonds, and thermal carriers",
      minutes: 15,
      summary: "Four covalent bonds per silicon atom lock electrons in place at 0 K; room-temperature heat breaks a tiny fraction into mobile electron-hole pairs.",
      kind: "play",
      blocks: [
        { type: "art", art: "semi-lattice" },
        {
          type: "p",
          text: "Silicon sits in Group IV of the periodic table, meaning each atom brings four valence electrons. Inside a pure crystal lattice, every silicon atom shares one electron pair with each of four neighbors in tight covalent bonds. At absolute zero ($0\\text{ K}$), the valence band is completely full and the conduction band across the $1.12\\text{ eV}$ bandgap is completely empty, so pure silicon acts like an insulator.",
        },
        {
          type: "p",
          text: "Warm the crystal to room temperature ($300\\text{ K}$), and random lattice vibrations snap a tiny fraction of those covalent bonds. Whenever thermal energy kicks one electron up into the conduction band, it leaves behind an empty bond slot—called a hole—in the valence band. Neighboring valence electrons can hop into that empty slot, making the hole drift through the lattice like a mobile positive charge $+q$. Because each broken bond produces one electron and one hole, pure (intrinsic) silicon always has equal carrier concentrations: $n = p = n_i = 1.5\\times 10^{10}\\text{ cm}^{-3}$ at $300\\text{ K}$.",
        },
        {
          type: "callout",
          title: "Math pit stop: tiny fractions inside huge powers of ten",
          text: "Pure silicon packs roughly $5\\times 10^{22}$ atoms into every cubic centimeter, so $n_i = 1.5\\times 10^{10}\\text{ cm}^{-3}$ means fewer than one atom in a trillion is thermally ionized at $300\\text{ K}$. As temperature rises, thermal excitation crosses the $1.12\\text{ eV}$ bandgap exponentially, driving $n_i$ upward rapidly—the opposite of metals, where warming lowers conductivity through extra scattering.",
        },
        {
          type: "math",
          tex: "n = p = n_i = 1.5 \\times 10^{10}\\text{ cm}^{-3}, \\qquad \\sigma_i = q\\,n_i(\\mu_n + \\mu_p), \\qquad \\rho_i = \\frac{1}{\\sigma_i}",
        },
        {
          type: "p",
          text: "Both electrons and holes contribute to electrical conductivity $\\sigma_i$, weighted by how easily each carrier moves through the crystal—its mobility ($\\mu_n = 1350\\text{ cm}^2/(\\text{V}\\cdot\\text{s})$ for electrons and $\\mu_p = 480\\text{ cm}^2/(\\text{V}\\cdot\\text{s})$ for holes). Multiplying elementary charge $q = 1.602\\times 10^{-19}\\text{ C}$ by $n_i(\\mu_n + \\mu_p)$ gives $\\sigma_i \\approx 4.40\\times 10^{-6}\\text{ S/cm}$—millions of times less conductive than copper, which explains why pure silicon alone makes a poor wire.",
        },
        {
          type: "callout",
          title: "Before you start",
          text: SEMICONDUCTORS_FOOTER,
        },
      ],
      problems: [intrinsicCarriersProblem(), intrinsicResistivityProblem()],
    },
    {
      id: "doping-n-p-type",
      title: "Donor & acceptor doping and the mass-action law",
      minutes: 15,
      summary: "Swap one silicon atom in a million with Group V donors or Group III acceptors to set majority carriers while suppressing minority carriers via n·p = n_i².",
      kind: "play",
      blocks: [
        { type: "art", art: "semi-doping" },
        {
          type: "p",
          text: "Pure silicon's conductivity shifts wildly with temperature and stays very small. Engineers take control by doping—substituting controlled trace amounts of neighboring columns from the periodic table into the crystal lattice.",
        },
        {
          type: "p",
          text: "Add a Group V donor such as phosphorus or arsenic (five valence electrons): four electrons lock into silicon's covalent bonds, while the fifth breaks free easily at room temperature to become a mobile conduction electron, leaving behind an immobile $+q$ donor ion fixed in the crystal. That creates n-type silicon ($n \\approx N_D \\gg p$). Add a Group III acceptor such as boron (three valence electrons): one covalent bond arrives an electron short, capturing an adjacent valence electron and releasing a mobile hole while leaving an immobile $-q$ acceptor ion fixed in place. That creates p-type silicon ($p \\approx N_A \\gg n$).",
        },
        {
          type: "callout",
          title: "Math pit stop: the mass-action law and exponent subtraction",
          text: "In thermal equilibrium, the rate at which electrons and holes recombine is proportional to their product $n \\cdot p$, while thermal generation depends on temperature alone. That pins the product $n \\cdot p = n_i^2 = (1.5\\times 10^{10})^2 = 2.25\\times 10^{20}\\text{ cm}^{-6}$ at $300\\text{ K}$. Boost majority electrons by a million times and minority holes must shrink by a million times; dividing powers of ten subtracts exponents cleanly ($10^{20}/10^{16} = 10^4$).",
        },
        {
          type: "math",
          tex: "n \\cdot p = n_i^2 = 2.25 \\times 10^{20}\\text{ cm}^{-6}, \\qquad p_n \\approx \\frac{n_i^2}{N_D}, \\qquad n_p \\approx \\frac{n_i^2}{N_A}",
        },
        {
          type: "p",
          text: "Check a crucial charge accounting fact: even when an n-type bar holds $10^{16}\\text{ cm}^{-3}$ mobile electrons, the crystal as a whole remains electrically neutral because every ionized donor atom carries a matching fixed $+q$ core charge.",
        },
      ],
      problems: [donorMassActionProblem(), acceptorOrderProblem()],
    },
    {
      id: "drift-diffusion",
      title: "Drift, diffusion, and resistivity in silicon bars",
      minutes: 16,
      summary: "Electric fields push drift current proportional to conductivity σ, concentration gradients drive diffusion, and geometry sizes doped silicon resistors.",
      kind: "play",
      blocks: [
        { type: "art", art: "semi-drift" },
        {
          type: "p",
          text: "Carriers move in semiconductors through two distinct mechanisms. In drift, an applied electric field $E = V/L$ accelerates electrons opposite to $E$ and holes along $E$ between lattice collisions, establishing steady average speeds $v_{dn} = -\\mu_n E$ and $v_{dp} = \\mu_p E$. In diffusion, random thermal jiggling spreads carriers away from crowded regions toward sparse regions whenever a concentration gradient $dn/dx$ or $dp/dx$ exists—even with zero electric field.",
        },
        {
          type: "p",
          text: "Why is silicon's electron mobility $\\mu_n = 1350\\text{ cm}^2/(\\text{V}\\cdot\\text{s})$ nearly three times higher than hole mobility $\\mu_p = 480\\text{ cm}^2/(\\text{V}\\cdot\\text{s})$? Free electrons sit in the conduction band with a smaller effective mass and glide past atoms with less hindrance than valence-band holes, which advance as bound electrons shift from bond to bond.",
        },
        {
          type: "callout",
          title: "Math pit stop: tracking cm units into ohms and siemens",
          text: "Semiconductor data books state concentrations in $\\text{cm}^{-3}$ and mobilities in $\\text{cm}^2/(\\text{V}\\cdot\\text{s})$, so conductivity $\\sigma = q(n\\mu_n + p\\mu_p)$ lands directly in $\\text{S/cm}$ and resistivity $\\rho = 1/\\sigma$ lands in $\\Omega\\cdot\\text{cm}$. Keep bar length $L$ in $\\text{cm}$ and cross-section $A$ in $\\text{cm}^2$, and $R = L / (\\sigma A)$ cancels every centimeter cleanly straight into ohms ($\\Omega$).",
        },
        {
          type: "math",
          tex: "\\sigma = q(n\\mu_n + p\\mu_p), \\qquad R = \\frac{\\rho L}{A} = \\frac{L}{\\sigma A}, \\qquad G = \\frac{1}{R}, \\qquad I = \\frac{V}{R}",
        },
        {
          type: "p",
          text: "In strongly doped silicon ($N_D$ or $N_A \\gg n_i$), the majority term dominates $\\sigma$ by more than ten billion to one, so $\\sigma \\approx q N_D \\mu_n$ for n-type bars and $\\sigma \\approx q N_A \\mu_p$ for p-type bars.",
        },
      ],
      problems: [nBarDriftOhmProblem(), pBarSizingProblem()],
    },
    {
      id: "pn-junction-equilibrium",
      title: "The p-n junction at zero bias and built-in potential",
      minutes: 16,
      summary: "Diffusion across a p-n boundary uncovers fixed ions that build an internal electric field and V_bi until drift and diffusion cancel.",
      kind: "play",
      blocks: [
        { type: "art", art: "semi-junction" },
        {
          type: "p",
          text: "Join a p-type region and an n-type region inside one continuous silicon crystal and a dramatic tug-of-war begins instantly. Holes on the p-side see almost zero holes on the n-side and diffuse rightward across the metallurgical junction; electrons on the n-side diffuse leftward into the p-side. As those mobile carriers leave the border zone, they uncover fixed, immobile dopant ions locked in the crystal: negatively charged acceptors ($-q N_A$) on the p-side and positively charged donors ($+q N_D$) on the n-side.",
        },
        {
          type: "p",
          text: "That bare layer of fixed positive and negative space charge is the depletion region. Because electric field lines point from $+q$ donor ions toward $-q$ acceptor ions, an internal electric field builds up pointing from n toward p—pushing drifting holes back to the p-side and drifting electrons back to the n-side. At zero external voltage (thermal equilibrium), net current equals zero not because carriers freeze, but because drift and diffusion currents exactly balance.",
        },
        {
          type: "callout",
          title: "Math pit stop: natural logs and charge balance",
          text: "Equilibrium balance between drift and diffusion relates the carrier drop across the junction exponentially to the voltage step, so inverting that exponential introduces the natural logarithm $\\ln$ scaled by the $300\\text{ K}$ thermal voltage $V_T = k_B T / q = 25.85\\text{ mV}$. Meanwhile, overall charge neutrality forces equal total uncovered charge per unit area on both sides ($q N_A x_p = q N_D x_n$), so the depletion layer always pushes farther into the more lightly doped side.",
        },
        {
          type: "math",
          tex: "V_{\\mathrm{bi}} = V_T \\ln\\!\\left(\\frac{N_A N_D}{n_i^2}\\right), \\qquad N_A\\,x_p = N_D\\,x_n \\;\\Longrightarrow\\; \\frac{x_p}{x_n} = \\frac{N_D}{N_A}",
        },
        {
          type: "p",
          text: "Notice what that ratio says: if $N_A = 10 N_D$ (a heavily doped $p^+$-$n$ junction), then $x_p / x_n = 1/10$, meaning ten times more depletion width stretches into the lightly doped n-side than into the dense $p^+$ side.",
        },
      ],
      problems: [pnVbiAndBalanceProblem(), pnAsymmetricDepletionProblem()],
    },
    {
      id: "boss-junction-design",
      title: "Boss: doped bar & built-in junction design",
      minutes: 18,
      summary: "Size a doped silicon ballast bar resistor, verify its DC current, and calculate V_bi, reverse-biased barrier voltage, total depletion width, and lightly doped side penetration.",
      kind: "play",
      boss: true,
      blocks: [
        { type: "art", art: "semi-boss" },
        {
          type: "p",
          text: "On an integrated silicon sensor die, an n-type doped silicon ballast bar sets safe bias current alongside a calibrated step $p^+$-$n$ junction operated under reverse bias $V_R$. Reverse bias pulls mobile carriers slightly farther back from the junction, adding $V_R$ directly onto the equilibrium barrier $V_{\\mathrm{bi}}$ so the total electrostatic barrier becomes $(V_{\\mathrm{bi}} + V_R)$.",
        },
        {
          type: "math",
          tex: "R = \\frac{L}{q\\,N_D\\,\\mu_n\\,A}, \\qquad V_{\\mathrm{bi}} = V_T \\ln\\!\\left(\\frac{N_A N_D}{n_i^2}\\right), \\qquad W = \\sqrt{\\frac{2\\varepsilon_{\\mathrm{Si}}}{q}\\left(\\frac{1}{N_A}+\\frac{1}{N_D}\\right)(V_{\\mathrm{bi}} + V_R)}",
        },
        {
          type: "p",
          text: "From space-charge balance $N_A x_p = N_D x_n$ and $x_p + x_n = W$, the depletion penetration into the lightly doped n-side is $x_n = W \\cdot N_A / (N_A + N_D)$. Remember $1\\text{ cm} = 10^4\\ \\mu\\text{m}$ when converting depletion width from centimeters to micrometers.",
        },
        {
          type: "callout",
          title: "Badge",
          text: "Clearing both design checks completes Chapter 25, awards the boss bonus on top of step XP (when at least one boss step is earned without opening the worked solution), and unlocks the Carrier Guide badge.",
        },
      ],
      problems: [bossBarAndBarrierProblem(), bossDepletionWidthProblem()],
    },
  ],
};

// --- Lesson 1 problems ---

function intrinsicCarriersProblem(): Problem {
  return {
    id: "lattice-intrinsic-carriers",
    title: "Guided: covalent bonds, thermal carriers, and electron share",
    intro: "Connect pure silicon's covalent crystal picture at $300$ K to carrier counts, temperature response, and mobility-weighted conductivity.",
    generate: (rng) => ({
      ...pick(rng, INTRINSIC_CARRIER_SETS),
      niVal: NI_SI_300K,
      muNVal: MU_N_SI,
      muPVal: MU_P_SI,
    }),
    schematic: (v) => ({
        kind: "pn-junction",
        volts: 0,
        resistors: [],
        pnJunction: {
          kind: "pn-junction",
          mode: "carrier-profile",
          pRegionLabel: "p = 1.5e10 /cm³",
          nRegionLabel: "n = 1.5e10 /cm³",
          junctionLabel: "Intrinsic Si · 300 K",
          statusText: `Chip volume = ${v.volMm3} mm³`,
          highlight: "bar",
        },
    }),
    steps: [
      choice(
        "bond-carriers",
        "In a pure silicon crystal at $300$ K, thermal energy snaps one covalent bond and frees an electron into the conduction band. What mobile charge carriers result from breaking that single bond?",
        [
          { id: "pair", label: "One conduction electron (-q) and one mobile hole (+q)" },
          { id: "only-e", label: "Only the freed electron; the broken bond stays frozen in place" },
          { id: "two-e", label: "Two free electrons and zero holes because a bond holds two electrons" },
          { id: "protons", label: "One mobile proton from the silicon nucleus and one electron" },
        ],
        "pair",
        [
          "Think about both what leaves the covalent bond and what the empty vacancy allows neighbor valence electrons to do.",
          "Breaking one covalent bond promotes one electron to the conduction band and leaves an empty valence state that hops through the lattice.",
          "Thermal excitation always generates charge carriers in equal opposite-polarity pairs.",
        ],
        "Every broken covalent bond supplies one free conduction electron ($-q$) and leaves one mobile empty state—a hole ($+q$)—in the valence band, keeping $n = p = n_i$.",
        {
          "only-e": "Neighboring valence electrons can hop into the missing bond spot, so the vacancy itself moves as a mobile +q hole.",
          "two-e": "Only one electron gets thermally excited across the bandgap per broken bond; the remaining electron holds the local valence orbital alongside a mobile hole.",
          protons: "Silicon nuclei are locked rigidly inside the crystal lattice; positive conduction in silicon comes from valence-band holes, not moving protons.",
        },
      ),
      choice(
        "temp-effect",
        "If you warm that pure silicon chip from $300$ K up to $380$ K, what happens to the intrinsic carrier concentration $n_i$ and why?",
        [
          { id: "exp-up", label: "ni climbs steeply because thermal excitation across the bandgap grows exponentially" },
          { id: "flat", label: "ni stays locked at 1.5e10 cm^-3 because no dopant atoms were added" },
          { id: "drops", label: "ni drops because extra lattice vibrations scatter carriers" },
          { id: "linear-half", label: "ni falls in half because electrons and holes recombine faster at heat" },
        ],
        "exp-up",
        [
          "Consider how thermal energy compares to silicon's 1.12 eV bandgap as temperature increases.",
          "Higher temperature exponentially boosts the fraction of valence electrons with enough energy to jump the bandgap.",
          "Unlike carrier mobility, the intrinsic carrier count grows rapidly whenever the crystal gets warmer.",
        ],
        "Warming pure silicon raises thermal energy exponentially across the $1.12\\text{ eV}$ bandgap, snapping far more covalent bonds and sharply increasing $n_i$.",
        {
          flat: "Intrinsic carriers come directly from broken silicon bonds, so temperature changes ni dramatically even with zero dopants.",
          drops: "Extra scattering lowers mobility slightly, but the exponential rise in broken bonds makes ni climb much faster.",
          "linear-half": "Thermal generation rises much faster than recombination at higher temperature, boosting both n and p together.",
        },
      ),
      num(
        "intrinsic-electron-count",
        "At $300$ K, intrinsic silicon has $n = p = n_i = 1.5\\times 10^{10}\\text{ cm}^{-3}$. How many free conduction electrons sit inside a pure silicon chip of volume {volMm3} mm³ ($1\\text{ cm}^3 = 1000\\text{ mm}^3$)?",
        "",
        [
          "Convert the chip volume from cubic millimeters to cubic centimeters first.",
          "Total free electrons = ni · volume in cm³, where volume in cm³ equals mm³ divided by 1000.",
          "Multiply 1.5e10 by {volMm3} / 1000.",
        ],
        "Volume is ${volMm3} \\times 10^{-3}\\text{ cm}^3$, so free electrons $= (1.5\\times 10^{10})({volMm3}\\times 10^{-3})$.",
        "niVal * volMm3 * 1e-3",
        [
          {
            value: "niVal * volMm3",
            message: "Convert mm³ to cm³ first: divide volume in mm³ by 1000 before multiplying by ni.",
          },
          {
            value: "niVal * volMm3 * 1e-2",
            message: "A centimeter is 10 mm along each of three axes, so 1 cm³ = 1000 mm³, not 100 mm³.",
          },
          {
            value: "niVal / (volMm3 * 1e-3)",
            message: "Multiply concentration (per cm³) by volume (cm³) rather than dividing by volume.",
          },
        ],
      ),
      num(
        "electron-sigma-share",
        "Although pure silicon has $n = p = n_i$, electrons move with mobility $\\mu_n = 1350\\text{ cm}^2/(\\text{V}\\cdot\\text{s})$ while holes move with $\\mu_p = 480\\text{ cm}^2/(\\text{V}\\cdot\\text{s})$. What fraction (between $0$ and $1$) of intrinsic conductivity $\\sigma_i = q n_i (\\mu_n + \\mu_p)$ is carried by electrons?",
        "",
        [
          "Because n equals p and q is shared by both terms, q and ni cancel from the fraction.",
          "Electron conductivity share equals mu_n / (mu_n + mu_p).",
          "Divide 1350 by (1350 + 480).",
        ],
        "With $n = p = n_i$, $\\sigma_n / \\sigma_i = \\mu_n / (\\mu_n + \\mu_p) = 1350 / (1350 + 480)$.",
        "muNVal / (muNVal + muPVal)",
        [
          {
            value: "muPVal / (muNVal + muPVal)",
            message: "That is the hole contribution mu_p / (mu_n + mu_p). Put electron mobility mu_n in the numerator.",
          },
          {
            value: "0.5",
            message: "Equal carrier counts (n = p) do not give equal conductivity because electrons drift faster than holes.",
          },
          {
            value: "muNVal / muPVal",
            message: "That divides electron mobility by hole mobility instead of taking the fraction of total conductivity.",
          },
        ],
      ),
    ],
  };
}

function intrinsicResistivityProblem(): Problem {
  return {
    id: "intrinsic-resistivity-conductance",
    title: "Your turn: intrinsic resistivity, resistance, and conductance",
    intro: "Compute pure silicon's room-temperature resistivity $\\rho_i$, then find the resistance and conductance of an intrinsic block.",
    generate: (rng) => ({
      ...pick(rng, INTRINSIC_BAR_SETS),
      qE: Q_E,
      niVal: NI_SI_300K,
      muNVal: MU_N_SI,
      muPVal: MU_P_SI,
    }),
    schematic: (v) => ({
        kind: "pn-junction",
        volts: 0,
        resistors: [],
        pnJunction: {
          kind: "pn-junction",
          mode: "carrier-profile",
          pRegionLabel: "p = 1.5e10 /cm³",
          nRegionLabel: "n = 1.5e10 /cm³",
          junctionLabel: "Intrinsic Si Block",
          statusText: `L = ${v.lengthCm} cm · A = ${v.areaCm2} cm²`,
          highlight: "depletion",
        },
    }),
    steps: [
      num(
        "rho-kohms-cm",
        "Using $q = 1.602\\times 10^{-19}$ C, $n_i = 1.5\\times 10^{10}\\text{ cm}^{-3}$, $\\mu_n = 1350\\text{ cm}^2/(\\text{V}\\cdot\\text{s})$, and $\\mu_p = 480\\text{ cm}^2/(\\text{V}\\cdot\\text{s})$, compute pure silicon's intrinsic resistivity $\\rho_i = 1 / \\sigma_i$ at $300$ K in kΩ·cm (enter the plain number in kΩ·cm).",
        "",
        [
          "Start by computing intrinsic conductivity sigma_i = q · ni · (mu_n + mu_p) in S/cm.",
          "Invert sigma_i to obtain resistivity in ohm-cm, then divide by 1000 to express it in kilohm-cm.",
          "Evaluate 1 / (1.602e-19 × 1.5e10 × (1350 + 480)) and divide by 1000.",
        ],
        "$\\sigma_i = q n_i (\\mu_n + \\mu_p) \\approx 4.398\\times 10^{-6}\\text{ S/cm}$, so $\\rho_i = 1/\\sigma_i$ divided by $1000$ gives resistivity in $\\text{k}\\Omega\\cdot\\text{cm}$.",
        "(1 / (qE * niVal * (muNVal + muPVal))) / 1000",
        [
          {
            value: "1 / (qE * niVal * (muNVal + muPVal))",
            message: "That value is in ohm-cm. Divide by 1000 to report kilohm-cm as requested.",
          },
          {
            value: "(1 / (qE * niVal * muNVal)) / 1000",
            message: "Both electrons and holes carry current in intrinsic silicon—include mu_p alongside mu_n.",
          },
          {
            value: "qE * niVal * (muNVal + muPVal)",
            message: "That is conductivity sigma_i in S/cm. Invert it (1 / sigma_i) and scale to kilohm-cm for resistivity.",
          },
        ],
      ),
      num(
        "intrinsic-bar-r",
        "A pure silicon block has length $L = {lengthCm}$ cm and cross-sectional area $A = {areaCm2}$ cm². What is its intrinsic DC resistance $R = \\rho_i L / A$?",
        "Ω",
        [
          "Resistance grows with bar length L and shrinks as cross-sectional area A gets wider.",
          "Convert your resistivity to plain ohm-cm, then multiply by L / A.",
          "Multiply the resistivity in ohm-cm by {lengthCm} and divide by {areaCm2}.",
        ],
        "$R = \\rho_i ({lengthCm} / {areaCm2})$ with $\\rho_i$ in $\\Omega\\cdot\\text{cm}$.",
        "(1 / (qE * niVal * (muNVal + muPVal))) * lengthCm / areaCm2",
        [
          {
            value: "(1 / (qE * niVal * (muNVal + muPVal))) * areaCm2 / lengthCm",
            message: "Geometry is inverted: resistance is proportional to L / A, not A / L.",
          },
          {
            value: "((1 / (qE * niVal * (muNVal + muPVal))) / 1000) * lengthCm / areaCm2",
            message: "Remember to convert kΩ·cm back into Ω·cm (or include the kΩ unit) before entering ohms.",
          },
          {
            value: "(1 / (qE * niVal * muNVal)) * lengthCm / areaCm2",
            message: "Intrinsic silicon carries both electrons and holes, so include (mu_n + mu_p) in sigma_i.",
          },
        ],
      ),
      num(
        "intrinsic-bar-g",
        "What is the electrical conductance $G = 1 / R$ of that same pure silicon block?",
        "S",
        [
          "Conductance is the exact reciprocal of resistance (measured in siemens).",
          "Use G = 1 / R = sigma_i · A / L.",
          "Invert the resistance you found in ohms (you can enter microsiemens like uS or scientific notation in S).",
        ],
        "$G = 1 / R = \\sigma_i\\,({areaCm2} / {lengthCm})$.",
        "(qE * niVal * (muNVal + muPVal)) * areaCm2 / lengthCm",
        [
          {
            value: "(qE * niVal * (muNVal + muPVal)) * lengthCm / areaCm2",
            message: "Conductance scales with A / L (wider means easier flow), the opposite of resistance L / A.",
          },
          {
            value: "qE * niVal * (muNVal + muPVal)",
            message: "That is material conductivity sigma_i in S/cm; multiply by A / L to get the block's conductance in siemens.",
          },
          {
            value: "(qE * niVal * muNVal) * areaCm2 / lengthCm",
            message: "Include both electron and hole mobilities when computing intrinsic conductance.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 2 problems ---

function donorMassActionProblem(): Problem {
  return {
    id: "donor-mass-action",
    title: "Guided: Group V donors, boost factor, and mass-action holes",
    intro: "Dope silicon with phosphorus donors, check the lattice ion charge, and track how $n \\cdot p = n_i^2$ suppresses minority holes.",
    generate: (rng) => ({
      ...pick(rng, DONOR_DOPING_SETS),
      niVal: NI_SI_300K,
    }),
    schematic: (v) => ({
        kind: "pn-junction",
        volts: 0,
        resistors: [],
        pnJunction: {
          kind: "pn-junction",
          mode: "carrier-profile",
          pRegionLabel: "p << ni",
          nRegionLabel: `ND = ${v.ndCoef}e${v.ndExp} /cm³`,
          junctionLabel: "n-type Si · Mass Action",
          statusText: "300 K · Complete donor ionization",
          highlight: "n-side",
        },
    }),
    steps: [
      choice(
        "dopant-group",
        "You substitute phosphorus (Group V, five valence electrons) into pure silicon. Which mobile carrier dominates, and what charge stays locked on each ionized phosphorus atom?",
        [
          { id: "n-pos", label: "n-type (electrons dominate), leaving fixed +q donor ions" },
          { id: "p-neg", label: "p-type (holes dominate), leaving fixed -q acceptor ions" },
          { id: "n-neg", label: "n-type (electrons dominate), leaving fixed -q donor ions" },
          { id: "net-pos", label: "n-type with net positive charge because donors add free electrons" },
        ],
        "n-pos",
        [
          "Count how many valence electrons remain after four lock into silicon covalent bonds.",
          "Group V donates its fifth electron to the conduction band, turning the neutral atom into a fixed positive ion.",
          "Choose the option matching n-type conduction with positively charged donor cores.",
        ],
        "Group V donors contribute mobile electrons ($-q$), leaving immobile $+q$ donor ions in the lattice while keeping the crystal overall neutral.",
        {
          "p-neg": "Group V brings an extra fifth valence electron (donor -> n-type), whereas Group III boron lacks one electron (acceptor -> p-type).",
          "n-neg": "When a neutral phosphorus atom loses its fifth electron to the conduction band, the ion left behind carries +q, not -q.",
          "net-pos": "Every freed -q electron is paired with a fixed +q donor core, so bulk n-type silicon stays electrically neutral.",
        },
      ),
      num(
        "majority-boost",
        "At $300$ K with $n \\approx N_D = {ndCoef} \\times 10^{{ndExp}}\\text{ cm}^{-3}$ and $n_i = 1.5\\times 10^{10}\\text{ cm}^{-3}$, by what multiplier $n / n_i$ did doping boost the electron density over intrinsic silicon?",
        "",
        [
          "Compare the majority electron concentration directly to the intrinsic carrier concentration.",
          "Divide majority concentration N_D by ni.",
          "Divide {ndCoef}e{ndExp} by 1.5e10.",
        ],
        "The majority multiplier is $n / n_i = ({ndCoef}\\times 10^{{ndExp}}) / (1.5\\times 10^{10})$.",
        "ndCm3 / niVal",
        [
          {
            value: "niVal / ndCm3",
            message: "Upside down: divide majority concentration N_D by intrinsic ni to get the boost multiplier.",
          },
          {
            value: "(ndCm3 / niVal)^2",
            message: "Squaring gives the n / p ratio between majority and minority carriers rather than the boost n / ni over intrinsic.",
          },
          {
            value: "ndCm3",
            message: "That is the absolute concentration in cm^-3; divide by ni = 1.5e10 to find the boost factor.",
          },
        ],
      ),
      num(
        "minority-holes",
        "Using the mass-action law $n \\cdot p = n_i^2$, compute the equilibrium minority hole concentration $p$ in $\\text{cm}^{-3}$.",
        "",
        [
          "In equilibrium, raising n forces p down so their product stays pinned at ni squared.",
          "Rearrange the mass-action equation: p = ni^2 / n with n ≈ N_D.",
          "Compute 2.25e20 divided by {ndCoef}e{ndExp}.",
        ],
        "Mass-action gives $p = n_i^2 / N_D = (1.5\\times 10^{10})^2 / ({ndCoef}\\times 10^{{ndExp}})\\text{ cm}^{-3}$.",
        "(niVal * niVal) / ndCm3",
        [
          {
            value: "niVal / ndCm3",
            message: "Remember to square ni in the mass-action law: p = ni^2 / N_D, not ni / N_D.",
          },
          {
            value: "ndCm3 / (niVal * niVal)",
            message: "Fraction is flipped: put ni^2 in the numerator and N_D in the denominator.",
          },
          {
            value: "ndCm3",
            message: "That is the majority electron density; minority holes are far smaller via ni^2 / N_D.",
          },
        ],
      ),
      num(
        "carrier-ratio",
        "What is the majority-to-minority carrier ratio $n / p$ in this n-type silicon sample?",
        "",
        [
          "Compare majority electron density directly against the minority hole density you just found.",
          "Ratio n / p equals N_D divided by (ni^2 / N_D), which simplifies to (N_D / ni)^2.",
          "Divide {ndCoef}e{ndExp} by your minority hole density from the previous step.",
        ],
        "$n / p = N_D / (n_i^2 / N_D) = (N_D / n_i)^2$.",
        "ndCm3 / ((niVal * niVal) / ndCm3)",
        [
          {
            value: "ndCm3 / niVal",
            message: "That compares electrons to intrinsic ni rather than to suppressed minority holes p.",
          },
          {
            value: "((niVal * niVal) / ndCm3) / ndCm3",
            message: "That is p / n (tiny fraction) instead of n / p (huge majority-to-minority ratio).",
          },
          {
            value: "(niVal * niVal) / ndCm3",
            message: "That is the minority hole density itself; divide N_D by that value for n / p.",
          },
        ],
      ),
    ],
  };
}

function acceptorOrderProblem(): Problem {
  return {
    id: "acceptor-order-magnitude",
    title: "Your turn: Group III acceptors and majority-to-minority decades",
    intro: "Analyze a boron-doped p-type sample and count how many orders of magnitude separate holes from electrons.",
    generate: (rng) => ({
      ...pick(rng, ACCEPTOR_DOPING_SETS),
      niVal: NI_SI_300K,
    }),
    schematic: (v) => ({
        kind: "pn-junction",
        volts: 0,
        resistors: [],
        pnJunction: {
          kind: "pn-junction",
          mode: "carrier-profile",
          pRegionLabel: `NA = ${v.naCoef}e${v.naExp} /cm³`,
          nRegionLabel: "n << ni",
          junctionLabel: "p-type Si · Mass Action",
          statusText: "300 K · Complete acceptor ionization",
          highlight: "p-side",
        },
    }),
    steps: [
      choice(
        "acceptor-ion",
        "Pure silicon is doped with boron (Group III, three valence electrons) at $N_A = {naCoef}\\times 10^{{naExp}}\\text{ cm}^{-3}$. Which carrier becomes the majority, and what charge sits on each fixed boron ion?",
        [
          { id: "p-neg", label: "Holes (p-type), leaving fixed -q acceptor ions" },
          { id: "n-pos", label: "Electrons (n-type), leaving fixed +q donor ions" },
          { id: "p-pos", label: "Holes (p-type), leaving fixed +q acceptor ions" },
          { id: "both-eq", label: "Equal electrons and holes (n = p = NA)" },
        ],
        "p-neg",
        [
          "Boron has only three valence electrons, so each boron atom grabs a fourth electron from a neighboring bond.",
          "Accepting an extra electron creates a mobile hole elsewhere while turning the boron atom into a negatively charged fixed ion.",
          "Pick the p-type option paired with negative fixed acceptor ions.",
        ],
        "Each Group III boron atom accepts an electron from the valence band—releasing a mobile hole ($+q$) while becoming a fixed $-q$ acceptor ion.",
        {
          "n-pos": "Group III boron has one fewer valence electron than silicon, creating holes (p-type) rather than supplying conduction electrons.",
          "p-pos": "When neutral boron accepts a fourth electron to complete four covalent bonds, that boron atom gains an extra negative charge (-q).",
          "both-eq": "Adding acceptors pushes holes up to p ≈ NA and forces electrons down via n·p = ni^2 so p >> n.",
        },
      ),
      num(
        "minority-electrons",
        "At $300$ K with $p \\approx N_A = {naCoef} \\times 10^{{naExp}}\\text{ cm}^{-3}$ and $n_i = 1.5\\times 10^{10}\\text{ cm}^{-3}$, what is the equilibrium minority electron concentration $n$ in $\\text{cm}^{-3}$?",
        "",
        [
          "Use the same mass-action balance n · p = ni^2 with holes as the majority carrier.",
          "Solve n = ni^2 / N_A.",
          "Divide 2.25e20 by {naCoef}e{naExp}.",
        ],
        "Mass-action gives $n = n_i^2 / N_A = 2.25\\times 10^{20} / ({naCoef}\\times 10^{{naExp}})\\text{ cm}^{-3}$.",
        "(niVal * niVal) / naCm3",
        [
          {
            value: "niVal / naCm3",
            message: "Square ni in the mass-action formula: n = ni^2 / N_A, not ni / N_A.",
          },
          {
            value: "naCm3 / (niVal * niVal)",
            message: "That fraction is inverted—minority concentration must be smaller than ni, not larger.",
          },
          {
            value: "naCm3",
            message: "That is the majority hole density; use ni^2 / N_A for minority electrons.",
          },
        ],
      ),
      num(
        "decade-separation",
        "How many orders of magnitude ($\\log_{10}(p / n)$) separate majority holes from minority electrons in this p-type bar?",
        "",
        [
          "Subtract the base-ten exponent of minority electrons from the base-ten exponent of majority holes.",
          "Since p / n = (N_A / ni)^2, the base-ten logarithm of the ratio equals twice the base-ten gap between N_A and ni.",
          "Compute log10(p / n) using your minority electron density from the previous step.",
        ],
        "Since $p / n = ({naCoef}\\times 10^{{naExp}})^2 / (1.5\\times 10^{10})^2$, taking $\\log_{10}(p / n)$ gives the exact number of decades separating majority holes and minority electrons.",
        "log(naCm3 / ((niVal * niVal) / naCm3))",
        [
          {
            value: "log(naCm3 / niVal)",
            message: "That is log10(p / ni), comparing holes only to intrinsic silicon instead of to suppressed minority electrons.",
          },
          {
            value: "naExp",
            message: "That is just the exponent of N_A alone, not the ratio between majority p and minority n.",
          },
          {
            value: "log((niVal * niVal) / naCm3)",
            message: "That is log10(n) itself rather than log10(p / n).",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 3 problems ---

function nBarDriftOhmProblem(): Problem {
  return {
    id: "n-bar-drift-ohm",
    title: "Guided: mobility, n-type silicon bar resistance, and drift current",
    intro: "Turn doping density and bar dimensions into conductivity $\\sigma$, resistance $R$, conductance $G$, and steady drift current $I$.",
    generate: (rng) => ({
      ...pick(rng, N_BAR_SETS),
      qE: Q_E,
      muNVal: MU_N_SI,
      muPVal: MU_P_SI,
    }),
    schematic: (v) => ({
        kind: "pn-junction",
        volts: 0,
        resistors: [],
        pnJunction: {
          kind: "pn-junction",
          mode: "doped-bar",
          pRegionLabel: `+${v.vApplied} V`,
          nRegionLabel: "0 V",
          junctionLabel: `n-Si · ND = ${v.ndCoef}e${v.ndExp} /cm³`,
          statusText: `L = ${v.lengthCm} cm · A = ${v.areaCoef}e-4 cm²`,
          highlight: "bar",
        },
    }),
    steps: [
      choice(
        "mobility-why",
        "In room-temperature silicon, electron mobility $\\mu_n = 1350\\text{ cm}^2/(\\text{V}\\cdot\\text{s})$ is nearly three times hole mobility $\\mu_p = 480\\text{ cm}^2/(\\text{V}\\cdot\\text{s})$. What physical reason explains why electrons drift faster per volt per centimeter than holes?",
        [
          {
            id: "conduction-mass",
            label: "Conduction-band electrons have smaller effective mass and glide more freely than valence holes hopping between covalent bonds",
          },
          {
            id: "more-electrons",
            label: "Because n-type silicon contains more electrons than holes",
          },
          {
            id: "charge-size",
            label: "Because a free electron carries a larger charge magnitude than a hole",
          },
          {
            id: "no-scatter",
            label: "Because conduction-band electrons never collide with vibrating silicon lattice atoms",
          },
        ],
        "conduction-mass",
        [
          "Mobility depends on how easily a single carrier accelerates between crystal collisions, not how many carriers exist.",
          "Compare traveling in the open conduction band versus advancing an empty vacancy along covalent valence bonds.",
          "Select the explanation based on effective mass and conduction-band vs valence-band transport.",
        ],
        "Conduction electrons enjoy a lighter effective mass and freer states in the conduction band, whereas holes move via bound electrons hopping sequentially along valence bonds.",
        {
          "more-electrons": "Carrier count enters conductivity through n, not through single-carrier mobility mu_n.",
          "charge-size": "Electrons and holes carry exact equal charge magnitudes (q = 1.602e-19 C) with opposite signs.",
          "no-scatter": "Both electrons and holes scatter off lattice vibrations (phonons) and ionized impurities—that scattering is why drift reaches a steady velocity.",
        },
      ),
      num(
        "bar-sigma",
        "For this n-type bar with $N_D = {ndCoef} \\times 10^{{ndExp}}\\text{ cm}^{-3}$ ($n \\approx N_D \\gg p$), $q = 1.602\\times 10^{-19}$ C, and $\\mu_n = 1350\\text{ cm}^2/(\\text{V}\\cdot\\text{s})$, compute the bar conductivity $\\sigma \\approx q N_D \\mu_n$ in S/cm (enter the plain number in S/cm).",
        "",
        [
          "In strongly doped n-type silicon, minority holes contribute negligibly to sigma.",
          "sigma ≈ q · N_D · mu_n.",
          "Multiply 1.602e-19 by {ndCoef}e{ndExp} and 1350.",
        ],
        "$\\sigma \\approx (1.602\\times 10^{-19})({ndCoef}\\times 10^{{ndExp}})(1350)$ S/cm.",
        "qE * ndCm3 * muNVal",
        [
          {
            value: "qE * ndCm3 * muPVal",
            message: "This bar is n-type (majority electrons), so use electron mobility mu_n rather than hole mobility mu_p.",
          },
          {
            value: "qE * ndCm3 * (muNVal + muPVal)",
            message: "Only electrons have density N_D here; holes are suppressed near zero by the mass-action law, so do not add mu_p.",
          },
          {
            value: "1 / (qE * ndCm3 * muNVal)",
            message: "That is resistivity rho = 1 / sigma in ohm-cm. Conductivity sigma is q · N_D · mu_n.",
          },
        ],
      ),
      num(
        "bar-resistance",
        "The doped bar has length $L = {lengthCm}$ cm and cross-sectional area $A = {areaCoef} \\times 10^{-4}$ cm². Using $R = L / (\\sigma A)$, what is its DC resistance?",
        "Ω",
        [
          "Relate resistance to material conductivity and bar geometry: longer bars raise R, wider areas lower R.",
          "R = L / (sigma · A), with L in cm, A in cm², and sigma in S/cm.",
          "Divide {lengthCm} by the product of your conductivity sigma and {areaCoef}e-4.",
        ],
        "$R = {lengthCm} / (\\sigma \\cdot ({areaCoef} \\times 10^{-4}))$ $\\Omega$. Notice how every centimeter unit cancels cleanly.",
        "lengthCm / ((qE * ndCm3 * muNVal) * areaCm2)",
        [
          {
            value: "areaCm2 / ((qE * ndCm3 * muNVal) * lengthCm)",
            message: "Geometry is upside down: resistance increases with length L and decreases with area A.",
          },
          {
            value: "(qE * ndCm3 * muNVal) * lengthCm / areaCm2",
            message: "Conductivity sigma goes in the denominator (R = rho L / A = L / (sigma A)).",
          },
          {
            value: "lengthCm / ((qE * ndCm3 * muPVal) * areaCm2)",
            message: "Use electron mobility mu_n for an n-type bar rather than hole mobility mu_p.",
          },
        ],
      ),
      num(
        "bar-conductance",
        "What is the total conductance $G = 1 / R$ of this silicon bar?",
        "S",
        [
          "Conductance is the reciprocal of bar resistance.",
          "G = 1 / R = sigma · A / L.",
          "Invert the resistance you just calculated (you can type mS or plain S).",
        ],
        "$G = 1 / R = \\sigma\\,({areaCoef} \\times 10^{-4}) / {lengthCm}$ S.",
        "(qE * ndCm3 * muNVal) * areaCm2 / lengthCm",
        [
          {
            value: "qE * ndCm3 * muNVal",
            message: "That is material conductivity sigma in S/cm. Multiply by A / L to get the bar's conductance in S.",
          },
          {
            value: "(qE * ndCm3 * muNVal) * lengthCm / areaCm2",
            message: "Wider bars conduct better, so multiply sigma by A / L rather than L / A.",
          },
          {
            value: "(qE * ndCm3 * muPVal) * areaCm2 / lengthCm",
            message: "Use electron mobility mu_n for this n-type bar.",
          },
        ],
      ),
      num(
        "bar-current",
        "Apply $V = {vApplied}$ V across the ends of the bar. What steady drift current $I$ flows through it?",
        "A",
        [
          "A uniformly doped silicon bar obeys Ohm's law at low electric fields.",
          "I = V / R = G · V.",
          "Divide {vApplied} V by the bar resistance (or multiply {vApplied} V by conductance G).",
        ],
        "$I = {vApplied} / R = G \\cdot {vApplied}$ A.",
        "vApplied / (lengthCm / ((qE * ndCm3 * muNVal) * areaCm2))",
        [
          {
            value: "vApplied * (lengthCm / ((qE * ndCm3 * muNVal) * areaCm2))",
            message: "Current equals V / R (or V · G), not V · R.",
          },
          {
            value: "vApplied / (lengthCm / ((qE * ndCm3 * muPVal) * areaCm2))",
            message: "Recompute using the n-type bar resistance (mu_n = 1350, not mu_p = 480).",
          },
          {
            value: "(lengthCm / ((qE * ndCm3 * muNVal) * areaCm2)) / vApplied",
            message: "Fraction is flipped: divide applied voltage by resistance, not R by V.",
          },
        ],
      ),
    ],
  };
}

function pBarSizingProblem(): Problem {
  return {
    id: "p-bar-vs-n-bar",
    title: "Your turn: p-type silicon bar sizing and drift current",
    intro: "Size a boron-doped p-type silicon bar resistor using hole mobility $\\mu_p = 480\\text{ cm}^2/(\\text{V}\\cdot\\text{s})$.",
    generate: (rng) => ({
      ...pick(rng, P_BAR_SETS),
      qE: Q_E,
      muNVal: MU_N_SI,
      muPVal: MU_P_SI,
    }),
    schematic: (v) => ({
        kind: "pn-junction",
        volts: 0,
        resistors: [],
        pnJunction: {
          kind: "pn-junction",
          mode: "doped-bar",
          pRegionLabel: `+${v.vApplied} V`,
          nRegionLabel: "0 V",
          junctionLabel: `p-Si · NA = ${v.naCoef}e${v.naExp} /cm³`,
          statusText: `L = ${v.lengthCm} cm · A = ${v.areaCoef}e-4 cm²`,
          highlight: "p-side",
        },
    }),
    steps: [
      num(
        "p-bar-r",
        "A p-type silicon bar ($N_A = {naCoef} \\times 10^{{naExp}}\\text{ cm}^{-3}$, $p \\approx N_A$, $\\mu_p = 480\\text{ cm}^2/(\\text{V}\\cdot\\text{s})$) has length $L = {lengthCm}$ cm and cross-sectional area $A = {areaCoef} \\times 10^{-4}$ cm². What is its resistance $R$?",
        "Ω",
        [
          "First find hole-dominated conductivity sigma = q · N_A · mu_p in S/cm.",
          "Then compute R = L / (sigma · A).",
          "Divide {lengthCm} by (1.602e-19 × {naCoef}e{naExp} × 480 × {areaCoef}e-4).",
        ],
        "$\\sigma_p = q N_A \\mu_p$, and $R = {lengthCm} / (\\sigma_p \\cdot ({areaCoef} \\times 10^{-4}))$ $\\Omega$.",
        "lengthCm / ((qE * naCm3 * muPVal) * areaCm2)",
        [
          {
            value: "lengthCm / ((qE * naCm3 * muNVal) * areaCm2)",
            message: "This bar is p-type (majority holes), so use hole mobility mu_p = 480 instead of mu_n = 1350.",
          },
          {
            value: "areaCm2 / ((qE * naCm3 * muPVal) * lengthCm)",
            message: "Geometry is inverted: resistance scales with L / A, not A / L.",
          },
          {
            value: "(qE * naCm3 * muPVal) * lengthCm / areaCm2",
            message: "sigma goes in the denominator (R = L / (sigma · A)).",
          },
        ],
      ),
      num(
        "p-bar-g",
        "What is the electrical conductance $G$ of that p-type bar?",
        "S",
        [
          "Conductance is the reciprocal of resistance.",
          "G = 1 / R = sigma_p · A / L.",
          "Take 1 divided by the resistance you just calculated.",
        ],
        "$G = 1 / R = q N_A \\mu_p ({areaCoef} \\times 10^{-4} / {lengthCm})$ S.",
        "(qE * naCm3 * muPVal) * areaCm2 / lengthCm",
        [
          {
            value: "(qE * naCm3 * muNVal) * areaCm2 / lengthCm",
            message: "Use hole mobility mu_p = 480 for a p-type bar rather than mu_n.",
          },
          {
            value: "qE * naCm3 * muPVal",
            message: "That is conductivity sigma_p in S/cm; multiply by A / L for bar conductance in siemens.",
          },
          {
            value: "(qE * naCm3 * muPVal) * lengthCm / areaCm2",
            message: "Multiply sigma_p by A / L, not L / A.",
          },
        ],
      ),
      num(
        "p-bar-i",
        "When $V = {vApplied}$ V is connected across the bar, what steady drift current $I$ flows?",
        "A",
        [
          "Apply Ohm's law using the voltage across the bar and its resistance or conductance.",
          "I = V / R = G · V.",
          "Multiply {vApplied} V by your conductance G (or divide {vApplied} V by R).",
        ],
        "$I = {vApplied} \\cdot G = {vApplied} / R$ A.",
        "vApplied * ((qE * naCm3 * muPVal) * areaCm2 / lengthCm)",
        [
          {
            value: "vApplied * ((qE * naCm3 * muNVal) * areaCm2 / lengthCm)",
            message: "Recompute using hole mobility mu_p = 480 for this p-type bar.",
          },
          {
            value: "vApplied * (lengthCm / ((qE * naCm3 * muPVal) * areaCm2))",
            message: "Divide V by R (or multiply V by G), rather than multiplying V by R.",
          },
          {
            value: "(lengthCm / ((qE * naCm3 * muPVal) * areaCm2)) / vApplied",
            message: "Upside down: current is V / R, not R / V.",
          },
        ],
      ),
    ],
  };
}

// --- Lesson 4 problems ---

function pnVbiAndBalanceProblem(): Problem {
  return {
    id: "pn-vbi-and-balance",
    title: "Guided: uncovered ions, built-in potential, and charge balance",
    intro: "Trace how equilibrium diffusion uncovers fixed dopant ions, builds $V_{\\mathrm{bi}}$, and balances $N_A x_p = N_D x_n$.",
    generate: (rng) => ({
      ...pick(rng, EQ_PN_SETS),
      vtVal: VT_300K,
      niVal: NI_SI_300K,
    }),
    schematic: (v) => ({
        kind: "pn-junction",
        volts: 0,
        resistors: [],
        pnJunction: {
          kind: "pn-junction",
          mode: "equilibrium-pn",
          pRegionLabel: `NA = ${v.naCoef}e${v.naExp} /cm³`,
          nRegionLabel: `ND = ${v.ndCoef}e${v.ndExp} /cm³`,
          junctionLabel: "Zero-Bias Equilibrium · 300 K",
          statusText: "Net current = 0 (drift balances diffusion)",
          highlight: "depletion",
        },
    }),
    steps: [
      choice(
        "space-charge-ions",
        "Inside an unbiased p-n junction at thermal equilibrium, what creates the internal electric field across the depletion zone, and why is the total terminal current zero?",
        [
          {
            id: "ions-balance",
            label: "Fixed uncovered negative acceptor ions on the p-side and positive donor ions on the n-side create the field, while drift and diffusion currents cancel",
          },
          {
            id: "mobile-pile",
            label: "Mobile holes pile up on the n-side and mobile electrons pile up on the p-side until diffusion stops completely",
          },
          {
            id: "frozen-carriers",
            label: "Thermal motion freezes near the junction so neither drift nor diffusion occurs",
          },
          {
            id: "external-wire",
            label: "External metal contacts supply an opposing current that cancels diffusion",
          },
        ],
        "ions-balance",
        [
          "As mobile carriers diffuse across the boundary, think about what charged atoms stay locked inside the crystal lattice.",
          "At equilibrium, carriers still cross the junction by both thermal diffusion and field-driven drift in equal and opposite amounts.",
          "Select the option pairing fixed uncovered dopant ions with drift-diffusion balance.",
        ],
        "Diffusion uncovers fixed $-q$ acceptor ions on the p-side and $+q$ donor ions on the n-side. Their electric field creates a drift current that cancels diffusion exactly at zero bias.",
        {
          "mobile-pile": "Mobile carriers that cross recombine or drift back; the electrostatic field is created by immobile ionized dopant cores locked in the crystal.",
          "frozen-carriers": "Carriers remain thermally active at 300 K; zero net current is a dynamic balance where drift = -diffusion.",
          "external-wire": "Even an open-circuited p-n diode with no external wires reaches this exact internal equilibrium.",
        },
      ),
      num(
        "vbi",
        "Given $N_A = {naCoef} \\times 10^{{naExp}}\\text{ cm}^{-3}$ and $N_D = {ndCoef} \\times 10^{{ndExp}}\\text{ cm}^{-3}$ at $300$ K ($V_T = 25.85$ mV, $n_i = 1.5\\times 10^{10}\\text{ cm}^{-3}$), calculate the built-in potential $V_{\\mathrm{bi}}$.",
        "V",
        [
          "Use the natural logarithm of the doping-to-intrinsic ratio scaled by thermal voltage VT.",
          "Vbi = VT · ln((NA · ND) / ni^2).",
          "Multiply 0.02585 V by the natural log of ({naCoef}e{naExp} × {ndCoef}e{ndExp} / 2.25e20).",
        ],
        "$V_{\\mathrm{bi}} = 0.02585\\,\\ln\\!\\left(\\frac{({naCoef}\\times 10^{{naExp}})({ndCoef}\\times 10^{{ndExp}})}{2.25\\times 10^{20}}\\right)$ V.",
        "vtVal * ln((naCm3 * ndCm3) / (niVal * niVal))",
        [
          {
            value: "vtVal * log((naCm3 * ndCm3) / (niVal * niVal))",
            message: "Use natural logarithm ln(...), not base-10 log(...).",
          },
          {
            value: "vtVal * ln((naCm3 * ndCm3) / niVal)",
            message: "Square ni in the denominator: the formula uses ni^2, not ni.",
          },
          {
            value: "vtVal * ln(naCm3 / ndCm3)",
            message: "Built-in potential depends on the product NA · ND over ni^2, not the ratio NA / ND.",
          },
        ],
      ),
      num(
        "xp-over-xn",
        "Space-charge neutrality across the depletion zone requires $N_A\\,x_p = N_D\\,x_n$. What is the depletion-width ratio $x_p / x_n$?",
        "",
        [
          "Isolate xp / xn directly from the charge balance equation NA · xp = ND · xn.",
          "xp / xn = ND / NA.",
          "Divide {ndCoef}e{ndExp} by {naCoef}e{naExp}.",
        ],
        "From $N_A x_p = N_D x_n$, $x_p / x_n = N_D / N_A = ({ndCoef}\\times 10^{{ndExp}}) / ({naCoef}\\times 10^{{naExp}})$.",
        "ndCm3 / naCm3",
        [
          {
            value: "naCm3 / ndCm3",
            message: "Ratio is upside down: xp / xn equals ND / NA, so the lighter-doped side is wider.",
          },
          {
            value: "ndCm3 / (naCm3 + ndCm3)",
            message: "ND / (NA + ND) is xp / W (fraction of total width), whereas the question asks for xp / xn.",
          },
          {
            value: "naCm3 / (naCm3 + ndCm3)",
            message: "NA / (NA + ND) is xn / W; divide ND by NA for xp / xn.",
          },
        ],
      ),
    ],
  };
}

function pnAsymmetricDepletionProblem(): Problem {
  return {
    id: "pn-asymmetric-depletion",
    title: "Your turn: n⁺-p junction barrier and depletion asymmetry",
    intro: "Analyze an asymmetric $n^+$-$p$ junction ($N_D > N_A$) to find $V_{\\mathrm{bi}}$, the width ratio $x_p / x_n$, and which side depletes farther.",
    generate: (rng) => ({
      ...pick(rng, ASYM_PN_SETS),
      vtVal: VT_300K,
      niVal: NI_SI_300K,
    }),
    schematic: (v) => ({
        kind: "pn-junction",
        volts: 0,
        resistors: [],
        pnJunction: {
          kind: "pn-junction",
          mode: "equilibrium-pn",
          pRegionLabel: `NA = ${v.naCoef}e${v.naExp} /cm³`,
          nRegionLabel: `ND = ${v.ndCoef}e${v.ndExp} /cm³`,
          junctionLabel: "Asymmetric n⁺-p · 300 K",
          statusText: "Compare lightly doped p vs heavily doped n⁺",
          highlight: "p-side",
        },
    }),
    steps: [
      num(
        "vbi-asym",
        "An $n^+$-$p$ silicon junction has $N_A = {naCoef}\\times 10^{{naExp}}\\text{ cm}^{-3}$ and $N_D = {ndCoef}\\times 10^{{ndExp}}\\text{ cm}^{-3}$ at $300$ K ($V_T = 25.85$ mV, $n_i = 1.5\\times 10^{10}\\text{ cm}^{-3}$). What is $V_{\\mathrm{bi}}$ (volts or mV accepted)?",
        "V",
        [
          "Apply the built-in potential formula for an abrupt junction at 300 K.",
          "Vbi = VT · ln((NA · ND) / ni^2).",
          "Multiply 0.02585 V by ln(({naCoef}e{naExp} × {ndCoef}e{ndExp}) / 2.25e20).",
        ],
        "$V_{\\mathrm{bi}} = 0.02585\\,\\ln\\!\\left(\\frac{({naCoef}\\times 10^{{naExp}})({ndCoef}\\times 10^{{ndExp}})}{2.25\\times 10^{20}}\\right)$ V.",
        "vtVal * ln((naCm3 * ndCm3) / (niVal * niVal))",
        [
          {
            value: "vtVal * log((naCm3 * ndCm3) / (niVal * niVal))",
            message: "Use natural log ln(...) rather than base-10 log(...).",
          },
          {
            value: "vtVal * ln((naCm3 * ndCm3) / niVal)",
            message: "Divide by ni^2 (2.25e20), not ni alone.",
          },
          {
            value: "vtVal * ln(ndCm3 / naCm3)",
            message: "Include both NA · ND over ni^2 inside the logarithm, not ND / NA.",
          },
        ],
      ),
      num(
        "xp-over-xn",
        "From $N_A\\,x_p = N_D\\,x_n$, compute the depletion-width ratio $x_p / x_n$.",
        "",
        [
          "Solve NA · xp = ND · xn for the ratio xp / xn.",
          "xp / xn = ND / NA.",
          "Divide {ndCoef}e{ndExp} by {naCoef}e{naExp}.",
        ],
        "$x_p / x_n = N_D / N_A = ({ndCoef}\\times 10^{{ndExp}}) / ({naCoef}\\times 10^{{naExp}})$.",
        "ndCm3 / naCm3",
        [
          {
            value: "naCm3 / ndCm3",
            message: "That gives xn / xp instead of xp / xn.",
          },
          {
            value: "ndCm3 / (naCm3 + ndCm3)",
            message: "That is the fractional share xp / W rather than the ratio xp / xn.",
          },
          {
            value: "naCm3 / (naCm3 + ndCm3)",
            message: "That is xn / W; divide ND by NA to find xp / xn.",
          },
        ],
      ),
      choice(
        "which-side-wider",
        "Looking at your ratio $x_p / x_n$ in this $n^+$-$p$ junction ($N_D > N_A$), which side hosts the wider depletion layer and why?",
        [
          {
            id: "p-side",
            label: "The lightly doped p-side, because uncovering the same charge takes more distance when NA is smaller",
          },
          {
            id: "n-side",
            label: "The heavily doped n-side, because high donor concentration pushes the edge farther outward",
          },
          {
            id: "equal",
            label: "Both sides always extend the exact same distance regardless of doping",
          },
          {
            id: "ni-side",
            label: "Neither side depletes until an external battery forces current",
          },
        ],
        "p-side",
        [
          "Remember that total uncovered charge per unit area matches on both sides: NA · xp = ND · xn.",
          "If one side has fewer dopant atoms per cubic centimeter, the depletion zone must sweep farther into it to uncover equal charge.",
          "Check which side had the smaller doping concentration in this problem.",
        ],
        "Equal uncovered charge ($N_A x_p = N_D x_n$) forces the depletion layer to push deeper into the lightly doped p-side, making $x_p > x_n$.",
        {
          "n-side": "Because ND is large, only a shallow slice xn is needed on the n+ side to balance a deep slice xp on the lightly doped p-side.",
          equal: "Width splits equally only in a symmetric junction where NA = ND.",
          "ni-side": "Depletion happens immediately at zero bias from carrier diffusion across the boundary.",
        },
      ),
    ],
  };
}

// --- Lesson 5 (Boss) problems ---

function bossBarAndBarrierProblem(): Problem {
  return {
    id: "boss-bar-and-barrier",
    title: "Boss part 1: doped ballast bar and junction barrier",
    intro: "Qualify the integrated n-type silicon ballast bar resistor, verify its DC current at $V_{\\text{test}} = {vTest}$ V, and find the calibrated junction's built-in and reverse-biased barrier voltages.",
    generate: (rng) => ({
      ...pick(rng, BOSS_BAR_JUNCTION_SETS),
      qE: Q_E,
      vtVal: VT_300K,
      niVal: NI_SI_300K,
      muNVal: MU_N_SI,
      muPVal: MU_P_SI,
    }),
    schematic: (v) => ({
        kind: "pn-junction",
        volts: 0,
        resistors: [],
        pnJunction: {
          kind: "pn-junction",
          mode: "boss-junction",
          pRegionLabel: `NA = ${v.naCoef}e${v.naExp} /cm³`,
          nRegionLabel: `ND = ${v.ndCoef}e${v.ndExp} /cm³`,
          junctionLabel: `Bar L = ${v.lengthCm} cm, A = ${v.areaCoef}e-4 cm²`,
          statusText: `Vtest = ${v.vTest} V · Reverse bias VR = ${v.vrV} V`,
          highlight: "depletion",
        },
    }),
    steps: [
      num(
        "boss-bar-r",
        "Size the integrated n-type silicon ballast bar ($N_D = {ndCoef} \\times 10^{{ndExp}}\\text{ cm}^{-3}$, $\\mu_n = 1350\\text{ cm}^2/(\\text{V}\\cdot\\text{s})$, $L = {lengthCm}$ cm, $A = {areaCoef} \\times 10^{-4}$ cm²). What is its resistance $R$?",
        "Ω",
        [
          "Find majority-electron conductivity sigma ≈ q · N_D · mu_n first.",
          "Apply R = L / (sigma · A).",
          "Divide {lengthCm} by (1.602e-19 × {ndCoef}e{ndExp} × 1350 × {areaCoef}e-4).",
        ],
        "$\\sigma \\approx q N_D \\mu_n$, giving $R = {lengthCm} / (\\sigma \\cdot ({areaCoef} \\times 10^{-4}))$ $\\Omega$.",
        "lengthCm / ((qE * ndCm3 * muNVal) * areaCm2)",
        [
          {
            value: "lengthCm / ((qE * ndCm3 * muPVal) * areaCm2)",
            message: "The ballast bar is n-type, so use electron mobility mu_n = 1350 rather than mu_p = 480.",
          },
          {
            value: "areaCm2 / ((qE * ndCm3 * muNVal) * lengthCm)",
            message: "Geometry is inverted: resistance grows with length L and shrinks with area A.",
          },
          {
            value: "(qE * ndCm3 * muNVal) * lengthCm / areaCm2",
            message: "Place conductivity sigma in the denominator: R = L / (sigma · A).",
          },
        ],
      ),
      num(
        "boss-bar-i",
        "Apply $V_{\\text{test}} = {vTest}$ V directly across that n-type ballast bar. What steady current $I$ flows?",
        "A",
        [
          "Use Ohm's law on the silicon resistor you just sized.",
          "I = Vtest / R.",
          "Divide {vTest} V by your bar resistance R from Step 1.",
        ],
        "$I = {vTest} / R$ A.",
        "vTest / (lengthCm / ((qE * ndCm3 * muNVal) * areaCm2))",
        [
          {
            value: "vTest * (lengthCm / ((qE * ndCm3 * muNVal) * areaCm2))",
            message: "Current is V / R, not V · R.",
          },
          {
            value: "vTest / (lengthCm / ((qE * ndCm3 * muPVal) * areaCm2))",
            message: "Recompute using the n-type bar resistance (mu_n = 1350).",
          },
          {
            value: "(lengthCm / ((qE * ndCm3 * muNVal) * areaCm2)) / vTest",
            message: "Fraction is upside down: divide Vtest by R.",
          },
        ],
      ),
      num(
        "boss-vbi",
        "Now inspect the step $p^+$-$n$ junction with $N_A = {naCoef}\\times 10^{{naExp}}\\text{ cm}^{-3}$ and $N_D = {ndCoef}\\times 10^{{ndExp}}\\text{ cm}^{-3}$ at $300$ K ($V_T = 25.85$ mV, $n_i = 1.5\\times 10^{10}\\text{ cm}^{-3}$). What is its zero-bias built-in potential $V_{\\mathrm{bi}}$?",
        "V",
        [
          "Use the equilibrium built-in potential relation with thermal voltage VT.",
          "Vbi = VT · ln((NA · ND) / ni^2).",
          "Multiply 0.02585 V by ln(({naCoef}e{naExp} × {ndCoef}e{ndExp}) / 2.25e20).",
        ],
        "$V_{\\mathrm{bi}} = 0.02585\\,\\ln\\!\\left(\\frac{({naCoef}\\times 10^{{naExp}})({ndCoef}\\times 10^{{ndExp}})}{2.25\\times 10^{20}}\\right)$ V.",
        "vtVal * ln((naCm3 * ndCm3) / (niVal * niVal))",
        [
          {
            value: "vtVal * log((naCm3 * ndCm3) / (niVal * niVal))",
            message: "Use natural log ln(...), not base-10 log(...).",
          },
          {
            value: "vtVal * ln((naCm3 * ndCm3) / niVal)",
            message: "Divide by ni^2 (2.25e20), not ni.",
          },
          {
            value: "vtVal * ln(naCm3 / ndCm3)",
            message: "Use the product NA · ND divided by ni^2 inside the natural logarithm.",
          },
        ],
      ),
      num(
        "boss-total-barrier",
        "Reverse-bias the step junction by $V_R = {vrV}$ V. What total electrostatic barrier voltage $V_{\\mathrm{total}} = V_{\\mathrm{bi}} + V_R$ now spans the depletion region?",
        "V",
        [
          "Reverse bias pulls carriers further away from the junction, reinforcing the built-in barrier.",
          "Add the applied reverse bias VR directly to the equilibrium built-in potential Vbi.",
          "Add {vrV} V to the Vbi value you found in the previous step.",
        ],
        "Reverse bias increases the barrier height to $V_{\\mathrm{total}} = V_{\\mathrm{bi}} + {vrV}$ V.",
        "vtVal * ln((naCm3 * ndCm3) / (niVal * niVal)) + vrV",
        [
          {
            value: "vtVal * ln((naCm3 * ndCm3) / (niVal * niVal)) - vrV",
            message: "Subtracting VR corresponds to forward bias. Reverse bias adds onto Vbi.",
          },
          {
            value: "vrV",
            message: "Remember to add the junction's equilibrium built-in barrier Vbi onto VR.",
          },
          {
            value: "vtVal * ln((naCm3 * ndCm3) / (niVal * niVal))",
            message: "That is the zero-bias potential Vbi alone; add reverse bias VR.",
          },
        ],
      ),
    ],
  };
}

function bossDepletionWidthProblem(): Problem {
  return {
    id: "boss-depletion-width-share",
    title: "Boss part 2: reverse-biased depletion width and n-side penetration",
    intro: "Determine the total depletion width $W$ and lightly doped n-side penetration $x_n$ for a reverse-biased $p^+$-$n$ step junction at $300$ K.",
    generate: (rng) => ({
      ...pick(rng, BOSS_DEPLETION_SETS),
      qE: Q_E,
      vtVal: VT_300K,
      niVal: NI_SI_300K,
      epsSiVal: EPS_SI_F_PER_CM,
    }),
    schematic: (v) => ({
        kind: "pn-junction",
        volts: 0,
        resistors: [],
        pnJunction: {
          kind: "pn-junction",
          mode: "boss-junction",
          pRegionLabel: `NA = ${v.naCoef}e${v.naExp} /cm³`,
          nRegionLabel: `ND = ${v.ndCoef}e${v.ndExp} /cm³`,
          junctionLabel: `Step p⁺-n · VR = ${v.vrV} V`,
          statusText: "300 K · Compute barrier, total W, and xn",
          highlight: "n-side",
        },
    }),
    steps: [
      num(
        "boss-total-barrier-2",
        "With $N_A = {naCoef} \\times 10^{{naExp}}\\text{ cm}^{-3}$, $N_D = {ndCoef} \\times 10^{{ndExp}}\\text{ cm}^{-3}$, and reverse bias $V_R = {vrV}$ V at $300$ K ($V_T = 25.85$ mV, $n_i = 1.5\\times 10^{10}\\text{ cm}^{-3}$), compute the total barrier $V_{\\mathrm{bi}} + V_R$.",
        "V",
        [
          "Find Vbi from doping first, then combine it with reverse bias VR.",
          "Total barrier equals VT · ln((NA · ND) / ni^2) + VR.",
          "Compute 0.02585 × ln(({naCoef}e{naExp} × {ndCoef}e{ndExp}) / 2.25e20) and add {vrV} V.",
        ],
        "$V_{\\mathrm{total}} = V_{\\mathrm{bi}} + {vrV}$ V.",
        "vtVal * ln((naCm3 * ndCm3) / (niVal * niVal)) + vrV",
        [
          {
            value: "vtVal * ln((naCm3 * ndCm3) / (niVal * niVal))",
            message: "Include the applied reverse bias VR alongside Vbi.",
          },
          {
            value: "vtVal * ln((naCm3 * ndCm3) / (niVal * niVal)) - vrV",
            message: "Reverse bias adds to the built-in barrier rather than subtracting from it.",
          },
          {
            value: "vrV",
            message: "Do not drop the built-in potential Vbi when computing total barrier height.",
          },
        ],
      ),
      num(
        "boss-w-um",
        "Using $\\varepsilon_{\\mathrm{Si}} = 1.036\\times 10^{-12}\\text{ F/cm}$ and $q = 1.602\\times 10^{-19}$ C, compute the total depletion width $W$ in micrometers ($\\mu\\text{m}$, where $1\\text{ cm} = 10^4\\ \\mu\\text{m}$; enter a plain number).",
        "",
        [
          "Combine the reciprocal dopings (1/NA + 1/ND) with the total barrier voltage inside the step-junction square root.",
          "W in cm equals sqrt((2 · eps_Si / q) · (1/NA + 1/ND) · (Vbi + VR)); multiply by 10000 for micrometers.",
          "Evaluate sqrt(2 × 1.036e-12 × (1 / (1.602e-19 × {naCoef}e{naExp}) + 1 / (1.602e-19 × {ndCoef}e{ndExp})) × Vtotal) × 10000.",
        ],
        "$W = \\sqrt{\\frac{2\\varepsilon_{\\mathrm{Si}}}{q}\\left(\\frac{1}{N_A} + \\frac{1}{N_D}\\right)(V_{\\mathrm{bi}} + V_R)} \\times 10^4\\ \\mu\\text{m}$.",
        "sqrt(2 * epsSiVal * (1 / (qE * naCm3) + 1 / (qE * ndCm3)) * (vtVal * ln((naCm3 * ndCm3) / (niVal * niVal)) + vrV)) * 10000",
        [
          {
            value: "sqrt(2 * epsSiVal * (1 / (qE * naCm3) + 1 / (qE * ndCm3)) * (vtVal * ln((naCm3 * ndCm3) / (niVal * niVal)) + vrV))",
            message: "That value is in centimeters. Multiply by 10000 to convert cm to micrometers.",
          },
          {
            value: "sqrt(2 * epsSiVal * (1 / (qE * naCm3) + 1 / (qE * ndCm3)) * vrV) * 10000",
            message: "Use total barrier (Vbi + VR) inside the square root, not VR alone.",
          },
          {
            value: "sqrt(epsSiVal * (1 / (qE * naCm3) + 1 / (qE * ndCm3)) * (vtVal * ln((naCm3 * ndCm3) / (niVal * niVal)) + vrV)) * 10000",
            message: "Do not drop the factor of 2 in 2·eps_Si / q inside the depletion width formula.",
          },
        ],
      ),
      num(
        "boss-xn-um",
        "What portion $x_n$ of that total width $W$ extends into the lightly doped n-side, in micrometers ($\\mu\\text{m}$; enter a plain number)?",
        "",
        [
          "By charge neutrality NA · xp = ND · xn and xp + xn = W, most of W lies on the lightly doped n-side.",
          "xn = W · NA / (NA + ND).",
          "Multiply your total width W (in micrometers) by {naCoef}e{naExp} / ({naCoef}e{naExp} + {ndCoef}e{ndExp}).",
        ],
        "$x_n = W\\,\\frac{N_A}{N_A + N_D}$ in $\\mu\\text{m}$.",
        "sqrt(2 * epsSiVal * (1 / (qE * naCm3) + 1 / (qE * ndCm3)) * (vtVal * ln((naCm3 * ndCm3) / (niVal * niVal)) + vrV)) * 10000 * (naCm3 / (naCm3 + ndCm3))",
        [
          {
            value: "sqrt(2 * epsSiVal * (1 / (qE * naCm3) + 1 / (qE * ndCm3)) * (vtVal * ln((naCm3 * ndCm3) / (niVal * niVal)) + vrV)) * 10000 * (ndCm3 / (naCm3 + ndCm3))",
            message: "That is the narrow p-side penetration xp = W · ND / (NA + ND). Put NA in the numerator for xn.",
          },
          {
            value: "sqrt(2 * epsSiVal * (1 / (qE * naCm3) + 1 / (qE * ndCm3)) * (vtVal * ln((naCm3 * ndCm3) / (niVal * niVal)) + vrV)) * 10000",
            message: "That is total width W = xp + xn. Multiply by NA / (NA + ND) for the n-side portion alone.",
          },
          {
            value: "sqrt(2 * epsSiVal * (1 / (qE * naCm3) + 1 / (qE * ndCm3)) * (vtVal * ln((naCm3 * ndCm3) / (niVal * niVal)) + vrV)) * (naCm3 / (naCm3 + ndCm3))",
            message: "Remember to report micrometers (multiply cm by 10000).",
          },
        ],
      ),
      choice(
        "boss-reverse-bias-behavior",
        "If you increase reverse bias $V_R$ even further across this step $p^+$-$n$ junction, how do the depletion width $W$ and the peak electric field respond?",
        [
          {
            id: "both-grow",
            label: "Both W and the peak electric field increase because the larger barrier uncovers more fixed ions",
          },
          {
            id: "w-shrinks",
            label: "W shrinks toward zero as reverse bias floods the junction with mobile carriers",
          },
          {
            id: "vbi-grows",
            label: "Vbi itself grows permanently while W remains locked at its zero-bias thickness",
          },
          {
            id: "p-only",
            label: "Only the heavily doped p+ side widens while xn stays constant",
          },
        ],
        "both-grow",
        [
          "Check how (Vbi + VR) appears inside the formula for W and in E_peak = 2(Vbi + VR) / W.",
          "Raising VR increases total uncovered charge, making W grow as sqrt(Vbi + VR) and peak field grow too.",
          "Pick the choice where both width W and peak field increase together.",
        ],
        "Higher reverse bias raises $(V_{\\mathrm{bi}} + V_R)$, widening $W \\propto \\sqrt{V_{\\mathrm{bi}} + V_R}$ and increasing peak electric field $E_{\\max} = 2(V_{\\mathrm{bi}} + V_R)/W$.",
        {
          "w-shrinks": "Forward bias narrows the depletion zone; reverse bias pulls mobile carriers away and widens W.",
          "vbi-grows": "Vbi is fixed by doping and temperature alone; adding VR widens W dynamically while bias is applied.",
          "p-only": "Charge neutrality NA · xp = ND · xn keeps the ratio xp / xn = ND / NA fixed, so almost all extra widening still extends into the lightly doped n-side.",
        },
      ),
    ],
  };
}
