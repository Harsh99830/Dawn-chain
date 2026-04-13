import React, { useState, useEffect, useRef } from 'react';
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';

const TASK_SECONDS = 60;

export default function Task1Screen() {
  const router = useRouter();
  const [photo, setPhoto] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(TASK_SECONDS);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const photoRef = useRef<string | null>(null);

  // Keep photoRef in sync so interval callback sees latest value
  useEffect(() => {
    photoRef.current = photo;
  }, [photo]);

  // Auto-start countdown on mount
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      if (photoRef.current) {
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

  // If time runs out without a photo, ring the alarm again
  useEffect(() => {
    if (timeLeft === 0 && !photo) {
      router.replace('/alarm/ringing');
    }
  }, [timeLeft, photo]);

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Camera needed', 'Please allow camera access to complete this task.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: false,
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setPhoto(result.assets[0].uri);
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
  };

  const handleNext = () => {
    if (!photo) {
      Alert.alert('Take a photo first', 'Please take a photo of your folded blanket to continue.');
      return;
    }
    router.replace('/alarm/task-2');
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const isUrgent = timeLeft <= 15 && !photo;
  const timerColor = photo ? '#22C55E' : isUrgent ? '#FF3B30' : '#FF6B35';

  return (
    <View style={styles.container}>
      {/* Progress dots */}
      <View style={styles.progress}>
        <View style={[styles.dot, styles.dotActive]} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </View>

      {/* Countdown timer */}
      <View style={[styles.timerBanner, { borderColor: timerColor + '40', backgroundColor: timerColor + '12' }]}>
        <Text style={[styles.timerBannerText, { color: timerColor }]}>
          {photo ? '✓  Photo taken — timer stopped' : `⏱  ${formatTime(timeLeft)} remaining`}
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.taskNumber}>Task 1 of 3</Text>
        <Text style={styles.taskIcon}>🛏️</Text>
        <Text style={styles.taskTitle}>Fold your blanket</Text>
        <Text style={styles.taskDesc}>
          Get out of bed, fold your blanket neatly, then take a photo to confirm.
        </Text>

        {/* Photo area */}
        <Pressable
          onPress={handleTakePhoto}
          style={({ pressed }) => [
            styles.photoBox,
            photo ? styles.photoBoxFilled : styles.photoBoxEmpty,
            { opacity: pressed ? 0.85 : 1 },
          ]}>
          {photo ? (
            <Image source={{ uri: photo }} style={styles.photoPreview} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.cameraIcon}>📷</Text>
              <Text style={styles.photoHint}>Tap to take photo</Text>
            </View>
          )}
        </Pressable>

        {photo && (
          <Pressable onPress={handleTakePhoto} style={styles.retakeBtn}>
            <Text style={styles.retakeBtnText}>↺  Retake photo</Text>
          </Pressable>
        )}

        <Pressable
          onPress={handleNext}
          style={({ pressed }) => [
            styles.nextBtn,
            { backgroundColor: photo ? '#FF6B35' : '#2A2A2A', opacity: pressed ? 0.85 : 1 },
          ]}>
          <Text style={[styles.nextBtnText, !photo && { color: '#555' }]}>
            {photo ? 'Next Task →' : 'Take photo to continue'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D', paddingTop: 60 },
  progress: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2A2A2A' },
  dotActive: { backgroundColor: '#FF6B35', width: 24 },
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
  content: { flex: 1, paddingHorizontal: 28, alignItems: 'center', gap: 14 },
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
  taskDesc: { color: '#888', fontSize: 15, textAlign: 'center', lineHeight: 22 },
  photoBox: {
    width: '100%',
    height: 200,
    borderRadius: 20,
    overflow: 'hidden',
    marginTop: 8,
  },
  photoBoxEmpty: {
    borderWidth: 2,
    borderColor: '#FF6B3540',
    borderStyle: 'dashed',
  },
  photoBoxFilled: { borderWidth: 0 },
  photoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  cameraIcon: { fontSize: 40 },
  photoHint: { color: '#FF6B3580', fontSize: 15, fontWeight: '500' },
  photoPreview: { width: '100%', height: '100%' },
  retakeBtn: { flexDirection: 'row', alignItems: 'center' },
  retakeBtnText: { color: '#FF6B35', fontSize: 14, fontWeight: '600' },
  nextBtn: {
    width: '100%',
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  nextBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
