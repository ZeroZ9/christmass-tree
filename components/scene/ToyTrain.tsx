"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import Santa from "./Santa";

export const TRACK_RADIUS = 3.4;
const SPEED = 0.35; // radians per second around the tree
const WHEEL_RADIUS = 0.12;

// Place something on the circle at angle `a`, facing along the track.
// Cars are modelled facing +x, so rotate them onto the circle's tangent.
function onTrack(a: number, y = 0) {
  return {
    position: [Math.cos(a) * TRACK_RADIUS, y, Math.sin(a) * TRACK_RADIUS] as [number, number, number],
    rotation: [0, -a - Math.PI / 2, 0] as [number, number, number],
  };
}

function Wheels({ refs }: { refs: React.MutableRefObject<THREE.Object3D[]> }) {
  const spots: [number, number][] = [
    [0.28, 0.27],
    [0.28, -0.27],
    [-0.28, 0.27],
    [-0.28, -0.27],
  ];
  return (
    <>
      {spots.map(([x, z], i) => (
        <group
          key={i}
          position={[x, WHEEL_RADIUS, z]}
          ref={(el) => {
            if (el && !refs.current.includes(el)) refs.current.push(el);
          }}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.06, 14]} />
            <meshStandardMaterial color="#222" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* hub, so you can see the wheels turn */}
          <mesh position={[0, 0.05, Math.sign(z) * 0.035]}>
            <boxGeometry args={[0.04, 0.1, 0.01]} />
            <meshStandardMaterial color="#ffd166" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function Smoke() {
  const puffs = useRef<THREE.Mesh[]>([]);
  const offsets = useMemo(() => [0, 0.2, 0.4, 0.6, 0.8], []);

  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.7;
    puffs.current.forEach((m, i) => {
      const life = (t + offsets[i]) % 1; // 0 → 1 then restart
      m.position.set(-life * 0.5, life * 1.1, 0);
      m.scale.setScalar(0.08 + life * 0.22);
      (m.material as THREE.MeshStandardMaterial).opacity = 0.75 * (1 - life);
    });
  });

  return (
    <group position={[0.4, 0.95, 0]}>
      {offsets.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) puffs.current[i] = el;
          }}
        >
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#e9eef7" transparent opacity={0.6} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function Engine({ wheels }: { wheels: React.MutableRefObject<THREE.Object3D[]> }) {
  return (
    <group>
      {/* Chassis */}
      <mesh position={[0, 0.24, 0]} castShadow>
        <boxGeometry args={[1.1, 0.12, 0.5]} />
        <meshStandardMaterial color="#2b2b33" roughness={0.6} />
      </mesh>
      {/* Boiler */}
      <mesh position={[0.18, 0.48, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 0.62, 18]} />
        <meshStandardMaterial color="#c8102e" metalness={0.3} roughness={0.4} />
      </mesh>
      {/* Gold bands on the boiler */}
      {[0.0, 0.32].map((x) => (
        <mesh key={x} position={[x, 0.48, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.21, 0.21, 0.04, 18]} />
          <meshStandardMaterial color="#ffd166" metalness={0.8} roughness={0.25} />
        </mesh>
      ))}
      {/* Chimney */}
      <mesh position={[0.38, 0.78, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.07, 0.25, 12]} />
        <meshStandardMaterial color="#1b1b1b" />
      </mesh>
      <mesh position={[0.38, 0.93, 0]}>
        <cylinderGeometry args={[0.11, 0.06, 0.08, 12]} />
        <meshStandardMaterial color="#1b1b1b" />
      </mesh>
      {/* Head lamp (glows) */}
      <mesh position={[0.52, 0.5, 0]}>
        <sphereGeometry args={[0.06, 12, 10]} />
        <meshStandardMaterial color="#fff2b0" emissive="#ffe08a" emissiveIntensity={3} toneMapped={false} />
      </mesh>
      {/* Open cab: low walls and a roof on posts, so Santa can be seen */}
      <mesh position={[-0.32, 0.42, 0]} castShadow>
        <boxGeometry args={[0.42, 0.25, 0.5]} />
        <meshStandardMaterial color="#1f6b45" roughness={0.5} />
      </mesh>
      {[
        [-0.12, 0.22],
        [-0.12, -0.22],
        [-0.52, 0.22],
        [-0.52, -0.22],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.86, z]}>
          <cylinderGeometry args={[0.02, 0.02, 0.62, 6]} />
          <meshStandardMaterial color="#ffd166" metalness={0.8} roughness={0.25} />
        </mesh>
      ))}
      <mesh position={[-0.32, 1.18, 0]} castShadow>
        <boxGeometry args={[0.52, 0.05, 0.6]} />
        <meshStandardMaterial color="#c8102e" roughness={0.5} />
      </mesh>

      <Santa position={[-0.32, 0.3, 0]} scale={0.42} />
      <Smoke />
      <Wheels refs={wheels} />
    </group>
  );
}

