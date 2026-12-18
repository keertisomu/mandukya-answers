import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { Button, Eyebrow, SanskritText } from "@/components";
import { fonts, minTouchTarget } from "@/theme/tokens";

describe("Button", () => {
  it.each(["primary", "secondary", "text"] as const)(
    "has at least a 44pt touch target (%s)",
    async (variant) => {
      await render(<Button label="Finish" onPress={() => undefined} variant={variant} />);
      const style = StyleSheet.flatten(screen.getByRole("button").props.style);
      expect(style.minHeight).toBeGreaterThanOrEqual(minTouchTarget);
      expect(style.minWidth).toBeGreaterThanOrEqual(minTouchTarget);
    },
  );

  it("is a labelled button that responds to presses", async () => {
    const onPress = jest.fn();
    await render(<Button label="Save" accessibilityLabel="Save this lesson" onPress={onPress} />);
    await fireEvent.press(screen.getByRole("button", { name: "Save this lesson" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("doesn't respond when disabled", async () => {
    const onPress = jest.fn();
    await render(<Button label="Next" onPress={onPress} disabled />);
    await fireEvent.press(screen.getByRole("button"));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("SanskritText", () => {
  it("uses Noto Serif Devanagari and reads its label to screen readers", async () => {
    await render(
      <SanskritText accessibilityLabel="nāntaḥprajñam, not aware of the inner world">
        नान्तःप्रज्ञं
      </SanskritText>,
    );
    const text = screen.getByText("नान्तःप्रज्ञं");
    expect(StyleSheet.flatten(text.props.style).fontFamily).toBe(fonts.sanskrit);
    expect(screen.getByLabelText("nāntaḥprajñam, not aware of the inner world")).toBeTruthy();
  });
});

describe("Eyebrow", () => {
  it("renders uppercase small text", async () => {
    await render(<Eyebrow>Part 1 of 3</Eyebrow>);
    const style = StyleSheet.flatten(screen.getByText("Part 1 of 3").props.style);
    expect(style.textTransform).toBe("uppercase");
  });
});
