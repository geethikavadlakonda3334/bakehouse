import * as THREE from 'three';
import { CakeModelKind } from '../data/products';
import {
  getBakedCheesecakeTexture,
  getChocolateGanacheTextures,
  getChouxTextures,
  getCreamBumpTexture,
  getCroissantTexture,
  getCrumbTextures,
  getPipedFrostingBump,
  getRedVelvetTextures,
  getVanillaSpeckleTexture,
} from './proceduralTextures';

export function createBeveledCakeGeometry(
  topR: number,
  bottomR: number,
  height: number,
  bevel = 0.055,
  segments = 56
): THREE.LatheGeometry {
  const half = height / 2;
  const b = Math.min(bevel, height * 0.28, topR * 0.2);
  const pts = [
    new THREE.Vector2(0, -half),
    new THREE.Vector2(Math.max(0.01, bottomR - b), -half),
    new THREE.Vector2(bottomR - b * 0.25, -half + b * 0.28),
    new THREE.Vector2(bottomR, -half + b),
    new THREE.Vector2(topR, half - b),
    new THREE.Vector2(topR - b * 0.25, half - b * 0.25),
    new THREE.Vector2(Math.max(0.01, topR - b), half),
    new THREE.Vector2(0, half + 0.006),
  ];
  return new THREE.LatheGeometry(pts, segments);
}

function createGlazeCapGeometry(radius: number, thickness = 0.06): THREE.LatheGeometry {
  // Bottom-to-top then inward so LatheGeometry normals face outward/upward
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius * 0.85, 0),
    new THREE.Vector2(radius * 0.97, -thickness * 0.42),
    new THREE.Vector2(radius * 1.025, -thickness * 0.35),
    new THREE.Vector2(radius * 1.015, thickness * 0.14),
    new THREE.Vector2(radius * 0.985, thickness * 0.45),
    new THREE.Vector2(radius * 0.88, thickness * 0.72),
    new THREE.Vector2(radius * 0.5, thickness * 0.86),
    new THREE.Vector2(0, thickness * 0.9),
  ];
  return new THREE.LatheGeometry(pts, 56);
}

/**
 * Builds quad-strip triangle indices along a cylindrical (uSegs x vSegs) grid
 * with winding oriented to match the supplied outward radial vectors.
 */
export function buildOutwardTubeIndices(
  positions: number[],
  outNormals: number[],
  uSegs: number,
  vSegs: number
): number[] {
  const indices: number[] = [];
  const stride = vSegs + 1;

  const checkFlip = (i: number, j: number): boolean | null => {
    const a = i * stride + j;
    const b = (i + 1) * stride + j;
    const d = i * stride + (j + 1);

    const ax = positions[a * 3],
      ay = positions[a * 3 + 1],
      az = positions[a * 3 + 2];
    const abx = positions[b * 3] - ax,
      aby = positions[b * 3 + 1] - ay,
      abz = positions[b * 3 + 2] - az;
    const adx = positions[d * 3] - ax,
      ady = positions[d * 3 + 1] - ay,
      adz = positions[d * 3 + 2] - az;

    const fx = aby * adz - abz * ady;
    const fy = abz * adx - abx * adz;
    const fz = abx * ady - aby * adx;
    if (fx * fx + fy * fy + fz * fz < 1e-12) return null;

    const nx = outNormals[a * 3] + outNormals[b * 3] + outNormals[d * 3];
    const ny = outNormals[a * 3 + 1] + outNormals[b * 3 + 1] + outNormals[d * 3 + 1];
    const nz = outNormals[a * 3 + 2] + outNormals[b * 3 + 2] + outNormals[d * 3 + 2];
    return fx * nx + fy * ny + fz * nz < 0;
  };

  let defaultFlip = false;
  const midU = Math.floor(uSegs / 2);
  for (let j = 0; j < vSegs; j++) {
    const probed = checkFlip(midU, j);
    if (probed !== null) {
      defaultFlip = probed;
      break;
    }
  }

  for (let i = 0; i < uSegs; i++) {
    for (let j = 0; j < vSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      const flip = checkFlip(i, j) ?? defaultFlip;
      if (flip) {
        indices.push(a, d, b);
        indices.push(b, d, c);
      } else {
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }
  }

  return indices;
}

function createStrawberryMesh(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.08 * scale, 0.01 * scale),
    new THREE.Vector2(0.115 * scale, 0.06 * scale),
    new THREE.Vector2(0.105 * scale, 0.13 * scale),
    new THREE.Vector2(0.06 * scale, 0.2 * scale),
    new THREE.Vector2(0.016 * scale, 0.235 * scale),
    new THREE.Vector2(0, 0.24 * scale),
  ];
  const berryGeo = new THREE.LatheGeometry(pts, 18);
  const berryMat = new THREE.MeshPhysicalMaterial({
    color: '#B81B2C',
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });
  const berry = new THREE.Mesh(berryGeo, berryMat);
  berry.castShadow = true;
  group.add(berry);

  // Leafy green calyx
  const leafMat = new THREE.MeshStandardMaterial({ color: '#396E3B', roughness: 0.55 });
  const leafGeo = new THREE.ConeGeometry(0.04 * scale, 0.09 * scale, 4);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(Math.cos(a) * 0.04 * scale, 0.01 * scale, Math.sin(a) * 0.04 * scale);
    leaf.rotation.set(Math.PI / 2 + 0.25, 0, -a + Math.PI / 2);
    group.add(leaf);
  }
  return group;
}

function createKiwiSliceMesh(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const flesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16 * scale, 0.16 * scale, 0.03 * scale, 22),
    new THREE.MeshPhysicalMaterial({ color: '#78A83E', roughness: 0.26, clearcoat: 0.6 })
  );
  flesh.castShadow = true;
  group.add(flesh);

  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055 * scale, 0.055 * scale, 0.032 * scale, 16),
    new THREE.MeshStandardMaterial({ color: '#DCEBBE', roughness: 0.4 })
  );
  group.add(core);

  const seedMat = new THREE.MeshStandardMaterial({ color: '#1F1B16', roughness: 0.4 });
  const seedGeo = new THREE.SphereGeometry(0.009 * scale, 6, 6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const s = new THREE.Mesh(seedGeo, seedMat);
    s.position.set(Math.cos(a) * 0.085 * scale, 0.016 * scale, Math.sin(a) * 0.085 * scale);
    group.add(s);
  }
  return group;
}

export function createBlueberryMesh(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const berryGeo = new THREE.SphereGeometry(0.11 * scale, 20, 18);
  berryGeo.scale(1.06, 0.87, 1.06);
  const berryMat = new THREE.MeshPhysicalMaterial({
    color: '#222B4A',
    roughness: 0.34,
    metalness: 0.03,
    sheen: 0.78,
    sheenRoughness: 0.42,
    sheenColor: new THREE.Color('#8D9FD6'),
  });
  const berry = new THREE.Mesh(berryGeo, berryMat);
  berry.castShadow = true;
  berry.receiveShadow = true;
  group.add(berry);

  // Sculpted 5-point calyx star crown
  const crownGeo = new THREE.CylinderGeometry(0.038 * scale, 0.02 * scale, 0.026 * scale, 5);
  const crownMat = new THREE.MeshStandardMaterial({
    color: '#171E36',
    roughness: 0.62,
  });
  const crown = new THREE.Mesh(crownGeo, crownMat);
  crown.position.y = 0.09 * scale;
  group.add(crown);

  return group;
}

