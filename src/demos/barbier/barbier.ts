/**
 * Maison Barber (démo) : apparitions éditoriales, visionneuse de galerie et
 * réservation SIMULÉE. Aucune requête réseau, aucune donnée conservée.
 */
const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Apparitions : le contenu est visible sans JavaScript.
if (!reduit && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('mb-anime');
  const io = new IntersectionObserver((entrees) => {
    for (const e of entrees) if (e.isIntersecting) { e.target.classList.add('mb-visible'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.mb-apparait').forEach((el) => io.observe(el));
}

// Galerie : visionneuse (élément <dialog> natif, clavier et Échap compris).
const visionneuse = document.querySelector<HTMLDialogElement>('[data-mb-visionneuse]');
if (visionneuse) {
  const boutons = [...document.querySelectorAll<HTMLButtonElement>('[data-mb-agrandir]')];
  const cadrage = visionneuse.querySelector<HTMLElement>('[data-mb-cadrage]')!;
  const legende = visionneuse.querySelector<HTMLElement>('[data-mb-legende]')!;
  let courant = 0;
  let declencheur: HTMLElement | null = null;
  const montrer = (i: number) => {
    courant = (i + boutons.length) % boutons.length;
    const bouton = boutons[courant]!;
    const source = bouton.querySelector<HTMLElement>('.mb-cadrage')!;
    cadrage.className = `${source.className} mb-cadrage--grand`;
    legende.textContent = bouton.closest('li')?.querySelector('.mb-galerie__legende')?.textContent ?? '';
  };
  boutons.forEach((b, i) => b.addEventListener('click', () => { declencheur = b; montrer(i); visionneuse.showModal(); }));
  visionneuse.querySelector('[data-mb-precedente]')?.addEventListener('click', () => montrer(courant - 1));
  visionneuse.querySelector('[data-mb-suivante]')?.addEventListener('click', () => montrer(courant + 1));
  visionneuse.querySelector('[data-mb-fermer]')?.addEventListener('click', () => visionneuse.close());
  visionneuse.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') montrer(courant + 1);
    if (e.key === 'ArrowLeft') montrer(courant - 1);
  });
  visionneuse.addEventListener('close', () => declencheur?.focus());
}

// Réservation simulée.
const form = document.querySelector<HTMLFormElement>('[data-mb-resa]');
if (form) {
  const joursZone = form.querySelector<HTMLElement>('[data-mb-jours]')!;
  const heuresZone = form.querySelector<HTMLElement>('[data-mb-heures]')!;
  const recap = form.querySelector<HTMLElement>('[data-mb-recap]')!;
  const erreur = form.querySelector<HTMLElement>('[data-mb-erreur]')!;
  const confirmer = form.querySelector<HTMLButtonElement>('[data-mb-confirmer]')!;
  const confirmation = document.querySelector<HTMLElement>('[data-mb-confirmation]')!;
  const plages = ['10 h 00', '10 h 45', '11 h 30', '13 h 00', '13 h 45', '14 h 30', '15 h 15', '16 h 00', '17 h 30', '18 h 15'];
  const formatJour = new Intl.DateTimeFormat('fr-CA', { weekday: 'short', day: 'numeric', month: 'short' });
  const formatLong = new Intl.DateTimeFormat('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' });

  // Les sept prochains jours ouverts (mardi au samedi).
  const jours: Date[] = [];
  for (let d = new Date(); jours.length < 7; d = new Date(d.getTime() + 86400000)) {
    if (d.getDay() >= 2 && d.getDay() <= 6) jours.push(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
  }
  // Créneaux « complets » simulés, toujours les mêmes pour un jour donné.
  const complet = (jour: Date, i: number) => ((jour.getDate() * 7 + i * 3) % 5) === 0;

  const soinParam = new URLSearchParams(location.search).get('soin');
  if (soinParam) {
    const radio = form.querySelector<HTMLInputElement>(`input[name="soin"][value="${CSS.escape(soinParam)}"]`);
    if (radio) radio.checked = true;
  }

  joursZone.innerHTML = '';
  jours.forEach((j, i) => {
    const label = document.createElement('label');
    label.className = 'mb-jour';
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'jour', value: String(i) });
    const texte = document.createElement('span');
    texte.textContent = formatJour.format(j);
    label.append(input, texte);
    joursZone.append(label);
  });

  const dessinerHeures = () => {
    const i = Number(new FormData(form).get('jour'));
    const jour = jours[i];
    heuresZone.innerHTML = '';
    if (!jour) { heuresZone.textContent = 'Choisissez d’abord un jour.'; return; }
    plages.forEach((h, k) => {
      const label = document.createElement('label');
      label.className = 'mb-heure';
      const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'heure', value: h, disabled: complet(jour, k) });
      const texte = document.createElement('span');
      texte.textContent = complet(jour, k) ? `${h} · complet` : h;
      label.append(input, texte);
      heuresZone.append(label);
    });
  };

  const resumer = () => {
    const d = new FormData(form);
    const soin = form.querySelector<HTMLInputElement>('input[name="soin"]:checked');
    const nomSoin = soin?.closest('label')?.querySelector('.mb-carte-choix__nom')?.textContent ?? '';
    const barbier = form.querySelector<HTMLInputElement>('input[name="barbier"]:checked')?.closest('label')?.textContent?.trim() ?? '';
    const jour = jours[Number(d.get('jour'))];
    const heure = d.get('heure');
    confirmer.disabled = !(jour && heure);
    recap.textContent = jour && heure
      ? `${nomSoin}, ${formatLong.format(jour)} à ${heure}, avec ${barbier.toLowerCase().startsWith('le premier') ? 'le premier barbier disponible' : barbier}. ${soin?.dataset['duree']} min, ${soin?.dataset['prix']} $.`
      : 'Choisissez un jour et une heure.';
  };

  form.addEventListener('change', (e) => {
    const nom = (e.target as HTMLInputElement).name;
    if (nom === 'prenom') return; // aucun changement de mise en page pendant le clic sur « Confirmer »
    if (nom === 'jour') dessinerHeures();
    resumer();
  });
  form.querySelector<HTMLInputElement>('#mb-prenom')!.addEventListener('input', () => { erreur.textContent = ''; });
  form.addEventListener('submit', (e) => e.preventDefault());
  confirmer.addEventListener('click', () => {
    const prenom = form.querySelector<HTMLInputElement>('#mb-prenom')!;
    if (!prenom.value.trim()) { erreur.textContent = 'Indiquez un prénom (fictif) pour confirmer.'; prenom.focus(); return; }
    const texte = recap.textContent ?? '';
    form.reset();
    form.hidden = true;
    confirmation.hidden = false;
    confirmation.querySelector('[data-mb-confirmation-texte]')!.textContent = texte;
    confirmation.focus();
  });
  resumer();
}
export {};
