import { textureCanvas } from './platform.js';
import * as THREE from 'three';
import { F } from './room.js';
import { scene, add, M, DOG_RY } from './renderer.js';
import { jobs, loader } from './models.js';
// a German Shepherd asleep on its cushion on the rug: the CC0 Husky by Quaternius, lying on its side, in black and tan
const dog = new THREE.Group();
dog.position.set(-0.3, F, 1.2);
dog.rotation.y = -0.35;
dog.scale.setScalar(1.35);
scene.add(dog);
add(new THREE.CylinderGeometry(0.82, 0.88, 0.16, 22), M('#b8483d'), 0, 0.08, 0, dog);
const DOG_NAME = 'MEGA',
  NAME_FLIP = false;
const rimCan = textureCanvas();
rimCan.width = 2048;
rimCan.height = 232;
const rimTex = new THREE.CanvasTexture(rimCan);
rimTex.colorSpace = THREE.SRGBColorSpace;
rimTex.anisotropy = 4;
const rim = add(
  new THREE.TorusGeometry(0.8, 0.1, 14, 72),
  M('#ffffff', { map: rimTex }),
  0,
  0.17,
  0,
  dog,
);
rim.rotation.x = -Math.PI / 2;
function stitchName() {
  const g = rimCan.getContext('2d'),
    W = rimCan.width,
    H = rimCan.height;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#8c3630';
  g.fillRect(0, 0, W, H);
  dog.updateWorldMatrix(true, true);
  const dl = new THREE.Vector3(1, 0, 1.1)
    .normalize()
    .applyQuaternion(rim.getWorldQuaternion(new THREE.Quaternion()).invert());
  const u = (((Math.atan2(dl.y, dl.x) / (2 * Math.PI)) % 1) + 1) % 1;
  g.font = '600 48px Fredoka, "Nunito Sans", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const x of [u * W, u * W - W, u * W + W]) {
    g.save();
    g.translate(x, H * 0.87);
    if (NAME_FLIP) g.scale(-1, 1);
    g.strokeStyle = '#5e2420';
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.strokeText(DOG_NAME.split('').join(String.fromCharCode(8202)), 0, 0);
    g.fillStyle = '#f4dfae';
    g.fillText(DOG_NAME.split('').join(String.fromCharCode(8202)), 0, 0);
    g.restore();
  }
  rimTex.needsUpdate = true;
}
stitchName();
self.fonts
  ?.load('600 48px Fredoka')
  .then(stitchName)
  .catch(() => {});
