"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export interface MemoryMatchProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Unique face labels; each appears twice. Defaults to six emoji pairs. */
  faces?: string[];
  onComplete?: (moves: number) => void;
}

const DEFAULT_FACES = ["🌙", "🍋", "🚀", "🐙", "🎸", "🌈"];
type GameCard = { id: number; face: string };

function shuffledDeck(faces: string[]): GameCard[] {
  const deck = faces.flatMap((face, pair) => [{ id: pair * 2, face }, { id: pair * 2 + 1, face }]);
  for (let index = deck.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    const current = deck[index]!;
    deck[index] = deck[swap]!;
    deck[swap] = current;
  }
  return deck;
}

export function MemoryMatch({ faces = DEFAULT_FACES, onComplete, className, ...props }: MemoryMatchProps) {
  const safeFaces = React.useMemo(() => [...new Set(faces)].filter(Boolean).slice(0, 12), [faces]);
  const [deck, setDeck] = React.useState(() => shuffledDeck(safeFaces));
  const [open, setOpen] = React.useState<number[]>([]);
  const [matched, setMatched] = React.useState<Set<string>>(() => new Set());
  const [moves, setMoves] = React.useState(0);
  const [locked, setLocked] = React.useState(false);
  const timeout = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(timeout.current), []);
  const reset = () => {
    window.clearTimeout(timeout.current);
    setDeck(shuffledDeck(safeFaces));
    setOpen([]);
    setMatched(new Set());
    setMoves(0);
    setLocked(false);
  };
  const choose = (card: GameCard) => {
    if (locked || open.includes(card.id) || matched.has(card.face)) return;
    const next = [...open, card.id];
    setOpen(next);
    if (next.length < 2) return;
    setMoves((count) => count + 1);
    const first = deck.find((item) => item.id === next[0]);
    if (first?.face === card.face) {
      const nextMatched = new Set(matched).add(card.face);
      setMatched(nextMatched);
      setOpen([]);
      if (nextMatched.size === safeFaces.length) onComplete?.(moves + 1);
    } else {
      setLocked(true);
      timeout.current = window.setTimeout(() => { setOpen([]); setLocked(false); }, 700);
    }
  };

  return <div className={cn("w-full max-w-sm rounded-2xl border border-border bg-background p-4 text-fg", className)} {...props}>
    <div className="mb-4 flex items-center justify-between"><div><p className="text-sm font-semibold">Memory match</p><p className="text-xs text-muted">{matched.size} / {safeFaces.length} pairs · {moves} moves</p></div><button type="button" onClick={reset} className="rounded-md px-2.5 py-1.5 text-xs font-medium text-accent hover:bg-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">New game</button></div>
    <div className="grid grid-cols-4 gap-2" role="group" aria-label="Memory match cards">
      {deck.map((card) => {
        const visible = open.includes(card.id) || matched.has(card.face);
        return <button key={card.id} type="button" onClick={() => choose(card)} aria-label={visible ? `Card ${card.face}${matched.has(card.face) ? ", matched" : ""}` : "Hidden card"} aria-pressed={visible} disabled={matched.has(card.face)} className={cn("grid aspect-square place-items-center rounded-xl border text-2xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", visible ? "border-accent/40 bg-accent/10" : "border-border bg-muted/50 hover:bg-muted", matched.has(card.face) && "opacity-60")}>
          {visible ? card.face : <span className="text-sm text-muted" aria-hidden="true">✦</span>}
        </button>;
      })}
    </div>
    <p className="sr-only" aria-live="polite">{matched.size === safeFaces.length ? `You matched every pair in ${moves} moves.` : `${matched.size} of ${safeFaces.length} pairs matched.`}</p>
  </div>;
}
