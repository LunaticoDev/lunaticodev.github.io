import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { sections, translations } from '../js/content.js';

const html = readFileSync('index.html', 'utf8');
test('English and Spanish cover every text, accessible label and panel', () => {
  const keys = Array.from(html.matchAll(/data-i(?:-aria)?="(\w+)"/g), (m) => m[1]);
  for (const lang of ['en', 'es']) {
    const dictionary = translations[lang];
    for (const key of keys) assert.ok(dictionary[key], lang + ' ' + key);
    for (const id of ['about', 'skills', 'path', 'contact']) {
      for (const key of ['name', 'kind', 'title', 'text', 'link']) assert.ok(dictionary.info[id][key]);
      assert.ok(html.includes('id="' + id + '"'));
    }
    for (const [id, markup] of Object.entries(sections(lang))) {
      assert.ok(markup.length > 0, id);
      assert.doesNotMatch(markup, /undefined|\[object Object\]/);
    }
  }
  assert.notDeepEqual(sections('en'), sections('es'));
});
test('Static links and structured metadata are valid', () => {
  const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (url.startsWith('#')) assert.ok(ids.includes(url.slice(1)), url);
    else if (!url.includes(':')) assert.ok(existsSync(url), url);
  }
  const person = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(new URL(person.url).host, readFileSync('CNAME', 'utf8').trim());
});
test('Local model buffers and textures exist', () => {
  for (const file of readdirSync('models', { recursive: true })) {
    if (!/\.(gltf|json)$/.test(file)) continue;
    const model = JSON.parse(readFileSync(join('models', file), 'utf8'));
    for (const { uri } of [...(model.buffers ?? []), ...(model.images ?? [])]) {
      if (uri && !uri.startsWith('data:'))
        assert.ok(existsSync(join('models', dirname(file), uri)), file + ' ' + uri);
    }
  }
});
