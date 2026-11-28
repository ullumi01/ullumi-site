// Audit de l'accueil en défilement réel (pas en capture pleine page).
// Pour chaque résolution : défile par demi-écrans, attend les animations, et relève
// les écrans vides, les erreurs JS, les médias en échec, les débordements, les vidéos
// qui ne démarrent pas et la hauteur de chaque scène.
// Prérequis : npm run build, puis node tests/serveur.mjs (port 4701).
// Usage : node scripts/audit-defilement.mjs [dossier-captures]
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const base = process.env['BASE_URL'] ?? 'http://localhost:4701';
const dossier = path.resolve(process.argv[2] ?? 'captures/audit');
fs.mkdirSync(dossier, { recursive: true });
const resolutions = [[1920, 1080], [1440, 900], [1280, 800], [1024, 768], [768, 1024], [430, 932], [390, 844], [360, 800]];
// Réversibilité : chaque position est revue en remontant ; l'image doit être la même
// qu'à l'aller (tout suit la barre de défilement). Écart moyen en niveaux de gris, sur 255.
const SEUIL_RETOUR = 6;
const vignette = async (png, w, h) => (await sharp(png).extract({ left: 0, top: 70, width: w, height: h - 70 }).greyscale().resize(64, 36, { fit: 'fill' }).raw().toBuffer());


const navigateur = await chromium.launch(process.env['PW_CHROMIUM_PATH'] ? { executablePath: process.env['PW_CHROMIUM_PATH'] } : {});
const rapport = [];
for (const [w, h] of resolutions) {
  const page = await navigateur.newPage({ viewport: { width: w, height: h } });
  const erreurs = [];
  const echecs = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
  page.on('requestfailed', (r) => echecs.push(`${r.url()} (${r.failure()?.errorText})`));
  page.on('response', (r) => { if (r.status() >= 400) echecs.push(`${r.status()} ${r.url()}`); });
  await page.goto(base + '/', { waitUntil: 'load' });
  await page.waitForTimeout(1500);

  const scenes = await page.evaluate(() => [...document.querySelectorAll('main > *')].map((e) => ({
    nom: e.getAttribute('data-scene') ?? e.id ?? e.className, hauteur: Math.round(e.getBoundingClientRect().height),
  })));
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const pas = Math.round(h * 0.5);
  const ecrans = [];
  const vignettes = new Map();
  for (let y = 0, i = 0; y < total; y += pas, i += 1) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(700);
    const png = await page.screenshot();
    vignettes.set(y, await vignette(png, w, h));
    // Écran vide : faible variance de luminance sur la zone sous l'en-tête.
    const { data, info } = await sharp(png).extract({ left: 0, top: 70, width: w, height: h - 70 }).greyscale().resize(96).raw().toBuffer({ resolveWithObject: true });
    let somme = 0; let somme2 = 0;
    for (const v of data) { somme += v; somme2 += v * v; }
    const n = info.width * info.height;
    const ecart = Math.sqrt(somme2 / n - (somme / n) ** 2);
    const etat = await page.evaluate(() => {
      const milieu = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
      const section = milieu?.closest('main > *, footer');
      const videos = [...document.querySelectorAll('video')].filter((v) => { const r = v.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; })
        .map((v) => ({ src: v.currentSrc || v.dataset['video'], pret: v.readyState, visible: getComputedStyle(v).opacity }));
      return { section: section?.getAttribute('data-scene') ?? section?.id ?? section?.className ?? '?', debord: document.documentElement.scrollWidth - innerWidth, videos };
    });
    const fichier = `${w}x${h}-${String(i).padStart(3, '0')}.jpg`;
    await sharp(png).resize(Math.min(w, 720)).jpeg({ quality: 70 }).toFile(path.join(dossier, fichier));
    ecrans.push({ y, fichier, ecart: Math.round(ecart), ...etat });
  }
  // Retour : on remonte par les mêmes positions.
  const retours = [];
  for (const y of [...vignettes.keys()].reverse()) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(700);
    const a = vignettes.get(y);
    const b = await vignette(await page.screenshot(), w, h);
    let d = 0;
    for (let k = 0; k < a.length; k += 1) d += Math.abs(a[k] - b[k]);
    const ecart = d / a.length;
    if (ecart > SEUIL_RETOUR) {
      const section = await page.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('main > *, footer')?.id ?? '?');
      retours.push({ y, section, ecart: Math.round(ecart * 10) / 10 });
    }
  }
  rapport.push({ resolution: `${w}x${h}`, total, scenes, erreurs, echecs, ecrans, retours });
  await page.close();
  const vides = ecrans.filter((e) => e.ecart < 12);
  console.log(`${w}x${h} : ${Math.round(total / h)} écrans, ${erreurs.length} erreurs JS, ${echecs.length} échecs média, ${vides.length} écrans quasi vides, débordement max ${Math.max(...ecrans.map((e) => e.debord))} px, ${retours.length} positions différentes au retour`);
  for (const r of retours) console.log('   retour ≠ aller', JSON.stringify(r));
}
fs.writeFileSync(path.join(dossier, 'rapport.json'), JSON.stringify(rapport, null, 2));
await navigateur.close();
