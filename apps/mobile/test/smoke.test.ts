import { describe, expect, it } from "@jest/globals";
import { createMMKV } from "react-native-mmkv";

describe("test setup", () => {
  it("replaces MMKV with an in-memory store", () => {
    const kv = createMMKV({ id: "smoke" });
    kv.set("k", "v");
    expect(kv.getString("k")).toBe("v");
  });
});
