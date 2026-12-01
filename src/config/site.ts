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
  legalName: 'ULLUMI — Studio numérique et technologique',
  tagline: 'L’avenir se crée aujourd’hui.',
  positioning: 'Solutions numériques et technologiques.',
  mission: 'Rendre la technologie accessible, utile et sécurisée pour les entreprises.',
  url: 'https://ullumi.com',
  locale: 'fr-CA',
  founder: 'Ali',
  city: 'Longueuil',
  region: 'QC',
  areas: ['Longueuil', 'Montréal', 'Brossard', 'Saint-Lambert', 'Boucherville'],
  title: 'Web, design et print à Longueuil · ULLUMI',
  description:
    "ULLUMI propose des solutions numériques et technologiques à Longueuil et sur la Rive-Sud : web, design et print pour les entreprises, commerces, entrepreneurs et PME, avec une vision plus large en productivité, protection et innovation.",
  privacyUpdated: '28 novembre 2026',
  contact,
} as const;

/** Navigation principale : six entrées, une par page. */
export const nav = [
  { href: '/', label: 'Accueil' },
  { href: '/projets/', label: 'Projets' },
  { href: '/services/', label: 'Services' },
  { href: '/studio/', label: 'Studio' },
  { href: '/lab/', label: 'Labs' },
  { href: '/contact/', label: 'Contact' },
] as const;

export function primaryContact(c: Contact): { label: string; href: string; detail: string } | null {
  if (c.phone) return { label: 'Appelez-moi', href: `tel:${c.phone.replace(/[^\d+]/g, '')}`, detail: c.phone };
  if (c.email) return { label: 'Écrivez-moi', href: `mailto:${c.email}`, detail: c.email };
  if (c.linkedin) return { label: 'Écrivez-moi sur LinkedIn', href: c.linkedin, detail: 'LinkedIn' };
  return null;
}
