"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { seeded } from "./random";

const COUNT = 2500;
const AREA = 30; // width/depth of the snowy box
const HEIGHT = 14;

// A soft round flake drawn on a canvas, used as the point sprite.
function makeFlakeTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.4, "rgba(255,255,255,0.8)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function Snow({ active }: { active: boolean }) {
  const points = useRef<THREE.Points>(null);
  const material = useRef<THREE.PointsMaterial>(null);
  const texture = useMemo(makeFlakeTexture, []);

  const { positions, speeds, phases } = useMemo(() => {
    const rand = seeded(42);
    const positions = new Float32Array(COUNT * 3);
    const speeds = new Float32Array(COUNT);
    const phases = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3] = (rand() - 0.5) * AREA;
      positions[i * 3 + 1] = rand() * HEIGHT;
      positions[i * 3 + 2] = (rand() - 0.5) * AREA;
      speeds[i] = 0.4 + rand() * 0.8;
      phases[i] = rand() * Math.PI * 2;
    }
    return { positions, speeds, phases };
  }, []);

  useFrame((state, delta) => {
    if (!points.current || !material.current) return;

    // Fade the snow in and out instead of popping
    const target = active ? 0.9 : 0;
    material.current.opacity = THREE.MathUtils.damp(material.current.opacity, target, 2, delta);
    points.current.visible = material.current.opacity > 0.01;
    if (!points.current.visible) return;

    const t = state.clock.elapsedTime;
    const attr = points.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      arr[ix + 1] -= speeds[i] * delta;
      // gentle side-to-side drift
      arr[ix] += Math.sin(t * 0.8 + phases[i]) * 0.15 * delta;
      arr[ix + 2] += Math.cos(t * 0.6 + phases[i]) * 0.1 * delta;
      if (arr[ix + 1] < 0) arr[ix + 1] += HEIGHT;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={material}
        map={texture}
        size={0.12}
        sizeAttenuation
        transparent
        opacity={0.9}
        depthWrite={false}
        color="#ffffff"
      />
    </points>
  );
}
