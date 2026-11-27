// Amélioration progressive : ferme le menu mobile après un clic ou avec Échap.
// Le menu fonctionne aussi sans ce fichier (élément <details> natif).
(() => {
  const menu = document.querySelector('[data-menu]');
  if (!menu) return;
  menu.addEventListener('click', (e) => {
    if (e.target instanceof HTMLAnchorElement) menu.removeAttribute('open');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.hasAttribute('open')) {
      menu.removeAttribute('open');
      menu.querySelector('summary')?.focus();
    }
  });
})();
