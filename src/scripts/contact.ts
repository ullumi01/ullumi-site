// Mode courriel : tant qu'aucun service d'envoi n'est validé, le formulaire prépare un courriel
// et ne prétend jamais avoir transmis quoi que ce soit.
const form = document.getElementById('contact-form') as HTMLFormElement | null;
if (form) {
  const errors = document.getElementById('form-errors') as HTMLElement;
  const status = document.getElementById('form-status') as HTMLElement;
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

  // Préremplissage depuis les liens « Choisir Essentiel », « Discuter d'un projet pilote »…
  const params = new URLSearchParams(location.search);
  const service = params.get('service');
  if (service && [...(field('service') as HTMLSelectElement).options].some(o => o.value === service)) field('service').value = service;
  const forfait = params.get('forfait');
  if (forfait && /^[\p{L} ]{1,30}$/u.test(forfait)) field('description').value = `Forfait ${forfait} : `;

  const labels: Record<string, string> = { nom: 'Nom', entreprise: 'Entreprise', courriel: 'Courriel', telephone: 'Téléphone', service: 'Service', description: 'Projet', budget: 'Budget', echeance: 'Échéance' };

  form.addEventListener('submit', event => {
    event.preventDefault();
    status.textContent = '';
    if (field('website').value.trim()) {
      status.textContent = 'La demande n’a pas été préparée.';
      return;
    }
    const invalid = [...form.elements].filter((el): el is HTMLInputElement => 'validity' in el && !(el as HTMLInputElement).validity.valid);
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    if (invalid.length) {
      invalid.forEach(el => el.setAttribute('aria-invalid', 'true'));
      errors.hidden = false;
      errors.innerHTML = '';
      const title = document.createElement('p');
      title.textContent = invalid.length === 1 ? 'Un champ est à corriger :' : invalid.length + ' champs sont à corriger :';
      const list = document.createElement('ul');
      for (const el of invalid) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = '#' + el.id;
        link.textContent = (labels[el.name] ?? el.name) + ' — ' + el.validationMessage;
        item.append(link);
        list.append(item);
      }
      errors.append(title, list);
      errors.focus();
      return;
    }
    errors.hidden = true;
    const lines = Object.keys(labels)
      .map(name => [labels[name], field(name).value.trim()] as const)
      .filter(([, v]) => v)
      .map(([k, v]) => k + ' : ' + v);
    const subject = 'Demande de projet — ' + (field('entreprise').value.trim() || field('nom').value.trim());
    location.href = 'mailto:contact@ullumi.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
    status.textContent = 'Votre logiciel de courriel devrait s’ouvrir avec le message prêt. Il n’est envoyé que lorsque vous cliquez sur Envoyer. Si rien ne s’ouvre, écrivez à contact@ullumi.com.';
  });
}
