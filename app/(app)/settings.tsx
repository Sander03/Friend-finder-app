import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppState, Platform, StyleSheet, Switch, View } from 'react-native';
import { goBack, IconButton } from '../../src/components/IconButton';
import { Avatar } from '../../src/components/primitives/Avatar';
import { Badge } from '../../src/components/primitives/Badge';
import { Card } from '../../src/components/primitives/Card';
import { Icon } from '../../src/components/primitives/Icon';
import { InputField } from '../../src/components/primitives/InputField';
import { Screen } from '../../src/components/primitives/Screen';
import { Stack } from '../../src/components/primitives/Stack';
import { Text } from '../../src/components/primitives/Text';
import { SegmentedControl } from '../../src/components/SegmentedControl';
import { StyledButton } from '../../src/components/StyledButton';
import { authenticate, getBiometricSupport, type BiometricSupport } from '../../src/lib/biometrics';
import { errorText } from '../../src/lib/errors';
import { getPermission, openPhoneSettings, requestPermission, type PermissionState } from '../../src/lib/location';
import { stopSharing } from '../../src/services/groupService';
import { useGroups } from '../../src/state/GroupContext';
import { useSettings, useT, type LanguageSetting, type ThemeSetting } from '../../src/state/SettingsContext';
import { useAuthStore } from '../../src/state/useAuthStore';
import { useLockStore } from '../../src/state/useLockStore';
import { colors, themed } from '../../src/theme';

