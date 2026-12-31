import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { categoryOf } from '@/domain/category';
import { partsOf, type Day } from '@/domain/days';
import { isOneDay, type CalendarEvent } from '@/domain/event';
import { categoryNames } from '@/i18n/categoryNames';
import { useDates } from '@/i18n/useDates';
import { layout } from '@/theme/layout';
import { AppText } from '@/ui/AppText';

/** The line below the name: the time left on the next event, the range and the category. */
export const useRowDetails = (event: CalendarEvent, today: Day, isNext: boolean) => {
  const { t } = useTranslation();
  const dates = useDates();
  const categoryName = categoryNames[categoryOf(event)];
  return [
    isNext && dates.timeLeft(event, today),
    !isOneDay(event) && dates.shortRange(event),
    categoryName && t(categoryName),
  ]
    .filter(Boolean)
    .join(', ');
};

type Props = {
  name: string;
  details: string;
  day: Day;
  /** What comes after the texts. */
  children?: ReactNode;
};

/** What a closed row looks like (spec 5.4), also in the preview when editing. */
export const RowFace = ({ name, details, day, children }: Props) => {
  const dates = useDates();
  const { fontScale } = useWindowDimensions();
  return (
    <View style={styles.face}>
      <View style={{ minWidth: 44 * Math.max(1, fontScale) }}>
        <AppText variant="dateNumber">{partsOf(day).date}</AppText>
        <AppText variant="detail" style={styles.weekday}>
          {dates.weekday(day)}
        </AppText>
      </View>
      <View style={styles.texts}>
        <AppText variant="eventName">{name}</AppText>
        {details !== '' && (
          <AppText variant="detail" style={styles.details}>
            {details}
          </AppText>
        )}
      </View>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  face: {
    minHeight: 66,
    paddingVertical: 9,
    paddingStart: layout.sideMargin,
    paddingEnd: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  weekday: { marginTop: 2 },
  texts: { flex: 1 },
  details: { marginTop: 2 },
});
