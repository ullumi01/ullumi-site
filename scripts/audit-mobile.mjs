// Audit mobile : cibles tactiles, poids transféré au fil du défilement, durée du parcours.
// Prérequis : npm run build, puis PORT=… node tests/serveur.mjs.
// Usage : BASE_URL=http://localhost:4721 node scripts/audit-mobile.mjs
import { chromium, devices } from '@playwright/test';

const base = process.env['BASE_URL'] ?? 'http://localhost:4701';
const tailles = [[430, 932], [390, 844], [360, 800]];
const navigateur = await chromium.launch();
for (const [l, h] of tailles) {
  const contexte = await navigateur.newContext({ ...devices['Pixel 7'], viewport: { width: l, height: h } });
  const page = await contexte.newPage();
  const cdp = await contexte.newCDPSession(page);
  await cdp.send('Network.enable');
  let octets = 0;
  const parType = {};
  cdp.on('Network.loadingFinished', (e) => { octets += e.encodedDataLength; });
  cdp.on('Network.responseReceived', (e) => { parType[e.response.mimeType] = (parType[e.response.mimeType] ?? 0) + 1; });
  await page.goto(base + '/', { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const auChargement = octets;
  // Cibles tactiles visibles trop petites (WCAG 2.5.8 : 24 px minimum ; on vise 44 px pour les boutons).
  const petites = await page.evaluate(() => [...document.querySelectorAll('a[href], button, summary, [role="button"], input, select')]
    .filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && cs.visibility !== 'hidden' && !e.closest('[hidden]'); })
    .map((e) => { const r = e.getBoundingClientRect(); return { t: (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 40), l: Math.round(r.width), h: Math.round(r.height), inline: getComputedStyle(e).display === 'inline' }; })
    .filter((c) => (c.h < 24 || c.l < 24) && !c.inline));
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Math.round(h * 0.6)) { await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y); await page.waitForTimeout(120); }
  await page.waitForTimeout(2000);
  console.log(`${l}x${h} : ${Math.round(total / h)} écrans ; chargement ${(auChargement / 1024).toFixed(0)} ko ; parcours complet ${(octets / 1024).toFixed(0)} ko ; ${petites.length} cibles < 24 px`);
  for (const p of petites) console.log('   ', JSON.stringify(p));
  await contexte.close();
}
await navigateur.close();
