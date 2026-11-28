import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const wcag = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

/** Fait défiler jusqu'à une fraction de la course d'une scène longue. */
async function allerDans(page: import('@playwright/test').Page, selecteur: string, fraction: number) {
  await page.evaluate(([s, f]) => {
    const el = document.querySelector<HTMLElement>(s as string)!;
    const haut = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, haut + (f as number) * (el.offsetHeight - window.innerHeight));
  }, [selecteur, fraction]);
}

test('les huit images de scène sont servies et les paires OFF/ON se superposent exactement', async ({ page, request }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  for (const nom of ['rue-01', 'aub-01', 'vit-01-off', 'vit-01-on', 'vit-02-off', 'vit-02-on', 'vit-03-off', 'vit-03-on']) {
    expect((await request.get(`/media/images/${nom}.webp`)).status(), nom).toBe(200);
  }
  for (const id of ['renovation', 'barbier', 'garage']) {
    const imgs = page.locator(`#${id} .media__img`);
    await expect(imgs).toHaveCount(2);
    await imgs.first().scrollIntoViewIfNeeded();
    const [off, on] = await imgs.evaluateAll((els) => els.map((e) => {
      const i = e as HTMLImageElement; const r = i.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height, nw: i.naturalWidth, nh: i.naturalHeight };
    }));
    expect(on, id).toEqual(off);
  }
});

test('la vitrine s’allume au défilement, sans changer de place', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/cine-pret/);
  const on = page.locator('#renovation [data-allumage]');
  await allerDans(page, '#renovation', 0.02);
  await page.waitForTimeout(1200);
  expect(Number(await on.evaluate((e) => getComputedStyle(e).opacity))).toBeLessThan(0.1);
  await allerDans(page, '#renovation', 0.85);
  await expect.poll(async () => Number(await on.evaluate((e) => getComputedStyle(e).opacity)), { timeout: 5000 }).toBeGreaterThan(0.95);
  await expect(page.locator('#renovation')).toHaveClass(/allume/);
});

test('l’aube fait passer l’en-tête au jour', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/jour/);
  await page.locator('#forfaits').scrollIntoViewIfNeeded();
  await expect(page.locator('html')).toHaveClass(/jour/);
});

test('mouvement réduit : aucune scène longue, tout le texte est visible et accessible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/(^|\s)cine(\s|$)/);
  const rue = await page.locator('[data-rue]').evaluate((e) => e.getBoundingClientRect().height);
  expect(rue).toBeLessThan(844 * 1.2);
  for (const t of ['Votre commerce mérite d’être vu.', 'Votre savoir-faire mérite une vitrine.', 'Et si on allumait votre vitrine ?']) {
    await expect(page.getByText(t)).toBeVisible();
  }
  await page.locator('#garage').scrollIntoViewIfNeeded();
  await expect(page.locator('#garage')).toHaveClass(/allume/);
  const axe = await new AxeBuilder({ page }).withTags(wcag).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);
});

test('sans JavaScript : page complète et vitrines allumées', async ({ browser }) => {
  const contexte = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 768, height: 1024 } });
  const page = await contexte.newPage();
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Votre commerce mérite d’être vu.');
  const opacites = await page.locator('[data-allumage]').evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
  expect(opacites).toEqual(['1', '1', '1']);
  await expect(page.locator('.reveal').first()).toBeVisible();
  await contexte.close();
});

test('offre : prix inchangés, aucun bouton de contact sans coordonnées réelles, diagnostic sans faux résultat', async ({ page }) => {
  await page.goto('/');
  const texte = (await page.locator('body').innerText()).replace(/\s/g, ' ');
  expect(texte).toContain('650 $');
  expect(texte).toContain('950 $');
  expect(texte).toContain('40 $ / mois');
  await expect(page.getByRole('link', { name: /Discutons de votre projet/ })).toHaveCount(0);
  await expect(page.locator('#diagnostic form, #diagnostic input')).toHaveCount(0);
  await expect(page.locator('.console__statut')).toHaveText(Array(6).fill('À venir'));
  await expect(page.getByText(/ne certifiera jamais la conformité à la Loi 25/)).toBeVisible();
  await expect(page.getByText('Concept fictif')).toHaveCount(3);
});

test('les vidéos absentes ne sont jamais demandées', async ({ page }) => {
  const demandes: string[] = [];
  page.on('request', (r) => { if (r.url().includes('/media/videos/')) demandes.push(r.url()); });
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(800);
  expect(demandes).toEqual([]);
});
