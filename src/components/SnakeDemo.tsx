"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { getAIDecision, Point } from "@/lib/snake-ai";

const GRID = 20;
const CELL = 20;
const SPEED = 120;
const AI_SPEED = 80;

type Direction = Point;
type Mode = "idle" | "manual" | "ai";

const DIRS: Record<string, Direction> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
};

function wrap(p: Point): Point {
  return {
    x: ((p.x % GRID) + GRID) % GRID,
    y: ((p.y % GRID) + GRID) % GRID,
  };
}

function randomFood(snake: Point[]): Point {
  const occupied = new Set(snake.map((s) => `${s.x},${s.y}`));
  let p: Point;
  do {
    p = {
      x: Math.floor(Math.random() * GRID),
      y: Math.floor(Math.random() * GRID),
    };
  } while (occupied.has(`${p.x},${p.y}`));
  return p;
}

export default function SnakeDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>("idle");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [thoughts, setThoughts] = useState<string[]>([]);

  const snakeRef = useRef<Point[]>([{ x: 10, y: 10 }]);
  const foodRef = useRef<Point>({ x: 15, y: 10 });
  const dirRef = useRef<Direction>({ x: 1, y: 0 });
  const nextDirRef = useRef<Direction>({ x: 1, y: 0 });
  const loopRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const scoreRef = useRef(0);
  const canvasFocused = useRef(false);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#0a0a0f";
    ctx.fillRect(0, 0, GRID * CELL, GRID * CELL);

    // Grid lines (subtle)
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL, 0);
      ctx.lineTo(i * CELL, GRID * CELL);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL);
      ctx.lineTo(GRID * CELL, i * CELL);
      ctx.stroke();
    }

    // Food
    const food = foodRef.current;
    ctx.fillStyle = "#ef4444";
    ctx.shadowColor = "#ef4444";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(
      food.x * CELL + CELL / 2,
      food.y * CELL + CELL / 2,
      CELL / 2 - 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;

    // Snake
    const snake = snakeRef.current;
    snake.forEach((seg, i) => {
      const alpha = 1 - (i / snake.length) * 0.6;
      if (i === 0) {
        ctx.fillStyle = "#3b82f6";
        ctx.shadowColor = "#3b82f6";
        ctx.shadowBlur = 6;
      } else {
        ctx.fillStyle = `rgba(139, 92, 246, ${alpha})`;
        ctx.shadowBlur = 0;
      }
      ctx.beginPath();
      ctx.roundRect(
        seg.x * CELL + 1,
        seg.y * CELL + 1,
        CELL - 2,
        CELL - 2,
        3
      );
      ctx.fill();
    });
    ctx.shadowBlur = 0;
  }, []);

  const gameStep = useCallback(
    (isAI: boolean) => {
      if (isAI) {
        const decision = getAIDecision(
          snakeRef.current,
          foodRef.current
        );
        dirRef.current = decision.direction;
        setThoughts((prev) => {
          const next = [...prev, ...decision.thoughts];
          return next.slice(-20);
        });
      } else {
        dirRef.current = nextDirRef.current;
      }

      const snake = snakeRef.current;
      const head = snake[0];
      const newHead = wrap({
        x: head.x + dirRef.current.x,
        y: head.y + dirRef.current.y,
      });

      // Self collision
      if (snake.some((s) => s.x === newHead.x && s.y === newHead.y)) {
        setGameOver(true);
        setMode("idle");
        if (loopRef.current) clearInterval(loopRef.current);
        setHighScore((h) => Math.max(h, scoreRef.current));
        return;
      }

      snake.unshift(newHead);

      if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
        scoreRef.current += 1;
        setScore(scoreRef.current);
        foodRef.current = randomFood(snake);
      } else {
        snake.pop();
      }

      snakeRef.current = snake;
      draw();
    },
    [draw]
  );

  const startGame = useCallback(
    (m: Mode) => {
      snakeRef.current = [{ x: 10, y: 10 }];
      foodRef.current = randomFood(snakeRef.current);
      dirRef.current = { x: 1, y: 0 };
      nextDirRef.current = { x: 1, y: 0 };
      scoreRef.current = 0;
      setScore(0);
      setGameOver(false);
      setThoughts([]);
      setMode(m);

      if (loopRef.current) clearInterval(loopRef.current);

      const speed = m === "ai" ? AI_SPEED : SPEED;
      loopRef.current = setInterval(() => gameStep(m === "ai"), speed);

      if (m === "manual") {
        setTimeout(() => canvasRef.current?.focus(), 100);
      }
    },
    [gameStep]
  );

  // Keyboard handler
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (mode !== "manual") return;
      const dir = DIRS[e.key];
      if (!dir) return;

      // Prevent 180 turn
      const curr = dirRef.current;
      if (dir.x === -curr.x && dir.y === -curr.y) return;

      nextDirRef.current = dir;
      e.preventDefault();
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [mode]);

  // Draw on mount
  useEffect(() => {
    draw();
  }, [draw]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (loopRef.current) clearInterval(loopRef.current);
    };
  }, []);

  return (
    <div className="glass-strong rounded-2xl p-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Game area */}
        <div className="flex flex-col items-center gap-4">
          <canvas
            ref={canvasRef}
            width={GRID * CELL}
            height={GRID * CELL}
            tabIndex={0}
            className="rounded-lg border border-white/10 cursor-pointer"
            style={{ outline: "none" }}
          />

          <div className="flex items-center gap-4 text-sm">
            <span className="text-muted">
              Score: <span className="text-foreground font-bold">{score}</span>
            </span>
            <span className="text-muted">
              Best:{" "}
              <span className="text-foreground font-bold">{highScore}</span>
            </span>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => startGame("manual")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === "manual" && !gameOver
                  ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                  : "glass hover:bg-white/10"
              }`}
            >
              Play Manually
            </button>
            <button
              onClick={() => startGame("ai")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                mode === "ai" && !gameOver
                  ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                  : "glass hover:bg-white/10"
              }`}
            >
              Watch AI Play
            </button>
          </div>

          {gameOver && (
            <p className="text-sm text-red-400 font-medium">
              Game Over! Score: {score}
            </p>
          )}

          {mode === "idle" && !gameOver && (
            <p className="text-xs text-muted/50">
              Use arrow keys to control the snake
            </p>
          )}
        </div>

        {/* AI Thinking panel */}
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-muted uppercase tracking-wider mb-3">
            AI Thinking
          </h4>
          <div className="h-[360px] overflow-y-auto rounded-lg bg-black/30 border border-white/5 p-4 font-mono text-xs">
            {thoughts.length === 0 ? (
              <p className="text-muted/30 italic">
                Click &quot;Watch AI Play&quot; to see the AI reason through
                its moves...
              </p>
            ) : (
              thoughts.map((t, i) => (
                <div
                  key={i}
                  className="py-1 border-b border-white/5 last:border-0"
                >
                  <span className="text-purple-400/50 mr-2">{">"}</span>
                  <span className="text-foreground/80">{t}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