export function createMintSprig(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.11, 0.11, 0.075, 0.27);
  leafShape.quadraticCurveTo(0, 0.35, -0.075, 0.27);
  leafShape.quadraticCurveTo(-0.11, 0.11, 0, 0);

  const leafGeo = new THREE.ShapeGeometry(leafShape, 12);
  const leafMat = new THREE.MeshStandardMaterial({
    color: '#346E3E',
    roughness: 0.38,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const angles = [
    { rx: -0.55, ry: 0.3, rz: 0.42, s: 1 },
    { rx: -0.5, ry: -0.4, rz: -0.5, s: 0.92 },
    { rx: -0.82, ry: 0.05, rz: 0.04, s: 0.78 },
  ];

  angles.forEach((a) => {
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.scale.setScalar(scale * a.s);
    leaf.rotation.set(a.rx, a.ry, a.rz);
    leaf.castShadow = true;
    group.add(leaf);
  });

  return group;
}

export function createCeramicPlate(
  radius = 1.65,
  color = '#F7F4EE',
  goldRim = false
): THREE.Group {
  const group = new THREE.Group();
  const points = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius * 0.62, 0),
    new THREE.Vector2(radius * 0.72, 0.02),
    new THREE.Vector2(radius * 0.94, 0.09),
    new THREE.Vector2(radius, 0.145),
    new THREE.Vector2(radius * 0.985, 0.165),
    new THREE.Vector2(radius * 0.88, 0.12),
    new THREE.Vector2(radius * 0.64, 0.045),
    new THREE.Vector2(0, 0.04),
  ];
  const plateGeo = new THREE.LatheGeometry(points, 56);
  const plateMat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.receiveShadow = true;
  plate.castShadow = true;
  group.add(plate);

  if (goldRim) {
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.99, 0.016, 10, 56),
      new THREE.MeshStandardMaterial({
        color: '#D4A857',
        metalness: 0.86,
        roughness: 0.22,
      })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.155;
    group.add(rim);
  }

  return group;
}

export function createRoseMesh(color = '#D9A097', scale = 1): THREE.Group {
  const group = new THREE.Group();
  const petalMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.44,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const bud = new THREE.Mesh(new THREE.SphereGeometry(0.065 * scale, 12, 10), petalMat);
  bud.scale.set(1, 1.15, 1);
  group.add(bud);

  const petalGeo = new THREE.SphereGeometry(0.088 * scale, 10, 8, 0, Math.PI * 0.95, 0, Math.PI * 0.78);
  for (let ring = 0; ring < 2; ring++) {
    const count = ring === 0 ? 5 : 6;
    const dist = ring === 0 ? 0.045 * scale : 0.082 * scale;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + ring * 0.35;
      const petal = new THREE.Mesh(petalGeo, petalMat);
      petal.position.set(Math.cos(angle) * dist, -0.008 * scale * ring, Math.sin(angle) * dist);
      petal.rotation.y = -angle + Math.PI / 2;
      petal.rotation.x = 0.25 + ring * 0.25;
      petal.castShadow = true;
      group.add(petal);
    }
  }

  return group;
}

function createMacaron(shellColor: string, fillingColor: string, scale = 1): THREE.Group {
  const group = new THREE.Group();
  const creamBump = getCreamBumpTexture();
  const shellMat = new THREE.MeshStandardMaterial({
    color: shellColor,
    roughness: 0.32,
    metalness: 0.02,
    bumpMap: creamBump,
    bumpScale: 0.003,
  });
  const footMat = new THREE.MeshStandardMaterial({
    color: shellColor,
    roughness: 0.78,
    bumpMap: creamBump,
    bumpScale: 0.024,
  });
  const fillMat = new THREE.MeshPhysicalMaterial({
    color: fillingColor,
    roughness: 0.28,
    clearcoat: 0.45,
  });

  // Rounded macaron shell profile via Lathe
  const domeGeo = new THREE.SphereGeometry(0.36 * scale, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.47);
  domeGeo.scale(1, 0.78, 1);

  // Ruffled almond-meringue foot ("pied")
  const footGeo = new THREE.CylinderGeometry(0.355 * scale, 0.368 * scale, 0.052 * scale, 32);
  const footPos = footGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < footPos.count; i++) {
    const x = footPos.getX(i);
    const z = footPos.getZ(i);
    const a = Math.atan2(z, x);
    const ruffle = 1 + 0.03 * Math.sin(a * 18);
    footPos.setX(i, x * ruffle);
    footPos.setZ(i, z * ruffle);
  }
  footGeo.computeVertexNormals();

  const bottomDome = new THREE.Mesh(domeGeo, shellMat);
  bottomDome.rotation.x = Math.PI;
  bottomDome.position.y = -0.058 * scale;
  bottomDome.castShadow = true;
  bottomDome.receiveShadow = true;
  group.add(bottomDome);

  const bottomFoot = new THREE.Mesh(footGeo, footMat);
  bottomFoot.position.y = -0.044 * scale;
  group.add(bottomFoot);

  const filling = new THREE.Mesh(
    createBeveledCakeGeometry(0.335 * scale, 0.335 * scale, 0.095 * scale, 0.03 * scale, 28),
    fillMat
  );
  filling.castShadow = true;
  group.add(filling);

  const topFoot = new THREE.Mesh(footGeo, footMat);
  topFoot.position.y = 0.044 * scale;
  group.add(topFoot);

  const topDome = new THREE.Mesh(domeGeo, shellMat);
  topDome.position.y = 0.058 * scale;
  topDome.castShadow = true;
  topDome.receiveShadow = true;
  group.add(topDome);

  return group;
}

