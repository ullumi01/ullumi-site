# ULLUMI V6 — backlog de livraison

État vérifié le 28 novembre 2026, branche `feat/cinematic-experience`.

## Sprints réalisés

- [x] V6.1 — médias Higgsfield existants localisés et intégrés : travelling paysage/mobile, rue illuminée, aube et trois paires OFF/ON.
- [x] V6.2 — moteur cinématique GSAP/ScrollTrigger, scroll réversible, raccords lumière/vitrine/aube/signature.
- [x] V6.3 — audit navigateur réel aux largeurs prévues ; correction du chevauchement mobile entre vitrines.
- [x] V6.4 — cadrages mobile, version verticale du travelling, mouvement réduit et fallback statique.
- [x] V6.5 — trois démos fictives, forfaits, services, diagnostic, FAQ et contact accessibles par ancres directes.
- [x] V6.6 — build, TypeScript, CSP, scan de secrets, alignement médias et suite Playwright.
- [x] V6.7 — configuration statique Astro et procédure Cloudflare documentées ; aucune action distante exécutée.

## Preuves locales

- `npm run check` : 0 erreur, 0 avertissement.
- `npm run build` : 15 routes statiques générées.
- `npm run test:e2e` : 100 tests réussis, dont la régression mobile ajoutée en V6.
- `node scripts/verifier-alignement.mjs` : trois paires alignées, décalage optimal `0,0`.
- Captures : `captures-v6/` et `captures-v6-fixed/`.
- Dernier commit local : `f32b289 Fix mobile storefront scene overlap`.

## Gates restantes avant GO production

- [ ] Renseigner et valider un téléphone, courriel ou LinkedIn réel dans `src/config/site.ts`.
- [ ] Relancer `npm audit --omit=dev --audit-level=high` avec accès réseau npm disponible.
- [ ] Mesurer LCP, CLS et INP sur un déploiement Cloudflare réel ; les mesures locales restent indicatives.
- [ ] Vérifier HTTPS, domaine `ullumi.com`, `www`, cache et en-têtes en production.
- [ ] Activer HSTS seulement après validation HTTPS et procédure de rollback.
- [ ] Vérifier manuellement Firefox et Safari.
- [ ] Fusionner vers `main`, pousser et déployer uniquement après autorisation explicite.

## Contraintes respectées

- Aucun média Higgsfield supplémentaire généré ; coût additionnel : `0` crédit.
- Aucun secret, push, merge distant, déploiement ou changement DNS effectué.
- Les trois démos restent explicitement fictives et ne collectent aucune donnée réelle.
