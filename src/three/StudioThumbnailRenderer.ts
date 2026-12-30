import * as THREE from 'three';
import { CakeModelKind } from '../data/products';
import { buildBakeryModelGroup } from './buildBakeryScene';
import { detectWebGLSupport } from '../hooks/useWebGLSupport';

const thumbnailCache = new Map<CakeModelKind, string>();

export function getCachedThumbnail(kind: CakeModelKind): string | undefined {
  return thumbnailCache.get(kind);
}

export function renderStudioThumbnails(kinds: CakeModelKind[]): Record<string, string> {
  const result: Record<string, string> = {};
  const missing = kinds.filter((k) => {
    const existing = thumbnailCache.get(k);
    if (existing) {
      result[k] = existing;
      return false;
    }
    return true;
  });

  if (missing.length === 0 || !detectWebGLSupport()) {
    return result;
  }

  try {
    const width = 520;
    const height = 420;
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
    camera.position.set(0.25, 1.55, 3.85);
    camera.lookAt(0, 0.08, 0);

    // Warm studio 3-point lighting
    const ambient = new THREE.AmbientLight('#FFF5EA', 1.25);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight('#FFFBF4', '#D7C7B5', 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF6EA', 2.2);
    keyLight.position.set(3.2, 5.5, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(512, 512);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 15;
    keyLight.shadow.bias = -0.001;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#FFE4D6', 1.1);
    rimLight.position.set(-3.5, 2.5, -2.8);
    scene.add(rimLight);

    // Soft shadow catcher disc
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 10),
      new THREE.ShadowMaterial({ opacity: 0.16 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.52;
    floor.receiveShadow = true;
    scene.add(floor);

    missing.forEach((kind) => {
      const model = buildBakeryModelGroup(kind);
      // Center bounding box cleanly
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z, 0.001);
      const targetScale = 1.95 / maxDim;
      model.scale.multiplyScalar(targetScale);
      model.position.set(
        -center.x * targetScale,
        -center.y * targetScale + 0.06,
        -center.z * targetScale
      );
      model.rotation.y = 0.35;
      floor.position.y = -(size.y * targetScale) / 2 + 0.03;

      scene.add(model);
      renderer.render(scene, camera);
      const dataUrl = renderer.domElement.toDataURL('image/png');
      thumbnailCache.set(kind, dataUrl);
      result[kind] = dataUrl;
      scene.remove(model);
    });

    renderer.dispose();
  } catch {
    // Fallback handled gracefully by ProductCard
  }

  return result;
}
