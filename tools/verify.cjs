let chromium;
const { existsSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

const root = join(__dirname, '..');
const routes = ['/', '/projets/', '/services/', '/studio/', '/lab/', '/contact/', '/confidentialite/',
  '/demos/renovation/', '/demos/renovation/projets/', '/demos/renovation/services/', '/demos/renovation/soumission/',
  '/demos/barbier/', '/demos/barbier/galerie/', '/demos/barbier/reservation/', '/demos/barbier/tarifs/',
  '/demos/garage/', '/demos/garage/entretien/', '/demos/garage/rendez-vous/', '/demos/garage/services/'];

const routeUrl = route => pathToFileURL(join(root, 'dist', route === '/' ? 'index.html' : route.slice(1), route === '/' ? '' : 'index.html')).href;

async function assertNoOverflow(page, label) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${label}: débordement horizontal`);
}

async function testRoute(page, route, viewport) {
  await page.goto(routeUrl(route));
  await page.evaluate(() => document.fonts.ready);
  await assertNoOverflow(page, `${route} ${viewport.width}`);
  assert(await page.locator('main').count(), `${route}: main absente`);
  assert(await page.locator('nav a').count(), `${route}: navigation absente`);
}

async function main() {
  ({ chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright'));
  if (!existsSync(join(root, 'dist/index.html'))) throw new Error('dist absent: exécuter npm run build');
  const browser = await chromium.launch({
    executablePath: process.env.PREVIEW_CHROMIUM || chromium.executablePath(),
    args: ['--allow-file-access-from-files', '--disable-crash-reporter', '--enable-unsafe-swiftshader'],
  });
  const results = [];
  try {
    for (const viewport of [{ width: 1440, height: 900, touch: false }, { width: 390, height: 844, touch: true }, { width: 320, height: 720, touch: true }]) {
      const page = await browser.newPage({ viewport, hasTouch: viewport.touch, isMobile: viewport.touch, reducedMotion: 'reduce', acceptDownloads: true });
      await page.route('file:///**/*', async route => {
        const url = new URL(route.request().url());
        const asset = join(root, 'dist', decodeURIComponent(url.pathname).replace(/^\//, ''));
        if (existsSync(asset)) return route.fulfill({ path: asset });
        return route.continue();
      });
      const errors = [];
      page.on('pageerror', error => errors.push(String(error)));
      const requests = [];
      page.on('request', request => requests.push(request.url()));
      for (const route of routes) await testRoute(page, route, viewport);

      await page.goto(routeUrl('/'));
      assert.match(await page.locator('h1').innerText(), /Sites Web, identités et imprimés/);
      assert(await page.getByRole('link', { name: 'Démarrer un projet' }).first().isVisible());
      assert(!requests.some(url => url.endsWith('.mp4')), 'vidéo chargée avant action');

      await page.goto(routeUrl('/projets/'));
      assert.equal(await page.locator('.demo-card').count(), 3, 'galerie de démonstrations incomplète');

      await page.goto(routeUrl('/lab/'));
      const desk = page.locator('.desk[data-desk="A1"]');
      await desk.focus(); await page.keyboard.press('Enter');
      assert.equal(await desk.getAttribute('aria-pressed'), 'true');
      await page.locator('#relay-confirm').press('Enter');
      assert(await page.locator('#relay-status').innerText().then(text => /réservé/.test(text)));
      await page.locator('#interval').press('End');
      assert.equal(await page.locator('.cadence').evaluate(node => node.style.getPropertyValue('--gap')), '45px');
      await page.locator('#spread').press('End');
      assert.match(await page.locator('#cover').getAttribute('transform'), /-91/);
      for (const toggle of await page.locator('#trace .trace-toggle').all()) await toggle.click();
      assert(await page.locator('#interval-export').isEnabled());
      const download = page.waitForEvent('download'); await page.locator('#interval-export').click(); await download;

      assert(await page.locator('#art').count() && await page.locator('#export').count(), 'Creative Engine absent');
      await page.locator('#title-input').fill('TEST DE VALIDATION');
      await page.locator('#art').focus(); await page.keyboard.press('Enter');
      assert.match(await page.locator('#export-status').innerText(), /découpes/);

      await page.goto(routeUrl('/services/'));
      const servicesText = await page.locator('body').innerText();
      assert(servicesText.includes('650 $') && servicesText.includes('950 $') && servicesText.includes('40 $'));
      await page.goto(routeUrl('/contact/'));
      await page.locator('#f-nom').fill('Test'); await page.locator('#f-courriel').fill('bad'); await page.locator('#f-service').selectOption('web');
      await page.locator('#f-description').fill('Texte de validation suffisamment long pour le test.'); await page.locator('button[type=submit]').click();
      assert(await page.locator('#form-errors').isVisible());

      assert.deepEqual(errors, [], `${viewport.width}: erreurs JS ${errors.join('; ')}`);
      results.push({ width: viewport.width, height: viewport.height, routes: routes.length, errors: errors.length });
      await page.close();
    }
    console.log(JSON.stringify({ ok: true, routes: routes.length, viewports: results }, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
