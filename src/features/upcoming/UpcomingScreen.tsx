import { useTranslation } from 'react-i18next';

import { ScreenHeader } from '@/ui/ScreenHeader';

export const UpcomingScreen = () => {
  const { t } = useTranslation();
  return <ScreenHeader title={t('nav_upcoming')} />;
};
