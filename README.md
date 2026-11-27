# ULLUMI — site officiel

Site vitrine d'ULLUMI Studio web (ullumi.com). Astro en génération statique, TypeScript strict, CSS natif, hébergé sur Cloudflare Pages. Charte : « Lever du jour sur le fleuve » v4. Concept visuel : « L'horizon » (voir `docs/CONCEPTS.md`).

## Démarrer

```bash
npm ci            # installe les dépendances (Node 22.23+)
npm run dev       # http://localhost:4321
npm run check     # vérification TypeScript (strictest)
npm run build     # génère dist/
npm run test:e2e  # tests Playwright (construit d'abord avec npm run build)
```

Première fois avec les tests : `npx playwright install chromium`.
Les tests servent `dist/` avec les vrais en-têtes de `public/_headers` (CSP comprise), grâce à `tests/serveur.mjs`.

## Où modifier quoi

| Je veux changer… | Fichier |
|---|---|
| Nom, slogan, villes, titre SEO, **moyen de contact** | `src/config/site.ts` |
| Forfaits, prix, services, démos, étapes, FAQ, maintenance | `src/config/offre.ts` |
| Couleurs, tailles, espacements | `src/styles/tokens.css` |
| Mise en page de l'accueil | `src/styles/home.css` et `src/pages/index.astro` |
| Illustration d'accueil (soleil, commerces, fleuve) | `src/components/HeroHorizon.astro` |
| Logo dans le site | `src/components/Logo.astro` |
| Fichiers de marque (SVG, PNG) | `public/brand/` (voir `docs/MARQUE.md`) |
| Politique de confidentialité | `src/pages/confidentialite.astro` |
| En-têtes de sécurité | `public/_headers` |

**Contact.** Tant que `contact` est vide dans `site.ts`, les boutons « Discutons de votre projet » sont masqués et la section Contact affiche « Mes coordonnées seront publiées ici très bientôt ». Ajoute seulement un moyen réel et validé (téléphone, courriel actif ou LinkedIn), puis relance `npm run build`. Mets aussi la date à jour dans `privacyUpdated`.

## Structure

```
src/
  pages/        index.astro, confidentialite.astro, 404.astro
  layouts/      Base.astro (balises SEO, Open Graph, JSON-LD)
  components/   Header (menu mobile sans JS obligatoire), Footer, Logo, HeroHorizon, SectionHead
  styles/       tokens.css, global.css, home.css
  config/       site.ts, offre.ts (tout le contenu modifiable)
  content/, lib/  réservés aux prochains sprints
public/         _headers, robots.txt, favicon.svg, apple-touch-icon.png, brand/, js/menu.js
tests/          accueil.spec.ts, serveur.mjs
docs/           CONCEPTS.md, MARQUE.md, SPRINT-01.md
.github/        CI (check, build, tests) et Dependabot
```

## Déployer sur Cloudflare Pages

1. Pousse le projet sur GitHub (dépôt **privé** `ullumi-site`).
2. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → `ullumi-site`, branche `main`.
3. Framework preset : **Astro**. Build command : `npm run build`. Output directory : `dist`.
4. Variable d'environnement : `NODE_VERSION` = `22`.
5. Après le premier déploiement : Custom domains → ajoute `ullumi.com` et `www.ullumi.com`.
6. Teste https://ullumi.com et https://www.ullumi.com, **puis seulement** active HSTS dans `public/_headers` (commence à `max-age=300`).
7. Vérifie les en-têtes sur developer.mozilla.org/observatory.

## Sécurité

- CSP stricte : aucun script, style, police ou image externe. Tout est servi depuis le domaine.
- Aucun script ni style en ligne. Le seul script (`public/js/menu.js`) est une amélioration : le menu fonctionne aussi sans lui.
- Manrope hébergée localement (`@fontsource-variable/manrope`), sans Google Fonts.
- Aucun témoin, aucun traceur, aucun secret dans le dépôt.
- Dependabot vérifie les dépendances chaque semaine.
- Le site ne prétend nulle part être invulnérable ni « conforme à la Loi 25 ».

## Résultats du Sprint 01

Voir `docs/SPRINT-01.md`.
