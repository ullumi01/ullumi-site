const { chromium, firefox, webkit } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');

const routes = ['/', '/projets/', '/services/', '/studio/', '/lab/', '/contact/', '/confidentialite/'];
const base = 'http://localhost:8082';

async function auditBrowser(name, launcher) {
  let browser;
  try {
    browser = await launcher.launch();
  } catch (e) {
    console.log(`\n=== ${name}: INDISPONIBLE (${e.message.split('\n')[0]}) ===`);
    return;
  }
  console.log(`\n=== ${name} ===`);
  const context = await browser.newContext();
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('pageerror', e => consoleErrors.push(String(e)));
  for (const route of routes) {
    await page.goto(base + route, { waitUntil: 'load' });
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    const serious = results.violations.filter(v => ['serious', 'critical'].includes(v.impact));
    console.log(`${route.padEnd(18)} violations: ${results.violations.length} (serious/critical: ${serious.length})`);
    for (const v of serious) console.log(`  - ${v.id}: ${v.help} (${v.nodes.length} nœuds)`);
  }
  if (consoleErrors.length) console.log('Erreurs JS:', consoleErrors);
  await browser.close();
}

(async () => {
  await auditBrowser('Chromium', chromium);
  await auditBrowser('Firefox', firefox);
  await auditBrowser('WebKit', webkit);
})();
