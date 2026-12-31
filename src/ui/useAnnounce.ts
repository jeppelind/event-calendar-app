import { useEffect } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

/** Reads the text out when the component appears. Android does it through the live region instead. */
export const useAnnounce = (text: string) => {
  useEffect(() => {
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(text);
  }, [text]);
};
