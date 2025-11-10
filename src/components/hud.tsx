'use client';

import { useGameContext } from '@/contexts/game-context';
import { Button } from './ui/button';
import { Pause } from 'lucide-react';

export default function Hud() {
  const { score, setGameState } = useGameContext();

  return (
    <div className="absolute inset-x-0 top-0 z-10 p-4 text-center pointer-events-none">
      <p className="text-6xl font-black text-primary-foreground font-headline" style={{ WebkitTextStroke: '2px hsl(var(--primary))' }}>
        {score}
      </p>
      {/* Pause button can be added here if needed */}
      {/* <Button variant="ghost" size="icon" className="absolute top-4 right-4 pointer-events-auto" onClick={() => {}}>
        <Pause />
      </Button> */}
    </div>
  );
}
