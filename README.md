# ULLUMI — site officiel

Site vitrine d'ULLUMI Studio web (ullumi.com). Astro en génération statique, CSS natif, hébergé sur Cloudflare Pages. Charte : « Lever du jour sur le fleuve » v4.

## Démarrer

```bash
npm ci          # installe les dépendances (Node 22.23+)
npm run dev     # http://localhost:4321
npm run check   # vérification TypeScript (strictest)
npm run build   # génère dist/
```

## Où modifier quoi

| Je veux changer… | Fichier |
|---|---|
| Nom, slogan, villes, **moyen de contact** | `src/config/site.ts` |
| Forfaits, prix, services, étapes, FAQ | `src/config/offre.ts` |
| Couleurs, tailles, espacements | `src/styles/tokens.css` |
| Logo | `src/components/Logo.astro` et `public/favicon.svg` |
| En-têtes de sécurité | `public/_headers` |

Le bouton de contact reste **masqué** tant que `contact` est vide dans `site.ts`. Ajoute seulement un moyen réel et validé.

## Déployer sur Cloudflare Pages

1. Pousse le projet sur GitHub (dépôt privé `ullumi-site`).
2. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → `ullumi-site`.
3. Framework preset : **Astro**. Build command : `npm run build`. Output directory : `dist`.
4. Variable d'environnement : `NODE_VERSION` = `22`.
5. Après le premier déploiement : Custom domains → ajoute `ullumi.com` et `www.ullumi.com`.
6. Teste https://ullumi.com et https://www.ullumi.com, puis active HSTS dans `public/_headers` (commence à `max-age=300`).
7. Vérifie le résultat sur securityheaders.com et developer.mozilla.org/observatory.

## Sécurité

- CSP stricte : aucun script, style, police ou image externe. Tout est servi depuis le domaine.
- Aucun script ni style en ligne : la CI échoue si du code en ligne apparaît dans `dist/`.
- Manrope est hébergée localement (paquet `@fontsource-variable/manrope`), sans Google Fonts.
- Aucun traceur, aucun témoin, aucun secret dans le dépôt.
- Dependabot vérifie les dépendances chaque semaine.

## Vérifié au Sprint 01

- `astro check` : 0 erreur. `astro build` : OK.
- Page servie avec la CSP de `_headers` : aucune violation, aucune erreur de console.
- axe-core (WCAG 2.0, 2.1 et 2.2 A/AA) : 0 violation, sur ordinateur (1280 px) et mobile (390 px).
- Aucun défilement horizontal à 390 px.

## Reste à faire

- Ajouter un moyen de contact réel dans `site.ts`.
- `/.well-known/security.txt` (exige un contact).
- Image de partage Open Graph (1200 × 630).
- Sprint 02 et suivants : démos Framer, portfolio, formulaire (Turnstile + Resend), page Confidentialité.