export default function SettingsScreen() {
  const t = useT();
  const { user, logout, updateName } = useAuthStore();
  const { load } = useGroups();
  const { theme, language, shareLocation, biometricLock, update } = useSettings();
  const unlock = useLockStore((s) => s.unlock);

  const [name, setName] = useState(user?.name ?? '');
  const [nameError, setNameError] = useState('');
  const [nameSaved, setNameSaved] = useState(false);
  const [savingName, setSavingName] = useState(false);
  const [permission, setPermission] = useState<PermissionState>('unknown');
  const [loggingOut, setLoggingOut] = useState(false);
  const [biometrics, setBiometrics] = useState<BiometricSupport>({ available: false, enrolled: false, kind: null });

  useFocusEffect(
    useCallback(() => {
      const refresh = () => {
        getPermission().then(setPermission).catch(() => {});
        void getBiometricSupport().then(setBiometrics);
      };
      refresh();
      const appState = AppState.addEventListener('change', (state) => {
        if (state === 'active') refresh();
      });
      return () => appState.remove();
    }, []),
  );

  const handleSaveName = async () => {
    if (user === null) return;
    setNameSaved(false);
    if (name.trim() === '') {
      setNameError(t('nameEmpty'));
      return;
    }
    setNameError('');
    setSavingName(true);
    try {
      await updateName(name);
      await load(user.id);
      setNameSaved(true);
    } catch (e) {
      setNameError(errorText(e));
    } finally {
      setSavingName(false);
    }
  };

  const handlePermission = async () => {
    if (permission === 'denied') openPhoneSettings();
    else setPermission(await requestPermission());
  };

  const handleBiometricLock = async (enable: boolean) => {
    if (!enable) {
      update({ biometricLock: false });
      return;
    }
    if (!(await authenticate(t('biometricConfirm'), t('cancel')))) return;
    unlock();
    update({ biometricLock: true });
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    if (user !== null) await stopSharing(user.id).catch(() => {});
    await logout();
    router.replace('/login');
  };

  const canUseBiometrics = biometrics.available && biometrics.enrolled;
  const biometricName =
    biometrics.kind === 'face' ? t('biometricFace') : biometrics.kind === 'fingerprint' ? t('biometricFingerprint') : t('biometricGeneric');
  const biometricHint = !biometrics.available
    ? t('biometricUnavailable')
    : !biometrics.enrolled
      ? t('biometricNotEnrolled')
      : t('biometricLockText');

  const permissionLabel =
    permission === 'granted' ? t('permissionGranted') : permission === 'denied' ? t('permissionDenied') : t('permissionUnknown');

  return (
    <Screen padding="md">
      <Stack gap="lg">
        <View style={styles.top}>
          <IconButton icon="chevron-back" label={t('back')} onPress={() => goBack('/')} testID="back-button" />
          <Text size="xl" weight="bold" display>{t('settings')}</Text>
        </View>

        <Stack gap="sm">
          <SectionTitle>{t('profile')}</SectionTitle>
          <Card>
            <Stack padding="md" gap="md">
              <View style={styles.profile}>
                <Avatar name={user?.name} size="lg" />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text size="lg" weight="bold" display>{user?.name}</Text>
                  <Text size="sm" color={colors.textMuted} numberOfLines={1}>{user?.email}</Text>
                </View>
              </View>
              <InputField
                label={t('yourName')}
                value={name}
                onChangeText={(value) => {
                  setName(value);
                  setNameSaved(false);
                }}
                autoCapitalize="words"
                maxLength={30}
                onSubmitEditing={handleSaveName}
                error={nameError !== '' ? nameError : undefined}
                testID="profile-name"
              />
              <Text size="sm" color={colors.textMuted}>{t('profileHint')}</Text>
              <StyledButton
                label={nameSaved ? t('saved') : t('save')}
                icon={nameSaved ? 'checkmark' : 'save-outline'}
                variant="secondary"
                onPress={() => void handleSaveName()}
                isLoading={savingName}
                disabled={name.trim() === (user?.name ?? '')}
                testID="save-profile"
              />
            </Stack>
          </Card>
        </Stack>

        <Stack gap="sm">
          <SectionTitle>{t('appearance')}</SectionTitle>
          <Card>
            <Stack padding="md" gap="md">
              <Stack gap="sm">
                <Text weight="medium">{t('theme')}</Text>
                <SegmentedControl<ThemeSetting>
                  value={theme}
                  onChange={(value) => update({ theme: value })}
                  options={[
                    { value: 'system', label: t('followPhone') },
                    { value: 'light', label: t('light') },
                    { value: 'dark', label: t('dark') },
                  ]}
                  testID="setting-theme"
                />
              </Stack>
              <Stack gap="sm">
                <Text weight="medium">{t('language')}</Text>
                <SegmentedControl<LanguageSetting>
                  value={language}
                  onChange={(value) => update({ language: value })}
                  options={[
                    { value: 'system', label: t('followPhone') },
                    { value: 'nl', label: t('dutch') },
                    { value: 'en', label: t('english') },
                  ]}
                  testID="setting-language"
                />
              </Stack>
            </Stack>
          </Card>
        </Stack>

        <Stack gap="sm">
          <SectionTitle>{t('location')}</SectionTitle>
          <Card>
            <View style={styles.row}>
              <Icon name="navigate-outline" size={22} color={colors.accentText} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text weight="medium">{t('shareWithGroup')}</Text>
                <Text size="sm" color={colors.textMuted}>{t('shareWithGroupText')}</Text>
              </View>
              <Switch
                value={shareLocation}
                onValueChange={(value) => update({ shareLocation: value })}
                accessibilityLabel={t('shareWithGroup')}
                trackColor={{ false: colors.borderStrong, true: colors.accent }}
                thumbColor={Platform.OS === 'android' ? colors.surface : undefined}
                testID="setting-share-location"
              />
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Icon name="locate-outline" size={22} color={colors.accentText} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text weight="medium">{t('locationAccess')}</Text>
                <Badge
                  label={permissionLabel}
                  variant={permission === 'granted' ? 'success' : permission === 'denied' ? 'error' : 'default'}
                />
              </View>
              {permission !== 'granted' && (permission !== 'denied' || Platform.OS !== 'web') && (
                <StyledButton
                  label={permission === 'denied' ? t('openPhoneSettings') : t('allowAccess')}
                  variant="ghost"
                  onPress={() => void handlePermission()}
                  testID="location-permission"
                />
              )}
            </View>
          </Card>
        </Stack>

        <Stack gap="sm">
          <SectionTitle>{t('security')}</SectionTitle>
          <Card>
            <View style={styles.row}>
              <Icon name="finger-print" size={22} color={colors.accentText} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text weight="medium">{t('biometricLock', { method: biometricName })}</Text>
                <Text size="sm" color={colors.textMuted}>{biometricHint}</Text>
              </View>
              <Switch
                value={biometricLock}
                onValueChange={(value) => void handleBiometricLock(value)}
                disabled={!canUseBiometrics && !biometricLock}
                accessibilityLabel={t('biometricLock', { method: biometricName })}
                trackColor={{ false: colors.borderStrong, true: colors.accent }}
                thumbColor={Platform.OS === 'android' ? colors.surface : undefined}
                testID="setting-biometric-lock"
              />
            </View>
          </Card>
        </Stack>

        <Stack gap="sm">
          <SectionTitle>{t('privacy')}</SectionTitle>
          <Card>
            <Stack padding="md" gap="sm">
              <InfoLine icon="people-outline" text={t('privacyMembers')} />
              <InfoLine icon="time-outline" text={t('privacyExpires')} />
              <InfoLine icon="pause-outline" text={t('privacyPause')} />
            </Stack>
          </Card>
        </Stack>

        <Stack gap="sm">
          <SectionTitle>{t('about')}</SectionTitle>
          <Card>
            <Stack padding="md" gap="sm">
              <Text size="sm" color={colors.textMuted}>{t('tagline')}</Text>
              <Text size="sm" color={colors.textMuted}>{t('version', { version: Constants.expoConfig?.version ?? '1.0.0' })}</Text>
            </Stack>
          </Card>
        </Stack>

        <StyledButton
          label={t('logout')}
          variant="secondary"
          icon="log-out-outline"
          onPress={() => void handleLogout()}
          isLoading={loggingOut}
          testID="logout-button"
        />
      </Stack>
    </Screen>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <View style={{ paddingHorizontal: 4 }}>
      <Text size="sm" weight="medium" color={colors.label}>{children}</Text>
    </View>
  );
}

function InfoLine({ icon, text }: { icon: React.ComponentProps<typeof Icon>['name']; text: string }) {
  return (
    <View style={styles.info}>
      <Icon name={icon} size={18} color={colors.textMuted} />
      <View style={{ flex: 1 }}>
        <Text size="sm">{text}</Text>
      </View>
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  divider: { height: 1, backgroundColor: colors.border, marginHorizontal: 16 },
  info: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
}));
