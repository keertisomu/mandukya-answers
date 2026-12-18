import { Text } from "react-native";
import { Screen } from "@/components";
import { colors, type } from "@/theme/tokens";

/** Placeholder: the Learn home (Continue, progress, Saved) comes with US1 and US2. */
export default function LearnScreen() {
  return (
    <Screen testID="learn-screen">
      <Text accessibilityRole="header" style={[type.sectionTitle, { color: colors.ink }]}>
        Learn
      </Text>
    </Screen>
  );
}
