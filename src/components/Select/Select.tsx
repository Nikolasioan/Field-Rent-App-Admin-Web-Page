import { useId, type ReactNode, type SelectHTMLAttributes } from "react";

import { FieldShell, inputClasses } from "@/components/FormField/FormField";
import { cn } from "@/lib/cn";

export interface Option {
  value: string;
  label: string;
}

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "onChange"> {
  label?: ReactNode;
  hint?: ReactNode;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  wrapperClassName?: string;
}

export function Select({ label, hint, options, value, onChange, id, className, wrapperClassName, ...props }: SelectProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell id={fieldId} label={label} hint={hint} className={wrapperClassName}>
      <select
        id={fieldId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(inputClasses, "cursor-pointer pr-9", className)}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
