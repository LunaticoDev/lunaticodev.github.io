import * as THREE from 'three';
import { RX0, WT, RZ0, wcx, wcy, B0, B1 } from './room.js';
import { place } from './models.js';
import { rnd, reduce, add } from './renderer.js';
// the garden outside: stylized trees, bushes, ferns, rocks, grass and organic puddles (Quaternius Stylized Nature MegaKit, CC0)
const outside = (x, z) => x < RX0 - WT - 0.05 || z < RZ0 - WT - 0.05;
const gardenTrees = [
  ['CommonTree_2.gltf', -5.9, -5.8, 3.8],
  ['Pine_1.gltf', -1.8, -5.9, 3.6],
  ['TwistedTree_2.gltf', 2.0, -5.5, 3.5],
  ['Pine_1.gltf', -5.7, 1.4, 3.5],
  ['CommonTree_2.gltf', -6.3, -2.3, 3.2],
];
gardenTrees.forEach(([n, x, z, h]) => place('nature/' + n, x, z, { h, ry: rnd() * 6.28 }));
[
  ['Bush_Common_Flowers.gltf', -4.55, -1.0, 0.68],
  ['Bush_Common.gltf', 0.55, -4.75, 0.64],
  ['Bush_Common_Flowers.gltf', 2.9, -4.55, 0.66],
  ['Bush_Common.gltf', -4.75, 3.1, 0.6],
  ['Fern_1.gltf', -4.4, -4.45, 0.48],
  ['Bush_Common.gltf', -6.9, 0.45, 0.6],
  ['Fern_1.gltf', -6.8, -3.5, 0.45],
  ['Bush_Common_Flowers.gltf', -3.1, -6.5, 0.64],
].forEach(([n, x, z, h]) => place('nature/' + n, x, z, { h, ry: rnd() * 6.28 }));
[
  ['Rock_Medium_1.gltf', -5.3, -3.5, 0.52],
  ['Rock_Medium_3.gltf', 0.9, -6.7, 0.48],
  ['Rock_Medium_1.gltf', -6.8, 2.95, 0.42],
  ['Rock_Medium_3.gltf', 2.95, -6.8, 0.48],
].forEach(([n, x, z, h]) => place('nature/' + n, x, z, { h, ry: rnd() * 6.28 }));
const puddles = [
  [-5.0, 0.5, 0.68, 0.4],
  [-0.45, -4.95, 0.76, 1.9],
  [-5.95, -4.75, 0.62, 3.1],
];
const nearPuddle = (x, z) => puddles.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r * 1.15);
const inPuddle = (x, z) => puddles.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r * 0.88);
const DROP_MAX = 12,
  dropData = Array.from({ length: DROP_MAX }, () => new THREE.Vector4(0, 0, -10, 0));
if (!reduce) {
  [
    [-5.05, 0.46, -0.75, 0.85],
    [-4.88, 0.62, -0.28, 0.9],
    [-0.55, -5.02, -0.62, 0.95],
    [-0.32, -4.85, -0.15, 0.8],
    [-5.92, -4.72, -0.48, 0.88],
  ].forEach(([dx, dz, st, pw], i) => dropData[i].set(dx, dz, st, pw));
}
const puddleUniforms = {
  uTime: { value: 0 },
  uFlash: { value: 0 },
  uDrops: { value: dropData },
  uMoonDir: { value: new THREE.Vector3(-2.15, 4.1, -16.85).normalize() },
  uWinPos: { value: new THREE.Vector3(wcx, wcy, RZ0) },
  uDoorPos: { value: new THREE.Vector3(RX0 - WT - 0.35, 2.8, 2.45) },
};
const puddleVS = `varying vec2 vUv;varying vec3 vWorldPos;
  void main(){vUv=uv;vec4 wp=modelMatrix*vec4(position,1.0);vWorldPos=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`;
