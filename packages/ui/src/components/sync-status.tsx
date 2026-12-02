"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export type SyncState = "saved" | "saving" | "offline" | "error";

export interface SyncStatusProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Current persistence or connection state. */
  state: SyncState;
  /** Timestamp displayed after a successful save. */
  lastSynced?: Date | number | string;
  /** Override the default status copy. */
  label?: React.ReactNode;
  /** Makes error and offline states actionable. */
  onRetry?: () => void;
}

const STATE_COPY: Record<SyncState, string> = {
  saved: "All changes saved",
  saving: "Saving changes…",
  offline: "Offline — changes will sync later",
  error: "Could not save changes",
};

const STATE_CLASS: Record<SyncState, string> = {
  saved: "bg-[oklch(0.62_0.17_150)]/15 text-[oklch(0.5_0.13_150)]",
  saving: "bg-accent/15 text-accent",
  offline: "bg-[oklch(0.75_0.15_80)]/15 text-[oklch(0.55_0.13_80)]",
  error: "bg-destructive/15 text-destructive",
};

function formatTimestamp(value: SyncStatusProps["lastSynced"]) {
  if (value == null) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

/**
 * A compact, accessible status for autosave, background sync, and offline
 * workflows. Pair it with mutation state, then offer `onRetry` when recovery
 * is possible instead of leaving people at a dead end.
 */
export function SyncStatus({
  className,
  state,
  lastSynced,
  label,
  onRetry,
  ...props
}: SyncStatusProps) {
  const savedAt = state === "saved" ? formatTimestamp(lastSynced) : null;
  const canRetry = Boolean(onRetry && (state === "offline" || state === "error"));
  const text = label ?? (savedAt ? `Saved at ${savedAt}` : STATE_COPY[state]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("inline-flex items-center gap-2 text-sm", className)}
      {...props}
    >
      <span className={cn("relative flex size-2.5 shrink-0 rounded-full", STATE_CLASS[state])}>
        <span
          className={cn(
            "absolute inset-0 rounded-full",
            state === "saving" && "animate-ping opacity-70",
          )}
        />
      </span>
      <span>{text}</span>
      {canRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Retry
        </button>
      ) : null}
    </div>
  );
}
