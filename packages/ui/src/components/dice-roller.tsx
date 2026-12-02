"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export interface DiceRollerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  sides?: number;
  onRoll?: (result: number) => void;
  label?: string;
}

const PIPS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 25], [72, 25], [28, 50], [72, 50], [28, 75], [72, 75]],
};

export function DiceRoller({ sides = 6, onRoll, label = "Roll the dice", className, ...props }: DiceRollerProps) {
  const faceCount = Number.isFinite(sides) ? Math.max(2, Math.floor(sides)) : 6;
  const [result, setResult] = React.useState<number | null>(null);
  const [rolling, setRolling] = React.useState(false);
  const timer = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const roll = () => {
    if (rolling) return;
    setRolling(true);
    const next = Math.floor(Math.random() * faceCount) + 1;
    timer.current = window.setTimeout(() => {
      setResult(next);
      setRolling(false);
      onRoll?.(next);
    }, 420);
  };
  const points = sides === 6 && result ? PIPS[result] : null;
  return <div className={cn("inline-flex min-w-44 flex-col items-center gap-3 rounded-2xl border border-border bg-background p-5 text-fg", className)} {...props}>
    <div className={cn("grid size-20 place-items-center rounded-2xl border border-border bg-card shadow-lg shadow-black/10", rolling && "motion-safe:animate-bounce")} aria-hidden="true">
      {points ? <div className="relative size-12">{points.map(([x, y], index) => <span key={index} className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" style={{ left: `${x}%`, top: `${y}%` }} />)}</div> : <span className="font-mono text-3xl font-bold">{result ?? "?"}</span>}
    </div>
    <p className="min-h-5 text-sm text-muted" aria-live="polite">{result ? `You rolled ${result}` : "Ready when you are"}</p>
    <button type="button" onClick={roll} disabled={rolling} className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60">{rolling ? "Rolling…" : label}</button>
  </div>;
}
