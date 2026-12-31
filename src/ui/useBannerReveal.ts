import { useLayoutEffect, useRef, type RefObject } from 'react';
import type { FlatList, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

/**
 * Rows on screen stay in place when something appears above them, which would hide the banner from
 * someone at the top of the list. They see it, unless they have opened something.
 *
 * `onLayout` goes on the view at the top of the list that the banner appears in.
 */
export const useBannerReveal = <T>(
  list: RefObject<FlatList<T> | null>,
  hasBanner: boolean,
  allClosed: boolean,
) => {
  const offset = useRef(0);
  const reveal = useRef(false);
  useLayoutEffect(() => {
    reveal.current = hasBanner && offset.current <= 0;
  }, [hasBanner]);
  return {
    onScroll: ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
      offset.current = nativeEvent.contentOffset.y;
    },
    onLayout: () => {
      if (!reveal.current) return;
      reveal.current = false;
      if (allClosed) list.current?.scrollToOffset({ offset: 0, animated: false });
    },
  };
};
