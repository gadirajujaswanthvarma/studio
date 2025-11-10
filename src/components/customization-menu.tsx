'use client';

import { useGameContext } from '@/contexts/game-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ArrowLeft } from 'lucide-react';
import { CHARACTER_COLORS } from '@/lib/game/constants';


export default function CustomizationMenu() {
  const { character, setCharacter, setGameState } = useGameContext();

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <Card className="w-full max-w-sm animate-in fade-in zoom-in-95">
        <CardHeader>
          <CardTitle className="text-4xl font-headline">Customize</CardTitle>
          <CardDescription>Choose your runner's color.</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup value={character} onValueChange={(value) => setCharacter(value)} className="grid grid-cols-3 gap-4">
             {Object.entries(CHARACTER_COLORS).map(([name, color]) => (
                <div key={name} className="flex flex-col items-center gap-2">
                  <RadioGroupItem value={name} id={`c-${name}`} className="sr-only" />
                  <Label htmlFor={`c-${name}`} className="flex flex-col items-center gap-2 cursor-pointer">
                    <span
                      className="w-16 h-16 rounded-full border-4 transition-all"
                      style={{ 
                        backgroundColor: `#${color.toString(16).padStart(6, '0')}`,
                        borderColor: character === name ? 'hsl(var(--primary))' : 'hsl(var(--border))'
                      }}
                    ></span>
                    <span className="capitalize">{name}</span>
                  </Label>
                </div>
              ))}
          </RadioGroup>
        </CardContent>
        <CardFooter>
          <Button variant="outline" className="w-full" onClick={() => setGameState('menu')}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Menu
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
