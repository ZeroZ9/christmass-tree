"use client";

import { useMemo } from "react";
import { seeded } from "./random";

const COLORS = ["#d7263d", "#3a86ff", "#f4c542", "#2b8d5a", "#c06cff", "#f2f2f2"];
const RIBBONS = ["#ffd166", "#f2f2f2", "#d7263d"];

// Wrapped presents with ribbons, sitting between the tree and the track.
export default function Gifts() {
  const gifts = useMemo(() => {
    const rand = seeded(11);
    return Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2 + rand() * 0.3;
      const r = 2.05 + rand() * 0.55;
      const w = 0.3 + rand() * 0.25;
      const h = 0.25 + rand() * 0.3;
      return {
        pos: [Math.cos(a) * r, h / 2, Math.sin(a) * r] as [number, number, number],
        rot: rand() * Math.PI,
        w,
        h,
        color: COLORS[i % COLORS.length],
        ribbon: RIBBONS[Math.floor(rand() * RIBBONS.length)],
      };
    });
  }, []);

  return (
    <group>
      {gifts.map((g, i) => (
        <group key={i} position={g.pos} rotation={[0, g.rot, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[g.w, g.h, g.w]} />
            <meshStandardMaterial color={g.color} roughness={0.55} />
          </mesh>
          {/* two ribbon bands crossing over the top */}
          <mesh>
            <boxGeometry args={[g.w + 0.01, g.h + 0.01, 0.06]} />
            <meshStandardMaterial color={g.ribbon} roughness={0.4} metalness={0.3} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.06, g.h + 0.01, g.w + 0.01]} />
            <meshStandardMaterial color={g.ribbon} roughness={0.4} metalness={0.3} />
          </mesh>
          {/* bow */}
          <mesh position={[0, g.h / 2 + 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.06, 0.025, 8, 16]} />
            <meshStandardMaterial color={g.ribbon} roughness={0.4} metalness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
