// Captures des scènes de l'accueil, à plusieurs largeurs.
// Prérequis : npm run build, puis node tests/serveur.mjs (port 4701).
// Usage : node scripts/captures.mjs [dossier] [largeurs séparées par des virgules]
// Les captures servent à la revue visuelle ; elles ne sont pas versionnées.
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const dossier = path.resolve(process.argv[2] ?? 'captures');
const largeurs = (process.argv[3] ?? '320,390,768,1024,1440,1920').split(',').map(Number);
const base = process.env['BASE_URL'] ?? 'http://localhost:4701';
fs.mkdirSync(dossier, { recursive: true });

/** [nom, sélecteur, progression dans la scène (0 = haut de la scène en haut de l'écran)] */
const plans = [
  ['01-etincelle', null, 0],
  ['02-rue-debut', '[data-rue]', 0.08],
  ['02-rue-fin', '[data-rue]', 0.7],
  ['03-renovation-eteinte', '#renovation', 0.05],
  ['03-renovation-allumee', '#renovation', 0.8],
  ['04-barbier-allume', '#barbier', 0.8],
  ['05-garage-allume', '#garage', 0.8],
  ['06-savoir-faire', '#services', -0.02],
  ['07-diagnostic', '#diagnostic', 0.1],
  ['08-aube-nuit', '#aube', 0.05],
  ['08-aube-jour', '#aube', 0.85],
  ['09-forfaits', '#forfaits', -0.05],
  ['10-contact', '#contact', -0.1],
];

const navigateur = await chromium.launch(process.env['PW_CHROMIUM_PATH'] ? { executablePath: process.env['PW_CHROMIUM_PATH'] } : {});
const erreurs = [];
for (const largeur of largeurs) {
  const hauteur = largeur < 768 ? 844 : largeur < 1100 ? 1024 : 900;
  const page = await navigateur.newPage({ viewport: { width: largeur, height: hauteur } });
  page.on('pageerror', (e) => erreurs.push(`${largeur}px : ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') erreurs.push(`${largeur}px : ${m.text()}`); });
  await page.goto(base + '/', { waitUntil: 'load' });
  await page.waitForTimeout(1800);
  for (const [nom, sel, p] of plans) {
    await page.evaluate(([s, prog]) => {
      if (!s) { window.scrollTo(0, 0); return; }
      const el = s.startsWith('#') && !document.querySelector(s)?.matches('section') ? document.querySelector(s).closest('section') : document.querySelector(s);
      const haut = el.getBoundingClientRect().top + window.scrollY;
      // Les scènes courtes n'ont plus une course artificielle d'un écran : rester
      // dans la vraie zone sticky évite de capturer le fond de la section suivante.
      const course = Math.max(el.offsetHeight - window.innerHeight, 0);
      window.scrollTo(0, haut - 68 + prog * course);
    }, [sel, p]);
    await page.waitForTimeout(1600);
    await page.screenshot({ path: path.join(dossier, `${largeur}-${nom}.png`) });
  }
  const debordement = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (debordement) erreurs.push(`${largeur}px : débordement horizontal de ${debordement}px`);
  await page.close();
  console.log(`${largeur} px : ${plans.length} captures`);
}
await navigateur.close();
console.log(erreurs.length ? `Problèmes :\n${erreurs.join('\n')}` : 'Aucune erreur de console, aucun débordement horizontal.');
