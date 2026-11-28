/**
 * Raccords de lumière du film (montage, pas décoration) :
 *  - 07 → 08 : le soleil qui se lève sur le fleuve est le même que celui qui
 *    se lève au bout de la rue, le lendemain matin (le point doré est posé
 *    exactement sur le soleil de chaque image) ;
 *  - 08 → 09 : le point doré descend et reprend sa place dans le symbole
 *    Lucarne II. Le film finit comme il a commencé.
 * Le logo final est toujours le fichier officiel : le point animé s'efface
 * au moment où le point du logo apparaît.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

type Media = HTMLImageElement | HTMLVideoElement;

/** Position (en % du cadre) d'un point de l'image affichée en object-fit: cover. */
function pointDansCadre(media: Media, px: number, py: number): [number, number] {
  const nw = media instanceof HTMLVideoElement ? media.videoWidth : media.naturalWidth;
  const nh = media instanceof HTMLVideoElement ? media.videoHeight : media.naturalHeight;
  const bw = media.offsetWidth;
  const bh = media.offsetHeight;
  if (!nw || !nh || !bw || !bh) return [px * 100, py * 100];
  const [posX = '50%', posY = '50%'] = getComputedStyle(media).objectPosition.split(' ');
  const echelle = Math.max(bw / nw, bh / nh);
  const dw = nw * echelle;
  const dh = nh * echelle;
  const x = (bw - dw) * (parseFloat(posX) / 100) + px * dw;
  const y = (bh - dh) * (parseFloat(posY) / 100) + py * dh;
  return [(x / bw) * 100, (y / bh) * 100];
}

/** Pose un élément sur le soleil de l'image, et le garde en place à chaque redimensionnement. */
function poserSurLeSoleil(element: HTMLElement, media: Media): void {
  const placer = () => {
    const portrait = media instanceof HTMLImageElement && media.currentSrc.includes('-portrait-');
    const source = (portrait ? element.dataset['soleilPortrait'] : undefined) ?? element.dataset['soleil'] ?? '50,50';
    const [sx, sy] = source.split(',').map((n) => Number(n) / 100) as [number, number];
    const [x, y] = pointDansCadre(media, sx, sy);
    element.style.left = `${x}%`;
    element.style.top = `${y}%`;
  };
  if (media instanceof HTMLImageElement && !media.complete) media.addEventListener('load', placer, { once: true });
  placer();
  ScrollTrigger.addEventListener('refresh', placer);
}

/** Pose les soleils (aube et rue au matin) : avec ou sans mouvement. */
export function initSoleils(): void {
  for (const soleil of document.querySelectorAll<HTMLElement>('[data-soleil]')) {
    const cadre = soleil.closest<HTMLElement>('[data-soleil-cadre]');
    const media = cadre?.querySelector<Media>('img');
    if (media) poserSurLeSoleil(soleil, media);
  }
}

/** Mouvement : la rue au matin s'ouvre sur le soleil de l'aube, puis le point rejoint Lucarne II. */
export function initRaccords(): void {
  // 07 → 08 : un voile d'aube (les couleurs du fleuve au lever) se dissipe,
  // le halo du soleil se resserre sur le soleil de la rue.
  const contact = document.querySelector<HTMLElement>('[data-contact-matin]');
  if (contact) {
    const voile = contact.querySelector<HTMLElement>('[data-contact-voile]');
    const halo = contact.querySelector<HTMLElement>('[data-soleil] .point__halo');
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: contact, start: 'top bottom', end: 'center center', scrub: 0.8 },
    });
    if (voile) tl.fromTo(voile, { opacity: 1 }, { opacity: 0, duration: 1, ease: 'power1.inOut' }, 0);
    if (halo) tl.fromTo(halo, { scale: 2.6 }, { scale: 1, duration: 1, ease: 'power2.out' }, 0);
  }

  // 08 → 09 : le point doré descend et reprend sa place dans le symbole.
  const signature = document.querySelector<HTMLElement>('[data-signature]');
  const point = signature?.querySelector<HTMLElement>('[data-signature-point]');
  const pointDuLogo = signature?.querySelector<SVGElement>('.logo__point');
  if (signature && point && pointDuLogo) {
    gsap.set(point, { xPercent: -50, yPercent: -50 });
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: signature, start: 'top bottom', end: 'center 55%', scrub: 0.8 },
    });
    tl.fromTo(point, { y: () => -window.innerHeight * 0.45, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' }, 0);
    // Le halo s'éteint avant l'atterrissage : le logo n'est jamais recouvert d'un effet.
    const halo = point.querySelector<HTMLElement>('.point__halo');
    if (halo) tl.fromTo(halo, { opacity: 1 }, { opacity: 0, duration: 0.2 }, 0.6);
    tl.fromTo(pointDuLogo, { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.84);
    tl.to(point, { opacity: 0, duration: 0.12 }, 0.86);
  }
}
