"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export type CoinSide = "heads" | "tails";
export interface CoinFlipProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  onFlip?: (side: CoinSide) => void;
  headsLabel?: string;
  tailsLabel?: string;
}

export function CoinFlip({ onFlip, headsLabel = "Heads", tailsLabel = "Tails", className, ...props }: CoinFlipProps) {
  const [side, setSide] = React.useState<CoinSide | null>(null);
  const [flipping, setFlipping] = React.useState(false);
  const timer = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const flip = () => {
    if (flipping) return;
    setFlipping(true);
    const result: CoinSide = Math.random() < 0.5 ? "heads" : "tails";
    timer.current = window.setTimeout(() => { setSide(result); setFlipping(false); onFlip?.(result); }, 560);
  };
  const shown = side === "heads" ? headsLabel : tailsLabel;
  return <div className={cn("inline-flex min-w-48 flex-col items-center gap-4 rounded-2xl border border-border bg-background p-6 text-fg", className)} {...props}>
    <div aria-hidden="true" className={cn("grid size-24 place-items-center rounded-full border-4 border-[oklch(0.76_0.13_85)] bg-[linear-gradient(145deg,oklch(0.92_0.16_90),oklch(0.72_0.14_78))] font-serif text-3xl font-bold text-[oklch(0.4_0.1_70)] shadow-lg", flipping && "motion-safe:animate-[spin_0.56s_ease-in-out]")}>{flipping ? "✦" : side === "heads" ? "H" : side === "tails" ? "T" : "?"}</div>
    <p className="min-h-5 text-sm text-muted" aria-live="polite">{flipping ? "Flipping…" : side ? `${shown}!` : "Call it in the air"}</p>
    <button type="button" onClick={flip} disabled={flipping} className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60">{flipping ? "One moment…" : "Flip coin"}</button>
  </div>;
}
