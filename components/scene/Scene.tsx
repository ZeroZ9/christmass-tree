"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import ChristmasTree from "./ChristmasTree";
import ToyTrain from "./ToyTrain";
import Snow from "./Snow";
import Ground from "./Ground";
import Gifts from "./Gifts";
import Fireworks from "./Fireworks";

type SceneProps = {
  trainRunning: boolean;
  snowing: boolean;
  fireworkCount: number;
};

const NIGHT = "#0b1530";

export default function Scene({ trainRunning, snowing, fireworkCount }: SceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [7, 4.5, 8.5], fov: 45 }}
      gl={{ antialias: true }}
    >
      <color attach="background" args={[NIGHT]} />
      <fog attach="fog" args={[NIGHT, 14, 34]} />

      {/* Lighting: cool moonlight + warm glow from the tree */}
      <hemisphereLight args={["#9db7ff", "#ffffff", 0.55]} />
      <directionalLight
        position={[6, 10, 4]}
        intensity={1.1}
        color="#cfdcff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0005}
      />
      <pointLight position={[0, 3, 0]} intensity={12} distance={9} color="#ffb85c" />

      <Stars radius={60} depth={30} count={2500} factor={3} fade speed={0.6} />

      <Ground />
      <ChristmasTree />
      <Gifts />
      <ToyTrain running={trainRunning} />
      <Snow active={snowing} />
      <Fireworks launchCount={fireworkCount} />

      <OrbitControls
        target={[0, 2.2, 0]}
        enablePan={false}
        minDistance={5}
        maxDistance={18}
        maxPolarAngle={Math.PI / 2.1}
        autoRotate
        autoRotateSpeed={0.35}
        enableDamping
      />

      {/* Soft glow on the lights and star, plus a gentle dark edge */}
      <EffectComposer>
        <Bloom luminanceThreshold={1} intensity={0.9} mipmapBlur />
        <Vignette offset={0.3} darkness={0.6} />
      </EffectComposer>
    </Canvas>
  );
}
