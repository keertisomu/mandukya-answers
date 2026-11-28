import { Text, type TextStyle } from "react-native";
import { colors, type } from "@/theme/tokens";

type Props = { children: string; style?: TextStyle; testID?: string };

/** The small uppercase label above a heading, e.g. "Part 1 of 3 · Not the knower". */
export function Eyebrow({ children, style, testID }: Props) {
  return (
    <Text testID={testID} style={[type.eyebrow, { color: colors.faint2 }, style]}>
      {children}
    </Text>
  );
}
