import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';

import { layout } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';

const Bar = ({ style }: { style: ViewStyle }) => {
  const { colors } = useTheme();
  return <View style={[styles.bar, { backgroundColor: colors.emptyDot }, style]} />;
};

export const SkeletonRow = () => {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, { backgroundColor: colors.quiet }]}>
      <Bar style={{ width: 36, height: 34 }} />
      <Bar style={{ width: 170, height: 16 }} />
    </View>
  );
};

/** The first load, before anything has been fetched. */
export const Skeleton = () => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={t('loading_events')}>
      <View style={[styles.block, { backgroundColor: colors.quiet }]}>
        <Bar style={{ width: 96, height: 14 }} />
        <Bar style={{ width: 230, height: 34, marginTop: 24 }} />
        <Bar style={{ height: 10, marginTop: 20 }} />
      </View>
      <Bar style={styles.heading} />
      <SkeletonRow />
      <SkeletonRow />
      <SkeletonRow />
      <SkeletonRow />
    </View>
  );
};

const styles = StyleSheet.create({
  bar: { borderRadius: 6, opacity: 0.45 },
  block: { height: 148, padding: layout.sideMargin, marginBottom: layout.rowGap },
  heading: {
    width: 150,
    height: 24,
    marginTop: 30,
    marginBottom: 16,
    marginHorizontal: layout.sideMargin,
  },
  row: {
    height: 66,
    marginBottom: layout.rowGap,
    paddingHorizontal: layout.sideMargin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
});
