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
  phrase: 'Tout commence par une lumière.',
};

export const rue = {
  numero: '01',
  titre: 'La ville endormie',
  image: 'rue-01',
  video: 'vid-01-rue',
  alt: 'Une rue commerçante la nuit, sous la pluie : les réverbères sont allumés, mais toutes les vitrines sont éteintes.',
  /** Point de fuite de l'image, en % : le travelling avance vers ce point. */
  fuite: { x: 51, y: 60 },
  /** Le problème du commerçant, posé en premier dans le travelling. */
  question: 'Votre commerce existe. Mais est‑il vraiment visible ?',
  titrePrincipal: 'Votre commerce mérite d’être vu.',
  /** Seconde ligne du h1, plus discrète : le lieu, pour le référencement local. */
  lieu: 'Sites web à Longueuil et sur la Rive-Sud',
  sousTitre: 'Je crée des sites web pour les entreprises d’ici.',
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
  /** Vitre de la devanture, en % de l'image (x, y, largeur, hauteur) : là où le site se révèle. */
  fenetre: [number, number, number, number];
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
  },
];

export const savoirFaire = { numero: '05', titre: 'Le savoir-faire' };
export const diagnostic = { numero: '06', titre: 'Le diagnostic' };

export const aube = {
  numero: '07',
  titre: 'L’aube',
  image: 'aub-01',
  video: 'vid-05-aube',
  alt: 'Le lever du jour sur le fleuve : la brume flotte sur l’eau devant la silhouette de la ville.',
  question: 'Et si on allumait votre vitrine ?',
};
