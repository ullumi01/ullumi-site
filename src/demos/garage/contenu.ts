/**
 * Atelier Mécanique 132 : garage FICTIF, créé par ULLUMI comme démonstration.
 * Esthétique industrielle. Aucun client, aucun avis, aucun chiffre de résultat.
 * Les prix « à partir de » et les intervalles d'entretien sont indicatifs et fictifs.
 */
export const base = '/demos/garage';

export const garage = {
  nom: 'Atelier Mécanique 132',
  court: 'AM132',
  activite: 'Garage automobile',
  ville: 'Longueuil',
  telephone: '450 555-0132',
  heures: [
    { jours: 'Lundi au vendredi', heures: '7 h 30 à 18 h' },
    { jours: 'Samedi', heures: '8 h à 13 h' },
    { jours: 'Dimanche', heures: 'Fermé' },
  ],
};

export const navigation = [
  { href: `${base}/`, label: 'Atelier' },
  { href: `${base}/services/`, label: 'Services' },
  { href: `${base}/entretien/`, label: 'Planificateur' },
  { href: `${base}/rendez-vous/`, label: 'Rendez-vous' },
] as const;

export const services = [
  { code: 'H-01', id: 'huile', nom: 'Vidange d’huile et filtre', duree: '45 min', prix: 79, detail: 'Huile synthétique selon le fabricant, filtre neuf, inspection en 20 points.' },
  { code: 'F-02', id: 'freins', nom: 'Freins', duree: '1 h 30 à 3 h', prix: 189, detail: 'Plaquettes, disques, étriers et liquide. Mesures notées sur le bon de travail.' },
  { code: 'P-03', id: 'pneus', nom: 'Pose et permutation de pneus', duree: '45 min', prix: 60, detail: 'Pose saisonnière, équilibrage, pression et couple de serrage vérifiés.' },
  { code: 'D-04', id: 'diagnostic', nom: 'Diagnostic électronique', duree: '1 h', prix: 95, detail: 'Lecture des codes, essai routier, explication claire avant toute réparation.' },
  { code: 'C-05', id: 'clim', nom: 'Climatisation', duree: '1 h', prix: 129, detail: 'Vérification d’étanchéité, recharge et contrôle de température.' },
  { code: 'S-06', id: 'suspension', nom: 'Suspension et direction', duree: '2 h à 4 h', prix: 149, detail: 'Amortisseurs, rotules, biellettes ; alignement sur demande.' },
];

/** Intervalles indicatifs FICTIFS, pour le planificateur de démonstration. */
export const intervalles = [
  { id: 'huile', nom: 'Vidange d’huile', km: 8000, mois: 6 },
  { id: 'pneus', nom: 'Permutation des pneus', km: 10000, mois: 6 },
  { id: 'freins', nom: 'Inspection des freins', km: 20000, mois: 12 },
  { id: 'filtre-air', nom: 'Filtre à air', km: 25000, mois: 24 },
  { id: 'liquide-freins', nom: 'Liquide de frein', km: 40000, mois: 24 },
];

export const engagements = [
  { titre: 'Un prix avant de commencer', texte: 'Aucune réparation sans votre accord écrit sur le montant.' },
  { titre: 'Les pièces remplacées, sur demande', texte: 'Vous voyez ce qui a été changé, et pourquoi.' },
  { titre: 'Un bon de travail lisible', texte: 'Chaque mesure et chaque pièce, en mots simples.' },
];
