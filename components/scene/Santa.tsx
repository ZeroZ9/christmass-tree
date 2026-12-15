"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const RED = "#c8102e";
const WHITE = "#f7f7f2";
const SKIN = "#f2c9a0";

// A toy Santa built from simple shapes. He faces +x and waves his right arm.
export default function Santa(props: React.ComponentProps<"group">) {
  const arm = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (arm.current) {
      arm.current.rotation.x = -2.4 + Math.sin(state.clock.elapsedTime * 6) * 0.35;
    }
  });

  return (
    <group {...props}>
      {/* Body */}
      <mesh position={[0, 0.5, 0]} scale={[1, 1.1, 1]} castShadow>
        <sphereGeometry args={[0.45, 20, 16]} />
        <meshStandardMaterial color={RED} roughness={0.6} />
      </mesh>
      {/* Belt + buckle */}
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.455, 0.455, 0.1, 24]} />
        <meshStandardMaterial color="#1b1b1b" roughness={0.5} />
      </mesh>
      <mesh position={[0.45, 0.45, 0]}>
        <boxGeometry args={[0.04, 0.13, 0.16]} />
        <meshStandardMaterial color="#ffd166" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.13, 0]} castShadow>
        <sphereGeometry args={[0.28, 20, 16]} />
        <meshStandardMaterial color={SKIN} roughness={0.7} />
      </mesh>
      {/* Beard */}
      <mesh position={[0.12, 1.0, 0]} scale={[0.8, 1, 1]}>
        <sphereGeometry args={[0.26, 16, 12]} />
        <meshStandardMaterial color={WHITE} roughness={1} />
      </mesh>
      {/* Nose + eyes */}
      <mesh position={[0.28, 1.14, 0]}>
        <sphereGeometry args={[0.055, 10, 8]} />
        <meshStandardMaterial color="#e8907a" />
      </mesh>
      {[-0.09, 0.09].map((z) => (
        <mesh key={z} position={[0.25, 1.23, z]}>
          <sphereGeometry args={[0.03, 8, 6]} />
          <meshStandardMaterial color="#1b1b1b" />
        </mesh>
      ))}

      {/* Hat: cone, fur brim and pompom */}
      <group position={[0, 1.33, 0]} rotation={[0, 0, -0.35]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <coneGeometry args={[0.27, 0.55, 16]} />
          <meshStandardMaterial color={RED} roughness={0.6} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.26, 0.06, 10, 24]} />
          <meshStandardMaterial color={WHITE} roughness={1} />
        </mesh>
        <mesh position={[0, 0.54, 0]}>
          <sphereGeometry args={[0.08, 12, 10]} />
          <meshStandardMaterial color={WHITE} roughness={1} />
        </mesh>
      </group>

      {/* Left arm resting */}
      <mesh position={[0, 0.55, -0.45]} rotation={[0.4, 0, 0]}>
        <capsuleGeometry args={[0.09, 0.35, 4, 10]} />
        <meshStandardMaterial color={RED} roughness={0.6} />
      </mesh>
      {/* Right arm waving (pivot at the shoulder) */}
      <group ref={arm} position={[0, 0.75, 0.4]}>
        <mesh position={[0, -0.25, 0]}>
          <capsuleGeometry args={[0.09, 0.35, 4, 10]} />
          <meshStandardMaterial color={RED} roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.5, 0]}>
          <sphereGeometry args={[0.1, 12, 10]} />
          <meshStandardMaterial color={WHITE} roughness={1} />
        </mesh>
      </group>
    </group>
  );
}
