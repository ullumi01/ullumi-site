// Creative Engine « Découpe » : le visiteur trace des lignes sur l'affiche ; chaque zone
// recouverte par un nombre impair de demi-plans montre l'autre face de la matière.
type Cut = [number, number, number, number]; // x1,y1,x2,y2 en fractions de la largeur/hauteur
type Tone = 'ink' | 'paper' | 'foil';
type Fmt = 'square' | 'portrait' | 'story';
interface State { title: string; tone: Tone; format: Fmt; ecart: number; seed: number; cuts: Cut[] }
type Pt = [number, number];

const W = 1200;
const HEIGHTS: Record<Fmt, number> = { square: 1200, portrait: 1500, story: 2133 };
const MAX_CUTS = 8;
const FACES = {
  ink:   { a: { bg: '#231817', ring: '#fa654d', accent: '#ffd7a5', title: '#ffd7a5' }, b: { bg: '#fa654d', ring: '#231817', title: '#231817' } },
  paper: { a: { bg: '#ded0b6', ring: '#5b392b', accent: '#a44932', title: '#3d211a' }, b: { bg: '#3d211a', ring: '#ded0b6', title: '#fff3da' } },
  foil:  { a: { bg: '#222731', ring: '#b7c2c8', accent: '#f3e4c5', title: '#f3e4c5' }, b: { bg: '#b7c2c8', ring: '#222731', title: '#222731' } },
} as const;
const DEFAULT: State = { title: 'LUMIÈRE DÉCOUPÉE', tone: 'ink', format: 'square', ecart: 36, seed: 1, cuts: [[0.73, 0, 0.43, 1]] };

import { get } from './dom';
const art = get<HTMLCanvasElement>('art');
const ctx = art.getContext('2d');
const titleInput = get<HTMLInputElement>('title-input');
const toneSelect = get<HTMLSelectElement>('tone');
const formatSelect = get<HTMLSelectElement>('format');
const ecartInput = get<HTMLInputElement>('ecart');
const status = get('export-status');
let state: State = structuredClone(DEFAULT);
let drag: { start: Pt; now: Pt } | null = null;

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const code = (seed: number) => 'LD-' + seed.toString(36).toUpperCase().padStart(4, '0');

function variation(seed: number): Pick<State, 'cuts' | 'ecart' | 'seed'> {
  const r = rng(seed);
  const cuts: Cut[] = [];
  for (let i = 0, n = 2 + Math.floor(r() * 3); i < n; i++) {
    if (r() < 0.25) { const y = 0.2 + 0.6 * r(), t = (r() - 0.5) * 0.3; cuts.push([0, y + t, 1, y - t]); }
    else { const x = 0.12 + 0.76 * r(), t = (r() - 0.5) * 0.6; cuts.push([x + t / 2, 0, x - t / 2, 1]); }
  }
  return { cuts, ecart: 16 + Math.round(r() * 70), seed };
}

// L'URL est une entrée non fiable : tout est borné avant usage.
function parse(hash: string): State | null {
  if (!hash.startsWith('#engine=')) return null;
  try {
    const raw = JSON.parse(decodeURIComponent(hash.slice(8)));
    const num = (v: unknown, lo: number, hi: number, d: number) => typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
    const cuts = Array.isArray(raw.cuts) ? raw.cuts.slice(0, MAX_CUTS)
      .filter((c: unknown) => Array.isArray(c) && c.length === 4)
      .map((c: unknown[]) => c.map(v => num(v, -1, 2, 0.5)) as Cut) : DEFAULT.cuts;
    return {
      title: typeof raw.title === 'string' ? raw.title.slice(0, 80) : DEFAULT.title,
      tone: Object.hasOwn(FACES, raw.tone) ? raw.tone : 'ink',
      format: Object.hasOwn(HEIGHTS, raw.format) ? raw.format : 'square',
      ecart: Math.round(num(raw.ecart, 0, 120, DEFAULT.ecart)),
      seed: Math.round(num(raw.seed, 1, 2 ** 31 - 1, 1)),
      cuts,
    };
  } catch { return null; }
}