const puddleFS = `uniform float uTime;uniform float uFlash;uniform float uSeed;uniform vec4 uDrops[12];
  uniform vec3 uMoonDir;uniform vec3 uWinPos;uniform vec3 uDoorPos;
  varying vec2 vUv;varying vec3 vWorldPos;
  float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
    return mix(mix(hash21(i),hash21(i+vec2(1.0,0.0)),f.x),mix(hash21(i+vec2(0.0,1.0)),hash21(i+vec2(1.0,1.0)),f.x),f.y);}
  void main(){
    vec2 p=(vUv-0.5)*2.8;
    float lp=length(p);
    float ang=lp>0.0001?atan(p.y,p.x):0.0;
    float rad=0.80+0.16*sin(ang*2.0+uSeed)+0.11*cos(ang*3.0-uSeed*1.3)+0.06*sin(ang*5.0+uSeed*2.1)+0.05*(vnoise(p*2.6+uSeed)-0.5);
    float sd=lp-rad;
    if(sd>0.34)discard;
    float rimMask=smoothstep(0.32,-0.02,sd);
    float waterMask=smoothstep(0.03,-0.10,sd);
    vec2 nOff=vec2(0.0);
    float ringCrest=0.0;
    float animOn=step(0.001,uTime);
    for(int i=0;i<12;i++){
      vec4 d=uDrops[i];
      float age=uTime-d.z;
      if(age>0.0&&age<1.15){
        vec2 dv=vWorldPos.xz-d.xy;
        float dist=length(dv);
        float rw=age*0.62;
        float diff=dist-rw;
        float env=exp(-diff*diff*225.0)*pow(1.0-age/1.15,1.3)*smoothstep(0.0,0.04,age);
        float wave=sin(diff*42.0)*env*d.w;
        nOff+=(dv/max(dist,0.001))*wave*0.85;
        ringCrest+=max(0.0,cos(diff*42.0))*env*d.w*0.55;
      }
    }
    if(animOn>0.5){
      for(int l=0;l<2;l++){
        float sc=l==0?9.0:15.0;
        float sp=l==0?1.35:1.9;
        vec2 gp=vWorldPos.xz*sc+float(l)*17.3;
        vec2 cell=floor(gp);
        vec2 f=fract(gp)-0.5;
        float rndT=hash21(cell);
        float lt=fract(uTime*sp+rndT);
        vec2 off=(vec2(hash21(cell+3.1),hash21(cell+7.7))-0.5)*0.45;
        float cd=length(f-off);
        float cr=lt*0.44;
        float cdiff=cd-cr;
        float cenv=exp(-cdiff*cdiff*180.0)*(1.0-lt)*smoothstep(0.0,0.08,lt);
        vec2 cdir=(f-off)/max(cd,0.001);
        nOff+=cdir*sin(cdiff*48.0)*cenv*0.24;
        ringCrest+=max(0.0,cos(cdiff*48.0))*cenv*0.18;
      }
    }
    vec3 N=normalize(vec3(nOff.x*0.42*waterMask,1.0,nOff.y*0.42*waterMask));
    vec3 V=normalize(cameraPosition-vWorldPos);
    vec3 R=reflect(-V,N);
    float fresnel=0.06+0.88*pow(1.0-max(dot(N,V),0.0),3.8);
    vec3 baseWater=vec3(0.015,0.03,0.055);
    float skyGrad=smoothstep(0.0,0.65,max(R.y,0.0));
    vec3 reflSky=mix(vec3(0.10,0.16,0.28),vec3(0.03,0.06,0.14),skyGrad);
    float cloudRef=vnoise(R.xz*1.8+vec2(uTime*0.02,0.0));
    reflSky=mix(reflSky,vec3(0.07,0.10,0.18),cloudRef*0.4*(1.0-skyGrad*0.5));
    reflSky+=uFlash*vec3(0.50,0.68,1.0);
    float moonDot=max(dot(R,uMoonDir),0.0);
    vec3 moonSpec=pow(moonDot,80.0)*vec3(0.95,0.92,0.82)+pow(moonDot,12.0)*0.18*vec3(0.75,0.84,1.0);
    vec3 winVec=uWinPos-vWorldPos;
    float winDist=length(winVec);
    vec3 winDir=winVec/max(winDist,0.001);
    float winAtten=1.0/(1.0+0.14*winDist*winDist);
    float winSpec=pow(max(dot(R,winDir),0.0),32.0)*0.75+pow(max(dot(R,winDir),0.0),6.0)*0.07;
    vec3 doorVec=uDoorPos-vWorldPos;
    float doorDist=length(doorVec);
    vec3 doorDir=doorVec/max(doorDist,0.001);
    float doorAtten=1.0/(1.0+0.16*doorDist*doorDist);
    float doorSpec=pow(max(dot(R,doorDir),0.0),28.0)*0.65+pow(max(dot(R,doorDir),0.0),6.0)*0.06;
    vec3 warmRefl=(winSpec*winAtten+doorSpec*doorAtten)*vec3(1.0,0.72,0.38);
    vec3 crestGlow=ringCrest*(0.24+0.50*fresnel+0.5*uFlash)*vec3(0.72,0.84,1.0);
    vec3 waterCol=mix(baseWater,reflSky,fresnel)+moonSpec+warmRefl+crestGlow;
    vec3 rimCol=vec3(0.012,0.022,0.015);
    float rimWeight=rimMask*(1.0-waterMask);
    vec3 finalCol=mix(rimCol,waterCol,waterMask);
    float finalAlpha=clamp(rimWeight*0.55+waterMask*(0.76+0.20*fresnel),0.0,0.96);
    gl_FragColor=vec4(finalCol,finalAlpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
function makePuddle(x, z, r, ph) {
  const geo = new THREE.PlaneGeometry(r * 2.8, r * 2.8);
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...puddleUniforms, uSeed: { value: ph } },
    vertexShader: puddleVS,
    fragmentShader: puddleFS,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const m = add(geo, mat, x, 0.016, z);
  m.rotation.x = -Math.PI / 2;
  m.castShadow = false;
  m.receiveShadow = false;
  m.renderOrder = 1;
}
puddles.forEach(([x, z, r, ph]) => makePuddle(x, z, r, ph));
for (let n = 0; n < 56; ) {
  const x = B0 + rnd() * (B1 - B0),
    z = B0 + rnd() * (B1 - B0);
  if (
    !outside(x, z) ||
    nearPuddle(x, z) ||
    gardenTrees.some(([, tx, tz]) => Math.hypot(x - tx, z - tz) < 0.95) ||
    (x > RX0 - WT - 0.9 && Math.abs(z - 2.45) < 0.95)
  )
    continue;
  const gType =
    n % 5 === 0 ? 'Fern_1.gltf' : n % 2 === 0 ? 'Grass_Common_Short.gltf' : 'Grass_Wispy_Tall.gltf';
  place('nature/' + gType, x, z, {
    h: (gType === 'Grass_Common_Short.gltf' ? 0.24 : 0.34) + rnd() * 0.14,
    ry: rnd() * 6.28,
    shadow: false,
  });
  n++;
}
export { outside, dropData, DROP_MAX, puddleUniforms, inPuddle };
