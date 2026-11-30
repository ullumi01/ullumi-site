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
  { titre: 'Sites vitrines', texte: 'Une présence claire, rapide et accessible qui présente votre entreprise, vos services et la prochaine action à poser.' },
  { titre: 'Refonte de site', texte: 'Une structure plus actuelle et plus utile pour mieux faire comprendre votre offre, sur téléphone comme sur grand écran.' },
  { titre: 'Référencement local de base', texte: 'Titres, descriptions, structure des pages et aide pour votre fiche Google, afin que les gens du coin vous trouvent plus facilement.' },
  { titre: 'Maintenance et accompagnement', texte: 'Petites modifications, vérifications régulières et réponses à vos questions, pour des outils qui restent à jour.' },
] as const;

/** Vision stratégique : les services publiés restent séparés des ambitions futures. */
export const piliers = [
  { titre: 'Visibilité', texte: 'Web, design, référencement et impression pour être trouvé, compris et reconnu.', disponibles: 'Sites vitrines, refonte et référencement local de base.', futurs: 'Design, identité visuelle et impression restent à développer.' },
  { titre: 'Productivité', texte: 'Automatisation, IA et intégrations pour alléger le quotidien et faire circuler l’information.', disponibles: 'Aucune prestation publiée dans ce pilier pour le moment.', futurs: 'Automatisation, IA et intégrations font partie de la direction future.' },
  { titre: 'Protection', texte: 'Informatique, cloud et cybersécurité pour avancer avec des outils plus fiables.', disponibles: 'Les vérifications techniques publiques sont en préparation; elles ne constituent pas un avis juridique.', futurs: 'Informatique, cloud et cybersécurité font partie des ambitions futures.' },
  { titre: 'Innovation', texte: 'Logiciels, applications et solutions numériques conçus autour des vrais besoins d’une entreprise.', disponibles: 'Aucune prestation publiée dans ce pilier pour le moment.', futurs: 'Logiciels, applications et solutions numériques seront développés au fil des besoins validés.' },
] as const;

export type StatutSolution = 'Disponible' | 'Pilote' | 'Futur';
export interface Solution {
  nom: string;
  statut: StatutSolution;
  description: string;
}

/** Catalogue extensible : seules les solutions « Disponible » sont vendues aujourd’hui. */
export const solutions: Solution[] = [
  { nom: 'ULLUMI Web', statut: 'Disponible', description: 'Création et refonte de sites professionnels.' },
  { nom: 'ULLUMI Care', statut: 'Disponible', description: 'Maintenance et accompagnement technique.' },
  { nom: 'ULLUMI Checkup', statut: 'Pilote', description: 'Diagnostic public de maturité numérique, sans avis juridique.' },
  { nom: 'ULLUMI Launch', statut: 'Futur', description: 'Mise en place numérique pour les nouvelles entreprises.' },
  { nom: 'ULLUMI Rescue', statut: 'Futur', description: 'Diagnostic et récupération encadrée d’outils existants.' },
  { nom: 'ULLUMI Smart Print', statut: 'Futur', description: 'Design, impression et supports connectés.' },
  { nom: 'ULLUMI Connect', statut: 'Futur', description: 'Intégration de logiciels, CRM et workflows.' },
  { nom: 'ULLUMI Secure Start', statut: 'Futur', description: 'Bonnes pratiques de sécurité numérique de base.' },
  { nom: 'ULLUMI AI Office', statut: 'Futur', description: 'Adoption responsable de l’intelligence artificielle.' },
  { nom: 'ULLUMI Insights', statut: 'Futur', description: 'Suivi des performances et indicateurs utiles.' },
  { nom: 'ULLUMI Software', statut: 'Futur', description: 'Solutions logicielles personnalisées.' },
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
  { titre: 'Comprendre', texte: 'On part de votre réalité, de vos clients et de ce que vos outils doivent accomplir.' },
  { titre: 'Concevoir', texte: 'On structure une expérience claire, utile et adaptée à vos priorités.' },
  { titre: 'Connecter', texte: 'On relie les bons points de contact pour que l’information circule mieux.' },
  { titre: 'Protéger', texte: 'On garde la sécurité, la confidentialité et la fiabilité au centre des décisions.' },
  { titre: 'Mesurer', texte: 'On vérifie ce qui fonctionne et ce qui mérite d’être amélioré.' },
  { titre: 'Évoluer', texte: 'On avance par étapes, sans vous enfermer dans une solution inutilement lourde.' },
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
