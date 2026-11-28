// Capture d'un écran à une position donnée : node scripts/capture-ecran.mjs <sortie.png> <l> <h> [y]
import { chromium } from '@playwright/test';
const [out, w, h, y = '0'] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto((process.env.BASE_URL ?? 'http://localhost:4701') + '/'); await p.waitForTimeout(2500);
if (+y) { await p.evaluate((v) => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, v); }, +y); await p.waitForTimeout(1500); }
await p.screenshot({ path: out }); await b.close();
