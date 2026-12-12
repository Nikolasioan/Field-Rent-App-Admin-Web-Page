import { useId } from "react";

import type { Option } from "@/components/Select/Select";
import { cn } from "@/lib/cn";

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  /** The value that means "no filter" (shown neutral); "" by default. */
  neutral?: string;
}

/** A compact filter: "Status: Live ▾". Highlighted while it filters something. */
export function FilterSelect({ label, value, onChange, options, neutral = "" }: FilterSelectProps) {
  const id = useId();
  const active = value !== neutral;
  return (
    <div
      className={cn(
        "relative inline-flex h-9 items-center rounded-full text-sm ring-1 transition-colors focus-within:ring-2 focus-within:ring-accent",
        active ? "bg-info-soft text-fg ring-accent/40" : "bg-surface text-fg ring-line hover:bg-surface-muted",
      )}
    >
      <label htmlFor={id} className="pointer-events-none whitespace-nowrap pl-3.5 text-fg-muted">
        {label}:
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "field-sizing-content h-full cursor-pointer appearance-none bg-transparent pl-1.5 pr-8 font-medium outline-none",
          active && "text-accent",
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute right-3 size-3.5 text-fg-subtle"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}
