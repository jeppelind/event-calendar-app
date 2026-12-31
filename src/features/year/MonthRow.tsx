import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { YearMonth } from '@/domain/year';
import { useDates } from '@/i18n/useDates';
import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '@/ui/AppText';

import { markHeight, monthShapes, sideRoom } from './monthShapes';

type Props = {
  year: number;
  month: YearMonth;
  nameWidth: number;
  /** The width of a day. */
  step: number;
  open: boolean;
  disabled: boolean;
  onToggle: (month: number) => void;
};

/** Spec 6.3. Read as one phrase, never dot by dot. */
export const MonthRow = memo(function MonthRow({
  year,
  month: { month, days, events },
  nameWidth,
  step,
  open,
  disabled,
  onToggle,
}: Props) {
  const { t } = useTranslation();
  const dates = useDates();
  const { colors } = useTheme();
  const background = open ? colors.selected : colors.background;
  const shapes = useMemo(
    () => monthShapes(days, step, colors, background),
    [days, step, colors, background],
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open, disabled }}
      accessibilityLabel={t('month_summary', {
        month: dates.monthHeading(year, month, false),
        count: events.length,
      })}
      disabled={disabled}
      onPress={() => onToggle(month)}
      style={[styles.row, { backgroundColor: background }]}
    >
      <AppText variant="monthName" style={{ width: nameWidth }}>
        {dates.shortMonth(month)}
      </AppText>
      <Svg width={days.length * step + 2 * sideRoom} height={markHeight} style={styles.days}>
        {shapes.map(({ color, path }, index) => (
          <Path key={index} d={path} fill={color} />
        ))}
      </Svg>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    minHeight: 44,
    paddingStart: layout.sideMargin,
    flexDirection: 'row',
    alignItems: 'center',
  },
  days: { marginStart: -sideRoom },
});
