// Exécuté avant l'affichage de l'accueil (fichier externe : compatible avec la CSP).
// « js » : JavaScript disponible. « cine » : mouvement autorisé (pas de
// préférence « réduire les animations »). Les scènes longues et les
// apparitions au défilement ne s'activent qu'avec « cine ».
(function () {
  var html = document.documentElement;
  html.classList.add('js');
  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduit) html.classList.add('cine');
  // Filet de sécurité : si le script principal ne démarre pas, on rend la page statique.
  window.setTimeout(function () {
    if (!html.classList.contains('cine-pret')) html.classList.remove('cine', 'js');
  }, 4000);
})();
