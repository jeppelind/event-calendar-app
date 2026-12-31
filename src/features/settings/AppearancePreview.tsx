import { StyleSheet } from 'react-native';
import Svg, { ClipPath, Defs, G, Polygon, Rect } from 'react-native-svg';

import type { Appearance } from '@/data/settings';
import { darkColors, lightColors, type Colors } from '@/theme/colors';

// Kommande in miniature, drawn on the canvas's 106 × 196 and scaled to the width it gets.
const Miniature = ({ colors }: { colors: Colors }) => {
  const { row, strong } = colors.category.ovrigt;
  return (
    <>
      <Rect width={106} height={196} fill={colors.background} />
      <Rect x={10} y={18} width={48} height={9} rx={4.5} fill={colors.text} />
      <Rect y={37} width={106} height={34} fill={strong} />
      <Rect y={74} width={106} height={34} fill={strong} />
      <Rect x={10} y={119} width={36} height={7} rx={3.5} fill={colors.text} />
      <Rect y={134} width={106} height={15} fill={row} />
      <Rect x={10} y={153} width={56} height={3} rx={1.5} fill={colors.emptyDot} />
      <Rect y={161} width={106} height={15} fill={row} />
      <Rect y={179} width={106} height={15} fill={row} />
    </>
  );
};

type Props = { appearance: Appearance; width: number };

export const AppearancePreview = ({ appearance, width }: Props) => (
  <Svg
    width={width}
    height={(width * 196) / 106}
    viewBox="0 0 106 196"
    style={[styles.rounded, { borderRadius: (width * 16) / 106 }]}
  >
    <Miniature colors={appearance === 'dark' ? darkColors : lightColors} />
    {appearance === 'system' && (
      <>
        <Defs>
          <ClipPath id="lower">
            <Polygon points="106,0 106,196 0,196" />
          </ClipPath>
        </Defs>
        <G clipPath="url(#lower)">
          <Miniature colors={darkColors} />
        </G>
      </>
    )}
  </Svg>
);

const styles = StyleSheet.create({ rounded: { overflow: 'hidden' } });
