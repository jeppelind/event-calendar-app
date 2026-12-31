import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import { useTranslation } from 'react-i18next';

import { BottomMenu } from '@/ui/BottomMenu';
import { MenuButton } from '@/ui/MenuButton';

const TabsLayout = () => {
  const { t } = useTranslation();
  return (
    <Tabs>
      <TabSlot />
      <TabList asChild>
        <BottomMenu>
          <TabTrigger name="upcoming" href="/" asChild>
            <MenuButton icon="upcoming" label={t('nav_upcoming')} />
          </TabTrigger>
          <TabTrigger name="year" href="/year" asChild>
            <MenuButton icon="year" label={t('nav_year')} />
          </TabTrigger>
        </BottomMenu>
      </TabList>
    </Tabs>
  );
};

export default TabsLayout;
