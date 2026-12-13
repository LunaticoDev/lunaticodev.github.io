import * as THREE from 'three';
import { wcx, wcy, RZ0, WT, door } from './room.js';
import { scene, box, mats, add, shadowSize } from './renderer.js';
import { bulbMat, deskLight, screenMat } from './desk.js';
import { moonLight, cloudTopMat, cloudBotMat, rainMat } from './weather.js';
import { tvMat, tvLight, psLed } from './television.js';
import { zs } from './dog.js';
const porch = new THREE.PointLight('#a9c6e6', 0, 5, 1.4);
porch.position.set(wcx, wcy, RZ0 + 0.8);
scene.add(porch);
// exterior porch lantern above the front door
box(0.18, 0.12, 0.2, mats.dark, 0, 3.02, -WT - 0.1, door);
add(new THREE.BoxGeometry(0.12, 0.12, 0.12), bulbMat, 0, 2.91, -WT - 0.11, door).castShadow = false;
const doorLight = new THREE.PointLight('#ffc874', 0, 3.2, 1.6);
doorLight.position.set(0, 2.8, -WT - 0.35);
door.add(doorLight);

// lights
const hemi = new THREE.HemisphereLight('#dfe6ef', '#5d6b55', 1);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#e3ecf5', 1.2);
sun.position.set(8, 14, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(shadowSize, shadowSize);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.02;
scene.add(sun);
function theme() {
  hemi.intensity = 0.3;
  hemi.color.set('#7d8fb5');
  sun.intensity = 0.45;
  sun.color.set('#9fb4ff');
  porch.intensity = 0.4;
  doorLight.intensity = 1.6;
  moonLight.intensity = 36;
  bulbMat.emissiveIntensity = 2.2;
  deskLight.intensity = 4;
  screenMat.emissiveIntensity = 1.1;
  tvMat.emissiveIntensity = 1.1;
  tvLight.intensity = 5;
  psLed.emissiveIntensity = 2.2;
  zs.forEach((z) => z.material.color.set('#dfe7f5'));
  cloudTopMat.color.set('#6e7f9e');
  cloudTopMat.emissive.set('#1b2338');
  cloudBotMat.color.set('#323d58');
  cloudBotMat.emissive.set('#121828');
  rainMat.color.set('#9db4d6');
  rainMat.opacity = 0.45;
}
theme();
export { theme };
