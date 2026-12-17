"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import StarHeader from "./StarHeader";
import StarButton from "./StarButton";
import LoveLetter from "./LoveLetter";

const TOTAL_STARS = 14;

const words = [
  "That one is your smile.",
  "This one is your laugh.",
  "Your eyes get this one.",
  "One for your kindness.",
  "One for every late-night talk.",
  "Your silly faces.",
  "The way you say my name.",
  "Your stubborn streak (yes, it counts).",
  "Every hug so far.",
  "And every hug to come.",
  "Your big dreams.",
  "How safe you make me feel.",
  "Almost there…",
  "This is what they make.",
];

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export default function StarrySky() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [lit, setLit] = useState(0);
  const [completed, setCompleted] = useState(false);

  const litRef = useRef(0);
  const completedAt = useRef<number | null>(null);
  const sparks = useRef<Spark[]>([]);

  const lightStar = useCallback(() => {
    if (litRef.current >= TOTAL_STARS) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const index = litRef.current;
    const angle = (index / TOTAL_STARS) * Math.PI * 2;
    const scale = Math.min(width / 38, height / 80);

    const x =
      width / 2 + scale * 16 * Math.pow(Math.sin(angle), 3);

    const y =
      height * 0.4 -
      scale *
        (13 * Math.cos(angle) -
          5 * Math.cos(2 * angle) -
          2 * Math.cos(3 * angle) -
          Math.cos(4 * angle));

    for (let i = 0; i < 24; i++) {
      const direction = Math.random() * Math.PI * 2;
      const velocity = Math.random() * 3;

      sparks.current.push({
        x,
        y,
        vx: Math.cos(direction) * velocity,
        vy: Math.sin(direction) * velocity,
        life: 1,
      });
    }

    const next = index + 1;
    litRef.current = next;
    setLit(next);

    if (next === TOTAL_STARS) {
      completedAt.current = performance.now();
      setCompleted(true);
    }
  }, []);

  const reset = useCallback(() => {
    litRef.current = 0;
    completedAt.current = null;
    sparks.current = [];
    setLit(0);
    setCompleted(false);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let animationFrame = 0;

    type Dust = [number, number, number, number];
    let dust: Dust[] = [];

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      dust = Array.from({ length: 160 }, () => [
        Math.random() * width,
        Math.random() * height,
        Math.random() * 1.3,
        Math.random() * 6,
      ]);
    };

    const getPoint = (index: number): [number, number] => {
      const angle = (index / TOTAL_STARS) * Math.PI * 2;
      const scale = Math.min(width / 38, height / 80);

      return [
        width / 2 + scale * 16 * Math.pow(Math.sin(angle), 3),
        height * 0.4 -
          scale *
            (13 * Math.cos(angle) -
              5 * Math.cos(2 * angle) -
              2 * Math.cos(3 * angle) -
              Math.cos(4 * angle)),
      ];
    };

    const drawDot = (
      x: number,
      y: number,
      radius: number,
      color: string,
      glow: number
    ) => {
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fillStyle = color;
      context.shadowColor = color;
      context.shadowBlur = glow;
      context.fill();
      context.shadowBlur = 0;
    };

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);

      for (const [x, y, radius, phase] of dust) {
        context.globalAlpha = reducedMotion
          ? 0.6
          : 0.4 + 0.4 * Math.sin(time / 700 + phase);
        drawDot(x, y, radius, "#f5ecff", 0);
      }

      context.globalAlpha = 1;

      const currentLit = litRef.current;
      const isComplete = completedAt.current !== null;

      if (currentLit > 1) {
        context.beginPath();

        for (let i = 0; i < currentLit; i++) {
          const [x, y] = getPoint(i);
          if (i === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }

        if (isComplete) context.closePath();

        context.strokeStyle = isComplete
          ? "#ff8fab"
          : "rgba(255, 213, 138, 0.53)";
        context.lineWidth = isComplete ? 2.5 : 1;
        context.shadowColor = "#ff8fab";
        context.shadowBlur = isComplete ? 20 : 0;
        context.stroke();
        context.shadowBlur = 0;

        if (isComplete && completedAt.current !== null) {
          const elapsed = time - completedAt.current;
          const opacity = Math.min(0.18, elapsed / 15000);
          context.fillStyle = `rgba(255, 143, 171, ${opacity})`;
          context.fill();
        }
      }

      const beat =
        isComplete && !reducedMotion
          ? 1 + 0.3 * Math.max(0, Math.sin(time / 220)) ** 6
          : 1;

      for (let i = 0; i < currentLit; i++) {
        const [x, y] = getPoint(i);
        drawDot(x, y, 4 * beat, "#ffd58a", 18);
      }

      const activeSparks: Spark[] = [];

      for (const spark of sparks.current) {
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.life -= 0.02;

        if (spark.life > 0) {
          activeSparks.push(spark);
          context.globalAlpha = Math.max(0, spark.life);
          drawDot(spark.x, spark.y, 1.6, "#ffd58a", 8);
        }
      }

      sparks.current = activeSparks;
      context.globalAlpha = 1;
      animationFrame = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    animationFrame = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  const hint = completed
    ? words[TOTAL_STARS - 1]
    : lit === 0
      ? "Tap anywhere to light the first star."
      : words[lit - 1];

  return (
    <main className="star-scene">
      <canvas
        ref={canvasRef}
        className="star-canvas"
        aria-label="Night sky. Tap to light stars."
        onClick={lightStar}
      />

      <StarHeader hint={hint} />

      <StarButton onClick={lightStar} hidden={completed}>
        Light a star
      </StarButton>

      <LoveLetter visible={completed} onAgain={reset} />
    </main>
  );
}
