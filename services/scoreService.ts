import AsyncStorage from '@react-native-async-storage/async-storage';

const HIGH_SCORE_KEY = 'ENDLESS_RUNNER_HIGH_SCORE';

export const loadHighScore = async (): Promise<number> => {
  const raw = await AsyncStorage.getItem(HIGH_SCORE_KEY);
  if (!raw) return 0;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const persistHighScore = async (score: number) => {
  try {
    await AsyncStorage.setItem(HIGH_SCORE_KEY, String(score));
  } catch {
    // ignore persistence errors
  }
};
