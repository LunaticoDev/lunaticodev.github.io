import { i18n } from './i18n.js';
const copy = document.getElementById('copy'),
  copyLbl = copy.querySelector('span');
let copyT = 0;
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(document.getElementById('email').textContent);
    copyLbl.textContent = i18n.t('copied');
    copy.classList.add('copied');
  } catch (e) {
    copyLbl.textContent = i18n.t('copyFail');
  }
  clearTimeout(copyT);
  copyT = setTimeout(() => {
    copyLbl.textContent = i18n.t('copy');
    copy.classList.remove('copied');
  }, 2200);
});
// sticky navigation bar + reading progress + active section highlighting
const stageEl = document.getElementById('top'),
  stickyNav = document.getElementById('stickyNav'),
  scrollProg = document.getElementById('scrollProg');
const syncProg = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  scrollProg.style.width = (max > 0 ? Math.min(100, (scrollY / max) * 100) : 0).toFixed(2) + '%';
};
addEventListener('scroll', syncProg, { passive: true });
addEventListener('resize', syncProg, { passive: true });
syncProg();
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    stickyNav.inert = entry.isIntersecting;
    stickyNav.classList.toggle('visible', !entry.isIntersecting);
  }).observe(stageEl);
  const navLinks = [...stickyNav.querySelectorAll('a[data-sec]')];
  const active = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting)
          for (const link of navLinks)
            link.setAttribute('aria-current', String(link.dataset.sec === entry.target.id));
    },
    { rootMargin: '-35% 0px -55% 0px' },
  );
  for (const link of navLinks) active.observe(document.getElementById(link.dataset.sec));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const reveal = () => {
      ro.disconnect();
      const revEls = document.querySelectorAll('.stack-card,.xp>li,.edu article,.facts li');
      revEls.forEach((el) => el.classList.add('reveal'));
      revEls.forEach((el) => ro.observe(el));
    };
    const ro = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            ro.unobserve(en.target);
          }
        });
      },
      { threshold: 0.06 },
    );
    reveal();
    i18n.on(reveal);
  }
}
i18n.on(syncProg);
