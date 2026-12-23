import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon } from '../src/components/primitives/Icon';
import { InputField } from '../src/components/primitives/InputField';
import { Screen } from '../src/components/primitives/Screen';
import { Stack } from '../src/components/primitives/Stack';
import { Text } from '../src/components/primitives/Text';
import { StyledButton } from '../src/components/StyledButton';
import { errorText } from '../src/lib/errors';
import { isSupabaseConfigured } from '../src/lib/supabase';
import { useT } from '../src/state/SettingsContext';
import { useAuthStore } from '../src/state/useAuthStore';
import { colors, themed } from '../src/theme';

export default function LoginScreen() {
  const t = useT();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const { login, signUp, isLoading, isAuthenticated } = useAuthStore();

  if (isAuthenticated) return <Redirect href="/" />;

  const handleSubmit = async () => {
    setError('');
    setInfo('');
    if (email.trim() === '' || password === '' || (mode === 'signup' && name.trim() === '')) {
      setError(t('fillAll'));
      return;
    }
    try {
      if (mode === 'login') {
        await login(email, password);
        router.replace('/');
      } else {
        const signedIn = await signUp(name, email, password);
        if (signedIn) router.replace('/');
        else setInfo(t('confirmEmail'));
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : '';
      setError(
        message.includes('Invalid login')
          ? t('invalidLogin')
          : message.includes('Email not confirmed')
            ? t('notConfirmed')
            : message.includes('already registered')
              ? t('alreadyRegistered')
              : message.includes('Password should be')
                ? t('weakPassword')
                : errorText(e),
      );
    }
  };

  return (
    <Screen padding="lg">
      <Stack gap="lg" justify="center" flex={1}>
        <Stack gap="sm">
          <View style={styles.logo}>
            <Icon name="location" size={30} color={colors.onAccent} />
          </View>
          <Text size="xxl" weight="bold" display>Waarbenje</Text>
          <Text color={colors.textMuted}>{t('tagline')}</Text>
        </Stack>

        {!isSupabaseConfigured && (
          <Text size="sm" color={colors.warning}>
            {t('supabaseMissing')}
          </Text>
        )}

        <Stack gap="md">
          {mode === 'signup' && (
            <InputField
              label={t('yourName')}
              value={name}
              onChangeText={setName}
              placeholder={t('yourNamePlaceholder')}
              autoCapitalize="words"
              maxLength={30}
              testID="name-input"
            />
          )}
          <InputField
            label={t('email')}
            value={email}
            onChangeText={setEmail}
            placeholder={t('emailPlaceholder')}
            keyboardType="email-address"
            testID="email-input"
          />
          <InputField
            label={t('password')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            onSubmitEditing={handleSubmit}
            testID="password-input"
            error={error !== '' ? error : undefined}
          />
          {info !== '' && <Text size="sm" color={colors.accentText}>{info}</Text>}
        </Stack>

        <Stack gap="sm">
          <StyledButton
            label={mode === 'login' ? t('login') : t('signup')}
            onPress={handleSubmit}
            isLoading={isLoading}
            testID="login-button"
          />
          <StyledButton
            label={mode === 'login' ? t('toSignup') : t('toLogin')}
            onPress={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              setError('');
              setInfo('');
            }}
            variant="ghost"
            testID="toggle-mode"
          />
        </Stack>
      </Stack>
    </Screen>
  );
}

const styles = themed(() => StyleSheet.create({
  logo: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
}));
