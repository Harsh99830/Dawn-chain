import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAlarmStore } from '@/store/alarm-store';
import { scheduleAlarmNotification } from '@/hooks/use-alarm-notifications';
import { useColorScheme } from '@/hooks/use-color-scheme';

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1); // 1-12
const MINUTES = Array.from({ length: 60 }, (_, i) => i); // 0-59

export default function AddAlarmScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const { addAlarm } = useAlarmStore();

  const [selectedHour, setSelectedHour] = useState(6);
  const [selectedMinute, setSelectedMinute] = useState(0);
  const [isPM, setIsPM] = useState(false);
  const [label, setLabel] = useState('');
  const [saving, setSaving] = useState(false);

  const bg = colorScheme === 'dark' ? '#0D0D0D' : '#F5F5F0';
  const cardBg = colorScheme === 'dark' ? '#1A1A1A' : '#FFFFFF';
  const textPrimary = colorScheme === 'dark' ? '#FFFFFF' : '#1A1A1A';
  const textSecondary = '#888';
  const accent = '#FF6B35';
  const borderColor = colorScheme === 'dark' ? '#2A2A2A' : '#E5E5E5';

  // Convert 12-hour + AM/PM to 24-hour format
  const get24Hour = () => {
    if (isPM && selectedHour !== 12) return selectedHour + 12;
    if (!isPM && selectedHour === 12) return 0;
    return selectedHour;
  };

  const formatPreview = () => {
    const m = selectedMinute.toString().padStart(2, '0');
    return `${selectedHour}:${m} ${isPM ? 'PM' : 'AM'}`;
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    const hour24 = get24Hour();
    const id = Date.now().toString();
    const newAlarm = {
      id,
      hour: hour24,
      minute: selectedMinute,
      enabled: true,
      label: label.trim() || 'Wake up',
    };
    addAlarm(newAlarm);
    await scheduleAlarmNotification(newAlarm);
    setSaving(false);
    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={[styles.backText, { color: textPrimary }]}>‹</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: textPrimary }]}>New Alarm</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Time preview */}
        <View style={styles.previewContainer}>
          <Text style={[styles.timePreview, { color: accent }]}>{formatPreview()}</Text>
          <Text style={[styles.previewLabel, { color: textSecondary }]}>Alarm time</Text>
        </View>

        {/* Hour picker */}
        <View style={[styles.section, { backgroundColor: cardBg }]}>
          <Text style={[styles.sectionLabel, { color: textSecondary }]}>Hour</Text>
          <View style={styles.pillGrid}>
            {HOURS.map((h) => (
              <Pressable
                key={h}
                onPress={() => setSelectedHour(h)}
                style={[
                  styles.pill,
                  { borderColor },
                  selectedHour === h && { backgroundColor: accent, borderColor: accent },
                ]}>
                <Text style={[styles.pillText, { color: selectedHour === h ? '#fff' : textPrimary }]}>
                  {h}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Minute picker - scrollable */}
        <View style={[styles.section, { backgroundColor: cardBg }]}>
          <Text style={[styles.sectionLabel, { color: textSecondary }]}>Minute</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.minuteScroll}>
            {MINUTES.map((m) => (
              <Pressable
                key={m}
                onPress={() => setSelectedMinute(m)}
                style={[
                  styles.minutePill,
                  { borderColor },
                  selectedMinute === m && { backgroundColor: accent, borderColor: accent },
                ]}>
                <Text style={[styles.pillText, { color: selectedMinute === m ? '#fff' : textPrimary }]}>
                  {m.toString().padStart(2, '0')}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* AM/PM picker */}
        <View style={[styles.section, { backgroundColor: cardBg }]}>
          <Text style={[styles.sectionLabel, { color: textSecondary }]}>Period</Text>
          <View style={styles.pillRow}>
            <Pressable
              onPress={() => setIsPM(false)}
              style={[
                styles.periodPill,
                { borderColor },
                !isPM && { backgroundColor: accent, borderColor: accent },
              ]}>
              <Text style={[styles.pillText, { color: !isPM ? '#fff' : textPrimary }]}>
                AM
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setIsPM(true)}
              style={[
                styles.periodPill,
                { borderColor },
                isPM && { backgroundColor: accent, borderColor: accent },
              ]}>
              <Text style={[styles.pillText, { color: isPM ? '#fff' : textPrimary }]}>
                PM
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Label */}
        <View style={[styles.section, { backgroundColor: cardBg }]}>
          <Text style={[styles.sectionLabel, { color: textSecondary }]}>Label (optional)</Text>
          <TextInput
            value={label}
            onChangeText={setLabel}
            placeholder="e.g. Morning hustle"
            placeholderTextColor={textSecondary}
            style={[styles.input, { color: textPrimary, borderColor }]}
            maxLength={40}
            returnKeyType="done"
          />
        </View>

        {/* Save */}
        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={({ pressed }) => [
            styles.saveBtn,
            { backgroundColor: accent, opacity: pressed || saving ? 0.75 : 1 },
          ]}>
          <Text style={styles.saveBtnText}>{saving ? 'Saving…' : 'Set Alarm'}</Text>
        </Pressable>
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
    paddingHorizontal: 20,
    paddingTop: 64,
    paddingBottom: 16,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 36, lineHeight: 40, marginTop: -4 },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  content: { padding: 20, gap: 16, paddingBottom: 60 },
  previewContainer: { alignItems: 'center', paddingVertical: 24 },
  timePreview: { fontSize: 64, fontWeight: '800', letterSpacing: -2 },
  previewLabel: { fontSize: 14, marginTop: 4 },
  section: { borderRadius: 16, padding: 20, gap: 14 },
  sectionLabel: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  pillRow: { flexDirection: 'row', gap: 12 },
  pillGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  minuteScroll: { flexDirection: 'row', gap: 8, paddingHorizontal: 4 },
  minutePill: {
    width: 48,
    height: 44,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    width: 56,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodPill: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: { fontSize: 16, fontWeight: '600' },
  input: {
    height: 48,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  saveBtn: {
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  saveBtnText: { fontSize: 18, fontWeight: '700', color: '#fff' },
});
