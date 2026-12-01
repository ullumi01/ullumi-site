# ULLUMI — site officiel

Site public d’ULLUMI, studio web, design et communication à Longueuil. Astro en génération statique, Manrope locale, identité Lucarne II et déploiement Cloudflare Workers avec assets statiques.

## Développement et validation

```bash
npm ci
npm test       # check Astro, build et vérification Playwright
npm run preview
```

La prévisualisation est disponible sur `http://localhost:8082/`. La suite `npm test` vérifie les 19 routes à 1440, 390 et 320 px. L’audit accessibilité multinavigateur se lance avec `node tools/audit.cjs` après démarrage de la prévisualisation.

## Routes publiques

Accueil, `/services/`, `/projets/`, `/studio/`, `/lab/`, `/contact/`, `/confidentialite/` et les démonstrations sectorielles sous `/demos/`.

Le contact utilise temporairement un parcours `mailto:` honnête vers `contact@ullumi.com`. Le bouton prépare le message dans le logiciel de courriel du visiteur ; aucun envoi ni faux succès n’est simulé par le site.

## Déploiement

La configuration Cloudflare est conservée dans `wrangler.jsonc`. Vérifier le build local, le contact et la sauvegarde avant toute publication. Ne pas modifier le DNS ni les secrets depuis ce dépôt.

## Structure

- `src/` : pages, composants, démonstrations et scripts.
- `public/` : marque officielle, médias et en-têtes de sécurité.
- `tools/` : vérification fonctionnelle et audit axe.
- `docs/` : documents historiques et commerciaux conservés.
