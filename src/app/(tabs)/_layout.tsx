import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import { BottomMenu } from '@/ui/BottomMenu';
import { MenuButton } from '@/ui/MenuButton';

const TabsLayout = () => {
  const { t } = useTranslation();
  return (
    <Tabs>
      <TabSlot style={styles.view} />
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

// The router lets a view grow with its content, which would push the menu off the screen.
const styles = StyleSheet.create({ view: { flexBasis: 0, flexShrink: 1 } });

export default TabsLayout;
