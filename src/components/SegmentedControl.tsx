import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, themed } from '../theme';
import { Text } from './primitives/Text';

interface SegmentedControlProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  testID?: string;
}

export function SegmentedControl<T extends string>({ options, value, onChange, testID }: SegmentedControlProps<T>) {
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup" testID={testID}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            style={[styles.item, selected && styles.selected]}
            testID={testID !== undefined ? `${testID}-${option.value}` : undefined}
          >
            <Text size="sm" weight="medium" align="center" color={selected ? colors.onAccent : colors.textMuted} numberOfLines={1}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
  },
  item: { flex: 1, paddingVertical: 8, paddingHorizontal: 6, borderRadius: radius.pill, alignItems: 'center' },
  selected: { backgroundColor: colors.accent },
}));
