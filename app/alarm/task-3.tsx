import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

const TOTAL_SECONDS = 30 * 60;

export default function Task3Screen() {
  const router = useRouter();
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [timerExpired, setTimerExpired] = useState(false);

  // Refs so interval callbacks always see latest values without stale closures
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const doneRef = useRef(false);
  const expiredRef = useRef(false);

  const shakeAnim = useRef(new Animated.Value(0)).current;

  // Keep doneRef in sync
  useEffect(() => {
    doneRef.current = done;
  }, [done]);

  // Block hardware back on Android until done
  useFocusEffect(
    useCallback(() => {
      const onBack = () => {
        if (!doneRef.current) {
          triggerShake();
          return true;
        }
        return false;
      };
      BackHandler.addEventListener('hardwareBackPress', onBack);
      return () => BackHandler.removeEventListener('hardwareBackPress', onBack);
    }, [])
  );

  // Start interval when user taps "Start Timer"
  useEffect(() => {
    if (!started) return;

    intervalRef.current = setInterval(() => {
      // If already marked done, stop immediately
      if (doneRef.current) {
        clearInterval(intervalRef.current!);
        return;
      }

      setSecondsLeft((prev) => {
        const next = prev - 1;

        if (next <= 0) {
          // Stop the interval and mark expired — done outside setter
          clearInterval(intervalRef.current!);
          expiredRef.current = true;
          return 0;
        }

        return next;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [started]);

  // Separately watch for expiry flag and flush it into React state
  // This avoids calling setState inside another setState updater
  useEffect(() => {
    if (secondsLeft === 0 && started && !done && !timerExpired) {
      setTimerExpired(true);
    }
  }, [secondsLeft, started, done, timerExpired]);

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 12, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -12, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 40, useNativeDriver: true }),
    ]).start();
  };

  const handleStart = () => {
    setStarted(true);
  };

  const handleMarkDone = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    doneRef.current = true;
    setDone(true);
  };

  const handleFinish = () => {
    router.replace('/alarm/done');
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const timerColor = done
    ? '#22C55E'
    : timerExpired
    ? '#FF3B30'
    : secondsLeft < 120
    ? '#FFCC00'
    : '#FF6B35';

  return (
    <View style={styles.container}>
      {/* Progress dots */}
      <View style={styles.progress}>
        <View style={[styles.dot, styles.dotDone]} />
        <View style={[styles.dot, styles.dotDone]} />
        <View style={[styles.dot, styles.dotActive]} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}>

        <Text style={styles.taskNumber}>Task 3 of 3</Text>
        <Text style={styles.taskIcon}>🚿</Text>
        <Text style={styles.taskTitle}>Time to bath!</Text>
        <Text style={styles.taskDesc}>
          {done
            ? 'Bath done! Tap below to finish your morning.'
            : timerExpired
            ? "Time's up! Finish up and mark done when ready."
            : started
            ? 'Timer running — mark done when you finish.'
            : 'You have 30 minutes. Tap Start when you step in.'}
        </Text>

        {/* Timer circle */}
        <View style={styles.timerContainer}>
          <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
            <View style={styles.timerCircle}>
              <View style={[styles.ringTrack, { borderColor: timerColor + '30' }]} />
              <View style={styles.timerCenter}>
                <Text style={[styles.timerText, { color: timerColor }]}>
                  {started ? formatTime(secondsLeft) : '30:00'}
                </Text>
                <Text style={[styles.timerLabel, { color: timerColor + '99' }]}>
                  {done ? 'DONE ✓' : timerExpired ? 'TIME UP' : started ? 'remaining' : 'minutes'}
                </Text>
              </View>
            </View>
          </Animated.View>
        </View>

        {/* Expired banner */}
        {timerExpired && !done && (
          <View style={styles.expiredBanner}>
            <Text style={styles.expiredText}>
              ⚠️  Timer expired — mark done to continue
            </Text>
          </View>
        )}

        {/* Lock hint */}
        {!done && (
          <Text style={styles.lockedHint}>🔒 Screen locked until you finish</Text>
        )}

        {/* Buttons — mutually exclusive states */}
        {!started && !done && (
          <Pressable
            onPress={handleStart}
            style={({ pressed }) => [
              styles.btn,
              { backgroundColor: '#FF6B35', opacity: pressed ? 0.85 : 1 },
            ]}>
            <Text style={styles.btnText}>▶  Start Timer</Text>
          </Pressable>
        )}

        {started && !done && (
          <Pressable
            onPress={handleMarkDone}
            style={({ pressed }) => [
              styles.btn,
              { backgroundColor: timerExpired ? '#FF6B35' : '#FF6B35', opacity: pressed ? 0.85 : 1 },
            ]}>
            <Text style={styles.btnText}>✓  I'm done bathing</Text>
          </Pressable>
        )}

        {done && (
          <Pressable
            onPress={handleFinish}
            style={({ pressed }) => [
              styles.btn,
              { backgroundColor: '#22C55E', opacity: pressed ? 0.85 : 1 },
            ]}>
            <Text style={styles.btnText}>Finish Morning Routine 🎉</Text>
          </Pressable>
        )}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
    paddingTop: 60,
  },
  progress: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 32,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2A2A2A',
  },
  dotActive: {
    backgroundColor: '#FF6B35',
    width: 24,
  },
  dotDone: {
    backgroundColor: '#FF6B3560',
  },
  content: {
    paddingHorizontal: 28,
    alignItems: 'center',
    gap: 16,
    paddingBottom: 40,
  },
  taskNumber: {
    color: '#FF6B3590',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  taskIcon: { fontSize: 56 },
  taskTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  taskDesc: {
    color: '#888',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  timerContainer: {
    marginVertical: 4,
  },
  timerCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringTrack: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 8,
  },
  timerCenter: {
    alignItems: 'center',
    gap: 6,
  },
  timerText: {
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: -2,
  },
  timerLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  expiredBanner: {
    backgroundColor: '#FF3B3018',
    borderWidth: 1,
    borderColor: '#FF3B3050',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
    width: '100%',
  },
  expiredText: {
    color: '#FF3B30',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
    lineHeight: 20,
  },
  lockedHint: {
    color: '#3A3A3A',
    fontSize: 13,
    textAlign: 'center',
  },
  btn: {
    width: '100%',
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  btnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
});
