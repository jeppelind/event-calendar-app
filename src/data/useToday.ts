import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { toDay, type Day } from '@/domain/days';

const readToday = (): Day => {
  const now = new Date();
  return toDay(now.getFullYear(), now.getMonth() + 1, now.getDate());
};

const untilMidnight = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime();
};

/** The phone's own day. Changes at midnight and when the app is reopened. */
export const useToday = (): Day => {
  const [today, setToday] = useState(readToday);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      clearTimeout(timer);
      setToday(readToday());
      timer = setTimeout(update, untilMidnight() + 100);
    };
    update();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') update();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);

  return today;
};
