// The app's fonts, bundled with it (research R9): each import below is a local .ttf file, so
// lessons and Devanagari render correctly offline and nothing is fetched from Google at runtime.
// Only the weights the design uses are imported, to keep the app small.
import { Karla_400Regular } from "@expo-google-fonts/karla/400Regular";
import { Karla_500Medium } from "@expo-google-fonts/karla/500Medium";
import { Karla_600SemiBold } from "@expo-google-fonts/karla/600SemiBold";
import { Newsreader_300Light } from "@expo-google-fonts/newsreader/300Light";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { Newsreader_400Regular_Italic } from "@expo-google-fonts/newsreader/400Regular_Italic";
import { Newsreader_500Medium } from "@expo-google-fonts/newsreader/500Medium";
import { NotoSerifDevanagari_400Regular } from "@expo-google-fonts/noto-serif-devanagari/400Regular";
import { NotoSerifDevanagari_500Medium } from "@expo-google-fonts/noto-serif-devanagari/500Medium";
import { useFonts } from "expo-font";
import type { FontName } from "./tokens";

/** Font name → bundled file. Keys match `fonts` in tokens.ts. */
export const fontAssets: Record<FontName, number> = {
  Newsreader_300Light,
  Newsreader_400Regular,
  Newsreader_500Medium,
  Newsreader_400Regular_Italic,
  Karla_400Regular,
  Karla_500Medium,
  Karla_600SemiBold,
  NotoSerifDevanagari_400Regular,
  NotoSerifDevanagari_500Medium,
};

/**
 * Loads the bundled fonts. Returns `ready` once they have loaded, or once loading has failed —
 * then the app carries on with system fonts rather than staying on the splash screen.
 */
export function useAppFonts(): { ready: boolean; error: Error | null } {
  const [loaded, error] = useFonts(fontAssets);
  return { ready: loaded || error !== null, error };
}
