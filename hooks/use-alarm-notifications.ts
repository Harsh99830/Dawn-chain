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

  const trigger: Notifications.NotificationTriggerInput = {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour: alarm.hour,
    minute: alarm.minute,
  };

  const notifId = await Notifications.scheduleNotificationAsync({
    content: {
      title: '⏰ Dawn Chain',
      body: alarm.label || 'Time to wake up!',
      sound: true,
      data: { alarmId: alarm.id },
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
  const listenerRef = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    if (!isNative) return;
    
    listenerRef.current = Notifications.addNotificationReceivedListener((notification) => {
      const alarmId = notification.request.content.data?.alarmId as string | undefined;
      if (alarmId) {
        onAlarmFired(alarmId);
      }
    });

    return () => {
      listenerRef.current?.remove();
    };
  }, [onAlarmFired]);
}
