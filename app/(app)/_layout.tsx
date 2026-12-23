import { Redirect, router, Stack } from 'expo-router';
import { useEffect } from 'react';
import { AppState, View } from 'react-native';
import { LockScreen } from '../../src/components/LockScreen';
import { Spinner } from '../../src/components/primitives/Spinner';
import { isExpired } from '../../src/lib/geo';
import { stopSharing } from '../../src/services/groupService';
import { useAuthStore } from '../../src/state/useAuthStore';
import { useGroups } from '../../src/state/GroupContext';
import { useLockStore } from '../../src/state/useLockStore';
import { useSettings, useTheme } from '../../src/state/SettingsContext';

const CHECK_EXPIRY_EVERY_MS = 15_000;
const RETRY_STOP_SHARING_MS = 15_000;

export default function AppLayout() {
  const { isReady, user, logout } = useAuthStore();
  const { load, reset, group } = useGroups();
  const { colors } = useTheme();
  const { loaded, biometricLock, shareLocation } = useSettings();
  const { locked, unlock, wentToBackground, cameToForeground } = useLockStore();

  const userId = user?.id ?? null;
  const isLocked = biometricLock && locked;
  const endsAt = group?.endsAt ?? null;

  useEffect(() => {
    if (userId !== null) void load(userId);
    else reset();
  }, [userId, load, reset]);

  useEffect(() => {
    if (userId === null || !loaded || shareLocation) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = () => {
      stopSharing(userId).catch(() => {
        if (!cancelled) timer = setTimeout(stop, RETRY_STOP_SHARING_MS);
      });
    };
    stop();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [userId, loaded, shareLocation]);

  useEffect(() => {
    if (userId === null || endsAt === null || isLocked) return;
    const timer = setInterval(() => {
      if (!isExpired(endsAt)) return;
      router.dismissTo('/');
      void load(userId);
    }, CHECK_EXPIRY_EVERY_MS);
    return () => clearInterval(timer);
  }, [userId, endsAt, isLocked, load]);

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

  if (isLocked) {
    const logoutFromLock = async () => {
      await stopSharing(user.id).catch(() => {});
      await logout();
      router.replace('/login');
    };
    return <LockScreen name={user.name} onUnlock={unlock} onLogout={() => void logoutFromLock()} />;
  }

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
