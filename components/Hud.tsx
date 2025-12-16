import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type HudProps = {
  timeLeft: number;
  score: number;
  distance: number;
  speed: number;
  isPaused: boolean;
  soundEnabled: boolean;
  onTogglePause: () => void;
  onToggleSound: () => void;
};

const formatTime = (value: number) => Math.max(0, value).toFixed(1);

export const Hud: React.FC<HudProps> = ({
  timeLeft,
  score,
  distance,
  speed,
  isPaused,
  soundEnabled,
  onTogglePause,
  onToggleSound,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Stat label="Time" value={`${formatTime(timeLeft)}s`} />
        <Stat label="Score" value={score.toFixed(0)} />
        <Stat label="Dist" value={`${Math.floor(distance)}m`} />
        <Stat label="Speed" value={`${Math.round(speed)}px/s`} />
      </View>
      <View style={styles.row}>
        <Pressable style={[styles.button, isPaused && styles.buttonActive]} onPress={onTogglePause}>
          <Text style={styles.buttonLabel}>{isPaused ? 'Resume' : 'Pause'}</Text>
        </Pressable>
        <Pressable
          style={[styles.button, !soundEnabled && styles.buttonActive]}
          onPress={onToggleSound}>
          <Text style={styles.buttonLabel}>{soundEnabled ? 'Sound On' : 'Sound Off'}</Text>
        </Pressable>
      </View>
    </View>
  );
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.statBox}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  statBox: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    minWidth: 70,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  statLabel: {
    color: '#cbd5e1',
    fontSize: 12,
    letterSpacing: 0.4,
  },
  statValue: {
    color: '#e2e8f0',
    fontSize: 14,
    fontWeight: '700',
  },
  button: {
    flex: 1,
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonActive: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#2563eb',
  },
  buttonLabel: {
    color: '#e2e8f0',
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
