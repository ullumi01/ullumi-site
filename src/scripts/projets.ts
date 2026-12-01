import { get, input, value } from './dom';

const deskButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.desk'));
const relayConfirm = get<HTMLButtonElement>('relay-confirm');
const relayStatus = get('relay-status');
let selectedDesk: HTMLButtonElement | null = null;
deskButtons.forEach(button => {
  if (button.disabled) return;
  button.addEventListener('click', () => {
    if (selectedDesk === button) {
      selectedDesk = null;
      button.setAttribute('aria-pressed', 'false');
      relayStatus.textContent = 'Choisissez un poste libre.';
    } else {
      selectedDesk?.setAttribute('aria-pressed', 'false');
      selectedDesk = button;
      button.setAttribute('aria-pressed', 'true');
      relayStatus.textContent = 'Poste ' + button.dataset.desk + ' sélectionné — confirmez pour réserver.';
    }
    relayConfirm.disabled = !selectedDesk;
  });
});
relayConfirm.addEventListener('click', () => {
  if (!selectedDesk) return;
  const code = selectedDesk.dataset.desk;
  const label = selectedDesk.querySelector('small');
  selectedDesk.dataset.state = 'reserve';
  selectedDesk.disabled = true;
  selectedDesk.setAttribute('aria-pressed', 'false');
  if (label) label.textContent = 'Réservé';
  relayStatus.textContent = 'Poste ' + code + ' réservé pour 10 h – 17 h · réservation simulée.';
  selectedDesk = null;
  relayConfirm.disabled = true;
});
input('interval').addEventListener('input', () => {
  const panel = input('interval').closest<HTMLElement>('.cadence');
  panel?.style.setProperty('--gap', value('interval') + 'px');
  panel?.style.setProperty('--width', String(.66 + value('interval') / 100));
});
input('spread').addEventListener('input', () => {
  const amount = value('spread');
  get('cover').setAttribute('transform', 'translate(0 ' + (-amount * .91) + ')');
  get('pages').setAttribute('transform', 'translate(0 ' + (-amount * .38) + ')');
  input('spread').closest<HTMLElement>('.physical')?.style.setProperty('--glint',amount+'%');
});
const traceItems = Array.from(document.querySelectorAll<HTMLLIElement>('.trace-list li'));
const intervalExport = get<HTMLButtonElement>('interval-export');
const intervalStatus = get('interval-status');
const traceFill = get('trace-fill');
const traceProgress = traceFill.parentElement as HTMLElement;
function updateTrace() {
  const verified = traceItems.filter(li => li.dataset.state === 'verifie').length;
  intervalStatus.textContent = verified + ' / ' + traceItems.length + ' éléments vérifiés' + (verified === traceItems.length ? ' — exportation disponible.' : ' — exportation verrouillée.');
  intervalExport.disabled = verified !== traceItems.length;
  traceFill.style.width = (verified / traceItems.length * 100) + '%';
  traceProgress.setAttribute('aria-label', verified + ' sur ' + traceItems.length + ' éléments vérifiés');
}
traceItems.forEach(li => {
  const toggle = li.querySelector<HTMLButtonElement>('.trace-toggle');
  toggle?.addEventListener('click', () => {
    li.dataset.state = 'verifie';
    toggle.textContent = 'Vérifié';
    toggle.disabled = true;
    updateTrace();
  });
});
updateTrace();
intervalExport.addEventListener('click', () => {
  const trace = traceItems.map(li => li.querySelector('p')?.textContent?.trim() ?? '');
  const blob = new Blob([JSON.stringify({projet:'Interval',verifie:new Date().toISOString(),elements:trace},null,2)],{type:'application/json'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'interval-trace.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
});

