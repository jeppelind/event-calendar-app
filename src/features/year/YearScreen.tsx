import { useTranslation } from 'react-i18next';

import { ScreenHeader } from '@/ui/ScreenHeader';

export const YearScreen = () => {
  const { t } = useTranslation();
  return <ScreenHeader title={t('nav_year')} />;
};
