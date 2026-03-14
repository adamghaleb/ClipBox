"use client";

import { useEffect, useState } from "react";

type ConfettiProps = {
  trigger: boolean;
  duration?: number;
  pieces?: number;
};

const COLORS = [
  "var(--color-confetti-1)",
  "var(--color-confetti-2)",
  "var(--color-confetti-3)",
  "var(--color-confetti-4)",
  "var(--color-confetti-5)",
];

type Piece = {
  id: number;
  left: number;
  delay: number;
  duration: number;
  color: string;
  size: number;
  rotation: number;
  shape: "square" | "rect" | "circle";
};

export function Confetti({
  trigger,
  duration = 2500,
  pieces = 40,
}: ConfettiProps) {
  const [active, setActive] = useState(false);
  const [confettiPieces, setConfettiPieces] = useState<Piece[]>([]);

  useEffect(() => {
    if (!trigger) return;

    const generated: Piece[] = Array.from({ length: pieces }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.5,
      duration: 1.5 + Math.random() * 1.5,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: 6 + Math.random() * 6,
      rotation: Math.random() * 360,
      shape: (["square", "rect", "circle"] as const)[
        Math.floor(Math.random() * 3)
      ],
    }));

    setConfettiPieces(generated);
    setActive(true);

    const timer = setTimeout(() => setActive(false), duration);
    return () => clearTimeout(timer);
  }, [trigger, duration, pieces]);

  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
      {confettiPieces.map((piece) => (
        <div
          key={piece.id}
          style={{
            position: "absolute",
            left: `${piece.left}%`,
            top: -20,
            width: piece.shape === "rect" ? piece.size * 0.5 : piece.size,
            height: piece.shape === "rect" ? piece.size * 1.4 : piece.size,
            backgroundColor: piece.color,
            borderRadius: piece.shape === "circle" ? "50%" : "2px",
            transform: `rotate(${piece.rotation}deg)`,
            animation: `confetti-fall ${piece.duration}s ease-in ${piece.delay}s forwards`,
            opacity: 0.9,
          }}
        />
      ))}
    </div>
  );
}
