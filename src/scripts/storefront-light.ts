/**
 * Les vitrines en plein écran, en trois temps de montage :
 *  1. allumage : l'image allumée (ON) apparaît sur l'image éteinte (OFF) ; mêmes
 *     dimensions, même cadre, même transformation (elles sont dans la même caméra) ;
 *  2. rapprochement : la caméra avance vers la vitre, qu'elle pousse du côté opposé
 *     au texte pour que la révélation reste lisible ;
 *  3. révélation : derrière le verre, le site de démonstration du commerce.
 * Chaque commerce a sa réalisation (config/scenes.ts) : recadrage de départ,
 * dérive latérale, côté du texte. Tout suit la barre de défilement, dans les deux sens.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ecranEtroit } from './motion-preferences';

type Zone = [number, number, number, number];
const zone = (texte: string | undefined): Zone => (texte ?? '0,0,100,100').split(',').map(Number) as Zone;

/** Plan affiché : vertical sous 768 px (même seuil que les <source> de Storefront.astro), large sinon. */
const planVertical = () => window.matchMedia('(max-width: 767px)').matches;
const RATIO = { large: 1920 / 1086, vertical: 1122 / 1402 };

/**
 * Point de l'image (fractions) en px dans la caméra, pour object-fit: cover centré.
 * Calculé avec le ratio connu du plan : l'image différée n'a pas encore de dimensions
 * naturelles quand les ScrollTriggers sont mesurés.
 */
function point(camera: HTMLElement, px: number, py: number): [number, number] {
  const W = camera.offsetWidth;
  const H = camera.offsetHeight;
  const ratio = planVertical() ? RATIO.vertical : RATIO.large;
  const dw = Math.max(W, H * ratio);
  const dh = dw / ratio;
  return [(W - dw) / 2 + px * dw, (H - dh) / 2 + py * dh];
}

/** Vitre du plan affiché, en px dans la caméra. */
function vitreEnPixels(camera: HTMLElement, apercu: HTMLElement): { x: number; y: number; l: number; h: number } {
  const [x, y, l, h] = zone(planVertical() ? apercu.dataset['fenetrePortrait'] : apercu.dataset['fenetre']);
  const [x1, y1] = point(camera, x / 100, y / 100);
  const [x2, y2] = point(camera, (x + l) / 100, (y + h) / 100);
  return { x: x1, y: y1, l: x2 - x1, h: y2 - y1 };
}

/** Pose l'aperçu exactement sur la vitre (CSSOM, permis par la CSP). */
function placerApercu(camera: HTMLElement, apercu: HTMLElement): void {
  const v = vitreEnPixels(camera, apercu);
  Object.assign(apercu.style, { left: `${v.x}px`, top: `${v.y}px`, width: `${v.l}px`, height: `${v.h}px` });
}

/** Translation maximale sans découvrir le bord de l'image, pour une échelle donnée. */
const borne = (valeur: number, echelle: number, taille: number) => {
  const max = Math.max(0, ((echelle - 1) * taille) / 2);
  return Math.max(-max, Math.min(max, valeur));
};

