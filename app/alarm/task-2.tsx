import React, { useState, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

const TASK_SECONDS = 10 * 60; // 10 minutes

export default function Task2Screen() {
  const router = useRouter();
  const [done, setDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TASK_SECONDS);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const doneRef = useRef(false);

  // Keep doneRef in sync so interval callback sees latest value
  useEffect(() => {
    doneRef.current = done;
  }, [done]);

  // Auto-start countdown on mount
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      if (doneRef.current) {
        clearInterval(intervalRef.current!);
        return;
      }
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // If time runs out without marking done, ring the alarm again
  useEffect(() => {
    if (timeLeft === 0 && !done) {
      router.replace('/alarm/ringing');
    }
  }, [timeLeft, done]);

  const handleMarkDone = () => {
    setDone(true);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const handleNext = () => {
    if (!done) return;
    router.replace('/alarm/task-3');
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const isUrgent = timeLeft <= 60 && !done;
  const timerColor = done ? '#22C55E' : isUrgent ? '#FF3B30' : '#FF6B35';

  return (
    <View style={styles.container}>
      {/* Progress dots */}
      <View style={styles.progress}>
        <View style={[styles.dot, styles.dotDone]} />
        <View style={[styles.dot, styles.dotActive]} />
        <View style={styles.dot} />
      </View>

      {/* Countdown timer */}
      <View style={[styles.timerBanner, { borderColor: timerColor + '40', backgroundColor: timerColor + '12' }]}>
        <Text style={[styles.timerBannerText, { color: timerColor }]}>
          {done ? '✓  Done — timer stopped' : `⏱  ${formatTime(timeLeft)} remaining`}
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.taskNumber}>Task 2 of 3</Text>
        <Text style={styles.taskIcon}>🪥</Text>
        <Text style={styles.taskTitle}>Fresh up!</Text>
        <Text style={styles.taskDesc}>
          Wash your face and brush your teeth. Start the day feeling clean and fresh.
        </Text>

        {/* Check-off card */}
        <View style={styles.checkList}>
          <CheckItem label="Wash face" />
          <CheckItem label="Brush teeth" />
          <CheckItem label="Use mouthwash (optional)" optional />
        </View>

        <Pressable
          onPress={handleMarkDone}
          style={({ pressed }) => [
            styles.doneToggle,
            done && styles.doneToggleActive,
            { opacity: pressed ? 0.85 : 1 },
          ]}>
          <Text style={[styles.doneToggleText, done && styles.doneToggleTextActive]}>
            {done ? '✓  Done!' : 'Mark as done'}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleNext}
          style={({ pressed }) => [
            styles.nextBtn,
            { backgroundColor: done ? '#FF6B35' : '#222', opacity: pressed ? 0.85 : 1 },
          ]}>
          <Text style={[styles.nextBtnText, !done && { color: '#555' }]}>
            Next Task →
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function CheckItem({ label, optional }: { label: string; optional?: boolean }) {
  const [checked, setChecked] = useState(false);
  return (
    <Pressable
      onPress={() => setChecked((v) => !v)}
      style={({ pressed }) => [styles.checkItem, { opacity: pressed ? 0.75 : 1 }]}>
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked && <Text style={styles.checkmark}>✓</Text>}
      </View>
      <Text style={[styles.checkLabel, checked && styles.checkLabelDone]}>
        {label}
        {optional && <Text style={styles.optionalTag}> (optional)</Text>}
      </Text>
    </Pressable>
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
    marginBottom: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#333',
  },
  dotActive: {
    backgroundColor: '#FF6B35',
    width: 24,
  },
  dotDone: {
    backgroundColor: '#FF6B3560',
  },
  timerBanner: {
    marginHorizontal: 28,
    marginBottom: 16,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  timerBannerText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    alignItems: 'center',
    gap: 16,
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
  checkList: {
    width: '100%',
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    padding: 6,
    gap: 2,
    marginTop: 8,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF6B35',
  },
  checkmark: { color: '#fff', fontSize: 13, fontWeight: '800' },
  checkLabel: { color: '#CCC', fontSize: 16, fontWeight: '500' },
  checkLabelDone: { color: '#555', textDecorationLine: 'line-through' },
  optionalTag: { color: '#555', fontSize: 13, fontWeight: '400' },
  doneToggle: {
    width: '100%',
    height: 52,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneToggleActive: {
    borderColor: '#FF6B35',
    backgroundColor: '#FF6B3515',
  },
  doneToggleText: {
    color: '#555',
    fontSize: 16,
    fontWeight: '700',
  },
  doneToggleTextActive: {
    color: '#FF6B35',
  },
  nextBtn: {
    width: '100%',
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
});
