import { Stack } from 'expo-router';
import React from 'react';

export default function AlarmLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_bottom',
      }}>
      <Stack.Screen name="add" />
      <Stack.Screen name="ringing" />
      <Stack.Screen name="task-1" />
      <Stack.Screen name="task-2" />
      <Stack.Screen name="task-3" />
      <Stack.Screen name="done" />
    </Stack>
  );
}