import type { Ref } from 'react';
import { Text, type HostInstance, type TextProps } from 'react-native';

import { typography, type TypographyKey } from '@/theme/typography';
import { useTheme } from '@/theme/useTheme';

type Props = TextProps & { variant: TypographyKey; color?: string; ref?: Ref<HostInstance> };

export const AppText = ({ variant, color, style, ...props }: Props) => {
  const { colors } = useTheme();
  return <Text {...props} style={[typography[variant], { color: color ?? colors.text }, style]} />;
};
