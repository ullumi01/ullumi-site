// Capture de chaque section commerciale (revue de direction artistique).
// Usage : node scripts/capture-sections.mjs <dossier> <largeur> <hauteur>
import { chromium } from '@playwright/test';
import fs from 'node:fs';
const [dossier, w, h] = process.argv.slice(2);
fs.mkdirSync(dossier, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
// Les apparitions (.reveal) ne se jouent que dans la fenêtre : capturer en mouvement réduit
// montre la mise en page complète de chaque section.
await p.emulateMedia({ reducedMotion: 'reduce' });
await p.goto((process.env.BASE_URL ?? 'http://localhost:4701') + '/'); await p.waitForTimeout(1500);
await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
const ids = await p.evaluate(() => [...document.querySelectorAll('main > section:not(.scene--longue):not(.intro)')].map((s, i) => { s.dataset.cap = String(i); return i; }));
for (const i of ids) {
  const s = p.locator(`[data-cap="${i}"]`);
  await s.scrollIntoViewIfNeeded(); await p.waitForTimeout(1300);
  const nom = await s.evaluate((e) => e.getAttribute('aria-labelledby') ?? e.className.split(' ')[0]);
  await s.screenshot({ path: `${dossier}/${w}-${String(i).padStart(2, '0')}-${nom}.png` });
}
await b.close();
