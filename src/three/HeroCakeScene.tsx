'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { HeroSlide } from '../../data/products';
import {
  getBakedCheesecakeTexture,
  getCreamBumpTexture,
  getCrumbTextures,
} from './proceduralTextures';
import {
  buildOutwardTubeIndices,
  createBeveledCakeGeometry,
  createBlueberryMesh,
  createCeramicPlate,
  createMintSprig,
  createRoseMesh,
} from './buildBakeryScene';

interface HeroCakeSceneProps {
  slide: HeroSlide;
  replayNonce: number;
  onReplayPour: () => void;
  reducedMotion: boolean;
  isInView: boolean;
  isMobile: boolean;
}

interface FloatingParticle {
  basePos: THREE.Vector3;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  scale: number;
  phase: number;
  speed: number;
  isCrumb: boolean;
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
}

function easeOutBack(x: number): number {
  const t = Math.min(1, Math.max(0, x));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function HeroCakeContent({
  slide,
  replayNonce,
  onReplayPour,
  reducedMotion,
  isMobile,
}: Omit<HeroCakeSceneProps, 'isInView'>) {
  const { camera, pointer, size } = useThree();
  const cakeGroupRef = useRef<THREE.Group>(null);
  const pourMeshRef = useRef<THREE.Mesh>(null);
  const poolCapRef = useRef<THREE.Mesh>(null);
  const platePoolRef = useRef<THREE.Mesh>(null);
  const dripsGroupRef = useRef<THREE.Group>(null);
  const floatingRefs = useRef<(THREE.Group | null)[]>([]);

  const animTimeRef = useRef<number>(reducedMotion ? 4.0 : 0);

  // Drag rotation state
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const dragMovedRef = useRef(0);
  const targetRotRef = useRef({ x: 0.08, y: -0.25 });
  const currentRotRef = useRef({ x: 0.08, y: -0.25 });

  // Reset timeline on slide change or replay click
  useEffect(() => {
    animTimeRef.current = reducedMotion ? 4.0 : 0;
  }, [replayNonce, slide.id, reducedMotion]);

  // Glossy berry / ganache sauce PBR material
  const sauceMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: slide.sauceColor,
      roughness: 0.09,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      ior: 1.48,
      reflectivity: 0.9,
    });
  }, [slide.sauceColor]);

  // Organic variable-radius liquid pour stream (wide at top, gravity-tapered, flared mound at impact)
  const POUR_TUBULAR_SEGMENTS = 64;
  const POUR_RADIAL_SEGMENTS = 22;
  const pourGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.04, 2.95, 0.02),
      new THREE.Vector3(0.02, 2.05, -0.01),
      new THREE.Vector3(-0.01, 1.4, 0.02),
      new THREE.Vector3(0.0, 0.99, 0.0),
    ]);

    const uSegs = POUR_TUBULAR_SEGMENTS;
    const vSegs = POUR_RADIAL_SEGMENTS;
    const positions: number[] = [];
    const normals: number[] = [];
    const frames = curve.computeFrenetFrames(uSegs, false);

    for (let i = 0; i <= uSegs; i++) {
      const u = i / uSegs;
      const pt = curve.getPointAt(u);
      const N = frames.normals[i];
      const B = frames.binormals[i];

      // Gravity taper in middle + soft pooling flare at bottom impact
      const neck = 0.145 * (1 - u * 0.52) + 0.055;
      const impactFlare = u > 0.8 ? Math.pow((u - 0.8) / 0.2, 2) * 0.22 : 0;
      const baseR = neck * 0.55 + impactFlare;

      for (let j = 0; j <= vSegs; j++) {
        const v = j / vSegs;
        const theta = v * Math.PI * 2;
        // Subtle organic viscous folding ripples
        const ripple = 1 + 0.075 * Math.sin(u * 22 + theta * 2) + 0.04 * Math.cos(u * 14 - theta * 3);
        const r = baseR * ripple;
        const nx = N.x * Math.cos(theta) + B.x * Math.sin(theta);
        const ny = N.y * Math.cos(theta) + B.y * Math.sin(theta);
        const nz = N.z * Math.cos(theta) + B.z * Math.sin(theta);

        positions.push(pt.x + nx * r, pt.y + ny * r, pt.z + nz * r);
        normals.push(nx, ny, nz);
      }
    }

    const indices = buildOutwardTubeIndices(positions, normals, uSegs, vSegs);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Rounded overhanging top glaze cap (points ordered bottom-to-top then inward for outward normals)
  const poolCapGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.95, 0),
      new THREE.Vector2(1.15, -0.022),
      new THREE.Vector2(1.22, -0.054),
      new THREE.Vector2(1.235, -0.004),
      new THREE.Vector2(1.195, 0.03),
      new THREE.Vector2(1.04, 0.048),
      new THREE.Vector2(0.55, 0.056),
      new THREE.Vector2(0, 0.06),
    ];
    const geo = new THREE.LatheGeometry(pts, 64);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      if (r > 1.14) {
        const a = Math.atan2(z, x);
        // Keep wave >= 1.0 so rim always overhangs cleanly outside cake wall
        const wave = 1 + 0.015 * (0.5 + 0.5 * Math.sin(a * 9)) + 0.01 * (0.5 + 0.5 * Math.cos(a * 5));
        pos.setX(i, x * wave);
        pos.setZ(i, z * wave);
      }
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Organic bulbous tear-drop side drips (wide collar -> narrow neck -> rounded drop bead)
  const DRIP_TUBULAR_SEGMENTS = 32;
  const DRIP_RADIAL_SEGMENTS = 14;
  const dripCurves = useMemo(() => {
    const specs: Array<{ angle: number; len: number; width: number }> = [
      { angle: 0.38, len: 0.84, width: 1.05 },
      { angle: 0.78, len: 0.48, width: 0.85 },
      { angle: 1.24, len: 0.72, width: 0.95 },
      { angle: 1.68, len: 0.85, width: 1.1 },
      { angle: 2.28, len: 0.56, width: 0.9 },
      { angle: -0.45, len: 0.8, width: 1.0 },
      { angle: -0.95, len: 0.42, width: 0.82 },
      { angle: -1.48, len: 0.76, width: 0.98 },
      { angle: -2.25, len: 0.62, width: 0.88 },
    ];

    return specs.map(({ angle, len, width }) => {
      const r = 1.19;
      const angleMid = angle + Math.sin(angle * 3) * 0.045;
      const angleEnd = angle + Math.sin(angle * 3) * 0.02;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(angle) * r * 0.9, 0.985, Math.sin(angle) * r * 0.9),
        new THREE.Vector3(Math.cos(angle) * r * 1.015, 0.968, Math.sin(angle) * r * 1.015),
        new THREE.Vector3(
          Math.cos(angleMid) * r * 1.022,
          0.96 - len * 0.48,
          Math.sin(angleMid) * r * 1.022
        ),
        new THREE.Vector3(
          Math.cos(angleEnd) * r * 1.018,
          Math.max(0.11, 0.96 - len),
          Math.sin(angleEnd) * r * 1.018
        ),
      ]);

      const uSegs = DRIP_TUBULAR_SEGMENTS;
      const vSegs = DRIP_RADIAL_SEGMENTS;
      const positions: number[] = [];
      const normals: number[] = [];
      const frames = curve.computeFrenetFrames(uSegs, false);

      for (let i = 0; i <= uSegs; i++) {
        const u = i / uSegs;
        const pt = curve.getPointAt(u);
        const N = frames.normals[i];
        const B = frames.binormals[i];

        // Wide collar at top -> slender waist -> plump rounded droplet -> smooth tip close
        let profile = 0.042;
        if (u < 0.25) {
          profile = THREE.MathUtils.lerp(0.115, 0.048, u / 0.25);
        } else if (u < 0.78) {
          profile = THREE.MathUtils.lerp(0.048, 0.036, (u - 0.25) / 0.53);
        } else if (u < 0.92) {
          profile = THREE.MathUtils.lerp(0.036, 0.072, (u - 0.78) / 0.14);
        } else {
          const tip = (u - 0.92) / 0.08;
          profile = 0.072 * Math.sqrt(Math.max(0, 1 - tip * tip));
        }
        profile *= width;

        for (let j = 0; j <= vSegs; j++) {
          const v = j / vSegs;
          const theta = v * Math.PI * 2;
          // Flatten slightly on radial axis so drip hugs cake wall naturally
          const rVal = profile * (1 + 0.08 * Math.cos(theta * 2));
          const nx = N.x * Math.cos(theta) + B.x * Math.sin(theta);
          const ny = N.y * Math.cos(theta) + B.y * Math.sin(theta);
          const nz = N.z * Math.cos(theta) + B.z * Math.sin(theta);

          positions.push(pt.x + nx * rVal, pt.y + ny * rVal, pt.z + nz * rVal);
          normals.push(nx, ny, nz);
        }
      }

      const indices = buildOutwardTubeIndices(positions, normals, uSegs, vSegs);

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    });
  }, []);

  // Organic wavy plate sauce puddle
  const platePoolGeo = useMemo(() => {
    const geo = createBeveledCakeGeometry(1.42, 1.48, 0.032, 0.014, 64);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      if (r > 0.8) {
        const a = Math.atan2(z, x);
        const wave = 1 + 0.065 * Math.sin(a * 5 + 0.4) + 0.04 * Math.cos(a * 8);
        pos.setX(i, x * wave);
        pos.setZ(i, z * wave);
      }
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Floating berries & biscuit crumbs at varied depths
  const floatingParticles = useMemo<FloatingParticle[]>(() => {
    const raw: Array<[number, number, number, number, boolean]> = isMobile
      ? [
        [-1.9, 1.3, 0.4, 1.05, false],
        [1.95, 1.15, 0.3, 1.1, false],
        [-1.65, -0.35, 1.1, 0.95, false],
        [1.85, -0.25, 0.95, 1.0, false],
        [-1.2, 1.65, -0.8, 0.85, true],
        [1.35, -0.5, 1.2, 0.8, true],
      ]
      : [
        [-2.05, 1.35, 0.35, 1.15, false],
        [2.05, 1.2, 0.25, 1.18, false],
        [-1.45, 1.75, -0.95, 0.9, false],
        [1.5, 1.68, -0.75, 0.95, false],
        [-1.85, -0.32, 1.05, 1.1, false],
        [1.92, -0.28, 0.9, 1.12, false],
        [-0.95, -0.52, 1.45, 0.92, false],
        [1.15, -0.48, 1.35, 0.88, false],
        [-2.35, 0.38, -0.45, 0.85, true],
        [2.32, 0.45, -0.55, 0.9, true],
        [-1.25, -0.56, 1.2, 0.78, true],
        [1.42, -0.54, 1.1, 0.82, true],
      ];

    return raw.map(([x, y, z, scale, isCrumb], idx) => ({
      basePos: new THREE.Vector3(x, y, z),
      pos: new THREE.Vector3(x, y, z),
      vel: new THREE.Vector3(0, 0, 0),
      scale,
      phase: idx * 0.85,
      speed: 0.9 + (idx % 3) * 0.28,
      isCrumb,
    }));
  }, [isMobile]);

  // Procedural plate & cake geometry for the selected hero slide
  const cakeAssembly = useMemo(() => {
    const group = new THREE.Group();
    const plate = createCeramicPlate(1.88);
    group.add(plate);

    const { map: crumbMap, bumpMap: crumbBump } = getCrumbTextures();
    const creamBump = getCreamBumpTexture();

    if (slide.modelKind === 'blueberry-cheesecake') {
      const crust = new THREE.Mesh(
        createBeveledCakeGeometry(1.19, 1.16, 0.28, 0.035, 56),
        new THREE.MeshStandardMaterial({
          map: crumbMap,
          bumpMap: crumbBump,
          bumpScale: 0.02,
          roughness: 0.9,
        })
      );
      crust.position.y = 0.18;
      crust.castShadow = true;
      crust.receiveShadow = true;
      group.add(crust);

      const cheese = new THREE.Mesh(
        createBeveledCakeGeometry(1.185, 1.19, 0.64, 0.055, 56),
        new THREE.MeshStandardMaterial({
          map: getBakedCheesecakeTexture(),
          roughness: 0.48,
          bumpMap: creamBump,
          bumpScale: 0.005,
        })
      );
      cheese.position.y = 0.64;
      cheese.castShadow = true;
      cheese.receiveShadow = true;
      group.add(cheese);

      // Cluster of top blueberries + mint sprig
      const topBerries: [number, number, number, number][] = [
        [0.0, 1.085, 0.0, 1.2],
        [0.24, 1.055, 0.16, 1.08],
        [-0.24, 1.055, 0.18, 1.05],
        [0.14, 1.055, -0.24, 1.0],
        [-0.2, 1.055, -0.2, 1.12],
        [0.36, 1.035, -0.06, 0.94],
        [-0.38, 1.035, -0.02, 0.96],
        [0.02, 1.045, 0.34, 0.96],
        // Plate berries
        [1.38, 0.16, 0.42, 1.0],
        [-1.34, 0.16, 0.48, 1.04],
        [1.15, 0.14, -0.62, 0.92],
      ];
      topBerries.forEach(([x, y, z, s]) => {
        const b = createBlueberryMesh(s);
        b.position.set(x, y, z);
        group.add(b);
      });

      const mint = createMintSprig(1.15);
      mint.position.set(0.02, 1.12, -0.03);
      group.add(mint);
    } else if (slide.modelKind === 'chocolate-truffle') {
      const sponge = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.19, 0.88, 56),
        new THREE.MeshPhysicalMaterial({
          color: '#2D170F',
          roughness: 0.24,
          clearcoat: 0.65,
          clearcoatRoughness: 0.18,
        })
      );
      sponge.position.y = 0.52;
      sponge.castShadow = true;
      sponge.receiveShadow = true;
      group.add(sponge);

      const truffleMat = new THREE.MeshStandardMaterial({ color: '#462519', roughness: 0.6 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const tr = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 14), truffleMat);
        tr.position.set(Math.cos(a) * 0.78, 1.05, Math.sin(a) * 0.78);
        tr.castShadow = true;
        group.add(tr);
      }

      const shard = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.36, 0.035),
        new THREE.MeshPhysicalMaterial({ color: '#3B1E14', roughness: 0.2, clearcoat: 0.8 })
      );
      shard.position.set(0, 1.18, 0);
      shard.rotation.set(-0.3, 0.45, 0.15);
      shard.castShadow = true;
      group.add(shard);
    } else {
      const velvet = new THREE.Mesh(
        new THREE.CylinderGeometry(1.17, 1.18, 0.8, 56),
        new THREE.MeshStandardMaterial({
          color: '#8D1C2D',
          roughness: 0.68,
          bumpMap: creamBump,
          bumpScale: 0.007,
        })
      );
      velvet.position.y = 0.44;
      velvet.castShadow = true;
      group.add(velvet);

      const creamCap = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.18, 0.15, 56),
        new THREE.MeshStandardMaterial({ color: '#FAF3EA', roughness: 0.46 })
      );
      creamCap.position.y = 0.89;
      group.add(creamCap);

      const rose = createRoseMesh('#9E1F32', 1.35);
      rose.position.set(0, 1.09, 0);
      group.add(rose);
    }

    return group;
  }, [slide.modelKind]);

  // Pre-build meshes for floating particles
  const floatingMeshes = useMemo(() => {
    const crumbMat = new THREE.MeshStandardMaterial({ color: '#C69254', roughness: 0.85 });
    const crumbGeo = new THREE.DodecahedronGeometry(0.068, 0);
    return floatingParticles.map((p) => {
      if (p.isCrumb) {
        const m = new THREE.Mesh(crumbGeo, crumbMat);
        m.castShadow = true;
        return m;
      }
      return createBlueberryMesh(p.scale);
    });
  }, [floatingParticles]);

  const cursorWorldVec = useMemo(() => new THREE.Vector3(), []);

  // Main animation frame loop
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      animTimeRef.current += dt;
    }
    const t = animTimeRef.current;

    // 1. Cake & plate rise and settle (0 - 0.8s)
    const riseProgress = t < 0.8 ? easeOutBack(t / 0.8) : 1;
    const baseY = THREE.MathUtils.lerp(-1.8, -0.25, riseProgress);
    const gentleHover =
      !reducedMotion && t > 3.0 ? Math.sin((t - 3.0) * 1.4) * 0.028 : 0;

    // Smooth drag + mouse parallax rotation
    currentRotRef.current.y = THREE.MathUtils.lerp(
      currentRotRef.current.y,
      targetRotRef.current.y + pointer.x * 0.16,
      0.08
    );
    currentRotRef.current.x = THREE.MathUtils.lerp(
      currentRotRef.current.x,
      targetRotRef.current.x - pointer.y * 0.08,
      0.08
    );

    if (cakeGroupRef.current) {
      cakeGroupRef.current.position.y = baseY + gentleHover;
      cakeGroupRef.current.rotation.y = currentRotRef.current.y;
      cakeGroupRef.current.rotation.x = currentRotRef.current.x;
    }

    // Responsive full-bleed framing + subtle camera parallax
    const isDesktop = size.width >= 1024;
    const baseCamX = isDesktop ? -0.82 : 0;
    const baseCamY = isDesktop ? 1.48 : 1.95;
    const baseCamZ = isDesktop ? 5.45 : 6.4;
    const lookY = isDesktop ? 0.34 : 0.92;

    const parallaxX = reducedMotion ? 0 : pointer.x * 0.24;
    const parallaxY = reducedMotion ? 0 : pointer.y * 0.14;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, baseCamX + parallaxX, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, baseCamY + parallaxY, 0.06);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, baseCamZ, 0.06);
    camera.lookAt(baseCamX, lookY, 0);

    // 2. Sauce pour tube drawRange (0.8 - 2.35s, pouring from top edge downward)
    if (pourMeshRef.current) {
      const indicesPerRing = POUR_RADIAL_SEGMENTS * 6;
      const totalRings = POUR_TUBULAR_SEGMENTS;
      const totalIndices = totalRings * indicesPerRing;

      if (t >= 0.8 && t <= 2.35 && !reducedMotion) {
        pourMeshRef.current.visible = true;
        if (t < 1.45) {
          // Pouring down from top
          const p = easeOutCubic((t - 0.8) / 0.65);
          const rings = Math.max(1, Math.floor(totalRings * p));
          pourGeometry.setDrawRange(0, rings * indicesPerRing);
          pourMeshRef.current.scale.set(1, 1, 1);
        } else if (t < 2.0) {
          // Full thick stream
          pourGeometry.setDrawRange(0, totalIndices);
          const pulse = 1 + Math.sin((t - 1.45) * 14) * 0.06;
          pourMeshRef.current.scale.set(pulse, 1, pulse);
        } else {
          // Retracting tail downward into the cake pool
          const tail = 1 - easeOutCubic((t - 2.0) / 0.35);
          const remainingRings = Math.max(0, Math.floor(totalRings * tail));
          const startRing = totalRings - remainingRings;
          pourGeometry.setDrawRange(startRing * indicesPerRing, remainingRings * indicesPerRing);
          pourMeshRef.current.scale.set(Math.max(0.25, tail), 1, Math.max(0.25, tail));
        }
      } else {
        pourMeshRef.current.visible = false;
      }
    }

    // 3. Top sauce pool + downward side drips (1.35s onward, stays visible)
    if (poolCapRef.current) {
      const poolP = t < 1.35 ? 0 : easeOutCubic((t - 1.35) / 0.85);
      poolCapRef.current.visible = poolP > 0.01;
      poolCapRef.current.scale.set(poolP, 1, poolP);
    }

    if (dripsGroupRef.current) {
      const dripP = reducedMotion
        ? 1
        : t < 1.7
          ? 0
          : easeOutCubic((t - 1.7) / 1.0);
      dripsGroupRef.current.visible = dripP > 0.01;
      const indicesPerRing = DRIP_RADIAL_SEGMENTS * 6;
      const activeRings = Math.max(1, Math.floor(DRIP_TUBULAR_SEGMENTS * dripP));
      dripCurves.forEach((geo) => {
        geo.setDrawRange(0, activeRings * indicesPerRing);
      });
    }

    if (platePoolRef.current) {
      const plateP = t < 1.9 ? 0 : easeOutCubic((t - 1.9) / 0.9);
      platePoolRef.current.visible = plateP > 0.01;
      platePoolRef.current.scale.set(plateP, 1, plateP);
    }

    // 4. Floating berries & crumbs: gentle float + cursor drift repulsion
    cursorWorldVec.set(
      baseCamX + pointer.x * (isDesktop ? 3.4 : 2.2),
      lookY + pointer.y * 1.8,
      0.5
    );
    floatingParticles.forEach((p, idx) => {
      const targetX = p.basePos.x + Math.cos(state.clock.elapsedTime * p.speed + p.phase) * 0.09;
      const targetY = p.basePos.y + Math.sin(state.clock.elapsedTime * p.speed + p.phase) * 0.14;
      const targetZ = p.basePos.z + Math.sin(state.clock.elapsedTime * 0.7 + p.phase) * 0.07;

      // Cursor repulsion
      const dx = p.pos.x - cursorWorldVec.x;
      const dy = p.pos.y - cursorWorldVec.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < 1.35 && !reducedMotion) {
        const force = (1.35 - distSq) * 0.075;
        const len = Math.sqrt(distSq) || 1;
        p.vel.x += (dx / len) * force;
        p.vel.y += (dy / len) * force;
      }

      // Spring back to floating anchor
      p.vel.x += (targetX - p.pos.x) * 3.2 * dt;
      p.vel.y += (targetY - p.pos.y) * 3.2 * dt;
      p.vel.z += (targetZ - p.pos.z) * 3.2 * dt;
      p.vel.multiplyScalar(0.88);
      p.pos.addScaledVector(p.vel, dt * 6);

      const ref = floatingRefs.current[idx];
      if (ref) {
        ref.position.copy(p.pos);
        if (!reducedMotion) {
          ref.rotation.y += dt * 0.45 * (idx % 2 === 0 ? 1 : -1);
          ref.rotation.x += dt * 0.25;
        }
      }
    });
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    isDraggingRef.current = true;
    dragMovedRef.current = 0;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragMovedRef.current += Math.abs(dx) + Math.abs(dy);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    targetRotRef.current.y += dx * 0.011;
    targetRotRef.current.x = THREE.MathUtils.clamp(
      targetRotRef.current.x + dy * 0.005,
      -0.18,
      0.34
    );
  };

  const handlePointerUp = () => {
    if (isDraggingRef.current && dragMovedRef.current < 7) {
      onReplayPour();
    }
    isDraggingRef.current = false;
  };

  return (
    <>
      <ambientLight intensity={1.05} color="#FFF7EE" />
      <hemisphereLight intensity={0.75} color="#FFFDF9" groundColor="#D8C7B6" />
      <directionalLight
        position={[4.2, 6.5, 4.5]}
        intensity={2.35}
        color="#FFF5E8"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-bias={-0.0008}
      />
      <directionalLight position={[-4, 3, -3.5]} intensity={1.15} color="#FFE5D9" />

      {/* Local Lightformer studio reflections (no remote HDR network fetches) */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#FFF8F0"
          position={[0, 5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 6, 1]}
        />
        <Lightformer
          form="circle"
          intensity={1.5}
          color="#F7DFD2"
          position={[-5, 2, 3]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[4, 4, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.1}
          color="#FFFFFF"
          position={[4, 3, -3]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[4, 4, 1]}
        />
      </Environment>

      {/* Main rotatable cake & sauce group */}
      <group
        ref={cakeGroupRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          isDraggingRef.current = false;
        }}
      >
        <primitive object={cakeAssembly} />

        {/* Invisible generous click/drag hit sphere */}
        <mesh visible={false}>
          <cylinderGeometry args={[1.9, 1.9, 1.4, 24]} />
          <meshBasicMaterial />
        </mesh>

        {/* Glossy sauce stream pouring from top */}
        <mesh ref={pourMeshRef} geometry={pourGeometry} material={sauceMaterial} castShadow />

        {/* Top sauce pool with rounded overhanging rim */}
        <mesh
          ref={poolCapRef}
          position={[0, 0.968, 0]}
          geometry={poolCapGeo}
          material={sauceMaterial}
          castShadow
        />

        {/* Side drips */}
        <group ref={dripsGroupRef}>
          {dripCurves.map((geo, i) => (
            <mesh key={i} geometry={geo} material={sauceMaterial} castShadow />
          ))}
        </group>

        {/* Organic plate sauce puddle */}
        <mesh
          ref={platePoolRef}
          position={[0.04, 0.056, 0.06]}
          geometry={platePoolGeo}
          material={sauceMaterial}
          receiveShadow
        />
      </group>

      {/* Floating blueberries & crumbs */}
      <group>
        {floatingMeshes.map((meshObj, idx) => (
          <group
            key={`${slide.id}-p-${idx}`}
            ref={(el) => {
              floatingRefs.current[idx] = el;
            }}
          >
            <primitive object={meshObj} />
          </group>
        ))}
      </group>

      <ContactShadows
        position={[0, -0.52, 0]}
        opacity={0.35}
        scale={11}
        resolution={256}
        blur={2.4}
        far={2.6}
        color="#2D1620"
      />
    </>
  );
}

export const HeroCakeScene: React.FC<HeroCakeSceneProps> = ({
  slide,
  replayNonce,
  onReplayPour,
  reducedMotion,
  isInView,
  isMobile,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-64 h-64 rounded-full bg-[#F4ECE6] flex items-center justify-center text-[#6B0F2B] font-serif text-xl shadow-soft">
          The Bakehouse Signature
        </div>
      </div>
    );
  }

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      frameloop={isInView ? 'always' : 'demand'}
      camera={{ position: [-0.82, 1.48, 5.45], fov: 36 }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
      }}
      onError={() => setHasError(true)}
      className="cursor-grab active:cursor-grabbing touch-pan-y"
    >
      <HeroCakeContent
        slide={slide}
        replayNonce={replayNonce}
        onReplayPour={onReplayPour}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
      />
    </Canvas>
  );
};
