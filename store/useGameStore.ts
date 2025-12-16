import { Dimensions } from 'react-native';
import { create } from 'zustand';

import {
  BASE_SPEED,
  DISTANCE_PER_POINT,
  GAME_DURATION,
  GRAVITY,
  JUMP_VELOCITY,
  PLAYER_HEIGHT,
  PLAYER_WIDTH,
  PLAYER_X_RATIO,
  SCORE_COIN,
  SCORE_OBSTACLE_PASS,
  SPEED_STEP,
  SPEED_STEP_INTERVAL,
} from '@/game/constants';
import type { Rect } from '@/game/collision';
import { isAabbCollide } from '@/game/collision';
import { getGroundY } from '@/game/spawn';
import { loadHighScore, persistHighScore } from '@/services/scoreService';

type GamePhase = 'idle' | 'running' | 'gameover';

export type Entity = Rect & { id: string; passed?: boolean };

export type TickResult = {
  coinCollected: boolean;
  obstacleHit: boolean;
  timeUp: boolean;
};

type GameState = {
  phase: GamePhase;
  isPaused: boolean;
  timeLeft: number;
  elapsed: number;
  score: number;
  distance: number;
  distanceCarry: number;
  speed: number;
  playerX: number;
  playerY: number;
  playerVy: number;
  playerW: number;
  playerH: number;
  groundY: number;
  stageWidth: number;
  stageHeight: number;
  obstacles: Entity[];
  coins: Entity[];
  soundEnabled: boolean;
  highScore: number;
  hydrated: boolean;
  startGame: () => void;
  resetGame: () => void;
  tick: (dt: number) => TickResult;
  tapJump: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  addObstacle: (obstacle: Entity) => void;
  addCoin: (coin: Entity) => void;
  setStageSize: (width: number, height: number) => void;
  setSoundEnabled: (enabled: boolean) => void;
  hydrateHighScore: () => Promise<void>;
  updateHighScore: (score: number) => Promise<void>;
};

const windowMetrics = Dimensions.get('window');
const defaultStageHeight = windowMetrics.height * 0.6;
const defaultGround = getGroundY(defaultStageHeight);
const defaultPlayerX = windowMetrics.width * PLAYER_X_RATIO;

