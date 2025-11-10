'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { generateLevelParameters, type LevelParametersOutput } from '@/ai/flows/ai-generated-level-parameters';
import { useToast } from '@/hooks/use-toast';

type GameState = 'menu' | 'playing' | 'gameOver' | 'customizing' | 'loading';
type Difficulty = 'easy' | 'medium' | 'hard';

interface GameContextProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  score: number;
  setScore: (score: number) => void;
  highScore: number;
  difficulty: Difficulty;
  setDifficulty: (difficulty: Difficulty) => void;
  character: string;
  setCharacter: (character: string) => void;
  levelParams: LevelParametersOutput | null;
  startGame: () => void;
  endGame: (finalScore: number) => void;
}

const GameContext = createContext<GameContextProps | undefined>(undefined);

export function GameStateProvider({ children }: { children: ReactNode }) {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useLocalStorage<number>('infinite-escape-hs', 0);
  const [difficulty, setDifficulty] = useLocalStorage<Difficulty>('infinite-escape-diff', 'easy');
  const [character, setCharacter] = useLocalStorage<string>('infinite-escape-char', 'default');
  const [levelParams, setLevelParams] = useState<LevelParametersOutput | null>(null);
  const { toast } = useToast();

  const startGame = useCallback(async () => {
    setGameState('loading');
    setScore(0);
    try {
      const params = await generateLevelParameters({ gameDifficulty: difficulty });
      setLevelParams(params);
      setGameState('playing');
    } catch (error) {
      console.error("Failed to generate level parameters:", error);
      toast({
        title: "AI Error",
        description: "Could not generate level. Using default settings.",
        variant: 'destructive'
      });
      // Fallback to default parameters
      setLevelParams({
        turnFrequency: 0.2,
        obstacleDensity: 0.3,
        coinDensity: 0.5,
        trackLength: 100
      });
      setGameState('playing');
    }
  }, [difficulty, toast]);

  const endGame = useCallback((finalScore: number) => {
    if (finalScore > highScore) {
      setHighScore(finalScore);
    }
    setGameState('gameOver');
  }, [highScore, setHighScore]);

  const value = {
    gameState,
    setGameState,
    score,
    setScore,
    highScore,
    difficulty,
    setDifficulty,
    character,
    setCharacter,
    levelParams,
    startGame,
    endGame,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGameContext() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGameContext must be used within a GameStateProvider');
  }
  return context;
}
