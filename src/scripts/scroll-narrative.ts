/**
 * Narration au défilement : travelling dans la rue, lever du jour,
 * apparitions des textes, fil de progression et passage nuit → jour.
 * Aucun détournement du défilement : tout suit la barre de défilement native.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ecranEtroit } from './motion-preferences';

const html = document.documentElement;

/** Passage nuit → jour de l'en-tête et du fil, après l'aube. Fonctionne aussi sans mouvement. */
export function initAmbiance(): void {
  const aube = document.querySelector<HTMLElement>('[data-aube]');
  if (!aube) return;
  ScrollTrigger.create({
    trigger: aube,
    start: 'top+=30% top',
    onEnter: () => html.classList.add('jour'),
    onLeaveBack: () => html.classList.remove('jour'),
  });
}

/** Fil de progression : le point doré descend avec la lecture, la scène courante s'affiche. */
export function initFil(): void {
  const point = document.querySelector<HTMLElement>('[data-fil-point]');
  const etiquette = document.querySelector<HTMLElement>('[data-fil-scene]');
  const piste = point?.parentElement;
  if (!point || !etiquette || !piste) return;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (st) => { point.style.transform = `translateY(${(st.progress * piste.clientHeight).toFixed(1)}px)`; },
  });
  for (const scene of document.querySelectorAll<HTMLElement>('[data-scene]')) {
    ScrollTrigger.create({
      trigger: scene,
      start: 'top center',
      end: 'bottom center',
      onToggle: (st) => {
        if (!st.isActive) return;
        etiquette.textContent = (scene.dataset['scene'] ?? '').split(' · ')[0] ?? '';
        // Le point doré du fil « passe le relais » à chaque nouvelle scène.
        point.classList.remove('fil__point--relais');
        void point.offsetWidth;
        point.classList.add('fil__point--relais');
      },
    });
  }
}

export function initRecit(): void {
  const etroit = ecranEtroit();

  // 01 · L'étincelle : en quittant l'intro, le point et le nom s'éloignent doucement.
  const intro = document.querySelector<HTMLElement>('[data-intro]');
  const sectionIntro = intro?.closest<HTMLElement>('.intro');
  if (intro && sectionIntro) {
    const lumiere = intro.querySelector<HTMLElement>('[data-intro-lumiere]');
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: sectionIntro, start: 'top top', end: 'bottom 30%', scrub: true },
    });
    tl.fromTo(intro, { opacity: 1, y: 0 }, { opacity: 0, y: -60, duration: 1 }, 0);
    // Le point doré s'ouvre en lumière pendant que l'intro s'efface…
    if (lumiere) tl.fromTo(lumiere, { scale: 1 }, { scale: etroit ? 1.25 : 1.4, duration: 1 }, 0);
    // …puis réapparaît dans le fil de progression, qui accompagne tout le récit.
    const filPoint = document.querySelector<HTMLElement>('[data-fil-point]');
    if (filPoint) {
      gsap.fromTo(filPoint, { opacity: 0 }, {
        opacity: 1, ease: 'none',
        // Le relais doit être terminé avant l'entrée dans la rue raccourcie.
        scrollTrigger: { trigger: sectionIntro, start: 'top+=20% top', end: () => `+=${Math.round(innerHeight * 0.35)}`, scrub: true },
      });
    }
  }

  // 02 · La rue : travelling avant vers le point de fuite, puis les phrases apparaissent.
  const rue = document.querySelector<HTMLElement>('[data-rue]');
  const camera = rue?.querySelector<HTMLElement>('[data-rue-camera]');
  if (rue && camera) {
    camera.style.transformOrigin = (etroit ? camera.dataset['fuiteVerticale'] : camera.dataset['fuite']) ?? '51% 60%';
    const lignes = rue.querySelectorAll<HTMLElement>('[data-rue-ligne]');
    const brume = rue.querySelector<HTMLElement>('[data-rue-brume]');
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: rue, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
    });
    // Avec la vidéo (un vrai travelling filmé), la caméra CSS n'ajoute presque rien :
    // empiler un zoom numérique sur un travelling physique trahit l'effet. Sans vidéo
    // (fichier absent), le recadrage progressif reste le travelling.
    const filme = !!camera.querySelector('video[data-defilement]');
    const fin = filme ? (etroit ? 1.04 : 1.07) : (etroit ? 1.15 : 1.5);
    tl.fromTo(camera, { scale: 1.0 }, { scale: fin, duration: 1, ease: 'power1.inOut' }, 0);
    // Profondeur : le texte (premier plan) monte un peu plus vite que la rue.
    const texte = rue.querySelector<HTMLElement>('.rue__texte');
    if (texte) tl.fromTo(texte, { y: etroit ? 12 : 28 }, { y: etroit ? -12 : -28, duration: 1 }, 0);
    if (brume) tl.fromTo(brume, { opacity: 0.25 }, { opacity: 0.85, duration: 1 }, 0);
    // Point de fuite : le point doré se pose au fond de la rue pendant que l'intro
    // s'efface, puis se fond dans la lumière des réverbères quand la caméra l'atteint.
    // L'ouverture est posée sur ce cadre : la première part de la course (h) sert à
    // la retirer pendant que la caméra démarre. Les phrases de la rue viennent après.
    const ouverture = document.querySelector<HTMLElement>('.intro');
    const h = ouverture ? Math.min(0.6, ouverture.offsetHeight / Math.max(1, rue.offsetHeight - window.innerHeight)) : 0;
    const voileOuverture = rue.querySelector<HTMLElement>('[data-rue-voile-ouverture]');
    if (voileOuverture && h) tl.fromTo(voileOuverture, { opacity: 1 }, { opacity: 0, duration: h, ease: 'power1.in' }, 0);
    const fuite = rue.querySelector<HTMLElement>('[data-rue-fuite]');
    if (fuite) {
      // Relais : le point quitte le logo qui s'efface et se pose au fond de la rue…
      tl.fromTo(fuite, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: h * 0.8, ease: 'power1.out' }, h * 0.2);
      // …puis se fond dans la lumière des réverbères quand la caméra l'atteint.
      tl.to(fuite, { opacity: 0, duration: 0.2, ease: 'power1.in' }, h + (1 - h) * 0.55);
    }
    lignes.forEach((ligne, i) => {
      tl.fromTo(ligne, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' }, h + (1 - h) * (0.08 + i * 0.22));
    });
  }

  // 08 · L'aube : la nuit se retire, le soleil (le point doré) se lève, puis les mots.
  const aube = document.querySelector<HTMLElement>('[data-aube]');
  if (aube) {
    const nuit = aube.querySelector<HTMLElement>('[data-aube-nuit]');
    const soleil = aube.querySelector<HTMLElement>('.aube__horizon');
    const lignes = aube.querySelectorAll<HTMLElement>('[data-aube-ligne]');
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: aube, start: 'top bottom', end: 'bottom bottom', scrub: 0.8 },
    });
    // La nuit pâlit dès l'entrée : l'image se devine tout de suite, jamais d'écran noir.
    if (nuit) tl.fromTo(nuit, { opacity: 0.82 }, { opacity: 0, duration: 0.65, ease: 'power1.inOut' }, 0);
    if (soleil) tl.fromTo(soleil, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power1.out' }, 0.25);
    lignes.forEach((ligne, i) => {
      tl.fromTo(ligne, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.52 + i * 0.08);
    });
  }

}

/** Apparitions éditoriales (services, diagnostic, forfaits…) : une seule fois, quel que soit l'écran. */
export function initApparitions(): void {
  ScrollTrigger.batch('.reveal', {
    start: 'top 90%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true }),
  });
}
