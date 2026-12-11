import { cn } from "@/lib/cn";

const TONES = ["bg-pitch text-white", "bg-volt text-night", "bg-padel text-white", "bg-basketball text-white", "bg-night text-volt"];

export function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?"
  );
}

/** Initials in a colour picked from the name, so the same person always looks the same. */
export function Avatar({ name, size = "md", square = false }: { name: string; size?: "sm" | "md" | "lg"; square?: boolean }) {
  const tone = TONES[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % TONES.length];
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center font-display font-bold",
        square ? "rounded-xl" : "rounded-full",
        size === "sm" && "size-8 text-xs",
        size === "md" && "size-10 text-sm",
        size === "lg" && "size-14 text-lg",
        tone,
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
