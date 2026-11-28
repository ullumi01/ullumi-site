// Génère les fichiers dérivés de l'identité Lucarne II à partir des SVG officiels
// de public/brand/lucarne-ii/ (aucune forme redessinée, seulement des exports).
// Usage : node scripts/generer-marque.mjs
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const marque = path.resolve('public/brand/lucarne-ii');
const lire = (n) => fs.readFileSync(path.join(marque, n));
const minuit = { r: 16, g: 42, b: 67, alpha: 1 };

// Favicon : la version dédiée 16 px, alignée sur la grille de pixels.
fs.copyFileSync(path.join(marque, 'favicon-16.svg'), path.resolve('public/favicon.svg'));

// Icône d'application 512 px (JSON-LD) et icône Apple 180 px.
// iOS remplit la transparence en noir : on pose l'icône sur Minuit (fond permis),
// iOS applique ensuite son propre arrondi.
await sharp(lire('icone-app-512.svg'), { density: 300 }).resize(512, 512).png().toFile(path.join(marque, 'icone-app-512.png'));
await sharp(lire('icone-app-512.svg'), { density: 300 }).resize(180, 180).flatten({ background: minuit }).png().toFile(path.resolve('public/apple-touch-icon.png'));

// Image de partage 1200 × 630 : logo horizontal inversé centré sur Minuit.
// Largeur 600 px : hauteur 145 px, module (¼ du symbole) ≈ 36 px, largement dégagé.
const logo = await sharp(lire('ullumi-horizontal-inverse.svg'), { density: 600 }).resize({ width: 600 }).png().toBuffer();
const { height = 0 } = await sharp(logo).metadata();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: minuit } })
  .composite([{ input: logo, left: 300, top: Math.round((630 - height) / 2) }])
  .png()
  .toFile(path.resolve('public/brand/lucarne-ii/ullumi-partage.png'));

console.log('favicon.svg, apple-touch-icon.png, icone-app-512.png, ullumi-partage.png générés.');
