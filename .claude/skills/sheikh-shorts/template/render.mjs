// node render.mjs build [id] | sheet <id> <t,t,t|auto> <out.jpg> | meta <id> | video <id> [workers]
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { chromium } from 'playwright';
const root = decodeURIComponent(new URL('.', import.meta.url).pathname), [mode, id, arg, name] = process.argv.slice(2);
for (const d of ['out', 'stills', 'videos']) mkdirSync(root + d, { recursive: true });
if (mode === 'build') {
  for (const f of id ? [id] : readdirSync(`${root}films`).filter((x) => x.endsWith('.js')).map((x) => x.slice(0, -3))) {
    writeFileSync(`${root}out/${f}.entry.js`, `import film from '../films/${f}.js';\nimport { start } from '../engine/${/\breal: true/.test(readFileSync(`${root}films/${f}.js`, 'utf8')) ? 'real-main' : 'main'}.js';\nstart('${f}', film);`);
    execFileSync('node_modules/.bin/esbuild', [`out/${f}.entry.js`, '--bundle', '--minify', '--format=iife', `--outfile=out/${f}.bundle.js`, '--loader:.woff2=dataurl', '--log-level=warning'], { cwd: root, stdio: 'inherit' });
    writeFileSync(`${root}out/${f}.html`, `<!doctype html><meta charset="utf-8"><body><script>${readFileSync(`${root}out/${f}.bundle.js`, 'utf8').replaceAll('</script', '<\\/script')}</script>`); rmSync(`${root}out/${f}.bundle.js`); rmSync(`${root}out/${f}.entry.js`);
  }
  process.exit();
}
const TYPE = { html: 'text/html; charset=utf-8', jpg: 'image/jpeg', png: 'image/png' }, server = createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u.includes('..') || !/^\/(assets|out)\//.test(u) || !existsSync(root + u.slice(1))) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': TYPE[u.split('.').pop()] ?? 'application/octet-stream' }); createReadStream(root + u.slice(1)).pipe(s); }); await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const RES = existsSync(`${root}films/${id}.js`) ? +(readFileSync(`${root}films/${id}.js`, 'utf8').match(/\bres: (\d)/)?.[1] ?? 1) : 1;
const launch = (channel) => chromium.launchPersistentContext(`${root}out/cache/${process.env.SLOT ?? 'p' + process.pid}`, { channel, viewport: { width: 1080, height: 1920 }, deviceScaleFactor: RES, args: ['--force-color-profile=srgb', ...(process.platform === 'darwin' && !process.env.SOFTWARE ? ['--use-angle=metal', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])] });
const within = (p, ms, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(what)), ms))]);
const browser = await within(launch('chromium'), 60000, 'browser did not start').catch(() => within(launch('chrome'), 60000, 'browser did not start')).catch((e) => { console.log('ERRORS\n' + e.message + ': run the command again'); process.exit(1); }), errors = new Set();
const open = async () => { const p = await browser.newPage(); p.on('pageerror', (e) => errors.add(e.stack.slice(0, 600))); p.on('crash', () => { console.log('ERRORS\nthe page crashed: run the command again'); process.exit(1); }); p.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.location().url) && errors.add(m.text())); await p.goto(`http://127.0.0.1:${server.address().port}/out/${id}.html${mode === 'sheet' ? '?spp=3' : ''}`); await Promise.race([new Promise((ok) => p.once('pageerror', ok)), p.waitForFunction(() => window.ready, null, { timeout: process.platform === "darwin" ? 400000 : 1800000 }).catch(() => errors.add('not ready'))]); if (!errors.size) writeFileSync(`${root}out/${id}.json`, JSON.stringify(await p.evaluate(() => window.META))); return p; };
if (mode === 'meta') await open();
else if (mode === 'sheet') {
  const p = await open(), files = [];
  if (!errors.size) { const dur = await p.evaluate(() => window.DUR); for (const t of arg === 'auto' ? [...Array(18)].map((_, i) => ((i + 0.6) * dur / 18).toFixed(2)) : arg.split(',')) { await p.evaluate(async (x) => { for (let i = 0; i < 2; i++) { window.seek(x); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); } }, +t); const f = `${root}stills/_${id}-${t}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 85 }); files.push(f); }
    if (files.length === 1) files.push(files[0]); const c = Math.min(6, files.length), w = 330, h = 587; execFileSync('ffmpeg', ['-v', 'error', '-y', ...files.flatMap((f) => ['-i', f]), '-filter_complex', `${files.map((_, i) => `[${i}]scale=${w}:${h}[v${i}]`).join(';')};${files.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % c) * w}_${Math.floor(i / c) * h}`).join('|')}:fill=black`, '-frames:v', '1', `${root}stills/${name}`]); process.env.FULL || files.forEach((f) => rmSync(f, { force: true })); }
} else {
  const N = +(arg ?? 2), t0 = Date.now(); mkdirSync(`${root}out`, { recursive: true });
  const parts = await Promise.all([...Array(N)].map(async (_, k) => {
    const p = await open(), all = Math.round((await p.evaluate(() => window.DUR)) * 30), [f0, f1] = (process.env.FRAMES ?? `0-${all}`).split('-').map(Number), n = f1 - f0, a = f0 + Math.floor((n * k) / N), b = f0 + Math.floor((n * (k + 1)) / N), f = `${root}out/${id}-${k}.mp4`, cdp = await p.context().newCDPSession(p);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', RES > 1 ? '16' : '18', '-preset', 'fast', f], { stdio: ['pipe', 'inherit', 'inherit'] });
    await p.evaluate(async (x) => { for (let i = 0; i < 3; i++) { window.seek(x); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); } }, a / 30 + 0.0005);
    for (let i = a; i < b; i++) { await p.evaluate((x) => window.seek(x), i / 30 + 0.0005); const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: RES > 1 ? 96 : 94, optimizeForSpeed: true }); if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r)); if ((i - a) % 200 === 0) console.log(id, k, i - a, '/', b - a, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r)); if (errors.size) throw new Error([...errors].join('\n')); return f;
  }));
  writeFileSync(`${root}out/${id}.txt`, parts.map((f) => `file '${f}'`).join('\n')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `${root}out/${id}.txt`, '-c', 'copy', `${root}out/silent-${id}.mp4`]); parts.forEach((f) => rmSync(f)); console.log(id, 'done', ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
if (errors.size) { console.log('ERRORS\n' + [...errors].join('\n')); process.exitCode = 1; } await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 8000))]); server.close(); process.exit();
