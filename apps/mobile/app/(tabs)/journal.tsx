import { Text } from "react-native";
import { Screen } from "@/components";
import { colors, type } from "@/theme/tokens";

/** Placeholder: the Journal list comes with US3. */
export default function JournalScreen() {
  return (
    <Screen testID="journal-screen">
      <Text accessibilityRole="header" style={[type.sectionTitle, { color: colors.ink }]}>
        Journal
      </Text>
    </Screen>
  );
}
