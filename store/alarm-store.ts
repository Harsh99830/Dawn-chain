import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Clear corrupted storage on load (one-time fix)
const STORAGE_KEY = 'dawn-chain-alarms';
if (typeof window !== 'undefined') {
  AsyncStorage.getItem(STORAGE_KEY).then((value) => {
    if (value) {
      try {
        JSON.parse(value);
      } catch {
        console.log('Clearing corrupted storage data');
        AsyncStorage.removeItem(STORAGE_KEY);
      }
    }
  });
}

export type Alarm = {
  id: string;
  hour: number;
  minute: number;
  enabled: boolean;
  label: string;
};

type AlarmStore = {
  alarms: Alarm[];
  activeAlarmId: string | null;
  addAlarm: (alarm: Alarm) => void;
  toggleAlarm: (id: string) => void;
  deleteAlarm: (id: string) => void;
  setActiveAlarm: (id: string | null) => void;
};

// AsyncStorage-compatible storage adapter for Zustand v4 persist middleware
// Guards SSR (Expo web static pass) where window/localStorage is not yet available
const asyncStorageAdapter = {
  getItem: async (name: string) => {
    if (typeof window === 'undefined') return null;
    try {
      const value = await AsyncStorage.getItem(name);
      return value ? JSON.parse(value) : null;
    } catch (e) {
      console.error('Failed to get item from AsyncStorage:', e);
      await AsyncStorage.removeItem(name).catch(() => {});
      return null;
    }
  },
  setItem: async (name: string, value: unknown) => {
    if (typeof window === 'undefined') return;
    try {
      await AsyncStorage.setItem(name, JSON.stringify(value));
    } catch (e) {
      console.error('Failed to set item in AsyncStorage:', e);
    }
  },
  removeItem: async (name: string) => {
    if (typeof window === 'undefined') return;
    try {
      await AsyncStorage.removeItem(name);
    } catch (e) {
      console.error('Failed to remove item from AsyncStorage:', e);
    }
  },
};

export const useAlarmStore = create<AlarmStore>()(
  persist(
    (set) => ({
      alarms: [],
      activeAlarmId: null,

      addAlarm: (alarm) =>
        set((state) => ({
          alarms: [...state.alarms, alarm],
        })),

      toggleAlarm: (id) =>
        set((state) => ({
          alarms: state.alarms.map((a) =>
            a.id === id ? { ...a, enabled: !a.enabled } : a
          ),
        })),

      deleteAlarm: (id) =>
        set((state) => ({
          alarms: state.alarms.filter((a) => a.id !== id),
        })),

      setActiveAlarm: (id) => set({ activeAlarmId: id }),
    }),
    {
      name: STORAGE_KEY,
      storage: asyncStorageAdapter,
      // Only persist alarms — activeAlarmId is runtime-only and must never
      // be saved, otherwise a killed app leaves it stuck as non-null and
      // the duplicate-ring guard blocks all future alarms from firing.
      partialize: (state) => ({ alarms: state.alarms }),
    }
  )
);