const sleeper = new THREE.Group();
sleeper.position.y = 0.16;
dog.add(sleeper);
const zBase = new THREE.Vector3(0.45, 0.55, 0.3);
// her coat, read from a photo: golden caramel, a lighter belly, a black mask, a cream throat, darker ears and tail tip, a red collar
const COAT = {
  back: '#a8723c',
  belly: '#cf9d5f',
  nose: '#151112',
  mask: '#17110f',
  maskBrown: '#4a3020',
  lid: '#3b2a1e',
  chest: '#e9d3ae',
  ear: '#5c3b24',
  tip: '#2a1f1b',
  collar: '#c8202a',
};
const DOG_TUNE = { collar: 0.8, black: 0.4, brown: 0.6, bridge: 0.09 };
function paintDog(o) {
  const meshes = [];
  o.traverse((m) => {
    if (m.isSkinnedMesh) meshes.push(m);
  });
  // one colour per face, like the rest of the low-poly scene: split shared vertices first
  meshes.forEach((m) => {
    if (m.geometry.index) m.geometry = m.geometry.toNonIndexed();
  });
  const sk = meshes[0].skeleton,
    bi = (n) => sk.bones.findIndex((b) => b.name === n),
    wp = (n) => sk.bones[bi(n)].getWorldPosition(new THREE.Vector3());
  const at = (m, i) => m.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(m.matrixWorld);
  const face = (m, t) =>
    at(m, t)
      .add(at(m, t + 1))
      .add(at(m, t + 2))
      .divideScalar(3);
  const top = (g, i) => {
    let b = -1,
      w = 0;
    for (let k = 0; k < 4; k++) {
      const x = g.attributes.skinWeight.getComponent(i, k);
      if (x > w) {
        w = x;
        b = g.attributes.skinIndex.getComponent(i, k);
      }
    }
    return b;
  };
  const noseM = meshes.find((m) => m.material.name === 'Material.006'),
    nose = new THREE.Vector3();
  // that mesh holds the nose and the dark of the eyes: split them by distance from the head bone
  const head = wp('Head'),
    nn = noseM.geometry.attributes.position.count,
    nd = [];
  for (let i = 0; i < nn; i++) nd.push(at(noseM, i).distanceTo(head));
  const cut = (Math.min(...nd) + Math.max(...nd)) / 2,
    isNose = (i) => nd[i] > cut;
  let k = 0;
  for (let i = 0; i < nn; i++)
    if (isNose(i)) {
      nose.add(at(noseM, i));
      k++;
    }
  nose.divideScalar(k);
  const n1 = wp('Neck1'),
    n3 = wp('Neck3'),
    hl = nose.distanceTo(head);
  const brEnd = head.clone().add(
      head
        .clone()
        .sub(nose)
        .normalize()
        .multiplyScalar(hl * 0.15),
    ),
    seg = new THREE.Line3(nose, brEnd),
    tmp = new THREE.Vector3();
  // the face in three flat zones: black snout and lips, a dark brown band up to the eyes and along the bridge, then the coat
  const zone = (p) => {
    const dn = p.distanceTo(nose) / hl;
    if (dn < DOG_TUNE.black) return 'mask';
    if (dn < DOG_TUNE.brown) return 'maskBrown';
    return seg.closestPointToPoint(p, true, tmp).distanceTo(p) / hl < DOG_TUNE.bridge
      ? 'maskBrown'
      : null;
  };
  const tips = ['Tail5', 'Tail6'].map(bi),
    ears = ['Ear3L', 'Ear4L', 'Ear3R', 'Ear4R'].map(bi),
    necks = ['Neck1', 'Neck2', 'Neck3'].map(bi);
  const C = (k) => new THREE.Color(COAT[k]);
  const cAt = n1.clone().lerp(n3, DOG_TUNE.collar),
    axis = n3.clone().sub(n1).normalize(),
    radii = [],
    collarAt = n1.distanceTo(n3) * DOG_TUNE.collar;
  for (const m of meshes) {
    const g = m.geometry,
      n = g.attributes.position.count,
      col = new Float32Array(n * 3),
      name = m.material.name;
    const eye = name === 'Material.002' || name === 'Material.003';
    for (let t = 0; t < n; t += 3) {
      const p = face(m, t),
        b = top(g, t);
      let key;
      if (m === noseM) key = isNose(t) ? 'nose' : 'lid';
      else if (eye) key = 'lid';
      else
        key =
          zone(p) ||
          (tips.includes(b)
            ? 'tip'
            : ears.includes(b)
              ? 'ear'
              : name !== 'Material' && necks.includes(b) && p.clone().sub(n1).dot(axis) < collarAt
                ? 'chest'
                : name === 'Material'
                  ? 'back'
                  : 'belly');
      const c = C(key);
      for (let j = 0; j < 3; j++) col.set([c.r, c.g, c.b], (t + j) * 3);
      {
        const d = p.clone().sub(cAt),
          along = d.dot(axis);
        if (Math.abs(along) < hl * 0.15) radii.push(d.sub(axis.clone().multiplyScalar(along)).length());
      }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    m.material = m.material.clone();
    m.material.vertexColors = true;
    m.material.color.set('#ffffff');
    m.material.metalness = 0;
    m.material.roughness = 0.85;
    m.material.flatShading = true;
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
  }
  radii.sort((a, b) => a - b);
  const r = (radii[Math.floor(radii.length * 0.5)] || hl * 0.2) * 1.02;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.13, 8, 24), M(COAT.collar));
  collar.position.copy(cAt);
  collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis);
  collar.castShadow = true;
  o.add(collar);
}
jobs.push(
  loader.loadAsync('models/animals/dog_sleeping.json').then((g) => {
    const o = g.scene;
    const mx = new THREE.AnimationMixer(o);
    mx.clipAction(g.animations[0]).play();
    mx.update(0);
    o.updateMatrixWorld(true);
    paintDog(o);
    let b = new THREE.Box3().setFromObject(o, true);
    o.scale.multiplyScalar(1.45 / Math.max(b.max.x - b.min.x, b.max.z - b.min.z));
    o.updateMatrixWorld(true);
    b = new THREE.Box3().setFromObject(o, true);
    const ctr = b.getCenter(new THREE.Vector3());
    o.position.set(-ctr.x, -b.min.y, -ctr.z);
    const pivot = new THREE.Group();
    pivot.rotation.y = DOG_RY;
    pivot.add(o);
    pivot.updateMatrixWorld(true);
    const hd = o.getObjectByName('Head');
    if (hd) {
      hd.getWorldPosition(zBase);
      zBase.y += 0.25;
    }
    sleeper.add(pivot);
  }),
);
// little z's drifting up while it sleeps
const zTex = (() => {
  const c = textureCanvas();
  c.width = c.height = 32;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.font = 'bold 30px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('z', 16, 15);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
dog.userData.id = 'mega';
const zs = [0, 1, 2].map((i) => {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: zTex, color: '#3b4a63', transparent: true, depthWrite: false }),
  );
  sp.userData.t = i / 3;
  sleeper.add(sp);
  return sp;
});
export { zs, sleeper, zBase };
