// Planche de plans d'une scène à plusieurs positions de sa course (revue visuelle).
// Usage : node scripts/vue-scene.mjs <sortie.png> <largeur> <hauteur> <selecteur> <fractions...>
import { chromium } from '@playwright/test';
import sharp from 'sharp';
const [out, w, h, sel, ...fr] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto('' + (process.env.BASE_URL ?? 'http://localhost:4701') + '/'); await p.waitForTimeout(1200);
const imgs = [];
for (const f of fr) {
  await p.evaluate(([s, f]) => { document.documentElement.style.scrollBehavior = 'auto'; const el = document.querySelector(s); window.scrollTo(0, el.getBoundingClientRect().top + scrollY + f * (el.offsetHeight - innerHeight)); }, [sel, +f]);
  await p.waitForTimeout(1800);
  imgs.push(await sharp(await p.screenshot()).resize(Math.round(+w * 360 / +h > 640 ? 640 : +w * 360 / +h)).toBuffer());
}
const metas = await Promise.all(imgs.map((i) => sharp(i).metadata()));
const W = metas.reduce((a, m) => a + m.width + 8, 0); const H = Math.max(...metas.map((m) => m.height));
let x = 0; const comp = imgs.map((input, i) => { const o = { input, left: x, top: 0 }; x += metas[i].width + 8; return o; });
await sharp({ create: { width: W, height: H, channels: 3, background: '#888' } }).composite(comp).png().toFile(out);
await b.close();
