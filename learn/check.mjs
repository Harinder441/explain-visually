import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (flag) => { const i = process.argv.indexOf(flag); return i > 0 ? process.argv[i + 1] : null; };
const shots = arg('--shots');
const sizes = arg('--sizes');
const png = process.argv.includes('--png');
const bytes = process.argv.includes('--bytes');
const offline = process.argv.includes('--offline');
const stayOnline = process.argv.includes('--stay-online');
const expect = arg('--expect');
const offlineExec = arg('--offline-exec');
const walk = arg('--walk');
const browserArgs = arg('--browser-args');
const values = new Set([shots, sizes, expect, offlineExec, walk, browserArgs].filter(Boolean));
const files = process.argv.slice(2).filter((a) => !a.startsWith('--') && !values.has(a));
if (!files.length) { console.log('usage: node learn/check.mjs <page.html>… [--shots <dir>] [--sizes 1440x900,390x844,1440x900@2] [--png] [--bytes] [--walk <steps.mjs: export default async (page, { shots, tag, fail })>] [--browser-args "<chromium flags>"]\n       a --walk run changes what is visible: also run once without --walk at --sizes 1440x900,390x844\n       node learn/check.mjs --offline <http url to save from> [more urls to open offline] [--expect <selector>] [--offline-exec <shell cmd>] [--stay-online] [--shots <dir>] [--sizes 390x844]'); process.exit(1); }
let pw;
const PLUGIN = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
try { pw = await import('playwright'); } catch { console.error(`Playwright is missing. Run once: npm install --prefix "${PLUGIN}" && npx --prefix "${PLUGIN}" playwright install chromium`); process.exit(2); }

const roots = files.filter((f) => !/^https?:\/\//.test(f)).map((f) => path.dirname(path.resolve(f)) + path.sep);
const server = http.createServer((req, res) => {
  const f = path.resolve(decodeURIComponent(req.url.split('?')[0].split('#')[0]));
  if (!roots.some((r) => f.startsWith(r)) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return res.writeHead(404).end();
  const types = { '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2' };
  res.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'text/html', 'content-security-policy': 'sandbox allow-scripts allow-popups allow-forms allow-modals' });
  res.end(fs.readFileSync(f));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const port = server.address().port;
const browser = await pw.chromium.launch(browserArgs ? { args: browserArgs.split(' ') } : {});
let failed = 0;

// --offline: one browser context, so the service worker survives; save from the first url, cut the network, then open every url cold
if (offline) {
  const [, w, h] = /^(\d+)x(\d+)/.exec((sizes || '390x844').split(',')[0]);
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h } });
  const first = await ctx.newPage();
  const t0 = Date.now();
  await first.goto(files[0]);
  const saved = await first.evaluate(async (limit) => {
    const sw = navigator.serviceWorker, t = performance.now(), nap = (ms) => new Promise((r) => setTimeout(r, ms));
    if (!sw) return { ok: false, why: 'no service worker support' };
    while (!sw.controller) { if (performance.now() - t > limit) return { ok: false, why: 'no controller' }; await nap(250); }
    let last = null;
    while (performance.now() - t < limit) {
      const reply = await new Promise((res) => {
        const on = (ev) => { if (ev.data && ev.data.type === 'status') { sw.removeEventListener('message', on); res(ev.data); } };
        sw.addEventListener('message', on); sw.startMessages();
        sw.controller.postMessage({ type: 'status' });
        setTimeout(() => { sw.removeEventListener('message', on); res(null); }, 2000);
      });
      if (!reply) return { ok: true, why: 'controller present, worker sent no status reply' };
      last = reply;
      if (reply.have === reply.total) return { ok: true, ...reply };
      await nap(1000);
    }
    return { ok: false, why: 'timed out', ...last };
  }, 120000);
  console.log(`  saved: ${JSON.stringify(saved)} after ${Math.round((Date.now() - t0) / 1000)} s`);
  if (!saved.ok) failed++;
  await first.close();
  if (offlineExec) { (await import('node:child_process')).execSync(offlineExec, { stdio: 'inherit' }); console.log(`  ran: ${offlineExec}`); }
  // --stay-online: open the urls again under the saved worker with the network on (the reload path), console errors count
  if (!stayOnline) await ctx.setOffline(true);
  for (const [i, url] of files.entries()) {
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    if (stayOnline) page.on('console', (m) => m.type() === 'error' && errs.push(`console: ${m.text()}`));
    const t1 = Date.now();
    const res = await page.goto(url, { timeout: 15000 }).catch((e) => { errs.push(`navigation: ${e.message.split('\n')[0]}`); return null; });
    await page.waitForTimeout(1000);
    const text = (await page.textContent('body').catch(() => '')).trim();
    if (text.length < 40) errs.push('page looks blank');
    if (expect && !(await page.$(expect).catch(() => null))) errs.push(`no ${expect}`);
    const ctl = await page.evaluate(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller)).catch(() => false);
    if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, `offline-${i + 1}.jpg`), type: 'jpeg', quality: 70 }); }
    if (errs.length) failed++;
    console.log(`${errs.length ? 'FAIL' : 'ok  '} ${stayOnline ? 'online' : 'offline'} ${url} → ${page.url()} · ${Date.now() - t1} ms · controlled ${ctl} · via worker ${!!res?.fromServiceWorker()}${errs.length ? '\n  ' + errs.join('\n  ') : ''}`);
    await page.close();
  }
  await browser.close();
  server.close();
  process.exit(failed ? 1 : 0);
}

