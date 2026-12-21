import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { authenticate } from '../lib/biometrics';
import { useT } from '../state/SettingsContext';
import { colors, themed } from '../theme';
import { Icon } from './primitives/Icon';
import { Screen } from './primitives/Screen';
import { Stack } from './primitives/Stack';
import { Text } from './primitives/Text';
import { StyledButton } from './StyledButton';

interface LockScreenProps {
  name: string;
  onUnlock: () => void;
  onLogout: () => void;
}

export function LockScreen({ name, onUnlock, onLogout }: LockScreenProps) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const tryUnlock = useCallback(async () => {
    setBusy(true);
    setFailed(false);
    const ok = await authenticate(t('unlockPrompt'), t('cancel'));
    setBusy(false);
    if (ok) onUnlock();
    else setFailed(true);
  }, [onUnlock, t]);

  useEffect(() => {
    void tryUnlock();
  }, [tryUnlock]);

  return (
    <Screen scrollable={false} padding="lg">
      <View style={styles.center} testID="lock-screen">
        <View style={styles.icon}>
          <Icon name="finger-print" size={44} color={colors.accentText} />
        </View>
        <Stack gap="sm">
          <Text size="xl" weight="bold" align="center" display>{t('lockTitle')}</Text>
          <Text align="center" color={colors.textMuted}>{t('lockText', { name })}</Text>
          {failed && <Text align="center" color={colors.danger}>{t('unlockFailed')}</Text>}
        </Stack>
      </View>
      <Stack gap="sm">
        <StyledButton label={t('unlock')} icon="lock-open-outline" onPress={() => void tryUnlock()} isLoading={busy} testID="unlock-button" />
        <StyledButton label={t('lockUsePassword')} variant="ghost" onPress={onLogout} testID="lock-logout" />
      </Stack>
    </Screen>
  );
}

const styles = themed(() => StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
  icon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
}));
