import * as THREE from 'three';
import { i18n } from '../i18n.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { scene } from './renderer.js';
const plants = [];
// KayKit & Quaternius models (CC0): load once, clone per use, sit each on the ground at a target height
const manager = new THREE.LoadingManager();
// The standalone build supplies data URLs for local models and their dependencies.
if (typeof LOCAL_MODELS !== 'undefined') {
  manager.setURLModifier((url) => LOCAL_MODELS[url] ?? url);
}
const msg = document.getElementById('msg');
manager.onProgress = (u, n, total) => {
  if (msg && msg.isConnected) {
    msg.removeAttribute('data-i');
    msg.textContent = i18n.t('loading').replace('{n}', n).replace('{t}', total);
  }
};
const loader = new GLTFLoader(manager);
const cache = {};
const wetMats = new Set();
const load = (p) => {
  const file = /\.(glb|gltf)$/i.test(p) ? p : p + '.json';
  const isNature = p.startsWith('nature/');
  return (cache[p] ??= loader.loadAsync('models/' + file).then((g) => {
    g.scene.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach((m) => {
        if (!m) return;
        if (isNature) {
          m.roughness = Math.max(m.roughness ?? 0.85, 0.85);
          m.metalness = 0;
          if (m.transparent || m.alphaMap || m.alphaTest > 0) {
            m.alphaTest = 0.45;
            m.side = THREE.DoubleSide;
            m.transparent = false;
            m.needsUpdate = true;
          }
        } else wetMats.add(m);
      });
    });
    return g.scene;
  }));
};
const jobs = [];
function place(p, x, z, { h, s, ry = 0, y = 0, parent = scene, shadow = true } = {}) {
  const holder = new THREE.Group();
  holder.position.set(x, y, z);
  holder.rotation.y = ry;
  parent.add(holder);
  if (p.startsWith('nature/')) plants.push(holder);
  jobs.push(
    load(p).then((src) => {
      const o = src.clone(true);
      const b = new THREE.Box3().setFromObject(o);
      const k = s ?? h / (b.max.y - b.min.y);
      o.scale.setScalar(k);
      o.position.y = -b.min.y * k;
      if (!shadow)
        o.traverse((m) => {
          if (m.isMesh) m.castShadow = false;
        });
      holder.add(o);
    }),
  );
  return holder;
}
function instancePlants() {
  // Only batch static garden clones. Preserve world transforms and shadow flags.
  const batches = new Map();
  for (const root of plants) {
    root.updateWorldMatrix(true, true);
    root.traverse((mesh) => {
      if (!mesh.isMesh || mesh.isSkinnedMesh || Array.isArray(mesh.material)) return;
      const key = [mesh.geometry.uuid, mesh.material.uuid, mesh.castShadow].join('/');
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push(mesh);
    });
  }
  for (const group of batches.values()) {
    if (group.length < 2) continue;
    const first = group[0];
    const batch = new THREE.InstancedMesh(first.geometry, first.material, group.length);
    batch.castShadow = first.castShadow;
    batch.receiveShadow = first.receiveShadow;
    group.forEach((mesh, i) => {
      batch.setMatrixAt(i, mesh.matrixWorld);
      mesh.removeFromParent();
    });
    scene.add(batch);
  }
  plants.length = 0;
}

export { place, jobs, load, loader, instancePlants, wetMats, msg };
