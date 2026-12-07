import { describe, expect, it } from "vitest";
import { createStore } from "./progress";
import {
  createAesGcmSeal,
  memoryKeyVault,
  openAesGcmSeal,
  PROGRESS_ENVELOPE_PREFIX,
  PROGRESS_STORAGE_KEY,
} from "./progress-seal";

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
}

describe("AES-256-GCM course record", () => {
  it("uses a non-extractable AES-256-GCM key and hides the record", async () => {
    const vault = memoryKeyVault();
    const seal = await openAesGcmSeal(vault);
    const marker = "series-resistors-lesson";
    const first = await seal.protect(JSON.stringify({ lessons: [marker], xp: 24 }));
    const second = await seal.protect(JSON.stringify({ lessons: [marker], xp: 24 }));
    expect(first.startsWith(PROGRESS_ENVELOPE_PREFIX)).toBe(true);
    expect(second.startsWith(PROGRESS_ENVELOPE_PREFIX)).toBe(true);
    expect(first).not.toBe(second);
    expect(first.includes(marker)).toBe(false);
    expect(await seal.unprotect(first)).toContain(marker);

    const decoy = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    const stored = await vault.getOrPut(decoy);
    expect(stored).not.toBe(decoy);
    expect(stored.extractable).toBe(false);
    expect(stored.type).toBe("secret");
    expect(stored.algorithm).toMatchObject({ name: "AES-GCM", length: 256 });
    expect(stored.usages).toEqual(["encrypt", "decrypt"]);
  });

  it("rejects a shorter AES-GCM key and an extractable key", async () => {
    const short = await crypto.subtle.generateKey({ name: "AES-GCM", length: 128 }, false, ["encrypt", "decrypt"]);
    const extractable = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
    expect(() => createAesGcmSeal(crypto.subtle, short)).toThrow(/AES-256-GCM/);
    expect(() => createAesGcmSeal(crypto.subtle, extractable)).toThrow(/AES-256-GCM/);
  });

  it("fails closed when the ciphertext or the key does not match", async () => {
    const seal = await openAesGcmSeal(memoryKeyVault());
    const other = await openAesGcmSeal(memoryKeyVault());
    const stored = await seal.protect("{\"xp\":4}");
    await expect(other.unprotect(stored)).rejects.toThrow();
    const flipped = flipEnvelope(stored);
    await expect(seal.unprotect(flipped)).rejects.toThrow();
    await expect(seal.unprotect("va0.aaaa")).rejects.toThrow();
  });
});

describe("progress store", () => {
  it("reloads the record from ciphertext and migrates a plaintext save", async () => {
    const storage = memoryStorage();
    const vault = memoryKeyVault();
    const seal = await openAesGcmSeal(vault);
    const first = createStore(storage, seal);
    await first.ready;
    first.award("ohm/current", 24);
    first.completeLesson("ohm/current", "ohm");
    await first.whenIdle();
    const saved = storage.getItem(PROGRESS_STORAGE_KEY);
    expect(saved?.startsWith(PROGRESS_ENVELOPE_PREFIX)).toBe(true);
    expect(saved?.includes("ohm/current")).toBe(false);
    expect(() => JSON.parse(saved ?? "")).toThrow();

    const second = createStore(storage, seal);
    await second.ready;
    expect(second.get().xp).toBe(24);
    expect(second.get().lessons).toEqual(["ohm/current"]);
    expect(second.get().badges).toEqual(["ohm"]);

    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({ xp: 40, lessons: ["units/prefixes"], steps: {}, badges: [] }));
    const migrated = createStore(storage, seal);
    await migrated.ready;
    expect(migrated.get().xp).toBe(40);
    expect(migrated.get().lessons).toEqual(["units/prefixes"]);
    const rewritten = storage.getItem(PROGRESS_STORAGE_KEY);
    expect(rewritten?.startsWith(PROGRESS_ENVELOPE_PREFIX)).toBe(true);
    expect(rewritten?.includes("units/prefixes")).toBe(false);
    expect(await seal.unprotect(rewritten ?? "")).toContain("units/prefixes");
  });

  it("drops a tampered save and removes plaintext when it cannot seal", async () => {
    const storage = memoryStorage();
    const seal = await openAesGcmSeal(memoryKeyVault());
    storage.setItem(PROGRESS_STORAGE_KEY, flipEnvelope(await seal.protect(JSON.stringify({ xp: 12, lessons: ["a"] }))));
    const tampered = createStore(storage, seal);
    await tampered.ready;
    expect(tampered.get().xp).toBe(0);
    expect(tampered.get().lessons).toEqual([]);

    const plain = memoryStorage();
    plain.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({ xp: 15, lessons: ["kept"], steps: {}, badges: [] }));
    const unsealed = createStore(plain, null);
    await unsealed.ready;
    expect(unsealed.get().xp).toBe(15);
    expect(plain.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
    unsealed.award("kept", 10);
    await unsealed.whenIdle();
    expect(plain.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
    expect(unsealed.get().xp).toBe(25);
  });

  it("removes a plaintext save when sealing fails", async () => {
    const storage = memoryStorage();
    storage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ xp: 3, lessons: [], steps: {}, badges: [] }),
    );
    const store = createStore(storage, {
      async protect() {
        throw new Error("seal failed");
      },
      async unprotect() {
        throw new Error("seal failed");
      },
    });
    await store.ready;
    expect(store.get().xp).toBe(3);
    expect(storage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
  });

  it("reset removes the saved record", async () => {
    const storage = memoryStorage();
    const seal = await openAesGcmSeal(memoryKeyVault());
    const store = createStore(storage, seal);
    await store.ready;
    store.award("bench/rc", 10);
    await store.whenIdle();
    expect(storage.getItem(PROGRESS_STORAGE_KEY)).not.toBeNull();
    store.reset();
    await store.whenIdle();
    expect(storage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
    expect(store.get().xp).toBe(0);
  });
});

function flipEnvelope(stored: string): string {
  const dot = stored.indexOf(".");
  const index = dot + 8;
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const chars = stored.split("");
  const current = chars[index] ?? "A";
  chars[index] = alphabet[(alphabet.indexOf(current) + 1) % alphabet.length] ?? "A";
  return chars.join("");
}
