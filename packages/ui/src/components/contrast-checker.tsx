"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export interface ContrastCheckerProps extends React.HTMLAttributes<HTMLDivElement> {
  foreground?: string;
  background?: string;
  onColorsChange?: (colors: { foreground: string; background: string }) => void;
}

function parseHex(input: string): [number, number, number] | null {
  const value = input.trim().replace(/^#/, "");
  const expanded = value.length === 3 ? value.split("").map((part) => part + part).join("") : value;
  if (!/^[\da-f]{6}$/i.test(expanded)) return null;
  return [0, 2, 4].map((index) => Number.parseInt(expanded.slice(index, index + 2), 16)) as [number, number, number];
}

function luminance(color: [number, number, number]) {
  const channels = color.map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (channels[0] ?? 0) + 0.7152 * (channels[1] ?? 0) + 0.0722 * (channels[2] ?? 0);
}

function ratio(foreground: string, background: string) {
  const fg = parseHex(foreground);
  const bg = parseHex(background);
  if (!fg || !bg) return null;
  const values = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return ((values[0] ?? 0) + 0.05) / ((values[1] ?? 0) + 0.05);
}

export function ContrastChecker({ foreground = "#1f2937", background = "#ffffff", onColorsChange, className, ...props }: ContrastCheckerProps) {
  const [fg, setFg] = React.useState(foreground);
  const [bg, setBg] = React.useState(background);
  React.useEffect(() => setFg(foreground), [foreground]);
  React.useEffect(() => setBg(background), [background]);
  const contrast = ratio(fg, bg);
  const update = (which: "foreground" | "background", value: string) => {
    if (which === "foreground") setFg(value);
    else setBg(value);
    onColorsChange?.({ foreground: which === "foreground" ? value : fg, background: which === "background" ? value : bg });
  };
  const validFg = parseHex(fg) ? `#${parseHex(fg)!.map((channel) => channel.toString(16).padStart(2, "0")).join("")}` : "#1f2937";
  const validBg = parseHex(bg) ? `#${parseHex(bg)!.map((channel) => channel.toString(16).padStart(2, "0")).join("")}` : "#ffffff";
  const status = (minimum: number) => contrast == null ? "Enter valid hex colors" : contrast >= minimum ? "Pass" : "Fail";

  return <div className={cn("overflow-hidden rounded-2xl border border-border bg-background text-fg", className)} {...props}>
    <div className="grid gap-4 p-4 sm:grid-cols-2">
      {([["foreground", "Text color", fg], ["background", "Background color", bg]] as const).map(([which, label, value]) => <label key={which} className="flex items-center gap-3 rounded-lg border border-border p-3">
        <input type="color" aria-label={`${label} picker`} value={which === "foreground" ? validFg : validBg} onChange={(event) => update(which, event.target.value)} className="size-10 cursor-pointer rounded border-0 bg-transparent p-0" />
        <span className="min-w-0 flex-1"><span className="block text-xs text-muted">{label}</span><input aria-label={label} value={value} onChange={(event) => update(which, event.target.value)} className="mt-1 w-full bg-transparent font-mono text-sm uppercase outline-none focus-visible:ring-2 focus-visible:ring-ring" /></span>
      </label>)}
    </div>
    <div className="mx-4 grid min-h-28 place-items-center rounded-xl border border-border p-5 text-center" style={{ color: validFg, backgroundColor: validBg }}>
      <div><p className="text-2xl font-bold">The quick brown fox</p><p className="mt-1 text-sm">Preview text · 14px regular</p></div>
    </div>
    <div className="grid grid-cols-2 gap-px border-t border-border bg-border p-px sm:grid-cols-4 sm:mt-4">
      <div className="bg-background px-4 py-3"><p className="text-[10px] uppercase tracking-wide text-muted">Contrast ratio</p><p className="mt-1 font-mono text-lg font-semibold">{contrast == null ? "—" : `${contrast.toFixed(2)}:1`}</p></div>
      <div className="bg-background px-4 py-3"><p className="text-[10px] uppercase tracking-wide text-muted">AA normal</p><p className={cn("mt-1 text-sm font-semibold", status(4.5) === "Pass" ? "text-[oklch(0.6_0.15_150)]" : "text-destructive")}>{status(4.5)}</p></div>
      <div className="bg-background px-4 py-3"><p className="text-[10px] uppercase tracking-wide text-muted">AA large</p><p className={cn("mt-1 text-sm font-semibold", status(3) === "Pass" ? "text-[oklch(0.6_0.15_150)]" : "text-destructive")}>{status(3)}</p></div>
      <div className="bg-background px-4 py-3"><p className="text-[10px] uppercase tracking-wide text-muted">AAA normal</p><p className={cn("mt-1 text-sm font-semibold", status(7) === "Pass" ? "text-[oklch(0.6_0.15_150)]" : "text-destructive")}>{status(7)}</p></div>
    </div>
  </div>;
}
