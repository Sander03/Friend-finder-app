import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GroupProvider } from '../src/state/GroupContext';
import { SettingsProvider, useTheme } from '../src/state/SettingsContext';
import { useAuthStore } from '../src/state/useAuthStore';

export default function RootLayout() {
  const init = useAuthStore((s) => s.init);

  useEffect(() => init(), [init]);

  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <GroupProvider>
          <ThemedStack />
        </GroupProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}

function ThemedStack() {
  const { scheme, colors } = useTheme();
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
    </>
  );
}
