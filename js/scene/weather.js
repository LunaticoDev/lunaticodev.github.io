import * as THREE from 'three';
import { scene, rnd, add, renderer } from './renderer.js';
import { B0, RX0, WT, RZ0, B1 } from './room.js';
import { outside, dropData, DROP_MAX, puddleUniforms, inPuddle } from './garden.js';
// heavy cloud bank behind the garden: fluffy matte procedural storm clouds
const CLOUD_Y = 5.15,
  bank = new THREE.Group(),
  clouds = [];
scene.add(bank);
const cloudTopMat = new THREE.MeshStandardMaterial({
  color: '#6e7f9e',
  emissive: '#1b2338',
  emissiveIntensity: 1,
  roughness: 0.96,
  metalness: 0,
});
const cloudBotMat = new THREE.MeshStandardMaterial({
  color: '#323d58',
  emissive: '#121828',
  emissiveIntensity: 1,
  roughness: 0.96,
  metalness: 0,
});
function makeCloud(isBig, s) {
  const g = new THREE.Group();
  const n = isBig ? 11 : 8;
  const puff = (i) => {
    const k = i / n,
      ang = k * Math.PI * 2 + s * 1.7;
    const isTop = i >= Math.ceil(n * 0.45);
    const rx = isBig ? (isTop ? 1.05 : 0.92) : isTop ? 0.78 : 0.7;
    const rz = isBig ? (isTop ? 0.68 : 0.58) : isTop ? 0.52 : 0.46;
    const r = (isTop ? 0.44 : 0.38) + Math.abs(Math.sin(i * 2.3 + s)) * 0.22;
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), isTop ? cloudTopMat : cloudBotMat);
    const rad = 0.35 + (i % 3) * 0.28;
    m.position.set(
      Math.cos(ang) * rx * rad,
      isTop ? 0.16 + Math.abs(Math.cos(i + s)) * 0.24 : -0.08 + (i % 2) * 0.06,
      Math.sin(ang) * rz * rad,
    );
    m.scale.set(isTop ? 1.08 : 1.28, isTop ? 0.86 : 0.62, isTop ? 1.04 : 1.22);
    g.add(m);
  };
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(isBig ? 0.58 : 0.45, 2), cloudTopMat);
  core.position.set(0, 0.22, 0);
  core.scale.set(1.3, 0.85, 1.05);
  g.add(core);
  for (let i = 0; i < n; i++) puff(i);
  return g;
}
const GX = (B0 + RX0 - WT) / 2,
  GZ = (B0 + RZ0 - WT) / 2;
