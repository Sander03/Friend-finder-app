import { View } from 'react-native';
import { Icon } from './primitives/Icon';

export function HeadingArrow({ size, color }: { size: number; color: string }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-45deg' }] }}>
      <Icon name="navigate" size={size} color={color} />
    </View>
  );
}
