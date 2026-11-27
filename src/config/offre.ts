export interface Forfait {
  nom: string;
  prix: number;
  delai: string;
  resume: string;
  inclus: string[];
  vedette?: boolean;
}

export const forfaits: Forfait[] = [
  {
    nom: 'Essentiel',
    prix: 650,
    delai: '10 jours',
    resume: 'Pour être trouvé et joint facilement.',
    inclus: [
      '3 pages : accueil, services, contact',
      'Formulaire de demande simple',
      'Fiche Google de base',
      'Adapté au téléphone',
      '2 rondes de modifications',
    ],
  },
  {
    nom: 'Complet',
    prix: 950,
    delai: '14 jours',
    resume: 'Pour montrer votre travail et rassurer.',
    inclus: [
      "Jusqu'à 5 pages",
      'Galerie de réalisations ou blogue',
      'Formulaire de soumission',
      'Fiche Google optimisée',
      '2 rondes de modifications',
    ],
    vedette: true,
  },
];

export const maintenance = {
  prixMensuel: 40,
  prixAnnuel: 480,
  inclus: ['Hébergement', 'Une petite modification par mois', 'Vérification mensuelle du site', 'Un court rapport'],
};

export const optionBilingue = { prix: 300, mensuel: 25 };

export const services = [
  {
    titre: 'Création de site vitrine',
    texte: 'Un site clair, en français, qui présente vos services et donne envie de vous appeler.',
  },
  {
    titre: 'Fiche Google et visibilité locale',
    texte: 'Votre commerce apparaît quand les gens du coin cherchent ce que vous offrez.',
  },
  {
    titre: 'Entretien chaque mois',
    texte: "Je m'occupe des mises à jour et des petites modifications. Vous vous occupez de vos clients.",
  },
];

export const etapes = [
  { titre: 'On se rencontre', texte: 'Trente minutes, chez vous ou à votre commerce, pour comprendre vos besoins.' },
  { titre: 'Je vous envoie un prix fixe', texte: 'Un devis clair en français, sans surprise. Un dépôt de 50 % lance le projet.' },
  { titre: 'Je construis votre site', texte: 'Textes, photos, mise en page. Vous voyez le résultat et demandez vos modifications.' },
  { titre: 'Votre site est en ligne', texte: 'Le solde est payé, le site est publié, et je vous remets tous vos accès.' },
];

export const faq = [
  {
    q: 'Combien de temps faut-il pour avoir mon site ?',
    r: "Entre 10 et 14 jours après la réception de vos textes et de vos photos, selon le forfait.",
  },
  {
    q: 'Est-ce que je dois fournir les textes ?',
    r: "Non. On en discute ensemble et je les rédige pour vous. Vous les relisez avant la mise en ligne.",
  },
  {
    q: "À qui appartient le nom de domaine ?",
    r: "À vous. Il est enregistré à votre nom, et vous gardez vos accès même si vous changez de fournisseur.",
  },
  {
    q: "L'entretien mensuel est-il obligatoire ?",
    r: `Il comprend l'hébergement du site, donc oui pour qu'il reste en ligne. C'est ${maintenance.prixMensuel} $ par mois, facturé ${maintenance.prixAnnuel} $ par année.`,
  },
  {
    q: 'Mon site peut-il être en anglais aussi ?',
    r: `Oui, en option : ${optionBilingue.prix} $ de plus, et ${optionBilingue.mensuel} $ par mois. Le français reste la langue principale.`,
  },
  {
    q: 'Et la Loi 25 ?',
    r: "Je configure un formulaire qui demande le minimum, une politique de confidentialité et un site sans traceurs publicitaires. Pour un avis juridique complet, je vous recommande de consulter un professionnel.",
  },
];
