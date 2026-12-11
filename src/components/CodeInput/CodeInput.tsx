import { forwardRef } from "react";

import { TextField } from "@/components/FormField/FormField";

interface CodeInputProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  hint?: string;
  error?: string;
  /** Recovery codes are letters and digits (abcd-efgh-jk); authenticator codes are 6 digits. */
  recovery?: boolean;
  autoFocus?: boolean;
}

export const CodeInput = forwardRef<HTMLInputElement, CodeInputProps>(function CodeInput(
  { value, onChange, label, hint, error, recovery = false, autoFocus },
  ref,
) {
  return (
    <TextField
      ref={ref}
      label={label}
      hint={hint}
      error={error}
      value={value}
      autoFocus={autoFocus}
      onChange={(event) => {
        const raw = event.target.value;
        onChange(recovery ? raw.replace(/[^A-Za-z0-9-]/g, "").slice(0, 14) : raw.replace(/\D/g, "").slice(0, 6));
      }}
      inputMode={recovery ? "text" : "numeric"}
      autoComplete="one-time-code"
      autoCapitalize="off"
      spellCheck={false}
      placeholder={recovery ? "abcd-efgh-jk" : "123456"}
      className="text-center font-mono text-xl tracking-[0.4em]"
      required
    />
  );
});
