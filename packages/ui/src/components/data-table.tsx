"use client";

import * as React from "react";
import { cn } from "../lib/cn";

type Accessor<T> = keyof T | ((row: T) => unknown);
type SortDirection = "asc" | "desc";
export type DataTableFilterType = "text" | "number" | "boolean" | "select" | "multi-select" | "date" | "timestamp";
type FilterValue = string | string[] | { min: string; max: string };

export interface DataTableColumn<T> {
  /** Stable identifier used for sorting, filtering, and visibility. */
  id: string;
  header: React.ReactNode;
  /** Property name or function used to read the column value. */
  accessor: Accessor<T>;
  /** Custom cell content. */
  cell?: (value: unknown, row: T) => React.ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  /** Lens control. Defaults to "select" for backward compatibility. */
  filterType?: DataTableFilterType;
  /** Override the values offered by the column filter. */
  filterOptions?: Array<{ label: string; value: string }>;
  /** Override filtering for complex values. */
  filterValue?: (value: unknown, row: T) => string;
  /** Override the comparable value used for sorting. */
  sortValue?: (value: unknown, row: T) => string | number | Date;
  className?: string;
}

export interface DataTableProps<T> extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  data: T[];
  columns: Array<DataTableColumn<T>>;
  getRowId?: (row: T, index: number) => string;
  /** Fields included in the global search. Defaults to every visible column. */
  searchKeys?: Accessor<T>[];
  searchPlaceholder?: string;
  pageSize?: number;
  selectable?: boolean;
  onSelectionChange?: (rows: T[]) => void;
  emptyState?: React.ReactNode;
}

function valueFor<T>(row: T, accessor: Accessor<T>) {
  return typeof accessor === "function" ? accessor(row) : row[accessor];
}

function text(value: unknown) {
  if (value == null) return "";
  if (value instanceof Date) return value.toLocaleDateString();
  return String(value);
}

function compareValues(a: unknown, b: unknown) {
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return text(a).localeCompare(text(b), undefined, { numeric: true, sensitivity: "base" });
}

function isFilterActive(value: FilterValue | undefined) {
  if (!value) return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object") return Boolean(value.min || value.max);
  return Boolean(value);
}

function timestamp(value: unknown) {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value;
  const parsed = Date.parse(String(value));
  return Number.isNaN(parsed) ? null : parsed;
}

