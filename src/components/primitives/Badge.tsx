import { View, StyleSheet } from 'react-native';
import { colors, themed } from '../../theme';
import { Text } from './Text';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'success' | 'warning' | 'error';
}

const textColor = (variant: NonNullable<BadgeProps['variant']>) =>
  ({ default: colors.text, success: colors.accentText, warning: colors.warning, error: colors.danger })[variant];

export function Badge({ label, variant = 'default' }: BadgeProps) {
  return (
    <View style={[styles.base, styles[variant]]}>
      <Text size="sm" weight="medium" color={textColor(variant)}>{label}</Text>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  default: { backgroundColor: colors.surfaceRaised },
  success: { backgroundColor: colors.successSoft },
  warning: { backgroundColor: colors.warningSoft },
  error: { backgroundColor: colors.dangerSoft },
}));
