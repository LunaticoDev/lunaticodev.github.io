import { translations as L, sections } from './content.js';
let lang;
try {
  lang = localStorage.getItem('lang') || '';
} catch (e) {}
if (lang !== 'en' && lang !== 'es')
  lang = (navigator.language || '').toLowerCase().startsWith('es') ? 'es' : 'en';
const listeners = [];
export const i18n = {
  get lang() {
    return lang;
  },
  t: (k) => L[lang][k] ?? L.en[k],
  on: (f) => listeners.push(f),
  set(l) {
    if (!['es', 'en'].includes(l) || l === lang) return;
    lang = l;
    try {
      localStorage.setItem('lang', l);
    } catch (e) {}
    apply();
    listeners.forEach((f) => f());
  },
};
function apply() {
  document.documentElement.lang = lang;
  document.title = i18n.t('docTitle');
  document.querySelectorAll('[data-i]').forEach((el) => (el.innerHTML = i18n.t(el.dataset.i)));
  document
    .querySelectorAll('[data-i-aria]')
    .forEach((el) => el.setAttribute('aria-label', i18n.t(el.dataset.iAria)));
  document
    .querySelectorAll('.lang button')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.l === lang)));
  for (const [id, html] of Object.entries(sections(lang))) document.getElementById(id).innerHTML = html;
  document.querySelector('meta[name=description]').content =
    lang === 'es'
      ? 'Alexis Sánchez Leal, arquitecto RPA y desarrollador UiPath en Madrid con más de 7 años de experiencia. Portfolio 3D en inglés y español.'
      : originalDescription;
}
const originalDescription = document.querySelector('meta[name=description]').content;
apply();
document.querySelectorAll('.lang').forEach((g) =>
  g.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-l]');
    if (b) i18n.set(b.dataset.l);
  }),
);
