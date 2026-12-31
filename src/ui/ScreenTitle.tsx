import { useState } from 'react';
import type { StyleProp, TextStyle } from 'react-native';

import { AppText } from './AppText';

type Props = { children: string; style?: StyleProp<TextStyle> };

/** Spec 12.5: a title that doesn't fit on one line shrinks to 28, then wraps. */
export const ScreenTitle = ({ children, style }: Props) => {
  const [tooLong, setTooLong] = useState<string>();
  const small = tooLong === children;
  return (
    <AppText
      variant={small ? 'screenTitleSmall' : 'screenTitle'}
      accessibilityRole="header"
      style={style}
      onTextLayout={({ nativeEvent }) => {
        if (nativeEvent.lines.length > 1) setTooLong(children);
      }}
    >
      {children}
    </AppText>
  );
};
