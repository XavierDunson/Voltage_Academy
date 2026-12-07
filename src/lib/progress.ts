/** Course progress on this browser. A saved copy is AES-256-GCM ciphertext. No account and no network call. */

import {
  openProgressSeal,
  PROGRESS_ENVELOPE_PREFIX,
  PROGRESS_STORAGE_KEY,
  type ProgressSeal,
} from "./progress-seal";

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
}

const KEY = PROGRESS_STORAGE_KEY;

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
  };
}

export interface Store {
  ready: Promise<void>;
  get(): Progress;
  award(key: string, xp: number): { progress: Progress; gained: number; leveled: boolean };
  completeLesson(id: string, badge?: string): Progress;
  noteHint(): Progress;
  noteReveal(): Progress;
  seeIntro(): Progress;
  reset(): Progress;
  subscribe(listener: () => void): () => void;
  whenIdle(): Promise<void>;
}

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function createStore(storage: StorageLike | null, sealSource: Promise<ProgressSeal | null> | ProgressSeal | null = null): Store {
  let current = emptyProgress();
  let seal: ProgressSeal | null = null;
  let epoch = 0;
  let writeChain = Promise.resolve();
  const listeners = new Set<() => void>();
  const notify = () => {
    for (const listener of listeners) listener();
  };
  const persist = async (snapshot: Progress, seen: number) => {
    if (!storage || !seal || seen !== epoch) return;
    const sealed = await seal.protect(JSON.stringify(snapshot));
    if (!storage || seen !== epoch) return;
    storage.setItem(KEY, sealed);
  };
  const write = (next: Progress) => {
    current = next;
    epoch += 1;
    const seen = epoch;
    const snapshot = next;
    notify();
    writeChain = writeChain.then(async () => {
      await ready;
      try {
        await persist(snapshot, seen);
      } catch {
        // The in-memory record stays. A refused write must not stall the next one.
      }
    });
  };
  const ready = (async () => {
    try {
      seal = isThenable(sealSource) ? await sealSource : sealSource;
      if (!storage) return;
      const raw = storage.getItem(KEY);
      if (raw === null || epoch !== 0) return;
      if (seal && raw.startsWith(PROGRESS_ENVELOPE_PREFIX)) {
        try {
          const json = await seal.unprotect(raw);
          if (epoch !== 0) return;
          current = parseProgress(json);
        } catch {
          if (epoch !== 0) return;
          current = emptyProgress();
        }
        return;
      }
      if (isProgressJson(raw)) {
        if (epoch !== 0) return;
        current = parseProgress(raw);
        if (!seal) {
          storage.removeItem(KEY);
          return;
        }
        try {
          const sealed = await seal.protect(JSON.stringify(current));
          if (epoch !== 0) return;
          storage.setItem(KEY, sealed);
        } catch {
          if (epoch === 0) storage.removeItem(KEY);
        }
        return;
      }
      if (!raw.startsWith(PROGRESS_ENVELOPE_PREFIX)) storage.removeItem(KEY);
    } finally {
      notify();
    }
  })().catch(() => {
    seal = null;
    notify();
  });
  return {
    ready,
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
    seeIntro() {
      const next = { ...current, introSeen: true };
      write(next);
      return next;
    },
    reset() {
      current = emptyProgress();
      epoch += 1;
      const seen = epoch;
      notify();
      writeChain = writeChain.then(async () => {
        await ready;
        if (seen !== epoch || !storage) return;
        storage.removeItem(KEY);
      });
      return current;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    whenIdle() {
      return writeChain;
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

export function xpForHints(hints: number, revealed: boolean): number {
  if (revealed) return 0;
  if (hints <= 0) return 24;
  if (hints === 1) return 16;
  if (hints === 2) return 10;
  return 6;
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

function parseProgress(raw: string): Progress {
  const parsed = JSON.parse(raw) as Partial<Progress>;
  return {
    ...emptyProgress(),
    ...parsed,
    steps: parsed.steps ?? {},
    lessons: parsed.lessons ?? [],
    badges: parsed.badges ?? [],
  };
}

function isProgressJson(raw: string): boolean {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed);
  } catch {
    return false;
  }
}

function isThenable(value: Promise<ProgressSeal | null> | ProgressSeal | null): value is Promise<ProgressSeal | null> {
  return typeof (value as { then?: unknown } | null)?.then === "function";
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

export const progressStore = createStore(browserStorage(), openProgressSeal());
