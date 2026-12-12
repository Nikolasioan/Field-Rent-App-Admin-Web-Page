import { cn } from "@/lib/cn";

interface SegmentedControlProps<V extends string> {
  value: V;
  onChange: (value: V) => void;
  options: { value: V; label: string }[];
  label: string;
}

/** A small set of mutually exclusive choices (period, theme, language). */
export function SegmentedControl<V extends string>({ value, onChange, options, label }: SegmentedControlProps<V>) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-xl bg-surface-muted p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
            option.value === value ? "bg-surface text-fg shadow-sm ring-1 ring-line" : "text-fg-muted hover:text-fg",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
