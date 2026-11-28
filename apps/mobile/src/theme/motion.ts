// Reduced motion (FR-019, Principle V). Motion is subtle to begin with, and turned off entirely
// when the person has asked their phone to reduce it.
import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

/** The design's animations, for reference by the components that run them. */
export const animations = {
  /** The breathing halo: 6 s, ease-in-out, repeating. */
  breathe: { durationMs: 6000 },
  /** Content fading up into place. */
  fadeup: { durationMs: 500 },
  /** The background glow drifting in opacity. */
  driftglow: { durationMs: 12000 },
} as const;

export type AnimationName = keyof typeof animations;

/** Whether the OS asks for reduced motion. Updates live when the setting changes. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (active) setReduced(value);
      })
      .catch(() => {
        // Unknown: keep the default (motion on, and subtle).
      });
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return reduced;
}

/** Whether an animation should run: never when reduced motion is on. */
export function shouldAnimate(reducedMotion: boolean): boolean {
  return !reducedMotion;
}
