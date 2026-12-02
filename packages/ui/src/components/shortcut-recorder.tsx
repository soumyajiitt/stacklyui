"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export type Shortcut = string[];

export interface ShortcutRecorderProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "onKeyDown" | "value"> {
  /** A controlled shortcut, in canonical order (e.g. ["Meta", "Shift", "K"]). */
  value?: Shortcut;
  /** Initial shortcut for uncontrolled use. */
  defaultValue?: Shortcut;
  /** Called after a complete non-modifier shortcut is recorded. */
  onValueChange?: (shortcut: Shortcut) => void;
  /** Visible label for the recorder. */
  label?: string;
  /** Show a clear control when a shortcut is present. Default: true. */
  clearable?: boolean;
}

const MODIFIER_KEYS = new Set(["Meta", "Control", "Alt", "Shift"]);

const KEY_LABELS: Record<string, string> = {
  Meta: "⌘",
  Control: "Ctrl",
  Alt: "⌥",
  Shift: "⇧",
  " ": "Space",
  Escape: "Esc",
  Backspace: "Backspace",
  Delete: "Delete",
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
};

function keyLabel(key: string) {
  return KEY_LABELS[key] ?? (key.length === 1 ? key.toUpperCase() : key);
}

function canonicalShortcut(event: React.KeyboardEvent<HTMLButtonElement>): Shortcut {
  const keys: Shortcut = [];
  if (event.metaKey) keys.push("Meta");
  if (event.ctrlKey) keys.push("Control");
  if (event.altKey) keys.push("Alt");
  if (event.shiftKey) keys.push("Shift");
  if (!MODIFIER_KEYS.has(event.key)) keys.push(event.key);
  return keys;
}

/**
 * An input-like control that records a keyboard shortcut without requiring a
 * global event listener. It stores keys in a portable, canonical array while
 * presenting compact keycaps for settings and command-preference screens.
 */
export function ShortcutRecorder({
  className,
  value,
  defaultValue = [],
  onValueChange,
  label = "Keyboard shortcut",
  clearable = true,
  disabled,
  ...props
}: ShortcutRecorderProps) {
  const [internalValue, setInternalValue] = React.useState<Shortcut>(defaultValue);
  const [recording, setRecording] = React.useState(false);
  const shortcut = value ?? internalValue;

  const update = (next: Shortcut) => {
    if (value === undefined) setInternalValue(next);
    onValueChange?.(next);
  };

  const clear = () => update([]);

  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <button
        {...props}
        type="button"
        disabled={disabled}
        aria-label={label}
        aria-pressed={recording}
        onFocus={() => setRecording(true)}
        onBlur={() => setRecording(false)}
        onKeyDown={(event) => {
          if (event.key === "Tab") return;
          if (event.key === "Escape") {
            event.currentTarget.blur();
            return;
          }
          event.preventDefault();
          const next = canonicalShortcut(event);
          if (next.length > 0 && !MODIFIER_KEYS.has(event.key)) update(next);
        }}
        className={cn(
          "inline-flex min-h-10 min-w-44 items-center justify-center gap-1 rounded-lg border border-border-strong bg-bg px-3 py-2 font-mono text-sm text-fg outline-none transition-colors focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
          recording && "border-accent bg-accent/5",
        )}
      >
        {recording ? (
          <span className="text-muted">Press a shortcut…</span>
        ) : shortcut.length ? (
          shortcut.map((key, index) => (
            <React.Fragment key={`${key}-${index}`}>
              {index > 0 ? <span className="text-muted">+</span> : null}
              <kbd className="rounded border border-border bg-surface-strong px-1.5 py-0.5 text-xs shadow-sm">
                {keyLabel(key)}
              </kbd>
            </React.Fragment>
          ))
        ) : (
          <span className="text-muted">Set shortcut</span>
        )}
      </button>
      {clearable && shortcut.length > 0 && !disabled ? (
        <button
          type="button"
          onClick={clear}
          className="rounded-md px-1.5 py-1 text-xs font-medium text-muted transition-colors hover:bg-surface-strong hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Clear
        </button>
      ) : null}
    </div>
  );
}
