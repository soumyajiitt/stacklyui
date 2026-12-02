"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export interface CodeDiffProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Unified diff text, including optional file headers and hunk markers. */
  diff: string;
  filename?: string;
  copyable?: boolean;
}

type DiffRow = { kind: "add" | "remove" | "context" | "meta"; text: string; oldLine?: number; newLine?: number };

function parseDiff(diff: string): DiffRow[] {
  let oldLine = 0;
  let newLine = 0;
  return diff.split("\n").filter((line, index, all) => !(index === all.length - 1 && line === "")).map((line) => {
    const hunk = line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (hunk) {
      oldLine = Number(hunk[1]);
      newLine = Number(hunk[2]);
      return { kind: "meta", text: line };
    }
    if (line.startsWith("---") || line.startsWith("+++") || line.startsWith("\\")) return { kind: "meta", text: line };
    if (line.startsWith("+")) return { kind: "add", text: line.slice(1), newLine: newLine++ };
    if (line.startsWith("-")) return { kind: "remove", text: line.slice(1), oldLine: oldLine++ };
    if (line.startsWith(" ")) return { kind: "context", text: line.slice(1), oldLine: oldLine++, newLine: newLine++ };
    return { kind: "context", text: line, oldLine: oldLine++, newLine: newLine++ };
  });
}

export function CodeDiff({ diff, filename, copyable = true, className, ...props }: CodeDiffProps) {
  const [copied, setCopied] = React.useState(false);
  const rows = React.useMemo(() => parseDiff(diff), [diff]);
  const additions = rows.filter((row) => row.kind === "add").length;
  const removals = rows.filter((row) => row.kind === "remove").length;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(diff);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch { setCopied(false); }
  };

  return (
    <div className={cn("overflow-hidden rounded-xl border border-border bg-background text-fg", className)} {...props}>
      <div className="flex items-center gap-3 border-b border-border px-4 py-2.5 text-xs">
        <span className="min-w-0 flex-1 truncate font-mono text-muted">{filename ?? "Changes"}</span>
        <span className="font-mono text-[oklch(0.68_0.16_145)]">+{additions}</span>
        <span className="font-mono text-[oklch(0.65_0.19_25)]">−{removals}</span>
        {copyable && <button type="button" onClick={copy} className="rounded px-2 py-1 text-muted hover:bg-muted/50 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{copied ? "Copied" : "Copy diff"}</button>}
      </div>
      <div className="max-h-[30rem] overflow-auto py-2 font-mono text-xs" role="region" aria-label={`Code changes${filename ? ` in ${filename}` : ""}`}>
        {rows.map((row, index) => <div key={`${index}-${row.kind}`} className={cn("grid min-w-max grid-cols-[3rem_3rem_1.25rem_minmax(100%,1fr)] whitespace-pre", row.kind === "add" && "bg-[oklch(0.68_0.16_145)]/10 text-[oklch(0.74_0.16_145)]", row.kind === "remove" && "bg-[oklch(0.65_0.19_25)]/10 text-[oklch(0.75_0.16_25)]", row.kind === "meta" && "my-1 bg-accent/10 px-3 text-accent")}>
          {row.kind === "meta" ? <span className="col-span-4 px-1">{row.text}</span> : <><span className="select-none px-2 text-right opacity-50">{row.oldLine ?? ""}</span><span className="select-none px-2 text-right opacity-50">{row.newLine ?? ""}</span><span className="select-none text-center">{row.kind === "add" ? "+" : row.kind === "remove" ? "−" : " "}</span><span className="pr-4">{row.text || " "}</span></>}
        </div>)}
      </div>
    </div>
  );
}
