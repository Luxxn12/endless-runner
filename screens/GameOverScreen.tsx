import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/navigation/types';
import { useGameStore } from '@/store/useGameStore';

export const GameOverScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const score = useGameStore((state) => state.score);
  const distance = useGameStore((state) => state.distance);
  const highScore = useGameStore((state) => state.highScore);
  const resetGame = useGameStore((state) => state.resetGame);

  const goHome = () => {
    resetGame();
    navigation.navigate('Home');
  };

  const retry = () => {
    resetGame();
    navigation.replace('Game');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Time's up!</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Score</Text>
        <Text style={styles.value}>{score}</Text>
        <Text style={styles.small}>Distance: {Math.floor(distance / 10)} m</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>High Score</Text>
        <Text style={[styles.value, { color: '#fbbf24' }]}>{highScore}</Text>
      </View>

      <Pressable style={styles.primary} onPress={retry}>
        <Text style={styles.primaryLabel}>Try Again</Text>
      </Pressable>
      <Pressable style={styles.secondary} onPress={goHome}>
        <Text style={styles.secondaryLabel}>Back Home</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1021',
    paddingHorizontal: 24,
    paddingTop: 90,
    gap: 18,
  },
  title: {
    color: '#f8fafc',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  card: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  label: {
    color: '#94a3b8',
    fontSize: 12,
    letterSpacing: 0.3,
  },
  value: {
    color: '#e2e8f0',
    fontSize: 32,
    fontWeight: '900',
  },
  small: {
    color: '#94a3b8',
    marginTop: 6,
  },
  primary: {
    backgroundColor: '#22c55e',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryLabel: {
    color: '#0b1021',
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
  secondaryLabel: {
    color: '#e2e8f0',
    fontSize: 16,
    fontWeight: '700',
  },
});
