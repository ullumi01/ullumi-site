/** Contenu de l'offre : modifie ici, les pages se mettent à jour. */

export interface Forfait {
  nom: string;
  prix: number;
  pour: string;
  delai: string;
  inclus: string[];
  vedette?: boolean;
}

export const valeurs = [
  { titre: 'Un interlocuteur local', texte: "Vous parlez directement avec la personne qui crée votre site, ici sur la Rive-Sud. Pas de centre d'appels, pas d'intermédiaire." },
  { titre: 'Un prix clair', texte: 'Des forfaits à prix fixe, détaillés par écrit avant de commencer. Vous savez exactement ce que vous payez.' },
  { titre: 'Adapté au téléphone', texte: 'La plupart de vos clients vous trouvent sur leur cellulaire. Chaque page est pensée pour le petit écran d’abord.' },
  { titre: 'Une livraison structurée', texte: 'Des étapes connues, un échéancier annoncé et deux rondes de révisions. Pas de projet qui s’étire pendant des mois.' },
  { titre: 'Un accompagnement après la mise en ligne', texte: 'Je reste disponible après le lancement pour vos questions et, si vous le souhaitez, pour l’entretien du site.' },
] as const;

export const services = [
  { titre: 'Sites vitrines', texte: 'Un site de 3 à 5 pages qui présente votre commerce, vos services et vos heures, avec un moyen simple de vous joindre.' },
  { titre: 'Refonte de site', texte: 'Votre site actuel est vieillissant ou difficile à lire sur un téléphone ? Je le reprends avec une structure claire et un design actuel.' },
  { titre: 'Référencement local de base', texte: 'Titres, descriptions, structure des pages et aide pour votre fiche Google, afin que les gens du coin vous trouvent plus facilement.' },
  { titre: 'Maintenance et accompagnement', texte: 'Petites modifications, vérifications régulières et réponses à vos questions, pour un site qui reste à jour.' },
] as const;

/**
 * Projets de démonstration : fictifs, clairement identifiés comme tels.
 * url : laisse vide tant que la démonstration n'est pas en ligne. Dès qu'elle
 * existe (par exemple le site Framer publié, https://atelier-rive-sud.framer.website),
 * mets son adresse complète en https : le bouton « Explorer la démonstration »
 * apparaît dans la vitrine correspondante. Aucun autre changement n'est requis :
 * c'est un simple lien, la CSP du site n'est pas touchée.
 */
export const demos = [
  { nom: 'Atelier Rive-Sud', secteur: 'Rénovation résidentielle', url: '/demos/renovation/' },
  { nom: 'Maison Barber', secteur: 'Salon de barbier', url: '/demos/barbier/' },
  { nom: 'Atelier Mécanique 132', secteur: 'Garage automobile', url: '/demos/garage/' },
] as const;

/**
 * Services envisagés pour plus tard. Ils ne s'affichent nulle part tant que
 * « publie » est à false : passe-le à true seulement quand le service est
 * réellement offert, puis ajoute-le aussi à la liste « services » ci-dessus.
 */
export const servicesFuturs = [
  { titre: 'Design graphique', publie: false },
  { titre: 'Identité visuelle', publie: false },
  { titre: 'Impression de vêtements', publie: false },
  { titre: 'Flyers et supports publicitaires', publie: false },
  { titre: 'Automatisation', publie: false },
  { titre: 'Intelligence artificielle', publie: false },
] as const;

export const forfaits: Forfait[] = [
  {
    nom: 'Essentiel',
    prix: 650,
    pour: 'Pour une présence en ligne simple et professionnelle.',
    delai: '10 à 14 jours après réception de vos textes et photos',
    inclus: [
      'Jusqu’à 3 pages',
      'Adapté au téléphone, à la tablette et à l’ordinateur',
      'Formulaire de contact',
      'Référencement de base',
      'Aide pour votre fiche Google',
      '2 rondes de révisions',
    ],
  },
  {
    nom: 'Complet',
    prix: 950,
    pour: 'Pour présenter vos services en détail et vos réalisations.',
    delai: '14 à 21 jours après réception de vos textes et photos',
    vedette: true,
    inclus: [
      'Jusqu’à 5 pages',
      'Design personnalisé à votre image',
      'Galerie de réalisations ou blogue',
      'Formulaire de contact',
      'Référencement local de base',
      '2 rondes de révisions',
    ],
  },
];

export const maintenance = {
  prixMensuel: 40,
  prixAnnuel: 480,
  inclus: [
    'Petites modifications de textes, de photos ou d’heures d’ouverture',
    'Vérification régulière du site et du formulaire',
    'Suivi des mises à jour de la plateforme',
    'Réponses à vos questions par écrit',
  ],
  fraisTiers:
    "Les frais de la plateforme d'hébergement et du nom de domaine sont distincts : ils sont payés directement à ces fournisseurs ou refacturés au coût réel, sans majoration, et toujours indiqués dans la soumission.",
} as const;

export const etapes = [
  { titre: 'Discussion et compréhension des besoins', texte: 'On parle de votre commerce, de vos clients et de ce que le site doit accomplir. Vous recevez ensuite une soumission écrite.' },
  { titre: 'Conception et préparation du contenu', texte: 'Je propose la structure des pages et l’allure du site. Vous me transmettez vos textes, photos et logo, et je vous aide à les mettre en forme.' },
  { titre: 'Création et validation du site', texte: 'Je construis le site et vous le présente. Deux rondes de révisions permettent d’ajuster ce qui doit l’être.' },
  { titre: 'Mise en ligne et accompagnement', texte: 'Le site est publié sur votre nom de domaine. Je vous montre l’essentiel et reste disponible après le lancement.' },
] as const;

export const faq = [
  { q: 'Combien coûte un site ?', r: 'Le forfait Essentiel est à 650 $ et le forfait Complet à 950 $, en dollars canadiens, taxes en sus s’il y a lieu. Vous recevez une soumission écrite avant le début du projet.' },
  { q: 'Combien de temps prend sa création ?', r: 'De 10 à 14 jours pour l’Essentiel et de 14 à 21 jours pour le Complet. Le délai commence à la réception de vos textes, photos et logo.' },
  { q: 'À qui appartient le domaine ?', r: 'À vous. Le nom de domaine est enregistré à votre nom, dans votre propre compte. Je peux vous guider pour l’acheter ou le transférer.' },
  { q: 'Puis-je modifier mon site ?', r: 'Oui. Je vous montre comment changer les textes et les photos simples. Si vous préférez ne pas y toucher, la maintenance mensuelle couvre les petites modifications.' },
  { q: 'Quels sont les frais récurrents ?', r: 'Il y a le nom de domaine (payé chaque année) et la plateforme d’hébergement (payée chaque mois ou chaque année), facturés au coût réel. La maintenance à 40 $ par mois est optionnelle. Tout est indiqué dans la soumission.' },
  { q: 'Est-ce que mon site sera adapté au téléphone ?', r: 'Oui. Chaque page est conçue d’abord pour le téléphone, puis vérifiée sur tablette et ordinateur.' },
  { q: 'Est-ce possible d’avoir une version anglaise ?', r: 'Oui, en option à partir de 300 $. Une version anglaise peut entraîner des frais de plateforme supplémentaires : je vous les indique dans la soumission.' },
] as const;

export const money = (n: number) => `${n.toLocaleString('fr-CA')} $`;
