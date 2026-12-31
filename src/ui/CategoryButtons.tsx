import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { categories, type CategoryKey } from '@/domain/category';
import { useTheme } from '@/theme/useTheme';

import { AppText } from './AppText';

type Props = {
  /** Filters can be turned off, so they are buttons. */
  kind: 'filters' | 'choice';
  /** What the buttons are for, spoken. */
  purpose: string;
  label: (category: CategoryKey) => string;
  selected?: CategoryKey;
  onPress: (category: CategoryKey) => void;
};

const margin = 12;

const inColumns = (count: number) =>
  Array.from({ length: count }, (_, column) =>
    categories.filter((_category, index) => index % count === column),
  );

/** The six categories in two rows, or in three when a name doesn't fit in three columns (spec 12.5). */
export const CategoryButtons = ({ kind, purpose, label, selected, onPress }: Props) => {
  const { colors } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const [tooTight, setTooTight] = useState<string>();
  const space = [width, fontScale, ...categories.map(label)].join();
  const columns = tooTight === space ? 2 : 3;
  const isFilter = kind === 'filters';

  return (
    <View
      accessibilityRole={isFilter ? undefined : 'radiogroup'}
      accessibilityLabel={isFilter ? undefined : purpose}
      style={styles.row}
    >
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
                accessibilityRole={isFilter ? 'button' : 'radio'}
                accessibilityState={isFilter ? { selected: isSelected } : { checked: isSelected }}
                accessibilityHint={isFilter ? purpose : undefined}
                onPress={() => onPress(category)}
                style={[styles.button, isSelected && { backgroundColor: colors.selected }]}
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: margin,
  },
  half: { width: '50%' },
  button: {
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
