'use client';

import React, { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { CakeModelKind } from '../data/products';
import { buildBakeryModelGroup } from './buildBakeryScene';
import { useWebGLSupport } from '../hooks/useWebGLSupport';

interface QuickViewCanvasProps {
  modelKind: CakeModelKind;
  reducedMotion: boolean;
}

function QuickViewModel({ modelKind }: { modelKind: CakeModelKind }) {
  const group = useMemo(() => {
    const model = buildBakeryModelGroup(modelKind);
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = 2.0 / maxDim;
    model.scale.multiplyScalar(scale);
    model.position.set(-center.x * scale, -center.y * scale + 0.05, -center.z * scale);
    return model;
  }, [modelKind]);

  return <primitive object={group} />;
}

export const QuickViewCanvas: React.FC<QuickViewCanvasProps> = ({
  modelKind,
  reducedMotion,
}) => {
  const webglSupported = useWebGLSupport();
  const [hasError, setHasError] = useState(false);

  if (!webglSupported || hasError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#EAE3DA] rounded-2xl text-[#6B4A36] font-serif text-base">
        3D Preview Unavailable
      </div>
    );
  }

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0.3, 1.45, 3.6], fov: 36 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.1;
      }}
      onError={() => setHasError(true)}
      className="cursor-grab active:cursor-grabbing"
    >
      <ambientLight intensity={1.1} color="#FFF7EE" />
      <hemisphereLight intensity={0.8} color="#FFFDF8" groundColor="#D9C8B8" />
      <directionalLight
        position={[3.5, 5.5, 4]}
        intensity={2.2}
        color="#FFF6EA"
        castShadow
        shadow-mapSize={[512, 512]}
      />
      <directionalLight position={[-3, 2, -3]} intensity={1.0} color="#FFE4D6" />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2}
          color="#FFF8F0"
          position={[0, 4, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[6, 4, 1]}
        />
        <Lightformer
          form="circle"
          intensity={1.3}
          color="#F7DFD2"
          position={[-4, 2, 2]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[3, 3, 1]}
        />
      </Environment>

      <QuickViewModel modelKind={modelKind} />

      <ContactShadows
        position={[0, -0.82, 0]}
        opacity={0.32}
        scale={5.5}
        blur={2.4}
        far={2}
        color="#3D2B20"
      />

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={2.3}
        maxDistance={5.2}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2.05}
        autoRotate={!reducedMotion}
        autoRotateSpeed={1.6}
      />
    </Canvas>
  );
};