[
  [1, GX - 0.2, GZ - 0.1, 0, 0.3],
  [1, -2.4, GZ, 0.15, -0.1],
  [0, 0.3, GZ + 0.1, -0.05, 0.2],
  [0, 2.25, GZ - 0.1, 0.05, -0.2],
  [0, GX + 0.1, -2.1, 0.1, Math.PI / 2 + 0.2],
  [1, GX, 0.5, -0.05, Math.PI / 2 - 0.1],
  [0, GX - 0.1, 2.8, 0.12, Math.PI / 2 + 0.1],
].forEach(([big, x, z, dy, ry], i) => {
  const s = big ? 1.32 : 1.18,
    h = makeCloud(big, i * 1.9 + 1);
  h.position.set(x, CLOUD_Y + dy, z);
  h.rotation.y = ry;
  h.scale.setScalar(s);
  h.userData = {
    x,
    z,
    y: CLOUD_Y + dy,
    ry,
    s,
    rx: big ? 1.4 : 0.98,
    rz: big ? 0.95 : 0.7,
    ph: i * 1.7 + rnd() * 2,
    sp: 0.35 + rnd() * 0.25,
  };
  bank.add(h);
  clouds.push(h);
});
// painterly moon with maria, craters and layered halo in the open upper-right sky
const moon = new THREE.Group();
moon.position.set(-2.15, 4.1, -16.85);
moon.scale.setScalar(1.42);
moon.lookAt(17, 15, 19);
scene.add(moon);
const moonCan = document.createElement('canvas');
moonCan.width = 512;
moonCan.height = 256;
const moonBumpCan = document.createElement('canvas');
moonBumpCan.width = 512;
moonBumpCan.height = 256;
{
  const g = moonCan.getContext('2d'),
    bg = moonBumpCan.getContext('2d');
  g.fillStyle = '#f5eed8';
  g.fillRect(0, 0, 512, 256);
  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, 512, 256);
  [
    [150, 95, 62, 38, '#d6cab0'],
    [235, 130, 75, 45, '#c5b89a'],
    [320, 82, 54, 32, '#d6cab0'],
    [275, 165, 60, 30, '#cfc2a6'],
    [110, 155, 44, 28, '#dad0b6'],
    [385, 140, 48, 32, '#cbc0a4'],
  ].forEach(([x, y, rx, ry, c]) => {
    g.save();
    g.translate(x, y);
    g.rotate(x * 0.01);
    g.fillStyle = c;
    g.globalAlpha = 0.68;
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, 7);
    g.fill();
    g.restore();
  });
  [
    [180, 82, 16],
    [262, 118, 22],
    [210, 164, 13],
    [328, 114, 18],
    [132, 138, 11],
    [295, 68, 12],
    [365, 158, 15],
    [240, 76, 9],
    [162, 116, 8],
    [392, 98, 10],
  ].forEach(([x, y, r]) => {
    g.fillStyle = 'rgba(255,252,242,.55)';
    g.beginPath();
    g.arc(x, y, r * 1.16, 0, 7);
    g.fill();
    g.fillStyle = 'rgba(176,162,134,.55)';
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
    g.fillStyle = 'rgba(218,206,180,.6)';
    g.beginPath();
    g.arc(x - r * 0.16, y - r * 0.14, r * 0.7, 0, 7);
    g.fill();
    bg.fillStyle = '#a8a8a8';
    bg.beginPath();
    bg.arc(x, y, r * 1.15, 0, 7);
    bg.fill();
    bg.fillStyle = '#525252';
    bg.beginPath();
    bg.arc(x, y, r * 0.92, 0, 7);
    bg.fill();
  });
}
const moonTex = new THREE.CanvasTexture(moonCan);
moonTex.colorSpace = THREE.SRGBColorSpace;
const moonBumpTex = new THREE.CanvasTexture(moonBumpCan);
const moonMat = new THREE.MeshStandardMaterial({
  map: moonTex,
  bumpMap: moonBumpTex,
  bumpScale: 0.025,
  emissive: '#f2e6c2',
  emissiveMap: moonTex,
  emissiveIntensity: 0.82,
  roughness: 0.95,
  metalness: 0,
});
add(new THREE.SphereGeometry(0.92, 32, 24), moonMat, 0, 0, 0, moon).castShadow = false;
const haloTex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const r1 = g.createRadialGradient(128, 128, 16, 128, 128, 128);
  r1.addColorStop(0, 'rgba(255,244,214,.62)');
  r1.addColorStop(0.26, 'rgba(255,238,198,.26)');
  r1.addColorStop(0.58, 'rgba(148,182,255,.12)');
  r1.addColorStop(1, 'rgba(120,160,255,0)');
  g.fillStyle = r1;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
