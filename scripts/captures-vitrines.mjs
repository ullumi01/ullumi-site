// Captures des trois vitrines plein écran à plusieurs étapes du montage, en défilement réel
// (aller puis retour). Usage : node tests/serveur.mjs & node scripts/captures-vitrines.mjs [dossier]
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const sortie = path.resolve(process.argv[2] ?? 'captures/vitrines');
fs.mkdirSync(sortie, { recursive: true });
const tailles = [[1920, 1080], [1440, 900], [1280, 800], [1024, 768], [768, 1024], [430, 932], [390, 844], [360, 800]];
const etapes = [0.05, 0.4, 0.75, 0.97];
const navigateur = await chromium.launch();
const bilan = [];
for (const [l, h] of tailles) {
  const page = await navigateur.newPage({ viewport: { width: l, height: h } });
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  await page.goto((process.env['BASE_URL'] ?? 'http://localhost:4701') + '/', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.documentElement.classList.contains('cine-pret'));
  for (const id of ['renovation', 'barbier', 'garage']) {
    for (const f of etapes) {
      await page.evaluate(([s, fr]) => {
        const el = document.querySelector(`#${s}`);
        const haut = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, haut + fr * (el.offsetHeight - window.innerHeight));
      }, [id, f]);
      await page.waitForTimeout(900);
      // Contrôles : aucun bord découvert (la caméra couvre le cadre), texte lisible dans l'écran.
      const mesure = await page.evaluate((s) => {
        const sc = document.querySelector(`#${s}`);
        const cadre = sc.querySelector('.scene__cadre').getBoundingClientRect();
        const cam = sc.querySelector('[data-vitrine-camera]').getBoundingClientRect();
        const ph = sc.querySelector('[data-vitrine-phrase]').getBoundingClientRect();
        const ap = sc.querySelector('[data-apercu]')?.getBoundingClientRect();
        return {
          couvre: cam.left <= cadre.left + 1 && cam.right >= cadre.right - 1 && cam.top <= cadre.top + 1 && cam.bottom >= cadre.bottom - 1,
          texteDansEcran: ph.top >= cadre.top - 1 && ph.bottom <= cadre.bottom + 1 && ph.left >= -1 && ph.right <= innerWidth + 1,
          apercuLargeur: ap ? Math.round((ap.width / cadre.width) * 100) : null,
        };
      }, id);
      bilan.push({ taille: `${l}x${h}`, id, f, ...mesure });
      await page.screenshot({ path: path.join(sortie, `${l}x${h}-${id}-${String(Math.round(f * 100)).padStart(2, '0')}.png`) });
    }
  }
  if (erreurs.length) bilan.push({ taille: `${l}x${h}`, erreurs });
  await page.close();
}
await navigateur.close();
fs.writeFileSync(path.join(sortie, 'bilan.json'), JSON.stringify(bilan, null, 1));
const defauts = bilan.filter((b) => b.erreurs || b.couvre === false || b.texteDansEcran === false);
console.log(`${bilan.length} mesures, ${defauts.length} défauts`);
for (const d of defauts) console.log(JSON.stringify(d));
