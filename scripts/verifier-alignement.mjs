// Vérifie que chaque paire OFF/ON est superposable sans dédoublement :
// mêmes dimensions, puis recherche du décalage (en pixels) qui aligne le mieux
// les contours des deux images. Un décalage de 0,0 signifie un alignement parfait.
// Usage : node scripts/verifier-alignement.mjs
import sharp from 'sharp';
import path from 'node:path';

const W = 280; // largeur d'analyse (≈ 1/4 de l'original)
const bords = async (f) => {
  const { data, info } = await sharp(f).resize({ width: W }).greyscale().normalise().raw().toBuffer({ resolveWithObject: true });
  const g = new Float32Array(info.width * info.height);
  for (let y = 1; y < info.height - 1; y++) for (let x = 1; x < info.width - 1; x++) {
    const i = y * info.width + x;
    g[i] = Math.abs(data[i + 1] - data[i - 1]) + Math.abs(data[i + info.width] - data[i - info.width]);
  }
  return { g, w: info.width, h: info.height };
};

let ok = true;
for (const n of ['vit-01', 'vit-02', 'vit-03']) {
  const fOff = path.resolve(`media-originaux/${n}-off.png`), fOn = path.resolve(`media-originaux/${n}-on.png`);
  const [mOff, mOn] = await Promise.all([sharp(fOff).metadata(), sharp(fOn).metadata()]);
  const memesDim = mOff.width === mOn.width && mOff.height === mOn.height;
  const a = await bords(fOff), b = await bords(fOn);
  let best = { dx: 0, dy: 0, s: -Infinity };
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    let s = 0;
    for (let y = 6; y < a.h - 6; y++) for (let x = 6; x < a.w - 6; x++) s += a.g[y * a.w + x] * b.g[(y + dy) * a.w + x + dx];
    if (s > best.s) best = { dx, dy, s };
  }
  const echelle = (mOff.width ?? W) / W;
  const bon = memesDim && best.dx === 0 && best.dy === 0;
  ok &&= bon;
  console.log(`${n} : ${mOff.width}×${mOff.height} / ${mOn.width}×${mOn.height} · décalage optimal ${best.dx},${best.dy} (≈ ${Math.round(best.dx * echelle)},${Math.round(best.dy * echelle)} px à pleine taille) → ${bon ? 'aligné' : 'À VÉRIFIER'}`);
}
process.exit(ok ? 0 : 1);
