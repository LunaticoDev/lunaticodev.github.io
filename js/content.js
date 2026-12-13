import en from '../data/en.js';
import es from '../data/es.js';
import { stack, xp, edu } from '../data/profile.js';
export const translations = { en, es };
export function sections(lang) {
  const content = {};
  const t = (k) => translations[lang][k];
  const tr = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v[lang] : v);
  content.facts = [
    ['7+', t('fact1')],
    ['3', t('fact2')],
    ['Madrid', t('fact3')],
  ]
    .map(([n, t]) => `<li><strong>${n}</strong><span>${t}</span></li>`)
    .join('');
  content.stackGrid = stack
    .map(
      (s) =>
        `<article class="stack-card" style="--c:${s.c}"><div class="stack-hd"><span class="stack-ico">${s.icon}</span><h3>${tr(s.t)}</h3></div><p class="stack-note">${tr(s.d)}</p><ul class="chips">${s.items.map((it) => `<li>${tr(it)}</li>`).join('')}</ul></article>`,
    )
    .join('');
  content.time = xp
    .map((j) => {
      const isCur = j.roles.some((r) => r.now);
      return `<li${isCur ? ' class="current"' : ''} style="--c:${j.c}"><h3 class="co">${j.co}</h3>${j.at ? `<p class="at">${tr(j.at)}</p>` : ''}${j.roles
        .map((r) => {
          const l = tr(r.l),
            tg = tr(r.tags) || [];
          return `<div class="role"><div class="hd"><h4>${r.t}</h4><span class="when${r.now ? ' now' : ''}">${tr(r.y)}</span></div><ul${l.length > 4 ? ' class="many"' : ''}>${l.map((x) => `<li>${x}</li>`).join('')}</ul>${tg.length ? `<ul class="tags">${tg.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`;
        })
        .join('')}</li>`;
    })
    .join('');
  content.edu = edu
    .map(
      (e) =>
        `<article style="--c:${e.c}"><div class="edu-top"><span class="edu-ico">${e.icon}</span><span class="when${e.now ? ' now' : ''}">${tr(e.y)}</span></div><h3>${tr(e.t)} <span class="vh">(</span><small>${e.k}</small><span class="vh">)</span></h3><p class="at">${e.at}</p><p>${tr(e.d)}</p></article>`,
    )
    .join('');
  return content;
}
