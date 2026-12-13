import { i18n } from '../i18n.js';
import { animateInteractions, egg } from './interactions.js';
import { reduce, clock, controls, renderer, scene, camera, mobile, stage } from './renderer.js';
import { animateWeather } from './weather.js';
import { animateDeveloper } from './character.js';
import { sleeper, zs, zBase } from './dog.js';
import { updateTv } from './television.js';
import { scCtx, screenMats, deskLight } from './desk.js';
import { jobs, instancePlants, wetMats, msg } from './models.js';
import { theme } from './lighting.js';

let lastBlink = true;
function render(t, dt) {
  animateInteractions(t);
  if (reduce && (!window.__dioramaReady || egg.t0 >= 0)) renderer.shadowMap.needsUpdate = true;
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
  visible = true;
const interval = mobile ? 1000 / 30 : 0;
function frame(now) {
  if (now < next - 1) return;
  const elapsed = previous === undefined ? 0 : (now - previous) / 1000;
  previous = now;
  next = now - next >= interval ? now + interval : next + interval;
  clock.elapsedTime += elapsed;
  render(clock.elapsedTime, Math.min(elapsed, 0.05));
}
function syncPlayback() {
  previous = undefined;
  next = 0;
  renderer.setAnimationLoop(visible && !document.hidden ? frame : null);
}
document.addEventListener('visibilitychange', syncPlayback);
if ('IntersectionObserver' in window)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }).observe(stage);
syncPlayback();
export const ready = Promise.allSettled(jobs).then((results) => {
  const failures = new Set(results.filter((r) => r.status === 'rejected').map((r) => r.reason));
  for (const error of failures) console.warn('Missing scene asset', error);
  instancePlants();
  renderer.shadowMap.needsUpdate = true;
  for (const m of wetMats) if (m.roughness !== undefined) m.roughness = Math.min(m.roughness, 0.6);
  theme();
  window.__dioramaReady = true;
  if (results.every((r) => r.status === 'rejected')) {
    const showError = () => {
      msg.removeAttribute('data-i');
      msg.textContent = i18n.t('noModels');
    };
    showError();
    i18n.on(showError);
  } else msg.remove();
});
