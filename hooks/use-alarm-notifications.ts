import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Alarm } from '@/store/alarm-store';

const isNative = Platform.OS !== 'web';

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

export async function requestNotificationPermissions() {
  if (!isNative) return false;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleAlarmNotification(alarm: Alarm) {
  if (!isNative) return null;
  await cancelAlarmNotification(alarm.id);

  // Calculate the next occurrence of the alarm time
  const now = new Date();
  const next = new Date();
  next.setHours(alarm.hour, alarm.minute, 0, 0);
  // If the time has already passed today, schedule for tomorrow
  if (next <= now) {
    next.setDate(next.getDate() + 1);
  }

  const trigger = Platform.OS === 'ios'
    ? {
        type: 'daily',
        hour: alarm.hour,
        minute: alarm.minute,
      }
    : {
        type: 'date',
        date: next,
      };

  const notifId = await Notifications.scheduleNotificationAsync({
    content: {
      title: '⏰ Dawn Chain',
      body: alarm.label || 'Time to wake up!',
      sound: true,
      data: { alarmId: alarm.id, hour: alarm.hour, minute: alarm.minute, label: alarm.label },
      categoryIdentifier: 'alarm',
    },
    trigger,
  });

  return notifId;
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

export function useAlarmListener(onAlarmFired: (alarmId: string) => void) {
  const listenerRef = useRef<Notifications.Subscription | null>(null);
  const responseListenerRef = useRef<Notifications.Subscription | null>(null);

  useEffect(() => {
    if (!isNative) return;
    
    // Fires when notification arrives while app is in foreground
    listenerRef.current = Notifications.addNotificationReceivedListener((notification) => {
      const alarmId = notification.request.content.data?.alarmId as string | undefined;
      if (alarmId) {
        onAlarmFired(alarmId);
      }
    });

    // Fires when user taps the notification (app was in background)
    // On Android: also re-schedule for next day since DATE trigger is one-shot
    responseListenerRef.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      const alarmId = data?.alarmId as string | undefined;
      if (alarmId) {
        if (Platform.OS === 'android') {
          const hour = data?.hour as number | undefined;
          const minute = data?.minute as number | undefined;
          const label = data?.label as string | undefined;
          if (hour !== undefined && minute !== undefined) {
            scheduleAlarmNotification({ id: alarmId, hour, minute, label: label ?? '', enabled: true });
          }
        }
        onAlarmFired(alarmId);
      }
    });

    return () => {
      listenerRef.current?.remove();
      responseListenerRef.current?.remove();
    };
  }, [onAlarmFired]);
}
