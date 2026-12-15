"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { seeded } from "./random";

// Each tier is a low-poly cone. y is the centre of the cone.
const TIERS = [
  { radius: 1.9, height: 2.0, y: 1.6 },
  { radius: 1.5, height: 1.7, y: 2.6 },
  { radius: 1.1, height: 1.4, y: 3.5 },
  { radius: 0.7, height: 1.1, y: 4.3 },
];
const TREE_TOP = TIERS[3].y + TIERS[3].height / 2;
const GREENS = ["#1f6b45", "#22774c", "#268253", "#2b8d5a"];
const ORNAMENT_COLORS = ["#d7263d", "#f4c542", "#3a86ff", "#f2f2f2", "#c06cff"];
const LIGHT_COLORS = ["#ffd27a", "#ff6b6b", "#7dd3fc"];

// Outer radius of the tree at a given height (the widest tier wins).
function radiusAt(y: number) {
  let r = 0;
  for (const t of TIERS) {
    const base = t.y - t.height / 2;
    const f = (y - base) / t.height;
    if (f >= 0 && f <= 1) r = Math.max(r, t.radius * (1 - f));
  }
  return r;
}

function Star() {
  const ref = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    const points = 5;
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? 0.36 : 0.15;
      const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 1,
    });
    geo.center();
    return geo;
  }, []);

  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.8;
  });

  return (
    <mesh ref={ref} geometry={geometry} position={[0, TREE_TOP + 0.2, 0]}>
      {/* emissive above 1 + toneMapped off = it glows with the Bloom pass */}
      <meshStandardMaterial
        color="#ffd56b"
        emissive="#ffb703"
        emissiveIntensity={2.2}
        toneMapped={false}
        metalness={0.3}
        roughness={0.3}
      />
    </mesh>
  );
}

function Ornaments() {
  const ornaments = useMemo(() => {
    const rand = seeded(7);
    const list: { pos: [number, number, number]; color: string; size: number }[] = [];
    TIERS.forEach((t, ti) => {
      const count = 9 - ti * 2;
      const base = t.y - t.height / 2;
      for (let i = 0; i < count; i++) {
        const f = 0.08 + rand() * 0.35;
        const y = base + f * t.height;
        const r = t.radius * (1 - f) + 0.04;
        const a = (i / count) * Math.PI * 2 + rand() * 0.5 + ti;
        list.push({
          pos: [Math.cos(a) * r, y, Math.sin(a) * r],
          color: ORNAMENT_COLORS[Math.floor(rand() * ORNAMENT_COLORS.length)],
          size: 0.09 + rand() * 0.05,
        });
      }
    });
    return list;
  }, []);

  return (
    <group>
      {ornaments.map((o, i) => (
        <mesh key={i} position={o.pos} castShadow>
          <sphereGeometry args={[o.size, 16, 12]} />
          <meshStandardMaterial color={o.color} metalness={0.6} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

// A spiral of tiny bulbs. Three shared materials twinkle out of step.
function StringLights() {
  const materials = useMemo(
    () =>
      LIGHT_COLORS.map(
        (c) =>
          new THREE.MeshStandardMaterial({
            color: c,
            emissive: c,
            emissiveIntensity: 2,
            toneMapped: false,
          }),
      ),
    [],
  );

  const bulbs = useMemo(() => {
    const list: { pos: [number, number, number]; m: number }[] = [];
    const count = 70;
    const turns = 5.5;
    const bottom = 0.75;
    const top = TREE_TOP - 0.35;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const y = bottom + t * (top - bottom);
      const r = radiusAt(y) + 0.03;
      const a = t * turns * Math.PI * 2;
      list.push({ pos: [Math.cos(a) * r, y, Math.sin(a) * r], m: i % materials.length });
    }
    return list;
  }, [materials]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    materials.forEach((m, i) => {
      m.emissiveIntensity = 1.2 + Math.max(0, Math.sin(t * 2.2 + i * 2.1)) * 2.4;
    });
  });

  return (
    <group>
      {bulbs.map((b, i) => (
        <mesh key={i} position={b.pos} material={materials[b.m]}>
          <sphereGeometry args={[0.045, 8, 6]} />
        </mesh>
      ))}
    </group>
  );
}

export default function ChristmasTree() {
  return (
    <group>
      {/* Trunk */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.3, 0.7, 8]} />
        <meshStandardMaterial color="#6b4226" roughness={0.9} flatShading />
      </mesh>

      {/* Branches: stacked low-poly cones with flat shading */}
      {TIERS.map((t, i) => (
        <mesh key={i} position={[0, t.y, 0]} rotation={[0, i * 0.4, 0]} castShadow receiveShadow>
          <coneGeometry args={[t.radius, t.height, 9, 1]} />
          <meshStandardMaterial color={GREENS[i]} roughness={0.85} flatShading />
        </mesh>
      ))}

      {/* A little snow resting on each tier */}
      {TIERS.map((t, i) => (
        <mesh key={`snow-${i}`} position={[0, t.y + t.height * 0.32, 0]} rotation={[0, i * 0.4, 0]}>
          <coneGeometry args={[t.radius * 0.38, t.height * 0.36, 9, 1]} />
          <meshStandardMaterial color="#f4f8ff" roughness={1} flatShading />
        </mesh>
      ))}

      <Ornaments />
      <StringLights />
      <Star />
    </group>
  );
}
