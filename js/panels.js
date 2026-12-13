import { i18n } from './i18n.js';
export function createPanels(stage, send) {
  const info = {};
  const dots = { about: '#f1d6b0', skills: '#5ee7ff', path: '#4f9a33', contact: '#ff5a36' };

  const nav = document.getElementById('props');
  nav.innerHTML =
    Object.keys(dots)
      .map(
        (id) =>
          `<button data-id="${id}" aria-pressed="false"><span class="dot" style="--c:${dots[id]}"></span><span class="lbl"></span></button>`,
      )
      .join('') + '<button class="reset" data-id=""><span class="lbl"></span></button>';
  const panel = document.getElementById('panel'),
    tip = document.getElementById('tip'),
    closeBtn = document.getElementById('close');

  let current = '',
    lastTrigger = null;
  function fillPanel(id) {
    const o = info[id];
    document.getElementById('pk').textContent = o.kind;
    document.getElementById('ph').textContent = o.title;
    document.getElementById('pt').textContent = o.text;
    const l = document.getElementById('pl');
    l.textContent = o.link + ' ↓';
    l.href = '#' + id;
  }

  function applyLang() {
    const T = i18n.t('info');
    Object.assign(info, T);
    nav
      .querySelectorAll('button')
      .forEach(
        (b) =>
          (b.querySelector('.lbl').textContent = b.dataset.id
            ? info[b.dataset.id].kind
            : i18n.t('whole')),
      );
    if (current) fillPanel(current);
    tip.style.opacity = 0;
  }
  applyLang();
  i18n.on(applyLang);
  // on phones the card sits just above the buttons, which wrap to one or two rows depending on the language
  new ResizeObserver(() => stage.style.setProperty('--nav-h', nav.offsetHeight + 'px')).observe(nav);

  function focus(id, fromNav = false) {
    current = id;
    send({ type: 'focus', id });
    nav
      .querySelectorAll('button[data-id]')
      .forEach((b) => b.setAttribute('aria-pressed', String(!!id && b.dataset.id === id)));
    if (!id) {
      panel.classList.remove('open');

      if (fromNav && lastTrigger) {
        lastTrigger.focus();
        lastTrigger = null;
      }
      return;
    }
    const o = info[id];
    fillPanel(id);
    panel.classList.add('open');
    if (fromNav) closeBtn.focus();
  }
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    lastTrigger = b.dataset.id ? b : lastTrigger;
    focus(b.dataset.id, true);
  });
  closeBtn.addEventListener('click', () => focus('', true));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && current) focus('', true);
  });

  const flash = document.createElement('div');
  flash.className = 'flash';
  stage.insertBefore(flash, stage.querySelector('canvas').nextSibling);

  return function display(event) {
    const { type, id, x, y } = event;
    if (type === 'select') focus(id);
    if (type === 'thunder') thunder();
    if (type === 'flash') flash.style.opacity = event.opacity;
    if (type === 'hover') {
      stage.querySelector('canvas').classList.toggle('hot', !!id);
      if (!id) {
        tip.style.opacity = 0;
        return;
      }
      tip.textContent =
        id === 'mega'
          ? i18n.t('mega')
          : id === 'tv'
            ? i18n.t('tvTip')
            : info[id].name + ' · ' + info[id].kind;
      tip.style.left = x + 'px';
      tip.style.top = y + 'px';
      tip.style.opacity = 1;
    }
  };
}
function thunder() {
  try {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    const ac = new A(),
      len = ac.sampleRate * 3,
      buf = ac.createBuffer(1, len, ac.sampleRate),
      d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.04 * w) / 1.04;
      d[i] = last * 3.2;
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    const gn = ac.createGain();
    const t = ac.currentTime + 0.22;
    gn.gain.setValueAtTime(0, ac.currentTime);
    gn.gain.linearRampToValueAtTime(0.22, t + 0.05);
    gn.gain.exponentialRampToValueAtTime(0.07, t + 0.6);
    gn.gain.exponentialRampToValueAtTime(0.001, t + 2.7);
    lp.frequency.setValueAtTime(1800, t);
    lp.frequency.exponentialRampToValueAtTime(240, t + 1.2);
    src.connect(lp).connect(gn).connect(ac.destination);
    src.start(ac.currentTime);
    src.stop(ac.currentTime + 3);
    src.onended = () => ac.close();
  } catch (e) {}
}
