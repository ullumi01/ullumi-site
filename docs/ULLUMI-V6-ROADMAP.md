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
| 02 Moteur | Raccords, réversibilité, nettoyage des ScrollTriggers, resize | Aller-retour sans saut ni écran vide | À faire | |
| 03 Direction artistique | Compositions, typographie, espaces vides, sections commerciales | Aucun vide injustifié aux 8 résolutions | À faire | |
| 04 Mobile | Cadrages, durées, tactile, poids | 430, 390, 360 sans régression | À faire | |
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
| Total V6 | | **24,75 / 60** |

## Sprint 01 — détail

- Vitrines en plein écran : plan large 16:9 (ordinateur, tablette) et plan vertical d'origine (téléphone, < 768 px). OFF, ON et aperçu dans la même « caméra » : alignement au pixel garanti.
- Trois réalisations distinctes (config/scenes.ts) : atelier frontal, texte en bas à gauche ; barbier éditorial, texte en haut à droite, la caméra glisse le long de la façade ; garage resserré sur la porte de baie.
- Montage en trois temps, réversible : allumage, rapprochement vers la vitre (poussée du côté opposé au texte), révélation de la démo derrière le verre.
- Aperçu placé par calcul (ratio connu du plan, object-fit cover) : juste même avant le chargement différé des images.
- Poids : 18 fichiers vit-0x-large (640, 1024, 1920 px), 2,2 Mo au total, tous en chargement différé ; ~25 à 95 ko servis par image au téléphone et en tablette.
- Vérifié : 103 tests Playwright (100 + 3 nouveaux), astro check 0 erreur, `scripts/captures-vitrines.mjs` : 96 mesures aux 8 résolutions (1920×1080 à 360×800), 0 bord découvert, texte toujours dans l'écran.

## Blocages

- Coordonnées professionnelles réelles (téléphone, courriel ou LinkedIn) : non fournies ; les boutons de contact restent masqués.
- Push, fusion, déploiement, DNS, HSTS : en attente d'autorisation explicite.
- Réécriture des commits « Ton Nom » : en attente d'autorisation.

## Journal des commits V6 maître

(rempli à chaque sprint)

| Sprint | Commit | Résumé |
|---|---|---|
| 00 | `ea5db1a` | Reprise, feuille de route, script de performance |
| 01 | (ce commit) | Vitrines plein écran, garage recadré, fondu enchaîné, 3 tests de régression |
