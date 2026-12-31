import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { categories, type CategoryKey } from '@/domain/category';
import { categoryPluralNames } from '@/i18n/categoryNames';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '@/ui/AppText';

type Props = {
  /** Missing until the year has been fetched. */
  counts?: Record<CategoryKey, number>;
  selected?: CategoryKey;
  onSelect: (category?: CategoryKey) => void;
};

const margin = 12;

const inColumns = (count: number) =>
  Array.from({ length: count }, (_, column) =>
    categories.filter((_category, index) => index % count === column),
  );

/** Spec 6.2. Two rows, or three when a name doesn't fit in three columns (spec 12.5). */
export const Filters = ({ counts, selected, onSelect }: Props) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width, fontScale } = useWindowDimensions();

  const label = (category: CategoryKey) =>
    [t(categoryPluralNames[category]), counts?.[category]].filter((part) => part !== undefined).join(' ');

  const [tooTight, setTooTight] = useState<string>();
  const space = [width, fontScale, ...categories.map(label)].join();
  const columns = tooTight === space ? 2 : 3;

  return (
    <View style={styles.filters}>
      {inColumns(columns).map((column, index) => (
        <View
          key={column[0]}
          style={columns === 2 && styles.half}
          onLayout={({ nativeEvent: { layout } }) => {
            // Columns keep the width of their names, so the third is pushed out when they don't fit.
            if (index === 2 && layout.x + layout.width > width - margin + 1) setTooTight(space);
          }}
        >
          {column.map((category) => {
            const isSelected = category === selected;
            const { dot, dotRing } = colors.category[category];
            return (
              <Pressable
                key={category}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityHint={t('filter_group')}
                onPress={() => onSelect(isSelected ? undefined : category)}
                style={[styles.filter, isSelected && { backgroundColor: colors.selected }]}
              >
                <View
                  style={[
                    styles.dot,
                    { backgroundColor: dot },
                    dotRing !== undefined && { borderWidth: 1.5, borderColor: dotRing },
                  ]}
                />
                <AppText variant="filter" style={columns === 2 && styles.wraps}>
                  {label(category)}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  filters: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
    paddingBottom: 4,
    paddingHorizontal: margin,
  },
  half: { width: '50%' },
  filter: {
    minHeight: 44,
    borderRadius: 22,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: { width: 13, height: 13, borderRadius: 7 },
  wraps: { flexShrink: 1 },
});
