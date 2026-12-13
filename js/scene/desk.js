import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { wcx, F, RZ0 } from './room.js';
import { scene, renderer, M, box, add } from './renderer.js';
import { place, jobs, load } from './models.js';
// desk under the window (wired to Tech stack)
const desk = new THREE.Group();
desk.position.set(wcx, F, RZ0 + 1.18);
scene.add(desk);
// modern gaming desk (CC-BY, FUS3N): turned to run along the wall, stretched to hold both monitors, dark top with glowing red accents
const deskT = place('office/gaming_desk', 0, 0, { h: 0.85, ry: Math.PI / 2, parent: desk });
deskT.scale.set(1.35, 1, 1.55);
const deskGlow = [];
jobs.push(
  load('office/gaming_desk').then(() => {
    deskT.traverse((o) => {
      if (!o.isMesh) return;
      const n = o.material.name;
      o.material = o.material.clone();
      if (n.startsWith('TABLE_SURFACE')) o.material.color.set('#26232c');
      else if (/INSIDE/.test(n)) {
        o.material.color.set('#ff3048');
        o.material.emissive = new THREE.Color('#ff2040');
        o.material.emissiveIntensity = 1;
        deskGlow.push(o.material);
      } else o.material.color.set('#1b1a20');
    });
  }),
);
// gamer chair (CC-BY, Zsky): tucked naturally at the desk facing the monitors
const gChair = place('office/gaming_chair', -0.05, 0.58, { h: 1.4, ry: Math.PI, parent: desk });
jobs.push(
  load('office/gaming_chair').then(() =>
    gChair.traverse((o) => {
      if (o.isMesh) {
        o.material = o.material.clone();
        o.material.color.set('#1b1a20');
        o.material.roughness = 0.5;
      }
    }),
  ),
);
place('furniture/lamp_table', 1.08, -0.45, { s: 0.45, y: 0.85, parent: desk });
// two modern slim-bezel monitors, turned toward the chair: code on the left, 3D scene on the right
// left monitor: a terminal with a Claude Code session working on this very room
const sc = document.createElement('canvas');
sc.width = 512;
sc.height = 320;
const scCtx = sc.getContext('2d');
{
  const g = scCtx;
  const O = '#d97757',
    mono = (px, b = '') => `${b} ${px}px ui-monospace,Consolas,monospace`;
  g.fillStyle = '#141414';
  g.fillRect(0, 0, 512, 320);
  g.fillStyle = '#262626';
  g.fillRect(0, 0, 512, 22);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(14 + i * 16, 11, 4.5, 0, 7);
    g.fill();
  });
  g.fillStyle = '#8a8a8a';
  g.font = mono(11);
  g.textAlign = 'center';
  g.fillText('~/portfolio — claude', 256, 15);
  g.textAlign = 'left';
  g.strokeStyle = O;
  g.lineWidth = 1.5;
  g.beginPath();
  g.roundRect(12, 32, 318, 58, 6);
  g.stroke();
  g.font = mono(14, 'bold');
  g.fillStyle = O;
  g.fillText('✻', 24, 53);
  g.fillStyle = '#f0f0f0';
  g.fillText(' Welcome to Claude Code!', 36, 53);
  g.font = mono(11);
  g.fillStyle = '#8a8a8a';
  g.fillText('/help for help', 36, 70);
  g.fillText('cwd: ~/portfolio', 36, 84);
  const line = (y, parts) => {
    let x = 14;
    parts.forEach(([t, c, b]) => {
      g.font = mono(12, b ? 'bold' : '');
      g.fillStyle = c;
      g.fillText(t, x, y);
      x += g.measureText(t).width;
    });
  };
  line(112, [
    ['> ', '#8a8a8a'],
    ['add a sofa, a TV and a console', '#e6e6e6'],
  ]);
  line(134, [
    ['● ', '#4ec97b'],
    ['Read', '#e6e6e6', 1],
    ['(index.html)', '#b0b0b0'],
  ]);
  line(150, [['  ⎿  Read 512 lines', '#8a8a8a']]);
  line(172, [
    ['● ', '#4ec97b'],
    ['Update', '#e6e6e6', 1],
    ['(index.html)', '#b0b0b0'],
  ]);
  g.fillStyle = '#3d1f1f';
  g.fillRect(30, 180, 470, 16);
  g.fillStyle = '#1f3d26';
  g.fillRect(30, 197, 470, 16);
  line(192, [
    ['    - ', '#e07070'],
    ["place('furniture/bed_single_A')", '#e0a0a0'],
  ]);
  line(209, [
    ['    + ', '#6fd08a'],
    ["place('furniture/couch_pillows')", '#a8e0b4'],
  ]);
  line(232, [
    ['✻ ', O],
    ['Placing the console…', '#e8a080'],
    [' (esc to interrupt)', '#7a7a7a'],
  ]);
  g.strokeStyle = '#5a5a5a';
  g.lineWidth = 1;
  g.beginPath();
  g.roundRect(12, 252, 488, 30, 5);
  g.stroke();
  line(272, [['> ', '#b0b0b0']]);
  g.fillStyle = '#e6e6e6';
  g.fillRect(30, 262, 8, 14);
  g.font = mono(10);
  g.fillStyle = '#6a6a6a';
  g.fillText('? for shortcuts', 16, 304);
}
const sc2 = document.createElement('canvas');
sc2.width = 512;
sc2.height = 320;
{
  const g = sc2.getContext('2d');
  g.fillStyle = '#22202e';
  g.fillRect(0, 0, 512, 320);
  g.fillStyle = '#2f2c40';
  g.fillRect(0, 0, 512, 26);
  g.fillRect(0, 26, 92, 294);
  ['#ff7a59', '#ffd36b', '#9be07a'].forEach((c, i) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(16 + i * 18, 13, 5, 0, 7);
    g.fill();
  });
  for (let i = 0; i < 7; i++) {
    g.fillStyle = i === 2 ? '#7fd3f0' : '#4a4660';
    g.fillRect(12, 44 + i * 30, 60 + (i % 3) * 8, 10);
  }
  const sky = g.createLinearGradient(0, 40, 0, 300);
  sky.addColorStop(0, '#8fc6ef');
  sky.addColorStop(1, '#f6d6b0');
  g.fillStyle = sky;
  g.fillRect(104, 40, 396, 268);
  g.fillStyle = '#ffe28a';
  g.beginPath();
  g.arc(430, 96, 26, 0, 7);
  g.fill();
  g.fillStyle = '#6fa85a';
  g.beginPath();
  g.moveTo(104, 250);
  g.lineTo(190, 170);
  g.lineTo(260, 220);
  g.lineTo(340, 150);
  g.lineTo(430, 230);
  g.lineTo(500, 200);
  g.lineTo(500, 308);
  g.lineTo(104, 308);
  g.fill();
  g.fillStyle = '#4f8a43';
  g.beginPath();
  g.moveTo(104, 290);
  g.lineTo(220, 236);
  g.lineTo(330, 276);
  g.lineTo(420, 248);
  g.lineTo(500, 270);
  g.lineTo(500, 308);
  g.lineTo(104, 308);
  g.fill();
  g.fillStyle = '#b5563f';
  g.fillRect(292, 214, 40, 30);
  g.fillStyle = '#7a3a2b';
  g.beginPath();
  g.moveTo(286, 216);
  g.lineTo(312, 194);
  g.lineTo(338, 216);
  g.fill();
  g.strokeStyle = '#ff7a59';
  g.lineWidth = 2;
  g.strokeRect(282, 188, 62, 62);
}
const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
const screenMats = [sc, sc2].map((c) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return new THREE.MeshStandardMaterial({
    map: t,
    emissive: '#ffffff',
    emissiveMap: t,
    emissiveIntensity: 0.35,
    roughness: 0.22,
  });
});
const monBodyMat = M('#15141c', { roughness: 0.38, flatShading: false });
const monMetalMat = M('#242330', { roughness: 0.35, metalness: 0.35, flatShading: false });
const monLedMat = M('#5ee7ff', { emissive: '#5ee7ff', emissiveIntensity: 1.5, flatShading: false });
const biasMats = ['#5ee7ff', '#ffd28a'].map((c) =>
  M(c, { emissive: c, emissiveIntensity: 0.85, flatShading: false }),
);
[
  [-0.51, 0.22],
  [0.51, -0.22],
].forEach(([x, ry], i) => {
  const mon = new THREE.Group();
  mon.position.set(x, 0, -0.42);
  mon.rotation.y = ry;
  desk.add(mon);
  [-0.14, 0.14].forEach((fx, k) => {
    const leg = box(0.035, 0.018, 0.22, monMetalMat, fx * 0.7, 0.859, 0.02, mon);
    leg.rotation.y = k ? -0.42 : 0.42;
  });
  box(0.18, 0.018, 0.08, monMetalMat, 0, 0.859, -0.06, mon);
  const neck = box(0.055, 0.32, 0.036, monMetalMat, 0, 1.02, -0.06, mon);
  neck.rotation.x = -0.09;
  box(0.18, 0.14, 0.03, monMetalMat, 0, 1.35, -0.025, mon);
  add(new RoundedBoxGeometry(0.96, 0.58, 0.034, 2, 0.012), monBodyMat, 0, 1.38, 0, mon);
  box(0.92, 0.024, 0.01, monMetalMat, 0, 1.105, 0.016, mon);
  box(0.018, 0.006, 0.004, monLedMat, 0.4, 1.105, 0.021, mon).castShadow = false;
  box(0.54, 0.032, 0.012, biasMats[i], 0, 1.38, -0.024, mon).castShadow = false;
  add(new THREE.PlaneGeometry(0.9, 0.515), screenMats[i], 0, 1.39, 0.019, mon).castShadow = false;
});
const tower = new THREE.Group();
tower.position.set(-0.97, 0.85, -0.08);
tower.rotation.y = 0.25;
desk.add(tower);
box(0.24, 0.52, 0.46, M('#1d1b26', { roughness: 0.4 }), 0, 0.26, 0, tower);
box(0.2, 0.46, 0.01, M('#2c2938', { roughness: 0.2 }), 0, 0.26, 0.232, tower);
const fanMats = ['#5ee7ff', '#a77bff', '#ff5fb4'].map((c) =>
  M(c, { emissive: c, emissiveIntensity: 1.4, flatShading: false }),
);
fanMats.forEach((m, i) => {
  add(new THREE.TorusGeometry(0.065, 0.012, 8, 24), m, 0, 0.41 - i * 0.145, 0.24, tower).castShadow =
    false;
});
add(new THREE.SphereGeometry(0.012, 8, 6), fanMats[0], 0.08, 0.49, 0.236, tower);
// a mug of coffee with Claude's orange spark on it, where the books used to be
const mugCan = document.createElement('canvas');
mugCan.width = 256;
mugCan.height = 96;
{
  const g = mugCan.getContext('2d');
  g.fillStyle = '#f3ede2';
  g.fillRect(0, 0, 256, 96);
  g.fillStyle = '#d97757';
  g.font = 'bold 84px "Segoe UI Symbol",sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  [64, 192].forEach((x) => g.fillText('✻', x, 52));
}
const mugTex = new THREE.CanvasTexture(mugCan);
mugTex.colorSpace = THREE.SRGBColorSpace;
const mug = new THREE.Group();
mug.position.set(0.9, 0.85, 0.3);
mug.rotation.y = -1.25;
mug.scale.setScalar(1.5);
desk.add(mug);
add(
  new THREE.CylinderGeometry(0.065, 0.06, 0.14, 24, 1, true),
  new THREE.MeshStandardMaterial({ map: mugTex, roughness: 0.45, side: THREE.DoubleSide }),
  0,
  0.07,
  0,
  mug,
);
add(
  new THREE.CircleGeometry(0.06, 24),
  M('#f3ede2', { flatShading: false }),
  0,
  0.002,
  0,
  mug,
).rotation.x = -Math.PI / 2;
add(
  new THREE.CircleGeometry(0.058, 24),
  M('#3b2316', { roughness: 0.2, flatShading: false }),
  0,
  0.12,
  0,
  mug,
).rotation.x = -Math.PI / 2;
const handle = add(
  new THREE.TorusGeometry(0.035, 0.011, 8, 16, Math.PI),
  M('#f3ede2', { flatShading: false }),
  -0.065,
  0.07,
  0,
  mug,
);
handle.rotation.z = Math.PI / 2;
const kbGlowMats = [
  M('#5ee7ff', { emissive: '#5ee7ff', emissiveIntensity: 1.1, flatShading: false }),
  M('#ff5a36', { emissive: '#ff5a36', emissiveIntensity: 1.1, flatShading: false }),
];
const screenMat = {
  set emissiveIntensity(v) {
    screenMats.forEach((m) => (m.emissiveIntensity = v));
    fanMats.forEach((m) => (m.emissiveIntensity = v * 1.6));
    deskGlow.forEach((m) => (m.emissiveIntensity = v * 1.3));
    biasMats.forEach((m) => (m.emissiveIntensity = v * 0.8));
    kbGlowMats.forEach((m) => (m.emissiveIntensity = v * 1.1));
    monLedMat.emissiveIntensity = v * 1.3;
  },
};
// extended matte desk mat + 75% mechanical RGB keyboard + ergonomic gaming mouse
add(
  new RoundedBoxGeometry(1.16, 0.008, 0.36, 2, 0.004),
  M('#181722', { roughness: 0.94, flatShading: false }),
  0.02,
  0.854,
  0.28,
  desk,
).castShadow = false;
const kb = new THREE.Group();
kb.position.set(-0.04, 0.866, 0.35);
kb.rotation.x = 0.08;
desk.add(kb);
add(
  new RoundedBoxGeometry(0.54, 0.024, 0.185, 2, 0.007),
  M('#1d1c26', { roughness: 0.42, flatShading: false }),
  0,
  0,
  0,
  kb,
);
box(0.525, 0.006, 0.172, kbGlowMats[0], 0, -0.01, 0, kb).castShadow = false;
box(0.49, 0.004, 0.145, kbGlowMats[1], 0, 0.011, 0, kb).castShadow = false;
const keyDark = M('#2d2b3a', { roughness: 0.55 }),
  keyMid = M('#3b394d', { roughness: 0.55 }),
  keyEsc = M('#ff5a36', { roughness: 0.45 });
