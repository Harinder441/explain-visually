import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const TPL = path.join(ROOT, 'templates');
const THUMBS = path.join(ROOT, 'thumbs');
const JOBS = ['Follow it', 'Look inside', 'See the whole', 'Compare', 'Feel it', 'Fix my model', 'Choose', 'Prove it', 'Remember'];
const COLORS = ['#7aa2f7', '#bb9af7', '#7dcfff', '#e0af68', '#9ece6a', '#f7768e', '#ff9ecd', '#c0caf5', '#e0af68'];

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const meta = (html, name) => html.match(new RegExp(`<meta\\s+name="lesson:${name}"\\s+content="([^"]*)"`, 'i'))?.[1] ?? '';

const files = fs.readdirSync(TPL).filter((f) => f.endsWith('.html')).sort();
const items = files.map((f) => {
  const html = fs.readFileSync(path.join(TPL, f), 'utf8');
  const item = { id: f.replace(/\.html$/, ''), file: f, form: meta(html, 'form'), job: meta(html, 'job'), use: meta(html, 'use-for'), concept: meta(html, 'concept'), edit: meta(html, 'edit') };
  if (!item.form || !JOBS.includes(item.job)) console.warn(`warn: ${f} is missing lesson:form or has an unknown lesson:job "${item.job}"`);
  return item;
}).sort((a, b) => JOBS.indexOf(a.job) - JOBS.indexOf(b.job) || a.form.localeCompare(b.form));

if (process.argv.includes('--thumbs')) {
  let pw;
  try { pw = await import('playwright'); } catch { console.error(`Playwright is missing. Run once: npm install --prefix "${path.dirname(ROOT)}" && npx --prefix "${path.dirname(ROOT)}" playwright install chromium`); process.exit(2); }
  fs.mkdirSync(THUMBS, { recursive: true });
  const browser = await pw.chromium.launch();
  for (const it of items) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto('file://' + path.join(TPL, it.file));
    await page.waitForTimeout(500);
    const steps = await page.evaluate(() => (typeof STEPS !== 'undefined' ? STEPS.length : 0)).catch(() => 0);
    for (let k = 1; k < Math.ceil(steps * 0.6); k++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(250); }
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(THUMBS, it.id + '.jpg'), type: 'jpeg', quality: 75, clip: { x: 130, y: 170, width: 1180, height: 730 } });
    await page.close();
  }
  await browser.close();
}

