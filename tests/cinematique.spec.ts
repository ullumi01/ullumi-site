import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const vitrines = ['renovation', 'barbier', 'garage'];

async function allerDans(page: import('@playwright/test').Page, selecteur: string, fraction: number) {
  await page.evaluate(([s, f]) => {
    const el = document.querySelector<HTMLElement>(s as string)!;
    const haut = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: haut + (f as number) * Math.max(0, el.offsetHeight - innerHeight), behavior: 'instant' });
  }, [selecteur, fraction]);
}

async function avantScene(page: import('@playwright/test').Page, selecteur: string) {
  await page.evaluate((s) => {
    const el = document.querySelector<HTMLElement>(s)!;
    window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - innerHeight - 20), behavior: 'instant' });
  }, selecteur);
}

test('l’accueil conserve exactement cinq sections principales', async ({ page }) => {
  await page.goto('/');
  const sections = await page.locator('main > section').evaluateAll((els) => els.map((e) => ({ id: e.id, classe: e.className })));
  expect(sections).toHaveLength(5);
  expect(sections.map((s) => s.id || s.classe)).toEqual([
    'scene intro',
    'services',
    'realisations',
    'section heure-bleue forfaits-section',
    'section jour contact',
  ]);
  await expect(page.locator('#services')).toContainText('Web. Design. Print.');
  await expect(page.locator('#realisations')).toContainText('Trois idées en mouvement.');
  await expect(page.locator('.forfaits-section')).toContainText('650 $');
  await expect(page.locator('#contact')).toContainText('Parlons de la prochaine étape.');
});

test('la page reste compacte et sans zone vide artificielle', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const mesure = await page.evaluate(() => ({
    mots: document.body.innerText.trim().split(/\s+/).filter(Boolean).length,
    hauteur: document.body.scrollHeight,
    debordement: document.documentElement.scrollWidth - innerWidth,
    hauteurs: [...document.querySelectorAll<HTMLElement>('main > section')].map((e) => Math.round(e.getBoundingClientRect().height)),
  }));
  expect(mesure.mots).toBeLessThanOrEqual(400);
  expect(mesure.hauteur).toBeLessThanOrEqual(8500);
  expect(mesure.debordement).toBe(0);
  expect(mesure.hauteurs.every((hauteur) => hauteur > 300)).toBe(true);
  expect(mesure.hauteurs.every((hauteur) => hauteur < 4000)).toBe(true);
});

for (const [largeur, hauteur] of [[1440, 900], [390, 844]] as const) {
  test(`défilement naturel ${largeur}px : chaque écran appartient à une section`, async ({ page }) => {
    await page.setViewportSize({ width: largeur, height: hauteur });
    await page.goto('/');
    const total = await page.evaluate(() => document.body.scrollHeight);
    const ecrans: string[] = [];
    for (let y = 0; y < total; y += Math.round(hauteur * 0.55)) {
      await page.evaluate((position) => window.scrollTo({ top: position, behavior: 'instant' }), y);
      await page.waitForTimeout(120);
      ecrans.push(await page.evaluate(() => document.elementsFromPoint(innerWidth / 2, innerHeight * 0.55).map((e) => e.closest('main > section')?.className).find(Boolean) ?? 'footer'));
    }
    expect(ecrans.every(Boolean)).toBe(true);
    expect(new Set(ecrans).size).toBeGreaterThanOrEqual(4);
  });
}

test('hero et contact gardent leurs vidéos, avec une image de repli', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.intro__video[data-video]')).toHaveAttribute('data-video', /vid-01-rue/);
  await expect(page.locator('.intro__plan img')).toHaveCount(1);
  await expect(page.locator('[data-aube] video[data-defilement]')).toHaveAttribute('data-video', /vid-05-aube/);
  await expect(page.locator('[data-aube] .media__img')).toHaveCount(1);
});

test('les trois réalisations privilégient les images et leurs interactions', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('#realisations [data-vitrine]')).toHaveCount(3);
  for (const id of vitrines) {
    const vitrine = page.locator(`#${id}`);
    await expect(vitrine.locator('[data-allumage]')).toHaveCount(1);
    await expect(vitrine.locator('[data-demo-lien], [data-demo-bientot]')).toHaveCount(1);
    await allerDans(page, `#${id}`, 0.9);
    await expect.poll(() => vitrine.locator('[data-allumage]').evaluate((e) => Number(getComputedStyle(e).opacity)), { timeout: 5000 }).toBeGreaterThan(0.9);
  }
  for (const id of vitrines) {
    const direct = await page.context().newPage();
    await direct.goto(`/#${id}-demo`);
    await direct.waitForTimeout(1200);
    await expect(direct.locator(`#${id}`)).toBeInViewport();
    await expect(direct.locator(`#${id} [data-demo-lien], #${id} [data-demo-bientot]`)).toBeVisible();
    await direct.close();
  }
});

test('les vitrines restent réversibles et ne déforment pas leurs images', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  for (const id of vitrines) {
    const vitrine = page.locator(`#${id}`);
    const images = vitrine.locator('.vitrine__camera .media__img');
    await avantScene(page, `#${id}`);
    const debut: number[][] = await images.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
    await allerDans(page, `#${id}`, 0.9);
    const fin: number[][] = await images.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
    expect(fin.map((r, i) => (r[2] ?? 0) / (r[3] ?? 1) - (debut[i]?.[2] ?? 0) / (debut[i]?.[3] ?? 1)).every((ratio) => Math.abs(ratio) < 0.01)).toBe(true);
    await avantScene(page, `#${id}`);
    await expect.poll(() => vitrine.locator('[data-allumage]').evaluate((e) => Number(getComputedStyle(e).opacity)), { timeout: 5000 }).toBeLessThan(0.1);
  }
});

test('le passage nuit-jour se fait à l’entrée du contact', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/jour/);
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(page.locator('html')).toHaveClass(/jour/);
});

test('mode mouvement réduit : le contenu reste court, lisible et sans vidéo active', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  expect(await page.locator('html').evaluate((html) => html.classList.contains('cine'))).toBe(false);
  await expect(page.locator('main > section')).toHaveCount(5);
  expect(await page.evaluate(() => document.body.scrollHeight)).toBeLessThan(10000);
  expect(await page.locator('video').evaluateAll((videos) => videos.every((v) => (v as HTMLVideoElement).paused))).toBe(true);
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);
});

test('sans JavaScript : structure minimale, tarifs et réalisations restent visibles', async ({ browser }) => {
  const contexte = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await contexte.newPage();
  await page.goto('/');
  await expect(page.locator('main > section')).toHaveCount(5);
  await expect(page.locator('h1')).toHaveText('Web. Design. Print.');
  await expect(page.locator('.forfaits-section')).toContainText('950 $');
  await expect(page.locator('#realisations [data-vitrine]')).toHaveCount(3);
  await contexte.close();
});

test('offres et liens de contact conservent les informations essentielles', async ({ page }) => {
  await page.goto('/');
  const texte = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  expect(texte).toContain('650 $');
  expect(texte).toContain('950 $');
  expect(texte).toContain('40 $ / mois');
  expect(texte).toContain('Design et Print sur devis');
  await expect(page.locator('a[href="mailto:contact@ullumi.com"]')).toHaveCount(2);
});
