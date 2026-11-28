/**
 * Maison Barber : salon de barbier FICTIF, créé par ULLUMI comme démonstration.
 * Esthétique éditoriale (magazine) : aucune cliente ni client réel, aucun
 * témoignage, aucun chiffre de résultat. Tarifs fictifs, annoncés comme tels.
 */
export const base = '/demos/barbier';

export const salon = {
  nom: 'Maison Barber',
  activite: 'Salon de barbier',
  ville: 'Longueuil',
  quartier: 'Vieux-Longueuil',
  telephone: '450 555-0187',
  heures: [
    { jours: 'Mardi au vendredi', heures: '10 h à 20 h' },
    { jours: 'Samedi', heures: '9 h à 17 h' },
    { jours: 'Dimanche et lundi', heures: 'Fermé' },
  ],
};

export const navigation = [
  { href: `${base}/`, label: 'Le salon' },
  { href: `${base}/tarifs/`, label: 'Tarifs' },
  { href: `${base}/galerie/`, label: 'Galerie' },
  { href: `${base}/reservation/`, label: 'Réserver' },
] as const;

export interface Soin { id: string; nom: string; duree: number; prix: number; detail: string }

/** Tarifs FICTIFS (démonstration). */
export const carte: { rubrique: string; soins: Soin[] }[] = [
  {
    rubrique: 'Coupes',
    soins: [
      { id: 'coupe', nom: 'Coupe classique', duree: 30, prix: 35, detail: 'Ciseaux ou tondeuse, lavage, coiffage.' },
      { id: 'degrade', nom: 'Dégradé à blanc', duree: 45, prix: 42, detail: 'Dégradé net, finition au rasoir.' },
      { id: 'enfant', nom: 'Coupe enfant (12 ans et moins)', duree: 30, prix: 25, detail: 'Avec patience et un fauteuil rehaussé.' },
    ],
  },
  {
    rubrique: 'Barbe',
    soins: [
      { id: 'barbe', nom: 'Taille de barbe', duree: 20, prix: 22, detail: 'Contours, longueur, huile.' },
      { id: 'rasage', nom: 'Rasage à la serviette chaude', duree: 40, prix: 40, detail: 'Le rituel complet, au rasoir droit.' },
    ],
  },
  {
    rubrique: 'Rituels',
    soins: [
      { id: 'signature', nom: 'Coupe et barbe signature', duree: 60, prix: 65, detail: 'Coupe, barbe, serviette chaude, massage du cuir chevelu.' },
    ],
  },
];

export const barbiers = [
  { id: 'peu-importe', nom: 'Le premier disponible' },
  { id: 'samuel', nom: 'Samuel (fictif)' },
  { id: 'nadia', nom: 'Nadia (fictive)' },
];

/** Plages d'une journée type (démonstration : aucune disponibilité réelle). */
export const plages = ['10 h 00', '10 h 45', '11 h 30', '13 h 00', '13 h 45', '14 h 30', '15 h 15', '16 h 00', '17 h 30', '18 h 15'];

/** Galerie : des détails du salon, recadrés dans la même photographie de démonstration. */
export const galerie = [
  { cadre: 'fauteuil', titre: 'Le fauteuil', texte: 'Cuir patiné, chrome, et le temps qu’il faut.' },
  { cadre: 'miroir', titre: 'Le miroir', texte: 'Un cadre doré, un seul poste, toute l’attention.' },
  { cadre: 'etageres', titre: 'Les étagères', texte: 'Huiles, baumes et lotions, choisis un par un.' },
  { cadre: 'lampes', titre: 'La lumière', texte: 'Des suspensions chaudes, même en novembre.' },
  { cadre: 'vitrine', titre: 'La vitrine', texte: 'Sous l’auvent vert, au coin de la rue.' },
];
