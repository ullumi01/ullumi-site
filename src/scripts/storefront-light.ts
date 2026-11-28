/**
 * Les vitrines, en trois temps de montage :
 *  1. allumage : l'image allumée (ON) apparaît par-dessus l'image éteinte (OFF),
 *     même cadrage au pixel près, seule l'opacité change (aucun dédoublement) ;
 *  2. rapprochement : la caméra avance vers la vitre (OFF, ON et aperçu
 *     grossissent ensemble, autour du centre de la vitre, dans le cadre fixe) ;
 *  3. révélation : derrière le verre, le site de démonstration du commerce.
 * Tout suit la barre de défilement, dans les deux sens.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ecranEtroit } from './motion-preferences';

/** Place l'aperçu exactement sur la vitre (pourcentages de l'image ; CSSOM, permis par la CSP). */
function placerApercu(apercu: HTMLElement): [number, number, number, number] {
  const [x, y, w, h] = (apercu.dataset['fenetre'] ?? '0,0,100,100').split(',').map(Number) as [number, number, number, number];
  Object.assign(apercu.style, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });
  return [x, y, w, h];
}

export function initVitrines(mouvement: boolean): void {
  for (const scene of document.querySelectorAll<HTMLElement>('[data-vitrine]')) {
    const on = scene.querySelector<HTMLElement>('[data-allumage]');
    const off = on?.parentElement?.querySelector<HTMLElement>('.media__img:not([data-allumage])');
    const lueur = scene.querySelector<HTMLElement>('[data-lueur]');
    const phrase = scene.querySelector<HTMLElement>('[data-vitrine-phrase]');
    const media = scene.querySelector<HTMLElement>('[data-vitrine-profondeur]');
    const apercu = scene.querySelector<HTMLElement>('[data-apercu]');
    if (!on) continue;
    const fenetre = apercu ? placerApercu(apercu) : null;

    // Le point doré de la phrase s'allume en même temps que la vitrine.
    ScrollTrigger.create({
      trigger: scene,
      start: mouvement ? 'top+=30% top' : 'top 55%',
      onEnter: () => scene.classList.add('allume'),
      onLeaveBack: () => scene.classList.remove('allume'),
    });

    if (!mouvement) continue;

    // Fondu enchaîné : une vitrine qui suit une autre apparaît en fondu, posée sur
    // la précédente encore épinglée (chevauchement défini dans cinematic.css).
    const cadre = scene.querySelector<HTMLElement>('.scene__cadre');
    if (cadre && scene.previousElementSibling?.matches('[data-vitrine]')) {
      gsap.fromTo(cadre, { opacity: 0 }, {
        opacity: 1, ease: 'none',
        scrollTrigger: { trigger: scene, start: 'top top', end: () => `+=${Math.round(cadre.offsetHeight * 0.3)}`, scrub: true },
      });
    }

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: scene, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
    });
    if (phrase) tl.fromTo(phrase, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.14, ease: 'power2.out' }, 0.02);
    tl.fromTo(on, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.inOut' }, 0.12);
    if (lueur) tl.fromTo(lueur, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.15);

    if (apercu && fenetre && off) {
      // Rapprochement vers la vitre : la vitre finit par occuper presque tout le cadre.
      const [x, y, w, h] = fenetre;
      const zoom = Math.min(1.75, (ecranEtroit() ? 0.86 : 0.92) / (w / 100));
      // Même point fixe pour tous : le centre de la vitre. L'aperçu couvre exactement
      // la vitre, donc son propre centre est ce même point.
      gsap.set([off, on], { transformOrigin: `${x + w / 2}% ${y + h / 2}%` });
      gsap.set(apercu, { transformOrigin: '50% 50%' });
      tl.fromTo([off, on], { scale: 1 }, { scale: zoom, duration: 0.4, ease: 'power2.inOut' }, 0.5);
      tl.fromTo(apercu, { scale: 1 }, { scale: zoom, duration: 0.4, ease: 'power2.inOut' }, 0.5);
      // Révélation : l'écran derrière le verre s'allume pendant l'approche.
      tl.fromTo(apercu, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: 'power1.out' }, 0.62);
      tl.to({}, { duration: 0.12 }); // le plan se pose avant la scène suivante
    } else {
      tl.to({}, { duration: 0.3 }); // un temps de pause, vitrine allumée
    }

    // Profondeur discrète : la vitrine glisse un peu moins vite que le texte.
    if (media) {
      const amplitude = ecranEtroit() ? 12 : 28;
      tl.fromTo(media, { y: amplitude }, { y: -amplitude, duration: tl.duration(), ease: 'none' }, 0);
    }
  }
}

/**
 * Point culminant : la rue de la scène 01 s'allume d'un bout à l'autre.
 * Même plan que l'ouverture (même point de fuite) : la caméra revient
 * légèrement en avant, puis les deux phrases.
 */
export function initEveil(mouvement: boolean): void {
  const scene = document.querySelector<HTMLElement>('[data-eveil]');
  const on = scene?.querySelector<HTMLElement>('[data-eveil-on]');
  const plan = scene?.querySelector<HTMLElement>('[data-eveil-plan]');
  if (!scene || !on || !plan) return;
  ScrollTrigger.create({
    trigger: scene,
    start: mouvement ? 'top+=25% top' : 'top 55%',
    onEnter: () => scene.classList.add('allume'),
    onLeaveBack: () => scene.classList.remove('allume'),
  });
  if (!mouvement) return;
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: scene, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
  });
  if (ecranEtroit()) {
    // Téléphone : panoramique latéral d'une façade allumée à l'autre (même image, aucun recadrage figé).
    const images = scene.querySelectorAll<HTMLImageElement>('.eveil__img');
    tl.fromTo(images, { objectPosition: '12% 60%' }, { objectPosition: '88% 60%', duration: 1 }, 0);
    tl.fromTo(plan, { scale: 1 }, { scale: 1.04, duration: 1 }, 0);
  } else {
    tl.fromTo(plan, { scale: 1.02 }, { scale: 1.14, duration: 1 }, 0);
  }
  tl.fromTo(on, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power1.inOut' }, 0.08);
  scene.querySelectorAll<HTMLElement>('[data-eveil-ligne]').forEach((ligne, i) => {
    tl.fromTo(ligne, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.14, ease: 'power2.out' }, 0.5 + i * 0.14);
  });
}
