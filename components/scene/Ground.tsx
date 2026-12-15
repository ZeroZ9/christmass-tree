"use client";

import { useMemo } from "react";
import { seeded } from "./random";

// Snowy ground, a few soft drifts, and a ring of small pines in the distance.
export default function Ground() {
  const { drifts, pines } = useMemo(() => {
    const rand = seeded(3);
    const drifts = Array.from({ length: 14 }, () => {
      const a = rand() * Math.PI * 2;
      const r = 5 + rand() * 9;
      return { pos: [Math.cos(a) * r, -0.2, Math.sin(a) * r] as [number, number, number], s: 0.6 + rand() * 1.2 };
    });
    const pines = Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2 + rand() * 0.2;
      const r = 9 + rand() * 7;
      return { pos: [Math.cos(a) * r, 0, Math.sin(a) * r] as [number, number, number], s: 0.6 + rand() * 0.9 };
    });
    return { drifts, pines };
  }, []);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[40, 64]} />
        <meshStandardMaterial color="#eef3fb" roughness={1} />
      </mesh>

      {drifts.map((d, i) => (
        <mesh key={i} position={d.pos} scale={[d.s * 1.6, d.s * 0.5, d.s]} receiveShadow castShadow>
          <sphereGeometry args={[1, 12, 8]} />
          <meshStandardMaterial color="#f4f8ff" roughness={1} flatShading />
        </mesh>
      ))}

      {pines.map((p, i) => (
        <group key={i} position={p.pos} scale={p.s}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.08, 0.1, 0.4, 6]} />
            <meshStandardMaterial color="#5a3a24" flatShading />
          </mesh>
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[0, 0.7 + k * 0.45, 0]} castShadow>
              <coneGeometry args={[0.7 - k * 0.18, 0.8, 7]} />
              <meshStandardMaterial color={k === 2 ? "#e8eef7" : "#1d5a3c"} roughness={0.9} flatShading />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
