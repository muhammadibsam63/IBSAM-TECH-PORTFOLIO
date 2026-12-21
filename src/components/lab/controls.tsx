"use client";

import { RotateCcw } from "lucide-react";

export function LabControlGroup({ children }: { children: React.ReactNode }) {
  return (
    <div className="lab-stage-controls grid gap-4 border-t border-line bg-[#07131C] px-4 py-4 sm:grid-cols-2 lg:grid-cols-4">
      {children}
    </div>
  );
}

export function RangeControl({
  label,
  value,
  min,
  max,
  step = 0.1,
  suffix = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
}) {
  const id = `range-${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
          {label}
        </label>
        <span className="font-mono text-[10px] tabular-nums text-ink">
          {Number.isInteger(step) ? value : value.toFixed(2).replace(/0$/, "")}
          {suffix}
        </span>
      </div>
      <input
        id={id}
        type="range"
        className="lab-range mt-2"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div>
      <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">{label}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className={`border px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors ${
              value === option.value
                ? "border-accent/60 bg-accent/[0.08] text-accent"
                : "border-line text-muted hover:border-line-strong hover:text-ink"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ToggleControl({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 self-end pb-1">
      <span className="relative inline-flex h-5 w-9 items-center border border-line-strong bg-[#101010]">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className={`absolute left-0.5 h-3.5 w-3.5 transition-transform ${
            checked ? "translate-x-4 bg-accent" : "translate-x-0 bg-[#5a5a5a]"
          }`}
        />
      </span>
      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">{label}</span>
    </label>
  );
}

export function ResetControl({ onReset }: { onReset: () => void }) {
  return (
    <button
      type="button"
      onClick={onReset}
      className="inline-flex items-center gap-2 self-end border border-line px-3 py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted transition-colors hover:border-line-strong hover:text-ink"
    >
      <RotateCcw size={11} aria-hidden />
      Reset
    </button>
  );
}
