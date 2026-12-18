import type { ReactNode } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { colors, radii, spacing } from "@/theme/tokens";

type Props = {
  children: ReactNode;
  /** "dark" is the practice/reflection panel. */
  variant?: "default" | "dark";
  style?: ViewStyle;
  testID?: string;
};

export function Card({ children, variant = "default", style, testID }: Props) {
  return (
    <View testID={testID} style={[styles.card, variant === "dark" && styles.dark, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radii.card,
    padding: spacing.lg,
  },
  dark: {
    backgroundColor: colors.darkPanel,
    borderColor: colors.darkPanel,
    padding: spacing.xl,
  },
});
