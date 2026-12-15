"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Maximize2, MousePointer2 } from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import { LAB_CATEGORIES } from "@/lib/lab";
import type { LabRecord } from "@/lib/queries";
import { labRegistry } from "./registry";

const FILTERS = ["All experiments", ...LAB_CATEGORIES] as const;

export default function LabStudio({ experiments }: { experiments: LabRecord[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All experiments");
  const [selectedKey, setSelectedKey] = useState(experiments[0]?.key ?? "");
  const [fullscreenError, setFullscreenError] = useState("");
  const stage = useRef<HTMLDivElement>(null);

  const visible =
    filter === "All experiments"
      ? experiments
      : experiments.filter((experiment) => experiment.category === filter);

  useEffect(() => {
    if (visible.length === 0) return;
    if (!visible.some((experiment) => experiment.key === selectedKey)) {
      setSelectedKey(visible[0].key);
    }
  }, [filter, experiments, selectedKey, visible]);

  const selected =
    experiments.find((experiment) => experiment.key === selectedKey) ?? visible[0] ?? null;
  const Experiment = selected ? labRegistry[selected.key] : undefined;
  const selectedIndex = selected
    ? experiments.findIndex((experiment) => experiment.key === selected.key) + 1
    : 0;

  const open = (key: string) => {
    setSelectedKey(key);
    stage.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const goFullscreen = async () => {
    setFullscreenError("");
    try {
      await stage.current?.requestFullscreen();
    } catch {
      setFullscreenError("Fullscreen was blocked by the browser. Try the browser's own fullscreen.");
    }
  };

  return (
    <div>
      {/* Index / filters */}
      <div className="flex flex-col gap-4 border-y border-line py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1">
          {FILTERS.map((option) => {
            const active = option === filter;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(option)}
                className={`shrink-0 border px-3 py-2 font-mono text-[9px] uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? "border-accent/60 bg-accent/[0.07] text-accent"
                    : "border-line text-muted hover:border-line-strong hover:text-ink"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
          {String(experiments.length).padStart(2, "0")} experiments · live WebGL
        </p>
      </div>

      {/* Stage */}
      <div className="lab-stage mt-8 border border-line bg-[#100722]" ref={stage}>
        {selected ? (
          <>
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line px-5 py-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-accent">
                  Experiment {String(selectedIndex).padStart(2, "0")} — {selected.category}
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.4rem,2.6vw,2rem)] text-ink">
                  {selected.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={goFullscreen}
                className="inline-flex shrink-0 items-center gap-2 border border-line px-3 py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted transition-colors hover:border-line-strong hover:text-ink"
              >
                <Maximize2 size={12} aria-hidden />
                Fullscreen
              </button>
            </div>

            <p className="max-w-[86ch] border-b border-line px-5 py-4 text-[13px] leading-relaxed text-muted sm:text-sm">
              {selected.description}
            </p>

            <div className="lab-stage-canvas relative">
              {Experiment ? (
                <Experiment key={selected.key} />
              ) : (
                <div className="flex h-[360px] flex-col items-center justify-center gap-3 border border-line bg-[#0C051E] px-6 text-center">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-accent">
                    Awaiting implementation
                  </p>
                  <p className="max-w-[46ch] text-sm leading-relaxed text-muted">
                    This entry points at an experiment key without a reviewed WebGL component. Add
                    or change its key in the Command Center → Lab to one of the implemented scenes.
                  </p>
                </div>
              )}
            </div>
            {fullscreenError ? (
              <p role="status" className="border-t border-line px-4 py-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#d0b98a]">
                {fullscreenError}
              </p>
            ) : null}
          </>
        ) : (
          <div className="px-6 py-20 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">Empty lab</p>
            <p className="mx-auto mt-3 max-w-[44ch] text-sm text-muted">
              No published experiments in this category yet. Publish one from the Command Center.
            </p>
          </div>
        )}
      </div>

      {/* Experiment index */}
      <div className="mt-12 flex items-baseline justify-between border-b border-line pb-4">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
          Experiment index
        </h2>
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
          {filter === "All experiments" ? "Complete archive" : filter}
        </p>
      </div>

      {visible.length === 0 ? (
        <p className="mt-8 text-sm text-muted">Nothing published in this category.</p>
      ) : (
        <ul className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
          {visible.map((experiment) => {
            const index = experiments.findIndex((item) => item.key === experiment.key) + 1;
            const active = experiment.key === selected?.key;
            return (
              <li key={experiment.key}>
                <button
                  type="button"
                  onClick={() => open(experiment.key)}
                  aria-pressed={active}
                  className={`group block w-full border text-left transition-colors ${
                    active ? "border-accent/50 bg-accent/[0.035]" : "border-line hover:border-line-strong"
                  }`}
                >
                  <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-[#0C051E]">
                    {experiment.previewImage ? (
                      <SafeImage
                        src={experiment.previewImage}
                        alt={`${experiment.title} preview`}
                        fill
                        sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 90vw"
                        className="object-cover"
                        fallbackLabel={experiment.title}
                      />
                    ) : (
                      <>
                        <div className="pointer-events-none absolute inset-0 bg-grid-fine opacity-30" />
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(185,154,239,0.16),transparent_62%)]" />
                        <span className="absolute left-3 top-3 font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                          {experiment.category}
                        </span>
                        <span className="absolute inset-0 flex items-center justify-center font-display text-[clamp(2.6rem,5vw,3.6rem)] leading-none text-transparent [-webkit-text-stroke:1px_rgba(185,154,239,0.55)]">
                          {String(index).padStart(2, "0")}
                        </span>
                      </>
                    )}
                    {active ? (
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 border border-accent/50 bg-black/60 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-accent">
                        <MousePointer2 size={9} aria-hidden />
                        On stage
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-start justify-between gap-3 px-4 py-3.5">
                    <div>
                      <p className="text-[13px] text-ink">{experiment.title}</p>
                      <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.14em] text-muted">
                        {String(index).padStart(2, "0")} · {experiment.category}
                      </p>
                    </div>
                    <ArrowUpRight size={13} className="mt-1 shrink-0 text-[#4a4a4a]" aria-hidden />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
