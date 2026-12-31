import type { Ref } from 'react';
import { StyleSheet, View, type HostInstance, type TextStyle } from 'react-native';

import { categoryOf } from '@/domain/category';
import { partsOf, type Day } from '@/domain/days';
import type { CalendarEvent } from '@/domain/event';
import { patternOf } from '@/domain/pattern';
import { useDates } from '@/i18n/useDates';
import { cardColors, lightColors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { AppText } from '@/ui/AppText';

import { CardPattern } from './CardPattern';

// The longest word that fits on one line at full size. Swedish has longer ones, so they shrink.
const longestWord = 14;

const nameStyle = (name: string) => {
  const longest = Math.max(...name.split(/[\s-]+/).map((word) => word.length));
  if (longest <= longestWord) return undefined;
  const scale = longestWord / longest;
  const { fontSize = 0, lineHeight = 0, letterSpacing = 0 } = typography.cardName as TextStyle;
  return {
    fontSize: fontSize * scale,
    lineHeight: lineHeight * scale,
    letterSpacing: letterSpacing * scale,
  };
};

type Props = { event: CalendarEvent; today: Day; ref?: Ref<HostInstance> };

/** Looks the same in light and dark, because the one who gets it sees it outside the app (spec 7). */
export const ShareCard = ({ event, today, ref }: Props) => {
  const dates = useDates();
  const { background, pattern } = cardColors[categoryOf(event)];
  const { text } = lightColors;
  return (
    // Android leaves out views it finds unnecessary, and then there is nothing to make an image of.
    <View ref={ref} collapsable={false} style={[styles.card, { backgroundColor: background }]}>
      <CardPattern pattern={patternOf(event.id)} color={pattern} />
      <View style={[styles.panel, { backgroundColor: lightColors.background }]}>
        <View style={styles.top}>
          <AppText variant="cardNumber" color={text}>
            {partsOf(event.startDay).date}
          </AppText>
          <AppText variant="cardTime" color={text} style={styles.time}>
            {dates.timeLeft(event, today)}
          </AppText>
        </View>
        <AppText variant="cardName" color={text} accessibilityLanguage="sv" style={[styles.name, nameStyle(event.name)]}>
          {event.name}
        </AppText>
        <AppText variant="cardDate" color={text} style={styles.date}>
          {dates.dateAndYear(event)}
        </AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 290,
    minHeight: 340,
    borderRadius: 14,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  // A margin here and not padding on the card. On phones a width of 100 % leaves out the padding, so
  // the pattern would stop short of the edges.
  panel: { margin: 14, borderRadius: 10, paddingVertical: 16, paddingHorizontal: 18 },
  top: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    columnGap: 8,
  },
  time: { flexShrink: 1 },
  name: { marginTop: 18 },
  date: { marginTop: 6 },
});