function localDateTimeInput(date: Date) {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

/**
 * A feature-complete, dependency-free data table with a distinctive control
 * deck: global search, faceted filters, sortable headers, pagination, row
 * selection, density switching, and a column-visibility panel. All state is
 * local by default, keeping it easy to wire to any data source.
 */
export function DataTable<T>({
  data,
  columns,
  getRowId = (_, index) => String(index),
  searchKeys,
  searchPlaceholder = "Search this table…",
  pageSize = 6,
  selectable = false,
  onSelectionChange,
  emptyState = "No rows match your current view.",
  className,
  ...props
}: DataTableProps<T>) {
  const [query, setQuery] = React.useState("");
  const [filters, setFilters] = React.useState<Record<string, FilterValue>>({});
  const [enabledFilters, setEnabledFilters] = React.useState<Set<string>>(() => new Set());
  const [sort, setSort] = React.useState<{ id: string; direction: SortDirection } | null>(null);
  const [page, setPage] = React.useState(0);
  const [density, setDensity] = React.useState<"comfortable" | "compact">("comfortable");
  const [hidden, setHidden] = React.useState<Set<string>>(() => new Set());
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set());
  const lensMenuRef = React.useRef<HTMLDetailsElement>(null);

  const visibleColumns = columns.filter((column) => !hidden.has(column.id));
  const filterableColumns = columns.filter((column) => column.filterable);
  const enabledFilterColumns = filterableColumns.filter((column) => enabledFilters.has(column.id));
  const activeFilterCount = Object.values(filters).filter(isFilterActive).length;

  const filteredData = React.useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const keys = searchKeys ?? visibleColumns.map((column) => column.accessor);
    return data.filter((row) => {
      const matchesQuery = !normalizedQuery || keys.some((key) =>
        text(valueFor(row, key)).toLowerCase().includes(normalizedQuery),
      );
      if (!matchesQuery) return false;
      return columns.every((column) => {
        const filter = filters[column.id];
        if (!isFilterActive(filter)) return true;
        const value = valueFor(row, column.accessor);
        const candidate = column.filterValue?.(value, row) ?? text(value);
        switch (column.filterType ?? "select") {
          case "text":
            return candidate.toLowerCase().includes(String(filter).toLowerCase());
          case "number": {
            const range = filter as { min: string; max: string };
            const number = Number(value);
            return (!range.min || number >= Number(range.min)) && (!range.max || number <= Number(range.max));
          }
          case "date":
          case "timestamp": {
            const range = filter as { min: string; max: string };
            const valueTime = timestamp(value);
            if (valueTime == null) return false;
            const min = range.min ? Date.parse(range.min) : null;
            const maxBase = range.max ? Date.parse(range.max) : null;
            const max = maxBase == null ? null : column.filterType === "date" ? maxBase + 86_399_999 : maxBase;
            return (min == null || valueTime >= min) && (max == null || valueTime <= max);
          }
          case "boolean":
          case "select":
            return candidate.toLowerCase() === String(filter).toLowerCase();
          case "multi-select":
            return (filter as string[]).some((item) => item.toLowerCase() === candidate.toLowerCase());
        }
      });
    });
  }, [columns, data, filters, query, searchKeys, visibleColumns]);

  const sortedData = React.useMemo(() => {
    if (!sort) return filteredData;
    const column = columns.find((item) => item.id === sort.id);
    if (!column) return filteredData;
    return [...filteredData].sort((left, right) => {
      const leftValue = valueFor(left, column.accessor);
      const rightValue = valueFor(right, column.accessor);
      const comparison = compareValues(
        column.sortValue?.(leftValue, left) ?? leftValue,
        column.sortValue?.(rightValue, right) ?? rightValue,
      );
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [columns, filteredData, sort]);

  const pageCount = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = sortedData.slice(safePage * pageSize, (safePage + 1) * pageSize);
  const allPageSelected = pageRows.length > 0 && pageRows.every((row, index) => selected.has(getRowId(row, safePage * pageSize + index)));

  React.useEffect(() => setPage(0), [query, filters, sort, pageSize]);
  React.useEffect(() => {
    onSelectionChange?.(data.filter((row, index) => selected.has(getRowId(row, index))));
  }, [data, getRowId, onSelectionChange, selected]);

  const setFilter = (id: string, value: FilterValue) => {
    setFilters((current) => ({ ...current, [id]: value }));
  };

  const toggleMultiFilter = (id: string, value: string) => {
    const current = (filters[id] as string[] | undefined) ?? [];
    setFilter(id, current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  };

  const toggleLens = (id: string) => {
    setEnabledFilters((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    if (enabledFilters.has(id)) {
      setFilters((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
    }
  };

  const filterTypeLabel = (column: DataTableColumn<T>) => {
    const type = column.filterType ?? "select";
    return type === "multi-select" ? "Multi-select" : type === "timestamp" ? "Time window" : type.charAt(0).toUpperCase() + type.slice(1);
  };

  const optionsFor = (column: DataTableColumn<T>) => {
    if (column.filterOptions) return column.filterOptions;
    const seen = new Set<string>();
    return data.flatMap((row) => {
      const value = valueFor(row, column.accessor);
      const filterValue = column.filterValue?.(value, row) ?? text(value);
      if (!filterValue || seen.has(filterValue)) return [];
      seen.add(filterValue);
      return [{ label: filterValue, value: filterValue }];
    });
  };

  const toggleSort = (column: DataTableColumn<T>) => {
    if (!column.sortable) return;
    setSort((current) =>
      current?.id === column.id
        ? { id: column.id, direction: current.direction === "asc" ? "desc" : "asc" }
        : { id: column.id, direction: "asc" },
    );
  };

  const togglePageSelection = () => {
    setSelected((current) => {
      const next = new Set(current);
      pageRows.forEach((row, index) => {
        const id = getRowId(row, safePage * pageSize + index);
        if (allPageSelected) next.delete(id);
        else next.add(id);
      });
      return next;
    });
  };

  const renderFilterControl = (column: DataTableColumn<T>) => {
    const type = column.filterType ?? "select";
    const current = filters[column.id];
    const shell = "flex items-center gap-1 rounded-full border border-border bg-bg/65 py-1 pl-2.5 pr-1 text-xs text-muted transition-colors focus-within:border-accent";

    if (type === "text") {
      return <label key={column.id} className={shell}>
        <span>{column.header}</span>
        <input value={typeof current === "string" ? current : ""} onChange={(event) => setFilter(column.id, event.target.value)} placeholder="contains…" className="w-24 bg-transparent px-1 font-medium text-fg outline-none placeholder:text-muted" />
      </label>;
    }

    if (type === "number") {
      const range = typeof current === "object" && !Array.isArray(current) ? current : { min: "", max: "" };
      return <div key={column.id} className={shell}>
        <span>{column.header}</span>
        <input type="number" value={range.min} onChange={(event) => setFilter(column.id, { ...range, min: event.target.value })} placeholder="min" aria-label={`${text(column.header)} minimum`} className="w-12 bg-transparent text-center font-medium text-fg outline-none placeholder:text-muted" />
        <span className="text-muted/60">—</span>
        <input type="number" value={range.max} onChange={(event) => setFilter(column.id, { ...range, max: event.target.value })} placeholder="max" aria-label={`${text(column.header)} maximum`} className="w-12 bg-transparent text-center font-medium text-fg outline-none placeholder:text-muted" />
      </div>;
    }

    if (type === "date") {
      const range = typeof current === "object" && !Array.isArray(current) ? current : { min: "", max: "" };
      return <div key={column.id} className={shell}>
        <svg viewBox="0 0 24 24" className="ml-0.5 size-3.5 text-accent" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 10h18" /></svg>
        <span>{column.header}</span>
        <input type="date" value={range.min} onChange={(event) => setFilter(column.id, { ...range, min: event.target.value })} aria-label={`${text(column.header)} from date`} className="w-28 bg-transparent text-[0.68rem] font-medium text-fg outline-none" />
        <span className="text-muted/60">→</span>
        <input type="date" value={range.max} onChange={(event) => setFilter(column.id, { ...range, max: event.target.value })} aria-label={`${text(column.header)} through date`} className="w-28 bg-transparent text-[0.68rem] font-medium text-fg outline-none" />
      </div>;
    }

    if (type === "timestamp") {
      const range = typeof current === "object" && !Array.isArray(current) ? current : { min: "", max: "" };
      const setPreset = (hours: number) => {
        const now = new Date();
        setFilter(column.id, { min: localDateTimeInput(new Date(now.getTime() - hours * 3_600_000)), max: localDateTimeInput(now) });
      };
      return <details key={column.id} className="group relative">
        <summary className={cn(shell, "cursor-pointer list-none pr-2 hover:border-accent")}>
          <svg viewBox="0 0 24 24" className="size-3.5 text-accent" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3 2" /></svg>
          <span>{column.header}</span>
          <span className={cn("ml-1 rounded-full px-1.5 py-0.5 font-mono text-[0.62rem]", isFilterActive(range) ? "bg-accent text-accent-fg" : "bg-surface-strong")}>{isFilterActive(range) ? "Set" : "Any time"}</span>
        </summary>
        <div className="absolute left-0 z-20 mt-2 w-72 rounded-xl border border-border bg-popover p-3 shadow-xl">
          <div className="mb-2 flex items-center justify-between font-mono text-[0.62rem] uppercase tracking-wider text-muted"><span>Time window</span><button type="button" onClick={() => setFilter(column.id, { min: "", max: "" })} className="text-accent hover:underline">Clear</button></div>
          <label className="block text-[0.68rem] text-muted">From<input type="datetime-local" value={range.min} onChange={(event) => setFilter(column.id, { ...range, min: event.target.value })} className="mt-1 w-full rounded-lg border border-border bg-bg px-2 py-1.5 text-xs text-fg outline-none focus:border-accent" /></label>
          <label className="mt-2 block text-[0.68rem] text-muted">To<input type="datetime-local" value={range.max} onChange={(event) => setFilter(column.id, { ...range, max: event.target.value })} className="mt-1 w-full rounded-lg border border-border bg-bg px-2 py-1.5 text-xs text-fg outline-none focus:border-accent" /></label>
          <div className="mt-3 flex gap-1.5"><button type="button" onClick={() => setPreset(24)} className="rounded-md border border-border px-2 py-1 text-[0.65rem] font-medium text-muted hover:border-accent hover:text-accent">Past 24h</button><button type="button" onClick={() => setPreset(24 * 7)} className="rounded-md border border-border px-2 py-1 text-[0.65rem] font-medium text-muted hover:border-accent hover:text-accent">Past 7d</button></div>
        </div>
      </details>;
    }

    if (type === "boolean") {
      const value = typeof current === "string" ? current : "";
      return <div key={column.id} className={cn(shell, "gap-0 overflow-hidden pr-0")}>
        <span className="mr-1">{column.header}</span>
        {[{ label: "Any", value: "" }, { label: "True", value: "true" }, { label: "False", value: "false" }].map((option) => (
          <button key={option.value || "any"} type="button" onClick={() => setFilter(column.id, option.value)} className={cn("rounded-full px-2 py-1 text-[0.68rem] font-medium transition-colors", value === option.value ? "bg-accent text-accent-fg shadow-sm" : "hover:bg-surface-strong hover:text-fg")}>{option.label}</button>
        ))}
      </div>;
    }

    if (type === "multi-select") {
      const selectedOptions = Array.isArray(current) ? current : [];
      return <details key={column.id} className="group relative">
        <summary className={cn(shell, "cursor-pointer list-none pr-2 hover:border-accent")}>
          <span>{column.header}</span>
          <span className={cn("ml-1 rounded-full px-1.5 py-0.5 font-mono text-[0.62rem]", selectedOptions.length ? "bg-accent text-accent-fg" : "bg-surface-strong")}>{selectedOptions.length || "All"}</span>
        </summary>
        <div className="absolute left-0 z-20 mt-2 w-52 rounded-xl border border-border bg-popover p-2 shadow-xl">
          <div className="mb-1 flex items-center justify-between px-2 py-1 font-mono text-[0.62rem] uppercase tracking-wider text-muted"><span>{column.header}</span>{selectedOptions.length ? <button type="button" onClick={() => setFilter(column.id, [])} className="text-accent hover:underline">Clear</button> : null}</div>
          {optionsFor(column).map((option) => <label key={option.value} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm text-fg hover:bg-surface-strong"><input type="checkbox" checked={selectedOptions.includes(option.value)} onChange={() => toggleMultiFilter(column.id, option.value)} className="accent-[var(--color-accent)]" />{option.label}</label>)}
        </div>
      </details>;
    }

    return <label key={column.id} className={shell}>
      <span>{column.header}</span>
      <select value={typeof current === "string" ? current : ""} onChange={(event) => setFilter(column.id, event.target.value)} className="max-w-28 cursor-pointer bg-transparent font-medium text-fg outline-none">
        <option value="">All</option>
        {optionsFor(column).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>;
  };

  return (
    <div className={cn("min-w-0 max-w-full overflow-hidden rounded-2xl border border-border bg-card shadow-sm", className)} {...props}>
      <div className="border-b border-border bg-[linear-gradient(120deg,color-mix(in_oklab,var(--color-accent)_8%,transparent),transparent_45%)] p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="group flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-border bg-bg/80 px-3 py-2.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-ring">
            <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted transition-colors group-focus-within:text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={searchPlaceholder} className="min-w-0 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-muted" />
            {query ? <button type="button" onClick={() => setQuery("")} className="rounded p-0.5 text-muted hover:bg-surface-strong hover:text-fg" aria-label="Clear search">×</button> : null}
          </label>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-lg border border-border bg-bg/70 px-2.5 py-2 font-mono text-[0.65rem] uppercase tracking-wider text-muted sm:inline">{filteredData.length} rows</span>
            <button type="button" onClick={() => setDensity((value) => value === "comfortable" ? "compact" : "comfortable")} className="rounded-lg border border-border bg-bg/70 px-2.5 py-2 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent" aria-label="Toggle table density">{density === "comfortable" ? "Compact" : "Comfort"}</button>
            <details className="group relative">
              <summary className="cursor-pointer list-none rounded-lg border border-border bg-bg/70 px-2.5 py-2 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent">Columns <span className="ml-1 text-accent">{visibleColumns.length}/{columns.length}</span></summary>
              <div className="absolute right-0 z-20 mt-2 w-48 rounded-xl border border-border bg-popover p-2 shadow-xl">
                {columns.map((column) => (
                  <label key={column.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm text-fg hover:bg-surface-strong">
                    <input type="checkbox" checked={!hidden.has(column.id)} onChange={() => setHidden((current) => { const next = new Set(current); if (next.has(column.id)) next.delete(column.id); else next.add(column.id); return next; })} className="accent-[var(--color-accent)]" />
                    {column.header}
                  </label>
                ))}
              </div>
            </details>
          </div>
        </div>
        {filterableColumns.length ? (
          <div className="mt-3 border-t border-border/70 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted">Lens lab</span>
              <details ref={lensMenuRef} className="group relative">
                <summary className="cursor-pointer list-none rounded-full border border-accent/40 bg-accent/5 px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-fg">+ Add filter <span className="ml-1 font-mono text-[0.62rem] opacity-75">{enabledFilterColumns.length}/{filterableColumns.length}</span></summary>
                <div className="absolute left-0 z-30 mt-2 w-60 rounded-xl border border-border bg-popover p-2 shadow-xl">
                  <div className="mb-1 flex items-center justify-between px-2 pb-1 pt-0.5">
                    <p className="font-mono text-[0.6rem] uppercase tracking-[0.15em] text-muted">Choose lenses</p>
                    <button type="button" onClick={() => lensMenuRef.current?.removeAttribute("open")} className="rounded px-1.5 py-0.5 text-[0.65rem] font-semibold text-accent hover:bg-accent/10">Done</button>
                  </div>
                  {filterableColumns.map((column) => {
                    const enabled = enabledFilters.has(column.id);
                    return <button key={column.id} type="button" onClick={() => toggleLens(column.id)} className={cn("flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm transition-colors", enabled ? "bg-accent/10 text-accent" : "text-fg hover:bg-surface-strong")}><span>{column.header}</span><span className="font-mono text-[0.6rem] uppercase tracking-wider text-muted">{enabled ? "Added" : filterTypeLabel(column)}</span></button>;
                  })}
                </div>
              </details>
              {enabledFilterColumns.length ? <span className="text-xs text-muted">Choose a filter card below to refine the view.</span> : <span className="text-xs text-muted">Pick a lens to explore text, ranges, facets, and time windows.</span>}
              {activeFilterCount || query ? <button type="button" onClick={() => { setFilters({}); setQuery(""); }} className="ml-auto rounded-full px-2 py-1 text-xs font-medium text-accent hover:bg-accent/10">Reset view</button> : null}
            </div>
            {enabledFilterColumns.length ? <div className="mt-3 flex flex-wrap items-center gap-2">{enabledFilterColumns.map(renderFilterControl)}</div> : null}
          </div>
        ) : null}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-fixed border-collapse text-left">
          <thead className="bg-surface/60">
            <tr className="border-b border-border">
              {selectable ? <th className="w-11 px-4 py-3"><input type="checkbox" checked={allPageSelected} onChange={togglePageSelection} aria-label="Select visible rows" className="accent-[var(--color-accent)]" /></th> : null}
              {visibleColumns.map((column) => {
                const isSorted = sort?.id === column.id;
                return <th key={column.id} className={cn("whitespace-nowrap px-4 py-3 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.13em] text-muted", column.className)}>
                  <button type="button" disabled={!column.sortable} onClick={() => toggleSort(column)} className={cn("inline-flex items-center gap-1.5", column.sortable && "cursor-pointer hover:text-accent disabled:cursor-default")}>{column.header}{column.sortable ? <span className={cn("text-sm leading-none", isSorted ? "text-accent" : "text-muted/50")}>{isSorted ? sort.direction === "asc" ? "↑" : "↓" : "↕"}</span> : null}</button>
                </th>;
              })}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, index) => {
              const id = getRowId(row, safePage * pageSize + index);
              return <tr key={id} className={cn("group border-b border-border/70 last:border-0 transition-colors hover:bg-accent/[0.035]", selected.has(id) && "bg-accent/[0.06]")}>
                {selectable ? <td className="px-4"><input type="checkbox" checked={selected.has(id)} onChange={() => setSelected((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; })} aria-label={`Select row ${index + 1}`} className="accent-[var(--color-accent)]" /></td> : null}
                {visibleColumns.map((column) => { const value = valueFor(row, column.accessor); return <td key={column.id} className={cn(density === "compact" ? "px-4 py-2.5" : "px-4 py-4", "max-w-0 truncate text-sm text-fg", column.className)}>{column.cell ? column.cell(value, row) : text(value)}</td>; })}
              </tr>;
            })}
            {!pageRows.length ? <tr><td colSpan={visibleColumns.length + (selectable ? 1 : 0)} className="px-4 py-14 text-center text-sm text-muted">{emptyState}</td></tr> : null}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface/35 px-4 py-3">
        <span className="font-mono text-[0.65rem] uppercase tracking-[0.13em] text-muted">{selected.size ? `${selected.size} selected · ` : ""}Page {safePage + 1} of {pageCount}</span>
        <div className="flex items-center gap-1.5">
          <button type="button" disabled={safePage === 0} onClick={() => setPage(0)} className="rounded-md px-2 py-1 text-xs text-muted hover:bg-surface-strong disabled:opacity-35">First</button>
          <button type="button" disabled={safePage === 0} onClick={() => setPage((value) => Math.max(0, value - 1))} className="rounded-md px-2 py-1 text-xs text-muted hover:bg-surface-strong disabled:opacity-35">Prev</button>
          <button type="button" disabled={safePage === pageCount - 1} onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))} className="rounded-md px-2 py-1 text-xs text-muted hover:bg-surface-strong disabled:opacity-35">Next</button>
          <button type="button" disabled={safePage === pageCount - 1} onClick={() => setPage(pageCount - 1)} className="rounded-md px-2 py-1 text-xs text-muted hover:bg-surface-strong disabled:opacity-35">Last</button>
        </div>
      </div>
    </div>
  );
}
