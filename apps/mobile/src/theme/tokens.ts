// Design tokens from design/README.md → "Design Tokens" (constitution, Principle V: honour the
// approved design rather than approximate it). Screens use these names, never raw values.

export const colors = {
  /** App background. */
  bg: "#F7F4EE",
  /** Page/desk background, and the text colour on the dark panel. */
  desk: "#EDE9E1",
  ink: "#23201C",
  body: "#4A443D",
  muted: "#7A7268",
  faint: "#9A9186",
  faint2: "#A79D90",
  card: "#FFFDF9",
  cardBorder: "rgba(35,32,28,0.09)",
  chipBorder: "rgba(35,32,28,0.12)",
  chipBg: "rgba(255,253,249,0.7)",
  chipText: "#5C554C",
  verseChip: "#F2EEE6",
  verseText: "#3A342D",
  darkPanel: "#2E3A3C",
  onDarkPanel: "#EDE9E1",
  accent: "#8A6A52",
  accentPressed: "#6E5240",
  /** Text on the primary (ink) button. */
  onInk: "#F7F4EE",
} as const;

/** Accent dot for each of the four states, in order. */
export const stateTints = {
  jagrat: "#C7A87E",
  svapna: "#A98BA8",
  sushupti: "#7E9AA8",
  turiya: "#3F4F52",
} as const;

export const radii = {
  /** Verse and practice inner panels. */
  inner: 12,
  card: 18,
  cardLarge: 20,
  /** Chips and buttons. */
  pill: 999,
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 10,
  md: 12,
  lg: 16,
  xl: 18,
  xxl: 22,
  /** Top padding of a screen's content, leaving room under the status bar. */
  screenTop: 58,
  screenSide: 22,
  screenBottom: 12,
} as const;

/** The smallest touch target (FR-018, Principle V). */
export const minTouchTarget = 44;

/** Loaded font names (see fonts.ts). Each weight is its own family on React Native. */
export const fonts = {
  serifLight: "Newsreader_300Light",
  serif: "Newsreader_400Regular",
  serifMedium: "Newsreader_500Medium",
  serifItalic: "Newsreader_400Regular_Italic",
  sans: "Karla_400Regular",
  sansMedium: "Karla_500Medium",
  sansSemiBold: "Karla_600SemiBold",
  sanskrit: "NotoSerifDevanagari_400Regular",
  sanskritMedium: "NotoSerifDevanagari_500Medium",
} as const;

export type FontName = (typeof fonts)[keyof typeof fonts];

/** Type scale: size and line height in points. */
export const type = {
  title: { fontFamily: fonts.serifLight, fontSize: 34, lineHeight: 40, letterSpacing: -0.34 },
  sectionTitle: { fontFamily: fonts.serifLight, fontSize: 30, lineHeight: 36 },
  echo: { fontFamily: fonts.serif, fontSize: 21, lineHeight: 28 },
  cardHeading: { fontFamily: fonts.serif, fontSize: 17.5, lineHeight: 24 },
  body: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 24 },
  bodyLarge: { fontFamily: fonts.sans, fontSize: 15.5, lineHeight: 24 },
  subhead: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 21 },
  caption: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17 },
  button: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, lineHeight: 18 },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10.5,
    lineHeight: 14,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  sanskrit: { fontFamily: fonts.sanskrit, fontSize: 14.5, lineHeight: 26 },
  sanskritLarge: { fontFamily: fonts.sanskrit, fontSize: 28, lineHeight: 46 },
  verseItalic: { fontFamily: fonts.serifItalic, fontSize: 13.5, lineHeight: 20 },
} as const;

export const shadows = {
  /** The input card's two-layer shadow. */
  card: "0px 1px 2px rgba(35,32,28,0.04), 0px 12px 30px -22px rgba(35,32,28,0.4)",
} as const;
