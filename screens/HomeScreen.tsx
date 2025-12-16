import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/navigation/types';
import { useGameStore } from '@/store/useGameStore';

export const HomeScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const highScore = useGameStore((state) => state.highScore);
  const soundEnabled = useGameStore((state) => state.soundEnabled);
  const setSoundEnabled = useGameStore((state) => state.setSoundEnabled);
  const resetGame = useGameStore((state) => state.resetGame);

  const handleStart = () => {
    resetGame();
    navigation.navigate('Game');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Endless Runner</Text>
      <Text style={styles.subtitle}>60s timed run. Tap to jump over obstacles.</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>High Score</Text>
        <Text style={styles.cardValue}>{highScore}</Text>
      </View>

      <Pressable style={styles.primary} onPress={handleStart}>
        <Text style={styles.primaryLabel}>Start Run</Text>
      </Pressable>

      <Pressable
        style={[styles.secondary, !soundEnabled && styles.secondaryActive]}
        onPress={() => setSoundEnabled(!soundEnabled)}>
        <Text style={styles.secondaryLabel}>{soundEnabled ? 'Sound: On' : 'Sound: Off'}</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1021',
    paddingHorizontal: 24,
    paddingTop: 80,
    gap: 20,
  },
  title: {
    color: '#f8fafc',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  subtitle: {
    color: '#cbd5e1',
    fontSize: 16,
    lineHeight: 22,
  },
  card: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  cardLabel: {
    color: '#94a3b8',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  cardValue: {
    color: '#facc15',
    fontSize: 28,
    fontWeight: '800',
    marginTop: 4,
  },
  primary: {
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryLabel: {
    color: '#e2e8f0',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  secondary: {
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  secondaryActive: {
    borderColor: '#f59e0b',
    backgroundColor: '#111827',
  },
  secondaryLabel: {
    color: '#e2e8f0',
    fontSize: 15,
    fontWeight: '700',
  },
});
