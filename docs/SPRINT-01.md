# Sprint 01 (v2) — rapport

Date : 27 novembre 2026. Objectif : une page d'accueil dont Ali sera fier devant un premier client.

## Ce qui a été fait

- Brainstorm et choix du concept « L'horizon » (`docs/CONCEPTS.md`).
- Logo original en tracés géométriques et jeu complet de fichiers de marque (`docs/MARQUE.md`).
- Accueil réécrit : accueil avec illustration (soleil levant derrière un garage, un dépanneur, un barbier et un triplex à escalier extérieur, au bord du fleuve), Pourquoi ULLUMI, Services, Réalisations (3 démonstrations fictives annoncées comme telles), Forfaits + maintenance (frais de plateforme distingués), Comment ça marche (le soleil monte d'une étape à l'autre), À propos, FAQ (7 questions), Contact.
- Page `/confidentialite` décrivant le traitement réel (aucun formulaire, aucun témoin, journaux techniques Cloudflare).
- Menu mobile accessible (élément `<details>` natif, script facultatif pour le refermer).
- SEO : titre et description naturels (Longueuil, Rive-Sud, Brossard), canonique, Open Graph avec image 1200 × 630, JSON-LD `ProfessionalService` sans adresse ni avis inventés, sitemap.
- Suite de tests Playwright + axe, exécutée aussi dans la CI.

## Décisions techniques

| Décision | Raison |
|---|---|
| Logo en tracés SVG, pas en texte | Rendu identique partout, aucune dépendance à la police, poids minime |
| Illustration en SVG dans la page | Aucune photo de stock, net à toutes les tailles, 0 requête de plus |
| Boutons de contact masqués tant que `contact` est vide | Règle du brief : aucun moyen de contact non validé |
| Menu mobile en `<details>` | Fonctionne sans JavaScript; CSP intacte |
| Serveur de test maison (`tests/serveur.mjs`) | `astro preview` 7 passe en arrière-plan et ne fonctionne pas avec Playwright; le serveur de test applique en plus la vraie CSP de `_headers` |
| `@playwright/test` 1.65.1 | Même `playwright-core` que `@axe-core/playwright` (sinon erreur de types) |
| Aucune nouvelle dépendance d'exécution | Seulement des outils de test en `devDependencies` |

## Résultats des tests (local)

- `astro check` : 0 erreur, 0 avertissement.
- Playwright : 15 tests réussis. Accueil et confidentialité à 320, 390, 768, 1024 et 1440 px : aucun débordement horizontal, aucune violation axe (WCAG 2.0/2.1/2.2 A et AA), aucune erreur de console sous la CSP. Ancres valides, aucun lien mort, menu mobile, aucun code en ligne, balises SEO.
- Lighthouse 13.5 (local, mobile et ordinateur) : Performance 100, Accessibilité 100, Bonnes pratiques 100, SEO 100. À remesurer en production.

## Limites connues

- Aucun moyen de contact configuré : le site n'a pas encore de bouton principal. C'est voulu.
- Les démonstrations sont des emplacements « en préparation » : à remplacer par de vraies captures au Sprint 02.
- Les captures Lighthouse sont locales (sans compression ni cache Cloudflare).
- HSTS reste désactivé jusqu'à la validation du HTTPS en production.
- `security.txt` attend un contact réel.
- Pas encore de version anglaise du site ULLUMI.

## Prochain sprint suggéré

Sprint 02 : première démo Framer (Atelier Rive-Sud), captures dans Réalisations, mise en ligne sur Cloudflare Pages dès que le dépôt GitHub privé existe.
