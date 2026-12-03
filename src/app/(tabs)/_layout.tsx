import { Tabs } from 'expo-router';
import React from 'react';
import { FloatingTabBar } from '../../components/FloatingTabBar';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Matches' }} />
      <Tabs.Screen name="standings" options={{ title: 'Table' }} />
      <Tabs.Screen name="favorites" options={{ title: 'Saved' }} />
    </Tabs>
  );
}
