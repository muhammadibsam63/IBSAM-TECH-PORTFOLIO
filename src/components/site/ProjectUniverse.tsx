"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/queries";

function Nodes({ projects, onSelect }: { projects: Project[]; onSelect: (slug: string) => void }) {
  const group = useRef<Group>(null);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.09;
  });

  const nodes = useMemo(
    () =>
      projects.map((project, index) => {
        const radius = index % 2 === 0 ? 2.5 : 3.3;
        const angle = (index / projects.length) * Math.PI * 2;
        return {
          project,
          position: [
            Math.cos(angle) * radius,
            Math.sin(index * 1.2) * 0.85,
            Math.sin(angle) * radius,
          ] as [number, number, number],
        };
      }),
    [projects],
  );

  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial color="#B99AEF" metalness={1} roughness={0.22} flatShading />
      </mesh>
      <mesh rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[2.5, 0.006, 8, 180]} />
        <meshBasicMaterial color="#B99AEF" transparent opacity={0.5} />
      </mesh>
      <mesh rotation={[Math.PI / 1.8, 0.4, 0]}>
        <torusGeometry args={[3.3, 0.005, 8, 180]} />
        <meshBasicMaterial color="#8c8c8c" transparent opacity={0.4} />
      </mesh>

      {nodes.map(({ project, position }, index) => (
        <group key={project.slug} position={position}>
          <mesh
            onClick={(event) => {
              event.stopPropagation();
              onSelect(project.slug);
            }}
            onPointerDown={(event) => event.stopPropagation()}
          >
            <sphereGeometry args={[index === 0 ? 0.2 : 0.16, 24, 24]} />
            <meshStandardMaterial
              color="#B99AEF"
              emissive="#B99AEF"
              emissiveIntensity={0.75}
              metalness={0.8}
              roughness={0.25}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.34, 16, 16]} />
            <meshBasicMaterial color="#B99AEF" transparent opacity={0.07} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function ProjectUniverse({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState(projects[0]?.slug ?? "");
  const active = projects.find((project) => project.slug === selected) ?? projects[0];

  return (
    <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative h-[340px] overflow-hidden border border-line bg-[radial-gradient(circle_at_50%_45%,rgba(185,154,239,0.12),transparent_62%)] sm:h-[440px]">
        <Canvas dpr={[1, 1.5]} camera={{ position: [0, 1.6, 8.2], fov: 42 }}>
          <ambientLight intensity={0.7} />
          <pointLight position={[3, 4, 5]} intensity={45} color="#B99AEF" />
          <pointLight position={[-4, -2, 3]} intensity={20} color="#ffffff" />
          <Nodes projects={projects} onSelect={(slug) => { setSelected(slug); router.push(`/projects/${slug}`); }} />
        </Canvas>
        <p className="pointer-events-none absolute bottom-3 left-4 font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
          Click a node to open its case study
        </p>
      </div>

      <div>
        <p className="mono-label">Selected node</p>
        <h3 className="mt-3 font-display text-3xl text-ink">
          {active?.number} — {active?.title}
        </h3>
        <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-muted">
          {active?.description}
        </p>
        <Link
          href={`/projects/${active?.slug}`}
          className="btn btn-accent mt-6 h-[44px] px-5 text-[12px]"
        >
          Open case study
          <ArrowUpRight size={14} aria-hidden />
        </Link>

        <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-1">
          {projects.map((project) => (
            <li key={project.slug}>
              <Link
                href={`/projects/${project.slug}`}
                onFocus={() => setSelected(project.slug)}
                className={`flex items-baseline gap-2 border-b py-2.5 text-left ${
                  project.slug === selected ? "border-accent/40 text-accent" : "border-line text-muted"
                }`}
              >
                <span className="font-mono text-[9px] opacity-70">{project.number}</span>
                <span className="truncate text-[13px]">{project.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
