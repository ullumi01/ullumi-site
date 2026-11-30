# ULLUMI — Storyboard de la refonte hybride

Version de travail : 30 novembre 2026

Direction validée : 50 % film éditorial, 35 % studio vivant, 15 % signal ULLUMI.

## Intention

Le site doit fonctionner comme une démonstration de méthode : une idée devient une présence claire, puis une expérience, puis une prochaine étape commerciale. La lumière dorée est le fil conducteur, mais chaque chapitre conserve une information lisible sans animation.

## Architecture en six chapitres

### 01 — L’origine

- Objectif : présenter ULLUMI immédiatement et installer la promesse.
- Composition : rue nocturne en plein cadre, logo Lucarne II, grande phrase éditoriale, deux actions.
- Média : `rue-01.webp`, avec `vid-01-rue.mp4` comme mouvement optionnel.
- Mouvement : fondu très court du point doré, puis retrait du texte ; aucune attente avant l’offre.
- Version statique : image, phrase, boutons et navigation restent visibles.

### 02 — La transformation

- Objectif : relier l’entreprise physique à sa présence numérique.
- Composition : alternance claire entre une grande image de lieu et une colonne éditoriale.
- Média : `rue-01-allumee.webp` ; le passage OFF/ON devient une preuve narrative.
- Mouvement : révélation par masque ou légère translation verticale, sans épinglage prolongé.
- Message : la technologie clarifie un savoir-faire existant ; elle ne le remplace pas.

### 03 — Le savoir-faire

- Objectif : différencier Web, Design et Print sans cartes génériques.
- Composition : trois panneaux verticaux de même largeur mais de matières différentes.
- Web : interface et responsive, aperçu `apercu-renovation-960.webp`.
- Design : construction graphique et typographie, `concept-design.webp`.
- Print : matière, vêtement et support promotionnel, `concept-print.webp`.
- Mouvement : micro-zoom au survol, déplacement de lumière limité à l’image active.
- Version statique : les trois univers sont lisibles comme trois sections éditoriales.

### 04 — Les réalisations

- Objectif : transformer les trois démos fictives en études de cas convaincantes.
- Composition : trois dossiers horizontaux avec contexte, concept, choix de direction, fonctionnalités et lien.
- Projets : Atelier Rive-Sud, Maison Barber, Atelier Mécanique 132.
- Médias : les trois aperçus existants, complétés par des vues desktop/mobile déjà disponibles dans les démos.
- Interaction : ouverture vers la démo réelle ; retour vers l’ancre de la vitrine conservé.
- Règle éditoriale : aucun résultat commercial, client réel, témoignage ou promesse inventée.

### 05 — La vision

- Objectif : exposer la direction stratégique sans présenter les ambitions comme des services vendus.
- Composition : quatre signaux dans une grille horizontale : Visibilité, Productivité, Protection, Innovation.
- Statuts : Disponible, Pilote et Futur affichés directement, sans les cacher dans un accordéon.
- Mouvement : le point doré passe d’un pilier à l’autre ; la couleur indique l’état, pas une récompense.
- Version statique : chaque pilier conserve son titre, son statut et sa phrase de sens.

### 06 — Le nouveau départ

- Objectif : convertir l’attention en conversation.
- Composition : rue au matin, texte sombre, prix visibles, maintenance, appel à l’action.
- Média : `rue-02-matin.webp`, avec sa version portrait mobile.
- Mouvement : raccord de lumière avec l’aube, sans écran noir ni long défilement final.
- Commerce : 650 $, 950 $ et 40 $/mois restent les valeurs officielles.

## Plan média

| Média | Rôle | Décision |
|---|---|---|
| `vid-01-rue.mp4` | Installer le monde et le problème | Conserver, lecture scrub sur desktop |
| `vid-01-rue-mobile.mp4` | Même ouverture sur téléphone | Conserver, chargement différé |
| Images OFF/ON vitrines | Prouver le passage de l’invisible au visible | Conserver et réutiliser comme avant/après |
| Aperçus des trois démos | Prouver les interfaces | Conserver au centre du portfolio |
| `concept-design.webp` | Donner une présence au Design | Conserver, recadrage plus éditorial |
| `concept-print.webp` | Donner une présence au Print | Conserver, recadrage plus matière |
| `vid-05-aube.mp4` | Résoudre le récit dans la lumière | Conserver, lecture scrub courte |

## Nouveaux médias éventuels

Ils ne sont pas nécessaires pour valider la maquette. Si la version finale manque de matière dans le chapitre Print, une seule vidéo courte pourrait être étudiée :

- Scène : chapitre 03, univers Print.
- Objectif : montrer la matière réelle plutôt qu’ajouter un décor.
- Direction : macro studio, papier, textile et encre, palette bleu nuit et ambre, aucune marque inventée.
- Image de référence : `concept-print.webp`.
- Mouvement : travelling latéral très lent, profondeur de champ courte.
- Durée : 4 à 6 secondes, boucle discrète.
- Formats : 16:9 desktop, 9:16 mobile si nécessaire.
- Prompt Higgsfield : `Editorial macro film of premium printed materials, navy blue and warm amber palette, paper texture, embroidered garment detail, controlled studio light, slow lateral camera movement, no logos, no text, cinematic commercial art direction.`
- Coût : à vérifier dans le compte avant toute génération ; aucun crédit consommé à ce stade.

## Règles de composition

- Une idée principale par écran.
- Une action commerciale visible avant le deuxième chapitre.
- Pas de section épinglée de plus d’un écran sans changement perceptible.
- Aucun texte important révélé uniquement par GSAP.
- Toutes les images possèdent un repli et une version mobile lorsque le cadrage l’exige.
- Le point doré accompagne une transition ou une preuve ; il ne devient jamais une décoration permanente.
