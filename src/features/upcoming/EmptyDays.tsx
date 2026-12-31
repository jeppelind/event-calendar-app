import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';

const height = 22;

/** Spec 5.7. A dot sits where its day falls in the month, so 31 steps have to fit. */
export const EmptyDays = memo(function EmptyDays({ dates }: { dates: number[] }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width: screen } = useWindowDimensions();
  const available = screen - 2 * layout.sideMargin;
  const step = Math.min(11, available / 31);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={t('empty_days', { count: dates.length })}
      style={styles.row}
    >
      <Svg width={available} height={height}>
        {dates.map((date) => (
          <Circle
            key={date}
            cx={(date - 0.5) * step}
            cy={height / 2}
            r={2.5}
            fill={colors.emptyDot}
          />
        ))}
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { marginBottom: layout.rowGap, paddingHorizontal: layout.sideMargin },
});
