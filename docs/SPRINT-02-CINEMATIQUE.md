# Sprint 02 — Expérience cinématographique « De l'obscurité vers la lumière »

Date : 27 novembre 2026. Branche : `feat/cinematic-experience` (rien n'est poussé ni déployé).

## Le récit

| Scène | Contenu | Technique |
|---|---|---|
| 01 L'étincelle | Point doré, nom ULLUMI, « Tout commence par une lumière. » | CSS seul (moins de 1,5 s), non bloquant, lien « Passer directement aux forfaits » |
| 02 La rue | `rue-01` plein écran, h1 « Votre commerce mérite d'être vu. » | Travelling avant vers le point de fuite (51 %, 60 %), brume, textes au défilement |
| 03-05 Les vitrines | Rénovation, barbier, garage : OFF puis ON | Fondu d'opacité GSAP synchronisé au défilement, point doré qui s'allume, lueur |
| 06 Le savoir-faire | Services actuels et façon de travailler | Liste éditoriale, apparitions douces |
| 07 Le diagnostic | Aperçu d'une console, six vérifications « À venir » | Aucune analyse, aucune requête externe, avertissement Loi 25 |
| 08 L'aube | `aub-01`, « Et si on allumait votre vitrine ? », signature | La nuit se retire, le soleil (point doré) se lève, l'en-tête passe au jour |
| Le jour | Forfaits, processus, à propos, FAQ, contact | Contenu existant, inchangé, sur fond Aurore |

Le point doré : intro, phrase de chaque vitrine (s'allume avec elle), fil de progression à droite (≥ 1100 px), soleil de l'aube, contact final, et dans les boutons d'appel quand un contact réel existera. Il ne remplace jamais le curseur et ne capte aucun clic.

## Décisions techniques

| Décision | Raison |
|---|---|
| Scènes longues en `position: sticky` + GSAP ScrollTrigger en `scrub` | Le défilement reste natif : aucun détournement, aucune capture de la molette |
| Une seule dépendance ajoutée : `gsap` 3.15.1 (licence standard gratuite) | ScrollTrigger inclus; pas de Lenis (inutile), pas de Three.js |
| `public/js/init.js` bloquant (≈ 600 octets) | Pose `js` / `cine` avant l'affichage : aucun décalage de mise en page; filet de sécurité de 4 s si le module ne démarre pas |
| Trois niveaux : sans JS, mouvement réduit, mouvement complet | Sans JS : page statique, vitrines allumées. Mouvement réduit : pas de scène longue ni de zoom, les vitrines s'allument en simple fondu. Mouvement complet : récit au défilement |
| Fondu OFF/ON plutôt que vidéo pour les vitrines | Contrôle exact de la lumière, aucune déformation, poids réduit. Les paires ont été vérifiées : mêmes dimensions (1122 × 1402), décalage optimal 0,0 |
| `SceneMedia` : image, paire OFF/ON ou vidéo | Une vidéo n'est rendue que si le fichier existe dans `public/media/videos/`; elle n'est chargée qu'à l'approche de la scène. Sinon l'image reste |
| WebP en 3 largeurs, `width`/`height` déclarés, chargement différé sauf la rue | 21 à 200 Ko par image selon l'écran |
| CSP : ajout de `media-src 'self'` seulement | Nécessaire aux futures vidéos locales; le reste de la CSP est intact |
| Ports 4700 (dev) et 4701 (tests) | 4321 est réservé par Hyper-V sous Windows |
| Démos Framer : champ `url` de `demos` dans `offre.ts` | Dès qu'une adresse `https://` est saisie, le bouton « Explorer la démonstration » apparaît dans la vitrine correspondante. Simple lien sortant : CSP inchangée |
| Services futurs : `servicesFuturs` avec `publie: false` | Rien ne s'affiche tant qu'un service n'est pas validé |
| `HeroHorizon.astro` retiré | Remplacé par le récit; il reste dans l'historique Git (`main`) |

## Résultats des tests (local, WSL Ubuntu, Node 22.23.5, Chromium 1243 sans tête)

- `astro check` : 0 erreur, 0 avertissement.
- `npm run build` : 3 pages, aucun script ni style en ligne dans le HTML.
- Playwright : **25 tests réussis sur 25**.
  - Accueil et confidentialité à 320, 390, 768, 1024, 1440 et 1920 px : aucun débordement horizontal, aucune violation axe (WCAG 2.0, 2.1, 2.2 A et AA), aucune erreur de console sous la vraie CSP.
  - Les huit images sont servies; chaque paire OFF/ON a exactement la même position et la même taille à l'écran.
  - La vitrine passe de l'opacité < 0,1 à > 0,95 au défilement.
  - L'aube fait passer l'en-tête au jour.
  - Mouvement réduit : pas de scène longue, textes visibles, vitrines allumées, axe sans violation sur la page entière.
  - Sans JavaScript : h1 présent, vitrines allumées, tout le contenu visible.
  - Prix inchangés (650 $, 950 $, 40 $ / mois), aucun bouton « Discutons » sans coordonnées réelles, aucune forme ni faux résultat dans le diagnostic, trois mentions « Concept fictif ».
  - Aucune violation CSP pendant un parcours complet animé; aucune vidéo demandée tant qu'il n'y en a pas.

## Performance (laboratoire, `scripts/mesurer-performance.mjs`)

Conditions : serveur local `tests/serveur.mjs`, Chromium sans tête, réseau limité (9 Mb/s, 170 ms de latence), processeur ralenti 4×, cache vide.

| Profil | LCP | CLS | Transféré après défilement complet |
|---|---|---|---|
| Mobile 390 px | 640 ms | 0,007 | 461 Ko |
| Ordinateur 1440 px | 632 ms | 0,007 | 997 Ko |

Le script d'animation pèse 117 Ko non compressé (≈ 45 Ko compressé). Ce sont des mesures de laboratoire : refaire la mesure avec PageSpeed Insights une fois le site en ligne. L'INP n'est pas mesurable sans interaction réelle; la page n'a aucun gestionnaire lourd (seul le défilement est écouté, par ScrollTrigger).

## Limites connues

- La mesure LCP du navigateur retient un petit texte de l'intro, car le nom et la phrase apparaissent en fondu; l'affichage perçu reste sous 1,5 s.
- Sur iPhone, la barre d'adresse qui se replie peut faire varier légèrement la hauteur des scènes (unités `svh` utilisées pour la limiter).
- Le contenu de l'aube dépend de l'image : si `aub-01` est remplacée, revérifier le contraste du titre (voile clair `aube__clarte`).
- Testé dans Chromium seulement. Firefox et Safari restent à vérifier à la main avant le lancement.

## Avant de publier

1. Fournir un moyen de contact réel dans `src/config/site.ts` (les boutons réapparaissent seuls).
2. Fusionner `feat/cinematic-experience` dans `main` après validation, puis pousser sur GitHub (dépôt privé).
3. Créer le projet Cloudflare Pages (voir README), `NODE_VERSION` = `22.23.5`.
4. Activer HSTS seulement après avoir vérifié https://ullumi.com et https://www.ullumi.com.
