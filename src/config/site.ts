/**
 * Toutes les informations de l'entreprise au même endroit.
 * Modifie ce fichier plutôt que les pages.
 */
export interface Contact {
  phone: string;
  email: string;
  linkedin: string;
}

const contact: Contact = {
  phone: '', // ex. '450 555-0123'
  email: '', // ex. 'contact@ullumi.com' quand la boîte sera active
  linkedin: '', // ex. 'https://www.linkedin.com/in/...'
};

export const site = {
  name: 'ULLUMI',
  legalName: 'ULLUMI Studio web',
  tagline: "L'avenir se crée aujourd'hui.",
  url: 'https://ullumi.com',
  locale: 'fr-CA',
  founder: 'Ali',
  city: 'Longueuil',
  region: 'QC',
  areas: ['Longueuil', 'Brossard', 'Saint-Lambert', 'Boucherville'],
  description:
    "Sites web professionnels en français pour les commerces de la Rive-Sud : en ligne en 14 jours, à prix fixe, entretenus chaque mois.",
  /**
   * Moyen de contact RÉEL et validé (voir `contact` plus haut). Laisse vide tant
   * qu'il n'est pas prêt : les boutons de contact restent alors masqués.
   */
  contact,
} as const;

export function primaryContact(c: Contact): { label: string; href: string } | null {
  if (c.phone) return { label: `Appelez-moi au ${c.phone}`, href: `tel:${c.phone.replace(/[^\d+]/g, '')}` };
  if (c.email) return { label: 'Écrivez-moi', href: `mailto:${c.email}` };
  if (c.linkedin) return { label: 'Écrivez-moi sur LinkedIn', href: c.linkedin };
  return null;
}
