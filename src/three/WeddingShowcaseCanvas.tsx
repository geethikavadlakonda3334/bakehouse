'use client';

import React, { MutableRefObject, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from '@react-three/drei';
import * as THREE from 'three';
import {
  WeddingCakeOptions,
  createWeddingCakeGroup,
} from './buildBakeryScene';

interface WeddingShowcaseCanvasProps {
  scrollProgressRef: MutableRefObject<number>;
  reducedMotion: boolean;
  isInView: boolean;
  isMobile: boolean;
  cakeOptions?: WeddingCakeOptions;
}

interface FloatingAccent {
  basePos: THREE.Vector3;
  speed: number;
  phase: number;
  rotSpeed: number;
  isPetal: boolean;
  scale: number;
}

function WeddingSceneContent({
  scrollProgressRef,
  reducedMotion,
  isMobile,
  cakeOptions,
}: Omit<WeddingShowcaseCanvasProps, 'isInView'>) {
  const cakeGroupRef = useRef<THREE.Group>(null);
  const accentRefs = useRef<(THREE.Object3D | null)[]>([]);
  const dustPointsRef = useRef<THREE.Points>(null);

  const weddingCake = useMemo(
    () => createWeddingCakeGroup(cakeOptions),
    [cakeOptions]
  );

  // Floating pastel rose, sage & champagne-cream petals around the wedding cake
  const accents = useMemo<FloatingAccent[]>(() => {
    const count = isMobile ? 6 : 12;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + 0.3;
      const r = 1.95 + (i % 3) * 0.45;
      const y = ((i % 4) - 1.5) * 0.42 + 0.15;
      return {
        basePos: new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r * 0.7),
        speed: 0.7 + (i % 3) * 0.25,
        phase: i * 0.85,
        rotSpeed: 0.4 + (i % 3) * 0.2,
        isPetal: true,
        scale: 0.85 + (i % 3) * 0.18,
      };
    });
  }, [isMobile]);

  const accentMeshes = useMemo(() => {
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.quadraticCurveTo(0.08, 0.09, 0.055, 0.18);
    petalShape.quadraticCurveTo(0, 0.22, -0.055, 0.18);
    petalShape.quadraticCurveTo(-0.08, 0.09, 0, 0);
    const petalGeo = new THREE.ShapeGeometry(petalShape, 8);
    const petalMatA = new THREE.MeshStandardMaterial({
      color: '#D1647A',
      roughness: 0.42,
      side: THREE.DoubleSide,
    });
    const petalMatB = new THREE.MeshStandardMaterial({
      color: '#E89B8C',
      roughness: 0.4,
      side: THREE.DoubleSide,
    });
    const petalMatC = new THREE.MeshStandardMaterial({
      color: '#6E9C6F',
      roughness: 0.44,
      side: THREE.DoubleSide,
    });

    const mats = [petalMatA, petalMatB, petalMatC];
    return accents.map((a, idx) => {
      const m = new THREE.Mesh(petalGeo, mats[idx % mats.length]);
      m.scale.setScalar(a.scale);
      m.castShadow = true;
      return m;
    });
  }, [accents]);

  // Warm gold-champagne shimmer motes
  const dustCount = isMobile ? 55 : 110;
  const { dustGeo, dustBase } = useMemo(() => {
    const positions = new Float32Array(dustCount * 3);
    const base = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const a = ((i * 137.5) % 360) * (Math.PI / 180);
      const r = 1.45 + ((i * 23) % 100) / 55;
      const x = Math.cos(a) * r;
      const y = (((i * 41) % 100) / 100 - 0.5) * 2.7 + 0.15;
      const z = Math.sin(a) * r * 0.72;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { dustGeo: geo, dustBase: base };
  }, [dustCount]);

  const stageOffsetX = isMobile ? 0 : 0.78;
  const stageOffsetY = isMobile ? -0.28 : 0;

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const scrollShift = (scrollProgressRef.current - 0.5) * 0.45;

    if (cakeGroupRef.current) {
      cakeGroupRef.current.position.y = stageOffsetY + Math.sin(t * 0.75) * 0.035;
      cakeGroupRef.current.position.x = stageOffsetX;
    }

    accents.forEach((item, i) => {
      const obj = accentRefs.current[i];
      if (!obj) return;
      obj.position.set(
        item.basePos.x + stageOffsetX,
        item.basePos.y + stageOffsetY + Math.sin(t * item.speed + item.phase) * 0.12 - scrollShift,
        item.basePos.z
      );
      obj.rotation.set(
        t * item.rotSpeed + item.phase,
        t * item.rotSpeed * 0.7,
        Math.sin(t + i) * 0.35
      );
    });

    if (dustPointsRef.current) {
      const posAttr = dustGeo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < dustCount; i++) {
        const idx = i * 3;
        arr[idx] = dustBase[idx] + stageOffsetX;
        arr[idx + 1] =
          dustBase[idx + 1] + stageOffsetY + Math.sin(t * 0.9 + i * 0.35) * 0.06;
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <>
      <ambientLight intensity={1.15} color="#FFF8F1" />
      <hemisphereLight intensity={0.85} color="#FFFDF9" groundColor="#D5C2B6" />
      <directionalLight
        position={[4.5, 6.8, 4.8]}
        intensity={2.4}
        color="#FFF6EC"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4, 3.2, -3]} intensity={1.2} color="#F7DCE0" />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#FFF8F0"
          position={[0, 5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.2}
          color="#FFEAE2"
          position={[3, 2, -3]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[4, 4, 1]}
        />
      </Environment>

      {/* Centerpiece Wedding Cake */}
      <group ref={cakeGroupRef} position={[stageOffsetX, stageOffsetY, 0]}>
        <primitive object={weddingCake} />
      </group>

      {/* Floating Petals & Blueberries */}
      {accentMeshes.map((meshObj, i) => (
        <group
          key={`w-accent-${i}`}
          ref={(el) => {
            accentRefs.current[i] = el;
          }}
        >
          <primitive object={meshObj} />
        </group>
      ))}

      {/* Subtle Champagne Shimmer Dust */}
      <points ref={dustPointsRef} geometry={dustGeo}>
        <pointsMaterial
          color="#D4A857"
          size={0.042}
          transparent
          opacity={0.58}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      <ContactShadows
        position={[stageOffsetX, -1.25 + stageOffsetY, 0]}
        opacity={0.34}
        scale={7.8}
        resolution={256}
        blur={2.4}
        far={2.8}
        color="#251319"
      />

      {/* Interactive 360° drag rotation (wheel zoom stays off so page scrolls smoothly) */}
      <OrbitControls
        makeDefault
        target={[stageOffsetX, 0.05 + stageOffsetY, 0]}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.07}
        rotateSpeed={0.75}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 1.95}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.85}
      />
    </>
  );
}

export const WeddingShowcaseCanvas: React.FC<WeddingShowcaseCanvasProps> = ({
  scrollProgressRef,
  reducedMotion,
  isInView,
  isMobile,
  cakeOptions,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="w-full h-full flex items-center justify-center text-[#251319] font-serif text-xl">
        Couture Wedding Cake
      </div>
    );
  }

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      frameloop={isInView ? 'always' : 'demand'}
      camera={{ position: [-0.2, 1.1, 6.25], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
      }}
      onError={() => setHasError(true)}
      className="cursor-grab active:cursor-grabbing touch-pan-y"
    >
      <WeddingSceneContent
        scrollProgressRef={scrollProgressRef}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
        cakeOptions={cakeOptions}
      />
    </Canvas>
  );
};