function createSculptedCroissantGeometry(): THREE.BufferGeometry {
  const uSegs = 64;
  const vSegs = 22;
  const positions: number[] = [];
  const outNormals: number[] = [];
  const uvs: number[] = [];

  for (let i = 0; i <= uSegs; i++) {
    const u = i / uSegs;
    const angle = (u - 0.5) * 2.15;
    const arcR = 0.64;
    const cx = Math.sin(angle) * arcR;
    const cy = 0.14 + Math.sin(u * Math.PI) * 0.09;
    const cz = Math.cos(angle) * arcR * 0.45 - 0.18;

    // Horn taper + flaky laminated ridge bands
    const profile = Math.pow(Math.sin(u * Math.PI), 0.78);
    const foldWave = 1 + 0.09 * Math.abs(Math.sin(u * Math.PI * 11));
    const rx = (0.045 + profile * 0.25) * foldWave;
    const ry = (0.04 + profile * 0.19) * foldWave;

    const tx = Math.cos(angle) * arcR;
    const tz = -Math.sin(angle) * arcR * 0.45;
    const tLen = Math.hypot(tx, tz) || 1;
    // Normal in XZ plane pointing outward
    const nx = tz / tLen;
    const nz = -tx / tLen;

    for (let j = 0; j <= vSegs; j++) {
      const v = j / vSegs;
      const theta = v * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const px = cx + nx * cosT * rx;
      const py = cy + sinT * ry;
      const pz = cz + nz * cosT * rx;

      positions.push(px, py, pz);
      outNormals.push(nx * cosT, sinT, nz * cosT);
      uvs.push(u * 3, v);
    }
  }

  const indices = buildOutwardTubeIndices(positions, outNormals, uSegs, vSegs);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createCroissantMesh(withAlmonds = false): THREE.Group {
  const group = new THREE.Group();
  const tex = getCroissantTexture();
  const crustMat = new THREE.MeshStandardMaterial({
    map: tex,
    bumpMap: getCreamBumpTexture(),
    bumpScale: 0.008,
    color: '#DF9F59',
    roughness: 0.44,
    metalness: 0.03,
  });

  const croissant = new THREE.Mesh(createSculptedCroissantGeometry(), crustMat);
  croissant.castShadow = true;
  croissant.receiveShadow = true;
  group.add(croissant);

  if (withAlmonds) {
    const almondMat = new THREE.MeshStandardMaterial({ color: '#F2E0C4', roughness: 0.52 });
    const almondGeo = new THREE.SphereGeometry(0.05, 10, 8);
    almondGeo.scale(1.3, 0.22, 0.85);
    const spots = [
      [-0.22, 0.36, 0.08, 0.3],
      [0.0, 0.4, 0.1, -0.2],
      [0.22, 0.36, 0.06, 0.5],
      [-0.1, 0.39, -0.04, -0.4],
      [0.12, 0.39, -0.03, 0.2],
      [0.34, 0.3, 0.02, 0.6],
      [-0.34, 0.3, 0.02, -0.5],
      [0.05, 0.37, 0.19, 0.1],
      [-0.08, 0.38, 0.16, -0.35],
    ];
    spots.forEach(([x, y, z, r]) => {
      const flake = new THREE.Mesh(almondGeo, almondMat);
      flake.position.set(x, y, z);
      flake.rotation.set(0.15, r, 0.12);
      flake.castShadow = true;
      group.add(flake);
    });
  }

  return group;
}

function createPipedSwirlGeometry(): THREE.BufferGeometry {
  const uSegs = 96;
  const vSegs = 20;
  const positions: number[] = [];
  const outNormals: number[] = [];
  const uvs: number[] = [];

  const turns = 2.8;
  const height = 0.66;

  const getCenter = (u: number) => {
    const theta = u * turns * Math.PI * 2;
    const r = (1 - u * 0.92) * 0.41;
    const y = 0.1 + u * height;
    return new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r);
  };

  for (let i = 0; i <= uSegs; i++) {
    const u = i / uSegs;
    const center = getCenter(u);
    const next = getCenter(Math.min(1, u + 0.01));
    const prev = getCenter(Math.max(0, u - 0.01));
    const tangent = next.sub(prev).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const binormal = new THREE.Vector3().crossVectors(tangent, up).normalize();
    if (binormal.lengthSq() < 0.01) binormal.set(1, 0, 0);
    const normal = new THREE.Vector3().crossVectors(binormal, tangent).normalize();

    const baseRadius = (1 - u * 0.68) * 0.145;

    for (let j = 0; j <= vSegs; j++) {
      const v = j / vSegs;
      const phi = v * Math.PI * 2;
      // 6-point star piping nozzle ridges
      const starFlute = 1 + 0.14 * Math.cos(phi * 6);
      const r = baseRadius * starFlute;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      const onx = normal.x * cosP + binormal.x * sinP;
      const ony = normal.y * cosP + binormal.y * sinP;
      const onz = normal.z * cosP + binormal.z * sinP;

      positions.push(center.x + onx * r, center.y + ony * r, center.z + onz * r);
      outNormals.push(onx, ony, onz);
      uvs.push(u * 4, v);
    }
  }

  const indices = buildOutwardTubeIndices(positions, outNormals, uSegs, vSegs);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export interface WeddingCakeOptions {
  tierCount?: 2 | 3 | 4;
  flavour?: string;
  floral?: string;
}

function createSwagArc(radius: number, count: number, drop: number, mat: THREE.Material, beadMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const a0 = (i / count) * Math.PI * 2;
    const a1 = ((i + 1) / count) * Math.PI * 2;
    const mid = (a0 + a1) / 2;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a0) * (radius + 0.012), 0, Math.sin(a0) * (radius + 0.012)),
      new THREE.Vector3(Math.cos(mid) * (radius + 0.02), -drop, Math.sin(mid) * (radius + 0.02)),
      new THREE.Vector3(Math.cos(a1) * (radius + 0.012), 0, Math.sin(a1) * (radius + 0.012)),
    ]);
    const arc = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.012, 6, false), mat);
    group.add(arc);

    const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), beadMat);
    clasp.position.set(Math.cos(a0) * (radius + 0.016), 0, Math.sin(a0) * (radius + 0.016));
    group.add(clasp);
  }
  return group;
}

