"use client";

import * as React from "react";
import { cn } from "../lib/cn";

const DROPZONE_ANIMATION_CSS = `
@keyframes sui-dropzone-forge-in { from { opacity: 0; transform: scale(.92); } to { opacity: 1; transform: scale(1); } }
@keyframes sui-dropzone-orbit { to { transform: rotate(360deg); } }
@keyframes sui-dropzone-core { 0% { opacity: 0; transform: scale(.25) rotate(-25deg); } 60% { opacity: 1; transform: scale(1.12) rotate(4deg); } 100% { opacity: 1; transform: scale(1) rotate(0); } }
@keyframes sui-dropzone-pulse { 0%,100% { transform: scale(.9); opacity: .55; } 50% { transform: scale(1.08); opacity: 1; } }
@keyframes sui-dropzone-particle { 0% { opacity: 0; transform: rotate(var(--sui-angle)) translateY(5px) scale(.3); } 35% { opacity: 1; } 100% { opacity: 0; transform: rotate(var(--sui-angle)) translateY(-52px) scale(1); } }
@keyframes sui-dropzone-card { from { opacity: 0; transform: translateY(18px) scale(.94); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes sui-dropzone-sheen { from { transform: translateX(-135%) skewX(-18deg); } to { transform: translateX(170%) skewX(-18deg); } }
.sui-dropzone-forge { animation: sui-dropzone-forge-in .5s cubic-bezier(.16,1,.3,1) both; }
.sui-dropzone-orbit { animation: sui-dropzone-orbit 5.5s linear infinite; }
.sui-dropzone-orbit--reverse { animation-direction: reverse; animation-duration: 8s; }
.sui-dropzone-core { animation: sui-dropzone-core .72s cubic-bezier(.16,1,.3,1) both; box-shadow: 0 0 0 7px color-mix(in oklab, var(--sui-accent) 12%, transparent), 0 0 42px color-mix(in oklab, var(--sui-accent) 42%, transparent); }
.sui-dropzone-core::after { content: ""; position: absolute; inset: -7px; border: 1px solid color-mix(in oklab, var(--sui-accent) 48%, transparent); border-radius: inherit; animation: sui-dropzone-pulse 1.8s ease-in-out infinite; }
.sui-dropzone-particle { animation: sui-dropzone-particle .85s cubic-bezier(.16,1,.3,1) both; animation-delay: calc(var(--sui-index) * 45ms + 80ms); }
.sui-dropzone-file { animation: sui-dropzone-card .5s cubic-bezier(.16,1,.3,1) both; animation-delay: calc(var(--sui-index) * 80ms + 190ms); }
.sui-dropzone-file::after { content: ""; position: absolute; inset: 0; width: 35%; background: linear-gradient(90deg, transparent, color-mix(in oklab, white 50%, transparent), transparent); animation: sui-dropzone-sheen .8s cubic-bezier(.16,1,.3,1) both; animation-delay: calc(var(--sui-index) * 80ms + 440ms); }
@media (prefers-reduced-motion: reduce) { .sui-dropzone-forge, .sui-dropzone-orbit, .sui-dropzone-core, .sui-dropzone-core::after, .sui-dropzone-particle, .sui-dropzone-file, .sui-dropzone-file::after { animation: none; } }
`;

export interface FileDropzoneProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onDrop"> {
  /** Files accepted by the native picker, e.g. "image/*,.pdf". */
  accept?: string;
  /** Allow selecting more than one file. Default: false. */
  multiple?: boolean;
  /** Maximum accepted file size in bytes. */
  maxSize?: number;
  /** Maximum number of accepted files. */
  maxFiles?: number;
  disabled?: boolean;
  /** Called with validated files from browsing or dropping. */
  onFiles?: (files: File[]) => void;
  /** Called with a concise rejection reason and the rejected files. */
  onReject?: (reason: string, files: File[]) => void;
  label?: React.ReactNode;
  description?: React.ReactNode;
}

function matchesAccept(file: File, accept?: string) {
  if (!accept) return true;
  return accept.split(",").some((raw) => {
    const rule = raw.trim().toLowerCase();
    if (!rule) return true;
    if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1));
    return file.type === rule;
  });
}

function fileKind(file: File) {
  const extension = file.name.split(".").pop();
  return extension ? extension.slice(0, 4).toUpperCase() : "FILE";
}

function fileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * A browseable, keyboard-accessible drag-and-drop target with client-side
 * accept, size, and count validation. It intentionally returns File objects
 * rather than owning uploads, so it works with any storage or form stack.
 */
