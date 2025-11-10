'use client';

import { useEffect, useRef } from 'react';
import type { PlayerAction } from '@/lib/game/types';

export function useGameControls(onAction: (action: PlayerAction) => void) {
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      let action: PlayerAction | null = null;
      switch (e.key) {
        case 'ArrowUp':
        case ' ':
          action = 'jump';
          break;
        case 'ArrowDown':
          action = 'slide';
          break;
        case 'ArrowLeft':
          action = 'left';
          break;
        case 'ArrowRight':
          action = 'right';
          break;
      }
      if (action) {
        e.preventDefault();
        onAction(action);
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          time: Date.now(),
        };
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (touchStartRef.current && e.changedTouches.length === 1) {
        const touchEnd = {
          x: e.changedTouches[0].clientX,
          y: e.changedTouches[0].clientY,
          time: Date.now(),
        };
        const start = touchStartRef.current;
        touchStartRef.current = null;

        const dx = touchEnd.x - start.x;
        const dy = touchEnd.y - start.y;
        const dt = touchEnd.time - start.time;

        if (dt > 500) return; // Ignore long presses

        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        if (Math.max(absDx, absDy) < 30) return; // Ignore small movements

        let action: PlayerAction | null = null;

        if (absDx > absDy) {
          action = dx > 0 ? 'right' : 'left';
        } else {
          action = dy > 0 ? 'slide' : 'jump';
        }
        
        if (action) {
          onAction(action);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [onAction]);
}
