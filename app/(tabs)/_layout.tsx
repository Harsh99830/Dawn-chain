import { Tabs } from 'expo-router';
import React from 'react';
import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#FF6B35',
        tabBarInactiveTintColor: colorScheme === 'dark' ? '#555' : '#999',
        tabBarStyle: {
          backgroundColor: colorScheme === 'dark' ? '#111' : '#FAFAF8',
          borderTopColor: colorScheme === 'dark' ? '#222' : '#E5E5E5',
        },
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Alarms',
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="alarm.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}