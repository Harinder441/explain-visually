import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const LEARN = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'learn');
const run = (...args) => spawnSync(process.execPath, [path.join(LEARN, 'check.mjs'), ...args], { encoding: 'utf8' });

test('check.mjs passes a good template', () => {
  const r = run(path.join(LEARN, 'templates', 'recall.html'));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /^ok /m);
});

test('check.mjs fails a page that throws and one that overflows on a phone', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ev-check-'));
  const bad = path.join(dir, 'bad.html');
  fs.writeFileSync(bad, '<!doctype html><body><p>' + 'words '.repeat(20) + '</p><script>null.x</script></body>');
  const wide = path.join(dir, 'wide.html');
  fs.writeFileSync(wide, '<!doctype html><meta name="viewport" content="width=device-width"><body><div style="width:900px">' + 'words '.repeat(20) + '</div></body>');
  const r = run(bad, wide);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /FAIL .*bad\.html/);
  assert.match(r.stdout, /FAIL .*wide\.html[\s\S]*horizontal overflow/);
});
