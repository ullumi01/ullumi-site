/** Préférences de mouvement : lues sur <html>, posées par public/js/init.js. */
const html = document.documentElement;

/** Mouvement autorisé : JavaScript actif et aucune préférence « réduire les animations ». */
export const mouvementPermis = (): boolean => html.classList.contains('cine');

/** Écran étroit : animations allégées (moins d'amplitude). */
export const ecranEtroit = (): boolean => window.matchMedia('(max-width: 767px)').matches;

/**
 * Si la personne active « réduire les animations » pendant la visite,
 * on revient immédiatement à la version statique.
 */
export function surReductionDemandee(rappel: () => void): void {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', (e) => {
    if (!e.matches) return;
    html.classList.remove('cine');
    rappel();
  });
}
