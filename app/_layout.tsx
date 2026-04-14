import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAlarmStore } from '@/store/alarm-store';
import { scheduleAlarmNotification, setupAlarmChannel } from '@/hooks/use-alarm-notifications';

const isNative = Platform.OS !== 'web';

// Show alert + play sound when a notification arrives while app is in foreground
if (isNative) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const handledNotifId = useRef<string | null>(null);

  useEffect(() => {
    if (!isNative) return;

    // iOS lock-screen action button
    Notifications.setNotificationCategoryAsync('alarm', [
      { identifier: 'stop', buttonTitle: "I'm Awake", options: { opensAppToForeground: true } },
    ]);

    // ─── Set up alarm channel once on every launch ───────────────────────────
    setupAlarmChannel();

    // ─── Handle notification TAP (background AND killed-app state) ───────────
    // This listener is registered at the ROOT of the app — before any screen
    // renders — so it reliably catches the initial tap even on a cold start.
    // expo-notifications buffers the initial response and delivers it here.
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const notifId = response.notification.request.identifier;
      if (handledNotifId.current === notifId) return; // prevent double-fire
      handledNotifId.current = notifId;

      const data = response.notification.request.content.data;
      const alarmId = data?.alarmId as string | undefined;
      if (!alarmId) return;

      // Android one-shot trigger: re-schedule for the next day after firing
      if (Platform.OS === 'android') {
        const hour   = data?.hour   as number | undefined;
        const minute = data?.minute as number | undefined;
        const label  = (data?.label  as string | undefined) ?? '';
        if (hour !== undefined && minute !== undefined) {
          scheduleAlarmNotification({ id: alarmId, hour, minute, label, enabled: true });
        }
      }

      // Only navigate if not already ringing
      const { activeAlarmId, setActiveAlarm } = useAlarmStore.getState();
      if (!activeAlarmId) {
        setActiveAlarm(alarmId);
        // Small delay so the navigator is fully mounted before we push
        setTimeout(() => router.push('/alarm/ringing'), 300);
      }
    });

    return () => sub.remove();
  }, []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="alarm" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      </Stack>
      <StatusBar style="light" />
    </ThemeProvider>
  );
}
