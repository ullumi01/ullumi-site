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
  window.addEventListener('load', () => ScrollTrigger.refresh());
  // Retour arrière (cache de navigation) ou retour d'un onglet en arrière-plan :
  // la page reprend où elle était, les montages sont remesurés à la position courante.
  window.addEventListener('pageshow', (e) => { if (e.persisted) ScrollTrigger.refresh(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ScrollTrigger.update(); });
}
