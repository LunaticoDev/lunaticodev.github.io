import { host, emit, textureCanvas } from './platform.js';
import * as THREE from 'three';
import { shelf, frames, door, F } from './room.js';
import { desk } from './desk.js';
import { camera, reduce, controls, scene, canvas, clock, renderer } from './renderer.js';
import { sleeper, zBase } from './dog.js';
import { clouds, cloudBotMat } from './weather.js';
import { puddleUniforms } from './garden.js';
import { switchChannel } from './television.js';
// props as navigation
const info = {
  about: { g: shelf, d: 9, v: [1, 0.75, 0.3] },
  skills: { g: desk, d: 8.5, v: [0.35, 0.72, 1] },
  path: { g: frames, d: 8, v: [1, 0.75, 0.15] },
  contact: { g: door, d: 8, v: [1, 0.75, 0.45] },
};

Object.entries(info).forEach(([id, o]) => {
  o.g.userData.id = id;
  o.base = o.g.scale.x;
});

let fly = null,
  current = '',
  hover = '';
const homeDir = new THREE.Vector3(1, 0.8, 1.1).normalize();
function homeDist() {
  const a = camera.aspect,
    t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  return Math.max(23, 9.6 / (t * a));
}
function flyTo(pos, target) {
  if (reduce) {
    camera.position.copy(pos);
    controls.target.copy(target);
    return;
  }
  fly = {
    p0: camera.position.clone(),
    t0: controls.target.clone(),
    p1: pos,
    t1: target,
    s: performance.now(),
  };
}

export function focus(id) {
  current = id;
  if (!id) {
    flyTo(
      homeDir
        .clone()
        .multiplyScalar(homeDist())
        .add(new THREE.Vector3(-0.6, 1.2, -0.6)),
      new THREE.Vector3(-0.6, 1.2, -0.6),
    );

    return;
  }
  const o = info[id];
  const t = new THREE.Vector3();
  o.g.getWorldPosition(t);
  t.y += 1;
  const narrow = host.width < 600;
  // always look from the room's open sides, whatever angle the camera was at (a view from the garden would put the wall in the way)
  const dir = new THREE.Vector3(...o.v).normalize();
  const side = narrow
    ? new THREE.Vector3()
    : new THREE.Vector3(dir.z, 0, -dir.x).multiplyScalar(o.d * 0.18);
  flyTo(
    t
      .clone()
      .add(dir.multiplyScalar(o.d * (narrow ? 1.35 : 1)))
      .add(side),
    t
      .clone()
      .add(side)
      .add(new THREE.Vector3(0, narrow ? -1.2 : 0, 0)),
  );
}

const ray = new THREE.Raycaster(),
  ptr = new THREE.Vector2();
let down = null;

let solids = null;
const solidList = () =>
  (solids ??= (() => {
    const l = [];
    scene.traverse((o) => {
      if (o.isMesh && !o.isSprite && !(o.material && o.material.transparent)) l.push(o);
    });
    return l;
  })());
function pick(e) {
  ptr.set((e.clientX / host.width) * 2 - 1, 1 - (e.clientY / host.height) * 2);
  ray.setFromCamera(ptr, camera);
  const h = ray.intersectObjects(solidList(), false)[0];
  let o = h && h.object;
  while (o && !o.userData.id) o = o.parent;
  const id = o ? o.userData.id : '';
  return id === 'mega' && egg.t0 >= 0 ? '' : id;
}

canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || !host.ready) return;
  hover = pick(e);
  emit({ type: 'hover', id: hover, x: e.clientX, y: e.clientY });
});
canvas.addEventListener('pointerleave', () => {
  hover = '';
  emit({ type: 'hover', id: '' });
});
// easter egg: wake Mega. The Zzz stop, an angry face pops up, lightning strikes the garden with a flash and a thunderclap, then she goes back to sleep.
const egg = { t0: -1, bolt: null };

const angry = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: (() => {
      const c = textureCanvas();
      c.width = c.height = 128;
      const g = c.getContext('2d');
      g.font = '96px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('😠', 64, 70);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })(),
    transparent: true,
    depthWrite: false,
    opacity: 0,
  }),
);
angry.scale.setScalar(0);
sleeper.add(angry);
const boltLight = new THREE.PointLight('#cfdcff', 0, 30, 1.2);
scene.add(boltLight);
// strike from the cloud whose bolt the camera sees best: inside the view and not hidden behind the walls
function boltScore(top, bot) {
  const rc = new THREE.Raycaster();
  let sc = 0;
  for (let k = 0; k <= 6; k++) {
    const q = top.clone().lerp(bot, k / 6),
      v = q.clone().project(camera);
    if (Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.95 || v.z > 1) continue;
    const d = q.clone().sub(camera.position),
      L = d.length();
    rc.set(camera.position, d.normalize());
    rc.far = L - 0.3;
    if (
      !rc.intersectObjects(solidList(), false).some(
        (h) =>
          !clouds.some((c) => {
            let o = h.object;
            while (o) {
              if (o === c) return true;
              o = o.parent;
            }
            return false;
          }),
      )
    )
      sc++;
  }
  return sc;
}
function makeBolt() {
  let best = null,
    bs = -1;
  clouds.forEach((c) => {
    const t = new THREE.Vector3();
    c.getWorldPosition(t);
    t.y -= 0.4;
    const b = new THREE.Vector3(t.x + 0.15, F, t.z + 0.35);
    const sc = boltScore(t, b);
    if (sc > bs) {
      bs = sc;
      best = [t, b];
    }
  });
  const top = best[0],
    bot = best[1];
  const path = new THREE.CurvePath(),
    n = 9;
  let prev = top.clone();
  for (let i = 1; i <= n; i++) {
    const k = i / n,
      q = top.clone().lerp(bot, k);
    if (i < n) {
      q.x += (Math.random() - 0.5) * 0.5;
      q.z += (Math.random() - 0.5) * 0.5;
    }
    path.add(new THREE.LineCurve3(prev, q));
    prev = q;
  }
  const g = new THREE.Group();
  g.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(path, n * 6, 0.07, 5, false),
      new THREE.MeshBasicMaterial({ color: '#f4f7ff' }),
    ),
  );
  g.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(path, n * 6, 0.24, 6, false),
      new THREE.MeshBasicMaterial({
        color: '#9db6ff',
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    ),
  );
  const mid = path.getPoint(0.4);
  boltLight.position.copy(mid);
  g.visible = false;
  scene.add(g);
  return g;
}

