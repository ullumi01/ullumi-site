# ULLUMI — site officiel

Site vitrine d'ULLUMI Studio web (ullumi.com). Astro en génération statique, TypeScript strict, CSS natif, hébergé sur Cloudflare Pages. Charte : « Lever du jour sur le fleuve » v4. Concept visuel : « De l'obscurité vers la lumière », un récit cinématographique au défilement (voir `docs/SPRINT-02-CINEMATIQUE.md`).

## Démarrer

```bash
npm ci            # installe les dépendances (Node 22.23+)
npm run dev       # http://localhost:4700 (4321 est réservé par Hyper-V sous Windows)
npm run check     # vérification TypeScript (strictest)
npm run build     # génère dist/
npm run test:e2e  # tests Playwright sur http://localhost:4701 (construit d'abord avec npm run build)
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
| Textes et images des scènes (rue, vitrines, aube) | `src/config/scenes.ts` |
| Adresse des démos Framer (bouton « Explorer la démonstration ») | champ `url` de `demos` dans `src/config/offre.ts` |
| Animations au défilement | `src/scripts/` et `src/styles/cinematic.css` |
| Images des scènes | `media-originaux/*.png` puis `node scripts/optimiser-images.mjs` |
| Vidéos des scènes (facultatives) | `public/media/videos/` (voir plus bas) |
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
  components/   Header (menu mobile sans JS obligatoire), Footer, Logo, SectionHead
    cinematic/  Intro, Street, Storefront, Sunrise, SceneMedia, GoldenLight, ScrollProgress, SceneLabel
    commercial/ Services, DiagnosticPreview, Pricing, Contact
  scripts/      cinematic.ts (entrée), scroll-narrative.ts, storefront-light.ts, scene-video.ts, motion-preferences.ts
  styles/       tokens.css, global.css, home.css, cinematic.css
  config/       site.ts, offre.ts, scenes.ts (tout le contenu modifiable)
  content/, lib/  réservés aux prochains sprints
public/         _headers, robots.txt, favicon.svg, apple-touch-icon.png, brand/, js/ (init.js, menu.js), media/images/, media/videos/
scripts/        optimiser-images.mjs, verifier-alignement.mjs, captures.mjs, mesurer-performance.mjs
media-originaux/  PNG sources des huit images (non versionnés)
tests/          accueil.spec.ts, cinematique.spec.ts, serveur.mjs
docs/           CONCEPTS.md, MARQUE.md, SPRINT-01.md, SPRINT-02-CINEMATIQUE.md
.github/        CI (check, build, tests) et Dependabot
```

## Images et vidéos des scènes

- **Images.** Les huit PNG sources vont dans `media-originaux/` (rue-01, vit-01-off, vit-01-on, vit-02-off, vit-02-on, vit-03-off, vit-03-on, aub-01). Ce dossier n'est pas versionné (18 Mo) : garde-en une copie de sauvegarde. `node scripts/optimiser-images.mjs` génère les WebP de `public/media/images/` (3 largeurs chacune), qui eux sont versionnés. `node scripts/verifier-alignement.mjs` confirme que chaque paire OFF/ON se superpose sans décalage.
- **Vidéos (facultatives).** Dépose `vid-01-rue.mp4` ou `vid-05-aube.mp4` dans `public/media/videos/`, puis relance le build : la vidéo s'affiche par-dessus l'image, n'est chargée qu'à l'approche de la scène et jamais avec « réduire les animations ». Vise 1080p, 24 i/s, sans son, moins de 3 Mo. Pour les vitrines, le fondu OFF/ON reste la méthode retenue.
- **Captures et mesures.** Après `npm run build` et `node tests/serveur.mjs` : `node scripts/captures.mjs` (captures des scènes aux six largeurs) et `node scripts/mesurer-performance.mjs` (LCP et CLS en laboratoire).

## Déployer sur Cloudflare Pages

1. Pousse le projet sur GitHub (dépôt **privé** `ullumi-site`).
2. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → `ullumi-site`, branche `main`.
3. Framework preset : **Astro**. Build command : `npm run build`. Output directory : `dist`.
4. Variable d'environnement : `NODE_VERSION` = `22.23.5` (le projet exige 22.23.4 ou plus).
5. Après le premier déploiement : Custom domains → ajoute `ullumi.com` et `www.ullumi.com`.
6. Teste https://ullumi.com et https://www.ullumi.com, **puis seulement** active HSTS dans `public/_headers` (commence à `max-age=300`).
7. Vérifie les en-têtes sur developer.mozilla.org/observatory.

## Sécurité

- CSP stricte : aucun script, style, police ou image externe. Tout est servi depuis le domaine.
- Aucun script ni style en ligne. Les scripts (`public/js/`, module des animations) sont des améliorations : tout le contenu reste lisible sans JavaScript. GSAP pose ses styles par le CSSOM, ce que la CSP autorise; un test parcourt la page animée et vérifie qu'aucune violation n'est signalée.
- `media-src 'self'` a été ajouté à la CSP pour les futures vidéos, servies depuis le domaine.
- Manrope hébergée localement (`@fontsource-variable/manrope`), sans Google Fonts.
- Aucun témoin, aucun traceur, aucun secret dans le dépôt.
- Dependabot vérifie les dépendances chaque semaine.
- Le site ne prétend nulle part être invulnérable ni « conforme à la Loi 25 ».

## Résultats

Voir `docs/SPRINT-01.md` et `docs/SPRINT-02-CINEMATIQUE.md`.
