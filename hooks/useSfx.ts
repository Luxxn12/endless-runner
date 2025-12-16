import { useCallback, useEffect, useRef } from 'react';
import { Audio, type AVPlaybackSource } from 'expo-av';

import { useGameStore } from '@/store/useGameStore';

type SoundRef = Audio.Sound;

const loadSound = async (source: AVPlaybackSource) => {
  const sound = new Audio.Sound();
  await sound.loadAsync(source);
  return sound;
};

export const useSfx = () => {
  const soundEnabled = useGameStore((state) => state.soundEnabled);
  const setSoundEnabled = useGameStore((state) => state.setSoundEnabled);
  const jumpRef = useRef<SoundRef | null>(null);
  const coinRef = useRef<SoundRef | null>(null);
  const gameOverRef = useRef<SoundRef | null>(null);

  useEffect(() => {
    let mounted = true;
    const setup = async () => {
      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
      const [jumpSound, coinSound, overSound] = await Promise.all([
        loadSound(require('@/assets/sfx/jump.wav')),
        loadSound(require('@/assets/sfx/coin.wav')),
        loadSound(require('@/assets/sfx/gameover.wav')),
      ]);
      if (mounted) {
        jumpRef.current = jumpSound;
        coinRef.current = coinSound;
        gameOverRef.current = overSound;
      } else {
        jumpSound.unloadAsync();
        coinSound.unloadAsync();
        overSound.unloadAsync();
      }
    };
    setup();
    return () => {
      mounted = false;
      jumpRef.current?.unloadAsync();
      coinRef.current?.unloadAsync();
      gameOverRef.current?.unloadAsync();
    };
  }, []);

  const play = useCallback(
    (sound: SoundRef | null) => {
      if (!soundEnabled || !sound) return;
      sound.replayAsync();
    },
    [soundEnabled]
  );

  return {
    soundEnabled,
    toggleSound: () => setSoundEnabled(!soundEnabled),
    setSoundEnabled,
    playJump: () => play(jumpRef.current),
    playCoin: () => play(coinRef.current),
    playGameOver: () => play(gameOverRef.current),
  };
};