const halo = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: haloTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }),
);
halo.scale.setScalar(6.5);
moon.add(halo);
const moonLight = new THREE.PointLight('#cfd9ff', 0, 75, 1.2);
moon.add(moonLight);
// subtle night-sky Milky Way / nebula band
const nebCan = document.createElement('canvas');
nebCan.width = 512;
nebCan.height = 256;
{
  const g = nebCan.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, 512, 256);
  const gr = g.createLinearGradient(0, 40, 512, 216);
  gr.addColorStop(0, 'rgba(40,58,110,0)');
  gr.addColorStop(0.3, 'rgba(64,86,158,.45)');
  gr.addColorStop(0.55, 'rgba(98,84,158,.42)');
  gr.addColorStop(0.8, 'rgba(52,78,136,.32)');
  gr.addColorStop(1, 'rgba(40,58,110,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 24; i++) {
    const x = 40 + i * 19,
      y = 95 + Math.sin(i * 0.45) * 32 + Math.cos(i * 1.3) * 14,
      r = 36 + (i % 4) * 16;
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, i % 3 === 0 ? 'rgba(145,168,255,.28)' : 'rgba(126,110,198,.22)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
}
const nebTex = new THREE.CanvasTexture(nebCan);
nebTex.colorSpace = THREE.SRGBColorSpace;
const nebula = new THREE.Mesh(
  new THREE.SphereGeometry(94, 32, 20),
  new THREE.MeshBasicMaterial({
    map: nebTex,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }),
);
nebula.rotation.set(0.35, 0.4, -0.45);
nebula.renderOrder = -2;
scene.add(nebula);
// rich starfield with 4-point diffraction sparkles on hero stars
const STARS = 3600,
  sPos = new Float32Array(STARS * 3),
  sCol = new Float32Array(STARS * 3),
  sSize = new Float32Array(STARS),
  sPh = new Float32Array(STARS),
  sSp = new Float32Array(STARS);
