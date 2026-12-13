import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as THREE from 'three';
import { add, mats, box, scene } from './renderer.js';
import { place } from './models.js';
// base: a block of earth on a wooden plinth, garden on the outside, a cut-away room on top
const F = 0.12; // floor top
const B0 = -7.6,
  B1 = 3.6,
  BC = (B0 + B1) / 2,
  BS = B1 - B0;
add(new RoundedBoxGeometry(BS, 0.5, BS, 3, 0.12), mats.grass, BC, -0.25, BC);
box(BS - 0.02, 1, BS - 0.02, mats.dirt, BC, -1, BC);
box(BS - 0.02, 0.7, BS - 0.02, mats.stone, BC, -1.85, BC);
add(new RoundedBoxGeometry(BS + 1, 0.5, BS + 1, 3, 0.1), mats.plinth, BC, -2.45, BC);
const RX0 = -3.5,
  RZ0 = -3.5,
  WT = 0.3,
  WH = 4.2;
box(B1 - RX0, F, B1 - RZ0, mats.floor, (RX0 + B1) / 2, F / 2, (RZ0 + B1) / 2);
for (let i = 0; i < 14; i++)
  box(0.02, 0.01, B1 - RZ0, mats.floorLine, RX0 + 0.5 * i + 0.25, F + 0.005, (RZ0 + B1) / 2).castShadow =
    false;
// back wall with a window opening, left wall solid
const WX0 = -2.1,
  WX1 = 0.5,
  WY0 = 1.5,
  WY1 = 3.3,
  bz = RZ0 - WT / 2;
box(WX0 - (RX0 - WT), WH, WT, mats.wall, (RX0 - WT + WX0) / 2, WH / 2, bz);
box(B1 - WX1, WH, WT, mats.wall, (WX1 + B1) / 2, WH / 2, bz);
box(WX1 - WX0, WY0, WT, mats.wall, (WX0 + WX1) / 2, WY0 / 2, bz);
box(WX1 - WX0, WH - WY1, WT, mats.wall, (WX0 + WX1) / 2, (WH + WY1) / 2, bz);
box(WT, WH, B1 - RZ0, mats.wall, RX0 - WT / 2, WH / 2, (RZ0 + B1) / 2);
box(B1 - RX0, 0.22, 0.06, mats.trim, (RX0 + B1) / 2, F + 0.11, RZ0 + 0.03);
box(0.06, 0.22, B1 - RZ0, mats.trim, RX0 + 0.03, F + 0.11, (RZ0 + B1) / 2);
box(WT + 0.04, WH * 0.0 + 0.12, B1 - RZ0 + 0.04, mats.trim, RX0 - WT / 2, WH + 0.06, (RZ0 + B1) / 2);
box(B1 - RX0 + WT + 0.04, 0.12, WT + 0.04, mats.trim, (RX0 - WT + B1) / 2, WH + 0.06, bz);
// window frame, cross bars, sill and glass
const wcx = (WX0 + WX1) / 2,
  wcy = (WY0 + WY1) / 2;
box(WX1 - WX0 + 0.2, 0.12, 0.5, mats.trim, wcx, WY0 - 0.02, RZ0 + 0.08);
box(WX1 - WX0 + 0.2, 0.1, WT + 0.08, mats.trim, wcx, WY1 + 0.05, bz);
[WX0 - 0.05, WX1 + 0.05].forEach((x) => box(0.1, WY1 - WY0, WT + 0.08, mats.trim, x, wcy, bz));
box(0.06, WY1 - WY0, 0.06, mats.trim, wcx, wcy, bz);
box(WX1 - WX0, 0.06, 0.06, mats.trim, wcx, wcy, bz);
add(new THREE.PlaneGeometry(WX1 - WX0, WY1 - WY0), mats.glass, wcx, wcy, bz).castShadow = false;

// cabinet on the left wall, under the picture frames like a sideboard (about)
const shelf = new THREE.Group();
shelf.position.set(RX0, F, 0.55);
shelf.rotation.y = Math.PI / 2;
scene.add(shelf);
place('furniture/cabinet_medium_decorated', 0, 0.5, { s: 1, parent: shelf });
place('furniture/cactus_medium_A', 1.4, 0.45, { s: 0.6, parent: shelf });

// picture wall (experience)
const frames = new THREE.Group();
frames.position.set(RX0, F + 0.42, 0.4);
frames.rotation.y = Math.PI / 2;
scene.add(frames);
place('furniture/pictureframe_large_A', -0.3, 0, { s: 1, y: 1.75, parent: frames });
place('furniture/pictureframe_medium', 0.65, 0, { s: 1, y: 2.35, parent: frames });
place('furniture/pictureframe_small_A', 0.65, 0, { s: 1, y: 1.65, parent: frames });
place('furniture/pictureframe_small_A', -1.05, 0, { s: 1, y: 2.2, parent: frames });

// front door (contact): visible from both inside and outside the left wall
const door = new THREE.Group();
door.position.set(RX0, F, 2.45);
door.rotation.y = Math.PI / 2;
scene.add(door);
box(1.4, 2.75, WT + 0.2, mats.trim, 0, 1.375, -WT / 2, door);
box(1.2, 2.6, WT + 0.32, mats.door, 0, 1.3, -WT / 2, door);
[0.62, 1.0, 1.85, 2.2].forEach((y) => {
  box(0.9, 0.04, 0.02, mats.doorDark, 0, y, 0.17, door);
  box(0.9, 0.04, 0.02, mats.doorDark, 0, y, -WT - 0.17, door);
});
add(new THREE.SphereGeometry(0.07, 10, 8), mats.yellow, 0.42, 1.25, 0.2, door);
add(new THREE.SphereGeometry(0.07, 10, 8), mats.yellow, 0.42, 1.25, -WT - 0.2, door);
box(0.5, 0.12, 0.03, mats.yellow, 0, 1.75, 0.17, door);
box(0.5, 0.12, 0.03, mats.yellow, 0, 1.75, -WT - 0.17, door);
box(1.5, F, 0.6, mats.stone, 0, -F / 2, -WT - 0.32, door);
place('furniture/rug_oval_A', 0, 0.7, { s: 0.35, parent: door, shadow: false });

export { wcx, F, RZ0, RX0, WT, wcy, B0, B1, door, shelf, frames };
