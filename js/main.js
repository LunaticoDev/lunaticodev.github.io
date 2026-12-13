import { i18n } from './i18n.js';
import './navigation.js';
import { createPanels } from './panels.js';

let canvas = document.getElementById('c');
const stage = canvas.parentElement;
const msg = document.getElementById('msg');
const assets = typeof LOCAL_MODELS === 'undefined' ? undefined : LOCAL_MODELS;
let visible = true,
  selected = '',
  worker,
  errorKey;
let dispatch = () => {};
function send(event) {
  if (event.type === 'focus') selected = event.id;
  dispatch(event);
}
const display = createPanels(stage, send);
function showError(key) {
  errorKey = key;
  msg.removeAttribute('data-i');
  msg.textContent = i18n.t(key);
}
i18n.on(() => {
  if (errorKey) showError(errorKey);
});
const timeout = setTimeout(() => showError('noRoom'), 15000);
function notify(event) {
  switch (event.type) {
    case 'progress':
      msg.removeAttribute('data-i');
      msg.textContent = i18n.t('loading').replace('{n}', event.n).replace('{t}', event.total);
      break;
    case 'ready':
      clearTimeout(timeout);
      canvas.classList.add('live');
      window.__dioramaReady = true;
      performance.mark('diorama-ready');
      if (event.failed) showError('noModels');
      else msg.remove();
      break;
    case 'error':
      fallback(event.message);
      break;
    default:
      display(event);
  }
}

const dimensions = () => ({ width: stage.clientWidth, height: stage.clientHeight });
function options(surface) {
  return {
    surface,
    assets,
    base: document.baseURI,
    ...dimensions(),
    visible: visible && !document.hidden,
    reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
    mobile: matchMedia('(pointer:coarse)').matches || navigator.hardwareConcurrency <= 4,
    dpr: devicePixelRatio,
  };
}
function syncVisibility() {
  send({ type: 'visibility', visible: visible && !document.hidden });
}
new ResizeObserver(() => send({ type: 'resize', ...dimensions() })).observe(stage);
if ('IntersectionObserver' in window)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncVisibility();
  }).observe(stage);
document.addEventListener('visibilitychange', syncVisibility);

function listen() {
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  for (const name of ['pointermove', 'pointerdown', 'pointerup', 'pointercancel', 'pointerleave']) {
    canvas.addEventListener(name, (e) => {
      if (name === 'pointerdown') {
        canvas.setPointerCapture(e.pointerId);
        document.getElementById('hintText')?.classList.add('faded');
      }
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left,
        y = e.clientY - rect.top;
      const { pointerId, pointerType, button, buttons, ctrlKey, metaKey, shiftKey } = e;
      send({
        type: 'pointer',
        name,
        values: {
          clientX: x,
          clientY: y,
          pageX: x,
          pageY: y,
          pointerId,
          pointerType,
          button,
          buttons,
          ctrlKey,
          metaKey,
          shiftKey,
        },
      });
    });
  }
}

let onMain = false;
async function fallback(reason) {
  if (onMain) {
    console.error(reason);
    showError('noRoom');
    return;
  }
  onMain = true;
  if (reason) console.warn('Using main-thread rendering', reason);
  if (worker) {
    worker.terminate();
    worker = undefined;
    // A transferred canvas cannot acquire a second context.
    const replacement = canvas.cloneNode(false);
    replacement.classList.remove('live');
    canvas.replaceWith(replacement);
    canvas = replacement;
    listen();
  }
  dispatch = () => {};
  try {
    const { connect } = await import('./scene/platform.js');
    dispatch = await connect(options(canvas), notify);
    send({ type: 'resize', ...dimensions() });
    syncVisibility();
    if (selected) send({ type: 'focus', id: selected });
  } catch (error) {
    console.error(error);
    clearTimeout(timeout);
    showError('noRoom');
  }
}

listen();
if (
  canvas.transferControlToOffscreen &&
  typeof Worker !== 'undefined' &&
  typeof OffscreenCanvas !== 'undefined'
) {
  try {
    const url =
      typeof LOCAL_WORKER === 'undefined'
        ? 'js/scene-worker.js'
        : URL.createObjectURL(new Blob([LOCAL_WORKER], { type: 'text/javascript' }));
    worker = new Worker(url);
    if (assets) URL.revokeObjectURL(url);
    worker.onmessage = ({ data }) => notify(data);
    worker.onerror = (e) => {
      e.preventDefault();
      fallback(e.message);
    };
    const surface = canvas.transferControlToOffscreen();
    worker.postMessage({ type: 'start', options: options(surface) }, [surface]);
    dispatch = (event) => worker.postMessage(event);
  } catch (error) {
    fallback(error);
  }
} else fallback();
