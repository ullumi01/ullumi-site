/**
 * Atelier Rive-Sud (démo) : menu mobile, apparitions et traits de cote,
 * estimateur et demande de soumission SIMULÉS. Aucune requête réseau :
 * aucune donnée ne quitte le navigateur.
 */
const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// La classe « js » est posée avant l'affichage par /js/demo-init.js (aucun décalage du menu).

// Menu mobile.
const bouton = document.querySelector<HTMLButtonElement>('[data-ars-menu]');
bouton?.addEventListener('click', () => {
  const ouvert = bouton.getAttribute('aria-expanded') === 'true';
  bouton.setAttribute('aria-expanded', String(!ouvert));
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && bouton?.getAttribute('aria-expanded') === 'true') {
    bouton.setAttribute('aria-expanded', 'false');
    bouton.focus();
  }
});

// Apparitions : le contenu est visible sans JavaScript ; avec, il se révèle et les cotes se tracent.
const aReveler = document.querySelectorAll<HTMLElement>('.ars-apparait');
if (!reduit && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('ars-anime');
  const io = new IntersectionObserver((entrees) => {
    for (const e of entrees) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('ars-visible');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  aReveler.forEach((el) => io.observe(el));
}

// Estimateur (montants fictifs).
interface Type { id: string; label: string; min: number; max: number }
interface Finition { id: string; label: string; facteur: number }
const estim = document.querySelector<HTMLElement>('[data-ars-estimateur]');
if (estim) {
  const types: Type[] = JSON.parse(estim.dataset['types'] ?? '[]');
  const finitions: Finition[] = JSON.parse(estim.dataset['finitions'] ?? '[]');
  const form = estim.querySelector<HTMLFormElement>('[data-ars-calcul]')!;
  const montant = estim.querySelector<HTMLElement>('[data-ars-montant]')!;
  const superficie = form.querySelector<HTMLInputElement>('input[name="superficie"]')!;
  const sortie = form.querySelector<HTMLOutputElement>('output')!;
  const argent = (n: number) => `${(Math.round(n / 500) * 500).toLocaleString('fr-CA')} $`;
  const parametre = new URLSearchParams(location.search).get('type');
  if (parametre) {
    const radio = form.querySelector<HTMLInputElement>(`input[name="type"][value="${CSS.escape(parametre)}"]`);
    if (radio) radio.checked = true;
  }
  const calculer = () => {
    const donnees = new FormData(form);
    const t = types.find((x) => x.id === donnees.get('type'));
    const f = finitions.find((x) => x.id === donnees.get('finition'));
    const m2 = Number(superficie.value);
    sortie.value = `${m2} m²`;
    if (!t || !f) return;
    montant.textContent = `${argent(t.min * m2 * f.facteur)} à ${argent(t.max * m2 * f.facteur)}`;
  };
  form.addEventListener('input', calculer);
  form.addEventListener('submit', (e) => e.preventDefault());
  calculer();
}

// Demande de soumission en trois étapes (simulation).
const demande = document.querySelector<HTMLFormElement>('[data-ars-demande]');
if (demande) {
  const etapes = [...demande.querySelectorAll<HTMLFieldSetElement>('[data-ars-etape]')];
  const indices = [...demande.querySelectorAll<HTMLElement>('[data-ars-indice]')];
  const precedent = demande.querySelector<HTMLButtonElement>('[data-ars-precedent]')!;
  const suivant = demande.querySelector<HTMLButtonElement>('[data-ars-suivant]')!;
  const erreur = demande.querySelector<HTMLElement>('[data-ars-erreur]')!;
  const confirmation = demande.querySelector<HTMLElement>('[data-ars-confirmation]')!;
  let courante = 0;

  const afficher = () => {
    etapes.forEach((f, i) => { f.hidden = i !== courante; });
    indices.forEach((li, i) => { if (i === courante) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    precedent.hidden = courante === 0;
    suivant.textContent = courante === etapes.length - 1 ? 'Envoyer (simulation)' : 'Suivant';
    erreur.textContent = '';
  };
  const valide = () => {
    const champs = [...etapes[courante]!.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')];
    const invalide = champs.find((c) => !c.checkValidity());
    if (!invalide) return true;
    erreur.textContent = invalide.type === 'email' ? 'Indiquez un courriel valide (fictif).' : 'Ce champ est requis pour continuer.';
    invalide.focus();
    return false;
  };

  precedent.disabled = false;
  suivant.disabled = false;
  precedent.addEventListener('click', () => { courante = Math.max(0, courante - 1); afficher(); etapes[courante]?.querySelector<HTMLElement>('input, textarea, select')?.focus(); });
  suivant.addEventListener('click', () => {
    if (!valide()) return;
    if (courante < etapes.length - 1) {
      courante += 1;
      afficher();
      etapes[courante]?.querySelector<HTMLElement>('input, textarea, select')?.focus();
      return;
    }
    // Fin de la simulation : on efface tout, rien n'est envoyé.
    demande.reset();
    etapes.forEach((f) => { f.hidden = true; });
    precedent.hidden = true;
    suivant.hidden = true;
    confirmation.hidden = false;
    confirmation.focus();
  });
  demande.addEventListener('submit', (e) => e.preventDefault());
  afficher();
}
export {};
