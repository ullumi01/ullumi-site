# ULLUMI — Validation finale de la refonte hybride

Date : 30 novembre 2026

Branche : `feat/ullumi-hybrid-experience`

Base : `e16f3d3`

## Résultat

La page d’accueil conserve le récit nuit → lumière et ses six chapitres, tout en exposant plus directement les trois univers ULLUMI : Web, Design et Print. Les trois démos restent explicitement fictives et servent d’études de cas de méthode, sans témoignage ni résultat commercial inventé.

## Comparaison avant / après

| Avant | Après |
| --- | --- |
| Web mis en avant par les vitrines, Design et Print regroupés plus bas | Trois univers visibles dans une composition dédiée, avec une direction différente pour l’interface, la construction graphique et la matière imprimée |
| Les vitrines nommaient surtout le concept | Chaque démo affiche son angle de travail et trois éléments démontrés : parcours, interface ou fonctionnalité réellement présents |
| Prix mobiles affichés en deux colonnes serrées | Forfaits en colonne unique sous 520 px, avec prix et détails plus lisibles |
| Résumé « En savoir plus » sous 24 px sur mobile | Zone tactile portée à 44 px ; 0 cible sous 24 px aux trois largeurs auditées |

## Preuves produites

- Captures desktop : `/tmp/ullumi-final/1440-*.png`.
- Captures mobile : `/tmp/ullumi-final/390-*.png`.
- Parcours utilisateur WebM : `/tmp/ullumi-final/parcours.webm`.
- Script reproductible : `scripts/enregistrer-parcours.mjs`.

## Tests et audits

- `npm run build` : réussi, 16 routes statiques générées.
- `npm run check` : 0 erreur, 0 avertissement, 0 hint.
- `PORT=4704 npm test` : **139 tests réussis**.
- Audit mobile : 0 cible tactile sous 24 px à 430×932, 390×844 et 360×800.
- Performance locale : LCP 688 ms mobile, 728 ms desktop ; CLS 0,041 mobile, 0,040 desktop.
- Médias transférés après parcours complet : environ 3,8–3,9 Mo sur mobile, 1,9 Mo desktop selon le scénario mesuré.
- Alignement OFF/ON des trois vitrines : décalage optimal 0,0 px.
- `npm audit --omit=dev --audit-level=high` : 0 vulnérabilité.
- Audit d’accessibilité : axe-core sans violation dans la suite Playwright.
- Audit de sécurité : protections CSP testées sans violation pendant le parcours ; aucun envoi de formulaire réel dans les démos ; aucune donnée sensible ajoutée.
- Lighthouse CLI : non installé dans le dépôt. Les mesures locales reproductibles de `scripts/mesurer-performance.mjs` sont fournies à la place ; une mesure Lighthouse de production reste à faire après déploiement autorisé.

## Médias supplémentaires

Aucun média supplémentaire n’est nécessaire pour la validation finale. Les vidéos existantes `vid-01-rue`, `vid-01-rue-mobile` et `vid-05-aube`, ainsi que les images OFF/ON et les aperçus des démos, couvrent le récit.

Une vidéo macro Print reste une amélioration facultative documentée dans `docs/REFONTE-HYBRIDE-STORYBOARD.md`. Aucun crédit Higgsfield n’a été dépensé pour cette livraison.

## Suite recommandée avant production

Renseigner une coordonnée professionnelle réellement vérifiée dans `src/config/site.ts`, puis refaire une mesure Lighthouse sur l’environnement Cloudflare réel. Aucun push, déploiement, DNS ou changement de production n’a été effectué.
