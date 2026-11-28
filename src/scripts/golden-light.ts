/**
 * Projecteur doré qui suit la souris (ordinateur seulement).
 * Une seule propriété animée, transform, sur un calque fixe : aucun recalcul
 * de mise en page. La boucle d'animation s'arrête dès que la lumière a rejoint
 * le pointeur. Aucun style en ligne n'est écrit dans le HTML : uniquement le
 * CSSOM, ce que la CSP autorise.
 */
const html = document.documentElement;
let arreter: (() => void) | null = null;
/** Le faisceau statique mesure 120vmax ; en suivi, il est réduit par transform. */
const ECHELLE = 0.47;

export function initProjecteur(mouvement: boolean): void {
  const projecteur = document.querySelector<HTMLElement>('[data-projecteur]');
  const faisceau = projecteur?.firstElementChild as HTMLElement | null;
  const souris = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  // Tactile ou mouvement réduit : éclairage statique (CSS seul).
  if (!projecteur || !faisceau || !mouvement || !souris) return;

  let x = window.innerWidth / 2;
  let y = window.innerHeight * 0.22;
  let cx = x;
  let cy = y;
  let boucle = 0;

  const tick = () => {
    boucle = 0;
    cx += (x - cx) * 0.14;
    cy += (y - cy) * 0.14;
    if (Math.abs(x - cx) < 0.4 && Math.abs(y - cy) < 0.4) { cx = x; cy = y; }
    faisceau.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) scale(${ECHELLE})`;
    if (cx !== x || cy !== y) boucle = requestAnimationFrame(tick);
  };
  const bouger = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX;
    y = e.clientY;
    projecteur.classList.remove('projecteur--absent');
    if (!boucle) boucle = requestAnimationFrame(tick);
  };
  const sortir = () => projecteur.classList.add('projecteur--absent');

  projecteur.classList.add('projecteur--suivi');
  faisceau.style.transform = `translate3d(${cx}px, ${cy}px, 0) scale(${ECHELLE})`;
  window.addEventListener('pointermove', bouger, { passive: true });
  html.addEventListener('pointerleave', sortir);

  arreter = () => {
    window.removeEventListener('pointermove', bouger);
    html.removeEventListener('pointerleave', sortir);
    cancelAnimationFrame(boucle);
    projecteur.classList.remove('projecteur--suivi', 'projecteur--absent');
    faisceau.style.removeProperty('transform');
    arreter = null;
  };
}

/** « Réduire les animations » demandé pendant la visite : la lumière redevient fixe. */
export function arreterProjecteur(): void {
  arreter?.();
}