function titleLines(c: CanvasRenderingContext2D, title: string, width: number) {
  for (let size = 164; size >= 54; size -= 5) {
    c.font = '800 ' + size + 'px Manrope, sans-serif';
    const lines: string[] = [];
    let line = '';
    for (const token of title.split(/\s+/)) {
      if (c.measureText(token).width > width) {
        if (line) lines.push(line);
        line = '';
        for (const char of token) {
          if (c.measureText(line + char).width > width && line) { lines.push(line); line = ''; }
          line += char;
        }
      } else {
        const next = line ? line + ' ' + token : token;
        if (c.measureText(next).width > width) { lines.push(line); line = token; } else line = next;
      }
    }
    if (line) lines.push(line);
    if (lines.length <= 3) return { size, lines };
  }
  return { size: 54, lines: [title] };
}

// Tout le dessin passe par cette description, partagée par le Canvas et le SVG.
function layout(s: State, measure: CanvasRenderingContext2D) {
  const H = HEIGHTS[s.format];
  const r = rng(s.seed * 7919);
  const cx = W * (0.38 + 0.3 * r()), cy = H * (0.4 + 0.1 * r()), spin = (r() - 0.5) * 0.6;
  const rings = Array.from({ length: 30 }, (_, l) => {
    const radius = 255 + 32 * Math.sin(l * 0.23);
    return { x: cx + Math.sin(l * 0.15) * 45, y: cy + l * 8 - 135, rot: l * 0.048 + spin, rw: radius, rh: radius * 0.46, hi: l % 5 === 0 };
  });
  const title = (s.title.trim() || DEFAULT.title).toLocaleUpperCase('fr-CA');
  const { size, lines } = titleLines(measure, title, 1056);
  const text = lines.map((line, i) => ({ line, y: H - 92 - (lines.length - 1 - i) * size * 0.91 }));
  const segs = s.cuts.map(([a, b, c, d]) => [[a * W, b * H], [c * W, d * H]] as [Pt, Pt])
    .filter(([p, q]) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 1);
  const polys = segs.map(([p, q]) => halfPlane(p, q, H));
  let shift: Pt = [0, 0];
  if (segs[0]) {
    const [[x1, y1], [x2, y2]] = segs[0], len = Math.hypot(x2 - x1, y2 - y1);
    shift = [(-(y2 - y1) / len) * s.ecart, ((x2 - x1) / len) * s.ecart];
  }
  return { H, rings, size, text, segs, polys, shift, label: 'ULLUMI / ATELIER D’AFFICHE', code: code(s.seed) };
}

// Rectangle de l'affiche coupé par le demi-plan gauche de p→q (Sutherland–Hodgman, une arête).
function halfPlane(p: Pt, q: Pt, H: number): Pt[] {
  const side = ([x, y]: Pt) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  const rect: Pt[] = [[0, 0], [W, 0], [W, H], [0, H]];
  const out: Pt[] = [];
  rect.forEach((a, i) => {
    const b = rect[(i + 1) % 4]!, sa = side(a), sb = side(b);
    if (sa >= 0) out.push(a);
    if ((sa >= 0) !== (sb >= 0)) { const t = sa / (sa - sb); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); }
  });
  return out;
}
const far = ([p, q]: [Pt, Pt]): [Pt, Pt] => { const dx = q[0] - p[0], dy = q[1] - p[1]; return [[p[0] - dx * 20, p[1] - dy * 20], [q[0] + dx * 20, q[1] + dy * 20]]; };

function render(c: CanvasRenderingContext2D, s: State) {
  const L = layout(s, c);
  const f = FACES[s.tone];
  const face = (side: 'a' | 'b') => {
    const v = f[side];
    c.fillStyle = v.bg;
    c.fillRect(-200, -200, W + 400, L.H + 400);
    for (let y = 0; y < L.H; y += s.tone === 'foil' ? 3 : 7) {
      c.fillStyle = 'rgba(255,255,255,' + (0.016 + 0.025 * (1 + Math.sin(y * 19.13))) + ')';
      c.fillRect(0, y, W, s.tone === 'paper' ? 2 : 1);
    }
    c.lineWidth = side === 'a' ? 8 : 5;
    for (const g of L.rings) {
      c.save(); c.translate(g.x, g.y); c.rotate(g.rot);
      c.strokeStyle = side === 'a' && g.hi ? f.a.accent : v.ring;
      c.beginPath(); c.roundRect(-g.rw, -g.rh, g.rw * 2, g.rh * 2, 94); c.stroke(); c.restore();
    }
    c.fillStyle = v.title;
    c.font = '700 29px monospace';
    c.fillText(L.label, 72, 92);
    c.textAlign = 'right'; c.fillText(L.code, W - 72, 92); c.textAlign = 'left';
    c.font = '800 ' + L.size + 'px Manrope, sans-serif';
    for (const t of L.text) c.fillText(t.line, 72, t.y, 1056);
  };
  face('a');
  if (L.polys.length) {
    c.save();
    c.beginPath();
    for (const poly of L.polys) poly.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.clip('evenodd');
    c.translate(...L.shift);
    face('b');
    c.restore();
    c.strokeStyle = f.a.accent; c.lineWidth = 4;
    for (const seg of L.segs) { const [p, q] = far(seg); c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); }
  }
}

