// The same scene runs in a worker or directly on browsers without transferable canvases.
export const host = {};
export const emit = (event) => host.notify(event);
export const textureCanvas = () =>
  typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas');

// OrbitControls needs CSS dimensions and pointer events. The page owns pointer capture.
class SceneInput extends EventTarget {
  style = {};
  get clientWidth() {
    return host.width;
  }
  get clientHeight() {
    return host.height;
  }
  getRootNode() {
    return this;
  }
  setPointerCapture() {}
  releasePointerCapture() {}
}
export const input = new SceneInput();

export async function connect(options, notify) {
  Object.assign(host, options, { notify });
  const scene = await import('./animations.js');
  scene.prepare().catch((error) => notify({ type: 'error', message: String(error) }));
  return scene.receive;
}
