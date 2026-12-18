// A small typed wrapper over MMKV (data-model §2).
//
// Every call is wrapped: if storage can't be opened, read or written, or holds something that
// isn't what we expect, reads return the caller's fallback and writes report failure. The app then
// shows empty states and keeps working instead of crashing.
import { createMMKV } from "react-native-mmkv";
import type { StorageKey, StorageSchema } from "./types";

export type { StorageKey, StorageSchema } from "./types";

/** The part of MMKV the wrapper uses. */
export type StorageBackend = {
  getString(key: string): string | undefined;
  set(key: string, value: string): void;
  remove(key: string): boolean | void;
};

export type Storage = {
  /** The stored value, or `fallback` if there is none, or it can't be read or isn't the right kind. */
  read<K extends StorageKey>(key: K, fallback: StorageSchema[K]): StorageSchema[K];
  /** Stores `value`. Returns false if it couldn't be saved. */
  write<K extends StorageKey>(key: K, value: StorageSchema[K]): boolean;
  /** Removes the key. Returns false if that failed. */
  remove(key: StorageKey): boolean;
};

/** Values must at least be the same kind as the fallback: an array for an array, an object for an object. */
function sameKind(value: unknown, fallback: unknown): boolean {
  if (Array.isArray(fallback)) return Array.isArray(value);
  if (fallback !== null && typeof fallback === "object") {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }
  return typeof value === typeof fallback;
}

/**
 * Creates a storage wrapper. The backend is opened lazily, on first use, so a failure to open it
 * is caught like any other.
 */
export function createStorage(openBackend: () => StorageBackend): Storage {
  let backend: StorageBackend | undefined;
  const get = () => (backend ??= openBackend());

  return {
    read(key, fallback) {
      try {
        const raw = get().getString(key);
        if (raw === undefined) return fallback;
        const value: unknown = JSON.parse(raw);
        return sameKind(value, fallback) ? (value as typeof fallback) : fallback;
      } catch {
        return fallback;
      }
    },
    write(key, value) {
      try {
        get().set(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try {
        get().remove(key);
        return true;
      } catch {
        return false;
      }
    },
  };
}

/** The app's storage, kept in one MMKV instance. */
export const storage: Storage = createStorage(() => createMMKV({ id: "turiya" }));
