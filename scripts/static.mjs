import { readFileSync, writeFileSync } from 'node:fs';
import { translations, sections } from '../js/content.js';
const file = new URL('../index.html', import.meta.url);
const original = readFileSync(file, 'utf8');
let html = original.replace(
  /(<([a-z0-9]+) [^>]*data-i="(\w+)"[^>]*>)[\s\S]*?<\/\2>/g,
  (_, open, tag, key) => open + translations.en[key] + '</' + tag + '>',
);
for (const [id, markup] of Object.entries(sections('en'))) {
  const container = html.indexOf('id="' + id + '"');
  if (container < 0) throw Error('Missing container ' + id);
  const start = html.indexOf('>', container) + 1;
  const end = html.indexOf('<!-- end ' + id + ' -->', start);
  if (end < 0) throw Error('Missing end marker for ' + id);
  html = html.slice(0, start) + markup + html.slice(end);
}
if (process.argv.includes('--check')) {
  if (original !== html) throw Error('Refresh index.html with node scripts/static.mjs');
} else writeFileSync(file, html);
