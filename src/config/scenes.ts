/**
 * Narration de l'accueil : textes, images et vidéos de chaque scène.
 * Les images sont dans public/media/images/ (copies optimisées générées par
 * scripts/optimiser-images.mjs à partir de media-originaux/).
 * Les vidéos (public/media/videos/) sont facultatives : tant qu'un fichier
 * n'existe pas, l'image sert d'affichage.
 */
import { demos } from './offre';

export type Format = 'paysage' | 'portrait';

/** Dimensions réelles des images sources, pour réserver la place (CLS = 0). */
export const formats: Record<Format, { w: number; h: number; tailles: number[] }> = {
  paysage: { w: 1672, h: 941, tailles: [640, 1024] },
  portrait: { w: 1122, h: 1402, tailles: [480, 800] },
};

export const intro = {
  numero: '00',
  titre: 'L’étincelle',
  /** Slogan officiel (docs/MARQUE.md), au-dessus de la promesse. */
  slogan: 'L’avenir se crée aujourd’hui.',
};

export const rue = {
  numero: '01',
  titre: 'La ville endormie',
  image: 'rue-01',
  video: 'vid-01-rue',
  alt: 'Une rue commerçante la nuit, sous la pluie : les réverbères sont allumés, mais toutes les vitrines sont éteintes.',
  /** Point de fuite de l'image, en % : le travelling avance vers ce point. */
  fuite: { x: 51, y: 60 },
  /** Téléphone : plan vertical natif (vid-01-rue-mobile, affiche rue-01-vertical), son propre point de fuite. */
  fuiteVerticale: { x: 57, y: 51 },
  /** Le problème du commerçant, posé en premier dans le travelling. */
  question: 'La technologie devrait vous aider. Pas vous ralentir.',
  titrePrincipal: 'Web. Design. Print.',
  /** Seconde ligne du h1, plus discrète : le lieu, pour le référencement local. */
  lieu: 'Solutions numériques et technologiques pour les entreprises',
  sousTitre: 'L’image, les outils et les supports pour avancer.',
};

export interface Vitrine {
  id: string;
  numero: string;
  titre: string;
  image: string;
  video: string;
  phrase: string;
  altEteinte: string;
  demo: (typeof demos)[number];
  /** Vitre de la devanture, en % de l'image portrait (x, y, largeur, hauteur) : téléphone. */
  fenetre: [number, number, number, number];
  /** Plan large 16:9 (ordinateur et tablette), version allumée et éteinte alignées au pixel. */
  large: string;
  /** Vitre dans le plan large, en % de l'image. */
  fenetreLarge: [number, number, number, number];
  /** Réalisation propre à chaque commerce (aucune composition copiée d'une scène à l'autre). */
  realisation: {
    /** Côté du texte : la vitre est poussée de l'autre côté pendant le rapprochement. */
    texte: 'gauche' | 'droite';
    /** Recadrage de départ du plan large (1 = image entière), sans déformation. */
    cadrage: number;
    /** Point visé par le recadrage, en % de l'image. */
    centre: [number, number];
    /** Dérive latérale de la caméra pendant l'allumage, en % de la largeur (0 = plan fixe). */
    derive: number;
  };
  /** Angle de l'étude de cas : décrit le travail démontré, jamais un résultat commercial. */
  etude: {
    angle: string;
    preuves: string[];
  };
}

/** Trois commerces fictifs : des concepts de démonstration, pas des clients. */
export const vitrines: Vitrine[] = [
  {
    id: 'renovation',
    numero: '02',
    titre: 'La rénovation',
    image: 'vit-01',
    video: 'vid-02-renovation',
    phrase: 'Votre savoir-faire mérite une vitrine.',
    altEteinte: 'La devanture d’un atelier de rénovation, en brique, avec des planches et des outils derrière la vitre.',
    demo: demos[0],
    fenetre: [15.3, 33.5, 56.5, 28],
    large: 'vit-01-large',
    fenetreLarge: [32.2, 34.9, 27.6, 27.4],
    // Plan frontal fixe, texte en bas à gauche : l'atelier, solide et posé.
    realisation: { texte: 'gauche', cadrage: 1.08, centre: [46, 50], derive: 0 },
    etude: { angle: 'Faire passer une demande de projet de l’idée au premier échange.', preuves: ['Parcours de soumission', 'Galerie de projets', 'Responsive mobile'] },
  },
  {
    id: 'barbier',
    numero: '03',
    titre: 'Le barbier',
    image: 'vit-02',
    video: 'vid-03-barbier',
    phrase: 'Votre prochain client vous cherche déjà.',
    altEteinte: 'La devanture d’un salon de barbier en pierre, avec un auvent vert et un fauteuil devant un miroir.',
    demo: demos[1],
    fenetre: [15.6, 38.5, 54.8, 24.2],
    large: 'vit-02-large',
    fenetreLarge: [32.5, 34.5, 27.5, 28.3],
    // Éditorial : texte en haut à droite, la caméra glisse le long de la façade comme un passant.
    realisation: { texte: 'droite', cadrage: 1.16, centre: [42, 52], derive: 6 },
    etude: { angle: 'Donner envie de réserver, avec une identité éditoriale et un parcours court.', preuves: ['Galerie éditoriale', 'Réservation simulée', 'Services lisibles'] },
  },
  {
    id: 'garage',
    numero: '04',
    titre: 'Le garage',
    image: 'vit-03',
    video: 'vid-04-garage',
    phrase: 'Soyez visible quand on a besoin de vous.',
    altEteinte: 'Un garage automobile entre deux immeubles de brique, avec une grande porte vitrée et une voiture sur un pont élévateur.',
    demo: demos[2],
    fenetre: [25.1, 42.8, 52, 28.5],
    large: 'vit-03-large',
    fenetreLarge: [38.2, 43, 26, 28.7],
    // Le plan large montrait le garage trop petit : recadrage resserré sur la porte de baie.
    realisation: { texte: 'gauche', cadrage: 1.42, centre: [52, 56], derive: 0 },
    etude: { angle: 'Aider un automobiliste à trouver rapidement le bon service.', preuves: ['Entretien guidé', 'Services prioritaires', 'Rendez-vous simulé'] },
  },
];

/** Storyboard V6 : 05 L'éveil, 06 Le savoir-faire, 07 La solution (forfaits, processus, diagnostic, FAQ), 08 L'aube, 09 Un nouveau départ, 10 La signature. */
export const eveil = { numero: '05', titre: 'La rue s’éveille' };
export const savoirFaire = { numero: '06', titre: 'Le savoir-faire' };
export const solution = { numero: '07', titre: 'La solution' };
export const diagnostic = { numero: '07', titre: 'Le diagnostic' };

export const aube = {
  numero: '08',
  titre: 'L’aube',
  image: 'aub-01',
  video: 'vid-05-aube',
  alt: 'Le lever du jour sur le fleuve : la brume flotte sur l’eau devant la silhouette de la ville.',
  question: 'Et si votre technologie travaillait vraiment pour vous ?',
};
