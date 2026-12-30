import * as THREE from 'three';

function makeSeededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

let cachedCrumbTextures: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null = null;
let cachedCreamBump: THREE.CanvasTexture | null = null;
let cachedCroissantTexture: THREE.CanvasTexture | null = null;
let cachedCheesecakeMap: THREE.CanvasTexture | null = null;
let cachedChocolateTextures: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null = null;
let cachedRedVelvetTextures: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null = null;
let cachedVanillaSpeckleMap: THREE.CanvasTexture | null = null;
let cachedPipingBump: THREE.CanvasTexture | null = null;
let cachedChouxTextures: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null = null;

export function getCrumbTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  if (cachedCrumbTextures) return cachedCrumbTextures;

  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = '#BA8548';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#7A7A7A';
  bCtx.fillRect(0, 0, size, size);

  const rand = makeSeededRandom(42);
  const palette = ['#A66F33', '#CC9A5C', '#8F5C27', '#DEB478', '#7C4D1E', '#E8C58E'];

  for (let i = 0; i < 1600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.0 + rand() * 2.6;
    cCtx.fillStyle = palette[Math.floor(rand() * palette.length)];
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const lum = Math.floor(65 + rand() * 185);
    bCtx.fillStyle = `rgb(${lum},${lum},${lum})`;
    bCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 1);

  cachedCrumbTextures = { map, bumpMap };
  return cachedCrumbTextures;
}

export function getCreamBumpTexture(): THREE.CanvasTexture {
  if (cachedCreamBump) return cachedCreamBump;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#848484';
  ctx.fillRect(0, 0, size, size);

  const rand = makeSeededRandom(108);
  // Subtle spatula & creamy micro-texture
  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.8 + rand() * 1.8;
    const shade = Math.floor(114 + rand() * 38);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(x, y, r * 1.6, r * 1.6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  cachedCreamBump = tex;
  return tex;
}

export function getBakedCheesecakeTexture(): THREE.CanvasTexture {
  if (cachedCheesecakeMap) return cachedCheesecakeMap;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#EFE2CA');
  grad.addColorStop(0.18, '#F6EFE0');
  grad.addColorStop(0.85, '#F5ECD9');
  grad.addColorStop(1, '#EADBC0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const rand = makeSeededRandom(314);
  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.5 + rand() * 1.2;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,252,245,0.28)' : 'rgba(218,195,158,0.18)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedCheesecakeMap = tex;
  return tex;
}

export function getChocolateGanacheTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  if (cachedChocolateTextures) return cachedChocolateTextures;

  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = '#2B160F';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rand = makeSeededRandom(205);
  for (let i = 0; i < 80; i++) {
    const y = (i / 80) * size;
    cCtx.strokeStyle = i % 2 === 0 ? 'rgba(66,35,23,0.35)' : 'rgba(28,12,7,0.35)';
    cCtx.lineWidth = 2 + rand() * 4;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.bezierCurveTo(size * 0.35, y + (rand() - 0.5) * 18, size * 0.65, y + (rand() - 0.5) * 18, size, y);
    cCtx.stroke();

    const lum = Math.floor(110 + rand() * 40);
    bCtx.strokeStyle = `rgb(${lum},${lum},${lum})`;
    bCtx.lineWidth = 2 + rand() * 3;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.bezierCurveTo(size * 0.35, y + (rand() - 0.5) * 14, size * 0.65, y + (rand() - 0.5) * 14, size, y);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  cachedChocolateTextures = { map, bumpMap };
  return cachedChocolateTextures;
}

export function getRedVelvetTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  if (cachedRedVelvetTextures) return cachedRedVelvetTextures;

  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = '#891828';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#7E7E7E';
  bCtx.fillRect(0, 0, size, size);

  const rand = makeSeededRandom(555);
  const crumbs = ['#6C0F1C', '#A42437', '#7A1322', '#B73345'];
  for (let i = 0; i < 1200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.9 + rand() * 2.4;
    cCtx.fillStyle = crumbs[Math.floor(rand() * crumbs.length)];
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const lum = Math.floor(70 + rand() * 170);
    bCtx.fillStyle = `rgb(${lum},${lum},${lum})`;
    bCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 1);

  cachedRedVelvetTextures = { map, bumpMap };
  return cachedRedVelvetTextures;
}

export function getVanillaSpeckleTexture(): THREE.CanvasTexture {
  if (cachedVanillaSpeckleMap) return cachedVanillaSpeckleMap;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#FAF2E1';
  ctx.fillRect(0, 0, size, size);

  const rand = makeSeededRandom(818);
  for (let i = 0; i < 320; i++) {
    ctx.fillStyle = 'rgba(46, 30, 18, 0.55)';
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, 0.6 + rand() * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedVanillaSpeckleMap = tex;
  return tex;
}

export function getPipedFrostingBump(): THREE.CanvasTexture {
  if (cachedPipingBump) return cachedPipingBump;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 14; i++) {
    const y = (i / 14) * size;
    const grad = ctx.createLinearGradient(0, y, 0, y + size / 14);
    grad.addColorStop(0, '#444444');
    grad.addColorStop(0.5, '#E8E8E8');
    grad.addColorStop(1, '#444444');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, size, size / 14);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  cachedPipingBump = tex;
  return tex;
}

export function getCroissantTexture(): THREE.CanvasTexture {
  if (cachedCroissantTexture) return cachedCroissantTexture;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0, '#8E4E1B');
  grad.addColorStop(0.25, '#CE8842');
  grad.addColorStop(0.5, '#E5A85C');
  grad.addColorStop(0.75, '#C47935');
  grad.addColorStop(1, '#874A19');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const rand = makeSeededRandom(77);
  for (let i = 0; i < 64; i++) {
    ctx.strokeStyle =
      i % 3 === 0
        ? 'rgba(105, 52, 14, 0.35)'
        : i % 3 === 1
          ? 'rgba(248, 212, 152, 0.32)'
          : 'rgba(165, 95, 38, 0.28)';
    ctx.lineWidth = 1.5 + rand() * 3.5;
    ctx.beginPath();
    const y = (i / 64) * size;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(
      size * 0.33,
      y + (rand() - 0.5) * 16,
      size * 0.66,
      y + (rand() - 0.5) * 16,
      size,
      y
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedCroissantTexture = tex;
  return tex;
}

export function getChouxTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  if (cachedChouxTextures) return cachedChouxTextures;

  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = '#D5954F';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rand = makeSeededRandom(909);
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 3 + rand() * 9;
    cCtx.fillStyle = rand() > 0.45 ? 'rgba(232,184,120,0.45)' : 'rgba(155,95,40,0.35)';
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const lum = Math.floor(95 + rand() * 130);
    bCtx.fillStyle = `rgb(${lum},${lum},${lum})`;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    bCtx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  cachedChouxTextures = { map, bumpMap };
  return cachedChouxTextures;
}
