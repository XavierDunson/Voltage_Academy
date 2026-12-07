/**
 * AES-256-GCM for the saved course record.
 * Web Crypto is the implementation. This file only packs the nonce with the ciphertext.
 */

export const PROGRESS_STORAGE_KEY = "voltage-academy-progress-v1";
export const PROGRESS_ENVELOPE_PREFIX = "va1.";

const AES_NAME = "AES-GCM";
const AES_BITS = 256;
const IV_BYTES = 12;
const TAG_BITS = 128;
const DB_NAME = "voltage-academy";
const DB_STORE = "keys";
const DB_KEY = "progress-aes-256-gcm";
const OPEN_TIMEOUT_MS = 4000;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();
const additionalData = textEncoder.encode(PROGRESS_STORAGE_KEY);

export interface ProgressSeal {
  protect(json: string): Promise<string>;
  unprotect(stored: string): Promise<string>;
}

export interface KeyVault {
  /** Keep `created` only when the vault is empty. Return whichever key is stored. */
  getOrPut(created: CryptoKey): Promise<CryptoKey>;
}

export function memoryKeyVault(): KeyVault {
  let slot: CryptoKey | undefined;
  return {
    async getOrPut(created) {
      if (!slot) slot = created;
      return slot;
    },
  };
}

function assertAes256Gcm(key: CryptoKey): void {
  const algorithm = key.algorithm;
  const length = "length" in algorithm ? algorithm.length : 0;
  if (key.type !== "secret" || key.extractable || algorithm.name !== AES_NAME || length !== AES_BITS) {
    throw new Error("progress key must be a non-extractable AES-256-GCM key");
  }
  if (!key.usages.includes("encrypt") || !key.usages.includes("decrypt")) {
    throw new Error("progress key must allow encrypt and decrypt");
  }
}

export function createAesGcmSeal(subtle: SubtleCrypto, key: CryptoKey): ProgressSeal {
  assertAes256Gcm(key);
  return {
    async protect(json) {
      const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_BYTES));
      const ciphertext = new Uint8Array(
        await subtle.encrypt(aesParams(iv), key, textEncoder.encode(json)),
      );
      return pack(iv, ciphertext);
    },
    async unprotect(stored) {
      const { iv, ciphertext } = unpack(stored);
      const plain = await subtle.decrypt(aesParams(iv), key, copyBytes(ciphertext));
      return textDecoder.decode(plain);
    },
  };
}

export async function openAesGcmSeal(vault: KeyVault, subtle: SubtleCrypto = globalThis.crypto.subtle): Promise<ProgressSeal> {
  const created = await subtle.generateKey({ name: AES_NAME, length: AES_BITS }, false, ["encrypt", "decrypt"]);
  const key = await vault.getOrPut(created);
  assertAes256Gcm(key);
  return createAesGcmSeal(subtle, key);
}

export function openProgressSeal(): Promise<ProgressSeal | null> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle || typeof indexedDB === "undefined") return Promise.resolve(null);
  return openAesGcmSeal(indexedDbKeyVault(indexedDB), subtle).catch(() => null);
}

function indexedDbKeyVault(factory: IDBFactory): KeyVault {
  return {
    async getOrPut(created) {
      assertAes256Gcm(created);
      const db = await openDb(factory);
      try {
        return await putIfAbsent(db, created);
      } finally {
        db.close();
      }
    },
  };
}

function aesParams(iv: Uint8Array): AesGcmParams {
  return { name: AES_NAME, iv: copyBytes(iv), additionalData: copyBytes(additionalData), tagLength: TAG_BITS };
}

function copyBytes(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy;
}

function pack(iv: Uint8Array, ciphertext: Uint8Array): string {
  const packed = new Uint8Array(iv.length + ciphertext.length);
  packed.set(iv, 0);
  packed.set(ciphertext, iv.length);
  return PROGRESS_ENVELOPE_PREFIX + bytesToBase64Url(packed);
}

function unpack(stored: string): { iv: Uint8Array; ciphertext: Uint8Array } {
  if (!stored.startsWith(PROGRESS_ENVELOPE_PREFIX)) throw new Error("progress envelope version");
  const packed = base64UrlToBytes(stored.slice(PROGRESS_ENVELOPE_PREFIX.length));
  if (packed.length < IV_BYTES + TAG_BITS / 8) throw new Error("progress envelope length");
  return {
    iv: packed.slice(0, IV_BYTES),
    ciphertext: packed.slice(IV_BYTES),
  };
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (value.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function openDb(factory: IDBFactory): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("IndexedDB open timed out")), OPEN_TIMEOUT_MS);
    const request = factory.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
    };
    request.onsuccess = () => {
      clearTimeout(timer);
      resolve(request.result);
    };
    request.onerror = () => {
      clearTimeout(timer);
      reject(request.error ?? new Error("IndexedDB open failed"));
    };
    request.onblocked = () => {
      clearTimeout(timer);
      reject(new Error("IndexedDB open blocked"));
    };
  });
}

function putIfAbsent(db: IDBDatabase, created: CryptoKey): Promise<CryptoKey> {
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (key: CryptoKey) => {
      if (settled) return;
      settled = true;
      resolve(key);
    };
    const fail = (error: unknown) => {
      if (settled) return;
      settled = true;
      reject(error ?? new Error("IndexedDB key write failed"));
    };
    let stored = created;
    const tx = db.transaction(DB_STORE, "readwrite");
    const store = tx.objectStore(DB_STORE);
    const getRequest = store.get(DB_KEY);
    getRequest.onerror = () => fail(getRequest.error);
    getRequest.onsuccess = () => {
      const found = getRequest.result as CryptoKey | undefined;
      if (found) stored = found;
      else store.put(created, DB_KEY);
    };
    tx.oncomplete = () => finish(stored);
    tx.onerror = () => fail(tx.error);
    tx.onabort = () => fail(tx.error);
  });
}
