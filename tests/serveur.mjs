// Petit serveur statique pour les tests : sert dist/ avec les en-têtes de
// public/_headers (dont la CSP), comme Cloudflare Pages le fera en production.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const racine = path.resolve('dist');
const port = Number(process.env['PORT'] ?? 4701);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.webp': 'image/webp', '.avif': 'image/avif', '.mp4': 'video/mp4', '.json': 'application/json' };

// Lecture simple de _headers : seules les règles « /* » sont appliquées ici.
const entetes = {};
let bloc = null;
for (const ligne of fs.readFileSync(path.join(racine, '_headers'), 'utf8').split('\n')) {
  if (!ligne.trim() || ligne.trim().startsWith('#')) continue;
  if (!ligne.startsWith(' ')) { bloc = ligne.trim(); continue; }
  if (bloc === '/*') { const i = ligne.indexOf(':'); entetes[ligne.slice(0, i).trim()] = ligne.slice(i + 1).trim(); }
}

http.createServer((req, res) => {
  let chemin = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
  let fichier = path.join(racine, chemin);
  if (!fichier.startsWith(racine)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(fichier) && fs.statSync(fichier).isDirectory()) fichier = path.join(fichier, 'index.html');
  else if (!path.extname(fichier) && fs.existsSync(fichier + '/index.html')) fichier += '/index.html';
  const existe = fs.existsSync(fichier);
  const corps = fs.readFileSync(existe ? fichier : path.join(racine, '404.html'));
  const enTetes = { ...entetes, 'Content-Type': types[path.extname(existe ? fichier : '.html')] ?? 'application/octet-stream', 'Accept-Ranges': 'bytes' };
  // Requêtes partielles (Range), comme Cloudflare : nécessaires pour chercher dans une vidéo.
  const plage = existe && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  if (plage) {
    const debut = plage[1] ? Number(plage[1]) : Math.max(0, corps.length - Number(plage[2]));
    const fin = plage[1] && plage[2] ? Math.min(Number(plage[2]), corps.length - 1) : corps.length - 1;
    res.writeHead(206, { ...enTetes, 'Content-Range': `bytes ${debut}-${fin}/${corps.length}`, 'Content-Length': fin - debut + 1 });
    return res.end(corps.subarray(debut, fin + 1));
  }
  res.writeHead(existe ? 200 : 404, enTetes);
  res.end(corps);
}).listen(port, () => console.log(`Serveur de test : http://localhost:${port}`));
