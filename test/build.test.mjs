import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const LEARN = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'learn');

test('build.mjs lists every template in the gallery', () => {
  const out = execFileSync(process.execPath, [path.join(LEARN, 'build.mjs')], { encoding: 'utf8' });
  const files = fs.readdirSync(path.join(LEARN, 'templates')).filter((f) => f.endsWith('.html'));
  assert.match(out, new RegExp(`${files.length} templates`));
  const html = fs.readFileSync(path.join(LEARN, 'index.html'), 'utf8');
  const items = JSON.parse(html.match(/const ITEMS=(\[.*?\]);\n/)[1]);
  assert.deepEqual(items.map((i) => i.file).sort(), files.sort());
  for (const f of files) assert.ok(fs.existsSync(path.join(LEARN, 'thumbs', f.replace(/\.html$/, '.jpg'))), `thumb for ${f}`);
  assert.equal((html.match(/class="card"/g) || []).length, files.length);
  assert.match(html, /color-scheme:dark/);
});
