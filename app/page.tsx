"use client";

import { motion } from "framer-motion";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import { useRef, useMemo, Suspense } from "react";
import * as THREE from "three";

const Scene = () => {
  const earthTexture = useLoader(
    THREE.TextureLoader, 
    'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg'
  );

  const earthRef = useRef<THREE.Mesh>(null!);
  const warpStarsSlowRef = useRef<THREE.Points>(null!);
  const warpStarsFastRef = useRef<THREE.Points>(null!);
  
  // --- PHYSICS DATA ---
  // Layer 1: Distant, slow-moving stardust
  const slowPositions = useMemo(() => {
    const positions = new Float32Array(4000 * 3);
    for (let i = 0; i < 4000 * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 120; 
      positions[i + 1] = (Math.random() - 0.5) * 120;
      positions[i + 2] = (Math.random() - 0.5) * 100; 
    }
    return positions;
  }, []);

  // Layer 2: Closer, faster-moving stars for parallax depth
  const fastPositions = useMemo(() => {
    const positions = new Float32Array(1500 * 3);
    for (let i = 0; i < 1500 * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 80; 
      positions[i + 1] = (Math.random() - 0.5) * 80;
      positions[i + 2] = (Math.random() - 0.5) * 80; 
    }
    return positions;
  }, []);

  // --- ANIMATION LOOP ---
  useFrame(() => {
    // 1. Faster, noticeable Earth rotation
    if (earthRef.current) {
      earthRef.current.rotation.y += 0.0007; 
    }

    // 2. Animate Slow Background Stars
    if (warpStarsSlowRef.current) {
      const pos = warpStarsSlowRef.current.geometry.attributes.position.array;
      for (let i = 0; i < 4000; i++) {
        let i3 = i * 3;
        pos[i3 + 2] += 0.02; // Very slow drift
        if (pos[i3 + 2] > 10) {
          pos[i3] = (Math.random() - 0.5) * 120;
          pos[i3 + 1] = (Math.random() - 0.5) * 120;
          pos[i3 + 2] = -90; 
        }
      }
      warpStarsSlowRef.current.geometry.attributes.position.needsUpdate = true;
    }

    // 3. Animate Fast Foreground Stars
    if (warpStarsFastRef.current) {
      const pos = warpStarsFastRef.current.geometry.attributes.position.array;
      for (let i = 0; i < 1500; i++) {
        let i3 = i * 3;
        pos[i3 + 2] += 0.06; // Faster glide
        if (pos[i3 + 2] > 10) {
          pos[i3] = (Math.random() - 0.5) * 80;
          pos[i3 + 1] = (Math.random() - 0.5) * 80;
          pos[i3 + 2] = -60; 
        }
      }
      warpStarsFastRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <>
      {/* Cold, cinematic cosmic lighting */}
      <ambientLight intensity={0.15} color="#e6f2ff" />
      <directionalLight position={[10, 5, 10]} intensity={3} color="#ffffff" />
      
      {/* Deep Space Nebula Glow */}
      <mesh position={[0, 0, -40]}>
        <sphereGeometry args={[50, 32, 32]} />
        <meshBasicMaterial color="#001133" transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.BackSide} />
      </mesh>

      {/* Massive Static Background Stars */}
      <Stars radius={100} depth={50} count={8000} factor={4} saturation={0} fade speed={0.2} />

      {/* Layer 1: Slow Stardust */}
      <points ref={warpStarsSlowRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={4000} array={slowPositions} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.04} color="#88aaff" transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>

      {/* Layer 2: Fast Stardust */}
      <points ref={warpStarsFastRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={1500} array={fastPositions} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.08} color="#ffffff" transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
      </points>

      {/* The Solitary Earth */}
      <mesh ref={earthRef} position={[0, 0, -3]}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshStandardMaterial map={earthTexture} metalness={0.4} roughness={0.7} />
      </mesh>
    </>
  );
};

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#010103]">
      <div className="absolute inset-0 z-0 h-full w-full opacity-90">
        <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
          <Suspense fallback={null}>
            <Scene />
            <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} maxPolarAngle={Math.PI / 1.5} minPolarAngle={Math.PI / 3} />
          </Suspense>
        </Canvas>
      </div>

      <div className="z-10 flex flex-col items-center justify-center text-center pointer-events-none mt-16">
        <motion.h1 
          initial={{ opacity: 0, filter: "blur(10px)", letterSpacing: "0.05em" }}
          animate={{ opacity: 1, filter: "blur(0px)", letterSpacing: "0.15em" }}
          transition={{ duration: 3, delay: 0.5, ease: "easeOut" }}
          className="text-6xl md:text-[8rem] font-black text-white uppercase font-sans"
          style={{ textShadow: "0 0 40px rgba(255, 255, 255, 0.3)" }}
        >
          Final Frontier
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2, delay: 2.5 }}
          className="mt-4 text-[10px] md:text-sm uppercase tracking-[0.5em] text-gray-400 font-medium"
        >
          A Journey 10 Years in the Making
        </motion.p>
      </div>
    </main>
  );
}