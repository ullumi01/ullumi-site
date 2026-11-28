// Aperçus des démonstrations pour les vitrines (raccord vitrine → site web).
// Capture le haut de l'accueil de chaque démo, au ratio de la vitrine (1,59),
// en WebP 960 et 640 px dans public/media/images/apercu-<démo>-<largeur>.webp.
// Prérequis : npm run build, puis node tests/serveur.mjs (port 4701).
// Usage : node scripts/apercus-demos.mjs [renovation barbier garage]
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import path from 'node:path';

const base = process.env['BASE_URL'] ?? 'http://localhost:4701';
const demos = process.argv.slice(2).length ? process.argv.slice(2) : ['renovation'];
const navigateur = await chromium.launch(process.env['PW_CHROMIUM_PATH'] ? { executablePath: process.env['PW_CHROMIUM_PATH'] } : {});
for (const demo of demos) {
  const ctx = await navigateur.newContext({ viewport: { width: 1440, height: 905 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const r = await page.goto(`${base}/demos/${demo}/`, { waitUntil: 'load' });
  if (!r || r.status() !== 200) { console.log(`${demo} : démo absente, ignorée`); await ctx.close(); continue; }
  await page.waitForTimeout(500);
  const png = await page.screenshot();
  for (const l of [960, 640]) {
    await sharp(png).resize({ width: l }).webp({ quality: 78, effort: 6 }).toFile(path.resolve(`public/media/images/apercu-${demo}-${l}.webp`));
  }
  console.log(`${demo} : aperçu 960 et 640 px`);
  await ctx.close();
}
await navigateur.close();
