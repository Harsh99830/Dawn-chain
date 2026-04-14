import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Alarm } from '@/store/alarm-store';

const isNative = Platform.OS !== 'web';

export const ALARM_CHANNEL_ID = 'dawn-chain-alarm-v2';

/**
 * Creates the Android notification channel for alarms.
 * Safe to call on every launch — Android ignores it when the channel already exists.
 *
 * sound: 'alarm'  (NO extension) — Android raw resource names have no extension.
 * The expo-notifications plugin copies alarm.mp3 → res/raw/alarm.
 * Passing 'alarm.mp3' builds a broken URI and the sound is silently skipped.
 */
export async function setupAlarmChannel() {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(ALARM_CHANNEL_ID, {
    name: 'Dawn Chain Alarm',
    importance: Notifications.AndroidImportance.MAX,
    sound: 'alarm',                // ← no .mp3 extension
    vibrationPattern: [0, 500, 200, 500, 200, 500],
    enableVibrate: true,
    bypassDnd: true,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    showBadge: false,
    audioAttributes: {
      usage: Notifications.AndroidAudioUsage.ALARM,
      contentType: Notifications.AndroidAudioContentType.SONIFICATION,
      flags: {
        enforceAudibility: true,   // full volume even on silent/vibrate
        requestHardwareAudioVideoSynchronization: false,
      },
    },
  });
}

export async function requestNotificationPermissions() {
  if (!isNative) return false;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleAlarmNotification(alarm: Alarm) {
  if (!isNative) return null;
  await cancelAlarmNotification(alarm.id);

  const now = new Date();
  const next = new Date();
  next.setHours(alarm.hour, alarm.minute, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);

  const trigger: Notifications.SchedulableNotificationTriggerInput =
    Platform.OS === 'ios'
      ? { channelId: ALARM_CHANNEL_ID, hour: alarm.hour, minute: alarm.minute, repeats: true }
      : { channelId: ALARM_CHANNEL_ID, date: next };

  return Notifications.scheduleNotificationAsync({
    content: {
      title: '⏰ Dawn Chain',
      body: alarm.label || 'Time to wake up!',
      sound: 'alarm.mp3',         // iOS uses full filename; Android defers to channel
      data: { alarmId: alarm.id, hour: alarm.hour, minute: alarm.minute, label: alarm.label },
      priority: 'max',
      vibrate: [0, 500, 200, 500, 200, 500],
      interruptionLevel: 'timeSensitive', // iOS: breaks through Focus/DND
    },
    trigger,
  });
}

export async function cancelAlarmNotification(alarmId: string) {
  if (!isNative) return;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const notif of scheduled) {
    if (notif.content.data?.alarmId === alarmId) {
      await Notifications.cancelScheduledNotificationAsync(notif.identifier);
    }
  }
}

/**
 * Listens for notifications that ARRIVE while the app is in the FOREGROUND.
 * Notification TAPS (background / killed) are handled in _layout.tsx instead,
 * so they fire before any screen renders.
 */
export function useAlarmListener(onAlarmFired: (alarmId: string) => void) {
  const listenerRef = useRef<Notifications.Subscription | null>(null);

  useEffect(() => {
    if (!isNative) return;

    // Fires when notification arrives while app is in FOREGROUND
    listenerRef.current = Notifications.addNotificationReceivedListener((notification) => {
      const alarmId = notification.request.content.data?.alarmId as string | undefined;
      if (alarmId) onAlarmFired(alarmId);
    });

    return () => listenerRef.current?.remove();
  }, [onAlarmFired]);
}