const color = (job) => COLORS[Math.max(0, JOBS.indexOf(job))];
const REPO = 'Harinder441/explain-visually';
const card = (it) => `<button class="card" data-id="${esc(it.id)}" data-job="${esc(it.job)}" style="--c:${color(it.job)}">
<div class="thumb" style="background-image:url('thumbs/${esc(it.id)}.jpg')"></div>
<div class="meta"><div class="row"><span class="tn">${esc(it.form)}</span><i class="job">${esc(it.job)}</i></div>
<div class="cn">${esc(it.concept)}</div><div class="use"><b>Use for</b> ${esc(it.use)}</div></div></button>`;
const used = JOBS.filter((j) => items.some((it) => it.job === j));
const FLOW = [
  ['You ask', `<div class="sys">Claude Code · ~/code/dashboard</div><div class="bubble">explain visually why my dashboard loads faster with Promise.all</div>
<div class="sys">● Skill matched: <b>explain-visually</b> (plugin) · trigger "explain visually"</div><div class="sys">Its first rule: get the facts right before drawing anything.</div>`],
  ['Facts first', `<div class="sys">It reads your code and the docs first. Every claim gets a label.</div>
<div class="fact"><i class="lb c">code-inferred</i><span><code>loadDashboard()</code> awaits <code>getUser</code>, <code>getPosts</code> and <code>getWeather</code> one after another.</span></div>
<div class="fact"><i class="lb r">from docs</i><span><code>Promise.all</code> waits for all of them at once and rejects as soon as one rejects (MDN).</span></div>
<div class="fact"><i class="lb u">your model</i><span>"Promise.all makes the calls faster." The lesson sharpens it: each call takes as long as before; only the waiting overlaps.</span></div>`],
  ['Pick the form', `<div class="sys">"X vs Y" → the job is <b>Compare</b>. Two forms do that job; tap one.</div><div class="pick" id="pick"></div><div class="why" id="why"></div>`],
  ['Copy, edit LESSON', `<div class="sys">cp learn/templates/split.html → <code>./2026-12-12-learn-promise-all.html</code>, then it rewrites only <code>const LESSON</code>. The drawing code stays as it is.</div>
<pre class="diff"><span class="dim">const LESSON = {</span>
<span class="del">-  title: 'Three API calls. Why does one version take twice as long?',</span>
<span class="add">+  title: 'Your dashboard: three calls, one wait or three?',</span>
<span class="del">-  code: ['const shop  = await getShop();', …],</span>
<span class="add">+  code: ['const user  = await getUser();', 'const posts = await getPosts();', 'const wx = await getWeather();'],</span>
<span class="del">-  bars: [{ label: 'getShop', start: 0, dur: 300 }, …],</span>
<span class="add">+  bars: [{ label: 'getUser', start: 0, dur: 300 }, { label: 'getPosts', start: 300, dur: 500 }, …],  <span class="dim">// ≈ illustrative times</span></span>
<span class="dim">};</span></pre>`],
  ['Check', `<div class="sys">The page must pass before you see it.</div><div class="term" id="term"></div><div class="row" style="justify-content:flex-start;margin-top:10px"><button class="btn" id="rerun">Run again</button></div>`],
  ['The lesson', `<div class="sys">One self-contained HTML file with a stepper and a recall card. Below is the Split race form with its own sample; your copy shows your three calls.</div>
<div class="embed"><iframe title="Split race lesson" src="templates/split.html" loading="lazy"></iframe></div><a class="lnk" href="templates/split.html" target="_blank" rel="noopener">Open it full size ↗</a>`],
];
const PICK = { split: ['Split race', 'Two approaches to the same job on one stage and one clock.', 'Chosen: "await one by one" vs "Promise.all" is the same three calls on one timeline.'],
  transform: ['Transform', 'One structure changing shape under two operations.', 'Not this time: nothing changes shape here; the question is about time.'] };
