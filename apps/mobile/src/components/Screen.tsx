import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing } from "@/theme/tokens";

type Props = {
  children: ReactNode;
  /** Scrolls by default; pass false for screens that manage their own scrolling. */
  scroll?: boolean;
  /** Shown at the top right of the screen, e.g. the Support item. */
  headerRight?: ReactNode;
  style?: ViewStyle;
  testID?: string;
};

/** A full screen on the app background, with the design's padding and room for the status bar. */
export function Screen({ children, scroll = true, headerRight, style, testID }: Props) {
  const insets = useSafeAreaInsets();
  const padding: ViewStyle = {
    paddingTop: Math.max(spacing.screenTop, insets.top + spacing.lg),
    paddingHorizontal: spacing.screenSide,
    paddingBottom: spacing.screenBottom,
  };
  const header = headerRight ? (
    <View style={[styles.header, { top: insets.top }]}>{headerRight}</View>
  ) : null;

  if (!scroll) {
    return (
      <View testID={testID} style={[styles.root, padding, style]}>
        {header}
        {children}
      </View>
    );
  }
  return (
    <View testID={testID} style={styles.root}>
      {header}
      <ScrollView
        contentContainerStyle={[padding, style]}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: {
    position: "absolute",
    right: spacing.screenSide - spacing.xs,
    zIndex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
});
