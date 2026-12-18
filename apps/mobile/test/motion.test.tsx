import { describe, expect, it, jest } from "@jest/globals";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import { AccessibilityInfo } from "react-native";
import { shouldAnimate, useReducedMotion } from "@/theme/motion";

describe("useReducedMotion", () => {
  it("follows the OS setting, including later changes", async () => {
    jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
    let listener: ((value: boolean) => void) | undefined;
    jest.spyOn(AccessibilityInfo, "addEventListener").mockImplementation(((
      _event: string,
      handler: (value: boolean) => void,
    ) => {
      listener = handler;
      return { remove: () => undefined };
    }) as typeof AccessibilityInfo.addEventListener);

    const { result } = await renderHook(() => useReducedMotion());
    await waitFor(() => expect(result.current).toBe(true));

    await act(async () => listener?.(false));
    expect(result.current).toBe(false);
  });

  it("turns animations off when reduced motion is on", () => {
    expect(shouldAnimate(true)).toBe(false);
    expect(shouldAnimate(false)).toBe(true);
  });
});
