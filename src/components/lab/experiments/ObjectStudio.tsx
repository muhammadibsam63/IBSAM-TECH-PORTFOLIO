"use client";

import { useEffect, useRef, useState } from "react";
import type { Mesh } from "three";
import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import LabCanvas from "../LabCanvas";
import { LabControlGroup, RangeControl, SegmentedControl, ResetControl } from "../controls";
import useReducedMotion from "../useReducedMotion";

type GeometryKey = "knot" | "icosahedron" | "dodecahedron";
type MaterialKey = "gold" | "chrome" | "matte";

const materials: Record<MaterialKey, { color: string; metalness: number; roughness: number }> = {
  gold: { color: "#d9b45a", metalness: 1, roughness: 0.18 },
  chrome: { color: "#dcdcdc", metalness: 1, roughness: 0.06 },
  matte: { color: "#242424", metalness: 0.15, roughness: 0.85 },
};

function CameraRig({ resetKey }: { resetKey: number }) {
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    camera.position.set(0, 0.7, 5.4);
    camera.lookAt(0, 0, 0);
  }, [camera, resetKey]);
  return null;
}

function StudioScene({
  geometry,
  material,
  light,
  spin,
  still,
  resetKey,
}: {
  geometry: GeometryKey;
  material: MaterialKey;
  light: number;
  spin: number;
  still: boolean;
  resetKey: number;
}) {
  const mesh = useRef<Mesh>(null);
  const surface = materials[material];

  useFrame((_, delta) => {
    if (mesh.current && !still) mesh.current.rotation.y += delta * 0.24 * spin;
  });

  return (
    <>
      <CameraRig resetKey={resetKey} />
      <ambientLight intensity={0.32 * light} />
      <directionalLight position={[4, 5, 3]} intensity={2.4 * light} color="#fff6d5" />
      <pointLight position={[-4, 1, -3]} intensity={32 * light} color="#B99AEF" />
      <pointLight position={[0, -4, 2]} intensity={14 * light} color="#ffffff" />
      <mesh ref={mesh}>
        {geometry === "knot" ? (
          <torusKnotGeometry args={[0.92, 0.3, 240, 40]} />
        ) : geometry === "icosahedron" ? (
          <icosahedronGeometry args={[1.35, 1]} />
        ) : (
          <dodecahedronGeometry args={[1.35, 0]} />
        )}
        <meshStandardMaterial
          color={surface.color}
          metalness={surface.metalness}
          roughness={surface.roughness}
          flatShading={geometry !== "knot"}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.7, 0]}>
        <circleGeometry args={[3.4, 64]} />
        <meshBasicMaterial color="#130A27" />
      </mesh>
      <OrbitControls key={resetKey} enablePan={false} minDistance={3} maxDistance={9} enableDamping />
    </>
  );
}

/** 05 — 3D Object Studio. */
export default function ObjectStudio() {
  const reduced = useReducedMotion();
  const [geometry, setGeometry] = useState<GeometryKey>("knot");
  const [material, setMaterial] = useState<MaterialKey>("gold");
  const [light, setLight] = useState(1);
  const [spin, setSpin] = useState(1);
  const [running, setRunning] = useState(true);
  const [resetKey, setResetKey] = useState(0);

  return (
    <div>
      <LabCanvas
        label="3D object studio — an inspectable metallic object"
        height="h-[420px] sm:h-[540px]"
        camera={{ position: [0, 0.7, 5.4], fov: 45 }}
      >
        <StudioScene
          geometry={geometry}
          material={material}
          light={light}
          spin={spin}
          still={reduced || !running}
          resetKey={resetKey}
        />
      </LabCanvas>
      <LabControlGroup>
        <SegmentedControl
          label="Geometry"
          value={geometry}
          options={[
            { value: "knot", label: "Knot" },
            { value: "icosahedron", label: "Faceted" },
            { value: "dodecahedron", label: "Solid" },
          ]}
          onChange={(value) => setGeometry(value as GeometryKey)}
        />
        <SegmentedControl
          label="Surface"
          value={material}
          options={[
            { value: "gold", label: "Gold" },
            { value: "chrome", label: "Chrome" },
            { value: "matte", label: "Matte" },
          ]}
          onChange={(value) => setMaterial(value as MaterialKey)}
        />
        <RangeControl label="Key light" value={light} min={0.2} max={2} step={0.05} suffix="×" onChange={setLight} />
        <RangeControl label="Auto rotation" value={spin} min={0} max={2.5} step={0.1} suffix="×" onChange={setSpin} />
      </LabControlGroup>
      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3">
        <button
          type="button"
          onClick={() => setRunning((value) => !value)}
          aria-pressed={!running}
          className="font-mono text-[9px] uppercase tracking-[0.16em] text-accent"
        >
          {running ? "Pause rotation" : "Resume rotation"}
        </button>
        <ResetControl
          onReset={() => {
            setGeometry("knot");
            setMaterial("gold");
            setLight(1);
            setSpin(1);
            setRunning(true);
            setResetKey((value) => value + 1);
          }}
        />
      </div>
    </div>
  );
}
