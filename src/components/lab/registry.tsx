"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

/** Placeholder while an experiment's chunk downloads. */
function SceneLoading() {
  return (
    <div className="flex h-[420px] items-center justify-center border border-line bg-[#0C051E] sm:h-[540px]">
      <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted">
        Loading experiment
      </p>
    </div>
  );
}

const ParticleUniverse = dynamic(() => import("./experiments/ParticleUniverse"), {
  ssr: false,
  loading: SceneLoading,
});
const LiquidMetal = dynamic(() => import("./experiments/LiquidMetal"), {
  ssr: false,
  loading: SceneLoading,
});
const OrbitalGeometry = dynamic(() => import("./experiments/OrbitalGeometry"), {
  ssr: false,
  loading: SceneLoading,
});
const ShaderPlayground = dynamic(() => import("./experiments/ShaderPlayground"), {
  ssr: false,
  loading: SceneLoading,
});
const ObjectStudio = dynamic(() => import("./experiments/ObjectStudio"), {
  ssr: false,
  loading: SceneLoading,
});
const MagneticType = dynamic(() => import("./experiments/MagneticType"), {
  ssr: false,
  loading: SceneLoading,
});
const SpatialGrid = dynamic(() => import("./experiments/SpatialGrid"), {
  ssr: false,
  loading: SceneLoading,
});
const GoldenField = dynamic(() => import("./experiments/GoldenField"), {
  ssr: false,
  loading: SceneLoading,
});

/**
 * Implementations are keyed by the same `key` stored in the database. The CMS
 * can only choose from these reviewed components; each one loads on demand.
 */
export const labRegistry: Record<string, ComponentType> = {
  "particle-universe": ParticleUniverse,
  "liquid-metal": LiquidMetal,
  "orbital-geometry": OrbitalGeometry,
  "shader-playground": ShaderPlayground,
  "object-studio": ObjectStudio,
  "magnetic-type": MagneticType,
  "spatial-grid": SpatialGrid,
  "golden-field": GoldenField,
};
