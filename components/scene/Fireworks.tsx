"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { playBoom, playWhistle } from "./fireworkSound";

// Particle pool shared by rocket trails and bursts.
const MAX = 6000;
const GRAVITY = 3.2;
const DRAG = 1.4;
const SPARKS_PER_BURST = 220;
// Above 1 so the bloom pass makes the sparks glow.
const GLOW = 3;

const PALETTES = [
  ["#ff3b3b", "#ffd36b"],
  ["#4fd1ff", "#ffffff"],
  ["#7dff8a", "#fff27a"],
  ["#ff6bd6", "#b28cff"],
  ["#ffb347", "#ff4d4d"],
  ["#ffe066", "#ffffff"],
];

type Rocket = {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  burstY: number;
  palette: THREE.Color[];
};

function makeSparkTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.7)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Launches one firework each time `launchCount` goes up. */
export default function Fireworks({ launchCount }: { launchCount: number }) {
  const points = useRef<THREE.Points>(null);
  const texture = useMemo(makeSparkTexture, []);
  const rockets = useRef<Rocket[]>([]);
  const pending = useRef(0);
  const lastCount = useRef(launchCount);
  const next = useRef(0); // next free slot in the ring buffer

  const pool = useMemo(
    () => ({
      positions: new Float32Array(MAX * 3).fill(-1000),
      colors: new Float32Array(MAX * 3),
      velocities: new Float32Array(MAX * 3),
      base: new Float32Array(MAX * 3),
      life: new Float32Array(MAX),
      maxLife: new Float32Array(MAX).fill(1),
    }),
    []
  );

  useEffect(() => {
    if (launchCount > lastCount.current) pending.current += launchCount - lastCount.current;
    lastCount.current = launchCount;
  }, [launchCount]);

  const spawn = (p: THREE.Vector3, v: THREE.Vector3, c: THREE.Color, life: number) => {
    const i = next.current;
    next.current = (i + 1) % MAX;
    const ix = i * 3;
    pool.positions[ix] = p.x;
    pool.positions[ix + 1] = p.y;
    pool.positions[ix + 2] = p.z;
    pool.velocities[ix] = v.x;
    pool.velocities[ix + 1] = v.y;
    pool.velocities[ix + 2] = v.z;
    pool.base[ix] = c.r * GLOW;
    pool.base[ix + 1] = c.g * GLOW;
    pool.base[ix + 2] = c.b * GLOW;
    pool.life[i] = life;
    pool.maxLife[i] = life;
  };

  const launch = () => {
    const angle = Math.random() * Math.PI * 2;
    const radius = 2.5 + Math.random() * 3;
    const pick = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const speed = 9 + Math.random() * 2;
    const burstY = 6.5 + Math.random() * 2.5;
    rockets.current.push({
      pos: new THREE.Vector3(Math.cos(angle) * radius, 0.2, Math.sin(angle) * radius),
      vel: new THREE.Vector3((Math.random() - 0.5) * 0.8, speed, (Math.random() - 0.5) * 0.8),
      burstY,
      palette: pick.map((c) => new THREE.Color(c)),
    });
    playWhistle(burstY / speed);
  };

  const burst = (r: Rocket) => {
    const dir = new THREE.Vector3();
    const vel = new THREE.Vector3();
    const speed = 3.5 + Math.random() * 1.5;
    playBoom();
    for (let i = 0; i < SPARKS_PER_BURST; i++) {
      // even-ish spread over a sphere
      dir.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1);
      if (dir.lengthSq() > 1 || dir.lengthSq() < 0.0001) {
        i--;
        continue;
      }
      dir.normalize();
      vel.copy(dir).multiplyScalar(speed * (0.85 + Math.random() * 0.3));
      const color = r.palette[i % r.palette.length];
      spawn(r.pos, vel, color, 1.4 + Math.random() * 0.8);
    }
    // bright white flash at the centre
    spawn(r.pos, vel.set(0, 0, 0), new THREE.Color(4, 4, 4), 0.15);
  };

  const trailColor = useMemo(() => new THREE.Color("#ffcf8a"), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    while (pending.current > 0) {
      launch();
      pending.current--;
    }

    // Rockets rise, leaving a spark trail, then burst
    rockets.current = rockets.current.filter((r) => {
      r.vel.y -= GRAVITY * 0.3 * delta;
      r.pos.addScaledVector(r.vel, delta);
      tmp.set((Math.random() - 0.5) * 0.4, -0.5, (Math.random() - 0.5) * 0.4);
      spawn(r.pos, tmp, trailColor, 0.35 + Math.random() * 0.2);
      if (r.pos.y >= r.burstY || r.vel.y <= 0) {
        burst(r);
        return false;
      }
      return true;
    });

    const { positions, velocities, colors, base, life, maxLife } = pool;
    const drag = Math.exp(-DRAG * delta);
    for (let i = 0; i < MAX; i++) {
      if (life[i] <= 0) continue;
      const ix = i * 3;
      life[i] -= delta;
      if (life[i] <= 0) {
        colors[ix] = colors[ix + 1] = colors[ix + 2] = 0;
        positions[ix + 1] = -1000;
        continue;
      }
      velocities[ix] *= drag;
      velocities[ix + 1] = velocities[ix + 1] * drag - GRAVITY * delta;
      velocities[ix + 2] *= drag;
      positions[ix] += velocities[ix] * delta;
      positions[ix + 1] += velocities[ix + 1] * delta;
      positions[ix + 2] += velocities[ix + 2] * delta;
      // fade out, with a little twinkle near the end
      const t = life[i] / maxLife[i];
      const twinkle = t < 0.4 ? 0.6 + Math.random() * 0.4 : 1;
      const k = t * t * twinkle;
      colors[ix] = base[ix] * k;
      colors[ix + 1] = base[ix + 1] * k;
      colors[ix + 2] = base[ix + 2] * k;
    }

    const geo = points.current?.geometry;
    if (geo) {
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
    }
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pool.positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[pool.colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        size={0.18}
        vertexColors
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
        fog={false}
        sizeAttenuation
      />
    </points>
  );
}
