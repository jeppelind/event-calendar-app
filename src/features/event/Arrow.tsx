import { StyleSheet, View } from 'react-native';

import { Icon } from '@/ui/Icon';

export const Arrow = ({ open, color }: { open: boolean; color: string }) => (
  <View style={[styles.arrow, open && styles.open]}>
    <Icon name="down" size={20} color={color} />
  </View>
);

const styles = StyleSheet.create({
  arrow: { opacity: 0.75 },
  open: { transform: [{ rotate: '180deg' }] },
});
