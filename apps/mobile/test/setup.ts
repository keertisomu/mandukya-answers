// Jest setup for the mobile app.
//
// react-native-mmkv is a native (Nitro) module, so it can't run under Jest. This replaces it with a
// small in-memory store that keeps MMKV's synchronous API. Tests can reach the backing map through
// `__mmkvStores` to plant corrupt values, and can make a method throw with `jest.spyOn`.
import { jest } from "@jest/globals";

type Value = string | number | boolean | ArrayBuffer;

const mockStores = new Map<string, Map<string, Value>>();

function mockCreateMMKV(config?: { id?: string }) {
  const id = config?.id ?? "mmkv.default";
  let data = mockStores.get(id);
  if (!data) {
    data = new Map<string, Value>();
    mockStores.set(id, data);
  }
  const map = data;
  return {
    id,
    set: (key: string, value: Value) => void map.set(key, value),
    getString: (key: string) => {
      const v = map.get(key);
      return typeof v === "string" ? v : undefined;
    },
    getNumber: (key: string) => {
      const v = map.get(key);
      return typeof v === "number" ? v : undefined;
    },
    getBoolean: (key: string) => {
      const v = map.get(key);
      return typeof v === "boolean" ? v : undefined;
    },
    contains: (key: string) => map.has(key),
    remove: (key: string) => map.delete(key),
    getAllKeys: () => [...map.keys()],
    clearAll: () => map.clear(),
  };
}

jest.mock("react-native-mmkv", () => ({
  createMMKV: mockCreateMMKV,
  __mmkvStores: mockStores,
}));
