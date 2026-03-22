import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function ExploreScreen() {
  const colorScheme = useColorScheme();
  const bg = colorScheme === 'dark' ? '#0D0D0D' : '#F5F5F0';
  const textPrimary = colorScheme === 'dark' ? '#FFFFFF' : '#1A1A1A';
  const textSecondary = '#888';
  const accent = '#FF6B35';

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.content}>
        <Text style={[styles.emoji, { color: accent }]}>🌅</Text>
        <Text style={[styles.title, { color: textPrimary }]}>Explore</Text>
        <Text style={[styles.subtitle, { color: textSecondary }]}>
          Discover new morning routines and challenges
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emoji: {
    fontSize: 60,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
});