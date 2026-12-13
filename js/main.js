import { i18n } from './i18n.js';
import './navigation.js';

const msg = document.getElementById('msg');
function unavailable() {
  msg.removeAttribute('data-i');
  msg.textContent = i18n.t('noRoom');
}
async function startScene() {
  const timeout = setTimeout(unavailable, 15000);
  try {
    const { ready } = await import('./scene/animations.js');
    await ready;
  } catch (error) {
    unavailable();
    i18n.on(unavailable);
    console.error(error);
  } finally {
    clearTimeout(timeout);
  }
}
startScene();