const esc = (t: string) => t.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!);
const n = (v: number) => +v.toFixed(2);

function toSVG(s: State) {
  const L = layout(s, ctx!);
  const f = FACES[s.tone];
  const face = (side: 'a' | 'b') => {
    const v = f[side];
    const rings = L.rings.map(g => `<rect x="${n(-g.rw)}" y="${n(-g.rh)}" width="${n(g.rw * 2)}" height="${n(g.rh * 2)}" rx="94" stroke="${side === 'a' && g.hi ? f.a.accent : v.ring}" transform="translate(${n(g.x)} ${n(g.y)}) rotate(${n(g.rot * 180 / Math.PI)})"/>`).join('');
    const text = L.text.map(t => `<text x="72" y="${n(t.y)}" font-size="${L.size}" font-weight="800">${esc(t.line)}</text>`).join('');
    return `<rect x="-200" y="-200" width="${W + 400}" height="${L.H + 400}" fill="${v.bg}"/><g fill="none" stroke-width="${side === 'a' ? 8 : 5}">${rings}</g>`
      + `<g fill="${v.title}" font-family="Manrope, sans-serif"><text x="72" y="92" font-family="monospace" font-size="29" font-weight="700">${esc(L.label)}</text><text x="${W - 72}" y="92" text-anchor="end" font-family="monospace" font-size="29" font-weight="700">${L.code}</text>${text}</g>`;
  };
  const clip = L.polys.map(p => 'M' + p.map(([x, y]) => n(x) + ' ' + n(y)).join('L') + 'Z').join('');
  const seams = L.segs.map(seg => { const [p, q] = far(seg); return `<line x1="${n(p[0])}" y1="${n(p[1])}" x2="${n(q[0])}" y2="${n(q[1])}"/>`; }).join('');
  const b = L.polys.length ? `<clipPath id="cut"><path clip-rule="evenodd" d="${clip}"/></clipPath><g clip-path="url(#cut)"><g transform="translate(${n(L.shift[0])} ${n(L.shift[1])})">${face('b')}</g></g><g stroke="${f.a.accent}" stroke-width="4">${seams}</g>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${L.H}" viewBox="0 0 ${W} ${L.H}"><title>${esc(s.title || DEFAULT.title)} — ULLUMI ${L.code}</title><defs><clipPath id="page"><rect width="${W}" height="${L.H}"/></clipPath></defs><g clip-path="url(#page)">${face('a')}${b}</g></svg>`;
}

function draw() {
  if (!ctx) return;
  const H = HEIGHTS[state.format];
  if (art.height !== H) art.height = H;
  render(ctx, state);
  if (drag) {
    ctx.save(); ctx.setLineDash([18, 12]); ctx.lineWidth = 4; ctx.strokeStyle = FACES[state.tone].a.accent;
    ctx.beginPath(); ctx.moveTo(...drag.start); ctx.lineTo(...drag.now); ctx.stroke(); ctx.restore();
  }
}

function commit(message = '') {
  history.replaceState(null, '', '#engine=' + encodeURIComponent(JSON.stringify(state)));
  status.textContent = message;
  draw();
}

function sync() {
  titleInput.value = state.title; toneSelect.value = state.tone; formatSelect.value = state.format; ecartInput.value = String(state.ecart);
}

const count = () => state.cuts.length + (state.cuts.length > 1 ? ' découpes' : ' découpe');
function addCut(cut: Cut) {
  const full = state.cuts.length >= MAX_CUTS;
  state.cuts = [...state.cuts, cut].slice(-MAX_CUTS);
  commit(count() + ' · ' + code(state.seed) + (full ? ' · 8 au maximum, la plus ancienne est retirée' : ''));
}

