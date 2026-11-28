// Génère les copies optimisées (WebP, plusieurs largeurs) des images de scène.
// Originaux : media-originaux/*.png (non versionnés, voir README).
// Sortie : public/media/images/<nom>.webp (pleine taille) et <nom>-<largeur>.webp.
// Usage : node scripts/optimiser-images.mjs
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const source = path.resolve('media-originaux');
const sortie = path.resolve('public/media/images');
const largeurs = { paysage: [640, 1024], portrait: [480, 800] };

fs.mkdirSync(sortie, { recursive: true });
for (const fichier of fs.readdirSync(source).filter((f) => f.endsWith('.png')).sort()) {
  const nom = path.basename(fichier, '.png');
  const img = sharp(path.join(source, fichier));
  const { width = 0, height = 0 } = await img.metadata();
  const liste = width > height ? largeurs.paysage : largeurs.portrait;
  await img.clone().webp({ quality: 78, effort: 6 }).toFile(path.join(sortie, `${nom}.webp`));
  for (const l of liste) {
    await img.clone().resize({ width: l }).webp({ quality: 74, effort: 6 }).toFile(path.join(sortie, `${nom}-${l}.webp`));
  }
  console.log(`${nom} : ${width}×${height} → ${[width, ...liste].join(', ')} px`);
}
