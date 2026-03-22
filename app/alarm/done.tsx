import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAlarmStore } from '@/store/alarm-store';

export default function DoneScreen() {
  const router = useRouter();
  const { setActiveAlarm } = useAlarmStore();
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleHome = () => {
    setActiveAlarm(null);
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <Text style={styles.trophy}>🏆</Text>
        <Text style={styles.title}>Morning complete!</Text>
        <Text style={styles.subtitle}>
          You crushed your morning routine. The day is yours.
        </Text>

        <View style={styles.taskSummary}>
          <SummaryRow emoji="🛏️" label="Blanket folded" />
          <SummaryRow emoji="🪥" label="Freshened up" />
          <SummaryRow emoji="🚿" label="Bath done" />
        </View>

        <Text style={styles.quote}>
          "Win the morning, win the day."
        </Text>

        <Pressable
          onPress={handleHome}
          style={({ pressed }) => [
            styles.homeBtn,
            { opacity: pressed ? 0.85 : 1 },
          ]}>
          <Text style={styles.homeBtnText}>Back to Home</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

function SummaryRow({ emoji, label }: { emoji: string; label: string }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryEmoji}>{emoji}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryCheck}>✓</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  content: {
    alignItems: 'center',
    gap: 16,
    width: '100%',
  },
  trophy: { fontSize: 72 },
  title: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: '#888',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  taskSummary: {
    width: '100%',
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    padding: 8,
    gap: 2,
    marginTop: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  summaryEmoji: { fontSize: 22 },
  summaryLabel: { flex: 1, color: '#CCC', fontSize: 16, fontWeight: '500' },
  summaryCheck: { color: '#22C55E', fontSize: 16, fontWeight: '800' },
  quote: {
    color: '#FF6B35',
    fontSize: 15,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 4,
  },
  homeBtn: {
    width: '100%',
    height: 56,
    borderRadius: 16,
    backgroundColor: '#FF6B35',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  homeBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
});
