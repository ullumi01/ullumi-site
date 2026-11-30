// Mesure indicative des Core Web Vitals de l'accueil (LCP, CLS) en laboratoire.
// Prérequis : npm run build, puis node tests/serveur.mjs (port 4701).
// Conditions : Chromium sans tête, réseau limité (≈ 4G : 9 Mb/s, 170 ms de latence),
// processeur ralenti 4×, cache vide. Ce n'est pas une mesure terrain : refaire
// la mesure en production (PageSpeed Insights) après le déploiement.
// Usage : node scripts/mesurer-performance.mjs
import { chromium } from '@playwright/test';

const base = process.env['BASE_URL'] ?? 'http://localhost:4701';
const profils = [
  { nom: 'Mobile 390 px', viewport: { width: 390, height: 844 } },
  { nom: 'Ordinateur 1440 px', viewport: { width: 1440, height: 900 } },
];
const navigateur = await chromium.launch(process.env['PW_CHROMIUM_PATH'] ? { executablePath: process.env['PW_CHROMIUM_PATH'] } : {});
for (const profil of profils) {
  console.log(`${profil.nom} : démarrage de la mesure`);
  const page = await navigateur.newPage({ viewport: profil.viewport });
  page.setDefaultTimeout(10000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  const appliquerProfil = async (methode, parametres) => {
    const resultat = cdp.send(methode, parametres);
    await Promise.race([
      resultat,
      new Promise((_, reject) => setTimeout(() => reject(new Error(`${methode} timed out`)), 5000)),
    ]);
  };
  try {
    await appliquerProfil('Network.emulateNetworkConditions', { offline: false, latency: 170, downloadThroughput: (9 * 1024 * 1024) / 8, uploadThroughput: (1.5 * 1024 * 1024) / 8 });
    await appliquerProfil('Emulation.setCPUThrottlingRate', { rate: 4 });
  } catch (error) {
    console.warn(`${profil.nom} : profil réseau/CPU non appliqué (${error.message}), mesure non ralentie`);
  }
  await page.addInitScript(() => {
    window.__mesures = { lcp: 0, cls: 0, lcpElement: '', lcpUrl: '' };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__mesures.lcp = e.startTime; window.__mesures.lcpElement = e.element?.className || e.element?.tagName || ''; window.__mesures.lcpUrl = e.element?.currentSrc || e.element?.src || ''; } }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__mesures.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(base + '/', { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  const initial = await page.evaluate(() => ({ ...window.__mesures }));
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  // Un parcours complet pour mesurer aussi les décalages pendant le défilement.
  const hauteur = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < hauteur; y += 600) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(80); }
  const m = await page.evaluate(() => window.__mesures);
  const poids = await page.evaluate(() => performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || 0), 0) + (performance.getEntriesByType('navigation')[0]?.transferSize || 0));
  console.log(`${profil.nom} : LCP initial ${Math.round(initial.lcp)} ms (${initial.lcpElement} · ${initial.lcpUrl}) · LCP après parcours ${Math.round(m.lcp)} ms (${m.lcpElement} · ${m.lcpUrl}) · CLS ${m.cls.toFixed(3)} · ${Math.round(poids / 1024)} Ko transférés après un défilement complet`);
  await page.close();
}
await navigateur.close();
