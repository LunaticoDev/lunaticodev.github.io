import { connect } from './scene/platform.js';

let receiver;
self.onmessage = ({ data }) => {
  if (data.type === 'start') {
    if (typeof requestAnimationFrame !== 'function' || typeof createImageBitmap !== 'function') {
      self.postMessage({ type: 'error', message: 'Worker rendering is unavailable' });
      return;
    }
    if (!data.options.assets && self.fonts) {
      for (const [family, file, weight] of [
        ['Fredoka', 'fredoka', '300 700'],
        ['Nunito Sans', 'nunito-sans', '200 1000'],
      ]) {
        const url = new URL('assets/' + file + '.woff2', data.options.base);
        self.fonts.add(new FontFace(family, 'url("' + url + '")', { weight }));
      }
    }
    receiver = connect(data.options, (event) => self.postMessage(event));
    receiver.catch((error) => self.postMessage({ type: 'error', message: String(error) }));
  } else receiver.then((receive) => receive(data));
};
