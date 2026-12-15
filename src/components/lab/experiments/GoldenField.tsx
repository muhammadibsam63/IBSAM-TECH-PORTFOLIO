"use client";

import { useMemo, useRef, useState } from "react";
import type { Group, Points } from "three";
import { useFrame } from "@react-three/fiber";
import LabCanvas from "../LabCanvas";
import { LabControlGroup, RangeControl, SegmentedControl, ResetControl } from "../controls";
import useReducedMotion from "../useReducedMotion";

function FieldScene({
  count,
  depth,
  speed,
  still,
}: {
  count: number;
  depth: number;
  speed: number;
  still: boolean;
}) {
  const group = useRef<Group>(null);
  const points = useRef<Points>(null);

  const positions = useMemo(() => {
    const array = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      array[index * 3] = (Math.random() - 0.5) * 12;
      array[index * 3 + 1] = (Math.random() - 0.5) * 8;
      array[index * 3 + 2] = (Math.random() - 0.5) * 14 * depth;
    }
    return array;
  }, [count, depth]);

  useFrame((state, delta) => {
    if (group.current && !still) {
      group.current.rotation.y += delta * 0.03 * speed;
      group.current.rotation.x += (state.pointer.y * 0.18 - group.current.rotation.x) * 0.02;
      group.current.rotation.z += (state.pointer.x * 0.12 - group.current.rotation.z) * 0.02;
    }
    const camera = state.camera;
    if (!still) {
      const targetX = state.pointer.x * 0.8;
      const targetY = state.pointer.y * 0.5;
      camera.position.x += (targetX - camera.position.x) * 0.02;
      camera.position.y += (targetY - camera.position.y) * 0.02;
      camera.lookAt(0, 0, 0);
    }
  });

  return (
    <group ref={group}>
      <points key={`${count}-${depth.toFixed(2)}`} ref={points}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.028}
          color="#B99AEF"
          transparent
          opacity={0.6}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}

/** 08 — Golden Particle Field. */
export default function GoldenField() {
  const reduced = useReducedMotion();
  const [count, setCount] = useState(6000);
  const [depth, setDepth] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [running, setRunning] = useState(true);

  return (
    <div>
      <LabCanvas
        label="Golden particle field — a volumetric point cloud"
        height="h-[420px] sm:h-[540px]"
        camera={{ position: [0, 0, 8], fov: 50 }}
        interactive={false}
      >
        <FieldScene count={count} depth={depth} speed={speed} still={reduced || !running} />
        <fog attach="fog" args={["#08050D", 6, 16]} />
      </LabCanvas>
      <LabControlGroup>
        <RangeControl label="Particles" value={count} min={1500} max={14000} step={500} onChange={setCount} />
        <RangeControl label="Depth" value={depth} min={0.4} max={2} step={0.05} suffix="×" onChange={setDepth} />
        <RangeControl label="Drift" value={speed} min={0.1} max={3} step={0.1} suffix="×" onChange={setSpeed} />
        <SegmentedControl
          label="Motion"
          value={running ? "run" : "hold"}
          options={[
            { value: "run", label: "Drift" },
            { value: "hold", label: "Still" },
          ]}
          onChange={(value) => setRunning(value === "run")}
        />
      </LabControlGroup>
      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
          {count.toLocaleString()} points · camera follows pointer
        </p>
        <ResetControl
          onReset={() => {
            setCount(6000);
            setDepth(1);
            setSpeed(1);
            setRunning(true);
          }}
        />
      </div>
    </div>
  );
}
