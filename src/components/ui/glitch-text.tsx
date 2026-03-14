"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  memo,
  createRef,
} from "react";
import { cn } from "@/lib/utils";

const GLITCH_CHARS = "!@#$%^&*()_+-=[]{}|;:,.<>?/~`0123456789";
const CYCLE_MS = 40;

interface GlitchCharHandle {
  scramble: () => void;
}

const GlitchChar = memo(function GlitchChar({
  char,
  autoGlitch,
  scrambleRef,
}: {
  char: string;
  autoGlitch: boolean;
  scrambleRef: React.MutableRefObject<GlitchCharHandle | null>;
}) {
  const [display, setDisplay] = useState(char);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setDisplay(char);
  }, [char]);

  const scramble = useCallback(() => {
    if (char === " ") return;
    clearInterval(intervalRef.current);
    clearTimeout(timeoutRef.current);

    const total = 5 + Math.floor(Math.random() * 4);
    let count = 0;

    setDisplay(GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)]);
    count++;

    intervalRef.current = setInterval(() => {
      count++;
      if (count >= total) {
        clearInterval(intervalRef.current);
        timeoutRef.current = setTimeout(() => setDisplay(char), CYCLE_MS);
      } else {
        setDisplay(
          GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)],
        );
      }
    }, CYCLE_MS);
  }, [char]);

  useEffect(() => {
    scrambleRef.current = { scramble };
  }, [scramble, scrambleRef]);

  useEffect(() => {
    if (!autoGlitch || char === " ") return;
    scramble();
    return () => {
      clearInterval(intervalRef.current);
      clearTimeout(timeoutRef.current);
      setDisplay(char);
    };
  }, [autoGlitch, char, scramble]);

  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current);
      clearTimeout(timeoutRef.current);
    };
  }, []);

  return <span data-glitch-char>{display}</span>;
});

type GlitchTextProps = {
  text: string;
  className?: string;
  as?: "span" | "p" | "h1" | "h2" | "h3" | "h4" | "div";
  glow?: boolean;
};

export function GlitchText({
  text,
  className,
  as: Tag = "span",
  glow = false,
}: GlitchTextProps) {
  const [autoGlitchIndex, setAutoGlitchIndex] = useState(-1);
  const [reducedMotion, setReducedMotion] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const counterRef = useRef(0);
  const charRefs = useRef<React.RefObject<GlitchCharHandle | null>[]>([]);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mql.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  if (charRefs.current.length !== text.length) {
    charRefs.current = text.split("").map(() => createRef<GlitchCharHandle>());
  }

  useEffect(() => {
    function scheduleGlitch() {
      const delay = 1500 + Math.random() * 2500;
      timeoutRef.current = setTimeout(() => {
        const nonSpaceIndices: number[] = [];
        for (let i = 0; i < text.length; i++) {
          if (text[i] !== " ") nonSpaceIndices.push(i);
        }
        if (nonSpaceIndices.length > 0) {
          const pick =
            nonSpaceIndices[Math.floor(Math.random() * nonSpaceIndices.length)];
          counterRef.current++;
          setAutoGlitchIndex(pick + counterRef.current * 1000);
        }
        scheduleGlitch();
      }, delay);
    }

    scheduleGlitch();
    return () => clearTimeout(timeoutRef.current);
  }, [text]);

  const activeIndex = autoGlitchIndex >= 0 ? autoGlitchIndex % 1000 : -1;

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    const target = e.target as HTMLElement;
    if (!target.hasAttribute("data-glitch-char")) return;
    const parent = target.parentElement;
    if (!parent) return;
    const children = Array.from(parent.querySelectorAll("[data-glitch-char]"));
    const idx = children.indexOf(target);
    if (idx >= 0 && charRefs.current[idx]?.current) {
      charRefs.current[idx].current.scramble();
    }
  }, []);

  if (reducedMotion) {
    return (
      <Tag className={cn("font-mono", className)} aria-label={text}>
        {text}
      </Tag>
    );
  }

  return (
    <Tag
      className={cn("font-mono", className)}
      aria-label={text}
      onPointerMove={handlePointerMove}
    >
      {text.split("").map((ch, i) => (
        <GlitchChar
          key={i}
          char={ch}
          autoGlitch={i === activeIndex && autoGlitchIndex >= 0}
          scrambleRef={charRefs.current[i]}
        />
      ))}
    </Tag>
  );
}
