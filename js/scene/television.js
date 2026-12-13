import { textureCanvas } from './platform.js';
import * as THREE from 'three';
import { F, RZ0 } from './room.js';
import { scene, M, box, mats, add, clock, reduce } from './renderer.js';
import { place } from './models.js';
// the rest of the room
// TV corner: low stand against the back wall, an animated TV with 3 switchable channels, a white-and-black console standing beside it, a sofa facing it
const tvc = new THREE.Group();
tvc.position.set(2.35, F, RZ0 + 0.27);
tvc.userData.id = 'tv';
scene.add(tvc);
const standMat = M('#5b3a2a');
box(1.95, 0.42, 0.46, standMat, 0, 0.21, 0, tvc);
[-0.49, 0.49].forEach((x) => box(0.9, 0.32, 0.01, M('#6e4733'), x, 0.21, 0.233, tvc));
const tvCan = textureCanvas();
tvCan.width = 512;
tvCan.height = 288;
const tvCtx = tvCan.getContext('2d');
const TV_COLORS = ['#a98bff', '#6be585', '#ff9c6b'];
let tvChannel = 0,
  tvStaticUntil = -1,
  lastTv = -1;
function drawTv(t, ch, staticFlash) {
  const g = tvCtx;
  g.textAlign = 'left';
  if (staticFlash) {
    g.fillStyle = '#16151c';
    g.fillRect(0, 0, 512, 288);
    for (let y = 0; y < 288; y += 6) {
      g.fillStyle = `rgba(235,240,255,${0.12 + ((y * 19 + Math.floor(t * 90)) % 7) * 0.09})`;
      g.fillRect(0, y, 512, 3);
    }
    g.fillStyle = '#fff';
    g.font = 'bold 22px ui-monospace,Consolas,monospace';
    g.fillText(`CH 0${ch + 1}`, 20, 34);
    return;
  }
  if (ch === 0) {
    const sky = g.createLinearGradient(0, 0, 0, 150);
    sky.addColorStop(0, '#1a0f3d');
    sky.addColorStop(0.6, '#7a2a8c');
    sky.addColorStop(1, '#ff7a59');
    g.fillStyle = sky;
    g.fillRect(0, 0, 512, 150);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(255,255,255,${0.45 + 0.35 * Math.sin(t * 2 + i)})`;
      g.fillRect((i * 97) % 512, (i * 53) % 90, 2, 2);
    }
    g.fillStyle = '#ffd36b';
    g.beginPath();
    g.arc(256, 128, 62, Math.PI, 0);
    g.fill();
    g.fillStyle = '#7a2a8c';
    for (let i = 0; i < 5; i++) g.fillRect(190, 80 + i * 11 + i * i, 132, 3 + i);
    g.fillStyle = '#2a1446';
    g.beginPath();
    g.moveTo(0, 150);
    g.lineTo(80, 110);
    g.lineTo(150, 140);
    g.lineTo(210, 104);
    g.lineTo(260, 150);
    g.fill();
    g.beginPath();
    g.moveTo(300, 150);
    g.lineTo(360, 112);
    g.lineTo(430, 138);
    g.lineTo(512, 100);
    g.lineTo(512, 150);
    g.fill();
    g.fillStyle = '#120a26';
    g.fillRect(0, 150, 512, 138);
    g.strokeStyle = '#ff4fd8';
    g.lineWidth = 2;
    for (let i = -8; i <= 8; i++) {
      g.beginPath();
      g.moveTo(256 + i * 8, 150);
      g.lineTo(256 + i * 90, 288);
      g.stroke();
    }
    const phase = (t * 2.4) % 1;
    for (let k = 0; k < 7; k++) {
      const p = (k + phase) / 7;
      const y = 150 + p * p * 138;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y);
      g.stroke();
    }
    g.fillStyle = '#3b2a6b';
    g.beginPath();
    g.moveTo(206, 288);
    g.lineTo(250, 150);
    g.lineTo(262, 150);
    g.lineTo(306, 288);
    g.fill();
    g.fillStyle = '#ffd36b';
    for (let k = 0; k < 5; k++) {
      const p = (k + phase) / 5;
      g.fillRect(255 - 1 - p * 3, 156 + p * p * 126, 2 + p * 6, 5 + p * 12);
    }
    const sway = Math.sin(t * 2.2) * 9;
    g.fillStyle = '#5ee7ff';
    g.beginPath();
    g.moveTo(226 + sway, 270);
    g.lineTo(286 + sway, 270);
    g.lineTo(280 + sway, 246);
    g.lineTo(232 + sway, 246);
    g.fill();
    g.fillStyle = '#ff5fb4';
    g.fillRect(232 + sway, 262, 10, 6);
    g.fillRect(270 + sway, 262, 10, 6);
    const spd = 208 + Math.round((Math.sin(t * 1.8) + 1) * 5);
    g.font = 'bold 18px sans-serif';
    g.fillStyle = '#fff';
    g.fillText('LAP 2/3', 16, 28);
    g.textAlign = 'right';
    g.fillText('1st', 496, 28);
    g.fillText(`${spd} km/h`, 496, 276);
  } else if (ch === 1) {
    const sky = g.createLinearGradient(0, 0, 0, 200);
    sky.addColorStop(0, '#0e152c');
    sky.addColorStop(1, '#1e335c');
    g.fillStyle = sky;
    g.fillRect(0, 0, 512, 288);
    for (let i = 0; i < 26; i++) {
      g.fillStyle = i % 4 === 0 ? '#ffe28a' : '#cfe2ff';
      g.fillRect((i * 83) % 512, (i * 47) % 140, 3, 3);
    }
    g.fillStyle = '#f7e7a8';
    g.fillRect(410, 36, 34, 34);
    g.fillStyle = '#141f3e';
    g.fillRect(424, 36, 24, 22);
    g.fillStyle = '#2a5a41';
    g.fillRect(0, 210, 512, 78);
    g.fillStyle = '#4f9a33';
    g.fillRect(0, 204, 512, 10);
    g.fillStyle = '#78482f';
    g.fillRect(350, 152, 64, 52);
    g.fillStyle = '#b8483d';
    g.fillRect(342, 140, 80, 14);
    g.fillStyle = '#ffd36b';
    g.fillRect(374, 170, 18, 16);
    const hx = 86 + ((t * 38) % 230),
      hop = Math.abs(Math.sin(t * 5)) * 10;
    g.fillStyle = '#ff5a36';
    g.fillRect(hx, 174 - hop, 22, 20);
    g.fillStyle = '#ffe2bd';
    g.fillRect(hx + 4, 162 - hop, 14, 12);
    g.fillStyle = '#2c263f';
    g.fillRect(hx + 2, 194 - hop, 8, 10);
    g.fillRect(hx + 12, 194 - hop, 8, 10);
    for (let c = 0; c < 3; c++) {
      const cy = 148 + Math.sin(t * 3.5 + c * 1.4) * 6;
      g.fillStyle = '#ffd23f';
      g.fillRect(190 + c * 56, cy, 12, 12);
    }
    g.font = 'bold 16px ui-monospace,Consolas,monospace';
    g.fillStyle = '#9be07a';
    g.fillText('DEV BUILD v0.4', 16, 28);
    g.textAlign = 'right';
    g.fillStyle = '#ffd23f';
    g.fillText('SCORE 0420', 496, 28);
  } else {
    const bg = g.createLinearGradient(0, 0, 0, 288);
    bg.addColorStop(0, '#1f1328');
    bg.addColorStop(0.55, '#4c243a');
    bg.addColorStop(1, '#96483b');
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 288);
    g.strokeStyle = 'rgba(255,212,168,.28)';
    g.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const rx = (i * 31 + t * 20) % 512,
        ry = (i * 43 + t * 140) % 210;
      g.beginPath();
      g.moveTo(rx, ry);
      g.lineTo(rx - 5, ry + 18);
      g.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const bh = 24 + Math.abs(Math.sin(t * (2.8 + i * 0.35) + i * 0.7)) * 92;
      g.fillStyle = i % 2 ? '#ff9c6b' : '#ffd28a';
      g.fillRect(36 + i * 28, 246 - bh, 18, bh);
    }
    g.font = 'bold 18px ui-monospace,Consolas,monospace';
    g.fillStyle = '#ffe8d6';
    g.fillText('LO-FI RAIN FM', 16, 30);
    g.textAlign = 'right';
    g.fillStyle = '#ffb88c';
    g.fillText('CH 03', 496, 30);
  }
}
drawTv(0, 0, false);
const tvTex = new THREE.CanvasTexture(tvCan);
tvTex.colorSpace = THREE.SRGBColorSpace;
const tvMat = new THREE.MeshStandardMaterial({
  map: tvTex,
  emissive: '#ffffff',
  emissiveMap: tvTex,
  emissiveIntensity: 0.5,
  roughness: 0.35,
});
box(0.5, 0.03, 0.22, mats.dark, 0, 0.435, 0, tvc);
box(0.08, 0.12, 0.05, mats.dark, 0, 0.5, -0.02, tvc);
box(1.6, 0.93, 0.06, M('#15131c', { roughness: 0.3 }), 0, 1.03, 0, tvc);
add(new THREE.PlaneGeometry(1.52, 0.855), tvMat, 0, 1.03, 0.031, tvc).castShadow = false;
const tvLight = new THREE.PointLight('#a98bff', 0, 5.5, 1.4);
tvLight.position.set(0, 1.05, 0.9);
tvc.add(tvLight);
// console: two curved white side panels around a black core, standing upright, with a blue light strip
const ps = new THREE.Group();
ps.position.set(0.88, 0.42, 0.02);
tvc.add(ps);
const wing = new THREE.Shape();
wing.moveTo(-0.11, 0);
wing.lineTo(0.1, 0);
wing.quadraticCurveTo(0.13, 0.24, 0.17, 0.5);
wing.quadraticCurveTo(0, 0.55, -0.17, 0.5);
wing.quadraticCurveTo(-0.12, 0.22, -0.11, 0);
const wingGeo = new THREE.ExtrudeGeometry(wing, {
  depth: 0.022,
  bevelEnabled: true,
  bevelThickness: 0.006,
  bevelSize: 0.006,
  bevelSegments: 2,
  curveSegments: 10,
});
const white = M('#f2f2f4', { roughness: 0.35, flatShading: false });
[-0.05, 0.028].forEach((x) => {
  const m = add(wingGeo, white, x + 0.011, 0, 0, ps);
  m.rotation.y = Math.PI / 2;
});
box(0.07, 0.47, 0.24, M('#111014', { roughness: 0.3 }), 0, 0.245, 0, ps);
const psLed = M('#3d7bff', { emissive: '#3d7bff', emissiveIntensity: 1.6, flatShading: false });
[-0.039, 0.039].forEach((x) => (box(0.006, 0.42, 0.006, psLed, x, 0.25, 0.125, ps).castShadow = false));
box(0.22, 0.02, 0.2, M('#111014'), 0, 0.01, 0, ps);
// a white controller on the stand
const pad = new THREE.Group();
pad.position.set(-0.72, 0.43, 0.06);
pad.rotation.y = 0.35;
tvc.add(pad);
box(0.17, 0.035, 0.08, white, 0, 0.02, 0, pad);
[-1, 1].forEach((k) => {
  const gr = add(new THREE.CapsuleGeometry(0.03, 0.05, 4, 8), white, k * 0.075, 0.02, 0.045, pad);
  gr.rotation.x = Math.PI / 2;
  gr.rotation.z = k * 0.35;
});
box(0.07, 0.006, 0.045, M('#111014'), 0, 0.04, -0.005, pad);
place('furniture/couch_pillows', 2.3, -0.55, { s: 0.8, ry: Math.PI });
place('furniture/shelf_B_large_decorated', 2.5, RZ0, { s: 1, y: 2.3 });
place('furniture/rug_rectangle_stripes_A', 2.35, -2.12, { s: 0.58, y: F, shadow: false });
function switchChannel() {
  tvChannel = (tvChannel + 1) % 3;
  tvLight.color.set(TV_COLORS[tvChannel]);
  const now = clock.elapsedTime;
  tvStaticUntil = reduce ? -1 : now + 0.18;
  drawTv(now, tvChannel, !reduce);
  tvTex.needsUpdate = true;
}
function updateTv(t) {
  if (t - lastTv >= 0.06 || t < tvStaticUntil) {
    lastTv = t;
    drawTv(t, tvChannel, t < tvStaticUntil);
    tvTex.needsUpdate = true;
  }
}
export { tvMat, tvLight, psLed, switchChannel, updateTv };
