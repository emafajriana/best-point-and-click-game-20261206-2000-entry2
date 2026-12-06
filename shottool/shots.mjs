// shots.mjs — the maker's screenshots + headless play pass.
// Serves game/ on localhost, stages real states with the ?shot= hooks,
// and captures them in headless Chrome at 1280x720. The play pass
// clicks the way a player would and reports console errors, page
// errors and every network request it sees.
// Run: node shottool/shots.mjs   (serves game/ itself on port 8132)
import { createRequire } from 'node:module';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, statSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const puppeteer = require('/home/hatch/workspace/makefun/best-racing-game-20261202-2000/shottool/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js');

const CHROME = '/home/hatch/.cache/puppeteer/chrome/linux-158.0.8127.91/chrome-linux64/chrome';
const PORT = 8132;
const BASE = `http://localhost:${PORT}`;
const ROOT = new URL('../game/', import.meta.url).pathname;
const OUT = new URL('../screenshots/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer(async (req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const fp = path.join(ROOT, url === '/' ? 'index.html' : url.replace(/^\//, ''));
  if (!fp.startsWith(ROOT) || !existsSync(fp) || !statSync(fp).isFile()) {
    res.writeHead(404);
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] ?? 'application/octet-stream' });
  res.end(await readFile(fp));
});
await new Promise((r) => server.listen(PORT, r));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const problems = [];

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'shell',
  args: ['--no-sandbox', '--disable-gpu', '--window-size=1280,760'],
});

async function newPage() {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 760 });
  page.on('console', (msg) => {
    if (msg.type() === 'error') problems.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`));
  page.on('request', (req) => {
    const url = req.url();
    if (!url.startsWith(BASE) && !url.startsWith('data:')) problems.push(`external request: ${url}`);
  });
  return page;
}

async function canvasBox(page) {
  return page.evaluate(() => {
    const c = document.getElementById('game');
    const r = c.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  });
}

async function clickAt(page, box, cx, cy) {
  await page.mouse.click(box.x + (cx / 1280) * box.w, box.y + (cy / 720) * box.h);
  await sleep(350);
}

// ---- 4 staged screenshots (real renders of the game's own code) ----
const shots = [
  ['cover', '1-jetty.jpg'],
  ['talk', '2-cottage.jpg'],
  ['lamp', '3-lamp.jpg'],
  ['end', '4-dawn.jpg'],
];
for (const [kind, file] of shots) {
  const page = await newPage();
  await page.goto(`${BASE}/?shot=${kind}`, { waitUntil: 'networkidle0' });
  await sleep(900);
  const box = await canvasBox(page);
  const el = await page.$('#game');
  await el.screenshot({ path: `${OUT}${file}`, type: 'jpeg', quality: 92 });
  const state = await page.evaluate(() => ({
    scene: window.__game.scene, inv: window.__game.inventory,
    feats: [...window.__game.feats].length, won: window.__game.won,
  }));
  console.log(`${file}: ${box.w}x${box.h} ${JSON.stringify(state)}`);
  await page.close();
}

// ---- real-click play pass: the first moves a player would make ----
const page = await newPage();
await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
await sleep(600);
let box = await canvasBox(page);
await clickAt(page, box, 640, 480); // click to begin
let state = await page.evaluate(() => ({ scene: window.__game.scene, inv: window.__game.inventory }));
console.log('after start:', JSON.stringify(state));
await clickAt(page, box, 180, 300); // tide chart
await clickAt(page, box, 430, 470); // mooring rope
await clickAt(page, box, 1130, 470); // exit to beach
await clickAt(page, box, 300, 480); // wreck timber -> hook
await clickAt(page, box, 640, 500); // tide pool -> fish
await clickAt(page, box, 640, 500); // tide pool again -> shell
state = await page.evaluate(() => ({
  scene: window.__game.scene,
  inv: window.__game.inventory,
  dialogue: window.__game.dialogue.slice(0, 80),
  examined: window.__game.examined.size,
}));
console.log('after play pass:', JSON.stringify(state, null, 1));
// inventory combine via real clicks: select rope (slot 0), then hook (slot 1)
const slotX = (i) => 16 + i * 158 + 75;
await clickAt(page, box, slotX(0), 667); // select rope
await clickAt(page, box, slotX(1), 667); // combine with hook -> grapple
const afterCombine = await page.evaluate(() => ({
  inv: window.__game.inventory,
  solved: [...window.__game.solved],
  dialogue: window.__game.dialogue.slice(0, 80),
}));
console.log('after combine clicks:', JSON.stringify(afterCombine));
await page.close();

await browser.close();
server.close();

console.log(problems.length === 0 ? 'PLAY PASS: zero console/page errors, zero external requests' : `PROBLEMS (${problems.length}):\n` + problems.join('\n'));
process.exit(problems.length === 0 ? 0 : 1);
