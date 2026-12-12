import { useId, useMemo, useState } from "react";

export interface ChartSeries {
  key: string;
  label: string;
  color: string;
  values: number[];
}

interface AreaChartProps {
  labels: string[];
  series: ChartSeries[];
  height?: number;
  formatValue?: (value: number) => string;
  ariaLabel: string;
}

const WIDTH = 640;
const PAD = { top: 12, right: 8, bottom: 24, left: 36 };

/** A small dependency-free SVG chart: one area per series, a hover line with the day's values. */
export function AreaChart({ labels, series, height = 220, formatValue = String, ariaLabel }: AreaChartProps) {
  const gradientId = useId();
  const [hover, setHover] = useState<number | null>(null);
  const count = labels.length;
  const max = useMemo(() => Math.max(1, ...series.flatMap((s) => s.values)), [series]);
  const niceMax = useMemo(() => {
    const magnitude = 10 ** Math.floor(Math.log10(max));
    return Math.ceil(max / magnitude) * magnitude;
  }, [max]);

  const innerW = WIDTH - PAD.left - PAD.right;
  const innerH = height - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (count <= 1 ? innerW / 2 : (i / (count - 1)) * innerW);
  const y = (v: number) => PAD.top + innerH - (v / niceMax) * innerH;

  const ticks = [0, 0.5, 1].map((f) => f * niceMax);
  const labelEvery = Math.max(1, Math.ceil(count / 7));

  return (
    <figure className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const px = ((event.clientX - rect.left) / rect.width) * WIDTH;
          const index = Math.round(((px - PAD.left) / innerW) * (count - 1));
          setHover(Math.min(count - 1, Math.max(0, index)));
        }}
      >
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`${gradientId}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(tick)} y2={y(tick)} stroke="var(--line)" strokeDasharray="3 4" />
            <text x={PAD.left - 6} y={y(tick)} dy="0.32em" textAnchor="end" className="fill-[var(--fg-subtle)] text-[10px]">
              {formatValue(tick)}
            </text>
          </g>
        ))}
        {labels.map((label, i) =>
          i % labelEvery === 0 || i === count - 1 ? (
            <text key={label + i} x={x(i)} y={height - 6} textAnchor="middle" className="fill-[var(--fg-subtle)] text-[10px]">
              {label}
            </text>
          ) : null,
        )}
        {series.map((s) => {
          const points = s.values.map((v, i) => `${x(i)},${y(v)}`);
          const line = `M${points.join("L")}`;
          const area = `${line}L${x(count - 1)},${y(0)}L${x(0)},${y(0)}Z`;
          return (
            <g key={s.key}>
              <path d={area} fill={`url(#${gradientId}-${s.key})`} />
              <path d={line} fill="none" stroke={s.color} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
            </g>
          );
        })}
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} stroke="var(--fg-subtle)" strokeWidth="1" />
            {series.map((s) => (
              <circle key={s.key} cx={x(hover)} cy={y(s.values[hover] ?? 0)} r="4" fill="var(--surface)" stroke={s.color} strokeWidth="2" />
            ))}
          </g>
        )}
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-0 rounded-lg bg-night px-3 py-2 text-xs text-white shadow-lg"
          style={{ left: `${(x(hover) / WIDTH) * 100}%`, transform: `translateX(${hover > count / 2 ? "-105%" : "5%"})` }}
        >
          <p className="mb-1 font-semibold">{labels[hover]}</p>
          {series.map((s) => (
            <p key={s.key} className="flex items-center gap-1.5 tabular-nums">
              <span className="size-2 rounded-full" style={{ background: s.color }} />
              {s.label}: {formatValue(s.values[hover] ?? 0)}
            </p>
          ))}
        </div>
      )}
      <figcaption className="mt-2 flex flex-wrap gap-4 text-xs text-fg-muted">
        {series.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
