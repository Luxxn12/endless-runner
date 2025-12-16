import 'react-native-gesture-handler';

import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { RootNavigator } from './navigation/RootNavigator';
import { useGameStore } from './store/useGameStore';

export default function App() {
  const hydrateHighScore = useGameStore((state) => state.hydrateHighScore);

  useEffect(() => {
    hydrateHighScore();
  }, [hydrateHighScore]);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <RootNavigator />
    </SafeAreaProvider>
  );
}
