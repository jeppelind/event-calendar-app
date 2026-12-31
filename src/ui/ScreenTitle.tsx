import { useState } from 'react';
import { useWindowDimensions, type StyleProp, type TextStyle } from 'react-native';

import { fitWord } from '@/theme/fitWord';

import { AppText } from './AppText';

type Props = { children: string; style?: StyleProp<TextStyle> };

/** Spec 12.5: a title that doesn't fit on one line shrinks to 28, then wraps between its words. */
export const ScreenTitle = ({ children, style }: Props) => {
  const [tooLong, setTooLong] = useState<string>();
  const { fontScale } = useWindowDimensions();
  const [width, setWidth] = useState(Infinity);
  const variant = tooLong === children ? 'screenTitleSmall' : 'screenTitle';
  return (
    <AppText
      variant={variant}
      accessibilityRole="header"
      style={[style, fitWord(variant, children, width, fontScale)]}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      onTextLayout={({ nativeEvent }) => {
        if (nativeEvent.lines.length > 1) setTooLong(children);
      }}
    >
      {children}
    </AppText>
  );
};
