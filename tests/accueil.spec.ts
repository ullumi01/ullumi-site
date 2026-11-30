import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const ORIGINE = `http://localhost:${process.env['PORT'] ?? 4701}/`;

const largeurs = [320, 390, 768, 1024, 1440, 1920];
const pages = ['/', '/confidentialite'];
const estErreurAnalyticsLocale = (message: string) =>
  message.includes('cloudflareinsights.com/cdn-cgi/rum') || message === 'Failed to load resource: net::ERR_FAILED';

for (const chemin of pages) {
  for (const largeur of largeurs) {
    test(`${chemin} à ${largeur} px : pas de débordement ni d'erreur d'accessibilité`, async ({ page }) => {
      await page.setViewportSize({ width: largeur, height: 900 });
      const erreurs: string[] = [];
      page.on('pageerror', (e) => erreurs.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error' && !estErreurAnalyticsLocale(m.text())) erreurs.push(m.text()); });
      await page.goto(chemin);
      await expect(page.locator('h1')).toHaveCount(1);
      const debordement = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(debordement).toBe(0);
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(axe.violations.map((v) => v.id)).toEqual([]);
      expect(erreurs).toEqual([]);
    });
  }
}

test('chaque ancre interne mène à une section existante', async ({ page }) => {
  await page.goto('/');
  const manquantes = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]')]
      .map((a) => new URL(a.href))
      .filter((u) => u.pathname === '/' && u.hash.length > 1 && !document.getElementById(u.hash.slice(1)))
      .map((u) => u.hash),
  );
  expect(manquantes).toEqual([]);
});

test('aucun lien vers une page inexistante', async ({ page, request }) => {
  await page.goto('/');
  const liens = await page.evaluate(() =>
    [...new Set([...document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]')].map((a) => a.getAttribute('href')!.split('#')[0] || '/'))],
  );
  for (const lien of liens) {
    const r = await request.get(lien);
    expect(r.status(), lien).toBe(200);
  }
});

test('la maquette interne n’est pas publiée', async ({ request }) => {
  const reponse = await request.get('/maquette-refonte/');
  expect(reponse.status()).toBe(404);
});

test('le menu mobile s’ouvre et se referme après un clic', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.locator('[data-menu]');
  await menu.locator('summary').click();
  await expect(menu).toHaveAttribute('open', '');
  await menu.getByRole('link', { name: 'Forfaits' }).click();
  await expect(menu).not.toHaveAttribute('open', '');
  await expect(page).toHaveURL(/#forfaits$/);
});

test('aucun script ni style en ligne (compatible avec la CSP)', async ({ browser }) => {
  // On examine le HTML servi (sans JavaScript) : les styles que GSAP pose ensuite
  // passent par le CSSOM, que la CSP « style-src 'self' » autorise.
  const contexte = await browser.newContext({ javaScriptEnabled: false });
  const page = await contexte.newPage();
  for (const chemin of ['/', '/confidentialite']) {
    await page.goto(chemin);
    const enLigne = await page.evaluate(() => ({
      scripts: [...document.scripts].filter((s) => !s.src && s.type !== 'application/ld+json').length,
      styles: document.querySelectorAll('style, [style]').length,
    }));
    expect(enLigne, chemin).toEqual({ scripts: 0, styles: 0 });
  }
  await contexte.close();
});

test('aucune violation de la CSP pendant tout le parcours animé', async ({ page }) => {
  const violations: string[] = [];
  page.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) violations.push(m.text()); });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const hauteur = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < hauteur; y += 700) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(60);
  }
  expect(violations).toEqual([]);
});

test('les éléments SEO essentiels sont présents', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Web, design et print.*Longueuil/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{80,}/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://ullumi.com/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr-CA');
});

