import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { createStorage, storage, type StorageBackend } from "@/storage/storage";
import type { JournalEntry, Settings } from "@/storage/types";

// The in-memory MMKV from test/setup.ts exposes its backing maps, keyed by instance id.
const { __mmkvStores } = jest.requireMock<{ __mmkvStores: Map<string, Map<string, unknown>> }>(
  "react-native-mmkv",
);
const backing = () => __mmkvStores.get("turiya");

const entry: JournalEntry = {
  kind: "lesson",
  id: 1767225600000,
  lessonId: "07",
  response: "I noticed the noticing.",
  createdAt: "2027-01-01T08:00:00.000Z",
  updatedAt: "2027-01-01T08:00:00.000Z",
};
const settings: Settings = { reminder: { on: true, time: "07:30" } };

function throwingBackend(): StorageBackend {
  const fail = () => {
    throw new Error("storage unavailable");
  };
  return { getString: fail, set: fail, remove: fail };
}

describe("storage", () => {
  beforeEach(() => {
    backing()?.clear();
  });

  it("round-trips each kind of value", () => {
    expect(storage.write("turiya_journal_v1", [entry])).toBe(true);
    expect(storage.write("turiya_settings_v1", settings)).toBe(true);
    expect(storage.read("turiya_journal_v1", [])).toEqual([entry]);
    expect(storage.read("turiya_settings_v1", { reminder: { on: false } })).toEqual(settings);
  });

  it("returns the fallback when nothing is stored", () => {
    expect(storage.read("turiya_saved_v1", [])).toEqual([]);
  });

  it("returns the fallback for a corrupt value", () => {
    storage.write("turiya_journal_v1", [entry]); // opens the store
    backing()!.set("turiya_journal_v1", "[{not json");
    expect(storage.read("turiya_journal_v1", [])).toEqual([]);
  });

  it("returns the fallback for a value of the wrong kind", () => {
    storage.write("turiya_saved_v1", []);
    backing()!.set("turiya_saved_v1", JSON.stringify({ lessonId: "07" }));
    expect(storage.read("turiya_saved_v1", [])).toEqual([]);
    backing()!.set("turiya_settings_v1", "null");
    expect(storage.read("turiya_settings_v1", { reminder: { on: false } })).toEqual({
      reminder: { on: false },
    });
  });

  it("returns the fallback, and reports failed writes, when MMKV throws", () => {
    const broken = createStorage(throwingBackend);
    expect(broken.read("turiya_journal_v1", [])).toEqual([]);
    expect(broken.write("turiya_journal_v1", [entry])).toBe(false);
    expect(broken.remove("turiya_journal_v1")).toBe(false);
  });

  it("keeps working when MMKV can't even be opened", () => {
    const unopenable = createStorage(() => {
      throw new Error("native module missing");
    });
    expect(unopenable.read("turiya_settings_v1", { reminder: { on: false } })).toEqual({
      reminder: { on: false },
    });
    expect(unopenable.write("turiya_settings_v1", settings)).toBe(false);
  });

  it("removes a value", () => {
    storage.write("turiya_saved_v1", [{ lessonId: "07", savedAt: "2027-01-01T08:00:00.000Z" }]);
    expect(storage.remove("turiya_saved_v1")).toBe(true);
    expect(storage.read("turiya_saved_v1", [])).toEqual([]);
  });
});
