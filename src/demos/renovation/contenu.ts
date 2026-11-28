/**
 * Atelier Rive-Sud : entreprise FICTIVE de rénovation résidentielle, créée
 * par ULLUMI comme démonstration. Aucun client, aucun chiffre de résultat,
 * aucun témoignage : seulement une offre plausible et bien présentée.
 */
export const base = '/demos/renovation';

export const entreprise = {
  nom: 'Atelier Rive-Sud',
  activite: 'Rénovation résidentielle',
  slogan: 'Rénover avec soin, du plan à la dernière moulure.',
  ville: 'Longueuil',
  secteurs: ['Longueuil', 'Saint-Lambert', 'Brossard', 'Boucherville', 'Saint-Bruno-de-Montarville'],
  /** Coordonnées fictives (indicatif 555 réservé à la fiction). */
  telephone: '450 555-0142',
  heures: [
    { jours: 'Lundi au vendredi', heures: '7 h 30 à 17 h' },
    { jours: 'Samedi', heures: 'Sur rendez-vous' },
    { jours: 'Dimanche', heures: 'Fermé' },
  ],
};

export const navigation = [
  { href: `${base}/`, label: 'Accueil' },
  { href: `${base}/services/`, label: 'Services' },
  { href: `${base}/projets/`, label: 'Projets types' },
  { href: `${base}/soumission/`, label: 'Soumission' },
] as const;

export type Plan = 'cuisine' | 'salle-de-bain' | 'sous-sol' | 'finition';

export const services: { id: Plan; titre: string; accroche: string; texte: string; inclus: string[]; duree: string }[] = [
  {
    id: 'cuisine',
    titre: 'Cuisines',
    accroche: 'Le cœur de la maison, repensé pour la façon dont vous y vivez.',
    texte: 'Nouvel aménagement, armoires sur mesure, comptoirs, dosseret et éclairage. Nous coordonnons la plomberie et l’électricité avec des maîtres licenciés.',
    inclus: ['Relevé sur place et plan d’aménagement', 'Démolition et gestion des rebuts', 'Armoires, comptoirs et quincaillerie', 'Coordination plomberie et électricité', 'Finition et nettoyage complet'],
    duree: '3 à 6 semaines selon l’ampleur',
  },
  {
    id: 'salle-de-bain',
    titre: 'Salles de bain',
    accroche: 'Une pièce étanche, durable et agréable chaque matin.',
    texte: 'Douche en céramique ou bain autoportant, vanité, ventilation et membrane d’étanchéité posée dans les règles de l’art.',
    inclus: ['Plan et choix des matériaux', 'Membrane d’étanchéité complète', 'Céramique murale et plancher', 'Vanité, robinetterie et accessoires', 'Ventilateur conforme'],
    duree: '2 à 4 semaines',
  },
  {
    id: 'sous-sol',
    titre: 'Sous-sols',
    accroche: 'Des mètres carrés que vous possédez déjà, enfin habitables.',
    texte: 'Isolation, cloisons, plancher flottant, salle familiale, bureau ou chambre d’amis. Nous vérifions l’humidité avant de fermer quoi que ce soit.',
    inclus: ['Inspection de l’humidité', 'Isolation et pare-vapeur', 'Charpente et cloisons', 'Gypse, joints et peinture', 'Plancher et moulures'],
    duree: '4 à 8 semaines',
  },
  {
    id: 'finition',
    titre: 'Finition intérieure',
    accroche: 'Les détails qui font qu’une pièce paraît terminée.',
    texte: 'Moulures, portes, escaliers, planchers de bois et peinture. Idéal pour remettre une propriété à neuf avant une vente ou un emménagement.',
    inclus: ['Moulures et cadrages', 'Portes intérieures', 'Planchers de bois franc', 'Peinture murs et plafonds', 'Petites réparations'],
    duree: '1 à 3 semaines',
  },
];

export const methode = [
  { titre: 'Visite et relevé', texte: 'Nous mesurons, photographions et écoutons. Vous savez dès la première rencontre ce qui est réaliste.' },
  { titre: 'Plan et soumission', texte: 'Un plan d’aménagement et une soumission détaillée, poste par poste. Pas de montant global flou.' },
  { titre: 'Calendrier', texte: 'Une date de début, une durée et une seule personne-ressource pour toute la durée du chantier.' },
  { titre: 'Chantier propre', texte: 'Protection des planchers, poussière contenue, nettoyage chaque soir. Vous continuez de vivre chez vous.' },
  { titre: 'Remise des clés', texte: 'Visite finale ensemble, liste de retouches réglée, garantie écrite sur la main-d’œuvre.' },
];

/** Projets types : des exemples illustrés de ce que l'entreprise réalise, jamais présentés comme des mandats réels. */
export const projets: { plan: Plan; titre: string; besoin: string; solution: string; points: string[] }[] = [
  {
    plan: 'cuisine',
    titre: 'Ouvrir une cuisine fermée sur le salon',
    besoin: 'Une cuisine de bungalow des années 1970, fermée et sombre, où l’on ne peut pas cuisiner à deux.',
    solution: 'Retrait d’un mur non porteur, îlot central avec rangement, éclairage sous les armoires et plancher continu jusqu’au salon.',
    points: ['Mur non porteur retiré', 'Îlot de 2,4 m', 'Éclairage en trois zones'],
  },
  {
    plan: 'salle-de-bain',
    titre: 'Remplacer un bain par une grande douche',
    besoin: 'Un bain peu utilisé, difficile d’accès, dans une petite salle de bain d’étage.',
    solution: 'Douche à l’italienne avec seuil bas, banc intégré, niche et barre d’appui discrète pour vieillir chez soi.',
    points: ['Seuil bas', 'Membrane continue', 'Niche et banc'],
  },
  {
    plan: 'sous-sol',
    titre: 'Créer un bureau et une salle familiale au sous-sol',
    besoin: 'Un sous-sol non fini, utilisé comme entrepôt, alors que la famille manque d’espace.',
    solution: 'Isolation complète, bureau fermé avec porte vitrée, salle familiale lumineuse et rangement sous l’escalier.',
    points: ['Bureau fermé', 'Rangement sous l’escalier', 'Plancher flottant'],
  },
];

/**
 * Estimateur de démonstration : fourchettes FICTIVES, uniquement pour montrer
 * la fonctionnalité. Elles ne constituent pas une estimation.
 */
export const estimateur = {
  types: [
    { id: 'cuisine', label: 'Cuisine', min: 380, max: 720 },
    { id: 'salle-de-bain', label: 'Salle de bain', min: 450, max: 900 },
    { id: 'sous-sol', label: 'Sous-sol', min: 120, max: 260 },
    { id: 'finition', label: 'Finition intérieure', min: 60, max: 140 },
  ],
  finitions: [
    { id: 'essentielle', label: 'Essentielle', facteur: 1 },
    { id: 'soignee', label: 'Soignée', facteur: 1.25 },
    { id: 'haut-de-gamme', label: 'Haut de gamme', facteur: 1.6 },
  ],
  superficie: { min: 4, max: 80, defaut: 14, pas: 1 },
};
