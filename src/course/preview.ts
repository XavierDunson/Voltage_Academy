const EM_CHAPTERS = new Set(["efields", "bfields", "faraday"]);

/** Dev preview for the field chapters. Not linked from the nav, and not in production builds. */
export function emPreviewActive(): boolean {
  if (!import.meta.env.DEV) return false;
  if (typeof window === "undefined") return false;
  try {
    if (window.localStorage.getItem("voltage-academy-preview") === "em") return true;
  } catch {
    /* private mode */
  }
  const blob = `${window.location.search}&${window.location.hash}`;
  return /(?:\?|&)preview=em(?:&|#|$)/.test(blob);
}

export function emPreviewUnlocks(chapterId: string): boolean {
  return emPreviewActive() && EM_CHAPTERS.has(chapterId);
}

export const COMPANION_LINE =
  "Voltage Academy is a practice companion to your college coursework, not a replacement for it.";
