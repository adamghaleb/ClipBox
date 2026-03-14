"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

function randomChar() {
  return CHARS[Math.floor(Math.random() * CHARS.length)];
}

type RippleTextProps = {
  /** The text to display */
  text: string;
  /** Additional class names for the container */
  className?: string;
  /** Radius (in px) around the cursor where characters scramble */
  radius?: number;
  /** How quickly characters resolve back (ms per character) */
  resolveSpeed?: number;
  /** How aggressively characters scramble — 0 to 1 */
  intensity?: number;
  /** Font style — defaults to monospace for character alignment */
  mono?: boolean;
  /** HTML tag to render */
  as?: "p" | "span" | "div" | "h1" | "h2" | "h3" | "h4";
  /** Style overrides */
  style?: CSSProperties;
};

export function RippleText({
  text,
  className,
  radius = 120,
  resolveSpeed = 60,
  intensity = 0.7,
  mono = true,
  as: Tag = "p",
  style,
}: RippleTextProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const containerRef = useRef<any>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [displayed, setDisplayed] = useState<string[]>(() => text.split(""));
  const resolveTimers = useRef<Map<number, ReturnType<typeof setTimeout>>>(
    new Map(),
  );
  const isHovering = useRef(false);
  const animFrameRef = useRef<number>(0);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const prefersReducedMotion = useRef(false);

  // Memoize the original characters
  const originalChars = useMemo(() => text.split(""), [text]);

  // Sync displayed with text prop changes
  useEffect(() => {
    setDisplayed(text.split(""));
  }, [text]);

  // Check reduced motion preference
  useEffect(() => {
    prefersReducedMotion.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
  }, []);

  const scrambleNearCursor = useCallback(
    (mouseX: number, mouseY: number) => {
      if (prefersReducedMotion.current) return;

      setDisplayed((prev) => {
        const next = [...prev];
        let changed = false;

        for (let i = 0; i < originalChars.length; i++) {
          const span = charRefs.current[i];
          if (!span || originalChars[i] === " " || originalChars[i] === "\n")
            continue;

          const rect = span.getBoundingClientRect();
          const charCenterX = rect.left + rect.width / 2;
          const charCenterY = rect.top + rect.height / 2;

          const dx = mouseX - charCenterX;
          const dy = mouseY - charCenterY;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < radius) {
            // Probability of scramble decreases with distance
            const proximity = 1 - distance / radius;
            const shouldScramble = Math.random() < proximity * intensity;

            if (shouldScramble && next[i] !== undefined) {
              next[i] = randomChar();
              changed = true;

              // Clear any existing resolve timer for this character
              const existingTimer = resolveTimers.current.get(i);
              if (existingTimer) clearTimeout(existingTimer);

              // Set timer to resolve character back after cursor moves away
              const resolveDelay =
                resolveSpeed + Math.random() * resolveSpeed * 2;
              const idx = i;
              resolveTimers.current.set(
                idx,
                setTimeout(() => {
                  setDisplayed((current) => {
                    const resolved = [...current];
                    resolved[idx] = originalChars[idx];
                    return resolved;
                  });
                  resolveTimers.current.delete(idx);
                }, resolveDelay),
              );
            }
          }
        }

        return changed ? next : prev;
      });
    },
    [originalChars, radius, intensity, resolveSpeed],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (prefersReducedMotion.current) return;
      isHovering.current = true;
      lastMousePos.current = { x: e.clientX, y: e.clientY };

      // Use rAF to throttle updates
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = requestAnimationFrame(() => {
        scrambleNearCursor(lastMousePos.current.x, lastMousePos.current.y);
      });
    },
    [scrambleNearCursor],
  );

  const handlePointerLeave = useCallback(() => {
    isHovering.current = false;
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    // Resolve all characters with a staggered wave
    resolveTimers.current.forEach((timer) => clearTimeout(timer));
    resolveTimers.current.clear();

    originalChars.forEach((char, i) => {
      const delay = Math.random() * 300;
      resolveTimers.current.set(
        i,
        setTimeout(() => {
          setDisplayed((current) => {
            const resolved = [...current];
            resolved[i] = char;
            return resolved;
          });
          resolveTimers.current.delete(i);
        }, delay),
      );
    });
  }, [originalChars]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      resolveTimers.current.forEach((timer) => clearTimeout(timer));
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  return (
    <Tag
      ref={containerRef}
      className={cn(
        mono && "font-mono",
        "select-none cursor-default",
        className,
      )}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={style}
      aria-label={text}
    >
      {displayed.map((char, i) => (
        <span
          key={i}
          ref={(el) => {
            charRefs.current[i] = el;
          }}
          className={cn(
            "inline-block transition-colors duration-200",
            char !== originalChars[i]
              ? "text-text-muted"
              : "text-text-secondary",
          )}
          style={{
            width: char === " " ? "0.3em" : undefined,
          }}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </Tag>
  );
}
