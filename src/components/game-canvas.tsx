'use client';

import { useEffect, useRef } from 'react';
import type { GameEngine } from '@/lib/game/engine';
import { useGameContext } from '@/contexts/game-context';
import { useGameControls } from '@/hooks/use-game-controls';

export default function GameCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const { 
    setScore, 
    endGame, 
    gameState, 
    levelParams, 
    startGame, 
    character,
  } = useGameContext();

  // Initialize and dispose of the game engine
  useEffect(() => {
    const initializeEngine = async () => {
      if (mountRef.current && !engineRef.current) {
        const { GameEngine } = await import('@/lib/game/engine');
        engineRef.current = new GameEngine({
          container: mountRef.current,
          onScoreUpdate: setScore,
          onGameOver: (finalScore) => {
            endGame(finalScore);
          },
        });
      }
    };
    initializeEngine();

    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, [setScore, endGame]);

  // Synchronize React game state with the game engine
  useEffect(() => {
    if (!engineRef.current) return;

    if (gameState === 'playing' && levelParams) {
      engineRef.current.start(levelParams);
    } else {
      engineRef.current.stop();
    }
  }, [gameState, levelParams]);

  // Update character appearance
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.updateCharacter(character);
    }
  }, [character]);
  
  // Handle user input
  useGameControls((action) => {
    if (gameState === 'menu' || gameState === 'gameOver') {
      if (action === 'jump') {
         startGame();
      }
    } else if (gameState === 'playing') {
      engineRef.current?.onInput(action);
    }
  });


  return (
    <div
      ref={mountRef}
      className="absolute inset-0 z-0"
      aria-label="Game Canvas"
    />
  );
}
