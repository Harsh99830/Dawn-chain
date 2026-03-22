import React, { useCallback, useEffect, useRef } from 'react';
import {
  Alert,
  AppState,
  AppStateStatus,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAlarmStore } from '@/store/alarm-store';
import {
  cancelAlarmNotification,
  requestNotificationPermissions,
  scheduleAlarmNotification,
  useAlarmListener,
} from '@/hooks/use-alarm-notifications';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function HomeScreen() {
  const { alarms, toggleAlarm, deleteAlarm, setActiveAlarm } = useAlarmStore();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const appState = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    requestNotificationPermissions();
  }, []);

  const checkAlarms = useCallback(() => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    for (const alarm of alarms) {
      if (alarm.enabled && alarm.hour === currentHour && alarm.minute === currentMinute) {
        setActiveAlarm(alarm.id);
        router.push('/alarm/ringing');
        break;
      }
    }
  }, [alarms, setActiveAlarm, router]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (appState.current.match(/inactive|background/) && nextState === 'active') {
        checkAlarms();
      }
      appState.current = nextState;
    });
    return () => sub.remove();
  }, [checkAlarms]);

  const handleAlarmFired = useCallback(
    (alarmId: string) => {
      setActiveAlarm(alarmId);
      router.push('/alarm/ringing');
    },
    [router, setActiveAlarm]
  );
  useAlarmListener(handleAlarmFired);

  const handleToggle = async (id: string) => {
    const alarm = alarms.find((a) => a.id === id);
    if (!alarm) return;
    toggleAlarm(id);
    if (!alarm.enabled) {
      await scheduleAlarmNotification({ ...alarm, enabled: true });
    } else {
      await cancelAlarmNotification(id);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete alarm', 'Remove this alarm?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await cancelAlarmNotification(id);
          deleteAlarm(id);
        },
      },
    ]);
  };

  const formatTime = (hour: number, minute: number) => {
    const h = hour % 12 || 12;
    const m = minute.toString().padStart(2, '0');
    return `${h}:${m} AM`;
  };

  const bg = colorScheme === 'dark' ? '#0D0D0D' : '#F5F5F0';
  const cardBg = colorScheme === 'dark' ? '#1A1A1A' : '#FFFFFF';
  const textPrimary = colorScheme === 'dark' ? '#FFFFFF' : '#1A1A1A';
  const textSecondary = '#888';
  const accent = '#FF6B35';

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.appName, { color: accent }]}>Dawn Chain</Text>
          <Text style={[styles.tagline, { color: textSecondary }]}>
            Wake up with purpose
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            console.log('Navigating to /alarm/add');
            router.push('/alarm/add');
          }}
          activeOpacity={0.8}
          style={[styles.addBtn, { backgroundColor: accent }]}
          accessibilityLabel="Add new alarm">
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Alarm list */}
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {alarms.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🌅</Text>
            <Text style={[styles.emptyTitle, { color: textPrimary }]}>No alarms yet</Text>
            <Text style={[styles.emptyText, { color: textSecondary }]}>
              Tap the + button to add your first wake-up alarm
            </Text>
          </View>
        ) : (
          <>
            {alarms.map((alarm) => (
              <Pressable
                key={alarm.id}
                onLongPress={() => handleDelete(alarm.id)}
                delayLongPress={500}
                style={({ pressed }) => [
                  styles.card,
                  { backgroundColor: cardBg, opacity: pressed ? 0.82 : 1 },
                  !alarm.enabled && styles.cardDisabled,
                ]}>
                <View style={styles.cardLeft}>
                  <Text
                    style={[
                      styles.cardTime,
                      { color: alarm.enabled ? accent : textSecondary },
                    ]}>
                    {formatTime(alarm.hour, alarm.minute)}
                  </Text>
                  <Text style={[styles.cardLabel, { color: textSecondary }]}>
                    {alarm.label}
                  </Text>
                </View>
                <Switch
                  value={alarm.enabled}
                  onValueChange={() => handleToggle(alarm.id)}
                  trackColor={{ false: '#2A2A2A', true: accent + '55' }}
                  thumbColor={alarm.enabled ? accent : '#555'}
                  ios_backgroundColor="#2A2A2A"
                />
              </Pressable>
            ))}
            <Text style={[styles.hint, { color: textSecondary }]}>
              Long-press an alarm to delete it
            </Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 72,
    paddingBottom: 28,
  },
  appName: { fontSize: 34, fontWeight: '800', letterSpacing: -0.5 },
  tagline: { fontSize: 14, marginTop: 2 },
  addBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '300',
    lineHeight: 36,
    marginTop: -2,
  },
  list: { paddingHorizontal: 24, paddingBottom: 48 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderRadius: 18,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  cardDisabled: { opacity: 0.45 },
  cardLeft: { gap: 4 },
  cardTime: { fontSize: 38, fontWeight: '700', letterSpacing: -1 },
  cardLabel: { fontSize: 14 },
  empty: {
    alignItems: 'center',
    marginTop: 80,
    gap: 12,
    paddingHorizontal: 20,
  },
  emptyEmoji: { fontSize: 60 },
  emptyTitle: { fontSize: 22, fontWeight: '700' },
  emptyText: { fontSize: 15, textAlign: 'center', lineHeight: 22, maxWidth: 260 },
  hint: { textAlign: 'center', fontSize: 12, marginTop: 8 },
});
