import type { Ref } from 'react';
import { StyleSheet, useWindowDimensions, View, type HostInstance } from 'react-native';

import { categoryOf } from '@/domain/category';
import { partsOf, type Day } from '@/domain/days';
import type { CalendarEvent } from '@/domain/event';
import { patternOf } from '@/domain/pattern';
import { useDates } from '@/i18n/useDates';
import { cardColors, lightColors } from '@/theme/colors';
import { fitWord } from '@/theme/fitWord';
import { AppText } from '@/ui/AppText';

import { CardPattern } from './CardPattern';

const cardWidth = 290;
const panelMargin = 14;
const panelPadding = 18;
const nameWidth = cardWidth - 2 * (panelMargin + panelPadding);

type Props = { event: CalendarEvent; today: Day; ref?: Ref<HostInstance> };

/** Looks the same in light and dark, because the one who gets it sees it outside the app (spec 7). */
export const ShareCard = ({ event, today, ref }: Props) => {
  const dates = useDates();
  const { fontScale } = useWindowDimensions();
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
        <AppText
          variant="cardName"
          color={text}
          accessibilityLanguage="sv"
          style={[styles.name, fitWord('cardName', event.name, nameWidth, fontScale)]}
        >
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
    width: cardWidth,
    minHeight: 340,
    borderRadius: 14,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  // A margin here and not padding on the card. On phones a width of 100 % leaves out the padding, so
  // the pattern would stop short of the edges.
  panel: {
    margin: panelMargin,
    borderRadius: 10,
    paddingVertical: 16,
    paddingHorizontal: panelPadding,
  },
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
