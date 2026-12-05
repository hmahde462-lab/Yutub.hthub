// node world3d/capture.js <from> <to> <outDir> [--only t1,t2]  -> deterministic 1080x1920 JPG frames at 30 fps
// Serves world3d/ over http and drives headless Chromium (WebGL via SwiftShader); window.renderAt(t) draws one frame.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const [from, to, outDir] = process.argv.slice(2);
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',').map(Number) : null;
const ROOT = __dirname, TYPES = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(ROOT, u === '/' ? 'index.html' : u); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log('pageerror:', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('page:', m.text()); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction('window.READY === true', null, { timeout: 60000 });
  fs.mkdirSync(outDir, { recursive: true });
  const times = only || Array.from({ length: Math.round((+to - +from) * 30) }, (_, i) => +from + i / 30);
  const t0 = Date.now(); let n = 0;
  for (const t of times) { await p.evaluate((tt) => window.renderAt(tt), t); await (await p.$('canvas')).screenshot({ path: path.join(outDir, only ? `test_${t}.jpg` : `f${String(++n).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 90 }); }
  console.log(`${times.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${outDir}`);
  await b.close(); srv.close();
});
