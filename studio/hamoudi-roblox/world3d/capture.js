// node world3d/capture.js <shot> <from> <to> [fps] [outDir] [--only t1,t2]
// Serves world3d/ over http, renders deterministic frames with headless Chromium (WebGL) into JPGs.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const [shot, from, to, fps = '30', outDir = `assets/game/${process.argv[2]}`] = process.argv.slice(2);
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',').map(Number) : null;
const ROOT = __dirname, TYPES = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', (m) => { if (m.type() === 'error') console.log('page:', m.text()); }); p.on('pageerror', (e) => console.log('pageerror:', e.message));
  await p.goto(`http://127.0.0.1:${port}/`); await p.waitForFunction('window.READY === true', null, { timeout: 60000 });
  await p.evaluate(() => document.fonts.ready);
  fs.mkdirSync(outDir, { recursive: true });
  const times = only || Array.from({ length: Math.round((+to - +from) * +fps) }, (_, i) => +from + i / +fps);
  let n = 0; const t0 = Date.now();
  for (const t of times) {
    await p.evaluate(([s, tt]) => window.renderAt(s, tt), [shot, t]);
    const name = only ? `test_${t}.jpg` : `f${String(++n).padStart(3, '0')}.jpg`;
    await (await p.$('canvas')).screenshot({ path: path.join(outDir, name), type: 'jpeg', quality: 90 });
  }
  console.log(`${times.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${outDir}`);
  await b.close(); srv.close();
});