export const useGameStore = create<GameState>((set, get) => ({
  phase: 'idle',
  isPaused: false,
  timeLeft: GAME_DURATION,
  elapsed: 0,
  score: 0,
  distance: 0,
  distanceCarry: 0,
  speed: BASE_SPEED,
  playerX: defaultPlayerX,
  playerY: defaultGround - PLAYER_HEIGHT,
  playerVy: 0,
  playerW: PLAYER_WIDTH,
  playerH: PLAYER_HEIGHT,
  groundY: defaultGround,
  stageWidth: windowMetrics.width,
  stageHeight: defaultStageHeight,
  obstacles: [],
  coins: [],
  soundEnabled: true,
  highScore: 0,
  hydrated: false,
  setStageSize: (width, height) =>
    set((state) => {
      const groundY = getGroundY(height);
      const floor = groundY - state.playerH;
      const playerY = Math.min(state.playerY, floor);
      return {
        ...state,
        stageWidth: width,
        stageHeight: height,
        groundY,
        playerX: width * PLAYER_X_RATIO,
        playerY,
      };
    }),
  startGame: () =>
    set((state) => {
      const ground = state.groundY;
      return {
        ...state,
        phase: 'running',
        isPaused: false,
        timeLeft: GAME_DURATION,
        elapsed: 0,
        score: 0,
        distance: 0,
        distanceCarry: 0,
        speed: BASE_SPEED,
        playerY: ground - state.playerH,
        playerVy: 0,
        obstacles: [],
        coins: [],
      };
    }),
  resetGame: () =>
    set((state) => ({
      ...state,
      phase: 'idle',
      isPaused: false,
      timeLeft: GAME_DURATION,
      elapsed: 0,
      score: 0,
      distance: 0,
      distanceCarry: 0,
      speed: BASE_SPEED,
      playerY: state.groundY - state.playerH,
      playerVy: 0,
      obstacles: [],
      coins: [],
    })),
  tick: (dt: number) => {
    const events: TickResult = { coinCollected: false, obstacleHit: false, timeUp: false };
    set((state) => {
      if (state.phase !== 'running' || state.isPaused) {
        return state;
      }

      let timeLeft = Math.max(0, state.timeLeft - dt);
      const elapsed = state.elapsed + dt;
      const speed = BASE_SPEED + Math.floor(elapsed / SPEED_STEP_INTERVAL) * SPEED_STEP;

      let playerVy = state.playerVy + GRAVITY * dt;
      let playerY = state.playerY + playerVy * dt;
      const floor = state.groundY - state.playerH;
      if (playerY >= floor) {
        playerY = floor;
        playerVy = 0;
      }

      const deltaDistance = speed * dt;
      const distance = state.distance + deltaDistance;
      const distanceBucket = state.distanceCarry + deltaDistance;
      const distanceScore = Math.floor(distanceBucket / DISTANCE_PER_POINT);
      const distanceCarry = distanceBucket % DISTANCE_PER_POINT;
      let score = state.score + distanceScore;

      const playerRect: Rect = {
        x: state.playerX,
        y: playerY,
        w: state.playerW,
        h: state.playerH,
      };

      const obstacles: Entity[] = [];
      for (const obstacle of state.obstacles) {
        const x = obstacle.x - speed * dt;
        if (x + obstacle.w <= 0) continue;
        const passed = obstacle.passed || playerRect.x > x + obstacle.w;
        if (!obstacle.passed && passed) {
          score += SCORE_OBSTACLE_PASS;
        }
        const nextObstacle = { ...obstacle, x, passed };
        if (isAabbCollide(playerRect, nextObstacle)) {
          events.obstacleHit = true;
        }
        obstacles.push(nextObstacle);
      }

      const coins: Entity[] = [];
      for (const coin of state.coins) {
        const x = coin.x - speed * dt;
        if (x + coin.w <= 0) continue;
        const nextCoin = { ...coin, x };
        if (isAabbCollide(playerRect, nextCoin)) {
          events.coinCollected = true;
          score += SCORE_COIN;
          continue;
        }
        coins.push(nextCoin);
      }

      let phase: GamePhase = state.phase;
      if (events.obstacleHit) {
        phase = 'gameover';
        timeLeft = 0;
      } else if (timeLeft <= 0) {
        phase = 'gameover';
        timeLeft = 0;
        events.timeUp = true;
      }

      return {
        ...state,
        timeLeft,
        elapsed,
        speed,
        playerVy,
        playerY,
        distance,
        distanceCarry,
        score: Math.floor(score),
        obstacles,
        coins,
        phase,
      };
    });
    return events;
  },
  tapJump: () =>
    set((state) => {
      if (state.phase !== 'running' || state.isPaused) return state;
      const floor = state.groundY - state.playerH;
      if (Math.abs(state.playerY - floor) < 0.5) {
        return { ...state, playerVy: JUMP_VELOCITY };
      }
      return state;
    }),
  pauseGame: () => set((state) => ({ ...state, isPaused: true })),
  resumeGame: () => set((state) => ({ ...state, isPaused: false })),
  addObstacle: (obstacle) =>
    set((state) => {
      if (state.phase !== 'running' || state.isPaused) return state;
      return { ...state, obstacles: [...state.obstacles, obstacle] };
    }),
  addCoin: (coin) =>
    set((state) => {
      if (state.phase !== 'running' || state.isPaused) return state;
      return { ...state, coins: [...state.coins, coin] };
    }),
  setSoundEnabled: (enabled: boolean) => set((state) => ({ ...state, soundEnabled: enabled })),
  hydrateHighScore: async () => {
    const value = await loadHighScore();
    set((state) => ({ ...state, highScore: value, hydrated: true }));
  },
  updateHighScore: async (score: number) => {
    const current = get().highScore;
    if (score > current) {
      set((state) => ({ ...state, highScore: score }));
      await persistHighScore(score);
    }
  },
}));
