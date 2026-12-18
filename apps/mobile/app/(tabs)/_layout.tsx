import { Tabs } from "expo-router";
import { colors, fonts, minTouchTarget } from "@/theme/tokens";

/** Two tabs, Learn then Journal, labelled in English (FR-015, FR-021). The design uses no icons. */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: colors.faint,
        tabBarIcon: () => null,
        tabBarIconStyle: { display: "none" },
        tabBarLabelStyle: { fontFamily: fonts.sansMedium, fontSize: 13 },
        tabBarItemStyle: { minHeight: minTouchTarget, justifyContent: "center" },
        tabBarStyle: {
          backgroundColor: colors.bg,
          borderTopColor: colors.cardBorder,
        },
      }}
    >
      <Tabs.Screen name="learn" options={{ title: "Learn", tabBarAccessibilityLabel: "Learn" }} />
      <Tabs.Screen
        name="journal"
        options={{ title: "Journal", tabBarAccessibilityLabel: "Journal" }}
      />
    </Tabs>
  );
}
