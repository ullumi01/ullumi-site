// Génère les copies optimisées (WebP, plusieurs largeurs) des images de scène.
// Originaux : media-originaux/*.png (non versionnés, voir README).
// Sortie : public/media/images/<nom>.webp (pleine taille, 1920 px au plus) et <nom>-<largeur>.webp.
// Recadrages mobiles : <nom>-portrait-<largeur>.webp, une bande verticale 9:16
// centrée sur le point de fuite (aucune image nouvelle : un simple recadrage).
// Usage : node scripts/optimiser-images.mjs            (toutes les images)
//         node scripts/optimiser-images.mjs rue-02-matin  (seulement celles nommées)
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const source = path.resolve('media-originaux');
const sortie = path.resolve('public/media/images');
const largeurs = { paysage: [640, 1024], portrait: [480, 800] };
const MAX = 1920;
/** Images à décliner en portrait pour les téléphones : centre horizontal de la bande, en fraction. */
const recadrages = { 'rue-01': 0.51, 'rue-01-allumee': 0.51, 'rue-02-matin': 0.495 };
/**
 * Images qui doivent se superposer exactement à une autre (fondu OFF → ON) :
 * ramenées aux dimensions de leur référence avant toute déclinaison.
 */
const superpositions = { 'rue-01-allumee': 'rue-01.png' };
const noms = process.argv.slice(2);

fs.mkdirSync(sortie, { recursive: true });
for (const fichier of fs.readdirSync(source).filter((f) => f.endsWith('.png')).sort()) {
  const nom = path.basename(fichier, '.png');
  if (noms.length && !noms.includes(nom)) continue;
  let img = sharp(path.join(source, fichier));
  if (nom in superpositions) {
    const ref = await sharp(path.join(source, superpositions[nom])).metadata();
    img = sharp(await img.resize(ref.width, ref.height, { fit: 'fill' }).png().toBuffer());
  }
  const { width = 0, height = 0 } = await img.metadata();
  const liste = width > height ? largeurs.paysage : largeurs.portrait;
  await img.clone().resize({ width: Math.min(width, MAX), withoutEnlargement: true }).webp({ quality: 78, effort: 6 }).toFile(path.join(sortie, `${nom}.webp`));
  for (const l of liste) {
    await img.clone().resize({ width: l }).webp({ quality: 74, effort: 6 }).toFile(path.join(sortie, `${nom}-${l}.webp`));
  }
  if (nom in recadrages) {
    const w = Math.round((height * 9) / 16);
    const left = Math.max(0, Math.min(width - w, Math.round(width * recadrages[nom] - w / 2)));
    const bande = img.clone().extract({ left, top: 0, width: w, height });
    for (const l of [480, 720]) {
      await bande.clone().resize({ width: Math.min(l, w) }).webp({ quality: 76, effort: 6 }).toFile(path.join(sortie, `${nom}-portrait-${l}.webp`));
    }
  }
  console.log(`${nom} : ${width}×${height} → ${[Math.min(width, MAX), ...liste].join(', ')} px${nom in recadrages ? ' + portrait 480, 720' : ''}`);
}