export function FileDropzone({
  accept,
  className,
  multiple = false,
  maxSize,
  maxFiles = multiple ? undefined : 1,
  disabled = false,
  onFiles,
  onReject,
  label = "Drop files here or browse",
  description,
  ...props
}: FileDropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);
  const [selectedFiles, setSelectedFiles] = React.useState<File[]>([]);
  const [selectionKey, setSelectionKey] = React.useState(0);

  const handleFiles = (list: FileList | File[]) => {
    const candidates = Array.from(list);
    const accepted = candidates.filter((file) => matchesAccept(file, accept));
    const rejected = candidates.filter((file) => !matchesAccept(file, accept));

    if (rejected.length) onReject?.("Unsupported file type.", rejected);
    if (maxSize) {
      const tooLarge = accepted.filter((file) => file.size > maxSize);
      if (tooLarge.length) onReject?.("File is larger than the allowed size.", tooLarge);
      accepted.splice(0, accepted.length, ...accepted.filter((file) => file.size <= maxSize));
    }
    if (maxFiles && accepted.length > maxFiles) {
      onReject?.(`Select up to ${maxFiles} file${maxFiles === 1 ? "" : "s"}.`, accepted.slice(maxFiles));
      accepted.splice(maxFiles);
    }
    if (accepted.length) {
      setSelectedFiles(accepted);
      setSelectionKey((key) => key + 1);
      onFiles?.(accepted);
    }
  };

  return (
    <div
      {...props}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(event) => {
        if (!disabled && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragEnter={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={(event) => {
        if (event.currentTarget === event.target) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (!disabled) handleFiles(event.dataTransfer.files);
      }}
      className={cn(
        "relative flex min-h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-border-strong bg-surface/50 px-6 py-8 text-center outline-none transition-colors hover:border-accent hover:bg-accent/5 focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none",
        dragging && "border-accent bg-accent/10",
        selectedFiles.length > 0 && "border-solid border-accent/50 bg-[radial-gradient(circle_at_50%_0%,color-mix(in_oklab,var(--color-accent)_16%,transparent),transparent_55%)]",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <style>{DROPZONE_ANIMATION_CSS}</style>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(event) => {
          if (event.target.files) handleFiles(event.target.files);
          event.target.value = "";
        }}
      />
      {selectedFiles.length ? (
        <div key={selectionKey} className="sui-dropzone-forge relative z-10 flex w-full max-w-md flex-col items-center">
          <div className="relative mb-5 flex size-20 items-center justify-center">
            <span className="sui-dropzone-orbit absolute inset-0 rounded-full border border-dashed border-accent/50">
              <i className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-accent shadow-[0_0_12px_var(--color-accent)]" />
            </span>
            <span className="sui-dropzone-orbit sui-dropzone-orbit--reverse absolute inset-2 rounded-full border border-accent/25">
              <i className="absolute top-1/2 -right-1 size-1.5 -translate-y-1/2 rounded-full bg-accent-3" />
            </span>
            {Array.from({ length: 8 }, (_, index) => (
              <i
                key={index}
                className="sui-dropzone-particle absolute left-1/2 top-1/2 size-1 rounded-full bg-accent-3"
                style={{ "--sui-index": index, "--sui-angle": `${index * 45}deg` } as React.CSSProperties}
              />
            ))}
            <span className="sui-dropzone-core relative flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-fg">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M7 3.5h7l3 3V20.5H7zM14 3.5v4h3" />
                <path d="m9.5 14 1.7 1.7 3.5-3.5" />
              </svg>
            </span>
          </div>
          <div className="mb-3">
            <span className="block text-base font-semibold text-fg">{selectedFiles.length === 1 ? "File forged" : `${selectedFiles.length} files forged`}</span>
            <span className="mt-1 block text-xs font-medium uppercase tracking-[0.16em] text-accent">Ready for upload</span>
          </div>
          <div className="grid w-full gap-2 sm:grid-cols-3">
            {selectedFiles.slice(0, 3).map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="sui-dropzone-file relative overflow-hidden rounded-lg border border-border bg-bg/70 px-3 py-2 text-left shadow-sm"
                style={{ "--sui-index": index } as React.CSSProperties}
              >
                <span className="mb-1 inline-flex rounded bg-accent/10 px-1.5 py-0.5 font-mono text-[0.6rem] font-semibold tracking-wider text-accent">{fileKind(file)}</span>
                <span className="block truncate text-xs font-medium text-fg">{file.name}</span>
                <span className="block text-[0.65rem] text-muted">{fileSize(file.size)}</span>
              </div>
            ))}
          </div>
          {selectedFiles.length > 3 ? <span className="mt-2 text-xs text-muted">+{selectedFiles.length - 3} more files</span> : null}
          <span className="mt-4 text-xs font-medium text-muted">Click to choose different files</span>
        </div>
      ) : (
        <>
          <svg viewBox="0 0 24 24" className="mb-3 size-6 text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 16V4m0 0L8 8m4-4 4 4M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4" />
          </svg>
          <span className="font-medium text-fg">{label}</span>
          {description ? <span className="mt-1 text-sm text-muted">{description}</span> : null}
        </>
      )}
    </div>
  );
}
