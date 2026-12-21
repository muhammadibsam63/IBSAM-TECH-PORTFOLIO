"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BoxGeometry, InstancedMesh, MeshStandardMaterial, Object3D } from "three";
import { OrbitControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import LabCanvas from "../LabCanvas";
import { LabControlGroup, RangeControl, SegmentedControl, ResetControl } from "../controls";
import useReducedMotion from "../useReducedMotion";

function GridScene({
  density,
  speed,
  amplitude,
  tilt,
  still,
}: {
  density: number;
  speed: number;
  amplitude: number;
  tilt: number;
  still: boolean;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const geometry = useMemo(() => new BoxGeometry(0.13, 0.13, 0.13), []);
  const material = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#22D3EE",
        metalness: 0.85,
        roughness: 0.28,
        emissive: "#3a2d00",
        emissiveIntensity: 0.5,
      }),
    [],
  );
  const count = density * density;

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state) => {
    if (!mesh.current) return;
    const time = still ? 0 : state.clock.elapsedTime * speed;
    const spacing = 5.4 / density;
    let index = 0;
    for (let row = 0; row < density; row += 1) {
      for (let column = 0; column < density; column += 1) {
        const x = (column - density / 2) * spacing;
        const z = (row - density / 2) * spacing;
        const distance = Math.hypot(x, z);
        const wave = Math.sin(distance * 1.7 - time * 2) * amplitude;
        dummy.position.set(x, wave, z);
        dummy.rotation.set(tilt * 0.6 + wave * 0.2, time * 0.25 + distance * 0.1, 0);
        const scale = 0.6 + Math.max(0, wave) * 1.6;
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        mesh.current.setMatrixAt(index, dummy.matrix);
        index += 1;
      }
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[4, 6, 4]} intensity={40} color="#22D3EE" />
      <pointLight position={[-4, 3, -3]} intensity={16} color="#ffffff" />
      <group rotation={[0, 0, 0]}>
        <instancedMesh key={count} ref={mesh} args={[geometry, material, count]} />
      </group>
      <OrbitControls
        enablePan={false}
        minDistance={5}
        maxDistance={14}
        maxPolarAngle={Math.PI / 2.1}
        enableDamping
      />
    </>
  );
}

/** 07 — Spatial Grid. */
export default function SpatialGrid() {
  const reduced = useReducedMotion();
  const [density, setDensity] = useState(18);
  const [speed, setSpeed] = useState(1);
  const [amplitude, setAmplitude] = useState(0.5);
  const [tilt, setTilt] = useState(0.2);
  const [running, setRunning] = useState(true);
  const [reset, setReset] = useState(0);

  return (
    <div>
      <LabCanvas
        key={reset}
        label="Spatial grid — an instanced perspective lattice"
        height="h-[420px] sm:h-[540px]"
        camera={{ position: [0, 4.4, 8.6], fov: 46 }}
      >
        <GridScene
          density={density}
          speed={speed}
          amplitude={amplitude}
          tilt={tilt}
          still={reduced || !running}
        />
      </LabCanvas>
      <LabControlGroup>
        <RangeControl label="Density" value={density} min={10} max={28} step={1} suffix="²" onChange={setDensity} />
        <RangeControl label="Wave speed" value={speed} min={0.1} max={2.5} step={0.1} suffix="×" onChange={setSpeed} />
        <RangeControl label="Amplitude" value={amplitude} min={0} max={1.4} step={0.05} onChange={setAmplitude} />
        <SegmentedControl
          label="Lattice"
          value={running ? "run" : "hold"}
          options={[
            { value: "run", label: "Animate" },
            { value: "hold", label: "Freeze" },
          ]}
          onChange={(value) => setRunning(value === "run")}
        />
      </LabControlGroup>
      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3">
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
          {density * density} instances · tilt {tilt.toFixed(2)}
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setTilt((value) => (value > 0.5 ? 0.05 : 0.9))}
            className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-ink"
          >
            Tilt
          </button>
          <ResetControl
            onReset={() => {
              setDensity(18);
              setSpeed(1);
              setAmplitude(0.5);
              setTilt(0.2);
              setRunning(true);
              setReset((value) => value + 1);
            }}
          />
        </div>
      </div>
    </div>
  );
}
