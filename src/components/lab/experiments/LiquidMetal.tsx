"use client";

import { useRef, useState } from "react";
import type { Mesh } from "three";
import { OrbitControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import LabCanvas from "../LabCanvas";
import { LabControlGroup, RangeControl, SegmentedControl, ResetControl } from "../controls";
import useReducedMotion from "../useReducedMotion";

function MetalScene({
  roughness,
  spin,
  light,
  still,
}: {
  roughness: number;
  spin: number;
  light: number;
  still: boolean;
}) {
  const mesh = useRef<Mesh>(null);

  useFrame((state, delta) => {
    if (!mesh.current) return;
    if (!still) {
      mesh.current.rotation.y += delta * 0.28 * spin;
      mesh.current.rotation.x = 0.35 + Math.sin(state.clock.elapsedTime * 0.22) * 0.16;
    }
    mesh.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
  });

  return (
    <>
      <ambientLight intensity={0.3 * light} />
      <pointLight position={[4, 3, 4]} intensity={54 * light} color="#B99AEF" />
      <pointLight position={[-4, -2, 3]} intensity={26 * light} color="#fff7d6" />
      <pointLight position={[0, 3, -5]} intensity={30 * light} color="#7D54C4" />
      <mesh ref={mesh}>
        <torusKnotGeometry args={[1.02, 0.33, 260, 42]} />
        <meshStandardMaterial
          color="#d9b45a"
          metalness={1}
          roughness={roughness}
          emissive="#190D27"
          emissiveIntensity={0.25}
        />
      </mesh>
      <mesh scale={1.32}>
        <icosahedronGeometry args={[1.9, 1]} />
        <meshBasicMaterial color="#B99AEF" wireframe transparent opacity={0.05} />
      </mesh>
      <OrbitControls enablePan={false} minDistance={3.4} maxDistance={8} enableDamping />
    </>
  );
}

/** 02 — Liquid Metallic World. */
export default function LiquidMetal() {
  const reduced = useReducedMotion();
  const [roughness, setRoughness] = useState(0.16);
  const [spin, setSpin] = useState(1);
  const [light, setLight] = useState(1);
  const [running, setRunning] = useState(true);
  const [reset, setReset] = useState(0);

  return (
    <div>
      <LabCanvas
        key={reset}
        label="Liquid metallic world — a reflective metallic knot"
        height="h-[420px] sm:h-[540px]"
        camera={{ position: [0, 0, 6.2], fov: 45 }}
      >
        <MetalScene roughness={roughness} spin={spin} light={light} still={reduced || !running} />
      </LabCanvas>
      <LabControlGroup>
        <RangeControl label="Roughness" value={roughness} min={0.02} max={0.8} step={0.02} onChange={setRoughness} />
        <RangeControl label="Rotation" value={spin} min={0} max={3} step={0.1} suffix="×" onChange={setSpin} />
        <RangeControl label="Lighting" value={light} min={0.2} max={2} step={0.05} suffix="×" onChange={setLight} />
        <SegmentedControl
          label="Animation"
          value={running ? "play" : "pause"}
          options={[
            { value: "play", label: "Play" },
            { value: "pause", label: "Pause" },
          ]}
          onChange={(value) => setRunning(value === "play")}
        />
      </LabControlGroup>
      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
          Drag to orbit · scroll to zoom
        </p>
        <ResetControl
          onReset={() => {
            setRoughness(0.16);
            setSpin(1);
            setLight(1);
            setRunning(true);
            setReset((value) => value + 1);
          }}
        />
      </div>
    </div>
  );
}
