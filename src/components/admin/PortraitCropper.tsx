"use client";

import { useRef, useState, type PointerEvent } from "react";
import SafeImage from "@/components/ui/SafeImage";
import { focalParts } from "@/lib/images";

/**
 * Drag the photograph inside the frame (or use the sliders) to choose the part
 * that survives the crop. The result is posted as "x% y%", which the public
 * Portrait component and the profile preview both apply as object-position.
 */
export default function PortraitCropper({
  value,
  src,
}: {
  value: string;
  src: string | null;
}) {
  const initial = focalParts(value);
  const [x, setX] = useState(initial.x);
  const [y, setY] = useState(initial.y);
  const frame = useRef<HTMLDivElement>(null);

  const apply = (nextX: number, nextY: number) => {
    setX(Math.round(Math.min(100, Math.max(0, nextX))));
    setY(Math.round(Math.min(100, Math.max(0, nextY))));
  };

  const fromEvent = (event: PointerEvent<HTMLDivElement>) => {
    const rect = frame.current?.getBoundingClientRect();
    if (!rect) return;
    apply(((event.clientX - rect.left) / rect.width) * 100, ((event.clientY - rect.top) / rect.height) * 100);
  };

  return (
    <div className="mt-4 border-t border-line pt-5">
      <div className="flex items-center justify-between">
        <label htmlFor="focusX" className="mono-label">
          Crop focus
        </label>
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#5f5f5f]">
          {x}% · {y}%
        </span>
      </div>

      <input type="hidden" name="portraitFocus" value={`${x}% ${y}%`} />

      <div
        ref={frame}
        role="application"
        aria-label="Drag to reposition the photograph inside the frame"
        className="relative mt-3 aspect-[3/4] w-full cursor-crosshair touch-none select-none border border-line bg-[#0A1A2E]"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          fromEvent(event);
        }}
        onPointerMove={(event) => {
          if (event.buttons !== 1) return;
          fromEvent(event);
        }}
      >
        <SafeImage
          src={src}
          alt="Photograph crop preview"
          fill
          sizes="(min-width: 1024px) 32vw, 90vw"
          className="object-cover"
          style={{ objectPosition: `${x}% ${y}%` }}
          fallbackLabel="No photograph"
        />
        <span
          className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 border border-accent"
          style={{ left: `${x}%`, top: `${y}%` }}
        >
          <span className="absolute left-1/2 top-1/2 h-px w-2 -translate-x-1/2 -translate-y-1/2 bg-accent/70" />
        </span>
      </div>

      <div className="mt-3 space-y-2">
        <div className="flex items-center gap-3">
          <label htmlFor="focusX" className="mono-label w-12 shrink-0">
            X
          </label>
          <input
            id="focusX"
            type="range"
            min={0}
            max={100}
            value={x}
            onChange={(event) => apply(Number(event.target.value), y)}
            className="h-1 w-full accent-[#22D3EE]"
          />
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="focusY" className="mono-label w-12 shrink-0">
            Y
          </label>
          <input
            id="focusY"
            type="range"
            min={0}
            max={100}
            value={y}
            onChange={(event) => apply(x, Number(event.target.value))}
            className="h-1 w-full accent-[#22D3EE]"
          />
        </div>
      </div>

      <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-[#5f5f5f]">
        Drag inside the frame to reposition. Saved with the next upload.
      </p>
    </div>
  );
}
