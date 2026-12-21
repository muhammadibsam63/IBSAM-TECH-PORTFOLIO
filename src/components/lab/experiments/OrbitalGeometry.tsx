"use client";

import { useRef, useState } from "react";
import type { Group } from "three";
import { OrbitControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import LabCanvas from "../LabCanvas";
import { LabControlGroup, RangeControl, SegmentedControl, ResetControl } from "../controls";
import useReducedMotion from "../useReducedMotion";

const orbits = [
  { radius: 1.45, speed: 0.75, tilt: [1.15, 0.2, 0] as [number, number, number] },
  { radius: 2.05, speed: 0.45, tilt: [0.55, 0.9, 0.2] as [number, number, number] },
  { radius: 2.65, speed: 0.3, tilt: [1.45, -0.4, 0.6] as [number, number, number] },
];

function OrbitScene({ speed, tilt, still }: { speed: number; tilt: number; still: boolean }) {
  const root = useRef<Group>(null);
  const satellites = useRef<(Group | null)[]>([]);

  useFrame((state, delta) => {
    if (root.current) {
      if (!still) root.current.rotation.y += delta * 0.06 * speed;
      root.current.rotation.x += (tilt * 0.6 - root.current.rotation.x) * 0.05;
    }
    satellites.current.forEach((group, index) => {
      if (group && !still) {
        group.rotation.y = state.clock.elapsedTime * orbits[index].speed * speed;
      }
    });
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <pointLight position={[3, 4, 3]} intensity={38} color="#22D3EE" />
      <pointLight position={[-3, -2, 2]} intensity={18} color="#ffffff" />
      <group ref={root}>
        <mesh>
          <icosahedronGeometry args={[0.42, 2]} />
          <meshStandardMaterial color="#22D3EE" metalness={1} roughness={0.22} emissive="#0A1A2E" emissiveIntensity={0.6} />
        </mesh>
        {orbits.map((orbit, index) => (
          <group key={orbit.radius} rotation={orbit.tilt}>
            <mesh>
              <torusGeometry args={[orbit.radius, 0.0035, 6, 200]} />
              <meshBasicMaterial color="#22D3EE" transparent opacity={0.3} />
            </mesh>
            <group ref={(element) => { satellites.current[index] = element; }}>
              <mesh position={[orbit.radius, 0, 0]}>
                <sphereGeometry args={[index === 0 ? 0.1 : 0.07, 24, 24]} />
                <meshStandardMaterial
                  color={index === 1 ? "#cfcfcf" : "#22D3EE"}
                  metalness={0.95}
                  roughness={0.24}
                  emissive={index === 0 ? "#22D3EE" : "#0A1A2E"}
                  emissiveIntensity={index === 0 ? 0.8 : 0.1}
                />
              </mesh>
              <mesh position={[-orbit.radius * 0.62, 0, orbit.radius * 0.78]}>
                <boxGeometry args={[0.055, 0.055, 0.055]} />
                <meshStandardMaterial color="#f5f5f5" metalness={0.8} roughness={0.35} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
      <OrbitControls enablePan={false} minDistance={3.6} maxDistance={9} enableDamping />
    </>
  );
}

/** 03 — Orbital Geometry. */
export default function OrbitalGeometry() {
  const reduced = useReducedMotion();
  const [speed, setSpeed] = useState(1);
  const [tilt, setTilt] = useState(0.4);
  const [running, setRunning] = useState(true);
  const [reset, setReset] = useState(0);

  return (
    <div>
      <LabCanvas
        key={reset}
        label="Orbital geometry — nested rings with orbiting satellites"
        height="h-[420px] sm:h-[540px]"
        camera={{ position: [0, 1.4, 7], fov: 45 }}
      >
        <OrbitScene speed={speed} tilt={tilt} still={reduced || !running} />
      </LabCanvas>
      <LabControlGroup>
        <RangeControl label="Orbital speed" value={speed} min={0} max={2.5} step={0.1} suffix="×" onChange={setSpeed} />
        <RangeControl label="System tilt" value={tilt} min={-0.6} max={1} step={0.05} onChange={setTilt} />
        <SegmentedControl
          label="System"
          value={running ? "run" : "hold"}
          options={[
            { value: "run", label: "Run" },
            { value: "hold", label: "Hold" },
          ]}
          onChange={(value) => setRunning(value === "run")}
        />
        <ResetControl
          onReset={() => {
            setSpeed(1);
            setTilt(0.4);
            setRunning(true);
            setReset((value) => value + 1);
          }}
        />
      </LabControlGroup>
    </div>
  );
}
