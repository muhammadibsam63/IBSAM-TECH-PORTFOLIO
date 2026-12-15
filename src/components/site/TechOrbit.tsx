"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { technologies } from "@/lib/content";

function OrbitScene({ active }: { active: number }) {
  const group = useRef<Group>(null);

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.12;
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.18) * 0.12;
  });

  const nodes = useMemo(
    () =>
      technologies.map((name, index) => {
        const golden = Math.PI * (3 - Math.sqrt(5));
        const y = 1 - (index / (technologies.length - 1)) * 2;
        const radius = Math.sqrt(1 - y * y);
        const theta = golden * index;
        return {
          name,
          position: [Math.cos(theta) * radius * 2.5, y * 1.7, Math.sin(theta) * radius * 2.5] as [
            number,
            number,
            number,
          ],
        };
      }),
    [],
  );

  const linePositions = useMemo(() => {
    const array = new Float32Array(nodes.length * 6);
    nodes.forEach((node, index) => {
      array.set([0, 0, 0, ...node.position], index * 6);
    });
    return array;
  }, [nodes]);

  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial color="#B99AEF" metalness={1} roughness={0.25} flatShading emissive="#1a1200" emissiveIntensity={0.6} />
      </mesh>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#B99AEF" transparent opacity={0.16} />
      </lineSegments>
      {nodes.map((node, index) => (
        <mesh key={node.name} position={node.position}>
          <sphereGeometry args={[index === active ? 0.15 : 0.085, 20, 20]} />
          <meshStandardMaterial
            color={index === active ? "#B99AEF" : "#bdbdbd"}
            emissive={index === active ? "#B99AEF" : "#102442"}
            emissiveIntensity={index === active ? 1.1 : 0.2}
            metalness={0.9}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function TechOrbit() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActive((index) => (index + 1) % technologies.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="relative h-[300px] w-full overflow-hidden border border-line bg-[radial-gradient(circle_at_50%_50%,rgba(185,154,239,0.1),transparent_65%)] sm:h-[360px]">
        <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 7.4], fov: 45 }} aria-hidden>
          <ambientLight intensity={0.6} />
          <pointLight position={[4, 4, 5]} intensity={40} color="#B99AEF" />
          <pointLight position={[-4, -3, -2]} intensity={16} color="#ffffff" />
          <OrbitScene active={active} />
        </Canvas>
        <p className="absolute bottom-3 left-4 font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
          {technologies[active]} — active node
        </p>
      </div>

      <div>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3">
          {technologies.map((name, index) => (
            <li key={name}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-pressed={index === active}
                className={`flex w-full items-center gap-2 border-b py-2.5 text-left font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                  index === active
                    ? "border-accent/50 text-accent"
                    : "border-line text-muted"
                }`}
              >
                <span className="text-[9px] opacity-60">{String(index + 1).padStart(2, "0")}</span>
                {name}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-md text-sm leading-relaxed text-muted">
          Twelve technologies I work with across the stack. Select a name to bring its node
          forward in the constellation.
        </p>
      </div>
    </div>
  );
}
