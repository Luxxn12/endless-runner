import React, { useEffect, useRef } from 'react';
import { Animated, LayoutChangeEvent, StyleSheet, View } from 'react-native';

import type { Entity } from '@/store/useGameStore';

type RunnerStageProps = {
  height: number;
  groundY: number;
  player: { x: number; y: number; w: number; h: number };
  obstacles: Entity[];
  coins: Entity[];
  onLayout?: (event: LayoutChangeEvent) => void;
};

export const RunnerStage: React.FC<RunnerStageProps> = ({
  height,
  groundY,
  player,
  obstacles,
  coins,
  onLayout,
}) => {
  const wave = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(wave, { toValue: 1, duration: 1200, useNativeDriver: true })
    );
    animation.start();
    return () => animation.stop();
  }, [wave]);

  const stripeTranslate = wave.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -60],
  });

  return (
    <View style={[styles.stage, { height }]} onLayout={onLayout}>
      <Animated.View
        style={[
          styles.parallax,
          { transform: [{ translateX: stripeTranslate }] },
        ]}
      />
      <View style={[styles.ground, { top: groundY }]} />

      {coins.map((coin) => (
        <View
          key={coin.id}
          style={[
            styles.coin,
            {
              width: coin.w,
              height: coin.h,
              left: coin.x,
              top: coin.y,
              borderRadius: coin.w / 2,
            },
          ]}
        />
      ))}

      {obstacles.map((obstacle) => (
        <View
          key={obstacle.id}
          style={[
            styles.obstacle,
            {
              width: obstacle.w,
              height: obstacle.h,
              left: obstacle.x,
              top: obstacle.y,
            },
          ]}
        />
      ))}

      <Animated.View
        style={[
          styles.player,
          {
            width: player.w,
            height: player.h,
            left: player.x,
            top: player.y,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    backgroundColor: '#0b1021',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#1d2a4d',
    overflow: 'hidden',
  },
  parallax: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0e1c38',
    opacity: 0.5,
  },
  ground: {
    position: 'absolute',
    left: 0,
    width: '100%',
    height: 6,
    backgroundColor: '#16a34a',
    shadowColor: '#052e16',
    shadowOpacity: 0.6,
    shadowRadius: 8,
  },
  player: {
    position: 'absolute',
    backgroundColor: '#fbbf24',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#f59e0b',
  },
  obstacle: {
    position: 'absolute',
    backgroundColor: '#ef4444',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#b91c1c',
  },
  coin: {
    position: 'absolute',
    backgroundColor: '#fcd34d',
    borderWidth: 2,
    borderColor: '#f59e0b',
  },
});