// Borné à l'affiche : sinon le lien partagé (borné à la lecture) ne rejouerait pas la même découpe.
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
function point(e: PointerEvent): Pt {
  const box = art.getBoundingClientRect();
  return [clamp01((e.clientX - box.left) / box.width) * W, clamp01((e.clientY - box.top) / box.height) * art.height];
}
art.addEventListener('pointerdown', e => { drag = { start: point(e), now: point(e) }; art.setPointerCapture(e.pointerId); });
art.addEventListener('pointermove', e => { if (drag) { drag.now = point(e); requestAnimationFrame(draw); } });
art.addEventListener('pointercancel', () => { drag = null; draw(); });
art.addEventListener('pointerup', e => {
  if (!drag) return;
  const { start } = drag, end = point(e), H = art.height;
  drag = null;
  // Un simple toucher pose une découpe presque verticale à cet endroit.
  if (Math.hypot(end[0] - start[0], end[1] - start[1]) < 24) addCut([start[0] / W + 0.08, 0, start[0] / W - 0.08, 1]);
  else addCut([start[0] / W, start[1] / H, end[0] / W, end[1] / H]);
});

art.addEventListener('keydown', e => {
  const last = state.cuts.at(-1);
  const step = e.shiftKey ? 0.05 : 0.01;
  const move = (dx: number, tilt: number) => {
    if (!last) return;
    state.cuts = [...state.cuts.slice(0, -1), [last[0] + dx + tilt, last[1], last[2] + dx - tilt, last[3]].map(v => Math.min(2, Math.max(-1, v))) as Cut];
    commit(count());
  };
  if (e.key === 'Enter' || e.key === ' ') addCut([0.58, 0, 0.42, 1]);
  else if (e.key === 'ArrowLeft') move(-step, 0);
  else if (e.key === 'ArrowRight') move(step, 0);
  else if (e.key === 'ArrowUp') move(0, step);
  else if (e.key === 'ArrowDown') move(0, -step);
  else if (e.key === 'Backspace' || e.key === 'Delete') { state.cuts = state.cuts.slice(0, -1); commit(count()); }
  else return;
  e.preventDefault();
});

titleInput.addEventListener('input', () => { state.title = titleInput.value.slice(0, 80); commit(); });
toneSelect.addEventListener('input', () => { state.tone = toneSelect.value as Tone; commit(); });
formatSelect.addEventListener('input', () => { state.format = formatSelect.value as Fmt; commit(); });
ecartInput.addEventListener('input', () => { state.ecart = Number(ecartInput.value); commit(); });
get('variation').addEventListener('click', () => {
  Object.assign(state, variation(1 + Math.floor(Math.random() * 2 ** 30)));
  sync(); commit('Variation ' + code(state.seed) + ' · ' + count());
});
get('undo').addEventListener('click', () => { state.cuts = state.cuts.slice(0, -1); commit(count()); });
get('reset').addEventListener('click', () => { state = structuredClone(DEFAULT); sync(); commit('Composition réinitialisée.'); });

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
const fileName = () => 'ullumi-' + code(state.seed).toLowerCase() + '-' + state.format;
get('export').addEventListener('click', () => {
  const H = HEIGHTS[state.format];
  const hd = document.createElement('canvas');
  hd.width = W * 2; hd.height = H * 2;
  const c = hd.getContext('2d');
  if (!c) { status.textContent = 'Le rendu Canvas est indisponible.'; return; }
  c.scale(2, 2);
  render(c, state);
  const name = fileName() + '.png';
  hd.toBlob(blob => {
    if (!blob) { status.textContent = 'Le fichier PNG n’a pas pu être créé.'; return; }
    download(blob, name);
    status.textContent = 'PNG haute résolution · ' + hd.width + ' × ' + hd.height + ' px.';
  }, 'image/png');
});
get('export-svg').addEventListener('click', () => {
  if (!ctx) { status.textContent = 'Le rendu Canvas est indisponible.'; return; }
  download(new Blob([toSVG(state)], { type: 'image/svg+xml' }), fileName() + '.svg');
  status.textContent = 'SVG vectoriel préparé (texte en Manrope, sans grain de matière).';
});

const fromUrl = parse(location.hash);
if (fromUrl) { state = fromUrl; sync(); requestAnimationFrame(() => get('engine').scrollIntoView()); }
const observer = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) { draw(); document.fonts.ready.then(draw); observer.disconnect(); }
}, { rootMargin: '150px' });
observer.observe(get('engine'));
