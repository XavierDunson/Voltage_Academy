/** Typed mirror of tokens.css for tests and any SVG that cannot inherit variables. */

export const tokens = {
  paper: "#f1eadc",
  paperHi: "#fbf7ee",
  paperLo: "#e8dfcc",
  ink: "#1d1b16",
  inkHover: "#38342d",
  onAccent: "#fffdf7",
  ok: "#2c7a4b",
  okInk: "#1f5c38",
  bad: "#b24a2c",
  badInk: "#8a3519",
  hint: "#7f5e13",
  /** 0.62 composites to 4.37:1 on paper-lo. 0.66 stays at least 4.5:1 on both papers. */
  ink2Alpha: 0.78,
  ink3Alpha: 0.66,
  codeBg: "#211f1a",
  codeInk: "#ece5d6",
  kPwr: "#c8402f",
  kGnd: "#2b2823",
  kSig: "#2f6fb5",
  kAna: "#2e8b57",
  kCtl: "#d9822b",
  kNc: "#9a958a",
} as const;

export const unitAccent = {
  A: { accent: "#0d7d8a", accentInk: "#0b6d79" },
  B: { accent: "#b8542a", accentInk: "#a14924" },
  C: { accent: "#2f6fb5", accentInk: "#2a65a4" },
  D: { accent: "#7a4fb3", accentInk: "#784eb1" },
  E: { accent: "#2e8b57", accentInk: "#257046" },
  F: { accent: "#c0392b", accentInk: "#b43528" },
  G: { accent: "#d9822b", accentInk: "#8f551c" },
  H: { accent: "#1f7a9c", accentInk: "#1b6b89" },
  I: { accent: "#5b5fc7", accentInk: "#5458b9" },
} as const;
