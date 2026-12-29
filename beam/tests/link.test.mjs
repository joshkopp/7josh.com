/* Opening Beam from a scanned link, in a real browser: the packets inside the link have to count, and a
 * message that's complete in the link alone has to appear without asking for the camera.
 * Needs Playwright with Chromium (npm i playwright && npx playwright install chromium).
 *
 *   node beam/tests/link.test.mjs
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch (_) { console.log('This test needs Playwright: npm i playwright && npx playwright install chromium'); process.exit(1); }
const Beam = require('../beam.js');

// the site, with rq.wasm as slow or as broken as a test wants it
const wasm = { wait: 0, fail: 0, asked: 0 };
const types = { js: 'text/javascript', html: 'text/html', css: 'text/css', wasm: 'application/wasm', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = http.createServer(async (req, res) => {
  let u = decodeURI(req.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
  const f = path.join(root, u);
  if (u === '/beam/rq.wasm') {
    wasm.asked++;
    if (wasm.fail > 0) { wasm.fail--; res.writeHead(503); return res.end(); }
    await new Promise(r => setTimeout(r, wasm.wait));
  }
  if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[f.split('.').pop()] || 'application/octet-stream' }); res.end(fs.readFileSync(f));
}).listen(0);
await new Promise(r => server.on('listening', r));
const base = `http://localhost:${server.address().port}/beam/`;

const browser = await chromium.launch();
let failed = 0;
function check(name, ok, note = '') { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${note ? '  (' + note + ')' : ''}`); }
// open `hash` in a fresh browser that has no camera but counts how often it's asked for one
async function open(hash, w = {}) {
  Object.assign(wasm, { wait: 0, fail: 0, asked: 0 }, w);
  const ctx = await browser.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.addInitScript(() => { window.asked = 0; navigator.mediaDevices.getUserMedia = () => { window.asked++; return Promise.reject(new DOMException('none', 'NotFoundError')); }; });
  const t = Date.now();
  await page.goto(base + hash, { waitUntil: 'domcontentloaded' });
  return { page, errors, t, close: () => ctx.close(), asked: () => page.evaluate(() => window.asked) };
}
const shown = (p, ms) => p.waitForFunction(() => !document.getElementById('vDone').hidden, null, { timeout: ms }).then(() => p.evaluate(() => document.querySelector('#dView pre').textContent), () => null);

// messages as the sender makes them: two packets in a link
const text = 'https://example.com/a?b=c', te = new TextEncoder();
function message(s, lt) {
  const b = te.encode(s), blob = Beam.packBlob({ kind: 1, name: 'Text', type: 'text/plain', size: b.length }, b);
  if (!lt) return new Beam.Encoder(blob, Beam.UNIT_S);
  return new LT.Encoder(blob, LT.UNIT_S);
}
Beam.initRQ(fs.readFileSync(path.join(root, 'beam/rq.wasm')));
// a second copy that never gets rq.wasm makes old-style LT packets
delete require.cache[require.resolve('../beam.js')];
const LT = require('../beam.js');

{ // the code on the start screen, read off the page the way a camera app would
  const o = await open('');
  await o.page.waitForFunction(() => document.getElementById('demo').width > 50);
  await o.page.addScriptTag({ url: '/beam/vendor/zxing-reader.js' });
  const link = await o.page.evaluate(async () => {
    ZXingWASM.prepareZXingModule({ overrides: { locateFile: f => '/beam/vendor/' + f } });
    const c = document.getElementById('demo'), n = c.width, big = document.createElement('canvas'); big.width = big.height = n * 4;
    const x = big.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, n * 4, n * 4);
    const r = await ZXingWASM.readBarcodes(x.getImageData(0, 0, n * 4, n * 4), { formats: ['QRCode'] });
    return r[0] && r[0].text;
  });
  await o.close();
  check('start screen: its code is a link to Beam', !!link && link.startsWith('https://7josh.com/beam/#'));
  const q = await open('#' + String(link).split('#')[1]), got = await shown(q.page, 3000);
  check('start screen: scanning it shows the message', !!got && got.startsWith('You just received this by light'), `${Date.now() - q.t} ms`);
  check('start screen: no camera asked for, no errors', await q.asked() === 0 && !q.errors.length, q.errors.join());
  await q.close();
}
for (const [name, first] of [['first frame', 0], ['a later frame', 5000]]) {
  const o = await open('#' + message(text).textUnits(first, 2)), got = await shown(o.page, 3000);
  check(`short message, ${name}: arrives from the link alone`, got === text && await o.asked() === 0, `${Date.now() - o.t} ms`);
  await o.close();
}
{
  const o = await open('#' + message(text).textUnits(0, 2), { wait: 1500 }), got = await shown(o.page, 5000);
  check('rq.wasm takes 1.5 s: still no camera', got === text && await o.asked() === 0);
  await o.close();
}
{
  const o = await open('#' + message(text).textUnits(0, 2), { wait: 4500 });
  await o.page.waitForTimeout(3600);
  check('rq.wasm takes 4.5 s: the camera is asked for after 3', await o.asked() === 1);
  check('rq.wasm takes 4.5 s: the message still arrives', await shown(o.page, 4000) === text);
  await o.close();
}
{
  const o = await open('#' + message(text).textUnits(0, 2), { fail: 2 });
  check('rq.wasm fails twice: asked for again, the message arrives', await shown(o.page, 9000) === text, `${wasm.asked} tries`);
  await o.close();
}
{ // more packets than the link holds: they count, and the rest comes by camera
  const long = Array.from({ length: 300 }, (_, i) => String.fromCharCode(97 + (i * 7919) % 26) + i).join(' '), enc = message(long);
  for (const w of [{ wait: 0 }, { wait: 800 }]) {
    const o = await open('#' + enc.textUnits(40, 2), w);
    await o.page.waitForFunction(() => window.asked === 1, null, { timeout: 3000 }).catch(() => {});
    await o.page.waitForFunction(() => beamDebug.R.dec.useful === 2, null, { timeout: 3000 }).catch(() => {});
    const st = await o.page.evaluate(() => ({ asked: window.asked, useful: beamDebug.R.dec.useful, K: beamDebug.R.dec.K }));
    check(`longer message, rq.wasm after ${w.wait} ms: the link's packets count and the camera is asked for`, st.asked === 1 && st.useful === 2 && st.K === enc.K && enc.K > 2, JSON.stringify(st));
    // "Try again" keeps them, and packets as the camera would deliver them finish it
    await o.page.click('#rRetry');
    const kept = await o.page.evaluate(() => beamDebug.R.dec.useful);
    const rest = []; for (let id = 60; id < 60 + enc.K; id += 2) rest.push(enc.textUnits(id, 2));
    await o.page.evaluate(l => l.forEach(t => Beam.parse(t).forEach(beamDebug.take)), rest);
    check('  trying the camera again keeps them, and the rest completes it', kept === 2 && await shown(o.page, 3000) === long);
    await o.close();
  }
}
{ // the older LT packets need no rq.wasm at all
  const o = await open('#' + message(text, true).textUnits(3, 2), { wait: 20000 }), got = await shown(o.page, 2500);
  check('LT packets: arrive without rq.wasm and without the camera', got === text && await o.asked() === 0, `${Date.now() - o.t} ms`);
  await o.close();
}
{ // nonsense after the # just opens the start screen
  const o = await open('#THIS-IS-NOT-A-PACKET-AT-ALL');
  check('a broken link opens the start screen', await o.page.evaluate(() => !document.getElementById('vHome').hidden) && await o.asked() === 0);
  await o.close();
}
await browser.close(); server.close(); server.closeAllConnections();
console.log(failed ? `${failed} FAILED` : 'all passed');
process.exit(failed ? 1 : 0);
