"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { Button, type ButtonProps } from "./button";

export interface AsyncButtonProps extends Omit<ButtonProps, "onClick" | "asChild"> {
  /** A click handler that may return a promise. */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void | Promise<unknown>;
  /** Control the pending state from outside the component. */
  loading?: boolean;
  /** Content shown while an async click is pending. */
  loadingText?: React.ReactNode;
  /** Called when the async click handler rejects. */
  onError?: (error: unknown) => void;
}

/**
 * A Button that understands promises. It prevents double-submissions, exposes
 * `aria-busy`, and swaps to a compact progress indicator while work is pending.
 * Use `loading` for externally-managed mutations or return a promise from
 * `onClick` for automatic state management.
 */
export const AsyncButton = React.forwardRef<HTMLButtonElement, AsyncButtonProps>(
  function AsyncButton(
    {
      children,
      className,
      disabled,
      loading,
      loadingText = "Working…",
      onClick,
      onError,
      type = "button",
      ...props
    },
    ref,
  ) {
    const [pending, setPending] = React.useState(false);
    const isLoading = loading ?? pending;

    const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
      if (!onClick || isLoading) return;

      try {
        const result = onClick(event);
        if (result && typeof (result as Promise<unknown>).then === "function") {
          setPending(true);
          await result;
        }
      } catch (error) {
        onError?.(error);
      } finally {
        setPending(false);
      }
    };

    return (
      <Button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        className={cn("min-w-0", className)}
        asChild={false}
        onClick={handleClick}
        {...props}
      >
        {isLoading ? (
          <>
            <svg
              viewBox="0 0 24 24"
              className="size-4 animate-spin"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden
            >
              <path d="M21 12a9 9 0 1 1-2.64-6.36" strokeLinecap="round" />
            </svg>
            <span>{loadingText}</span>
          </>
        ) : (
          children
        )}
      </Button>
    );
  },
);
