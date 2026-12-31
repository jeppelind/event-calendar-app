import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { CategoryKey } from '@/domain/category';
import { categoryPluralNames } from '@/i18n/categoryNames';
import { CategoryButtons } from '@/ui/CategoryButtons';

type Props = {
  /** Missing until the year has been fetched. */
  counts?: Record<CategoryKey, number>;
  selected?: CategoryKey;
  onSelect: (category?: CategoryKey) => void;
};

/** Spec 6.2. */
export const Filters = ({ counts, selected, onSelect }: Props) => {
  const { t } = useTranslation();
  return (
    <View style={styles.filters}>
      <CategoryButtons
        kind="filters"
        purpose={t('filter_group')}
        label={(category) =>
          [t(categoryPluralNames[category]), counts?.[category]]
            .filter((part) => part !== undefined)
            .join(' ')
        }
        selected={selected}
        onPress={(category) => onSelect(category === selected ? undefined : category)}
      />
    </View>
  );
};

const styles = StyleSheet.create({ filters: { paddingTop: 8, paddingBottom: 4 } });
