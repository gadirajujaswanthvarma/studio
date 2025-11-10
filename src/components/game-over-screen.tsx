'use client';

import { useGameContext } from '@/contexts/game-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Medal, Trophy } from 'lucide-react';

export default function GameOverScreen() {
  const { score, highScore, startGame, setGameState } = useGameContext();

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <Card className="w-full max-w-sm text-center animate-in fade-in zoom-in-95">
        <CardHeader>
          <CardTitle className="text-4xl font-headline">Game Over</CardTitle>
          <CardDescription>You hit an obstacle!</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-around">
            <div className="flex flex-col items-center p-4 rounded-lg bg-muted">
              <Medal className="w-8 h-8 text-primary" />
              <p className="mt-2 text-muted-foreground">Score</p>
              <p className="text-3xl font-bold font-mono">{score}</p>
            </div>
            <div className="flex flex-col items-center p-4 rounded-lg bg-muted">
              <Trophy className="w-8 h-8 text-yellow-500" />
              <p className="mt-2 text-muted-foreground">High Score</p>
              <p className="text-3xl font-bold font-mono">{highScore}</p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          <Button size="lg" className="w-full" onClick={startGame}>
            Try Again
          </Button>
          <Button variant="outline" className="w-full" onClick={() => setGameState('menu')}>
            Main Menu
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
