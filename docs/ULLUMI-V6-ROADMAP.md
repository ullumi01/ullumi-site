# ULLUMI V6 — feuille de route

Document de suivi du brief maître V6 (28 novembre 2026). Branche `feat/cinematic-experience`, dépôt local `~/Projects/ullumi-site`.
Point de restauration avant V6 maître : étiquette locale `v6-reprise` (commit `e140993`).

## État vérifié à la reprise (Sprint 00)

| Élément | Constat |
|---|---|
| Git | Branche `feat/cinematic-experience`, remote `origin` = `github.com/ullumi01/ullumi-site` (rien poussé). Identité locale `ullumi01` (noreply). Deux anciens commits (`046df10`, `e38f0e6`) signés « Ton Nom » : réécriture d'historique **non faite**, elle exige une autorisation. |
| Modifications locales | `scripts/mesurer-performance.mjs` modifié hors commit (délais de sécurité CDP) : conservé et commité en Sprint 00. |
| Tests | `astro check` 0 erreur ; build OK ; Playwright **100 / 100**. |
| Higgsfield | CLI 1.2.2 dans nvm Node 26 ; solde **75,25** crédits ; enveloppe Home 60, dépensé 24,75, reste 35,25. |
| Médias générés | `media-originaux/` : rue-01, rue-01-allumee, vid-01-rue-1080, vit-0{1,2,3}-large-{on,off}, rue-02-matin, aub-01. |
| Écart avec `docs/BACKLOG-V6.md` | Ce document annonçait les « trois paires OFF/ON » intégrées : **faux pour les vitrines plein écran**, aucune image `vit-0x-large` n'est encore dans `public/` ni dans le code. À faire en Sprint 01. |
| Chevauchement des vitrines | Ramené de 1,3 à 0,35 cadre par `f32b289` (texte mobile) : le fondu enchaîné n'est plus complet. À reprendre avec les vitrines plein écran. |

## Sprints

| Sprint | Tâches | Critères d'acceptation | Statut | Commit |
|---|---|---|---|---|
| 00 Reprise | Inspection, Git, médias, tests, point de restauration, backlog | Tests verts, état documenté, étiquette créée | Fait | voir journal |
| 01 Médias | Vitrines 16:9 plein écran OFF/ON, cadrage du garage, travelling 1080p, point culminant, optimisation | Vitrines plein cadre, OFF/ON alignés, poids maîtrisé | Fait et vérifié | voir journal |
| 02 Moteur | Raccords, réversibilité, nettoyage des ScrollTriggers, resize | Aller-retour sans saut ni écran vide | Fait et vérifié | voir journal |
| 03 Direction artistique | Compositions, typographie, espaces vides, sections commerciales | Aucun vide injustifié aux 8 résolutions | Fait et vérifié | voir journal |
| 04 Mobile | Cadrages, durées, tactile, poids | 430, 390, 360 sans régression | Fait et vérifié (reprise) | `9aa6fff` |
| 05 Portfolio et conversion | Démos, CTA, coordonnées | Parcours Découvrir → Contacter | Bloqué partiellement : coordonnées réelles | |
| 06 Qualité et sécurité | Tests, perf, a11y, SEO, CSP, secrets | Rapports documentés | À faire | |
| 07 Final cut | Visionnage complet, avant/après | Film cohérent | À faire | |
| 08 Production | Build, GitHub, Cloudflare, rollback, GO/NO-GO | Procédure prête, verdict | À faire | |

## Décisions

- Aucune nouvelle génération Higgsfield n'est nécessaire pour terminer V6 : les médias validés suffisent.
- Lucarne II reste exclusivement vectoriel (jamais généré par IA).

## Bugs

| Bug | Statut |
|---|---|
| Fondu enchaîné incomplet entre vitrines (chevauchement 0,35) | Corrigé (Sprint 01) : chevauchement 1,15 cadre, fondu de 0,1 cadre, montage précédent terminé juste avant |
| Deux phrases superposées pendant le fondu enchaîné | Corrigé (Sprint 01) : texte sortant masqué en premier, texte entrant après ; test de régression |
| Section suivante transparente captant le pointeur (bouton de démo précédent non cliquable) | Corrigé (Sprint 01) |
| Garage trop petit dans le plan large | Corrigé (Sprint 01) : recadrage 1,42 sur la porte de baie |

