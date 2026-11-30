/**
 * Vidéos de scène (facultatives). Elles ne sont jamais chargées au démarrage :
 * la source est posée seulement quand la scène approche de l'écran. Sans vidéo,
 * ou tant qu'elle n'est pas prête, l'image reste affichée.
 *
 * - Vidéo en boucle : lecture quand la scène est visible, pause sinon.
 * - Vidéo « au défilement » (data-defilement) : l'image affichée suit la barre
 *   de défilement, vers l'avant comme vers l'arrière. Jamais lue en continu.
 */
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ecranEtroit, mouvementPermis } from './motion-preferences';

const proche = { rootMargin: '200px 0px' };

function initBoucles(videos: HTMLVideoElement[]): void {
  if (!videos.length) return;
  const io = new IntersectionObserver((entrees) => {
    for (const { target, isIntersecting } of entrees) {
      const v = target as HTMLVideoElement;
      if (isIntersecting) {
        if (!v.getAttribute('src')) v.src = v.dataset['video'] ?? '';
        v.play().then(() => v.classList.add('lecture')).catch(() => { /* lecture refusée : l'image reste */ });
      } else if (!v.paused) {
        v.pause();
      }
    }
  }, proche);
  // L’image de l’ouverture est le premier plan : laisser le navigateur la peindre
  // avant de lancer le téléchargement vidéo évite que le média secondaire concurrence
  // le LCP, sans retirer le mouvement du film.
  const lancer = () => videos.forEach((v) => io.observe(v));
  if ('requestIdleCallback' in window) window.requestIdleCallback(lancer, { timeout: 1400 });
  else setTimeout(lancer, 900);
}

function initDefilement(v: HTMLVideoElement): void {
  const scene = v.closest<HTMLElement>('[data-scene]');
  if (!scene) return;

  let cible = 0;
  let actuel = 0;
  let active = false;
  let boucle = 0;

  const charger = () => {
    if (v.getAttribute('src')) return;
    const mobile = ecranEtroit() && v.dataset['videoMobile'];
    v.src = (mobile || v.dataset['video']) ?? '';
    v.preload = 'auto';
    v.load();
  };

  // Le premier chargement déclenche aussi le décodage sur iOS (lecture puis pause immédiate).
  v.addEventListener('loadeddata', () => {
    v.play().then(() => v.pause()).catch(() => { /* rien : la recherche d'image suffit */ }).finally(() => {
      v.currentTime = actuel;
      v.classList.add('lecture');
    });
  }, { once: true });

  // Rapprochement doux vers l'instant visé ; une seule recherche à la fois
  // pour ne jamais empiler les demandes (c'est ce qui rend le défilement fluide).
  const tick = () => {
    boucle = 0;
    if (!mouvementPermis()) return;
    actuel += (cible - actuel) * 0.18;
    if (Math.abs(cible - actuel) < 0.004) actuel = cible;
    if (v.readyState >= 1 && !v.seeking && Math.abs(v.currentTime - actuel) > 0.008) v.currentTime = actuel;
    if (active || actuel !== cible) boucle = requestAnimationFrame(tick);
  };
  const relancer = () => { if (!boucle) boucle = requestAnimationFrame(tick); };

  ScrollTrigger.create({
    trigger: scene,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (st) => {
      const duree = Number.isFinite(v.duration) ? v.duration : 0;
      cible = st.progress * Math.max(0, duree - 0.05);
      relancer();
    },
    onToggle: (st) => { active = st.isActive; relancer(); },
  });

  // Une vidéo au défilement n'a rien à montrer tant que la page n'a pas bougé : l'affiche
  // est exactement sa première image. On attend donc le premier défilement avant de la
  // télécharger (la rue : ~1 Mo épargné à qui repart sans défiler, surtout au téléphone).
  let visible = false;
  let defile = window.scrollY > 0;
  const tenter = () => { if (visible && defile) charger(); };
  if (!defile) window.addEventListener('scroll', () => { defile = true; tenter(); }, { once: true, passive: true });
  const io = new IntersectionObserver((entrees) => {
    if (entrees.some((e) => e.isIntersecting)) { visible = true; tenter(); io.disconnect(); }
  }, proche);
  io.observe(v);
}

export function initVideos(): void {
  const videos = [...document.querySelectorAll<HTMLVideoElement>('video[data-video]')];
  initBoucles(videos.filter((v) => !('defilement' in v.dataset)));
  videos.filter((v) => 'defilement' in v.dataset).forEach(initDefilement);
}

/** « Réduire les animations » demandé pendant la visite : retour à l'image fixe. */
export function arreterVideos(): void {
  document.querySelectorAll<HTMLVideoElement>('video[data-video]').forEach((v) => {
    v.pause();
    if ('defilement' in v.dataset) v.classList.remove('lecture');
  });
}
