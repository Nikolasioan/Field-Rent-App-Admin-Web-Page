import { cn } from "@/lib/cn";

const MARK =
  "M12.00,23.00C10.96,21.44 8.17,18.46 6.26,15.03Q6.81,15.19 7.41,15.30Q9.62,15.70 11.78,15.32Q13.99,14.93 15.27,13.86Q16.87,12.53 16.44,10.68Q16.06,9.18 14.61,8.48Q13.86,8.12 12.15,7.82Q10.69,7.57 10.16,7.31Q9.46,6.98 9.30,6.30Q9.12,5.55 9.88,4.91Q10.79,4.15 12.53,3.84Q14.37,3.51 16.27,3.86Q17.49,4.09 18.49,4.56C19.26,5.75 19.70,7.17 19.70,8.70C19.70,14.47 13.65,20.52 12.00,23.00ZM5.12,12.65C4.61,11.35 4.30,10.02 4.30,8.70C4.30,4.45 7.75,1.00 12.00,1.00C13.36,1.00 14.65,1.35 15.75,1.98Q13.97,1.77 12.22,2.08Q10.01,2.47 8.73,3.54Q7.13,4.87 7.55,6.70Q7.94,8.22 9.39,8.92Q10.14,9.28 11.85,9.58Q13.31,9.83 13.84,10.09Q14.54,10.42 14.71,11.12Q14.88,11.85 14.12,12.49Q13.21,13.25 11.47,13.56Q9.63,13.89 7.73,13.54Q6.26,13.27 5.12,12.65Z";

/** The SportSpot mark (a pin whose head is a ball, its seam the S) with the wordmark. */
export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="grid size-9 place-items-center rounded-xl bg-night ring-1 ring-white/10">
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
          <path d={MARK} fill="#C6F432" />
        </svg>
      </span>
      {!compact && (
        <span className="font-display text-xl font-extrabold leading-none tracking-tight">
          <span className="text-white">Sport</span>
          <span className="text-volt">Spot</span>
          <span className="ml-1.5 rounded-md bg-white/10 px-1.5 py-0.5 align-middle font-sans text-[11px] font-semibold uppercase tracking-wider text-turf">
            Admin
          </span>
        </span>
      )}
    </span>
  );
}