export function createWeddingCakeGroup(options: WeddingCakeOptions = {}): THREE.Group {
  const {
    tierCount = 3,
    flavour = 'Rose Champagne Couture',
    floral = 'Blush Sugar Roses',
  } = options;

  const group = new THREE.Group();

  // Saturated, rich ombre flavour palettes (zero plain white tiers/beads/stand)
  type ThemeSpec = {
    tierColors: string[];
    standColor: string;
    trimColor: string;
    pearlColor: string;
    glazeColor: string | null;
    macaronShell: string;
    macaronFill: string;
    defaultRoses: string[];
  };

  const themeMap: Record<string, ThemeSpec> = {
    'Rose Champagne Couture': {
      tierColors: ['#B3405A', '#D1647A', '#E88F9D', '#F0B2A8'],
      standColor: '#EBD3C8',
      trimColor: '#D49474',
      pearlColor: '#F3C8B8',
      glazeColor: '#7D1935',
      macaronShell: '#DE7F91',
      macaronFill: '#7D1935',
      defaultRoses: ['#8C1D3B', '#E57A8E', '#F4B8A8'],
    },
    'Pistachio & Mint Blossom': {
      tierColors: ['#4D7C52', '#70A071', '#97C091', '#BBD6AA'],
      standColor: '#DCE6D8',
      trimColor: '#D4A857',
      pearlColor: '#E6C97D',
      glazeColor: '#355E3B',
      macaronShell: '#7BA97A',
      macaronFill: '#355E3B',
      defaultRoses: ['#D96E6C', '#EBB19A', '#F2D29B'],
    },
    'Midnight Lavender & Indigo': {
      tierColors: ['#394580', '#5B69AB', '#8490CA', '#ACB5E0'],
      standColor: '#D8DDF0',
      trimColor: '#D8B979',
      pearlColor: '#C5CEE8',
      glazeColor: '#252E5E',
      macaronShell: '#6E7BB3',
      macaronFill: '#252E5E',
      defaultRoses: ['#4B5896', '#9B87C4', '#D98CA3'],
    },
    'Belgian Cocoa & Gold': {
      tierColors: ['#26110A', '#452014', '#6A3824', '#945535'],
      standColor: '#3B231B',
      trimColor: '#D4A857',
      pearlColor: '#E2BA6F',
      glazeColor: '#1B0B06',
      macaronShell: '#7B4631',
      macaronFill: '#D4A857',
      defaultRoses: ['#C9846B', '#D4A857', '#E6B89C'],
    },
  };

  const theme = themeMap[flavour] ?? themeMap['Rose Champagne Couture'];

  // Tinted ceramic & metallic-trimmed cake pedestal (never plain white)
  const standPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.76, 0),
    new THREE.Vector2(0.73, 0.055),
    new THREE.Vector2(0.24, 0.2),
    new THREE.Vector2(0.17, 0.44),
    new THREE.Vector2(0.28, 0.56),
    new THREE.Vector2(1.42, 0.62),
    new THREE.Vector2(1.49, 0.68),
    new THREE.Vector2(1.45, 0.72),
    new THREE.Vector2(0, 0.7),
  ];
  const standMat = new THREE.MeshPhysicalMaterial({
    color: theme.standColor,
    roughness: 0.16,
    clearcoat: 0.88,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: theme.trimColor,
    metalness: 0.85,
    roughness: 0.22,
  });
  const stand = new THREE.Mesh(new THREE.LatheGeometry(standPoints, 56), standMat);
  stand.castShadow = true;
  stand.receiveShadow = true;
  group.add(stand);

  const standGoldRim = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.018, 12, 64), goldMat);
  standGoldRim.rotation.x = Math.PI / 2;
  standGoldRim.position.y = 0.705;
  group.add(standGoldRim);

  const footGoldRim = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.014, 10, 48), goldMat);
  footGoldRim.rotation.x = Math.PI / 2;
  footGoldRim.position.y = 0.04;
  group.add(footGoldRim);

  const pipingBump = getPipedFrostingBump();
  const creamBump = getCreamBumpTexture();

  const pearlMat = new THREE.MeshPhysicalMaterial({
    color: theme.pearlColor,
    roughness: 0.18,
    clearcoat: 0.9,
  });

  const glazeMat = theme.glazeColor
    ? new THREE.MeshPhysicalMaterial({
        color: theme.glazeColor,
        roughness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        ior: 1.48,
      })
    : null;

  const tierConfigsByCount: Record<2 | 3 | 4, Array<{ r: number; h: number }>> = {
    2: [
      { r: 1.12, h: 0.72 },
      { r: 0.74, h: 0.64 },
    ],
    3: [
      { r: 1.18, h: 0.66 },
      { r: 0.86, h: 0.6 },
      { r: 0.56, h: 0.54 },
    ],
    4: [
      { r: 1.24, h: 0.58 },
      { r: 0.96, h: 0.54 },
      { r: 0.7, h: 0.5 },
      { r: 0.46, h: 0.46 },
    ],
  };

  const tierList = tierConfigsByCount[tierCount];
  let cursorY = 0.7;

  const tierMeta: Array<{ r: number; h: number; centerY: number; topY: number }> = [];

  tierList.forEach((tier, idx) => {
    const centerY = cursorY + tier.h / 2;
    const topY = cursorY + tier.h;
    tierMeta.push({ r: tier.r, h: tier.h, centerY, topY });

    const tierMat = new THREE.MeshStandardMaterial({
      color: theme.tierColors[Math.min(idx, theme.tierColors.length - 1)],
      roughness: flavour === 'Belgian Cocoa & Gold' ? 0.28 : 0.4,
      bumpMap: pipingBump,
      bumpScale: 0.014,
    });

    const cyl = new THREE.Mesh(
      createBeveledCakeGeometry(tier.r, tier.r * 1.015, tier.h, 0.042, 56),
      tierMat
    );
    cyl.position.y = centerY;
    cyl.castShadow = true;
    cyl.receiveShadow = true;
    group.add(cyl);

    // Metallic satin ribbon collar at base of each tier
    const goldBand = new THREE.Mesh(
      new THREE.CylinderGeometry(tier.r * 1.018, tier.r * 1.022, 0.036, 56, 1, true),
      goldMat
    );
    goldBand.position.y = cursorY + 0.024;
    group.add(goldBand);

    // Delicate pearl beading around the base ledge
    const beadCount = Math.floor(28 - idx * 4);
    const beadGeo = new THREE.SphereGeometry(0.033, 10, 8);
    for (let b = 0; b < beadCount; b++) {
      const a = (b / beadCount) * Math.PI * 2;
      const bead = new THREE.Mesh(beadGeo, pearlMat);
      bead.position.set(
        Math.cos(a) * (tier.r + 0.022),
        cursorY + 0.042,
        Math.sin(a) * (tier.r + 0.022)
      );
      group.add(bead);
    }

    // Hand-piped swag garland around upper tier shoulder
    const swag = createSwagArc(tier.r, 10 - idx, Math.min(0.16, tier.h * 0.28), pearlMat, goldMat);
    swag.position.y = topY - 0.095;
    group.add(swag);

    // Metallic accent leaf plates on tier front/sides
    const flake = new THREE.Mesh(new THREE.CircleGeometry(0.07, 6), goldMat);
    const flakeAngle = Math.PI / 2 + (idx % 2 === 0 ? -0.45 : 0.45);
    flake.position.set(
      Math.cos(flakeAngle) * (tier.r + 0.01),
      centerY + 0.04,
      Math.sin(flakeAngle) * (tier.r + 0.01)
    );
    flake.rotation.y = -flakeAngle + Math.PI / 2;
    group.add(flake);

    cursorY = topY;
  });

  // Optional glossy ganache/lavender glaze cap ONLY on Cocoa & Lavender themes
  const topTier = tierMeta[tierMeta.length - 1];
  if (glazeMat && topTier) {
    const cap = new THREE.Mesh(createGlazeCapGeometry(topTier.r + 0.015, 0.048), glazeMat);
    cap.position.y = topTier.topY + 0.004;
    cap.castShadow = true;
    group.add(cap);

    const dripAngles = [0.4, 1.2, 2.0, 2.8, -0.5, -1.35, -2.2];
    dripAngles.forEach((ang, i) => {
      const len = 0.13 + (i % 3) * 0.07;
      const rEdge = topTier.r + 0.016;
      const drip = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.022, len, 6, 10),
        glazeMat
      );
      drip.position.set(
        Math.cos(ang) * rEdge,
        topTier.topY - len * 0.5 - 0.01,
        Math.sin(ang) * rEdge
      );
      group.add(drip);
    });
  }

  // Floral palette matching theme or custom floral accent
  const roseColors =
    floral === 'Ivory Peonies & Gold Leaf'
      ? ['#FFF6EC', '#F2DFC8', '#DFBA88']
      : floral === 'Wild Lavender & Berries'
        ? ['#6E7BB3', '#A693C9', '#B83B5E']
        : theme.defaultRoses;

  const leafMat = new THREE.MeshStandardMaterial({
    color: flavour === 'Pistachio & Mint Blossom' ? '#497C4F' : '#587E62',
    roughness: 0.44,
  });
  const leafGeo = new THREE.SphereGeometry(0.068, 8, 6);
  leafGeo.scale(1.65, 0.24, 0.72);

  // Full proud floral crown sitting clearly ABOVE the top tier (never sunk!)
  const crownBaseY = topTier ? topTier.topY + (glazeMat ? 0.12 : 0.085) : 2.6;
  const crownCluster: Array<{ x: number; y: number; z: number; s: number; c: number }> = [
    { x: 0.0, y: crownBaseY + 0.06, z: 0.0, s: 1.32, c: 0 },
    { x: 0.19, y: crownBaseY + 0.01, z: 0.15, s: 1.05, c: 1 },
    { x: -0.18, y: crownBaseY + 0.02, z: 0.14, s: 0.98, c: 2 },
    { x: 0.06, y: crownBaseY + 0.01, z: -0.18, s: 0.92, c: 1 },
    { x: 0.0, y: crownBaseY - 0.01, z: 0.24, s: 0.88, c: 2 },
  ];

  crownCluster.forEach((p, idx) => {
    const rose = createRoseMesh(roseColors[p.c % roseColors.length], p.s);
    rose.position.set(p.x, p.y, p.z);
    rose.rotation.x = 0.22;
    group.add(rose);

    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(p.x * 1.15 + 0.08, p.y - 0.05, p.z * 1.15 + 0.06);
    leaf.rotation.y = idx * 1.1;
    group.add(leaf);
  });

  // Diagonal front-facing floral cascade (+Z toward camera at PI/2)
  for (let i = 0; i < tierMeta.length - 1; i++) {
    const lower = tierMeta[i];
    const upper = tierMeta[i + 1];
    const shelfR = (lower.r + upper.r) / 2 + 0.035;
    const baseAng = Math.PI / 2 + 0.16 - i * 0.28;

    [-0.24, 0, 0.24].forEach((offset, j) => {
      const a = baseAng + offset;
      const rx = Math.cos(a) * shelfR;
      const rz = Math.sin(a) * shelfR;
      const rose = createRoseMesh(
        roseColors[(i + j) % roseColors.length],
        j === 1 ? 1.08 : 0.86
      );
      rose.position.set(rx, lower.topY + 0.085, rz);
      rose.rotation.set(0.42, -a + Math.PI / 2, 0);
      group.add(rose);

      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(rx * 1.07, lower.topY + 0.045, rz * 1.07);
      leaf.rotation.set(0.28, -a, 0.22);
      group.add(leaf);
    });
  }

  // Mini pastel macarons & gold pearls resting on the front platter rim
  [
    { a: Math.PI / 2 - 0.55, rz: 0.12 },
    { a: Math.PI / 2 + 0.62, rz: -0.1 },
  ].forEach(({ a, rz }) => {
    const mac = createMacaron(theme.macaronShell, theme.macaronFill, 0.26);
    mac.position.set(Math.cos(a) * 1.32, 0.76, Math.sin(a) * 1.32);
    mac.rotation.set(0.18, -a, rz);
    group.add(mac);
  });

  void creamBump;
  group.position.y = -1.25;
  return group;
}

