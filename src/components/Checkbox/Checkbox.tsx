import { useId, type ReactNode } from "react";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
}

export function Checkbox({ checked, onChange, label, hint, disabled }: CheckboxProps) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 size-4 cursor-pointer rounded accent-[var(--accent)]"
      />
      <label htmlFor={id} className="cursor-pointer text-sm leading-snug text-fg">
        {label}
        {hint && <span className="mt-0.5 block text-xs text-fg-muted">{hint}</span>}
      </label>
    </div>
  );
}
