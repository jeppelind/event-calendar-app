import { StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import type { Pattern } from '@/domain/pattern';

// Copied from the canvas, and continued downwards for a card that grows with a long name.
const steps = (count: number) => Array.from({ length: count }, (_, index) => index);

const ray = (index: number) => {
  const point = (turn: number) => {
    const angle = (turn * Math.PI) / 180;
    return `${Math.round(700 * Math.cos(angle))} ${Math.round(340 - 700 * Math.sin(angle))}`;
  };
  const from = index * 6.9 - 48;
  return `M0 340L${point(from)}L${point(from + 3.45)}Z`;
};

const rays = steps(21).map(ray).join('');
const waves = steps(30)
  .map((index) => `M-20 ${index * 34}q30 -30 60 0t60 0 60 0 60 0 60 0 60 0`)
  .join('');

const shapes: Record<Pattern, (color: string) => React.ReactNode> = {
  rings: (color) =>
    steps(30).map((index) => (
      <Circle
        key={index}
        cx={230}
        cy={80}
        r={14 + index * 30}
        fill="none"
        stroke={color}
        strokeWidth={13}
      />
    )),
  rays: (color) => <Path d={rays} fill={color} />,
  waves: (color) => <Path d={waves} fill="none" stroke={color} strokeWidth={12} />,
  dots: (color) =>
    steps(28).flatMap((row) =>
      steps(8).map((column) => (
        <Circle
          key={`${row}-${column}`}
          cx={column * 42 + (row % 2) * 21}
          cy={row * 36}
          r={11}
          fill={color}
        />
      )),
    ),
};

type Props = { pattern: Pattern; color: string };

export const CardPattern = ({ pattern, color }: Props) => (
  <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
    {shapes[pattern](color)}
  </Svg>
);