const GIFT_COLORS = ["#3a86ff", "#f4c542", "#d7263d", "#c06cff", "#f2f2f2"];

function Wagon({ color, wheels, seed }: { color: string; wheels: React.MutableRefObject<THREE.Object3D[]>; seed: number }) {
  return (
    <group>
      <mesh position={[0, 0.24, 0]} castShadow>
        <boxGeometry args={[0.9, 0.12, 0.5]} />
        <meshStandardMaterial color="#2b2b33" roughness={0.6} />
      </mesh>
      {/* Open box with gifts inside */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[0.85, 0.24, 0.48]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      {[0, 1, 2].map((i) => {
        const c = GIFT_COLORS[(i + seed) % GIFT_COLORS.length];
        const s = 0.2 + ((i + seed) % 2) * 0.06;
        return (
          <mesh key={i} position={[-0.25 + i * 0.25, 0.55 + s / 2, (i % 2 ? 0.06 : -0.06)]} rotation={[0, i * 0.5, 0]} castShadow>
            <boxGeometry args={[s, s, s]} />
            <meshStandardMaterial color={c} roughness={0.5} />
          </mesh>
        );
      })}
      <Wheels refs={wheels} />
    </group>
  );
}

function Track() {
  const sleepers = useMemo(() => {
    const count = 64;
    return Array.from({ length: count }, (_, i) => (i / count) * Math.PI * 2);
  }, []);

  return (
    <group>
      {[TRACK_RADIUS - 0.2, TRACK_RADIUS + 0.2].map((r) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 0]} receiveShadow>
          <torusGeometry args={[r, 0.025, 6, 128]} />
          <meshStandardMaterial color="#9aa3ad" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
      {sleepers.map((a) => {
        const p = onTrack(a, 0.03);
        return (
          <mesh key={a} position={p.position} rotation={p.rotation} receiveShadow>
            <boxGeometry args={[0.1, 0.05, 0.6]} />
            <meshStandardMaterial color="#5a3a24" roughness={0.9} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function ToyTrain({ running }: { running: boolean }) {
  const train = useRef<THREE.Group>(null);
  const wheels = useRef<THREE.Object3D[]>([]);
  const speed = useRef(SPEED);

  // Angular spacing between cars along the circle
  const gap = 1.2 / TRACK_RADIUS;
  const cars = useMemo(
    () => [
      { kind: "engine" as const, a: 0 },
      { kind: "wagon" as const, a: -gap, color: "#3a86ff", seed: 0 },
      { kind: "wagon" as const, a: -gap * 2, color: "#f4c542", seed: 2 },
    ],
    [gap],
  );

  useFrame((_, delta) => {
    // Ease in and out when the train is started or stopped
    const target = running ? SPEED : 0;
    speed.current = THREE.MathUtils.damp(speed.current, target, 2, delta);
    if (train.current) train.current.rotation.y -= speed.current * delta;
    const roll = ((speed.current * TRACK_RADIUS) / WHEEL_RADIUS) * delta;
    wheels.current.forEach((w) => (w.rotation.z -= roll));
  });

  return (
    <group>
      <Track />
      <group ref={train}>
        {cars.map((car, i) => {
          const p = onTrack(car.a, 0.08);
          return (
            <group key={i} position={p.position} rotation={p.rotation}>
              {car.kind === "engine" ? (
                <Engine wheels={wheels} />
              ) : (
                <Wagon color={car.color} seed={car.seed} wheels={wheels} />
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
}
