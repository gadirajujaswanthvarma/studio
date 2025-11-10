'use client';

import { useGameContext } from '@/contexts/game-context';
import MainMenu from './main-menu';
import Hud from './hud';
import GameOverScreen from './game-over-screen';
import CustomizationMenu from './customization-menu';

export default function GameUI() {
  const { gameState } = useGameContext();

  return (
    <>
      {gameState === 'menu' && <MainMenu />}
      {gameState === 'playing' && <Hud />}
      {gameState === 'gameOver' && <GameOverScreen />}
      {gameState === 'customizing' && <CustomizationMenu />}
    </>
  );
}
