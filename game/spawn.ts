import { GROUND_RATIO, BASE_OBSTACLE_SPAWN, MIN_OBSTACLE_SPAWN, BASE_COIN_SPAWN, MIN_COIN_SPAWN } from './constants';
import type { Rect } from './collision';

const MIN_OBSTACLE_GAP = 90;
const MIN_COIN_GAP = 60;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const getGroundY = (stageHeight: number) => stageHeight * GROUND_RATIO;

export const getObstacleSpawnInterval = (elapsed: number) => {
  const difficultyStep = Math.floor(elapsed / 10) * 0.08;
  return clamp(BASE_OBSTACLE_SPAWN - difficultyStep, MIN_OBSTACLE_SPAWN, BASE_OBSTACLE_SPAWN);
};

export const getCoinSpawnInterval = (elapsed: number) => {
  const difficultyStep = Math.floor(elapsed / 10) * 0.05;
  return clamp(BASE_COIN_SPAWN - difficultyStep, MIN_COIN_SPAWN, BASE_COIN_SPAWN);
};

export const createObstacle = (
  stageWidth: number,
  groundY: number,
  obstacles: Rect[]
): Rect & { id: string; passed?: boolean } => {
  const width = 36 + Math.random() * 28;
  const height = 42 + Math.random() * 34;
  const last = obstacles[obstacles.length - 1];
  const spawnX = Math.max(stageWidth + 24, last ? last.x + last.w + MIN_OBSTACLE_GAP : stageWidth + 24);
  return {
    id: Math.random().toString(36).slice(2),
    x: spawnX,
    y: groundY - height,
    w: width,
    h: height,
    passed: false,
  };
};

export const createCoin = (
  stageWidth: number,
  groundY: number,
  coins: Rect[]
): Rect & { id: string } => {
  const size = 26;
  const last = coins[coins.length - 1];
  const spawnX = Math.max(stageWidth + 12, last ? last.x + last.w + MIN_COIN_GAP : stageWidth + 12);
  const arc = Math.random() > 0.5 ? groundY - size - 18 : groundY - size - 120;
  return {
    id: Math.random().toString(36).slice(2),
    x: spawnX,
    y: arc,
    w: size,
    h: size,
  };
};
