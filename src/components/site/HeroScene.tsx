"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Group, Points } from "three";

let scrollProgress = 0;

function useScrollSignal() {
  if (typeof window !== "undefined" && !(window as unknown as { __ibsamScroll?: boolean }).__ibsamScroll) {
    (window as unknown as { __ibsamScroll?: boolean }).__ibsamScroll = true;
    window.addEventListener(
      "scroll",
      () => {
        scrollProgress = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
      },
      { passive: true },
    );
  }
  return scrollProgress;
}

function Particles({ count }: { count: number }) {
  const points = useRef<Points>(null);
  const positions = useMemo(() => {
    const array = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 3.2 + Math.random() * 3.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      array[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      array[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.7;
      array[i * 3 + 2] = radius * Math.cos(phi);
    }
    return array;
  }, [count]);

  useFrame((_, delta) => {
    if (points.current) points.current.rotation.y += delta * 0.035;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.022}
        color="#22D3EE"
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function Sculpture() {
  const group = useRef<Group>(null);
  const rings = useRef<Group>(null);
  const satellites = useRef<Group>(null);
  useScrollSignal();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y += delta * 0.16;
      group.current.rotation.x = Math.sin(t * 0.22) * 0.16 + scrollProgress * 0.5;
      group.current.position.y = Math.sin(t * 0.6) * 0.08 - scrollProgress * 0.35;
    }
    if (rings.current) {
      rings.current.rotation.z -= delta * 0.12;
      rings.current.rotation.x = 0.42 + scrollProgress * 0.6;
    }
    if (satellites.current) {
      satellites.current.rotation.y += delta * 0.34;
      satellites.current.rotation.z = Math.sin(t * 0.25) * 0.2;
    }
  });

  const ringConfig = [
    { radius: 2.0, tube: 0.008, rotation: [Math.PI / 2.4, 0, 0], color: "#22D3EE", opacity: 0.85 },
    { radius: 2.42, tube: 0.006, rotation: [Math.PI / 1.7, 0.5, 0], color: "#8a8a8a", opacity: 0.5 },
    { radius: 2.82, tube: 0.005, rotation: [Math.PI / 2, -0.35, 0.4], color: "#8B5CF6", opacity: 0.32 },
  ] as const;

  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[1.22, 1]} />
        <meshStandardMaterial
          color="#8B5CF6"
          metalness={1}
          roughness={0.24}
          emissive="#0A1A2E"
          emissiveIntensity={0.55}
          flatShading
        />
      </mesh>

      <mesh scale={1.012}>
        <icosahedronGeometry args={[1.22, 1]} />
        <meshBasicMaterial color="#D7E6EA" wireframe transparent opacity={0.14} />
      </mesh>

      <mesh rotation={[0.4, 0.2, 0]}>
        <torusGeometry args={[1.55, 0.012, 12, 160]} />
        <meshStandardMaterial color="#22D3EE" metalness={1} roughness={0.2} emissive="#22D3EE" emissiveIntensity={0.45} />
      </mesh>

      <group ref={rings}>
        {ringConfig.map((ring) => (
          <mesh key={ring.radius} rotation={ring.rotation as unknown as [number, number, number]}>
            <torusGeometry args={[ring.radius, ring.tube, 8, 220]} />
            <meshBasicMaterial color={ring.color} transparent opacity={ring.opacity} />
          </mesh>
        ))}
      </group>

      <group ref={satellites}>
        {[0, 1, 2, 3, 4].map((index) => {
          const angle = (index / 5) * Math.PI * 2;
          const radius = 2.05;
          return (
            <mesh
              key={index}
              position={[Math.cos(angle) * radius, Math.sin(angle * 1.3) * 0.55, Math.sin(angle) * radius]}
            >
              <sphereGeometry args={[index === 0 ? 0.075 : 0.045, 20, 20]} />
              <meshStandardMaterial
                color={index % 2 === 0 ? "#22D3EE" : "#f5f5f5"}
                metalness={0.9}
                roughness={0.3}
                emissive={index % 2 === 0 ? "#22D3EE" : "#000000"}
                emissiveIntensity={0.5}
              />
            </mesh>
          );
        })}
      </group>

      <Particles count={520} />
    </group>
  );
}

export default function HeroScene({ compact = false }: { compact?: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, compact ? 8.4 : 7.2], fov: 42 }}
      style={{ pointerEvents: "none" }}
      aria-hidden
    >
      <ambientLight intensity={0.45} />
      <hemisphereLight args={["#22D3EE", "#050505", 0.35]} />
      <pointLight position={[4.5, 3.5, 4]} intensity={55} color="#22D3EE" distance={22} />
      <pointLight position={[-4, -2.5, 3]} intensity={22} color="#ffffff" distance={20} />
      <directionalLight position={[-3, 4, -5]} intensity={1.1} color="#E3EDF9" />
      <Sculpture />
      <fog attach="fog" args={["#050505", 9, 17]} />
    </Canvas>
  );
}
