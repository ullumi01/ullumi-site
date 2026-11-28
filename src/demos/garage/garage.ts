/**
 * Atelier Mécanique 132 (démo) : apparitions, planificateur d'entretien
 * et rendez-vous SIMULÉ avec bon de travail en direct. Aucun envoi.
 */
export {};
const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduit && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('am-anime');
  const io = new IntersectionObserver((entrees) => {
    for (const e of entrees) if (e.isIntersecting) { e.target.classList.add('am-visible'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.am-apparait').forEach((el) => io.observe(el));
}

// Planificateur : niveau de chaque jauge = part de l'intervalle déjà parcourue.
interface Intervalle { id: string; nom: string; km: number; mois: number }
const planif = document.querySelector<HTMLFormElement>('[data-am-planif]');
if (planif) {
  const intervalles: Intervalle[] = JSON.parse(planif.dataset['intervalles'] ?? '[]');
  const jauges = document.querySelector<HTMLElement>('[data-am-jauges]')!;
  const nombre = (n: number) => Math.round(n).toLocaleString('fr-CA');
  const calculer = () => {
    const km = Math.max(0, Number((planif.elements.namedItem('km') as HTMLInputElement).value) || 0);
    const parAn = Number((planif.elements.namedItem('annee') as HTMLSelectElement).value);
    for (const it of intervalles) {
      const li = jauges.querySelector<HTMLElement>(`[data-id="${it.id}"]`);
      if (!li) continue;
      const parcouru = km % it.km;
      const reste = it.km - parcouru;
      const mois = Math.min(it.mois, Math.max(0, Math.round((reste / parAn) * 12)));
      const niveau = li.querySelector<HTMLElement>('.am-jauge__niveau')!;
      niveau.style.transform = `scaleX(${(parcouru / it.km).toFixed(3)})`;
      li.classList.toggle('am-jauge--bientot', reste <= it.km * 0.15);
      li.querySelector('.am-jauge__texte')!.textContent = `Dans ${nombre(reste)} km · environ ${mois} mois`;
    }
  };
  planif.addEventListener('input', calculer);
  planif.addEventListener('submit', (e) => e.preventDefault());
  calculer();
}

// Rendez-vous simulé.
const rdv = document.querySelector<HTMLFormElement>('[data-am-rdv]');
if (rdv) {
  const jours = rdv.querySelector<HTMLSelectElement>('[data-am-jours]')!;
  const envoyer = rdv.querySelector<HTMLButtonElement>('[data-am-envoyer]')!;
  const erreur = rdv.querySelector<HTMLElement>('[data-am-erreur]')!;
  const bon = (cle: string) => document.querySelector<HTMLElement>(`[data-am-bon="${cle}"]`)!;
  const statut = document.querySelector<HTMLElement>('[data-am-statut]')!;
  const numero = document.querySelector<HTMLElement>('[data-am-numero]')!;
  const format = new Intl.DateTimeFormat('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' });

  jours.innerHTML = '';
  for (let d = new Date(), n = 0; n < 8; d = new Date(d.getTime() + 86400000)) {
    if (d.getDay() === 0) continue;
    const option = document.createElement('option');
    option.value = d.toISOString().slice(0, 10);
    option.textContent = format.format(d);
    jours.append(option);
    n += 1;
  }
  const service = new URLSearchParams(location.search).get('service');
  if (service) {
    const c = rdv.querySelector<HTMLInputElement>(`input[name="service"][value="${CSS.escape(service)}"]`);
    if (c) c.checked = true;
  }

  const mettreAJour = () => {
    const d = new FormData(rdv);
    const vehicule = [d.get('marque'), d.get('modele'), d.get('annee')].filter(Boolean).join(' ');
    const travaux = [...rdv.querySelectorAll<HTMLInputElement>('input[name="service"]:checked')].map((c) => c.dataset['nom']);
    bon('vehicule').textContent = vehicule || '—';
    bon('travaux').textContent = travaux.length ? travaux.join(', ') : '—';
    bon('moment').textContent = `${jours.selectedOptions[0]?.textContent ?? ''}, ${d.get('heure')}`;
    bon('attente').textContent = String(d.get('attente') ?? '—');
    envoyer.disabled = false;
  };
  rdv.addEventListener('input', mettreAJour);
  rdv.addEventListener('change', mettreAJour);
  rdv.addEventListener('submit', (e) => e.preventDefault());
  envoyer.addEventListener('click', () => {
    const marque = rdv.querySelector<HTMLInputElement>('#am-marque')!;
    if (!marque.value.trim()) { erreur.textContent = 'Indiquez au moins la marque du véhicule.'; marque.focus(); return; }
    if (!rdv.querySelector('input[name="service"]:checked')) { erreur.textContent = 'Choisissez au moins un travail.'; rdv.querySelector<HTMLInputElement>('input[name="service"]')!.focus(); return; }
    erreur.textContent = '';
    numero.textContent = `N° SIM-${String(Math.floor(Math.random() * 9000) + 1000)}`;
    rdv.reset();
    rdv.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLButtonElement>('input, select, button').forEach((c) => { c.disabled = true; });
    statut.hidden = false;
    statut.focus();
  });
  mettreAJour();
  envoyer.disabled = false;
}
