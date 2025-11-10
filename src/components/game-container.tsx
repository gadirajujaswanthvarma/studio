'use client';

import { GameStateProvider } from '@/contexts/game-context';
import GameUI from '@/components/game-ui';
import GameCanvas from '@/components/game-canvas';
import { Suspense } from 'react';
import { Skeleton } from './ui/skeleton';

export default function GameContainer() {
  return (
    <GameStateProvider>
      <GameUI />
      <Suspense fallback={<Skeleton className="w-full h-full" />}>
        <GameCanvas />
      </Suspense>
    </GameStateProvider>
  );
}
