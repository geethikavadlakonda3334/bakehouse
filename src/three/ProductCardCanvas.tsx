'use client';

import React, { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { CakeModelKind } from '../data/products';
import { buildBakeryModelGroup } from './buildBakeryScene';
import { useWebGLSupport } from '../hooks/useWebGLSupport';

interface ProductCardCanvasProps {
  modelKind: CakeModelKind;
  reducedMotion: boolean;
  isHovered: boolean;
  isInView: boolean;
  zoomEnabled?: boolean;
}

function CardModel({ modelKind }: { modelKind: CakeModelKind }) {
  const group = useMemo(() => {
    const model = buildBakeryModelGroup(modelKind);
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = 1.95 / maxDim;
    model.scale.multiplyScalar(scale);
    model.position.set(
      -center.x * scale,
      -center.y * scale + 0.06,
      -center.z * scale
    );
    return model;
  }, [modelKind]);

  return <primitive object={group} />;
}

export const ProductCardCanvas: React.FC<ProductCardCanvasProps> = ({
  modelKind,
  reducedMotion,
  isHovered,
  isInView,
  zoomEnabled = false,
}) => {
  const webglSupported = useWebGLSupport();
  const [hasError, setHasError] = useState(false);

  if (!webglSupported || hasError) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-24 h-24 rounded-full bg-[#DFD3C3] shadow-inner" />
      </div>
    );
  }

  const shouldAnimate = isInView && (isHovered || zoomEnabled);

  return (
    <Canvas
      dpr={[1, 1.25]}
      frameloop={shouldAnimate ? 'always' : 'demand'}
      camera={{ position: [0.25, 1.35, 3.65], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.12;
      }}
      onError={() => setHasError(true)}
      className="cursor-grab active:cursor-grabbing"
    >
      <ambientLight intensity={1.25} color="#FFF8F0" />
      <hemisphereLight intensity={0.95} color="#FFFDF8" groundColor="#D7C7B5" />
      <directionalLight position={[3.5, 5.8, 4.2]} intensity={2.2} color="#FFF6EA" />
      <directionalLight position={[-3.2, 2.5, -2.8]} intensity={1.2} color="#FFE4D6" />

      <CardModel key={modelKind} modelKind={modelKind} />

      {/* Lightweight soft ground contact shadow disc (zero extra render-target passes) */}
      <mesh position={[0, -0.78, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.25, 24]} />
        <meshBasicMaterial color="#251319" transparent opacity={0.11} />
      </mesh>

      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={zoomEnabled}
        enableDamping={true}
        dampingFactor={0.08}
        zoomSpeed={0.8}
        rotateSpeed={0.85}
        minDistance={1.95}
        maxDistance={5.4}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI / 1.95}
        autoRotate={!reducedMotion && !isHovered && !zoomEnabled}
        autoRotateSpeed={1.2}
      />
    </Canvas>
  );
};
