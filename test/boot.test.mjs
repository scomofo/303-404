import test from 'node:test';
import assert from 'node:assert';
import path from 'path';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'url';
import { GUIDES } from './harness.mjs';

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch (e) {
  // Playwright not installed; tests will be skipped
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const guides = [
  'index.html',
  'index.dc.html',
  'groove-studio.html',
  'beat-arcade.html',
  'drop-lab.html',
  ...GUIDES.map(guide => guide.file),
];

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.wav': 'audio/wav',
  '.woff2': 'font/woff2',
};

// Guides are meant to be served over HTTP (see README: "Serve the repository
// to use the practice home and courses"). file:// origins are null, so the
// runtime's own-document fetch is blocked by CORS and pollutes the console
// even though the catch swallows the rejection. Serve the repo root locally
// so the boot check matches how the app actually runs.
function startStaticServer() {
  const server = http.createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const filePath = path.join(rootDir, urlPath === '/' ? 'index.html' : urlPath);
      if (!filePath.startsWith(rootDir)) {
        res.writeHead(403).end('Forbidden');
        return;
      }
      const body = await readFile(filePath);
      res.writeHead(200, { 'Content-Type': CONTENT_TYPES[path.extname(filePath)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404).end('Not found');
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

test('Guide Boot Check: guides load without errors', { skip: !chromium }, async (t) => {
  let browser;
  let server;
  try {
    server = await startStaticServer();
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    const executablePath = process.env.CHROMIUM_PATH ||
      (!existsSync(chromium.executablePath()) && existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
    browser = await chromium.launch({ executablePath });
    for (const guide of guides) {
      await t.test(`${guide} boots successfully`, async () => {
        const context = await browser.newContext();
        const page = await context.newPage();
        const failures = [];

        page.on('error', (err) => {
          failures.push(err.message);
        });

        // Attach the console listener before navigation so early errors
        // cannot slip past it.
        page.on('pageerror', err => failures.push(err.message));
        page.on('console', (msg) => {
          if (msg.type() === 'error') {
            failures.push(msg.text());
          }
        });

        const guideUrl = `${baseUrl}/${guide}`;
        try {
          await page.goto(guideUrl, { waitUntil: 'domcontentloaded', timeout: 10000 });

          const control = {
            'index.html': '#room-play', 'index.dc.html': '#room-play',
            'groove-studio.html': '#drum-grid button', 'beat-arcade.html': '#pattern-grid button',
            'drop-lab.html': '#scene-pads button',
          }[guide] || 'footer button:last-child';
          await page.locator(control).first().waitFor({ state: 'visible', timeout: 8000 });
          await page.evaluate(() => document.fonts.ready);
          assert.deepStrictEqual(failures, [], guide);
          assert.ok((await page.locator('main').innerText()).trim().length > 40);
          const title = await page.title();
          assert.ok(title.length > 0, 'Page has no title');

        } catch (e) {
          throw new Error(`Failed to boot ${guide}: ${e.message}`);
        } finally {
          await context.close();
        }
      });
    }
    await t.test('a bass draft reopens the chosen scene after making a different beat', async () => {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      page.setDefaultTimeout(8000);
      try {
        await page.goto(baseUrl + '/groove-studio.html?mission=bass-space');
        await page.fill('#project-name', 'Night bus');
        await page.click('[data-scene="D"]');
        await page.click('#capture-original');
        await page.click('#drum-grid button:nth-child(3)');
        await page.fill('.session-reflection textarea', 'Compare beat four.');
        await page.click('.session-save-later');
        await page.goto(baseUrl + '/beat-arcade.html');
        assert.ok(await page.isDisabled('#open-studio'));
        await page.click('[data-voice="bd"] [data-step="0"]');
        await page.click('#open-studio');
        await page.waitForSelector('#scene-tabs button');
        assert.notEqual(await page.inputValue('#project-name'), 'Night bus');
        await page.goto(baseUrl);
        assert.equal(await page.textContent('#room-title'), 'Night bus');
        assert.match(await page.textContent('#practice-days'), /^1 practice day /);
        await page.click('#room-switch');
        assert.ok(await page.isVisible('#room-quiz'));
        await page.click('#room-switch');
        assert.equal(await page.textContent('#room-title'), 'Night bus');
        await page.click('#room-continue');
        await page.waitForSelector('#scene-tabs button');
        assert.equal(await page.inputValue('#project-name'), 'Night bus');
        assert.equal(await page.inputValue('.session-reflection textarea'), 'Compare beat four.');
        assert.equal(await page.getAttribute('[data-scene="D"]', 'aria-pressed'), 'true');
        const step = '#drum-grid button:nth-child(3)';
        assert.equal(await page.getAttribute(step, 'aria-pressed'), 'true');
        await page.click('#restore-original');
        assert.equal(await page.getAttribute(step, 'aria-pressed'), 'false');
        await page.click('#save-project');
        await page.reload();
        assert.equal(await page.getAttribute('[data-scene="D"]', 'aria-pressed'), 'true');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
        await page.evaluate(() => {
          const record = JSON.parse(localStorage.getItem('303-404/practice-sessions/v1/bass-space'));
          localStorage.removeItem('303-404/studio/project/' + record.projectId);
        });
        await page.reload();
        await page.waitForSelector('#error');
        assert.match(await page.textContent('#error'), /missing or unreadable/);
        assert.equal(await page.inputValue('#project-name'), 'My first groove');
        assert.ok(await page.isVisible('#project-list'));
      } finally { await page.close(); }
    });
    await t.test('an untouched next session keeps its inherited scene through reload and history navigation', async () => {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      page.setDefaultTimeout(8000);
      const checkScene = async () => {
        assert.equal(await page.inputValue('#project-name'), 'Night bus');
        assert.equal(await page.getAttribute('[data-scene="D"]', 'aria-pressed'), 'true');
      };
      try {
        await page.goto(baseUrl + '/groove-studio.html?mission=pocket');
        await page.fill('#project-name', 'Night bus');
        await page.click('[data-scene="D"]');
        for (const box of await page.locator('.session-check input').all()) await box.check();
        await page.selectOption('.session-reflection select', 'ready');
        await page.click('.session-primary');
        await page.waitForSelector('.session-next');
        await page.goto(baseUrl + '/beat-arcade.html');
        await page.click('[data-voice="bd"] [data-step="0"]');
        await page.click('#open-studio');
        await page.waitForSelector('#scene-tabs button');
        assert.notEqual(await page.inputValue('#project-name'), 'Night bus');
        await page.goto(baseUrl);
        await page.click('#room-continue');
        assert.equal(await page.inputValue('.session-choice'), 'bass-space');
        await checkScene();
        await page.reload();
        await checkScene();
        await page.goBack();
        assert.equal(await page.textContent('#room-title'), 'Night bus');
        await page.goForward();
        await checkScene();
        assert.equal(await page.evaluate(() => localStorage.getItem('303-404/practice-sessions/v1/bass-space')), null);
        await page.selectOption('.session-choice', 'variation');
        await page.reload();
        await checkScene();
        await page.evaluate(() => {
          const record = JSON.parse(localStorage.getItem('303-404/practice-sessions/v1/pocket'));
          localStorage.removeItem('303-404/studio/project/' + record.projectId);
        });
        await page.reload();
        assert.match(await page.textContent('#error'), /missing or unreadable/);
        assert.ok(await page.isVisible('#project-list'));
        assert.equal(await page.inputValue('#project-name'), 'My first groove');
      } finally { await page.close(); }
    });
    await t.test('sampler keeps slider focus and renders audible pattern edits into a four-bar WAV', async () => {
      const page = await browser.newPage();
      page.setDefaultTimeout(8000);
      const button = name => page.getByRole('button', { name, exact: true });
      const lesson = async name => {
        await button('Course map').click();
        await page.getByRole('dialog').getByRole('button', { name }).first().click();
      };
      async function exportPattern() {
        const download = page.waitForEvent('download');
        await button('Export pattern WAV').click();
        return readFile(await (await download).path());
      }
      try {
        await page.goto(baseUrl + '/SampleCircuit%20Guide.dc.html');
        await lesson(/Load the starter pack/i);
        const range = page.getByRole('slider', { name: 'Auto-slice sensitivity' });
        const before = Number(await range.inputValue());
        await range.press('ArrowRight');
        assert.equal(Number(await range.inputValue()), before + 1);
        assert.ok(await range.evaluate(el => el === document.activeElement));
        await lesson(/Milestone: first beat/i);
        await button('Pad 1, step 1').click();
        const tempo = page.getByRole('spinbutton');
        await tempo.fill('100');
        await tempo.press('Tab');
        const a = await exportPattern();
        const rate = a.readUInt32LE(24);
        assert.equal(a.length, 44 + 9.6 * rate * 4);
        assert.ok(a.subarray(44).some(byte => byte));
        await button('Pad 1, step 6').click();
        const b = await exportPattern();
        assert.equal(a.length, b.length);
        assert.ok(!a.equals(b), 'adding the second hit must change the audio');
      } finally { await page.close(); }
    });
  } finally {
    if (browser) {
      await browser.close();
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  }
});
