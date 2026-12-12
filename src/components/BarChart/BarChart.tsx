import { useLayoutEffect, useRef, useState } from "react";

export interface BarSeries {
  key: string;
  label: string;
  color: string;
  values: number[];
}

interface BarChartProps {
  labels: string[];
  /** Stacked from the bottom, in this order. */
  series: BarSeries[];
  height?: number;
  formatValue?: (value: number) => string;
  ariaLabel: string;
}

const PAD = { top: 12, right: 8, bottom: 24, left: 40 };

function niceCeiling(value: number): number {
  if (value <= 5) return 5;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const steps = [1, 2, 2.5, 5, 10];
  return (steps.find((s) => s * magnitude >= value) ?? 10) * magnitude;
}

/** Stacked bars per day, drawn at the real width so text stays crisp; hover shows the numbers. */
export function BarChart({ labels, series, height = 240, formatValue = String, ariaLabel }: BarChartProps) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [hover, setHover] = useState<number | null>(null);

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => entry && setWidth(Math.max(240, entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const count = labels.length;
  const totals = labels.map((_, i) => series.reduce((sum, s) => sum + (s.values[i] ?? 0), 0));
  const top = niceCeiling(Math.max(0, ...totals));
  const innerW = width - PAD.left - PAD.right;
  const innerH = height - PAD.top - PAD.bottom;
  const slot = innerW / Math.max(1, count);
  const barW = Math.max(2, Math.min(28, slot * 0.68));
  const y = (v: number) => PAD.top + innerH - (v / top) * innerH;
  const labelEvery = Math.max(1, Math.ceil(count / Math.max(2, Math.floor(innerW / 64))));

  return (
    <div ref={box} className="relative">
      <svg width={width} height={height} role="img" aria-label={ariaLabel} onMouseLeave={() => setHover(null)}>
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(f * top)} y2={y(f * top)} stroke="var(--line)" />
            <text x={PAD.left - 8} y={y(f * top)} dy="0.32em" textAnchor="end" fontSize="11" fill="var(--fg-subtle)">
              {formatValue(f * top)}
            </text>
          </g>
        ))}
        {labels.map((label, i) => {
          let base = 0;
          const x = PAD.left + i * slot + (slot - barW) / 2;
          return (
            <g key={label + i} onMouseEnter={() => setHover(i)}>
              <rect x={PAD.left + i * slot} y={PAD.top} width={slot} height={innerH} fill={hover === i ? "var(--surface-muted)" : "transparent"} />
              {series.map((s, si) => {
                const value = s.values[i] ?? 0;
                const y0 = y(base);
                base += value;
                const h = y0 - y(base);
                if (h <= 0) return null;
                return <rect key={s.key} x={x} y={y(base)} width={barW} height={h} rx={si === series.length - 1 || base === totals[i] ? 3 : 0} fill={s.color} />;
              })}
              {(i % labelEvery === 0 || i === count - 1) && (
                <text x={x + barW / 2} y={height - 6} textAnchor="middle" fontSize="11" fill="var(--fg-subtle)">
                  {label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 min-w-36 rounded-lg bg-night px-3 py-2 text-xs text-white shadow-lg"
          style={{
            left: PAD.left + hover * slot + slot / 2,
            transform: `translateX(${hover > count / 2 ? "-105%" : "8%"})`,
          }}
        >
          <p className="mb-1 font-semibold">{labels[hover]}</p>
          {[...series].reverse().map((s) => (
            <p key={s.key} className="flex items-center gap-1.5 tabular-nums">
              <span className="size-2 rounded-full" style={{ background: s.color }} />
              {s.label}: {formatValue(s.values[hover] ?? 0)}
            </p>
          ))}
        </div>
      )}
      <div className="mt-1 flex flex-wrap gap-4 text-xs text-fg-muted">
        {series.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm" style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}
