/**
 * Allumage des vitrines : l'image allumée (ON) apparaît par-dessus l'image
 * éteinte (OFF), au rythme du défilement. Les deux images ont exactement le
 * même cadrage (vérifié par scripts/verifier-alignement.mjs) : seule
 * l'opacité change, jamais la position ni la taille, donc aucun dédoublement.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ecranEtroit } from './motion-preferences';

export function initVitrines(mouvement: boolean): void {
  for (const scene of document.querySelectorAll<HTMLElement>('[data-vitrine]')) {
    const on = scene.querySelector<HTMLElement>('[data-allumage]');
    const lueur = scene.querySelector<HTMLElement>('[data-lueur]');
    const phrase = scene.querySelector<HTMLElement>('[data-vitrine-phrase]');
    const media = scene.querySelector<HTMLElement>('[data-vitrine-profondeur]');
    if (!on) continue;

    // Le point doré de la phrase s'allume en même temps que la vitrine.
    ScrollTrigger.create({
      trigger: scene,
      start: mouvement ? 'top+=40% top' : 'top 55%',
      onEnter: () => scene.classList.add('allume'),
      onLeaveBack: () => scene.classList.remove('allume'),
    });

    if (!mouvement) continue;

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: scene, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
    });
    if (phrase) tl.fromTo(phrase, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.18, ease: 'power2.out' }, 0.02);
    tl.fromTo(on, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power1.inOut' }, 0.2);
    if (lueur) tl.fromTo(lueur, { opacity: 0 }, { opacity: 1, duration: 0.45 }, 0.25);
    tl.to({}, { duration: 0.3 }); // un temps de pause, vitrine allumée

    // Profondeur discrète : la vitrine glisse un peu moins vite que le texte.
    // Translation verticale du bloc entier (OFF et ON ensemble) : aucune
    // déformation, aucun dédoublement possible.
    if (media) {
      const amplitude = ecranEtroit() ? 12 : 28;
      tl.fromTo(media, { y: amplitude }, { y: -amplitude, duration: tl.duration(), ease: 'none' }, 0);
    }
  }
}