test('le sitemap ne publie que les pages canoniques indexables', async ({ request }) => {
  const index = await request.get('/sitemap-index.xml');
  expect(index.status()).toBe(200);
  expect(await index.text()).toContain('sitemap-0.xml');

  const sitemap = await request.get('/sitemap-0.xml');
  expect(sitemap.status()).toBe(200);
  const urls = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]!);
  expect(urls).toEqual(expect.arrayContaining(['https://ullumi.com/', 'https://ullumi.com/confidentialite/']));
  expect(urls).toHaveLength(2);
  expect(urls.some((url) => url.includes('/demos/'))).toBe(false);
});

test('Cloudflare Web Analytics est injecté une seule fois', async ({ page }) => {
  for (const chemin of ['/', '/confidentialite', '/demos/renovation/']) {
    await page.goto(chemin);
    await expect(page.locator('script[src="https://static.cloudflareinsights.com/beacon.min.js"]'), chemin).toHaveCount(1);
    await expect(page.locator('script[data-cf-beacon]'), chemin).toHaveCount(1);
  }
});

test("identité Lucarne II : logos officiels, favicon, icônes et image de partage", async ({ page, request }) => {
  const equerre = "M0 14H13V39H38V52H0Z";
  for (const chemin of ["/", "/confidentialite"]) {
    await page.goto(chemin);
    // En-tête : logo horizontal (symbole + logotype), au-dessus de la taille minimale de 110 px.
    const entete = page.locator(".header__brand svg.logo--horizontal:visible");
    await expect(entete).toHaveCount(1);
    expect(await entete.locator(`path[d="${equerre}"]`).count()).toBe(1);
    expect(await entete.locator("circle").getAttribute("fill")).toBe("#F4B860");
    expect((await entete.boundingBox())!.width).toBeGreaterThanOrEqual(110);
    // Pied de page : version verticale inversée, au-dessus de 72 px.
    const pied = page.locator("footer svg.logo--vertical");
    expect((await pied.boundingBox())!.width).toBeGreaterThanOrEqual(72);
  }
  // Intro : le logo officiel, jamais « ULLUMI » recomposé en texte.
  await page.goto("/");
  await expect(page.locator(".intro svg.logo--vertical")).toHaveCount(1);
  expect(await page.locator(".intro").evaluate((e) => /ULLUMI/.test(e.textContent ?? ""))).toBe(false);
  // Fichiers dérivés.
  expect(await (await request.get("/favicon.svg")).text()).toContain("M4 0H16V12H12V4H4Z");
  for (const f of ["/apple-touch-icon.png", "/brand/lucarne-ii/icone-app-512.png", "/brand/lucarne-ii/ullumi-partage.png"]) {
    expect((await request.get(f)).status(), f).toBe(200);
  }
  await expect(page.locator("meta[property=\"og:image\"]")).toHaveAttribute("content", /lucarne-ii\/ullumi-partage\.png$/);
});

// V6 S03 : ouverture plein écran. Promesse et appels à l'action dès le premier écran,
// avec ou sans JavaScript, aux six résolutions du brief.
for (const [l, h] of [[360, 800], [390, 844], [430, 932], [768, 1024], [1440, 900], [1920, 1080]] as const) {
  for (const js of [true, false]) {
    test(`premier écran ${l}×${h}${js ? '' : ' sans JavaScript'} : promesse et deux appels à l'action visibles sans défiler`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: l, height: h }, javaScriptEnabled: js });
      const page = await ctx.newPage();
      await page.goto(ORIGINE);
      await page.waitForTimeout(js ? 1800 : 300);
      for (const sel of ['h1', '.intro__actions a[href="#contact"]', '.intro__actions a[href="#services"]']) {
        const box = (await page.locator(sel).boundingBox())!;
        expect(box.y, sel).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height, sel).toBeLessThanOrEqual(h);
      }
      // Aucun texte de la scène suivante ne transparaît derrière la promesse.
      if (js) expect(Number(await page.locator('.rue__titre').evaluate((e) => getComputedStyle(e).opacity))).toBeLessThan(0.05);
      // Zones tactiles d'au moins 44 px.
      for (const a of await page.locator('.intro__actions a').all()) expect((await a.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await ctx.close();
    });
  }
}
