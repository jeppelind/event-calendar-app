import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { trackOpacity, type CategoryColors } from '@/theme/colors';

const height = 14;
const stripe = 8;

// Wide enough for any phone or tablet. The rounded ends cut off what isn't needed.
const stripes = Array.from({ length: 100 }, (_, index) => {
  const x = index * 2 * stripe - height;
  return `M${x} ${height}l${height} ${-height}h${stripe}l${-height} ${height}z`;
}).join('');

type Props = {
  /** How much of the event has passed, from 0 to 1. */
  share: number;
  colors: CategoryColors;
};

/** The striped bar of an ongoing event (spec 5.2). The texts beside it say the same in words. */
export const ProgressBar = ({ share, colors }: Props) => (
  <View style={styles.bar}>
    <View style={[styles.track, { backgroundColor: colors.onStrong }]} />
    <View style={[styles.passed, { backgroundColor: colors.bar ?? colors.next, width: `${share * 100}%` }]}>
      <Svg width={100 * 2 * stripe} height={height}>
        <Path d={stripes} fill={colors.barStripe ?? colors.row} />
      </Svg>
    </View>
  </View>
);

const styles = StyleSheet.create({
  bar: { height, borderRadius: height / 2, overflow: 'hidden', marginTop: 16 },
  track: { ...StyleSheet.absoluteFill, opacity: trackOpacity },
  passed: { height, borderRadius: height / 2, overflow: 'hidden' },
});
