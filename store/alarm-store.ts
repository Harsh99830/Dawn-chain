import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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
const asyncStorageAdapter = {
  getItem: async (name: string) => {
    const value = await AsyncStorage.getItem(name);
    return value ?? null;
  },
  setItem: async (name: string, value: string) => {
    await AsyncStorage.setItem(name, value);
  },
  removeItem: async (name: string) => {
    await AsyncStorage.removeItem(name);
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
      name: 'dawn-chain-alarms',
      storage: asyncStorageAdapter,
      // Only persist alarms, not runtime activeAlarmId
      partialize: (state) => ({ alarms: state.alarms }),
    }
  )
);