export function buildBakeryModelGroup(kind: CakeModelKind): THREE.Group {
  const root = new THREE.Group();
  const creamBump = getCreamBumpTexture();

  switch (kind) {
    case 'blueberry-cheesecake': {
      const plate = createCeramicPlate(1.58, '#FAF6F0', true);
      root.add(plate);

      const { map: crumbMap, bumpMap: crumbBump } = getCrumbTextures();
      const crust = new THREE.Mesh(
        createBeveledCakeGeometry(1.06, 1.03, 0.24, 0.035, 56),
        new THREE.MeshStandardMaterial({
          map: crumbMap,
          bumpMap: crumbBump,
          bumpScale: 0.02,
          roughness: 0.88,
        })
      );
      crust.position.y = 0.16;
      crust.castShadow = true;
      crust.receiveShadow = true;
      root.add(crust);

      const body = new THREE.Mesh(
        createBeveledCakeGeometry(1.06, 1.06, 0.6, 0.05, 56),
        new THREE.MeshStandardMaterial({
          map: getBakedCheesecakeTexture(),
          bumpMap: creamBump,
          bumpScale: 0.005,
          roughness: 0.48,
        })
      );
      body.position.y = 0.56;
      body.castShadow = true;
      body.receiveShadow = true;
      root.add(body);

      const glazeMat = new THREE.MeshPhysicalMaterial({
        color: '#6B0F2B',
        roughness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        ior: 1.48,
      });
      const glazeTop = new THREE.Mesh(createGlazeCapGeometry(1.07, 0.06), glazeMat);
      glazeTop.position.y = 0.868;
      glazeTop.castShadow = true;
      root.add(glazeTop);

      // Glossy burgundy tear-drop drips hugging the white wall
      const dripAngles = [0.25, 0.95, 1.7, 2.55, 3.3, -0.5, -1.25, -2.05];
      dripAngles.forEach((a, idx) => {
        const len = 0.28 + (idx % 3) * 0.14;
        const dripR = 1.072;
        const stem = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.032, len, 6, 10),
          glazeMat
        );
        stem.position.set(
          Math.cos(a) * dripR,
          0.83 - len * 0.5,
          Math.sin(a) * dripR
        );
        root.add(stem);

        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), glazeMat);
        bulb.position.set(Math.cos(a) * dripR, 0.83 - len, Math.sin(a) * dripR);
        root.add(bulb);
      });

      const spots: [number, number, number, number][] = [
        [0, 0.99, 0, 1.18],
        [0.24, 0.97, 0.14, 1.04],
        [-0.22, 0.97, 0.18, 0.98],
        [0.12, 0.97, -0.24, 0.94],
        [-0.18, 0.97, -0.2, 1.08],
        [0.34, 0.955, -0.08, 0.88],
        [-0.36, 0.955, -0.02, 0.9],
        [1.18, 0.14, 0.35, 0.92],
        [-1.12, 0.14, 0.42, 0.98],
      ];
      spots.forEach(([x, y, z, s]) => {
        const b = createBlueberryMesh(s);
        b.position.set(x, y, z);
        root.add(b);
      });

      const mint = createMintSprig(1.05);
      mint.position.set(0.02, 1.04, -0.02);
      root.add(mint);
      root.position.y = -0.35;
      break;
    }

    case 'chocolate-truffle': {
      // Dark espresso slate plate with gold rim for strong visual contrast
      const plate = createCeramicPlate(1.56, '#2A211F', true);
      root.add(plate);

      const { map: chocoMap, bumpMap: chocoBump } = getChocolateGanacheTextures();
      const ganacheMat = new THREE.MeshPhysicalMaterial({
        map: chocoMap,
        bumpMap: chocoBump,
        bumpScale: 0.008,
        roughness: 0.18,
        clearcoat: 0.88,
        clearcoatRoughness: 0.1,
      });
      const body = new THREE.Mesh(
        createBeveledCakeGeometry(0.96, 0.98, 0.84, 0.055, 56),
        ganacheMat
      );
      body.position.y = 0.48;
      body.castShadow = true;
      body.receiveShadow = true;
      root.add(body);

      // Glossy domed ganache crown
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.94, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.28),
        ganacheMat
      );
      dome.scale.set(1, 0.32, 1);
      dome.position.y = 0.72;
      root.add(dome);

      // Couture vertical Belgian chocolate collar plaques around the side
      const plaqueMat = new THREE.MeshPhysicalMaterial({
        color: '#2E160E',
        roughness: 0.22,
        clearcoat: 0.85,
      });
      const plaqueGeo = new THREE.BoxGeometry(0.32, 0.92, 0.032);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
        plaque.position.set(Math.cos(a) * 1.0, 0.52, Math.sin(a) * 1.0);
        plaque.rotation.y = -a + Math.PI / 2;
        plaque.rotation.x = -0.06;
        plaque.castShadow = true;
        root.add(plaque);
      }

      // Metallic gold satin waist ribbon around the chocolate collar
      const goldBand = new THREE.Mesh(
        new THREE.CylinderGeometry(1.03, 1.03, 0.05, 56, 1, true),
        new THREE.MeshStandardMaterial({
          color: '#D4A857',
          metalness: 0.86,
          roughness: 0.24,
        })
      );
      goldBand.position.y = 0.42;
      root.add(goldBand);

      // Center piped chocolate swirl + gold-dusted truffles
      const truffleSwirl = new THREE.Mesh(
        createPipedSwirlGeometry(),
        new THREE.MeshStandardMaterial({
          color: '#3D1E13',
          bumpMap: getPipedFrostingBump(),
          bumpScale: 0.012,
          roughness: 0.38,
        })
      );
      truffleSwirl.scale.setScalar(0.75);
      truffleSwirl.position.y = 0.9;
      root.add(truffleSwirl);

      const truffleGeo = new THREE.SphereGeometry(0.11, 16, 14);
      const truffleMat = new THREE.MeshStandardMaterial({
        color: '#4B271A',
        bumpMap: creamBump,
        bumpScale: 0.015,
        roughness: 0.72,
      });
      const goldBerryGeo = new THREE.SphereGeometry(0.055, 12, 10);
      const goldMat = new THREE.MeshStandardMaterial({
        color: '#D4A857',
        metalness: 0.88,
        roughness: 0.2,
      });

      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const tr = new THREE.Mesh(truffleGeo, truffleMat);
        tr.position.set(Math.cos(a) * 0.64, 0.99, Math.sin(a) * 0.64);
        tr.castShadow = true;
        root.add(tr);

        const gp = new THREE.Mesh(goldBerryGeo, goldMat);
        gp.position.set(Math.cos(a + 0.52) * 0.52, 1.01, Math.sin(a + 0.52) * 0.52);
        root.add(gp);
      }
      root.position.y = -0.35;
      break;
    }

    case 'red-velvet': {
      const plate = createCeramicPlate(1.56, '#F7EBEC');
      root.add(plate);

      const { map: rvMap, bumpMap: rvBump } = getRedVelvetTextures();
      const velvetMat = new THREE.MeshStandardMaterial({
        map: rvMap,
        bumpMap: rvBump,
        bumpScale: 0.02,
        roughness: 0.82,
      });
      const frostingMat = new THREE.MeshStandardMaterial({
        color: '#FFFDF8',
        bumpMap: creamBump,
        bumpScale: 0.006,
        roughness: 0.42,
      });

      // Exposed 3-tier "Naked" Red Velvet sponge + Mascarpone frosting layers
      const layers: Array<{ h: number; y: number; r: number; isCream: boolean }> = [
        { h: 0.22, y: 0.16, r: 1.03, isCream: false },
        { h: 0.09, y: 0.315, r: 1.05, isCream: true },
        { h: 0.22, y: 0.47, r: 1.02, isCream: false },
        { h: 0.09, y: 0.625, r: 1.04, isCream: true },
        { h: 0.22, y: 0.78, r: 1.01, isCream: false },
        { h: 0.12, y: 0.94, r: 1.03, isCream: true },
      ];

      layers.forEach((l) => {
        const mesh = new THREE.Mesh(
          createBeveledCakeGeometry(l.r, l.r, l.h, l.isCream ? 0.032 : 0.022, 56),
          l.isCream ? frostingMat : velvetMat
        );
        mesh.position.y = l.y;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        root.add(mesh);
      });

      // Crimson velvet crumb mound on top center
      const crumbMound = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.45),
        velvetMat
      );
      crumbMound.scale.set(1, 0.32, 1);
      crumbMound.position.y = 0.99;
      root.add(crumbMound);

      // Ring of 10 tall piped mascarpone rosettes
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const dollop = new THREE.Mesh(
          new THREE.ConeGeometry(0.115, 0.22, 14),
          frostingMat
        );
        dollop.position.set(Math.cos(a) * 0.8, 1.09, Math.sin(a) * 0.8);
        dollop.castShadow = true;
        root.add(dollop);
      }

      // Trio of crimson & blush sugar roses + mint
      const rMain = createRoseMesh('#9E1F32', 1.28);
      rMain.position.set(0, 1.14, 0);
      root.add(rMain);
      const rSubA = createRoseMesh('#D98E99', 0.92);
      rSubA.position.set(0.24, 1.09, 0.14);
      root.add(rSubA);
      const rSubB = createRoseMesh('#7B1E3A', 0.92);
      rSubB.position.set(-0.22, 1.09, 0.12);
      root.add(rSubB);
      const mint = createMintSprig(0.95);
      mint.position.set(0.06, 1.12, -0.18);
      root.add(mint);

      root.position.y = -0.38;
      break;
    }

    case 'fresh-fruit': {
      const plate = createCeramicPlate(1.56, '#FAF8F3');
      root.add(plate);

      const chantilly = new THREE.Mesh(
        createBeveledCakeGeometry(0.96, 0.97, 0.78, 0.05, 56),
        new THREE.MeshStandardMaterial({
          map: getVanillaSpeckleTexture(),
          bumpMap: creamBump,
          bumpScale: 0.005,
          roughness: 0.45,
        })
      );
      chantilly.position.y = 0.44;
      chantilly.castShadow = true;
      chantilly.receiveShadow = true;
      root.add(chantilly);

      // French Charlotte vertical toasted ladyfinger biscuits wrapping the wall
      const biscuitGeo = new THREE.CapsuleGeometry(0.11, 0.72, 6, 10);
      const biscuitMat = new THREE.MeshStandardMaterial({
        color: '#DFB172',
        bumpMap: creamBump,
        bumpScale: 0.012,
        roughness: 0.72,
      });
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const finger = new THREE.Mesh(biscuitGeo, biscuitMat);
        finger.position.set(Math.cos(a) * 0.99, 0.49, Math.sin(a) * 0.99);
        finger.castShadow = true;
        root.add(finger);
      }

      // Fresh sage-emerald satin waist ribbon holding the ladyfinger basket
      const ribbon = new THREE.Mesh(
        new THREE.CylinderGeometry(1.105, 1.105, 0.085, 56, 1, true),
        new THREE.MeshPhysicalMaterial({
          color: '#3B6E4C',
          roughness: 0.35,
          clearcoat: 0.45,
        })
      );
      ribbon.position.y = 0.42;
      root.add(ribbon);

      // Generous dome of colorful seasonal strawberries, kiwi slices, mango & berries
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rx = Math.cos(a) * 0.62;
        const rz = Math.sin(a) * 0.62;
        if (i % 3 === 0) {
          const straw = createStrawberryMesh(1.18);
          straw.position.set(rx, 0.85, rz);
          straw.rotation.z = 0.25;
          straw.rotation.y = a;
          root.add(straw);
        } else if (i % 3 === 1) {
          const kiwi = createKiwiSliceMesh(1.12);
          kiwi.position.set(rx, 0.88, rz);
          kiwi.rotation.x = 0.38;
          kiwi.rotation.y = a;
          root.add(kiwi);
        } else {
          const mango = new THREE.Mesh(
            createBeveledCakeGeometry(0.12, 0.12, 0.13, 0.03, 12),
            new THREE.MeshPhysicalMaterial({ color: '#F2A329', roughness: 0.2, clearcoat: 0.75 })
          );
          mango.position.set(rx, 0.89, rz);
          mango.rotation.set(0.18, a, 0.12);
          mango.castShadow = true;
          root.add(mango);
        }
      }
      // Inner fruit crown mound
      const topStraw = createStrawberryMesh(1.3);
      topStraw.position.set(0, 0.94, 0);
      root.add(topStraw);
      const topB1 = createBlueberryMesh(1.22);
      topB1.position.set(0.24, 0.95, 0.18);
      root.add(topB1);
      const topB2 = createBlueberryMesh(1.15);
      topB2.position.set(-0.22, 0.95, 0.2);
      root.add(topB2);
      const mint = createMintSprig(1.0);
      mint.position.set(-0.1, 1.06, -0.1);
      root.add(mint);

      root.position.y = -0.35;
      break;
    }

    case 'butterscotch': {
      const plate = createCeramicPlate(1.56, '#FAF3E7', true);
      root.add(plate);

      const creamMat = new THREE.MeshStandardMaterial({
        color: '#F4DFC0',
        bumpMap: getPipedFrostingBump(),
        bumpScale: 0.008,
        roughness: 0.44,
      });
      const caramelMat = new THREE.MeshPhysicalMaterial({
        color: '#BD6E28',
        roughness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        ior: 1.48,
      });

      // Two-tier stepped silhouette: wide butterscotch base + upper caramel dome tier
      const lowerTier = new THREE.Mesh(
        createBeveledCakeGeometry(1.04, 1.06, 0.52, 0.045, 56),
        creamMat
      );
      lowerTier.position.y = 0.31;
      lowerTier.castShadow = true;
      lowerTier.receiveShadow = true;
      root.add(lowerTier);

      const upperTier = new THREE.Mesh(
        createBeveledCakeGeometry(0.68, 0.72, 0.44, 0.055, 56),
        creamMat
      );
      upperTier.position.y = 0.78;
      upperTier.castShadow = true;
      root.add(upperTier);

      // Glossy salted-caramel glaze caps & drips on BOTH tiers
      const topCaramel = new THREE.Mesh(createGlazeCapGeometry(0.7, 0.055), caramelMat);
      topCaramel.position.y = 1.005;
      root.add(topCaramel);

      [0.3, 1.25, 2.2, 3.1, -0.7, -1.75].forEach((a, idx) => {
        const len = 0.16 + (idx % 2) * 0.09;
        const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, len, 6, 10), caramelMat);
        drip.position.set(Math.cos(a) * 0.705, 0.96 - len * 0.5, Math.sin(a) * 0.705);
        root.add(drip);
      });

      // Tall amber spun-sugar caramel shards upright on top
      const amberShardMat = new THREE.MeshPhysicalMaterial({
        color: '#D47B24',
        roughness: 0.06,
        metalness: 0.05,
        clearcoat: 1,
        transparent: true,
        opacity: 0.88,
      });
      const shardConfigs: Array<[number, number, number, number, number, number]> = [
        [-0.08, 1.24, 0.04, 0.28, 0.46, 0.12],
        [0.14, 1.2, -0.08, 0.24, 0.38, -0.35],
        [-0.18, 1.16, -0.14, 0.22, 0.34, 0.45],
      ];
      shardConfigs.forEach(([x, y, z, w, h, ry], idx) => {
        const shard = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.025), amberShardMat);
        shard.position.set(x, y, z);
        shard.rotation.set(idx === 0 ? -0.12 : 0.15, ry, idx % 2 === 0 ? 0.14 : -0.18);
        shard.castShadow = true;
        root.add(shard);
      });

      // Crunchy honeycomb & cashew praline chunks around the step ledge
      const pralineMat = new THREE.MeshPhysicalMaterial({
        color: '#D68E45',
        roughness: 0.28,
        clearcoat: 0.65,
      });
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const shard = new THREE.Mesh(new THREE.DodecahedronGeometry(0.082, 0), pralineMat);
        shard.scale.set(1.2, 0.75, 0.9);
        shard.position.set(Math.cos(a) * 0.86, 0.62, Math.sin(a) * 0.86);
        shard.rotation.set(i * 0.5, a, 0.3);
        shard.castShadow = true;
        root.add(shard);
      }

      root.position.y = -0.38;
      break;
    }

    case 'wedding-cake': {
      const wc = createWeddingCakeGroup();
      wc.scale.setScalar(0.86);
      wc.position.y = -0.95;
      root.add(wc);
      break;
    }

    case 'butter-croissant': {
      const c = createCroissantMesh(false);
      c.scale.setScalar(1.35);
      c.position.y = -0.1;
      root.add(c);
      break;
    }

    case 'almond-croissant': {
      const c = createCroissantMesh(true);
      c.scale.setScalar(1.35);
      c.position.y = -0.1;
      root.add(c);
      break;
    }

    case 'macaron-box': {
      const stack = [
        { shell: '#96C495', fill: '#5F845D', y: -0.22, x: 0, z: 0, rz: 0.04 },
        { shell: '#EA989B', fill: '#B55B65', y: 0.04, x: 0.02, z: 0.01, rz: -0.05 },
        { shell: '#F4DF89', fill: '#D4AF46', y: 0.3, x: -0.01, z: 0, rz: 0.03 },
        { shell: '#F6E9D6', fill: '#774F38', y: 0.56, x: 0.01, z: -0.02, rz: -0.04 },
      ];
      stack.forEach((m) => {
        const mac = createMacaron(m.shell, m.fill, 1.12);
        mac.position.set(m.x, m.y, m.z);
        mac.rotation.z = m.rz;
        root.add(mac);
      });
      const sideMac = createMacaron('#F4DF89', '#D4AF46', 1.05);
      sideMac.position.set(-0.68, -0.15, 0.2);
      sideMac.rotation.set(0.3, 0.4, 0.9);
      root.add(sideMac);
      break;
    }

    case 'berry-macaron-box': {
      const stack = [
        { shell: '#6774A6', fill: '#3B4573', y: -0.16, x: 0.04, z: 0, rz: -0.03 },
        { shell: '#E38A96', fill: '#8F263B', y: 0.11, x: -0.02, z: 0.02, rz: 0.05 },
        { shell: '#C5A2C9', fill: '#6D4273', y: 0.38, x: 0.01, z: -0.01, rz: -0.02 },
      ];
      stack.forEach((m) => {
        const mac = createMacaron(m.shell, m.fill, 1.14);
        mac.position.set(m.x, m.y, m.z);
        mac.rotation.z = m.rz;
        root.add(mac);
      });
      const sideMac = createMacaron('#D6B4D9', '#6B3D70', 1.08);
      sideMac.position.set(0.65, -0.06, 0.22);
      sideMac.rotation.set(-0.2, -0.4, -1.05);
      root.add(sideMac);
      const b1 = createBlueberryMesh(1.3);
      b1.position.set(-0.48, -0.25, 0.42);
      root.add(b1);
      break;
    }

    case 'choco-cupcake': {
      // Fluted pleated paper cup
      const wrapperGeo = new THREE.CylinderGeometry(0.57, 0.42, 0.62, 48, 4);
      const wPos = wrapperGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < wPos.count; i++) {
        const x = wPos.getX(i);
        const z = wPos.getZ(i);
        const a = Math.atan2(z, x);
        const pleat = 1 + 0.04 * Math.sin(a * 24);
        wPos.setX(i, x * pleat);
        wPos.setZ(i, z * pleat);
      }
      wrapperGeo.computeVertexNormals();

      const wrapper = new THREE.Mesh(
        wrapperGeo,
        new THREE.MeshStandardMaterial({ color: '#392117', roughness: 0.78 })
      );
      wrapper.position.y = -0.25;
      wrapper.castShadow = true;
      wrapper.receiveShadow = true;
      root.add(wrapper);

      const { map: chocoMap, bumpMap: chocoBump } = getChocolateGanacheTextures();
      const cakeDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.54, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
        new THREE.MeshStandardMaterial({
          map: chocoMap,
          bumpMap: chocoBump,
          bumpScale: 0.015,
          roughness: 0.75,
        })
      );
      cakeDome.position.y = 0.04;
      cakeDome.castShadow = true;
      root.add(cakeDome);

      // Continuous star-piped helical buttercream swirl
      const swirlMat = new THREE.MeshStandardMaterial({
        map: getVanillaSpeckleTexture(),
        bumpMap: getPipedFrostingBump(),
        bumpScale: 0.01,
        roughness: 0.42,
      });
      const swirl = new THREE.Mesh(createPipedSwirlGeometry(), swirlMat);
      swirl.castShadow = true;
      swirl.receiveShadow = true;
      root.add(swirl);

      // Curved chocolate bark shard + hazelnut crunch pearls
      const shard = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.34, 0.038),
        new THREE.MeshPhysicalMaterial({ color: '#3A1E13', roughness: 0.24, clearcoat: 0.75 })
      );
      shard.position.set(0.16, 0.68, 0.04);
      shard.rotation.set(0.18, 0.45, -0.35);
      shard.castShadow = true;
      root.add(shard);

      const pearlMat = new THREE.MeshPhysicalMaterial({ color: '#B88446', roughness: 0.3, clearcoat: 0.6 });
      const pearlGeo = new THREE.SphereGeometry(0.036, 10, 8);
      [
        [-0.22, 0.32, 0.24],
        [0.18, 0.42, -0.22],
        [-0.12, 0.54, -0.14],
        [0.08, 0.28, 0.34],
      ].forEach(([x, y, z]) => {
        const p = new THREE.Mesh(pearlGeo, pearlMat);
        p.position.set(x, y, z);
        root.add(p);
      });
      break;
    }

    case 'cream-puff': {
      const { map: chouxMap, bumpMap: chouxBump } = getChouxTextures();
      const chouxMat = new THREE.MeshStandardMaterial({
        map: chouxMap,
        bumpMap: chouxBump,
        bumpScale: 0.022,
        roughness: 0.58,
      });

      const base = new THREE.Mesh(
        new THREE.SphereGeometry(0.68, 32, 20, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52),
        chouxMat
      );
      base.position.y = -0.05;
      base.castShadow = true;
      base.receiveShadow = true;
      root.add(base);

      // Star-piped vanilla-bean cream ring
      const creamGeo = new THREE.TorusGeometry(0.54, 0.16, 20, 42);
      const cPos = creamGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < cPos.count; i++) {
        const x = cPos.getX(i);
        const y = cPos.getY(i);
        const z = cPos.getZ(i);
        const a = Math.atan2(y, x);
        const ridge = 1 + 0.055 * Math.cos(a * 22);
        cPos.setX(i, x * ridge);
        cPos.setY(i, y * ridge);
        cPos.setZ(i, z);
      }
      creamGeo.computeVertexNormals();

      const creamBand = new THREE.Mesh(
        creamGeo,
        new THREE.MeshStandardMaterial({
          map: getVanillaSpeckleTexture(),
          bumpMap: getPipedFrostingBump(),
          bumpScale: 0.012,
          roughness: 0.38,
        })
      );
      creamBand.rotation.x = Math.PI / 2;
      creamBand.position.y = 0.03;
      creamBand.castShadow = true;
      root.add(creamBand);

      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.67, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.46),
        chouxMat
      );
      cap.position.y = 0.13;
      cap.castShadow = true;
      cap.receiveShadow = true;
      root.add(cap);

      const dusting = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.28),
        new THREE.MeshStandardMaterial({
          color: '#FBF7F0',
          bumpMap: creamBump,
          bumpScale: 0.012,
          roughness: 0.92,
        })
      );
      dusting.position.y = 0.38;
      root.add(dusting);
      break;
    }
  }

  return root;
}
