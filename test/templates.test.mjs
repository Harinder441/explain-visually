import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TPL = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'learn', 'templates');
const JOBS = ['Follow it', 'Look inside', 'See the whole', 'Compare', 'Feel it', 'Fix my model', 'Choose', 'Prove it', 'Remember'];
const files = fs.readdirSync(TPL).filter((f) => f.endsWith('.html'));

test('there are templates', () => assert.ok(files.length >= 10));

for (const f of files) {
  test(`${f} follows the template contract`, () => {
    const html = fs.readFileSync(path.join(TPL, f), 'utf8');
    for (const name of ['form', 'job', 'use-for', 'concept', 'edit']) {
      assert.match(html, new RegExp(`<meta\\s+name="lesson:${name}"\\s+content="[^"]+"`), `lesson:${name}`);
    }
    const job = html.match(/<meta\s+name="lesson:job"\s+content="([^"]+)"/)[1];
    assert.ok(JOBS.includes(job), `unknown job ${job}`);
    assert.match(html, /const LESSON = \{/);
    assert.doesNotMatch(html, /<script[^>]+src=["']https?:/i, 'no CDN scripts');
    assert.doesNotMatch(html, /localStorage|sessionStorage/, 'storage throws in sandboxed viewers');
    assert.doesNotMatch(html, /\/(Users|home)\/[a-z]/i, 'no local paths');
  });
}
