// Enregistre le parcours narratif local en WebM.
// Usage : BASE_URL=http://localhost:4702 node scripts/enregistrer-parcours.mjs /tmp/ullumi-final/parcours
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const sortie = path.resolve(process.argv[2] ?? 'captures/parcours');
fs.mkdirSync(path.dirname(sortie), { recursive: true });
const navigateur = await chromium.launch();
const contexte = await navigateur.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: path.dirname(sortie), size: { width: 1440, height: 900 } } });
const page = await contexte.newPage();
await page.goto(`${process.env.BASE_URL ?? 'http://localhost:4701'}/`, { waitUntil: 'load' });
await page.waitForTimeout(1800);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < total; y += 720) {
  await page.evaluate((position) => window.scrollTo({ top: position, behavior: 'instant' }), y);
  await page.waitForTimeout(420);
}
await page.waitForTimeout(700);
await contexte.close();
const video = await page.video()?.path();
if (video) fs.copyFileSync(video, `${sortie}.webm`);
await navigateur.close();
console.log(`${sortie}.webm`);
