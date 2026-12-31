import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, StyleSheet } from 'react-native';

import { useToday } from '@/data/useToday';
import { useYear } from '@/data/useYear';
import type { CategoryKey } from '@/domain/category';
import { partsOf } from '@/domain/days';
import { buildYear, countByCategory, yearArrows } from '@/domain/year';
import { AppText } from '@/ui/AppText';
import { IconButton } from '@/ui/IconButton';
import { LoadError } from '@/ui/LoadError';
import { HeaderBar } from '@/ui/ScreenHeader';

import { Filters } from './Filters';
import { YearMonths } from './YearMonths';

/** Spec 6 and 9.4. */
export const YearScreen = () => {
  const { t } = useTranslation();
  const today = useToday();
  const [chosenYear, setChosenYear] = useState<number>();
  const year = chosenYear ?? partsOf(today).year;
  const { events, years, showsCategories, isFetching, updateFailed, refetch } = useYear(year);
  const [chosenFilter, setChosenFilter] = useState<CategoryKey>();
  const filter = showsCategories ? chosenFilter : undefined;

  const months = useMemo(
    () => buildYear(events ?? [], year, today, filter),
    [events, year, today, filter],
  );
  const counts = useMemo(() => events && countByCategory(events, year), [events, year]);

  const arrows = yearArrows(year, years);
  const go = (to: number) => {
    setChosenYear(to);
    AccessibilityInfo.announceForAccessibility(String(to));
  };

  return (
    <>
      <HeaderBar>
        <AppText
          variant="year"
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={styles.year}
        >
          {year}
        </AppText>
        <IconButton
          icon="previous"
          size={24}
          strokeWidth={2.2}
          label={t('year_previous')}
          disabled={!arrows.previous}
          onPress={() => go(year - 1)}
          style={styles.arrow}
        />
        <IconButton
          icon="next"
          size={24}
          strokeWidth={2.2}
          label={t('year_next')}
          disabled={!arrows.next}
          onPress={() => go(year + 1)}
          style={styles.arrow}
        />
      </HeaderBar>
      {!events && updateFailed && !isFetching ? (
        <LoadError title={t('error_year', { year })} onRetry={refetch} />
      ) : (
        <>
          {showsCategories && (
            <Filters counts={counts} selected={filter} onSelect={setChosenFilter} />
          )}
          <YearMonths
            // Changing year closes all months.
            key={year}
            year={year}
            months={months}
            today={today}
            filtered={filter !== undefined}
            loading={!events}
            updateFailed={updateFailed && events !== undefined}
            isFetching={isFetching}
            onRetry={refetch}
          />
        </>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  year: { flex: 1 },
  arrow: { width: 44 },
});