function wakeMega() {
  if (egg.t0 >= 0) return;
  egg.t0 = clock.elapsedTime;
  egg.bolt = makeBolt();
  emit({ type: 'thunder' });
  hover = '';
  emit({ type: 'hover', id: '' });
}
const eggPulse = (e, a, b) => (e < a || e > b ? 0 : Math.sin(((e - a) / (b - a)) * Math.PI));
function eggStep(t) {
  if (egg.t0 < 0) return false;
  const e = t - egg.t0;
  // angry face: pops in, shakes a little, fades out after ~3s
  const pop = Math.min(1, e / 0.25),
    back = 1 + 2.7 * (pop - 1) ** 3 + 1.7 * (pop - 1) ** 2,
    fade = e < 2.8 ? 1 : Math.max(0, 1 - (e - 2.8) / 0.5);
  angry.position.set(zBase.x + Math.sin(e * 40) * 0.015 * (e < 1.2 ? 1 : 0), zBase.y + 0.32, zBase.z);
  angry.scale.setScalar(0.62 * back * fade);
  angry.material.opacity = fade;
  // startled hop
  sleeper.position.y = 0.16 + (e < 0.45 ? Math.sin((e / 0.45) * Math.PI) * 0.12 : 0);
  // lightning: two strokes
  const on = e > 0.2 && e < 1.25,
    flick = on
      ? Math.max(0.35, 1 - (e - 0.2) / 1.05) *
        (e < 0.5 || e > 0.62 ? 1 : 0.25) *
        (0.75 + 0.25 * Math.sin(e * 70))
      : 0,
    burst = Math.max(eggPulse(e, 0.2, 0.32), eggPulse(e, 0.62, 0.72));
  if (egg.bolt) {
    egg.bolt.visible = on && flick > 0.1;
    egg.bolt.children[1].material.opacity = 0.5 * flick;
  }
  boltLight.intensity = flick * 45;
  cloudBotMat.emissiveIntensity = on ? 1 + flick * 2.2 : 1;
  puddleUniforms.uFlash.value = on ? flick : 0;
  emit({ type: 'flash', opacity: reduce ? 0 : (burst * 0.32).toFixed(3) });
  if (e > 4.2) {
    renderer.shadowMap.needsUpdate = true;
    egg.t0 = -1;
    angry.scale.setScalar(0);
    emit({ type: 'flash', opacity: 0 });
    boltLight.intensity = 0;
    cloudBotMat.emissiveIntensity = 1;
    puddleUniforms.uFlash.value = 0;
    if (egg.bolt) {
      scene.remove(egg.bolt);
      egg.bolt.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      egg.bolt = null;
    }
    return false;
  }
  return e < 3.4;
} // true while the Zzz should stay hidden
canvas.addEventListener('pointercancel', () => {
  down = null;
});
canvas.addEventListener('pointerdown', (e) => {
  down = [e.clientX, e.clientY];
  fly = null;
});
canvas.addEventListener('pointerup', (e) => {
  if (!host.ready || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
  const id = pick(e);
  if (id === 'mega') wakeMega();
  else if (id === 'tv') switchChannel();
  else if (id) emit({ type: 'select', id });
});

export function size() {
  const w = host.width,
    h = host.height;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  if (!current && !fly) {
    camera.position.copy(homeDir).multiplyScalar(homeDist()).add(controls.target);
  }
}

function animateInteractions(t) {
  if (fly) {
    const k = Math.min(1, (performance.now() - fly.s) / 1000),
      e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
    camera.position.lerpVectors(fly.p0, fly.p1, e);
    controls.target.lerpVectors(fly.t0, fly.t1, e);
    if (k >= 1) fly = null;
  }
  eggStep(t);
  for (const id in info) {
    const o = info[id];
    const target = o.base * (id === hover || id === current ? 1.04 : 1);
    if (o.g.scale.x !== target) {
      const delta = target - o.g.scale.x;
      o.g.scale.setScalar(reduce || Math.abs(delta) < 0.00001 ? target : o.g.scale.x + delta * 0.2);
      renderer.shadowMap.needsUpdate = true;
    }
  }
}
export { animateInteractions, egg };