for (const file of files) {
  const remote = /^https?:\/\//.test(file);
  const abs = remote ? file : path.resolve(file);
  const name = remote ? 'live' : path.basename(abs, '.html');
  const errs = [];
  const out = { file, steps: 0, overflowPx: 0 };
  const http = remote ? file : `http://127.0.0.1:${port}${abs}`;
  const runs = sizes
    ? sizes.split(',').map((s) => { const [, w, h, d] = /^(\d+)x(\d+)(?:@(\d))?$/.exec(s); return [+w, +h, `w${w}${d ? `@${d}` : ''}`, http, +(d ?? 1)]; })
    : [[1440, 900, 'desk', 'file://' + abs, 1], [390, 844, 'phone', 'file://' + abs, 1]];
  for (const [w, h, tag, url, scale] of [...runs, [1440, 900, 'sandbox', http, 1]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
    page.on('pageerror', (e) => errs.push(`${tag}: ${e.message}`));
    const got = [];
    if (bytes) page.on('response', async (r) => { const b = await r.body().catch(() => null); if (b) got.push([b.length, r.url().replace(/^.*\//, '')]); });
    await page.goto(url);
    await page.waitForTimeout(500);
    if (bytes && tag !== 'sandbox') {
      await page.waitForTimeout(1500);
      const sum = got.reduce((n, [b]) => n + b, 0);
      const top = got.sort((a, b) => b[0] - a[0])[0] ?? [0, '-'];
      console.log(`  ${tag}: ${got.length} requests · ${Math.round(sum / 1024)} KB · largest ${top[1]} ${Math.round(top[0] / 1024)} KB`);
    }
    const text = (await page.textContent('body').catch(() => '')).trim();
    if (text.length < 40 && !(await page.$('svg, canvas, img, video'))) errs.push(`${tag}: page looks blank`);
    // --walk: a script of real key presses and checks, run on every size except the sandbox pass
    if (walk && tag !== 'sandbox') await (await import(path.resolve(walk))).default(page, { shots, tag, fail: (m) => errs.push(`${tag}: ${m}`) });
    const n = await page.evaluate(() => (typeof STEPS !== 'undefined' ? STEPS.length : 0)).catch(() => 0);
    out.steps = Math.max(out.steps, n);
    for (let k = 0; k < Math.max(n, 1); k++) {
      if (shots && tag !== 'sandbox' && (k === 0 || k === n - 1 || k === Math.floor(n / 2))) {
        fs.mkdirSync(shots, { recursive: true });
        await page.waitForTimeout(1800);
        await page.screenshot(png ? { path: path.join(shots, `${name}-${tag}-${k + 1}.png`), fullPage: true } : { path: path.join(shots, `${name}-${tag}-${k + 1}.jpg`), type: 'jpeg', quality: 70, fullPage: true });
      }
      if (k < n - 1) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(150); }
    }
    if (tag === 'phone' || w < 500) out.overflowPx = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await page.close();
  }
  if (out.overflowPx > 0) errs.push(`phone: ${out.overflowPx}px horizontal overflow`);
  if (errs.length) failed++;
  console.log(`${errs.length ? 'FAIL' : 'ok  '} ${file} · ${out.steps} steps${errs.length ? '\n  ' + errs.join('\n  ') : ''}`);
}
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
