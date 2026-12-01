import { TextInput, View, StyleSheet } from 'react-native';
import { colors, fonts, radius, themed } from '../../theme';
import { Text } from './Text';

interface InputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  error?: string;
  testID?: string;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'email-address';
  onSubmitEditing?: () => void;
  maxLength?: number;
}

export function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  error,
  testID,
  autoCapitalize = 'none',
  keyboardType = 'default',
  onSubmitEditing,
  maxLength,
}: InputFieldProps) {
  return (
    <View style={styles.container}>
      <Text size="sm" weight="medium" color={colors.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.placeholder}
        secureTextEntry={secureTextEntry}
        style={[styles.input, error !== undefined && styles.inputError]}
        testID={testID}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        onSubmitEditing={onSubmitEditing}
        maxLength={maxLength}
        accessibilityLabel={label}
      />
      {error !== undefined && <Text size="sm" color={colors.danger}>{error}</Text>}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  container: { gap: 8 },
  input: {
    height: 50,
    paddingHorizontal: 16,
    borderRadius: radius.md - 2,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
    fontFamily: fonts.body,
  },
  inputError: { borderColor: colors.danger },
}));
