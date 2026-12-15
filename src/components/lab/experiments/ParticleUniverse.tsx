"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import LabCanvas from "../LabCanvas";
import { LabControlGroup, RangeControl, SegmentedControl, ResetControl } from "../controls";
import useReducedMotion from "../useReducedMotion";

type Formation = "sphere" | "disc" | "helix";

function buildPositions(count: number, formation: Formation) {
  const positions = new Float32Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let index = 0; index < count; index += 1) {
    if (formation === "sphere") {
      const y = 1 - (index / Math.max(1, count - 1)) * 2;
      const radius = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * index;
      positions[index * 3] = Math.cos(theta) * radius * 2.6;
      positions[index * 3 + 1] = y * 2.6;
      positions[index * 3 + 2] = Math.sin(theta) * radius * 2.6;
    } else if (formation === "disc") {
      const radius = Math.sqrt(index / count) * 3;
      const theta = golden * index;
      positions[index * 3] = Math.cos(theta) * radius;
      positions[index * 3 + 1] = (Math.random() - 0.5) * 0.22;
      positions[index * 3 + 2] = Math.sin(theta) * radius;
    } else {
      const t = index / count;
      const theta = t * Math.PI * 16;
      positions[index * 3] = Math.cos(theta) * 1.9;
      positions[index * 3 + 1] = (t - 0.5) * 4.6;
      positions[index * 3 + 2] = Math.sin(theta) * 1.9;
    }
  }
  return positions;
}

function ParticleScene({
  count,
  spread,
  speed,
  formation,
  still,
}: {
  count: number;
  spread: number;
  speed: number;
  formation: Formation;
  still: boolean;
}) {
  const group = useRef<Group>(null);
  const positions = useMemo(() => buildPositions(count, formation), [count, formation]);

  useFrame((state, delta) => {
    if (group.current && !still) {
      group.current.rotation.y += delta * 0.06 * speed;
      group.current.rotation.x +=
        (state.pointer.y * 0.32 - group.current.rotation.x) * 0.035;
      group.current.rotation.z +=
        (state.pointer.x * 0.18 - group.current.rotation.z) * 0.035;
    }
  });

  return (
    <group ref={group}>
      <points key={`${formation}-${count}`}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.016 + spread * 0.02}
          color="#B99AEF"
          transparent
          opacity={0.82}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
      <mesh>
        <sphereGeometry args={[0.055, 20, 20]} />
        <meshBasicMaterial color="#fff3b0" />
      </mesh>
    </group>
  );
}

/**
 * 01 — Particle Universe. A spherical point cloud that leans toward the pointer
 * and can be rebuilt into a disc or helix without remounting the canvas.
 */
export default function ParticleUniverse() {
  const reduced = useReducedMotion();
  const [formation, setFormation] = useState<Formation>("sphere");
  const [count, setCount] = useState(5200);
  const [spread, setSpread] = useState(0.6);
  const [speed, setSpeed] = useState(1);
  const [running, setRunning] = useState(true);

  return (
    <div>
      <LabCanvas label="Particle universe — golden points forming a sphere" height="h-[420px] sm:h-[540px]" camera={{ position: [0, 0, 7], fov: 45 }}>
        <ParticleScene
          count={count}
          spread={spread}
          speed={speed}
          formation={formation}
          still={reduced || !running}
        />
      </LabCanvas>
      <LabControlGroup>
        <SegmentedControl
          label="Formation"
          value={formation}
          options={[
            { value: "sphere", label: "Sphere" },
            { value: "disc", label: "Disc" },
            { value: "helix", label: "Helix" },
          ]}
          onChange={(value) => setFormation(value as Formation)}
        />
        <RangeControl label="Particles" value={count} min={1200} max={12000} step={600} onChange={setCount} />
        <RangeControl label="Point size" value={spread} min={0} max={2} step={0.05} onChange={setSpread} />
        <RangeControl label="Rotation" value={speed} min={0.1} max={3} step={0.1} suffix="×" onChange={setSpeed} />
      </LabControlGroup>
      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
          {count.toLocaleString()} points · {reduced ? "reduced motion" : "live"}
        </p>
        <ResetControl
          onReset={() => {
            setFormation("sphere");
            setCount(5200);
            setSpread(0.6);
            setSpeed(1);
            setRunning(true);
          }}
        />
      </div>
    </div>
  );
}
