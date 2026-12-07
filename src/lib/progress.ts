/** Local progress. No account, no server. The browser keeps the record. */

export interface SolvedStep {
  xp: number;
  at: number;
}

export interface Progress {
  xp: number;
  steps: Record<string, SolvedStep>;
  lessons: string[];
  badges: string[];
  streak: number;
  bestStreak: number;
  lastDay: string | null;
  hints: number;
  reveals: number;
  introSeen: boolean;
  /** Step keys solved without opening Show me. Used to gate a boss bonus. */
  cleanSteps: string[];
}

const KEY = "voltage-academy-progress-v1";

export function emptyProgress(): Progress {
  return {
    xp: 0,
    steps: {},
    lessons: [],
    badges: [],
    streak: 0,
    bestStreak: 0,
    lastDay: null,
    hints: 0,
    reveals: 0,
    introSeen: false,
    cleanSteps: [],
  };
}

export interface Store {
  get(): Progress;
  award(key: string, xp: number): { progress: Progress; gained: number; leveled: boolean };
  completeLesson(id: string, badge?: string): Progress;
  noteHint(): Progress;
  noteReveal(): Progress;
  noteClean(key: string): Progress;
  seeIntro(): Progress;
  reset(): Progress;
  subscribe(listener: () => void): () => void;
}

export function createStore(storage: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null): Store {
  let current = read(storage);
  const listeners = new Set<() => void>();
  const write = (next: Progress) => {
    current = next;
    storage?.setItem(KEY, JSON.stringify(next));
    for (const listener of listeners) listener();
  };
  return {
    get: () => current,
    award(key, xp) {
      const before = levelFor(current.xp).level;
      if (current.steps[key]) {
        const touched = touchStreak(current);
        if (touched !== current) write(touched);
        return { progress: current, gained: 0, leveled: false };
      }
      const gained = Math.max(0, Math.round(xp));
      let next = touchStreak({
        ...current,
        xp: current.xp + gained,
        steps: { ...current.steps, [key]: { xp: gained, at: Date.now() } },
      });
      const leveled = levelFor(next.xp).level > before;
      write(next);
      return { progress: next, gained, leveled };
    },
    completeLesson(id, badge) {
      const lessons = current.lessons.includes(id) ? current.lessons : [...current.lessons, id];
      const badges = badge && !current.badges.includes(badge) ? [...current.badges, badge] : current.badges;
      const next = touchStreak({ ...current, lessons, badges });
      write(next);
      return next;
    },
    noteHint() {
      const next = { ...current, hints: current.hints + 1 };
      write(next);
      return next;
    },
    noteReveal() {
      const next = { ...current, reveals: current.reveals + 1 };
      write(next);
      return next;
    },
    noteClean(key) {
      if (current.cleanSteps.includes(key)) return current;
      const next = { ...current, cleanSteps: [...current.cleanSteps, key] };
      write(next);
      return next;
    },
    seeIntro() {
      const next = { ...current, introSeen: true };
      write(next);
      return next;
    },
    reset() {
      const next = emptyProgress();
      storage?.removeItem(KEY);
      write(next);
      return next;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function levelFor(xp: number): { level: number; title: string; floor: number; next: number; into: number } {
  let level = 1;
  while (threshold(level + 1) <= xp) level += 1;
  const floor = threshold(level);
  const next = threshold(level + 1);
  return {
    level,
    title: TITLES[Math.min(level - 1, TITLES.length - 1)]!,
    floor,
    next,
    into: xp - floor,
  };
}

function threshold(level: number): number {
  if (level <= 1) return 0;
  return 20 * (level - 1) * level;
}

const TITLES = [
  "Bench visitor",
  "Prefix apprentice",
  "Unit wrangler",
  "Ohm explorer",
  "Current tracer",
  "Power watcher",
  "Series builder",
  "Parallel thinker",
  "Divider candidate",
  "Loop walker",
  "Node regular",
  "Phasor curious",
];

/** Gated lessons (Kirchhoff) keep the worked solution shut until one real try. */
export function solutionUnlocked(attempts: number, gated: boolean): boolean {
  return !gated || attempts >= 1;
}

export function xpForHints(hints: number, revealed: boolean): number {
  if (revealed) return 0;
  if (hints <= 0) return 24;
  if (hints === 1) return 16;
  if (hints === 2) return 10;
  return 6;
}

/** Stars are the same ladder as XP: 3, then 2, then 1. Opening the solution spends them. */
export function starsForHints(hints: number, revealed: boolean): 0 | 1 | 2 | 3 {
  if (revealed) return 0;
  if (hints <= 0) return 3;
  if (hints === 1) return 2;
  return 1;
}

/** The worked solution stays shut until the learner has tried the step. */
export function revealAllowed(attempts: number): boolean {
  return attempts >= 1;
}

/** True when this lesson has at least one step solved without Show me. */
export function earnedBossBonus(progress: Progress, lessonPrefix: string): boolean {
  return progress.cleanSteps.some((key) => key.startsWith(`${lessonPrefix}:`));
}

export function localDay(date = new Date()): string {
  const shifted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return shifted.toISOString().slice(0, 10);
}

function touchStreak(progress: Progress, today = localDay()): Progress {
  if (progress.lastDay === today) return progress;
  const yesterday = localDay(new Date(Date.now() - 24 * 3600 * 1000));
  const streak = progress.lastDay === yesterday ? progress.streak + 1 : 1;
  return { ...progress, streak, bestStreak: Math.max(progress.bestStreak, streak), lastDay: today };
}

function read(storage: Pick<Storage, "getItem"> | null): Progress {
  if (!storage) return emptyProgress();
  try {
    const raw = storage.getItem(KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as Partial<Progress>;
    return {
      ...emptyProgress(),
      ...parsed,
      steps: parsed.steps ?? {},
      lessons: parsed.lessons ?? [],
      badges: parsed.badges ?? [],
      cleanSteps: parsed.cleanSteps ?? [],
    };
  } catch {
    return emptyProgress();
  }
}

const memory = new Map<string, string>();
const memoryStorage = {
  getItem: (k: string) => memory.get(k) ?? null,
  setItem: (k: string, v: string) => {
    memory.set(k, v);
  },
  removeItem: (k: string) => {
    memory.delete(k);
  },
};

function browserStorage(): Pick<Storage, "getItem" | "setItem" | "removeItem"> | null {
  try {
    if (typeof localStorage === "undefined") return memoryStorage;
    return localStorage;
  } catch {
    return memoryStorage;
  }
}

export const progressStore = createStore(browserStorage());
