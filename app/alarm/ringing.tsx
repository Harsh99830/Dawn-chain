import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAlarmStore } from '@/store/alarm-store';
import { Audio } from 'expo-av';

export default function RingingScreen() {
  const router = useRouter();
  const { alarms, activeAlarmId } = useAlarmStore();
  const alarm = alarms.find((a) => a.id === activeAlarmId);
  const sound = useRef<Audio.Sound | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const ring1 = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // --- Animations ---
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.12, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,    duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();

    const ringLoop = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, { toValue: 1, duration: 1800, easing: Easing.out(Easing.ease), useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      );
    ringLoop(ring1, 0).start();
    ringLoop(ring2, 900).start();

    // --- Vibration ---
    if (Platform.OS !== 'web') {
      Vibration.vibrate([0, 600, 300, 600, 300, 600], true);
    }

    // --- Audio ---
    let mounted = true;
    const startAudio = async () => {
      if (Platform.OS === 'web') return;
      try {
        // Set audio mode BEFORE creating the sound:
        // playsInSilentModeIOS  → plays even when iOS ringer switch is off
        // staysActiveInBackground → keeps playing when screen locks
        // shouldDuckAndroid → don't lower volume when other audio plays
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
          shouldDuckAndroid: false,
        });
        if (!mounted) return;
        const { sound: s } = await Audio.Sound.createAsync(
          require('@/assets/sounds/alarm.mp3'),
          { shouldPlay: true, isLooping: true, volume: 1.0 }
        );
        if (!mounted) {
          await s.unloadAsync();
          return;
        }
        sound.current = s;
      } catch (e) {
        console.error('Alarm sound failed to play:', e);
      }
    };
    startAudio();

    return () => {
      mounted = false;
      if (Platform.OS !== 'web') Vibration.cancel();
      sound.current?.stopAsync().then(() => sound.current?.unloadAsync()).catch(() => {});
      sound.current = null;
    };
  }, []);

  const handleStop = async () => {
    if (Platform.OS !== 'web') Vibration.cancel();
    try {
      await sound.current?.stopAsync();
      await sound.current?.unloadAsync();
    } catch (_) {}
    sound.current = null;
    router.replace('/alarm/task-1');
  };

  const formatTime = () => {
    const hour = alarm?.hour ?? new Date().getHours();
    const h = hour % 12 || 12;
    const m = (alarm?.minute ?? new Date().getMinutes()).toString().padStart(2, '0');
    const period = hour < 12 ? 'AM' : 'PM';
    return `${h}:${m} ${period}`;
  };

  const makeRingStyle = (anim: Animated.Value) => ({
    transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 2.6] }) }],
    opacity: anim.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.6, 0.3, 0] }),
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.ring, makeRingStyle(ring1)]} />
      <Animated.View style={[styles.ring, makeRingStyle(ring2)]} />
      <View style={styles.inner}>
        <Text style={styles.wakeLabel}>WAKE UP</Text>
        <Text style={styles.timeText}>{formatTime()}</Text>
        {alarm?.label ? <Text style={styles.alarmLabel}>{alarm.label}</Text> : null}
        <Animated.Text style={[styles.clockEmoji, { transform: [{ scale: pulseAnim }] }]}>⏰</Animated.Text>
        <Pressable
          onPress={handleStop}
          style={({ pressed }) => [styles.stopBtn, { opacity: pressed ? 0.75 : 1 }]}>
          <Text style={styles.stopBtnText}>Stop · I'm Awake</Text>
        </Pressable>
        <Text style={styles.hintText}>Morning tasks begin after you stop</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: '#070400', alignItems: 'center', justifyContent: 'center' },
  ring:       { position: 'absolute', width: 220, height: 220, borderRadius: 110, borderWidth: 2, borderColor: '#FF6B35' },
  inner:      { alignItems: 'center', gap: 10, paddingHorizontal: 36, zIndex: 10 },
  wakeLabel:  { color: '#FF6B3566', fontSize: 13, fontWeight: '700', letterSpacing: 3 },
  timeText:   { color: '#FF6B35', fontSize: 76, fontWeight: '800', letterSpacing: -2, lineHeight: 82 },
  alarmLabel: { color: '#ffffff70', fontSize: 17, fontWeight: '500' },
  clockEmoji: { fontSize: 80, marginVertical: 12 },
  stopBtn:    { backgroundColor: '#FF6B35', paddingHorizontal: 44, paddingVertical: 18, borderRadius: 100, marginTop: 8 },
  stopBtnText:{ color: '#fff', fontSize: 20, fontWeight: '800' },
  hintText:   { color: '#ffffff28', fontSize: 13, textAlign: 'center', marginTop: 6 },
});
