import * as THREE from 'three';
import { desk, kbGlowMats, mouse } from './desk.js';
import { M, add } from './renderer.js';
import { jobs, loader } from './models.js';
// rigged stylized developer seated in the gaming chair (Quaternius Animated Men Pack, CC0)
const dev = new THREE.Group();
dev.position.set(-0.05, 0, 0.58);
desk.add(dev);
const devHpGroup = new THREE.Group();
devHpGroup.scale.setScalar(0.66);
desk.add(devHpGroup);
const devHpMat = M('#1b1a24', { roughness: 0.38, flatShading: false });
add(new THREE.TorusGeometry(0.138, 0.015, 8, 22, Math.PI), devHpMat, 0, 0.02, 0, devHpGroup);
[-1, 1].forEach((s) => {
  const cup = add(
    new THREE.CylinderGeometry(0.045, 0.045, 0.034, 14),
    devHpMat,
    s * 0.132,
    0.005,
    0,
    devHpGroup,
  );
  cup.rotation.z = Math.PI / 2;
  const ring = add(
    new THREE.TorusGeometry(0.034, 0.005, 6, 18),
    kbGlowMats[1],
    s * 0.15,
    0.005,
    0,
    devHpGroup,
  );
  ring.rotation.y = Math.PI / 2;
  ring.castShadow = false;
});
devHpGroup.visible = false;
const devRig = {
  head: null,
  torso: null,
  armL: null,
  armR: null,
  headBase: null,
  torsoBase: null,
  armLBase: null,
  armRBase: null,
  headOff: new THREE.Vector3(0, 0.064, 0),
};

const hw = new THREE.Vector3(),
  offset = new THREE.Vector3(),
  hq = new THREE.Quaternion(),
  dq = new THREE.Quaternion();
const inverseDesk = new THREE.Matrix4();
function syncHp() {
  if (!devRig.head) return;
  devRig.head.getWorldPosition(hw);
  devRig.head.getWorldQuaternion(hq);
  desk.getWorldQuaternion(dq).invert().multiply(hq);
  devHpGroup.position
    .copy(hw)
    .applyMatrix4(inverseDesk.copy(desk.matrixWorld).invert())
    .add(offset.copy(devRig.headOff).applyQuaternion(dq));
  devHpGroup.quaternion.copy(dq);
}
function aimBone(bone, child, targetWorld) {
  if (!bone || !child) return;
  bone.updateMatrixWorld(true);
  const p0 = bone.getWorldPosition(new THREE.Vector3()),
    p1 = child.getWorldPosition(new THREE.Vector3());
  const cur = p1.sub(p0).normalize(),
    want = targetWorld.clone().sub(p0).normalize();
  const qD = new THREE.Quaternion().setFromUnitVectors(cur, want);
  const pq = bone.parent.getWorldQuaternion(new THREE.Quaternion());
  bone.quaternion.premultiply(pq.clone().invert().multiply(qD).multiply(pq)).normalize();
  bone.updateMatrixWorld(true);
}
jobs.push(
  loader.loadAsync('models/character/dev.glb').then((g) => {
    const o = g.scene;
    o.traverse((m) => {
      if (!m.isMesh) return;
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      const ms = Array.isArray(m.material) ? m.material : [m.material];
      ms.forEach((mat) => {
        if (!mat) return;
        mat.roughness = Math.max(mat.roughness ?? 0.85, 0.82);
        mat.metalness = 0;
      });
    });
    const sit = g.animations.find((a) => a.name === 'Man_Sitting') || g.animations[0];
    if (sit) {
      const mx = new THREE.AnimationMixer(o);
      mx.clipAction(sit).play();
      mx.update(3.0);
    }
    o.rotation.y = Math.PI;
    o.updateMatrixWorld(true);
    const hips = o.getObjectByName('Hips');
    let b = new THREE.Box3().setFromObject(o, true);
    o.scale.multiplyScalar(1.18 / (b.max.y - b.min.y));
    o.updateMatrixWorld(true);
    b = new THREE.Box3().setFromObject(o, true);
    const ctr = b.getCenter(new THREE.Vector3());
    o.position.set(-ctr.x, -b.min.y, -ctr.z);
    dev.add(o);
    desk.updateMatrixWorld(true);
    if (hips) {
      const hp = hips.getWorldPosition(new THREE.Vector3()),
        dp = desk.getWorldPosition(new THREE.Vector3());
      // seat Hips cleanly on chair seat cushion (y≈.49 above floor, centered at chair z=.58)
      o.position.y += 0.49 - (hp.y - dp.y);
      o.position.z += 0.58 - (hp.z - dp.z);
      o.updateMatrixWorld(true);
    }
    const uArmL = o.getObjectByName('UpperArm.L'),
      lArmL = o.getObjectByName('LowerArm.L'),
      palmL = o.getObjectByName('Palm.L') || o.getObjectByName('MiddleHand.L');
    const uArmR = o.getObjectByName('UpperArm.R'),
      lArmR = o.getObjectByName('LowerArm.R'),
      palmR = o.getObjectByName('Palm.R') || o.getObjectByName('MiddleHand.R');
    const toWorld = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(desk.matrixWorld);
    aimBone(uArmL, lArmL, toWorld(-0.24, 0.89, 0.43));
    aimBone(lArmL, palmL, toWorld(-0.09, 0.89, 0.34));
    aimBone(uArmR, lArmR, toWorld(0.24, 0.89, 0.43));
    aimBone(lArmR, palmR, toWorld(0.38, 0.89, 0.35));
    devRig.head = o.getObjectByName('Head');
    devRig.torso = o.getObjectByName('Torso');
    devRig.armL = lArmL;
    devRig.armR = lArmR;
    if (devRig.head) devRig.headBase = devRig.head.quaternion.clone();
    if (devRig.torso) devRig.torsoBase = devRig.torso.quaternion.clone();
    if (devRig.armL) devRig.armLBase = devRig.armL.quaternion.clone();
    if (devRig.armR) devRig.armRBase = devRig.armR.quaternion.clone();
    devHpGroup.visible = !!devRig.head;
    syncHp();
  }),
);
const rotation = new THREE.Quaternion(),
  angles = new THREE.Euler();
function animateDeveloper(t) {
  if (devRig.head) {
    if (devRig.torso && devRig.torsoBase)
      devRig.torso.quaternion
        .copy(devRig.torsoBase)
        .multiply(rotation.setFromEuler(angles.set(Math.sin(t * 2.0) * 0.025, 0, 0)));
    if (devRig.headBase)
      devRig.head.quaternion
        .copy(devRig.headBase)
        .multiply(
          rotation.setFromEuler(angles.set(Math.sin(t * 1.1) * 0.03, Math.sin(t * 0.55) * 0.16, 0)),
        );
    if (devRig.armL && devRig.armLBase)
      devRig.armL.quaternion
        .copy(devRig.armLBase)
        .multiply(
          rotation.setFromEuler(angles.set(Math.sin(t * 11) * 0.03, Math.sin(t * 5.5) * 0.025, 0)),
        );
    if (devRig.armR && devRig.armRBase)
      devRig.armR.quaternion
        .copy(devRig.armRBase)
        .multiply(rotation.setFromEuler(angles.set(0, Math.sin(t * 1.3) * 0.03, 0)));
    mouse.position.x = 0.39 - Math.sin(t * 1.3) * 0.012;
    syncHp();
  }
}
export { animateDeveloper };
