'use client';

import { useGameContext } from '@/contexts/game-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';

export default function MainMenu() {
  const { startGame, difficulty, setDifficulty, setGameState } = useGameContext();
  const logo = PlaceHolderImages.find(img => img.id === 'game-logo');

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <Card className="w-full max-w-sm text-center animate-in fade-in zoom-in-95">
        <CardHeader>
          {logo && (
            <div className="flex justify-center mb-4">
               <Image
                src={logo.imageUrl}
                alt={logo.description}
                width={400}
                height={200}
                className="rounded-lg object-cover"
                data-ai-hint={logo.imageHint}
              />
            </div>
          )}
          <CardTitle className="text-5xl font-headline tracking-tighter">Infinite Escape</CardTitle>
          <CardDescription>Swipe to survive. How far can you run?</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid w-full items-center gap-2">
            <Label htmlFor="difficulty" className="text-left">Difficulty</Label>
            <Select value={difficulty} onValueChange={(value) => setDifficulty(value as 'easy' | 'medium' | 'hard')}>
              <SelectTrigger id="difficulty">
                <SelectValue placeholder="Select difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="text-sm text-muted-foreground pt-4">
            <p><span className="font-bold">Controls:</span></p>
            <p>Swipe or Arrow Keys to Move</p>
            <p>Swipe Up or Up Arrow to Jump</p>
            <p>Swipe Down or Down Arrow to Slide</p>
            <p className="mt-2">Press <span className="p-1 font-mono rounded bg-muted">Jump</span> to start!</p>
          </div>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          <Button size="lg" className="w-full" onClick={startGame}>
            Start Game
          </Button>
          <Button variant="secondary" className="w-full" onClick={() => setGameState('customizing')}>
            Customize Character
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