const starTints = [
  [1, 1, 1],
  [0.78, 0.87, 1],
  [1, 0.91, 0.74],
  [0.84, 0.92, 1],
  [0.95, 0.84, 1],
];
for (let i = 0; i < STARS; i++) {
  let x, y, z, l;
  do {
    x = rnd() * 2 - 1;
    y = rnd() * 2 - 1;
    z = rnd() * 2 - 1;
    l = Math.hypot(x, y, z);
  } while (l > 1 || l < 0.2 || y / l < -0.35);
  const r = 85 + rnd() * 25;
  sPos.set([(x / l) * r - 0.6, (y / l) * r + 1.2, (z / l) * r - 0.6], i * 3);
  sCol.set(starTints[(rnd() * 5) | 0], i * 3);
  const big = rnd();
  const isHero = big > 0.95;
  sSp[i] = isHero ? 1 : 0;
  sSize[i] = isHero ? 10 + rnd() * 5 : big > 0.86 ? 4.6 : 2.4 + rnd() * 1.5;
  sPh[i] = rnd() * 6.28;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
starGeo.setAttribute('size', new THREE.BufferAttribute(sSize, 1));
starGeo.setAttribute('ph', new THREE.BufferAttribute(sPh, 1));
starGeo.setAttribute('spark', new THREE.BufferAttribute(sSp, 1));
const starMat = new THREE.ShaderMaterial({
  uniforms: { t: { value: 0 }, pr: { value: renderer.getPixelRatio() } },
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexShader: `attribute float size;attribute float ph;attribute float spark;attribute vec3 color;uniform float t;uniform float pr;varying vec3 vC;varying float vA;varying float vSp;
    void main(){vC=color;vSp=spark;vA=.52+.48*sin(t*(1.1+fract(ph*7.3)*1.9)+ph);gl_PointSize=size*pr*(.8+.32*vA);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec3 vC;varying float vA;varying float vSp;
    void main(){vec2 uv=gl_PointCoord-.5;float d=length(uv);float core=smoothstep(.48,.0,d);float a=core*core*.55+smoothstep(.2,.0,d);
      if(vSp>.5){float sx=exp(-abs(uv.y)*24.)*smoothstep(.5,.0,abs(uv.x));float sy=exp(-abs(uv.x)*24.)*smoothstep(.5,.0,abs(uv.y));a=max(a,(sx+sy)*.92+smoothstep(.16,.0,d));}
      gl_FragColor=vec4(vC,min(a,1.)*vA);}`,
});
const stars = new THREE.Points(starGeo, starMat);
stars.frustumCulled = false;
stars.renderOrder = -1;
scene.add(stars);
// occasional gentle shooting star across the upper sky
const meteorPos = new Float32Array(6);
const meteorGeo = new THREE.BufferGeometry();
meteorGeo.setAttribute('position', new THREE.BufferAttribute(meteorPos, 3));
meteorGeo.setAttribute(
  'color',
  new THREE.BufferAttribute(new Float32Array([0.65, 0.8, 1, 1, 0.97, 0.88]), 3),
);
const meteorMat = new THREE.LineBasicMaterial({
  vertexColors: true,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const meteor = new THREE.Line(meteorGeo, meteorMat);
meteor.frustumCulled = false;
meteor.renderOrder = -1;
scene.add(meteor);
const met = { next: 4.5, t0: -1, p0: new THREE.Vector3(), dir: new THREE.Vector3() };

// rain falls strictly from the cloud bellies onto the garden, never inside the room or in open sky
const N = 1200,
  rp = new Float32Array(N * 6),
  rv = new Float32Array(N);
function drop(i, initial = false) {
  const c = clouds[(rnd() * clouds.length) | 0],
    u = c.userData,
    cos = Math.cos(c.rotation.y),
    sin = Math.sin(c.rotation.y);
  let x = c.position.x,
    z = c.position.z;
  for (let tries = 0; tries < 8; tries++) {
    const a = rnd() * 6.283,
      d = Math.sqrt(rnd()) * 0.88,
      lx = Math.cos(a) * u.rx * d,
      lz = Math.sin(a) * u.rz * d;
    const tx = c.position.x + lx * cos + lz * sin,
      tz = c.position.z - lx * sin + lz * cos;
    if (outside(tx, tz) && tx >= B0 && tx <= B1 && tz >= B0 && tz <= B1) {
      x = tx;
      z = tz;
      break;
    }
  }
  const bellyY = c.position.y - 0.22,
    y = initial ? rnd() * (bellyY - 0.36) : bellyY - 0.36 - rnd() * 0.18;
  rp.set([x, y, z, x + 0.05, y + 0.34, z + 0.03], i * 6);
  rv[i] = 8 + rnd() * 4;
}
for (let i = 0; i < N; i++) drop(i, true);
const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(rp, 3));
const rainMat = new THREE.LineBasicMaterial({ color: '#5e6f86', transparent: true, opacity: 0.55 });
const rain = new THREE.LineSegments(rainGeo, rainMat);
rain.frustumCulled = false;
scene.add(rain);

// raindrop puddle impacts & micro-splash droplets
const SPLASH_N = 48,
  splashPos = new Float32Array(SPLASH_N * 3),
  splashVel = new Float32Array(SPLASH_N * 3),
  splashLife = new Float32Array(SPLASH_N).fill(1),
  splashAlpha = new Float32Array(SPLASH_N);
for (let i = 0; i < SPLASH_N; i++) splashPos[i * 3 + 1] = -10;
const splashGeo = new THREE.BufferGeometry();
splashGeo.setAttribute('position', new THREE.BufferAttribute(splashPos, 3));
splashGeo.setAttribute('aAlpha', new THREE.BufferAttribute(splashAlpha, 1));
const splashMat = new THREE.ShaderMaterial({
  uniforms: { pr: { value: renderer.getPixelRatio() } },
  vertexShader: `attribute float aAlpha;uniform float pr;varying float vA;
    void main(){vA=aAlpha;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=aAlpha>0.01?(95.0*pr/max(-mv.z,1.0)):0.0;gl_Position=projectionMatrix*mv;}`,
  fragmentShader: `varying float vA;
    void main(){if(vA<=0.01)discard;float d=length(gl_PointCoord-0.5);float a=smoothstep(0.5,0.1,d)*vA;gl_FragColor=vec4(0.81,0.89,1.0,a*0.85);}`,
  transparent: true,
  depthWrite: false,
});
const splashes = new THREE.Points(splashGeo, splashMat);
splashes.frustumCulled = false;
splashes.renderOrder = 2;
scene.add(splashes);
let dropI = 0,
  splashI = 0;
function puddleHit(x, z, t) {
  dropData[dropI++ % DROP_MAX].set(x, z, t, 0.75 + rnd() * 0.35);
  for (let j = 0; j < 3; j++) {
    const idx = splashI++ % SPLASH_N,
      k = idx * 3;
    const ang = rnd() * 6.283,
      spd = 0.12 + rnd() * 0.16;
    splashPos[k] = x;
    splashPos[k + 1] = 0.025;
    splashPos[k + 2] = z;
    splashVel[k] = Math.cos(ang) * spd;
    splashVel[k + 1] = 0.85 + rnd() * 0.7;
    splashVel[k + 2] = Math.sin(ang) * spd;
    splashLife[idx] = 0;
    splashAlpha[idx] = 1;
  }
}

const head = new THREE.Vector3(),
  tail = new THREE.Vector3();
function animateWeather(t, dt) {
  puddleUniforms.uTime.value = t;
  for (let i = 0; i < N; i++) {
    const k = i * 6,
      dy = rv[i] * dt;
    rp[k + 1] -= dy;
    rp[k + 4] -= dy;
    if (rp[k + 1] < 0) {
      const x = rp[k],
        z = rp[k + 2];
      if (inPuddle(x, z) && rnd() < 0.72) puddleHit(x, z, t);
      drop(i, false);
    }
  }
  rainGeo.attributes.position.needsUpdate = true;
  for (let i = 0; i < SPLASH_N; i++) {
    if (splashLife[i] >= 1) continue;
    splashLife[i] += dt / 0.38;
    const k = i * 3;
    splashVel[k + 1] -= 6.8 * dt;
    splashPos[k] += splashVel[k] * dt;
    splashPos[k + 1] += splashVel[k + 1] * dt;
    splashPos[k + 2] += splashVel[k + 2] * dt;
    if (splashPos[k + 1] < 0.01 || splashLife[i] >= 1) {
      splashLife[i] = 1;
      splashPos[k + 1] = -10;
      splashAlpha[i] = 0;
    } else {
      splashAlpha[i] = Math.sin(splashLife[i] * Math.PI);
    }
  }
  splashGeo.attributes.position.needsUpdate = true;
  splashGeo.attributes.aAlpha.needsUpdate = true;
  clouds.forEach((c) => {
    const u = c.userData,
      a = t * u.sp + u.ph;
    c.position.set(
      u.x + Math.sin(a * 0.5) * 0.35,
      u.y + Math.sin(a) * 0.12,
      u.z + Math.cos(a * 0.4) * 0.2,
    );
    c.rotation.y = u.ry + Math.sin(a * 0.3) * 0.08;
    c.scale.setScalar(u.s * (1 + Math.sin(a * 0.8) * 0.035));
  });
  halo.material.opacity = 0.85 + Math.sin(t * 0.7) * 0.15;
  starMat.uniforms.t.value = t;
  if (!document.hidden) {
    if (met.t0 < 0 && t >= met.next) {
      const th = -2.4 + Math.random() * 2.2,
        ph = 0.42 + Math.random() * 0.45,
        r = 76;
      met.p0.set(
        Math.cos(th) * Math.cos(ph) * r - 0.6,
        Math.sin(ph) * r + 1.2,
        Math.sin(th) * Math.cos(ph) * r - 0.6,
      );
      met.dir.set(
        -Math.sin(th) * 14 + (Math.random() - 0.5) * 6,
        -5 - Math.random() * 4,
        Math.cos(th) * 14 + (Math.random() - 0.5) * 6,
      );
      met.t0 = t;
      met.next = t + 5 + Math.random() * 3.5;
    }
    if (met.t0 >= 0) {
      const p = (t - met.t0) / 0.7;
      if (p >= 1) {
        met.t0 = -1;
        meteorMat.opacity = 0;
      } else {
        head.copy(met.p0).addScaledVector(met.dir, p);
        tail.copy(met.p0).addScaledVector(met.dir, Math.max(0, p - 0.28));
        tail.toArray(meteorPos);
        head.toArray(meteorPos, 3);
        meteorGeo.attributes.position.needsUpdate = true;
        meteorMat.opacity = Math.sin(p * Math.PI) * 0.9;
      }
    }
  } else meteorMat.opacity = 0;
}
export { moonLight, cloudTopMat, cloudBotMat, rainMat, clouds, animateWeather };