/** Construit le montage des vitrines ; renvoie le nettoyage (changement de format d'écran). */
export function initVitrines(mouvement: boolean): () => void {
  const placements: Array<() => void> = [];
  for (const scene of document.querySelectorAll<HTMLElement>('[data-vitrine]')) {
    const on = scene.querySelector<HTMLElement>('[data-allumage]');
    const camera = scene.querySelector<HTMLElement>('[data-vitrine-camera]');
    const plan = scene.querySelector<HTMLElement>('[data-vitrine-profondeur]');
    const lueur = scene.querySelector<HTMLElement>('[data-lueur]');
    const phrase = scene.querySelector<HTMLElement>('[data-vitrine-phrase]');
    const apercu = scene.querySelector<HTMLElement>('[data-apercu]');
    if (!on || !camera) continue;

    if (apercu) {
      const placer = () => placerApercu(camera, apercu);
      ScrollTrigger.addEventListener('refresh', placer);
      placements.push(placer);
      placer();
    }

    // Le point doré de la phrase s'allume en même temps que la vitrine.
    ScrollTrigger.create({
      trigger: scene,
      start: mouvement ? 'top+=15% top' : 'top 55%',
      onEnter: () => scene.classList.add('allume'),
      onLeaveBack: () => scene.classList.remove('allume'),
    });

    if (!mouvement) continue;

    // Fondu enchaîné : une vitrine qui suit une autre se pose sur la précédente,
    // encore épinglée (chevauchement dans cinematic.css), puis apparaît. Tant qu'elle
    // est invisible, elle n'intercepte ni le regard ni le pointeur (autoAlpha).
    const cadre = scene.querySelector<HTMLElement>('.scene__cadre');
    // Le fondu dure 0,1 cadre et commence dès que la vitrine s'épingle (sous l'en-tête),
    // au moment exact où le montage de la précédente se termine : jamais deux textes à la fois.
    const precedente = scene.previousElementSibling?.matches('[data-vitrine]') ? scene.previousElementSibling : null;
    const suivie = scene.nextElementSibling?.matches('[data-vitrine]') ?? false;
    const fondu = () => Math.round((cadre?.offsetHeight ?? 0) * 0.15);
    if (cadre && precedente) {
      const grille = scene.querySelector<HTMLElement>('.vitrine__grille');
      const grillePrecedente = precedente.querySelector<HTMLElement>('.vitrine__grille');
      const raccord = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: scene, scrub: true, invalidateOnRefresh: true,
          start: () => `top ${getComputedStyle(cadre).top}`,
          end: () => `+=${Math.round(cadre.offsetHeight * 0.1)}`,
        },
      });
      if (grillePrecedente) raccord.fromTo(grillePrecedente, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4 }, 0);
      raccord.fromTo(cadre, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 0);
      if (grille) raccord.fromTo(grille, { opacity: 0 }, { opacity: 1, duration: 0.45 }, 0.55);
    }

    // Réalisation propre au commerce.
    const etroit = ecranEtroit();
    const cadrage = etroit ? 1 : Number(camera.dataset['cadrage'] ?? 1);
    const [cx, cy] = zone(camera.dataset['centre']);
    const derive = etroit ? 0 : Number(camera.dataset['derive'] ?? 0);
    const texteADroite = scene.classList.contains('vitrine--texte-droite');

    // Plan de départ : recadrage centré sur le commerce, sans découvrir les bords.
    const depart = () => {
      const W = camera.offsetWidth;
      const H = camera.offsetHeight;
      const [px, py] = point(camera, cx / 100, cy / 100);
      return {
        x: borne(-cadrage * (px - W / 2), cadrage, W),
        y: borne(-cadrage * (py - H / 2), cadrage, H),
        derive: (derive / 100) * W,
      };
    };
    // Plan d'arrivée : la vitre remplit l'écran, poussée du côté opposé au texte.
    const arrivee = () => {
      const W = camera.offsetWidth;
      const H = camera.offsetHeight;
      if (!apercu) return { scale: cadrage * 1.12, x: depart().x, y: depart().y };
      const v = vitreEnPixels(camera, apercu);
      const cible = etroit ? 0.88 : 0.61;
      const tx = etroit ? W / 2 : (texteADroite ? 0.335 : 0.665) * W;
      const ty = etroit ? H * 0.31 : H / 2; // téléphone : la vitre au-dessus du texte
      const vx = v.x + v.l / 2;
      const vy = v.y + v.h / 2;
      // Téléphone : une vitre basse dans l'image (garage) ne peut monter à ty sans découvrir
      // le bas du plan ; on zoome juste assez pour qu'elle y parvienne, sinon elle couvre le texte.
      const monter = etroit && vy > ty ? (H - ty) / (H - vy) : 0;
      const scale = Math.min(3.4, Math.max(cadrage, (cible * W) / v.l, monter));
      return { scale, x: borne(tx - W / 2 - scale * (vx - W / 2), scale, W), y: borne(ty - H / 2 - scale * (vy - H / 2), scale, H) };
    };

    gsap.set(camera, { transformOrigin: '50% 50%' });
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      // Suivie d'une autre vitrine, la scène finit son montage juste avant le fondu enchaîné.
      scrollTrigger: { trigger: scene, start: 'top top', end: () => (suivie ? `bottom bottom+=${fondu()}` : 'bottom bottom'), scrub: 0.6, invalidateOnRefresh: true },
    });
    if (phrase) tl.fromTo(phrase, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.02);
    // 1. Allumage, pendant que la caméra glisse (dérive) vers son plan de départ.
    // La dérive part du côté où le recadrage laisse de la marge : aucun bord découvert.
    const departDerive = () => {
      const d = depart();
      const W = camera.offsetWidth;
      const versDroite = borne(d.x + d.derive, cadrage, W);
      return Math.abs(versDroite - d.x) >= d.derive * 0.5 ? versDroite : borne(d.x - d.derive, cadrage, W);
    };
    tl.fromTo(camera, { scale: cadrage, x: departDerive, y: () => depart().y },
      { scale: cadrage, x: () => depart().x, y: () => depart().y, duration: 0.45, ease: 'power1.out' }, 0);
    tl.fromTo(on, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.inOut' }, 0.1);
    if (lueur) tl.fromTo(lueur, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.12);
    // 2. Rapprochement vers la vitre.
    tl.to(camera, { scale: () => arrivee().scale, x: () => arrivee().x, y: () => arrivee().y, duration: 0.38, ease: 'power2.inOut' }, 0.5);
    // 3. Révélation du site derrière le verre.
    if (apercu) tl.fromTo(apercu, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power1.out' }, 0.64);
    tl.to({}, { duration: 0.12 }, 0.88); // le plan se pose avant la scène suivante

    // Profondeur discrète : le plan entier glisse un peu moins vite que le texte
    // (translation verticale seule ; le plan déborde du cadre pour ne jamais montrer de bord).
    if (plan) {
      const amplitude = etroit ? 12 : 28;
      tl.fromTo(plan, { y: amplitude }, { y: -amplitude, duration: tl.duration(), ease: 'none' }, 0);
    }
  }
  return () => placements.forEach((p) => ScrollTrigger.removeEventListener('refresh', p));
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
