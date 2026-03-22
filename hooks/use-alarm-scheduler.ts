import { useEffect, useRef, useCallback } from 'react';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Alarm } from '@/types/alarm';

// Configure how notifications are presented when app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleAlarmNotification(alarm: Alarm): Promise<string | null> {
  try {
    const granted = await requestNotificationPermissions();
    if (!granted) return null;

    // Cancel any existing notification for this alarm first
    await cancelAlarmNotification(alarm.id);

    const trigger: Notifications.NotificationTriggerInput = {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: alarm.hour,
      minute: alarm.minute,
    };

    const id = await Notifications.scheduleNotificationAsync({
      identifier: `alarm_${alarm.id}`,
      content: {
        title: '⏰ Wake up!',
        body: alarm.label || 'Time to rise and shine. Your morning tasks are waiting!',
        sound: Platform.OS === 'ios' ? 'default' : 'default',
        priority: Notifications.AndroidNotificationPriority.MAX,
        sticky: true,
        autoDismiss: false,
        data: { alarmId: alarm.id, type: 'alarm' },
      },
      trigger,
    });

    return id;
  } catch (e) {
    console.error('Failed to schedule alarm', e);
    return null;
  }
}

export async function cancelAlarmNotification(alarmId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(`alarm_${alarmId}`);
  } catch (e) {
    // Ignore if not found
  }
}

export function useNotificationListener(onAlarmTriggered: (alarmId: string) => void) {
  const listenerRef = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    listenerRef.current = Notifications.addNotificationReceivedListener((notification) => {
      const data = notification.request.content.data;
      if (data?.type === 'alarm' && data?.alarmId) {
        onAlarmTriggered(data.alarmId as string);
      }
    });

    // Also handle tapping the notification while app is background
    const responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      if (data?.type === 'alarm' && data?.alarmId) {
        onAlarmTriggered(data.alarmId as string);
      }
    });

    return () => {
      listenerRef.current?.remove();
      responseListener.remove();
    };
  }, [onAlarmTriggered]);
}
