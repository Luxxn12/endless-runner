import { useEffect } from 'react';

import { createCoin, createObstacle, getCoinSpawnInterval, getObstacleSpawnInterval } from '@/game/spawn';
import { useGameStore } from '@/store/useGameStore';

type GameLoopOptions = {
  onCoin?: () => void;
  onGameOver?: () => void;
};

export const useGameLoop = ({ onCoin, onGameOver }: GameLoopOptions = {}) => {
  const phase = useGameStore((state) => state.phase);
  const tick = useGameStore((state) => state.tick);
  const addObstacle = useGameStore((state) => state.addObstacle);
  const addCoin = useGameStore((state) => state.addCoin);

  useEffect(() => {
    if (phase !== 'running') return;

    let frame: number;
    let lastTimestamp = 0;
    let obstacleTimer = getObstacleSpawnInterval(useGameStore.getState().elapsed);
    let coinTimer = getCoinSpawnInterval(useGameStore.getState().elapsed);

    const loop = (timestamp: number) => {
      if (!lastTimestamp) lastTimestamp = timestamp;
      const dt = (timestamp - lastTimestamp) / 1000;
      lastTimestamp = timestamp;

      const state = useGameStore.getState();
      if (!state.isPaused && state.phase === 'running') {
        const events = tick(dt);
        if (events.coinCollected) {
          onCoin?.();
        }
        if (events.obstacleHit || events.timeUp) {
          onGameOver?.();
        }

        obstacleTimer -= dt;
        coinTimer -= dt;

        const nextState = useGameStore.getState();
        if (obstacleTimer <= 0 && nextState.stageWidth > 0) {
          addObstacle(createObstacle(nextState.stageWidth, nextState.groundY, nextState.obstacles));
          obstacleTimer = getObstacleSpawnInterval(nextState.elapsed);
        }
        if (coinTimer <= 0 && nextState.stageWidth > 0) {
          addCoin(createCoin(nextState.stageWidth, nextState.groundY, nextState.coins));
          coinTimer = getCoinSpawnInterval(nextState.elapsed);
        }
      }

      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [phase, tick, addObstacle, addCoin, onCoin, onGameOver]);
};
