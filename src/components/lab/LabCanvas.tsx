"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Loader2 } from "lucide-react";

type LabCanvasProps = {
  children: React.ReactNode;
  label: string;
  height?: string;
  camera?: { position: [number, number, number]; fov?: number };
  className?: string;
  /** Orbit controls add their own listeners, so the canvas may need events. */
  interactive?: boolean;
};

/**
 * A single place to own every WebGL concern the Lab has: capability detection,
 * a loading state, pausing the render loop when the stage is off-screen or the
 * tab is hidden, and disposal on unmount (handled by react-three-fiber).
 */
export default function LabCanvas({
  children,
  label,
  height = "h-[420px] sm:h-[480px]",
  camera = { position: [0, 0, 6], fov: 45 },
  className = "",
  interactive = true,
}: LabCanvasProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [visible, setVisible] = useState(false);
  // Scenes mount only once they have been in view: a WebGL canvas created while
  // off-screen can keep its default 300x150 buffer and never re-measure.
  const [activated, setActivated] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const probe = document.createElement("canvas");
      const context =
        probe.getContext("webgl2") ?? probe.getContext("webgl") ?? probe.getContext("experimental-webgl");
      setSupported(Boolean(context));
    } catch {
      setSupported(false);
    }
  }, []);

  useEffect(() => {
    const element = wrap.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setActivated(true);
      },
      { rootMargin: "160px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const active = visible && typeof document !== "undefined" && !document.hidden;

  if (supported === false) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center gap-3 border border-line bg-[#0C051E] px-6 text-center ${height} ${className}`}
        role="img"
        aria-label={`${label} — WebGL is unavailable in this browser`}
      >
        <div className="pointer-events-none absolute inset-0 bg-grid-fine opacity-30" />
        <p className="relative font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
          Static fallback
        </p>
        <p className="relative max-w-[42ch] text-sm leading-relaxed text-muted">
          This experiment needs WebGL, which your browser has disabled or does not support. The
          written description and controls are still available.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={wrap}
      className={`relative overflow-hidden border border-line bg-[#0C051E] ${height} ${className}`}
      role="img"
      aria-label={label}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(185,154,239,0.08),transparent_65%)]" />
      {supported && activated && (
        <Canvas
          dpr={[1, 1.75]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          camera={{ position: camera.position, fov: camera.fov ?? 45 }}
          frameloop={active ? "always" : "never"}
          style={{ position: "absolute", inset: 0, pointerEvents: interactive ? "auto" : "none" }}
          onCreated={() => setReady(true)}
        >
          <Suspense fallback={null}>{children}</Suspense>
        </Canvas>
      )}

      {!ready && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#0C051E]">
          <Loader2 size={18} className="animate-spin text-accent" aria-hidden />
          <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted">
            Preparing scene
          </p>
        </div>
      )}
    </div>
  );
}
