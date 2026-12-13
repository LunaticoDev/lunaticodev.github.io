import { host, emit, input } from './platform.js';
import { animateInteractions, egg, focus, size } from './interactions.js';
import { reduce, clock, controls, renderer, scene, camera, mobile } from './renderer.js';
import { animateWeather } from './weather.js';
import { animateDeveloper } from './character.js';
import { sleeper, zs, zBase } from './dog.js';
import { updateTv } from './television.js';
import { scCtx, screenMats, deskLight } from './desk.js';
import { jobs, instancePlants, wetMats } from './models.js';
import { theme } from './lighting.js';

let lastBlink = true;
function render(t, dt) {
  animateInteractions(t);
  if (reduce && (!host.ready || egg.t0 >= 0)) renderer.shadowMap.needsUpdate = true;
  if (!reduce) {
    animateWeather(t, dt);
    animateDeveloper(t);
    sleeper.scale.y = 1 + Math.sin(t * 1.7) * 0.035;
    const hush = egg.t0 >= 0 && clock.elapsedTime - egg.t0 < 3.4;
    zs.forEach((z) => {
      if (hush) {
        z.material.opacity = 0;
        return;
      }
      const u = z.userData;
      u.t = (u.t + dt * 0.22) % 1;
      z.position.set(zBase.x + u.t * 0.3 + Math.sin(u.t * 6) * 0.06, zBase.y + u.t * 1, zBase.z);
      z.scale.setScalar(0.18 + u.t * 0.22);
      z.material.opacity = Math.sin(u.t * Math.PI);
    });
    updateTv(t);
    const blinkOn = Math.floor(t / 0.55) % 2 === 0;
    if (blinkOn !== lastBlink) {
      lastBlink = blinkOn;
      scCtx.fillStyle = blinkOn ? '#e6e6e6' : '#141414';
      scCtx.fillRect(30, 262, 8, 14);
      screenMats[0].map.needsUpdate = true;
    }
    deskLight.intensity = 4 + Math.sin(t * 1.9) * 0.18;
  }
  controls.update();
  renderer.render(scene, camera);
}
let previous,
  next = 0,
  pending,
  loaded = false,
  fence;
const gl = renderer.getContext();
const interval = mobile ? 1000 / 30 : 0;
function requestFrame() {
  if (loaded && host.visible && pending === undefined) pending = requestAnimationFrame(frame);
}
function frame(now) {
  pending = undefined;
  if (!host.visible) return;
  // Avoid queuing more WebGL work while the GPU is still drawing the previous frame.
  if (fence) {
    if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) {
      requestFrame();
      return;
    }
    gl.deleteSync(fence);
    fence = null;
    if (!host.ready) {
      host.ready = true;
      emit({ type: 'ready', failed: host.failed });
    }
  }
  if (now < next - 1) {
    requestFrame();
    return;
  }
  const elapsed = previous === undefined ? 0 : (now - previous) / 1000;
  previous = now;
  next = now - next >= interval ? now + interval : next + interval;
  clock.elapsedTime += elapsed;
  render(clock.elapsedTime, Math.min(elapsed, 0.05));
  fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!host.ready || !reduce || egg.t0 >= 0) requestFrame();
}
controls.addEventListener('change', requestFrame);
host.surface.addEventListener('webglcontextrestored', () => {
  renderer.shadowMap.needsUpdate = true;
  requestFrame();
});

export function receive(event) {
  switch (event.type) {
    case 'resize':
      host.width = event.width;
      host.height = event.height;
      size();
      break;
    case 'visibility':
      host.visible = event.visible;
      previous = undefined;
      next = 0;
      break;
    case 'focus':
      focus(event.id);
      break;
    case 'pointer':
      // After an idle period the first click starts a new animation at t=0.
      if (reduce && egg.t0 < 0 && pending === undefined) previous = undefined;
      input.dispatchEvent(Object.assign(new Event(event.name), event.values));
      break;
  }
  requestFrame();
}

export async function prepare() {
  size();
  const results = await Promise.allSettled(jobs);
  const failures = new Set(results.filter((r) => r.status === 'rejected').map((r) => r.reason));
  for (const error of failures) console.warn('Missing scene asset', error);
  host.failed = results.every((r) => r.status === 'rejected');
  instancePlants();
  for (const m of wetMats) if (m.roughness !== undefined) m.roughness = Math.min(m.roughness, 0.6);
  theme();
  renderer.shadowMap.needsUpdate = true;
  // Compile the final material/light combinations once, before the first draw.
  if (renderer.extensions.has('KHR_parallel_shader_compile')) await renderer.compileAsync(scene, camera);
  loaded = true;
  requestFrame();
}
