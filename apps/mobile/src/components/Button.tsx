import { Pressable, StyleSheet, Text, type ViewStyle } from "react-native";
import { colors, fonts, minTouchTarget, radii, type } from "@/theme/tokens";

type Props = {
  label: string;
  onPress: () => void;
  /** primary: dark pill; secondary: outlined chip; text: a quiet link. */
  variant?: "primary" | "secondary" | "text";
  /** Read by screen readers instead of the label, when the label alone isn't clear. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  disabled?: boolean;
  style?: ViewStyle;
  testID?: string;
};

/** A button with at least a 44 × 44 pt touch target (FR-018). */
export function Button({
  label,
  onPress,
  variant = "primary",
  accessibilityLabel,
  accessibilityHint,
  disabled = false,
  style,
  testID,
}: Props) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && pressedStyles[variant],
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text style={[type.button, textStyles[variant]]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: minTouchTarget,
    minWidth: minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.pill,
  },
  primary: { backgroundColor: colors.ink, paddingVertical: 11, paddingHorizontal: 18 },
  secondary: {
    backgroundColor: colors.chipBg,
    borderWidth: 1,
    borderColor: colors.chipBorder,
    paddingVertical: 9,
    paddingHorizontal: 13,
  },
  text: { paddingHorizontal: 8 },
  disabled: { opacity: 0.45 },
});

const pressedStyles = StyleSheet.create({
  primary: { opacity: 0.85 },
  secondary: { backgroundColor: colors.verseChip },
  text: { opacity: 0.6 },
});

const textStyles = StyleSheet.create({
  primary: { color: colors.onInk },
  secondary: { color: colors.chipText, fontFamily: fonts.sans, fontSize: 12.5 },
  text: { color: colors.accent, fontFamily: fonts.sans, fontSize: 13 },
});
