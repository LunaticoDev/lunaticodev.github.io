import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const canvas = document.getElementById('c'),
  stage = canvas.parentElement;
const DOG_RY = Math.PI / 2;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });

const mobile = matchMedia('(pointer:coarse)').matches || navigator.hardwareConcurrency <= 4;
const resolution = mobile ? 1.5 : 2;
renderer.setPixelRatio(Math.min(devicePixelRatio, resolution));
const shadowSize = mobile ? 1024 : 2048;
const clock = { elapsedTime: 0 };

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = !reduce;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.enablePan = false;
controls.enableZoom = false;
controls.minPolarAngle = 0.45;
controls.maxPolarAngle = 1.32;
controls.minDistance = 8;
controls.maxDistance = 70;
controls.target.set(-0.6, 1.2, -0.6);
canvas.style.touchAction = 'pan-y pinch-zoom';
const M = (c, o = {}) =>
  new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, flatShading: true, ...o });
const mats = {
  grass: M('#5f9640', { roughness: 0.9 }),
  dirt: M('#8a5a3a', { roughness: 0.8 }),
  stone: M('#9d9aa6', { roughness: 0.8 }),
  plinth: M('#6b4528', { roughness: 0.6 }),
  wood: M('#a8703f'),
  dark: M('#3b2a33'),
  path: M('#cfc8bd', { flatShading: false }),
  red: M('#e0483a'),
  yellow: M('#ffd23f'),
  teal: M('#2f8f8a'),
  green: M('#4f9a33'),
  blue: M('#3d8fe0'),
  floor: M('#b9824f', { roughness: 0.7 }),
  floorLine: M('#93603a'),
  wall: M('#a9bca6', { roughness: 0.9 }),
  trim: M('#efe4d3', { roughness: 0.8 }),
  glass: M('#bcd7ea', { transparent: true, opacity: 0.22, roughness: 0.05, flatShading: false }),
  door: M('#8a5636', { roughness: 0.7 }),
  doorDark: M('#6f432a'),
};
const add = (geo, m, x, y, z, p = scene) => {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  p.add(o);
  return o;
};
const box = (w, h, d, m, x, y, z, p) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, p);
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export {
  scene,
  add,
  mats,
  box,
  renderer,
  M,
  clock,
  reduce,
  DOG_RY,
  rnd,
  shadowSize,
  stage,
  camera,
  controls,
  canvas,
  mobile,
};
