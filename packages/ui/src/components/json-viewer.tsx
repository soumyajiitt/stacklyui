"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

export interface JsonViewerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  value: JsonValue;
  /** Number of levels expanded on first render. Defaults to 2. */
  defaultExpandedDepth?: number;
  /** Show a key and value search field. */
  searchable?: boolean;
  /** Show copy actions for values and JSON paths. */
  copyable?: boolean;
}

function kindOf(value: JsonValue) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value === "object" ? "object" : typeof value;
}

function displayValue(value: JsonValue) {
  if (typeof value === "string") return JSON.stringify(value);
  if (value === null) return "null";
  return String(value);
}

function pathLabel(path: Array<string | number>) {
  return path.reduce<string>((result, part) => {
    if (typeof part === "number") return `${result}[${part}]`;
    return /^[A-Za-z_$][\w$]*$/.test(part)
      ? (result ? `${result}.${part}` : part)
      : `${result}[${JSON.stringify(part)}]`;
  }, "$");
}

function initialExpanded(value: JsonValue, depth: number) {
  const paths = new Set<string>(["$"]);
  const visit = (node: JsonValue, path: Array<string | number>, level: number) => {
    if (level >= depth || node === null || typeof node !== "object") return;
    const entries = Array.isArray(node) ? node.map((item, index) => [index, item] as const) : Object.entries(node);
    for (const [key, child] of entries) {
      if (child !== null && typeof child === "object") {
        const childPath = [...path, key];
        paths.add(pathLabel(childPath));
        visit(child, childPath, level + 1);
      }
    }
  };
  visit(value, [], 0);
  return paths;
}

export function JsonViewer({
  value,
  defaultExpandedDepth = 2,
  searchable = true,
  copyable = true,
  className,
  ...props
}: JsonViewerProps) {
  const [query, setQuery] = React.useState("");
  const [expanded, setExpanded] = React.useState<Set<string>>(() => initialExpanded(value, defaultExpandedDepth));
  const [copied, setCopied] = React.useState("");
  const normalizedQuery = query.trim().toLowerCase();

  React.useEffect(() => {
    if (!normalizedQuery) return;
    const ancestors = new Set<string>();
    const visit = (node: JsonValue, path: Array<string | number>) => {
      if (node === null || typeof node !== "object") return false;
      const entries = Array.isArray(node) ? node.map((item, index) => [index, item] as const) : Object.entries(node);
      let hasMatch = false;
      for (const [key, child] of entries) {
        const childPath = [...path, key];
        const direct = `${String(key)} ${displayValue(child)}`.toLowerCase().includes(normalizedQuery);
        const nested = visit(child, childPath);
        if (direct || nested) {
          hasMatch = true;
          ancestors.add(pathLabel(path));
        }
      }
      return hasMatch;
    };
    visit(value, []);
    setExpanded((current) => new Set([...current, ...ancestors]));
  }, [normalizedQuery, value]);

  const copy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      window.setTimeout(() => setCopied((current) => current === id ? "" : current), 1400);
    } catch {
      setCopied("");
    }
  };

  const toggle = (path: string) => setExpanded((current) => {
    const next = new Set(current);
    if (next.has(path)) next.delete(path);
    else next.add(path);
    return next;
  });

  const renderNode = (node: JsonValue, key: string | number | null, path: Array<string | number>, depth: number): React.ReactNode => {
    const pathId = pathLabel(path);
    const kind = kindOf(node);
    const branch = kind === "object" || kind === "array";
    const entries = node !== null && typeof node === "object"
      ? (Array.isArray(node) ? node.map((item, index) => [index, item] as const) : Object.entries(node))
      : [];
    const open = expanded.has(pathId);
    const keyText = key === null ? null : String(key);
    const rowMatches = normalizedQuery && `${keyText ?? ""} ${displayValue(node)}`.toLowerCase().includes(normalizedQuery);
    const descendantMatches = normalizedQuery && branch && entries.some(([childKey, child]) => {
      return `${String(childKey)} ${displayValue(child)}`.toLowerCase().includes(normalizedQuery)
        || (child !== null && typeof child === "object" && JSON.stringify(child).toLowerCase().includes(normalizedQuery));
    });
    if (normalizedQuery && !rowMatches && !descendantMatches) return null;

    return (
      <div key={pathId}>
        <div className={cn("group flex min-h-7 items-center gap-1 rounded px-1 font-mono text-xs hover:bg-muted/40", rowMatches && "bg-accent/10")} style={{ paddingLeft: `${depth * 16 + 4}px` }}>
          {branch ? (
            <button type="button" aria-label={`${open ? "Collapse" : "Expand"} ${pathId}`} aria-expanded={open} onClick={() => toggle(pathId)} className="grid size-4 shrink-0 place-items-center text-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span aria-hidden="true">{open ? "⌄" : "›"}</span>
            </button>
          ) : <span className="w-4 shrink-0" />}
          {keyText !== null && <><span className="text-[oklch(0.72_0.13_230)]">{/^\d+$/.test(keyText) ? keyText : JSON.stringify(keyText)}</span><span className="text-muted">:</span></>}
          {branch ? (
            <span className="text-muted">{Array.isArray(node) ? `Array(${entries.length})` : `{${entries.length}}`}{!open && <span> {Array.isArray(node) ? "[ … ]" : "{ … }"}</span>}</span>
          ) : <span className={cn(kind === "string" && "text-[oklch(0.72_0.16_145)]", kind === "number" && "text-[oklch(0.76_0.14_70)]", kind === "boolean" && "text-[oklch(0.72_0.14_300)]", kind === "null" && "text-muted")}>{displayValue(node)}</span>}
          {copyable && <span className="ml-auto hidden items-center gap-2 group-hover:flex group-focus-within:flex"><button type="button" onClick={() => copy(pathId, `${pathId}:path`)} className="text-[10px] text-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{copied === `${pathId}:path` ? "Path copied" : "Copy path"}</button><button type="button" onClick={() => copy(JSON.stringify(node, null, 2), `${pathId}:value`)} className="text-[10px] text-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{copied === `${pathId}:value` ? "Copied" : "Copy value"}</button></span>}
        </div>
        {branch && open && entries.map(([childKey, child]) => renderNode(child, childKey, [...path, childKey], depth + 1))}
      </div>
    );
  };

  return (
    <div className={cn("overflow-hidden rounded-xl border border-border bg-background text-fg", className)} {...props}>
      {searchable && <div className="flex items-center gap-2 border-b border-border px-3 py-2"><span className="text-muted" aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search keys and values…" aria-label="Search JSON" className="min-w-0 flex-1 bg-transparent font-mono text-xs outline-none placeholder:text-muted" />{query && <button type="button" onClick={() => setQuery("")} className="text-xs text-muted hover:text-fg">Clear</button>}</div>}
      <div className="max-h-[28rem] overflow-auto p-2" role="tree" aria-label="JSON data">{renderNode(value, null, [], 0)}</div>
    </div>
  );
}