const TERM = ['$ node learn/check.mjs 2026-12-12-learn-promise-all.html --shots shots/', '  1440 × 900 … rendered, 0 page errors', '  390 × 844  … rendered, 0 page errors, overflow 0 px', '  sandboxed frame … not blank', 'ok   2026-12-12-learn-promise-all.html · 6 steps'];
const CMDS = [['Add the marketplace', `/plugin marketplace add ${REPO}`], ['Install the plugin', '/plugin install explain-visually@explain-visually'], ['Then ask', 'explain visually how DNS finds example.com']];

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>explain-visually · a Claude Code plugin</title>
<meta name="description" content="${items.length} visual lesson forms for Claude Code: ask it to explain something visually and get a one-file lesson page.">
<style>
:root{color-scheme:dark;--bg:#0f1115;--s1:#151922;--s2:#1b202b;--bd:#2a3142;--tx:#e8eaf0;--tx2:#b4bccd;--mu:#7f889c;--ac:#7aa2f7;--ok:#9ece6a;--amb:#e0af68}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,system-ui,sans-serif}
a{color:inherit;text-decoration:none}button{font:inherit;color:inherit;cursor:pointer}code,pre{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.9em}
.nav{display:flex;align-items:center;gap:14px;padding:12px 24px;border-bottom:1px solid var(--bd);background:#11141b;flex-wrap:wrap;position:sticky;top:0;z-index:5}
.logo{font-weight:700;display:flex;gap:8px;align-items:center}.logo i{width:22px;height:22px;border-radius:6px;background:conic-gradient(#7aa2f7,#bb9af7,#9ece6a,#e0af68,#7aa2f7)}
.logo small{font-weight:400;color:var(--mu);font-size:12px}
.tabs{display:flex;gap:4px;margin-left:auto;flex-wrap:wrap}.tabs button{background:none;border:1px solid transparent;border-radius:99px;padding:5px 12px;font-size:13.5px;color:var(--tx2)}
.tabs button.on{border-color:var(--bd);background:var(--s2);color:var(--tx)}
.inst{background:var(--ac);color:#0b0d11;border:0;border-radius:99px;padding:6px 14px;font-weight:600;font-size:13.5px}
.gh{font-size:13.5px;color:var(--tx2);border:1px solid var(--bd);border-radius:99px;padding:5px 12px}
.page{max-width:1240px;margin:0 auto;padding:32px 24px 70px}.hidden{display:none!important}
.kicker{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--ac);font-weight:600}
h1{font-size:30px;margin:8px 0 6px;letter-spacing:-.01em}.lede{color:var(--tx2);margin:0 0 22px;max-width:760px}
.jobs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 24px}
.jobs button{font-size:13px;padding:5px 12px;border-radius:99px;border:1px solid var(--bd);background:none;color:var(--tx2)}
.jobs button.on{background:var(--ac);border-color:var(--ac);color:#0b0d11;font-weight:600}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.card{display:block;width:100%;padding:0;text-align:left;background:var(--s1);border:1px solid var(--bd);border-radius:16px;overflow:hidden;transition:transform .2s,border-color .2s}
.card:hover,.card:focus-visible{transform:translateY(-3px);border-color:var(--c);outline:none}
.thumb{aspect-ratio:16/10;background:#0b0d11 center top/cover no-repeat;border-bottom:1px solid var(--bd)}
.meta{padding:14px 16px 16px}.row{display:flex;justify-content:space-between;gap:8px;align-items:center}
.tn{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--c);font-weight:700}
.job{font-style:normal;font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#0b0d11;background:var(--c);padding:1px 8px;border-radius:99px;white-space:nowrap}
.cn{font-size:16.5px;font-weight:650;margin:4px 0 6px;line-height:1.35}.use{color:var(--tx2);font-size:13.5px}.use b{color:var(--tx);font-weight:600}
.foot{color:var(--mu);font-size:13px;margin-top:30px}
.scrim{position:fixed;inset:0;background:rgb(5 6 9 / .72);z-index:40;display:flex;justify-content:flex-end}
.drawer{width:min(640px,100%);height:100%;overflow:auto;background:#12151c;border-left:1px solid var(--bd);padding:20px}
.drawer h2{margin:6px 0 4px;font-size:21px;line-height:1.3}.x{float:right;background:var(--s2);border:1px solid var(--bd);border-radius:8px;padding:3px 10px}
.seg{display:inline-flex;border:1px solid var(--bd);border-radius:99px;overflow:hidden}.seg button{background:none;border:0;padding:4px 12px;font-size:12.5px;color:var(--tx2)}.seg button.on{background:var(--s2);color:var(--tx)}
.frame{margin:12px 0;border:1px solid var(--bd);border-radius:12px;background:#0b0d11;overflow:hidden;position:relative}
.frame iframe{border:0;transform-origin:0 0;position:absolute;left:0;top:0;background:#0f1115}
.frame.phone{width:250px;margin-left:auto;margin-right:auto}
dl{display:grid;grid-template-columns:90px minmax(0,1fr);gap:6px 12px;font-size:13.5px;margin:14px 0}dt{color:var(--mu)}dd{margin:0;color:var(--tx2);overflow-wrap:anywhere}
.btn{background:var(--s2);border:1px solid var(--bd);border-radius:9px;padding:6px 12px;font-size:13.5px;display:inline-block}.btn.go{background:var(--ac);border-color:var(--ac);color:#0b0d11;font-weight:600}
.note{font-size:12.5px;color:var(--mu)}
.flowsteps{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 14px}.flowsteps button{background:none;border:1px solid var(--bd);border-radius:99px;padding:4px 11px;font-size:13px;color:var(--tx2)}
.flowsteps button.on{border-color:var(--ac);color:var(--tx);background:rgb(122 162 247 / .12)}.flowsteps button.done{color:var(--ok)}
.stage{background:var(--s1);border:1px solid var(--bd);border-radius:14px;padding:18px 20px;min-height:220px;font-size:15px;max-width:820px}
.stage q{color:var(--tx);background:#232a38;border-radius:10px;padding:2px 8px}.lnk{color:var(--ac);font-weight:600}
.lb{font-style:normal;font-size:11px;font-weight:700;text-transform:uppercase;padding:1px 7px;border-radius:99px}.lb.r{background:rgb(158 206 106 / .16);color:var(--ok)}.lb.c{background:rgb(122 162 247 / .16);color:var(--ac)}.lb.u{background:rgb(224 175 104 / .16);color:var(--amb)}
.sys{font-size:14px;color:var(--mu);margin:8px 0}.sys b{color:var(--tx)}.bubble{background:#232a38;border-radius:12px 12px 12px 3px;padding:10px 13px;max-width:560px;margin:6px 0}
.fact{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px dashed var(--bd);font-size:14.5px}.fact:last-child{border:0}.fact .lb{white-space:nowrap;margin-top:2px}
.pick{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}.pick button{background:var(--s2);border:1px solid var(--bd);border-radius:12px;padding:10px 12px;text-align:left}
.pick button.on{border-color:var(--ok);box-shadow:0 0 0 1px var(--ok) inset}.pick b{display:block}.pick span{font-size:13px;color:var(--tx2)}.why{margin-top:10px;font-size:14px;color:var(--tx2)}
pre.diff{background:#0b0d11;border:1px solid var(--bd);border-radius:10px;padding:10px 12px;font-size:12.5px;overflow-x:auto;line-height:1.55;margin:8px 0 0}.add{color:var(--ok)}.del{color:#f7768e}.dim{color:var(--mu)}
.term{background:#07080b;border:1px solid var(--bd);border-radius:10px;padding:10px 12px;font:12.5px/1.6 ui-monospace,Menlo,monospace;min-height:120px;white-space:pre-wrap;overflow-wrap:anywhere}
.embed{position:relative;border:1px solid var(--bd);border-radius:10px;overflow:hidden;height:420px;margin:8px 0}.embed iframe{border:0;width:100%;height:100%}
.nextbar{display:flex;justify-content:space-between;margin-top:14px;gap:8px;max-width:820px}
.cmd{display:flex;gap:8px;align-items:stretch;margin:6px 0 14px;max-width:820px}.cmd pre{flex:1;min-width:0;margin:0;background:#0b0d11;border:1px solid var(--bd);border-radius:9px;padding:10px 12px;white-space:pre-wrap;overflow-wrap:anywhere;user-select:all}
.box{background:var(--s1);border:1px solid var(--bd);border-radius:14px;padding:14px 18px;max-width:820px;margin-top:18px}.box h3{margin:0 0 8px;font-size:15px}.box ul{margin:0;padding-left:18px;color:var(--tx2);font-size:14px}.box li{margin:4px 0}
.toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:#232a38;border:1px solid var(--bd);border-radius:10px;padding:8px 14px;font-size:13px;z-index:60;opacity:0;transition:opacity .2s;pointer-events:none}.toast.on{opacity:1}
@media (max-width:1100px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:700px){.nav{padding:10px 14px}.tabs{margin-left:0}.gh,.inst{display:none}.page{padding:20px 14px 60px}h1{font-size:24px}.grid{grid-template-columns:1fr}.stage{padding:14px;font-size:14.5px}.pick{grid-template-columns:1fr}.embed{height:520px}}
</style></head><body>
<nav class="nav"><a class="logo" href="#"><i></i>explain-visually <small>Claude Code plugin · MIT</small></a>
<div class="tabs" id="tabs"><button class="on" data-t="gallery">Gallery</button><button data-t="how">How it works</button><button data-t="install">Install</button></div>
<a class="gh" href="https://github.com/${REPO}" target="_blank" rel="noopener">GitHub ↗</a><button class="inst" id="instBtn">Install</button></nav>

<main class="page" id="p-gallery">
<div class="kicker">${items.length} visual forms · each one a finished lesson</div>
<h1>Pick the picture by the job your head has to do</h1>
<p class="lede">Ask Claude "explain X visually". It picks one of these forms, copies it and swaps in your facts. Click a form to preview it.</p>
<div class="jobs" id="jobs"><button class="on" data-j="">All ${items.length}</button>${used.map((j) => `<button data-j="${esc(j)}">${esc(j)} · ${items.filter((it) => it.job === j).length}</button>`).join('')}</div>
<div class="grid" id="grid">${items.map(card).join('\n')}</div>
<div class="foot">Every lesson here is a sample on a public topic; the PM review is about a made-up app. Generated by learn/build.mjs from the &lt;meta name="lesson:*"&gt; tags.</div>
</main>

<main class="page hidden" id="p-how">
<div class="kicker">One lesson, start to finish</div>
<h1>"Why is Promise.all faster?"</h1>
<p class="lede">What the plugin does when you ask, in six steps. Your lessons stay on your machine.</p>
<div class="flowsteps" id="fsteps"></div>
<div class="stage" id="stage"></div>
<div class="nextbar"><button class="btn" id="fback">← Back</button><button class="btn go" id="fnext">Next →</button></div>
</main>

<main class="page hidden" id="p-install">
<div class="kicker">Install</div>
<h1>Two lines in Claude Code</h1>
<p class="lede">Needs Claude Code and Node 20+. The checker uses Playwright's Chromium; it prints the one install line if it is missing.</p>
${CMDS.map(([t, c], i) => `<div class="note">${i + 1}. ${t}</div><div class="cmd"><pre>${esc(c)}</pre><button class="btn" data-c="${i}">Copy</button></div>`).join('')}
<div class="box"><h3>What lands in your setup</h3><ul>
<li><code>skills/explain-visually/SKILL.md</code>: picks the form by job and writes the lesson the house way (key line first, a real example, a recall card).</li>
<li><code>learn/templates/*.html</code>: ${items.length} self-contained forms, no CDN.</li>
<li><code>learn/check.mjs</code>: renders a page at 1440 and 390 px; fails on page errors, a blank page or phone overflow.</li>
<li><code>learn/build.mjs</code>: rebuilds this gallery when you add your own form.</li></ul></div>
</main>

<div class="scrim hidden" id="scrim"><div class="drawer" id="drawer" role="dialog" aria-modal="true"></div></div>
<div class="toast" id="toast"></div>
<script>
const ITEMS=${JSON.stringify(items.map(({ id, file, form, job, use, concept, edit }) => ({ id, file, form, job, use, concept, edit, c: color(job) }))).replace(/</g, '\\u003c')};
const FLOW=${JSON.stringify(FLOW).replace(/<\//g, '<\\/')};
const CMDS=${JSON.stringify(CMDS)};
const PICK=${JSON.stringify(PICK)};
const TERM=${JSON.stringify(TERM)};
const $=(s)=>document.querySelector(s);
const esc=(s)=>String(s).replace(/[&<>"]/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),1600)}
function copy(t){try{navigator.clipboard.writeText(t).then(()=>toast('Copied'),()=>toast('Copy is blocked here; select the line instead'))}catch(e){toast('Copy is blocked here; select the line instead')}}
function tab(t){document.querySelectorAll('#tabs button').forEach((b)=>b.classList.toggle('on',b.dataset.t===t));['gallery','how','install'].forEach((p)=>$('#p-'+p).classList.toggle('hidden',p!==t));scrollTo(0,0)}
$('#tabs').onclick=(e)=>{const b=e.target.closest('button');if(b)tab(b.dataset.t)};
$('#instBtn').onclick=()=>tab('install');
$('#jobs').onclick=(e)=>{const b=e.target.closest('button');if(!b)return;document.querySelectorAll('#jobs button').forEach((x)=>x.classList.toggle('on',x===b));
document.querySelectorAll('.card').forEach((c)=>c.style.display=!b.dataset.j||c.dataset.job===b.dataset.j?'':'none')};
let cur=null,width='desk';
function frame(){const f=$('#frame');if(!f)return;const [w,h]=width==='desk'?[1440,900]:[390,844];const box=f.clientWidth;const k=box/w;f.style.height=Math.round(h*k)+'px';const i=f.querySelector('iframe');i.style.width=w+'px';i.style.height=h+'px';i.style.transform='scale('+k+')'}
function drawForm(){const f=cur;
$('#drawer').innerHTML='<button class="x" id="dx">Close ✕</button><span class="tn" style="--c:'+f.c+'">'+esc(f.form)+' · '+esc(f.job)+'</span><h2>'+esc(f.concept)+'</h2>'+
'<div class="row" style="margin-top:10px"><span class="note">Live preview at</span><div class="seg" id="wseg"><button data-w="desk" class="'+(width==='desk'?'on':'')+'">1440</button><button data-w="phone" class="'+(width==='phone'?'on':'')+'">390</button></div></div>'+
'<div class="frame '+width+'" id="frame"><iframe title="'+esc(f.form)+' preview" src="templates/'+encodeURIComponent(f.file)+'" loading="lazy"></iframe></div>'+
'<dl><dt>Use for</dt><dd>'+esc(f.use)+'</dd><dt>You edit</dt><dd><code>'+esc(f.edit)+'</code></dd><dt>Ask it</dt><dd>"explain visually '+esc(f.concept.split(':')[0].toLowerCase())+'"</dd><dt>File</dt><dd><code>learn/templates/'+esc(f.file)+'</code></dd></dl>'+
'<div class="row" style="justify-content:flex-start;gap:8px;flex-wrap:wrap"><a class="btn go" href="templates/'+encodeURIComponent(f.file)+'" target="_blank" rel="noopener">Open the lesson ↗</a><button class="btn" id="dcopy">Copy the prompt</button></div>';
$('#dx').onclick=closeForm;$('#dcopy').onclick=()=>copy('explain visually '+f.concept);
$('#wseg').onclick=(e)=>{const b=e.target.closest('button');if(b){width=b.dataset.w;drawForm()}};frame()}
function openForm(id){cur=ITEMS.find((f)=>f.id===id);width='desk';$('#scrim').classList.remove('hidden');drawForm();$('#dx').focus()}
function closeForm(){$('#scrim').classList.add('hidden');$('#drawer').innerHTML=''}
$('#grid').onclick=(e)=>{const b=e.target.closest('.card');if(b)openForm(b.dataset.id)};
$('#scrim').onclick=(e)=>{if(e.target.id==='scrim')closeForm()};
addEventListener('keydown',(e)=>{if(e.key==='Escape'&&!$('#scrim').classList.contains('hidden'))closeForm()});
addEventListener('resize',frame);
let fs=0;
function drawFlow(){$('#fsteps').innerHTML=FLOW.map(([t],i)=>'<button data-f="'+i+'" class="'+(i===fs?'on':i<fs?'done':'')+'">'+(i<fs?'✓ ':'')+(i+1)+'. '+t+'</button>').join('');
$('#stage').innerHTML=FLOW[fs][1];$('#fback').disabled=fs===0;$('#fnext').textContent=fs===FLOW.length-1?'Start over ↺':'Next →';
if(fs===2)drawPick();if(fs===4){playTerm();$('#rerun').onclick=playTerm}}
let picked='split',tt=null;
function drawPick(){$('#pick').innerHTML=Object.entries(PICK).map(([k,v])=>'<button data-p="'+k+'" class="'+(k===picked?'on':'')+'"><b>'+v[0]+'</b><span>'+v[1]+'</span></button>').join('');$('#why').textContent=PICK[picked][2];
$('#pick').onclick=(e)=>{const b=e.target.closest('button');if(b){picked=b.dataset.p;drawPick()}}}
function playTerm(){clearInterval(tt);let i=0;const t=$('#term');t.textContent='';tt=setInterval(()=>{const el=$('#term');if(!el){clearInterval(tt);return}el.textContent+=(i?'\\n':'')+TERM[i];i++;if(i===TERM.length)clearInterval(tt)},350)}
$('#fsteps').onclick=(e)=>{const b=e.target.closest('button');if(b){fs=+b.dataset.f;drawFlow()}};
$('#fback').onclick=()=>{if(fs>0){fs--;drawFlow()}};
$('#fnext').onclick=()=>{fs=fs===FLOW.length-1?0:fs+1;drawFlow()};
document.querySelector('#p-install').onclick=(e)=>{const b=e.target.closest('[data-c]');if(b)copy(CMDS[+b.dataset.c][1])};
drawFlow();
</script></body></html>
`;
fs.writeFileSync(path.join(ROOT, 'index.html'), html);
console.log(`learn/index.html: ${items.length} templates`);
