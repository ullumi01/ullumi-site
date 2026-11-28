# Marque ULLUMI : Lucarne II

Identité officielle depuis le 28 novembre 2026. Elle remplace l'ancien logo « horizon » (demi-soleil sur le fleuve), conservé seulement dans l'historique Git.

## Fichiers dans le site

| Fichier | Usage dans le site |
|---|---|
| `public/brand/lucarne-ii/*.svg` | Fichiers officiels, copiés tels quels (métadonnées retirées) |
| `src/components/Logo.astro` | Mêmes tracés en ligne : en-tête (horizontal, 132 px), pied de page (vertical inversé, 96 px), intro (vertical inversé, 168 à 240 px) |
| `public/favicon.svg` | Copie de `favicon-16.svg` |
| `public/apple-touch-icon.png` | `icone-app-512.svg` en 180 px sur fond Minuit |
| `public/brand/lucarne-ii/icone-app-512.png` | Logo du JSON-LD |
| `public/brand/lucarne-ii/ullumi-partage.png` | Image de partage 1200 × 630 : horizontal inversé centré sur Minuit |

Les PNG se régénèrent avec `node scripts/generer-marque.mjs`.

## Règles d'usage (copie de REGLES-USAGE.md)

Identité officielle, validée le 28 novembre 2026. Les fichiers sources sont dans `svg/` (formes pleines, aucune police requise).

## Versions
| Usage | Fichier |
| --- | --- |
| Logo principal (horizontal) | `ullumi-horizontal.svg`, `ullumi-horizontal-inverse.svg` |
| Logo secondaire (vertical) | `ullumi-vertical.svg`, `ullumi-vertical-inverse.svg` |
| Symbole seul / monogramme | `ullumi-symbole.svg`, `ullumi-symbole-inverse.svg` |
| Logotype seul | `ullumi-logotype.svg` |
| Monochromes | `*-mono-minuit.svg`, `*-mono-aurore.svg` |
| Favicon | `favicon-16.svg` (aligné sur la grille de pixels) |
| Icône d'application | `icone-app-512.svg` |
| Avatar social | `avatar-rond-400.svg` |
| Broderie | `broderie/` (1 fil Aube, 1 fil Aurore, 2 fils clair ou sombre) |

## Couleurs
- Équerres : Minuit #102A43 sur fond clair, Aurore #FAF9F6 sur fond sombre.
- Point : toujours Aube #F4B860, sauf en version monochrome.
- Fonds permis : Aurore, Brume, blanc, Minuit, Fleuve.

## Zone de protection
Un module, soit le quart de la hauteur du symbole, tout autour du logo. Aucun texte ni bord d'image dans cette zone.

## Tailles minimales
| Version | Écran | Imprimé | Brodé |
| --- | --- | --- | --- |
| Horizontal | 110 px | 30 mm | 60 mm |
| Vertical | 72 px | 20 mm | 40 mm |
| Symbole | 16 px (favicon dédié) | 8 mm | 25 mm |

## Broderie
- Le symbole seul dès 25 mm. Sous 60 mm, ne pas broder le logotype.
- Point en satin, équerres en remplissage tatami, densité standard.
- À 25 mm : équerres de 6 mm, point de 6 mm, coins ouverts de 7 mm. Ne pas fermer les coins.
- Sur tissu sombre : fil Aube seul, ou deux fils (équerres Aurore, point Aube).

## À faire
- Utiliser uniquement les fichiers fournis.
- Sur une photo : choisir une zone calme et la version inversée.
- Au-dessous des tailles minimales, utiliser le symbole seul.

## À ne jamais faire
- Fermer les coins ouverts, séparer les équerres ou les faire pivoter.
- Changer la forme ou la couleur du point (sauf en monochrome).
- Recomposer « ULLUMI » en Manrope ou dans une autre police.
- Ajouter une ombre, un contour, un dégradé ou un effet.
- Étirer le logo ou modifier ses proportions.

## Piste secondaire
Le Point de fuite est conservé pour le motion branding uniquement : transitions, ouverture de vidéos, travelling vers le point de lumière. Il ne remplace jamais le logo.
