/**
 * Toutes les informations de l'entreprise au même endroit.
 * Modifie ce fichier plutôt que les pages.
 */
export interface Contact {
  phone: string;
  email: string;
  linkedin: string;
}

/**
 * Moyen de contact RÉEL et validé. Laisse vide tant qu'il n'est pas prêt :
 * les boutons « Discutons de votre projet » restent alors masqués.
 * Ne mets pas contact@ullumi.com avant que la boîte reçoive vraiment des courriels.
 */
const contact: Contact = {
  phone: '', // ex. '450 555-0123'
  email: 'contact@ullumi.com',
  linkedin: '', // ex. 'https://www.linkedin.com/in/...'
};

export const site = {
  name: 'ULLUMI',
  legalName: 'ULLUMI Studio web',
  tagline: 'L’avenir se crée aujourd’hui.',
  url: 'https://ullumi.com',
  locale: 'fr-CA',
  founder: 'Ali',
  city: 'Longueuil',
  region: 'QC',
  areas: ['Longueuil', 'Montréal', 'Brossard', 'Saint-Lambert', 'Boucherville'],
  title: 'Création de site web à Longueuil, Montréal et sur la Rive-Sud · ULLUMI',
  description:
    "Studio web indépendant à Longueuil. Je crée des sites web clairs et bien configurés pour les petites entreprises de Montréal et de la Rive-Sud, de Brossard à Boucherville. Prix fixes, taxes en sus.",
  privacyUpdated: '28 novembre 2026',
  contact,
} as const;

/** Navigation principale : uniquement des ancres qui existent sur l'accueil. */
export const nav = [
  { href: '/#realisations', label: 'Démos' },
  { href: '/#services', label: 'Services' },
  { href: '/#forfaits', label: 'Forfaits' },
  { href: '/#apropos', label: 'À propos' },
  { href: '/#contact', label: 'Contact' },
] as const;

export function primaryContact(c: Contact): { label: string; href: string; detail: string } | null {
  if (c.phone) return { label: 'Appelez-moi', href: `tel:${c.phone.replace(/[^\d+]/g, '')}`, detail: c.phone };
  if (c.email) return { label: 'Écrivez-moi', href: `mailto:${c.email}`, detail: c.email };
  if (c.linkedin) return { label: 'Écrivez-moi sur LinkedIn', href: c.linkedin, detail: 'LinkedIn' };
  return null;
}
