import React, { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Hud } from '@/components/Hud';
import { RunnerStage } from '@/components/RunnerStage';
import { useGameLoop } from '@/hooks/useGameLoop';
import { useSfx } from '@/hooks/useSfx';
import type { RootStackParamList } from '@/navigation/types';
import { useGameStore } from '@/store/useGameStore';

export const GameScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { playJump, playCoin, playGameOver } = useSfx();

  const {
    timeLeft,
    score,
    distance,
    speed,
    isPaused,
    soundEnabled,
    phase,
    stageHeight,
    groundY,
    playerX,
    playerY,
    playerW,
    playerH,
    obstacles,
    coins,
    startGame,
    tapJump,
    pauseGame,
    resumeGame,
    setSoundEnabled,
    setStageSize,
    updateHighScore,
  } = useGameStore((state) => state);

  const handleGameOver = useCallback(async () => {
    playGameOver();
    await updateHighScore(useGameStore.getState().score);
    navigation.replace('GameOver');
  }, [navigation, playGameOver, updateHighScore]);

  useGameLoop({
    onCoin: playCoin,
    onGameOver: handleGameOver,
  });

  useFocusEffect(
    useCallback(() => {
      startGame();
    }, [startGame])
  );

  const handleTap = () => {
    tapJump();
    playJump();
  };

  const togglePause = () => {
    if (isPaused) {
      resumeGame();
    } else {
      pauseGame();
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Run for 60s</Text>
      <Hud
        timeLeft={timeLeft}
        score={score}
        distance={distance / 10}
        speed={speed}
        isPaused={isPaused}
        soundEnabled={soundEnabled}
        onTogglePause={togglePause}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
      />

      <Pressable style={styles.stageWrapper} onPress={handleTap}>
        <RunnerStage
          height={stageHeight}
          groundY={groundY}
          player={{ x: playerX, y: playerY, w: playerW, h: playerH }}
          obstacles={obstacles}
          coins={coins}
          onLayout={(event) => {
            const { width, height } = event.nativeEvent.layout;
            setStageSize(width, height);
          }}
        />
        {phase !== 'running' && (
          <View style={styles.overlay}>
            <Text style={styles.overlayText}>Tap to jump</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1021',
    paddingTop: 30,
    paddingHorizontal: 18,
  },
  title: {
    color: '#f8fafc',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 6,
    letterSpacing: 0.4,
  },
  stageWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  overlayText: {
    color: '#cbd5e1',
    fontSize: 16,
    fontWeight: '600',
  },
});
