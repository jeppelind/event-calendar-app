import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { partsOf, toDay, type Day } from '@/domain/days';
import { useDates } from '@/i18n/useDates';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '@/ui/AppText';

type Props = {
  label: string;
  day: Day;
  earliest?: Day;
  position: 'first' | 'last';
  onChange: (day: Day) => void;
};

// The phone's date picker works with moments. The middle of the day is on the right day everywhere.
const toDate = (day: Day) => {
  const { year, month, date } = partsOf(day);
  return new Date(year, month - 1, date, 12);
};
const fromDate = (date: Date) => toDay(date.getFullYear(), date.getMonth() + 1, date.getDate());

/** Opens the phone's own date picker: a dialog on Android, and a calendar below the row on iOS. */
export const DateField = ({ label, day, earliest, position, onChange }: Props) => {
  const { i18n } = useTranslation();
  const dates = useDates();
  const { dark, colors } = useTheme();
  const [open, setOpen] = useState(false);

  const picker = {
    value: toDate(day),
    mode: 'date',
    minimumDate: earliest === undefined ? undefined : toDate(earliest),
    onValueChange: (_event: unknown, date: Date) => onChange(fromDate(date)),
  } as const;
  const press = () => {
    if (Platform.OS === 'android') DateTimePickerAndroid.open(picker);
    else setOpen(!open);
  };
  const shown = dates.fullDateAndYear(day);

  return (
    <View style={[position === 'first' ? styles.first : styles.last, { backgroundColor: colors.quiet }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${shown}`}
        accessibilityState={Platform.OS === 'ios' ? { expanded: open } : undefined}
        onPress={press}
        style={styles.row}
      >
        <AppText variant="message">{label}</AppText>
        <AppText variant="field">{shown}</AppText>
      </Pressable>
      {open && (
        <DateTimePicker
          {...picker}
          display="inline"
          locale={i18n.language}
          themeVariant={dark ? 'dark' : 'light'}
          accentColor={colors.category.ovrigt[dark ? 'next' : 'strong']}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  first: { borderTopStartRadius: 14, borderTopEndRadius: 14 },
  last: { borderBottomStartRadius: 14, borderBottomEndRadius: 14 },
  row: {
    minHeight: 52,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'center',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 12,
  },
});