## Dépenses Higgsfield

| Lot | Média | Crédits |
|---|---|---|
| A | rue-01-allumee | 2 |
| B | 6 vitrines 16:9 | 12 |
| D | travelling 1080p | 8,75 |
| Hors enveloppe (demande directe du 28 nov.) | Plan vertical d'ouverture 9:16, 10 s, 720p (Seedance 2.5) → `vid-01-rue-mobile` | 70 |
| Total V6 | | **94,75** (enveloppe Home 60 + demande directe 70) |

## Sprint 01 — détail

- Vitrines en plein écran : plan large 16:9 (ordinateur, tablette) et plan vertical d'origine (téléphone, < 768 px). OFF, ON et aperçu dans la même « caméra » : alignement au pixel garanti.
- Trois réalisations distinctes (config/scenes.ts) : atelier frontal, texte en bas à gauche ; barbier éditorial, texte en haut à droite, la caméra glisse le long de la façade ; garage resserré sur la porte de baie.
- Montage en trois temps, réversible : allumage, rapprochement vers la vitre (poussée du côté opposé au texte), révélation de la démo derrière le verre.
- Aperçu placé par calcul (ratio connu du plan, object-fit cover) : juste même avant le chargement différé des images.
- Poids : 18 fichiers vit-0x-large (640, 1024, 1920 px), 2,2 Mo au total, tous en chargement différé ; ~25 à 95 ko servis par image au téléphone et en tablette.
- Vérifié : 103 tests Playwright (100 + 3 nouveaux), astro check 0 erreur, `scripts/captures-vitrines.mjs` : 96 mesures aux 8 résolutions (1920×1080 à 360×800), 0 bord découvert, texte toujours dans l'écran.

## Sprint 02 — détail

- Réversibilité mesurée : `scripts/audit-defilement.mjs` revoit chaque position en remontant et compare l'image à celle de l'aller (seuil 6/255). Avant : 8 positions différentes, toutes dans l'aube. Après : **0 aux 8 résolutions**, 0 erreur JS, 0 échec média, 0 débordement.
- Cause : la vidéo de l'aube (un lever de soleil de 5 s) tournait en boucle ; le soleil disparaissait à chaque reprise et l'image dépendait de l'heure, pas du défilement. Elle suit maintenant la barre de défilement, comme le travelling de la rue : le soleil se lève en descendant, se couche en remontant. Ré-encodée pour la recherche d'image (une image clé toutes les 6), plus une version téléphone 540×720. Ancienne boucle sauvegardée dans `media-originaux/sauvegarde-v6/`.
- Changement de format en cours de visite (rotation d'un téléphone, fenêtre redimensionnée de part et d'autre de 768 px) : les montages dépendant du format (vitrines, rue, intro, aube, éveil) sont reconstruits par `gsap.matchMedia`, qui annule tweens et ScrollTriggers et rend les styles d'origine ; les écouteurs de placement des aperçus sont retirés. Les apparitions éditoriales, jouées une seule fois, sont sorties de ce bloc pour ne jamais redevenir invisibles.
- Nouveau test : passage 1440 → 390 → 844×390 → 1280 au milieu des vitrines, sans erreur, aperçus et extinctions corrects (104 tests).
- Complément (session suivante, même sprint) :
  - Caméra de la rue : avec la vidéo (vrai travelling filmé), la caméra CSS passe de ×1,5 à ×1,07 (×1,04 au téléphone) : plus de zoom numérique empilé sur un travelling physique. Le texte glisse un peu plus vite que la rue (profondeur de premier plan).
  - Téléphone : la rue est un **plan vertical natif** (Seedance 2.5, 9:16, 10 s, généré à partir de `rue-01`) au lieu d'un recadrage du 16:9 : façades plus proches, moins de ciel, le plan finit sur une vitrine éteinte (raccord avec les vitrines). Encodé pour le défilement (576×1024, image clé toutes les 8, 1,2 Mo, sans piste audio). Affiche = première image exacte de la vidéo (`rue-01-vertical-480/720.webp`) : aucun saut au chargement. Point de fuite propre (57 %, 51 %).
  - Retour depuis une démo : le bandeau ramène à `/#<commerce>-demo`, une ancre posée au moment où le site est révélé derrière la vitre (86 % de la course). Défilement natif, aucun script.
  - Retour arrière (cache de navigation) et retour d'onglet : `pageshow` / `visibilitychange` remesurent les montages.
  - Tests : retour `/#barbier-demo` (1440 et 390), rechargement au milieu du parcours, aller-retour navigateur vers une démo.
