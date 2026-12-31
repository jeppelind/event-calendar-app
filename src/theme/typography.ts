import type { TextStyle } from 'react-native';

// Spec 4.1. Each weight is its own font family, because that works the same on both platforms.
const family = {
  400: 'InstrumentSans_400Regular',
  500: 'InstrumentSans_500Medium',
  600: 'InstrumentSans_600SemiBold',
  700: 'InstrumentSans_700Bold',
} as const;

type Weight = keyof typeof family;

const style = (fontSize: number, weight: Weight, lineHeight?: number, spacing = 0): TextStyle => ({
  fontFamily: family[weight],
  fontSize,
  ...(lineHeight ? { lineHeight: Math.round(fontSize * lineHeight) } : null),
  ...(spacing ? { letterSpacing: fontSize * spacing } : null),
});

export const typography = {
  year: style(60, 700, 1, -0.065),
  todayName: style(50, 700, 1.04, -0.03),
  nextName: style(46, 700, 1.04, -0.03),
  ongoingName: style(36, 700, 1.04, -0.03),
  screenTitle: style(34, 700, 1.1, -0.03),
  screenTitleSmall: style(28, 700, 1.1, -0.03),
  dateNumber: style(30, 700, 1, -0.04),
  monthHeading: style(26, 700, 1.15, -0.025),
  sectionHeading: style(22, 700, 1.2, -0.02),
  eventName: style(19, 600, 1.2),
  todayDescription: style(19, 500, 1.35),
  description: style(17, 400, 1.4),
  message: style(17, 600, 1.4),
  messageHeading: style(26, 700, 1.15, -0.02),
  choice: style(17, 500),
  choiceSelected: style(17, 700),
  label: style(16, 700, 1.2),
  button: style(16, 600),
  buttonSmall: style(15, 600),
  banner: style(15, 400, 1.35),
  bannerStrong: style(15, 600, 1.35),
  problem: style(16, 400, 1.4),
  problemStrong: style(16, 600, 1.4),
  buttonLarge: style(18, 700),
  cardNumber: style(72, 700, 0.95, -0.06),
  cardTime: style(15, 700),
  cardName: style(27, 700, 1.05, -0.035),
  cardDate: style(15, 400),
  monthName: style(15, 600),
  fieldLabel: style(14, 600, 1.3),
  field: style(17, 400),
  note: style(15, 400, 1.4),
  detail: style(14, 500, 1.2),
  filter: style(14, 600, 1.2),
  menu: style(13, 500),
  menuSelected: style(13, 700),
} satisfies Record<string, TextStyle>;

export type TypographyKey = keyof typeof typography;
