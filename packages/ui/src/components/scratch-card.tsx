"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export interface ScratchCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  children: React.ReactNode;
  coverLabel?: string;
  resetLabel?: string;
  onReveal?: () => void;
  /** Fraction of sampled cover pixels that must be scratched away. Defaults to 0.48. */
  revealThreshold?: number;
}

export function ScratchCard({ children, coverLabel = "Scratch to reveal", resetLabel = "Play again", onReveal, revealThreshold = 0.48, className, ...props }: ScratchCardProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const drawing = React.useRef(false);
  const [revealed, setRevealed] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const lastPoint = React.useRef<[number, number] | null>(null);

  const paintCover = React.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scale = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(rect.width * scale));
    canvas.height = Math.max(1, Math.round(rect.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    const gradient = context.createLinearGradient(0, 0, rect.width, rect.height);
    gradient.addColorStop(0, "#c4b5fd");
    gradient.addColorStop(1, "#818cf8");
    context.globalCompositeOperation = "source-over";
    context.fillStyle = gradient;
    context.fillRect(0, 0, rect.width, rect.height);
    context.fillStyle = "rgba(255,255,255,.45)";
    context.font = "600 15px ui-sans-serif, system-ui";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(coverLabel, rect.width / 2, rect.height / 2);
  }, [coverLabel]);

  React.useEffect(() => {
    paintCover();
    const observer = new ResizeObserver(paintCover);
    if (canvasRef.current) observer.observe(canvasRef.current);
    return () => observer.disconnect();
  }, [paintCover]);

  const scratch = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || revealed) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const rect = canvas.getBoundingClientRect();
    const point: [number, number] = [event.clientX - rect.left, event.clientY - rect.top];
    context.globalCompositeOperation = "destination-out";
    context.lineWidth = 28;
    context.lineCap = "round";
    context.beginPath();
    if (lastPoint.current) {
      context.moveTo(...lastPoint.current);
      context.lineTo(...point);
    } else {
      context.arc(point[0], point[1], 14, 0, Math.PI * 2);
    }
    context.stroke();
    lastPoint.current = point;
    const next = Math.min(1, progress + 0.035);
    setProgress(next);
    if (next >= revealThreshold && !revealed) {
      setRevealed(true);
      onReveal?.();
    }
  };

  const revealAll = () => { setProgress(1); setRevealed(true); onReveal?.(); };
  const reset = () => { setRevealed(false); setProgress(0); lastPoint.current = null; paintCover(); };

  return <div className={cn("w-full max-w-sm rounded-2xl border border-border bg-background p-4 text-fg", className)} {...props}>
    <div className="relative grid min-h-40 place-items-center overflow-hidden rounded-xl bg-accent/10 p-6 text-center">
      <div className="space-y-2"><div className="text-3xl" aria-hidden="true">🎉</div><div className="font-semibold">{children}</div></div>
      {!revealed && <canvas ref={canvasRef} aria-hidden="true" onPointerDown={(event) => { drawing.current = true; lastPoint.current = null; event.currentTarget.setPointerCapture(event.pointerId); scratch(event); }} onPointerMove={scratch} onPointerUp={() => { drawing.current = false; lastPoint.current = null; }} onPointerCancel={() => { drawing.current = false; lastPoint.current = null; }} className="absolute inset-0 size-full touch-none cursor-crosshair" />}
    </div>
    <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
      <span role="status" aria-live="polite">{revealed ? "Surprise revealed!" : `Revealed ${Math.round(progress * 100)}%`}</span>
      {revealed ? <button type="button" onClick={reset} className="font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{resetLabel}</button> : <button type="button" onClick={revealAll} className="font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Reveal now</button>}
    </div>
  </div>;
}
