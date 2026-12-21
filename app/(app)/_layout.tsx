import { Redirect, router, Stack } from 'expo-router';
import { useEffect } from 'react';
import { AppState, View } from 'react-native';
import { LockScreen } from '../../src/components/LockScreen';
import { Spinner } from '../../src/components/primitives/Spinner';
import { stopSharing } from '../../src/services/groupService';
import { useAuthStore } from '../../src/state/useAuthStore';
import { useGroups } from '../../src/state/GroupContext';
import { useLockStore } from '../../src/state/useLockStore';
import { useSettings, useTheme } from '../../src/state/SettingsContext';

export default function AppLayout() {
  const { isReady, user, logout } = useAuthStore();
  const { load, reset, myMemberId } = useGroups();
  const { colors } = useTheme();
  const { loaded, biometricLock } = useSettings();
  const { locked, unlock, wentToBackground, cameToForeground } = useLockStore();

  useEffect(() => {
    if (user !== null) void load(user.id);
    else reset();
  }, [user, load, reset]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') cameToForeground(Date.now());
      else wentToBackground(Date.now());
    });
    return () => subscription.remove();
  }, [wentToBackground, cameToForeground]);

  if (!isReady || !loaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <Spinner size="large" />
      </View>
    );
  }
  if (user === null) return <Redirect href="/login" />;

  if (biometricLock && locked) {
    const logoutFromLock = async () => {
      if (myMemberId !== null) await stopSharing(myMemberId).catch(() => {});
      await logout();
      router.replace('/login');
    };
    return <LockScreen name={user.name} onUnlock={unlock} onLogout={() => void logoutFromLock()} />;
  }

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