for (let r = 0; r < 4; r++) {
  const z = -0.054 + r * 0.036;
  if (r < 3) {
    for (let c = 0; c < 13; c++) {
      const isEsc = r === 0 && c === 0,
        isEnt = r === 1 && c === 12;
      const w = isEnt ? 0.048 : 0.029;
      box(
        w,
        0.012,
        0.028,
        isEsc ? keyEsc : isEnt ? keyMid : keyDark,
        -0.226 + c * 0.037 + (isEnt ? 0.008 : 0),
        0.017,
        z,
        kb,
      );
    }
  } else {
    [-0.218, -0.175, -0.132, 0.122, 0.168, 0.216].forEach((x) =>
      box(0.031, 0.012, 0.028, keyMid, x, 0.017, z, kb),
    );
    box(0.19, 0.012, 0.028, keyMid, -0.005, 0.017, z, kb);
  }
}
const mouse = new THREE.Group();
mouse.position.set(0.39, 0.858, 0.36);
desk.add(mouse);
const mouseShell = add(
  new THREE.SphereGeometry(0.05, 16, 12),
  M('#1a1924', { roughness: 0.3, flatShading: false }),
  0,
  0.016,
  0,
  mouse,
);
mouseShell.scale.set(0.92, 0.54, 1.38);
box(0.004, 0.004, 0.04, M('#0d0c12'), 0, 0.038, -0.025, mouse).castShadow = false;
const wheel = add(
  new THREE.CylinderGeometry(0.009, 0.009, 0.008, 12),
  kbGlowMats[0],
  0,
  0.037,
  -0.022,
  mouse,
);
wheel.rotation.z = Math.PI / 2;
wheel.castShadow = false;
const mArc = add(
  new THREE.TorusGeometry(0.032, 0.0035, 6, 14, Math.PI),
  kbGlowMats[0],
  0,
  0.012,
  0.038,
  mouse,
);
mArc.rotation.x = Math.PI / 2;
mArc.castShadow = false;

const bulbMat = M('#fff2b8', { emissive: '#ffcf6b', emissiveIntensity: 1, flatShading: false });
const deskLight = new THREE.PointLight('#ffc874', 0, 4, 1.6);
deskLight.position.set(1.08, 1.3, -0.3);
desk.add(deskLight);
export { desk, kbGlowMats, mouse, bulbMat, deskLight, screenMat, scCtx, screenMats };