- Les 2 « écrans quasi vides » à 1920×1080 sont des pages de texte sobres (savoir-faire, forfaits), pas des écrans noirs : traités en Sprint 03 (densité).

## Sprint 03 — détail

- Reprise de l'autre agent (arrêté à la demande d'Ali) : ouverture plein écran avec Lucarne II, slogan et h1, raccord ouverture → rue, plan vertical natif de la rue sur téléphone, ancres de retour depuis les démos, forfaits en colonnes éditoriales (tarifs inchangés). Relu, testé, commité (`c2f6aec`, `12b3623`).
- **Bug corrigé — étapes du processus invisibles** : les descriptions des quatre étapes gardaient la couleur du thème clair (#34495E) sur l'heure bleue, contraste 1,0 : l'œil voyait un grand vide sous les titres. axe-core ne le signalait pas (fond en dégradé, résultat « incomplet »). Nouveau test `tests/contraste.spec.ts` : tout le texte des sections sombres contre la teinte la plus claire du dégradé, seuils AA, 1440 et 390 px.
- **Numérotation des scènes alignée sur le storyboard validé** (00 à 10) : il y avait deux « 04 » (garage, rue qui s'éveille) et deux « 06 ». Désormais 05 L'éveil, 06 Le savoir-faire, 07 La solution (forfaits, processus, diagnostic, FAQ), 08 L'aube, 09 Un nouveau départ, 10 La signature. Les numéros viennent tous de `config/scenes.ts`.
- **Arrivée par une ancre** : le défilement doux du site, interrompu par les recalculs sur un appareil chargé, posait la page avant ou après la vitre révélée (4 échecs sur 12 en charge). Saut immédiat à l'arrivée, pose exacte une fois la page mesurée, défilement doux rétabli ensuite pour le menu. 0 échec sur 40 essais en charge.
- **Mobile, « Ma façon de travailler »** : la rangée à faire glisser collait sa première carte au bord de l'écran (point d'accroche sans marge). Test de régression.
- Écrans signalés « quasi vides » à 1920×1080 : vérifiés à l'œil, ce sont des pages de texte sobres (savoir-faire, forfaits), pas des vides.
- `scripts/capture-sections.mjs` capture désormais en mouvement réduit : la mise en page complète, sans apparitions en attente.

## Sprint 04 — détail

- Travail déplacé dans une copie séparée (`~/Projects/ullumi-site-v6`, branche locale `v6-sprints`) : Ali travaille lui-même dans le dossier principal. Fusion proposée à la fin de chaque sprint, jamais faite d'office.
- Tests : port du serveur configurable (`PORT`, 4701 par défaut). Sans cela, deux copies côte à côte se testaient l'une l'autre. Aucune assertion changée.
- **Poids au chargement sur téléphone : 2,2 Mo → 1,0 Mo.** La vidéo de la rue (1,2 Mo) partait dès l'ouverture, alors que l'affiche est exactement sa première image. Elle se télécharge maintenant au premier défilement. Test de régression.
- Ré-encodage plus léger de la vidéo de la rue évalué : 15 à 25 % de gain seulement, au prix de la netteté. Non retenu.
- `scripts/audit-mobile.mjs` (430, 390, 360) : 0 cible tactile sous 24 px ; parcours de 20 à 23 écrans ; 3,7 Mo pour le parcours complet (médias chargés à l'approche de chaque scène).
- Cadrages téléphone vérifiés en Sprint 01 à 03 (vitrines, rue verticale, éveil en panoramique, rangée « Ma façon de travailler »).

## Blocages

- Coordonnées professionnelles réelles (téléphone, courriel ou LinkedIn) : non fournies ; les boutons de contact restent masqués.
- Push, fusion, déploiement, DNS, HSTS : en attente d'autorisation explicite.
- Réécriture des commits « Ton Nom » : en attente d'autorisation.

## Journal des commits V6 maître

(rempli à chaque sprint)

| Sprint | Commit | Résumé |
|---|---|---|
| 00 | `ea5db1a` | Reprise, feuille de route, script de performance |
| 01 | `bf0242e` | Vitrines plein écran, garage recadré, fondu enchaîné, 3 tests de régression |
| 02 | `eb22eb7` | Aube au défilement, reconstruction au changement de format, audit aller-retour |
| 02-03 (autre agent) | `c2f6aec` | Ouverture plein écran, raccord ouverture → rue, plan vertical natif |
| reprise | `12b3623` | Ancres de retour fiables, forfaits éditoriaux |
| 03 | `60c6e0c` | Processus lisible, numérotation 00-10, rangée mobile, test de contraste |
| outillage | `95b1103` | Port des tests configurable |
| 04 | (ce commit, branche v6-sprints) | Vidéo de la rue au premier défilement, audit mobile |

## Reprise finale — 28 novembre 2026

- Diff repris : optimisation du cadrage mobile de la vitrine garage et correction de la numérotation de la scène « La solution » (07).
- Captures vitrines relancées : `captures-v6/reprise-vitrines/bilan.json`, 96 mesures sur 8 résolutions, 0 défaut.
- Audit mobile relancé : 430×932, 390×844 et 360×800 ; 0 cible tactile sous 24 px ; 1,0–1,1 Mo au chargement, 3,7 Mo maximum sur le parcours.
- `astro check` : 0 erreur, 0 avertissement. `npm run build` : 15 pages statiques générées.
- `npm test` était absent du projet ; script ajouté pour exécuter le check puis Playwright.
- Audit de défilement lourd : captures desktop générées mais rapport complet non écrit avant arrêt de Chromium ; à compléter avec une exécution par résolution si nécessaire. Aucun défaut confirmé par les tests historiques ni par les audits disponibles.
- Commit de reprise : `9aa6fff` (`V6 reprise : valider mobile et chaîne de tests`).

## Simplification — 28 novembre 2026

- Baseline navigateur : 19 087 px desktop / 18 359 px mobile ; 15 blocs principaux.
- Nouveau montage : 15 201 px desktop / 16 373 px mobile, sans supprimer les trois démos ni les routes secondaires.
- Rue, vitrines, éveil et aube raccourcis ; le chevauchement excessif des vitrines a été remplacé par un passage bref et lisible.
- Services : suppression des rappels de forfaits/prix déjà présentés dans l’acte Solution.
- Média : la seconde image de rue n’est plus prioritaire ; au démarrage mesuré, 1,56 Mo desktop et 0,55 Mo mobile, aucune vidéo téléchargée.
- Captures finales : `captures-v6/simplifie-final/` et `captures-v6/simplifie-final-1440/`, 13 scènes par résolution, sans erreur de console ni débordement horizontal.
- Tests finaux : `npm test` — 135 tests passés ; `npm run build` — 15 pages générées.

## Final Minimalist Cut — 28 novembre 2026

- Parcours Home ramené à **11 blocs principaux** structurés en cinq actes : ouverture, transformation, portfolio, services/solution, conclusion.
- Mesure navigateur finale : **11 694 px desktop (1440×900)** et **11 503 px mobile (390×844)**. La cible indicative de 8–10 kpx n’est pas forcée : une course minimale a été conservée pour préserver les montages ScrollTrigger, les retours arrière et l’accessibilité.
- Les contenus détaillés restent accessibles dans des `details` compacts : à propos, services, processus, diagnostic, FAQ, inclusions et maintenance. Les tarifs restent inchangés : 650 $, 950 $, 40 $ / mois.
- Correction de redimensionnement : les positions ScrollTrigger sont rafraîchies après une rotation ou un changement de hauteur de fenêtre dans le même format CSS.
- Captures finales vérifiées : `captures-v6/final-minimal-desktop/` et `captures-v6/final-minimal-mobile/`, 13 scènes par résolution ; aucune erreur console ni débordement horizontal.
- Validation : `npm run check` sans diagnostic ; `npm run build` — 15 pages statiques ; `npm test` — **135 tests passés**.
- Commit local de validation : `11dc31b` (`Home : finaliser le cut minimaliste`).
- Blocage publication inchangé : coordonnées commerciales réelles absentes ; aucun push ni déploiement effectué.
