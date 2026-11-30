/**
 * Point d'entrée du récit cinématographique de l'accueil.
 * Chargé en module externe (CSP : script-src 'self'). GSAP n'écrit que des
 * propriétés de style par le CSSOM, ce que la CSP autorise.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mouvementPermis, surReductionDemandee } from './motion-preferences';
import { initAmbiance, initApparitions, initFil, initRecit } from './scroll-narrative';
import { initEveil, initVitrines } from './storefront-light';
import { arreterVideos, initVideos } from './scene-video';
import { arreterProjecteur, initProjecteur } from './golden-light';
import { initRaccords, initSoleils } from './raccords';

const html = document.documentElement;

if (html.classList.contains('js')) {
  gsap.registerPlugin(ScrollTrigger);
  const mouvement = mouvementPermis();
  html.classList.add('cine-pret');

  initAmbiance();
  initFil();
  // Montages qui dépendent du format (téléphone < 768 px, sinon plan large) : reconstruits
  // proprement quand l'écran change de format (rotation, fenêtre redimensionnée).
  // gsap.matchMedia annule tweens et ScrollTriggers et rend les styles d'origine.
  gsap.matchMedia().add({ etroit: '(max-width: 767px)', large: '(min-width: 768px)' }, () => {
    const m = mouvementPermis();
    const nettoyerVitrines = initVitrines(m);
    initEveil(m);
    if (m) initRecit();
    return nettoyerVitrines;
  });
  // Une rotation peut conserver le même format CSS tout en changeant fortement
  // la hauteur disponible : les scènes doivent alors être remesurées sans
  // attendre un changement de media query.
  let rafraichissement: number | undefined;
  window.addEventListener('resize', () => {
    if (rafraichissement !== undefined) cancelAnimationFrame(rafraichissement);
    rafraichissement = requestAnimationFrame(() => {
      rafraichissement = undefined;
      ScrollTrigger.refresh();
    });
  }, { passive: true });
  initProjecteur(mouvement);
  initSoleils();
  if (mouvement) {
    initApparitions();
    initVideos();
    initRaccords();
  }

  surReductionDemandee(() => {
    ScrollTrigger.getAll().forEach((t) => t.kill());
    gsap.set(
      '[data-intro], [data-rue-camera], .rue__texte, [data-rue-voile-ouverture], [data-rue-brume], [data-rue-ligne], [data-aube-nuit], .aube__horizon, [data-aube-ligne], [data-allumage], [data-lueur], [data-vitrine-phrase], [data-vitrine-profondeur], [data-vitrine-camera], [data-intro-lumiere], .vitrine .media__img, [data-contact-voile], [data-soleil] .point__halo, [data-signature-point], .signature .logo__point, [data-eveil-on], [data-eveil-plan], [data-eveil-ligne], .eveil__img, .vitrine .scene__cadre, .vitrine__grille, .reveal',
      { clearProps: 'all' },
    );
    document.querySelectorAll('[data-vitrine]').forEach((v) => v.classList.add('allume'));
    arreterVideos();
    arreterProjecteur();
    gsap.set('[data-fil-point]', { clearProps: 'opacity' });
    gsap.set('[data-apercu]', { clearProps: 'opacity' });
  });

  // Les images différées peuvent changer les hauteurs : on recalcule une fois tout chargé.
  // Arrivée par une ancre (/#barbier-demo…) : le saut initial du navigateur est doux
  // (scroll-behavior: smooth) et, sur un appareil chargé, il est interrompu par les
  // recalculs de mise en page : la page s'arrêtait avant la vitre révélée. Une fois tout
  // mesuré, on se pose exactement sur l'ancre, sans animation. Pas au retour arrière :
  // le navigateur y restaure lui-même la position.
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  const surAncre = () => {
    if (navigation?.type === 'back_forward') return;
    const id = decodeURIComponent(location.hash.slice(1));
    const cible = id ? document.getElementById(id) : null;
    if (!cible) return;
    const repositionner = () => {
      ScrollTrigger.refresh();
      cible.scrollIntoView({ behavior: 'instant', block: 'start' });
      ScrollTrigger.update();
    };
    repositionner();
    // Les images lazy des vitrines peuvent encore réserver leur hauteur après le
    // premier saut ; on repose l’ancre sans animation, uniquement sur une arrivée directe.
    setTimeout(repositionner, 350);
    setTimeout(repositionner, 1000);
  };
  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
    surAncre();
    // Défilement doux (liens du menu) seulement maintenant : global.css le retient jusque-là.
    requestAnimationFrame(() => html.classList.add('defilement-doux'));
  });
  // Retour arrière (cache de navigation) ou retour d'un onglet en arrière-plan :
  // la page reprend où elle était, les montages sont remesurés à la position courante.
  window.addEventListener('pageshow', (e) => { if (e.persisted) ScrollTrigger.refresh(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ScrollTrigger.update(); });
}
