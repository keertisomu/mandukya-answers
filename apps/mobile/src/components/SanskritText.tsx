import { Text, type TextStyle } from "react-native";
import { colors, type } from "@/theme/tokens";

type Props = {
  /** Devanagari text. */
  children: string;
  /** "large" for the selected phrase; "regular" for verse lines. */
  size?: "regular" | "large";
  /**
   * What a screen reader says instead of the Devanagari, which most voices can't read well —
   * normally the IAST and meaning.
   */
  accessibilityLabel?: string;
  style?: TextStyle;
  testID?: string;
};

/** Devanagari in Noto Serif Devanagari. */
export function SanskritText({
  children,
  size = "regular",
  accessibilityLabel,
  style,
  testID,
}: Props) {
  return (
    <Text
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      style={[
        size === "large" ? type.sanskritLarge : type.sanskrit,
        { color: colors.verseText },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
