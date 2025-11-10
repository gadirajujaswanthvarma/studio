import type { LevelParametersOutput } from "@/ai/flows/ai-generated-level-parameters";

export interface GameOptions {
  container: HTMLElement;
  onScoreUpdate: (score: number) => void;
  onGameOver: (finalScore: number) => void;
}

export type GameState = 'playing' | 'stopped' | 'gameOver';

export type PlayerAction = 'jump' | 'slide' | 'left' | 'right';

export type LevelParameters = LevelParametersOutput;
