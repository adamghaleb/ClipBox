"use client";

import { useState, useEffect, useRef, useCallback } from "react";

// ─── Animated Number Hook ───────────────────────────────────
// Provides count-up animation when a numeric value changes.
// Also returns a "flash" flag for brief highlight effect.

type UseAnimatedNumberOptions = {
  /** Duration of the count-up animation in ms */
  duration?: number;
  /** Duration of the highlight flash in ms */
  flashDuration?: number;
  /** Whether animation is enabled (respects pause state) */
  enabled?: boolean;
};

export function useAnimatedNumber(
  targetValue: number,
  options: UseAnimatedNumberOptions = {},
) {
  const { duration = 600, flashDuration = 800, enabled = true } = options;

  const [displayValue, setDisplayValue] = useState(targetValue);
  const [isFlashing, setIsFlashing] = useState(false);
  const previousValueRef = useRef(targetValue);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const isInitializedRef = useRef(false);

  const animate = useCallback(
    (from: number, to: number) => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      const startTime = performance.now();
      const diff = to - from;

      function step(currentTime: number) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = from + diff * eased;

        setDisplayValue(current);

        if (progress < 1) {
          animationFrameRef.current = requestAnimationFrame(step);
        } else {
          setDisplayValue(to);
        }
      }

      animationFrameRef.current = requestAnimationFrame(step);
    },
    [duration],
  );

  // Handle value changes via a ref comparison (no synchronous setState in effect)
  useEffect(() => {
    // Mark as initialized after first render
    if (!isInitializedRef.current) {
      isInitializedRef.current = true;
      previousValueRef.current = targetValue;
      return;
    }

    const previousValue = previousValueRef.current;

    if (previousValue !== targetValue && enabled) {
      // Trigger flash via setTimeout (async, not synchronous)
      const flashStart = setTimeout(() => setIsFlashing(true), 0);
      const flashEnd = setTimeout(() => setIsFlashing(false), flashDuration);

      // Animate number
      animate(previousValue, targetValue);
      previousValueRef.current = targetValue;

      return () => {
        clearTimeout(flashStart);
        clearTimeout(flashEnd);
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
      };
    } else if (!enabled && previousValue !== targetValue) {
      // When disabled, jump to value via setTimeout
      const jumpTimer = setTimeout(() => setDisplayValue(targetValue), 0);
      previousValueRef.current = targetValue;
      return () => clearTimeout(jumpTimer);
    }
  }, [targetValue, enabled, animate, flashDuration]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return { displayValue, isFlashing };
}
