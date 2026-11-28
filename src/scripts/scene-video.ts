/**
 * Vidéos de scène (facultatives). Elles ne sont jamais chargées au démarrage :
 * la source est posée seulement quand la scène approche de l'écran, puis la
 * lecture s'arrête dès qu'elle en sort. Sans vidéo, l'image reste affichée.
 */
export function initVideos(): void {
  const videos = document.querySelectorAll<HTMLVideoElement>('video[data-video]');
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
  }, { rootMargin: '200px 0px' });
  videos.forEach((v) => io.observe(v));
}
