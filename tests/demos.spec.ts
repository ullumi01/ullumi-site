import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const ORIGINE = `http://localhost:${process.env['PORT'] ?? 4701}/`;

const wcag = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
const estErreurAnalyticsLocale = (message: string) =>
  message.includes('cloudflareinsights.com/cdn-cgi/rum') || message === 'Failed to load resource: net::ERR_FAILED';
const estRequeteAnalytics = (url: string) =>
  url.startsWith('https://static.cloudflareinsights.com/beacon.min.js') || url.startsWith('https://cloudflareinsights.com/cdn-cgi/rum');
const pages = [
  '/demos/renovation/', '/demos/renovation/services/', '/demos/renovation/projets/', '/demos/renovation/soumission/',
  '/demos/barbier/', '/demos/barbier/tarifs/', '/demos/barbier/galerie/', '/demos/barbier/reservation/',
  '/demos/garage/', '/demos/garage/services/', '/demos/garage/entretien/', '/demos/garage/rendez-vous/',
];

for (const chemin of pages) {
  for (const largeur of [320, 390, 768, 1440]) {
    test(`démo ${chemin} à ${largeur} px : accessible, sans débordement ni erreur`, async ({ page }) => {
      await page.setViewportSize({ width: largeur, height: 900 });
      const erreurs: string[] = [];
      page.on('pageerror', (e) => erreurs.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error' && !estErreurAnalyticsLocale(m.text())) erreurs.push(m.text()); });
      await page.goto(chemin);
      await expect(page.locator('h1')).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(0);
      // Laisser finir les apparitions (une opacité en transition fausse le calcul du contraste).
      await page.waitForTimeout(1000);
      const axe = await new AxeBuilder({ page }).withTags(wcag).analyze();
      expect(axe.violations.map((v) => v.id)).toEqual([]);
      expect(erreurs).toEqual([]);
    });
  }
}

test('démo : identifiée comme fictive, jamais indexée, lien de retour vers ULLUMI', async ({ page }) => {
  for (const chemin of pages) {
    await page.goto(chemin);
    await expect(page.locator('.bandeau-demo')).toContainText('entreprise fictive');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    // Le retour ramène à la vitrine du commerce, démo révélée (brief V6 5.2).
    const scene = chemin.split('/')[2];
    await expect(page.locator('.bandeau-demo a')).toHaveAttribute('href', `/#${scene}-demo`);
  }
});

test('démo : la vitrine Rénovation mène à la démonstration', async ({ page }) => {
  await page.goto('/');
  const lien = page.locator('#renovation [data-demo-lien="renovation"]');
  await expect(lien).toHaveAttribute('href', '/demos/renovation/');
});

test('démo rénovation : menu mobile, estimateur et soumission simulés sans aucun envoi', async ({ page }) => {
  const envois: string[] = [];
  page.on('request', (r) => { if (!estRequeteAnalytics(r.url()) && (r.method() !== 'GET' || !r.url().startsWith(ORIGINE))) envois.push(`${r.method()} ${r.url()}`); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/demos/renovation/soumission/?type=sous-sol');

  const menu = page.locator('[data-ars-menu]');
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#ars-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#ars-menu')).toBeHidden();

  // Estimateur : le paramètre d'adresse présélectionne le type, le montant réagit.
  await expect(page.locator('input[name="type"][value="sous-sol"]')).toBeChecked();
  const montant = page.locator('[data-ars-montant]');
  const avant = await montant.textContent();
  await page.locator('#ars-superficie').fill('40');
  await expect(montant).not.toHaveText(avant ?? '');
  await expect(montant).toContainText('$');

  // Soumission en trois étapes, avec validation.
  const suivant = page.locator('[data-ars-suivant]');
  await suivant.click();
  await suivant.click();
  await expect(page.locator('[data-ars-erreur]')).toContainText('requis');
  await page.locator('#ars-description').fill('Finir le sous-sol avec un bureau.');
  await suivant.click();
  await page.locator('#ars-nom').fill('Test');
  await page.locator('#ars-courriel').fill('pas-un-courriel');
  await suivant.click();
  await expect(page.locator('[data-ars-erreur]')).toContainText('courriel');
  await page.locator('#ars-courriel').fill('test@exemple.ca');
  await suivant.click();
  await expect(page.locator('[data-ars-confirmation]')).toBeVisible();
  await expect(page.locator('[data-ars-confirmation]')).toContainText('Aucune donnée n’a été envoyée');
  expect(envois).toEqual([]);
});

test('démo rénovation sans JavaScript : contenu lisible, soumission désactivée', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto('/demos/renovation/soumission/');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.ars-nav__liste')).toBeVisible();
  await expect(page.locator('[data-ars-suivant]')).toBeDisabled();
  await ctx.close();
});

test("démo rénovation : une seule étape de la soumission visible à la fois", async ({ page }) => {
  await page.goto("/demos/renovation/soumission/");
  await expect(page.locator("[data-ars-etape]:visible")).toHaveCount(1);
  await expect(page.locator("[data-ars-confirmation]")).toBeHidden();
  await expect(page.locator("[data-ars-precedent]")).toBeHidden();
});

test('démo barbier : la vitrine mène à la démonstration', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#barbier [data-demo-lien="barbier"]')).toHaveAttribute('href', '/demos/barbier/');
});

test('démo barbier : galerie au clavier et réservation simulée sans aucun envoi', async ({ page }) => {
  const envois: string[] = [];
  page.on('request', (r) => { if (!estRequeteAnalytics(r.url()) && (r.method() !== 'GET' || !r.url().startsWith(ORIGINE))) envois.push(`${r.method()} ${r.url()}`); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/demos/barbier/galerie/');
  await page.locator('[data-mb-agrandir="0"]').click();
  const visionneuse = page.locator('[data-mb-visionneuse]');
  await expect(visionneuse).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(visionneuse.locator('[data-mb-legende]')).toContainText('Le miroir');
  await page.keyboard.press('Escape');
  await expect(visionneuse).toBeHidden();

  await page.goto('/demos/barbier/reservation/?soin=rasage');
  await expect(page.locator('input[name="soin"][value="rasage"]')).toBeChecked();
  const confirmer = page.locator('[data-mb-confirmer]');
  await expect(confirmer).toBeDisabled();
  await page.locator('.mb-jour').first().click();
  await page.locator('.mb-heure:not(:has(input:disabled))').first().click();
  await expect(page.locator('[data-mb-recap]')).toContainText('Rasage à la serviette chaude');
  await confirmer.click();
  await expect(page.locator('[data-mb-erreur]')).toContainText('prénom');
  await page.locator('#mb-prenom').fill('Test');
  await confirmer.click();
  await expect(page.locator('[data-mb-confirmation]')).toBeVisible();
  await expect(page.locator('[data-mb-confirmation]')).toContainText('Aucune donnée n’a été envoyée');
  expect(envois).toEqual([]);
});

test('démo garage : la vitrine mène à la démonstration', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#garage [data-demo-lien="garage"]')).toHaveAttribute('href', '/demos/garage/');
});

test('démo garage : planificateur et rendez-vous simulés sans aucun envoi', async ({ page }) => {
  const envois: string[] = [];
  page.on('request', (r) => { if (!estRequeteAnalytics(r.url()) && (r.method() !== 'GET' || !r.url().startsWith(ORIGINE))) envois.push(`${r.method()} ${r.url()}`); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/demos/garage/entretien/');
  const huile = page.locator('[data-id="huile"] .am-jauge__texte');
  await expect(huile).toContainText('Dans');
  const avant = await huile.textContent();
  await page.locator('#am-km').fill('63500');
  await expect(huile).not.toHaveText(avant ?? '');

  await page.goto('/demos/garage/rendez-vous/?service=freins');
  await expect(page.locator('input[name="service"][value="freins"]')).toBeChecked();
  const envoyer = page.locator('[data-am-envoyer]');
  await envoyer.click();
  await expect(page.locator('[data-am-erreur]')).toContainText('marque');
  await page.locator('#am-marque').fill('Exemple');
  await expect(page.locator('[data-am-bon="vehicule"]')).toHaveText('Exemple');
  await expect(page.locator('[data-am-bon="travaux"]')).toContainText('Freins');
  await envoyer.click();
  await expect(page.locator('[data-am-statut]')).toBeVisible();
  await expect(page.locator('[data-am-numero]')).toContainText('SIM-');
  expect(envois).toEqual([]);
});
