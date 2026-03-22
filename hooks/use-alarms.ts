import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback } from 'react';
import { Alarm } from '@/types/alarm';

const STORAGE_KEY = 'dawn_chain_alarms';

export function useAlarms() {
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAlarms();
  }, []);

  const loadAlarms = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setAlarms(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load alarms', e);
    } finally {
      setLoading(false);
    }
  };

  const saveAlarms = async (updated: Alarm[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setAlarms(updated);
    } catch (e) {
      console.error('Failed to save alarms', e);
    }
  };

  const addAlarm = useCallback(
    async (alarm: Omit<Alarm, 'id'>) => {
      const newAlarm: Alarm = {
        ...alarm,
        id: Date.now().toString(),
      };
      await saveAlarms([...alarms, newAlarm]);
    },
    [alarms]
  );

  const toggleAlarm = useCallback(
    async (id: string) => {
      const updated = alarms.map((a) =>
        a.id === id ? { ...a, enabled: !a.enabled } : a
      );
      await saveAlarms(updated);
    },
    [alarms]
  );

  const deleteAlarm = useCallback(
    async (id: string) => {
      const updated = alarms.filter((a) => a.id !== id);
      await saveAlarms(updated);
    },
    [alarms]
  );

  return { alarms, loading, addAlarm, toggleAlarm, deleteAlarm };
}
