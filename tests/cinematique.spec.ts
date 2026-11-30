import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const ORIGINE = `http://localhost:${process.env['PORT'] ?? 4701}/`;

const wcag = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

/** Fait défiler jusqu'à une fraction de la course d'une scène longue. */
async function allerDans(page: import('@playwright/test').Page, selecteur: string, fraction: number) {
  await page.evaluate(([s, f]) => {
    const el = document.querySelector<HTMLElement>(s as string)!;
    const haut = el.getBoundingClientRect().top + window.scrollY;
    // Saut instantané : le défilement doux du site rendrait la position dépendante du temps.
    window.scrollTo({ top: haut + (f as number) * (el.offsetHeight - window.innerHeight), behavior: 'instant' });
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
    // Images en chargement différé : on attend qu'elles soient décodées avant de comparer.
    await expect.poll(() => imgs.evaluateAll((els) => els.every((e) => (e as HTMLImageElement).complete && (e as HTMLImageElement).naturalWidth > 0))).toBe(true);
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

test('mobile : chaque scène de vitrine garde son texte au premier plan pendant la révélation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  for (const id of ['renovation', 'barbier', 'garage']) {
    await allerDans(page, `#${id}`, 0.8);
    await page.waitForTimeout(800);
    const sceneAuPremierPlan = await page.locator(`#${id} [data-vitrine-phrase]`).evaluate((element) => {
      const r = element.getBoundingClientRect();
      const x = Math.min(window.innerWidth - 2, Math.max(2, r.left + r.width / 2));
      const y = Math.min(window.innerHeight - 2, Math.max(2, r.top + r.height / 2));
      return document.elementFromPoint(x, y)?.closest('[data-vitrine]')?.id;
    });
    expect(sceneAuPremierPlan, id).toBe(id);
  }
});

for (const [largeur, hauteur] of [[1440, 900], [390, 844]] as const) {
  test(`les trois vitrines s’allument puis s’éteignent au retour, sans déformation (${largeur} px)`, async ({ page }) => {
    await page.setViewportSize({ width: largeur, height: hauteur });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/cine-pret/);
    for (const id of ['renovation', 'barbier', 'garage']) {
      const on = page.locator(`#${id} [data-allumage]`);
      const bloc = page.locator(`#${id} [data-vitrine-profondeur]`);
      const opacite = async () => Number(await on.evaluate((e) => getComputedStyle(e).opacity));
      const etat = () => bloc.evaluate((e) => {
        const m = new DOMMatrix(getComputedStyle(e).transform);
        const r = e.getBoundingClientRect();
        return { w: r.width, h: r.height, a: m.a, d: m.d, b: m.b, c: m.c, y: m.f };
      });
      await allerDans(page, `#${id}`, 0.02);
      await expect.poll(opacite, { timeout: 5000 }).toBeLessThan(0.1);
      const debut = await etat();
      await allerDans(page, `#${id}`, 0.45);
      await expect.poll(opacite, { timeout: 5000 }).toBeGreaterThan(0.2);
      await allerDans(page, `#${id}`, 0.9);
      await expect.poll(opacite, { timeout: 5000 }).toBeGreaterThan(0.95);
      const fin = await etat();
      // Profondeur : simple translation verticale, bornée, sans mise à l'échelle ni inclinaison.
      for (const e of [debut, fin]) expect([e.a, e.d, e.b, e.c], id).toEqual([1, 1, 0, 0]);
      // Tolérance sous-pixel : les variantes du srcset (800w…) arrondissent le ratio de ±0,2 px.
      expect(Math.abs(fin.w - debut.w)).toBeLessThan(0.5);
      expect(Math.abs(fin.h - debut.h)).toBeLessThan(0.5);
      expect(debut.y).toBeGreaterThan(fin.y);
      expect(Math.abs(debut.y) + Math.abs(fin.y)).toBeLessThanOrEqual(60);
      // Défilement arrière : la vitrine s'éteint de nouveau.
      await allerDans(page, `#${id}`, 0.02);
      await expect.poll(opacite, { timeout: 5000 }).toBeLessThan(0.1);
      await expect(page.locator(`#${id}`)).not.toHaveClass(/allume/);
    }
  });
}

test('vitrines : chaque démonstration a son emplacement, l’image allumée est chargée en différé', async ({ page }) => {
  await page.goto('/');
  for (const id of ['renovation', 'barbier', 'garage']) {
    await expect(page.locator(`#${id}[data-demo="${id}"]`)).toHaveCount(1);
    await expect(page.locator(`#${id} [data-demo-lien="${id}"], #${id} [data-demo-bientot="${id}"]`)).toHaveCount(1);
    await expect(page.locator(`#${id} .media__img`).first()).toHaveAttribute('loading', 'lazy');
    await expect(page.locator(`#${id} [data-allumage]`)).toHaveAttribute('loading', 'lazy');
  }
});

test('vitrines, mouvement réduit : aucune translation, vitrines allumées', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const id of ['renovation', 'barbier', 'garage']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await expect(page.locator(`#${id}`)).toHaveClass(/allume/);
    expect(await page.locator(`#${id} [data-vitrine-profondeur]`).evaluate((e) => getComputedStyle(e).transform)).toBe('none');
  }
});

test('l’aube fait passer l’en-tête au jour', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/jour/);
  // Nouveau montage : les forfaits sont avant l’aube (nuit), la rue au matin après (jour).
  await page.locator('#forfaits').scrollIntoViewIfNeeded();
  await expect(page.locator('html')).not.toHaveClass(/jour/);
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(page.locator('html')).toHaveClass(/jour/);
});

test('rue au matin : le cadre contact reste pleine largeur sur tous les formats', async ({ page }) => {
  for (const width of [320, 375, 390, 393, 430, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const mesure = await page.locator('[data-contact-matin]').evaluate((element) => {
      const cadre = element.getBoundingClientRect();
      const image = element.querySelector('img')!.getBoundingClientRect();
      return { cadre: cadre.width, image: image.width, viewport: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth };
    });
    expect(Math.abs(mesure.cadre - mesure.viewport), `${width}px cadre`).toBeLessThanOrEqual(1);
    expect(Math.abs(mesure.image - mesure.cadre), `${width}px image`).toBeLessThanOrEqual(1);
    expect(mesure.scrollWidth, `${width}px débordement`).toBeLessThanOrEqual(mesure.viewport);
  }
});

test('mouvement réduit : aucune scène longue, tout le texte est visible et accessible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/(^|\s)cine(\s|$)/);
  const rue = await page.locator('[data-rue]').evaluate((e) => e.getBoundingClientRect().height);
  expect(rue).toBeLessThan(844 * 1.2);
  for (const t of ['Solutions numériques et technologiques pour les entreprises', 'Votre savoir-faire mérite une vitrine.', 'Et si votre technologie travaillait vraiment pour vous ?']) {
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
  await expect(page.locator('h1')).toHaveText('Web. Design. Print.Solutions numériques et technologiques pour les entreprises');
  const opacites = await page.locator('[data-allumage]').evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
  expect(opacites).toEqual(['1', '1', '1']);
  await expect(page.locator('.reveal').first()).toBeVisible();
  await contexte.close();
});

test('offre : prix inchangés, contact public actif et diagnostic sans faux résultat', async ({ page }) => {
  await page.goto('/');
  const texte = (await page.locator('body').innerText()).replace(/\s/g, ' ');
  expect(texte).toContain('650 $');
  expect(texte).toContain('950 $');
  expect(texte).toContain('40 $ / mois');
  await expect(page.getByRole('link', { name: /Discuter de votre projet/ })).toHaveCount(3);
  await expect(page.locator('a[href="mailto:contact@ullumi.com"]')).toHaveCount(2);
  await expect(page.locator('#diagnostic form, #diagnostic input')).toHaveCount(0);
  await expect(page.locator('.console__statut')).toHaveText(Array(6).fill('À venir'));
  await expect(page.getByText(/ne certifiera jamais la conformité à la Loi 25/)).toBeVisible();
  await expect(page.getByText('Concept fictif')).toHaveCount(3);
});

test('vision ULLUMI : piliers, statuts, Labs futur et contact élargi sont lisibles', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#services')).toHaveText(/Votre partenaire technologique/);
  const texte = (await page.locator('.savoir').innerText()).replace(/\s+/g, ' ');
  for (const pilier of ['Visibilité', 'Productivité', 'Protection', 'Innovation']) expect(texte).toContain(pilier);
  for (const activite of ['WEB', 'DESIGN', 'PRINT']) expect(texte).toContain(activite);
  expect(texte).toContain('SUR DEVIS');
  expect(texte).toContain('Disponible');
  expect(texte).toContain('Pilote');
  expect(texte).toContain('Futur');
  await page.locator('.vision__pilier').nth(3).locator('summary').click();
  const innovation = await page.locator('.vision__pilier').nth(3).innerText();
  expect(innovation).toContain('ULLUMI Labs');
  await expect(page.getByRole('heading', { name: 'Deux forfaits web, prix fixes.' })).toBeVisible();
  await expect(page.getByText(/votre présence en ligne, vos outils, votre sécurité/)).toBeVisible();
});

test('les vidéos absentes ne sont jamais demandées', async ({ page }) => {
  const demandes: string[] = [];
  page.on('request', (r) => { if (r.url().includes('/media/videos/')) demandes.push(r.url()); });
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(800);
  expect(demandes.filter((u) => /vid-0[234]/.test(u))).toEqual([]);
});

test('rue : la vidéo suit le défilement, vers l’avant puis l’arrière', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const v = page.locator('[data-rue] video[data-defilement]');
  await expect(v).toHaveJSProperty('muted', true);
  expect(await v.getAttribute('loop')).toBeNull();
  await allerDans(page, '[data-rue]', 0.05);
  await expect(v).toHaveClass(/lecture/, { timeout: 8000 });
  expect(await v.evaluate((e) => (e as HTMLVideoElement).currentSrc)).toMatch(/vid-01-rue\.mp4$/);
  const temps = () => v.evaluate((e) => (e as HTMLVideoElement).currentTime);
  await allerDans(page, '[data-rue]', 0.8);
  await page.waitForTimeout(1500);
  const avant = await temps();
  expect(avant).toBeGreaterThan(2.5);
  await allerDans(page, '[data-rue]', 0.2);
  await page.waitForTimeout(1500);
  expect(await temps()).toBeLessThan(avant - 1.5);
  expect(await v.evaluate((e) => (e as HTMLVideoElement).paused)).toBe(true);
});

test('rue : la version mobile est servie sur écran étroit', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const v = page.locator('[data-rue] video[data-defilement]');
  await allerDans(page, '[data-rue]', 0.05);
  await expect(v).toHaveClass(/lecture/, { timeout: 8000 });
  expect(await v.evaluate((e) => (e as HTMLVideoElement).currentSrc)).toMatch(/vid-01-rue-mobile\.mp4$/);
});

test('rue : mouvement réduit, l’image reste et la vidéo n’est jamais chargée', async ({ page }) => {
  const demandes: string[] = [];
  page.on('request', (r) => { if (r.url().includes('vid-01')) demandes.push(r.url()); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('[data-rue]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await expect(page.locator('[data-rue] .media__img')).toBeVisible();
  expect(demandes).toEqual([]);
});

test('Golden Light : le projecteur suit la souris, sans capter le pointeur ni changer le curseur', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const p = page.locator('[data-projecteur]');
  await expect(p).toHaveClass(/projecteur--suivi/);
  await expect(p).toHaveAttribute('aria-hidden', 'true');
  const centre = () => p.locator('.projecteur__faisceau').evaluate((e) => { const m = new DOMMatrix(getComputedStyle(e).transform); return { x: m.e, y: m.f }; });
  await page.mouse.move(300, 250);
  await expect.poll(centre, { timeout: 3000 }).toEqual({ x: 300, y: 250 });
  await page.mouse.move(1100, 600);
  await expect.poll(centre, { timeout: 3000 }).toEqual({ x: 1100, y: 600 });
  expect(await p.evaluate((e) => getComputedStyle(e).pointerEvents)).toBe('none');
  // Le curseur natif est conservé et le lien sous la lumière reste cliquable.
  const passer = page.locator('.intro__passer');
  const b = (await passer.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.closest('a')?.classList.contains('intro__passer'), [b.x + b.width / 2, b.y + b.height / 2])).toBe(true);
  expect(await passer.evaluate((e) => getComputedStyle(e).cursor)).toBe('pointer');
  expect(await page.evaluate(() => getComputedStyle(document.body).cursor)).toBe('auto');
});

test('Golden Light : le point de l’intro s’ouvre puis passe le relais au fil', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  // Sauts de défilement instantanés : le défilement doux du site fausserait la mesure.
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  const lumiere = page.locator('[data-intro-lumiere]');
  const fil = page.locator('[data-fil-point]');
  const echelle = () => lumiere.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a);
  const opacite = async () => Number(await fil.evaluate((e) => getComputedStyle(e).opacity));
  await expect.poll(opacite).toBeLessThan(0.05);
  expect(await echelle()).toBeCloseTo(1, 1);
  await page.evaluate(() => window.scrollTo({ top: innerHeight * 0.45, behavior: 'instant' }));
  // V6 S03 : le logo est désormais dans l'ouverture plein écran ; il s'ouvre moins (×1,4 au lieu de ×1,6).
  await expect.poll(echelle, { timeout: 3000 }).toBeGreaterThan(1.15);
  // La rue commence sous l'ouverture (chevauchement V6 S03) : 55 % = après le retrait de l'ouverture.
  await allerDans(page, '[data-rue]', 0.55);
  await expect.poll(opacite, { timeout: 3000 }).toBeGreaterThan(0.95);
  await expect(fil).toHaveClass(/fil__point--relais/);
  // Retour en haut : tout revient à l'état initial.
  await expect.poll(() => page.evaluate(() => { window.scrollTo({ top: 0, behavior: 'instant' }); return scrollY; }), { timeout: 5000 }).toBe(0);
  await expect.poll(opacite, { timeout: 3000 }).toBeLessThan(0.05);
  await expect.poll(echelle, { timeout: 3000 }).toBeCloseTo(1, 1);
});

test('Golden Light : éclairage statique sur mobile tactile', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(ORIGINE);
  const p = page.locator('[data-projecteur]');
  await expect(page.locator('html')).toHaveClass(/cine-pret/);
  await expect(p).toBeVisible();
  await expect(p).not.toHaveClass(/projecteur--suivi/);
  expect(await p.locator('.projecteur__faisceau').getAttribute('style')).toBeNull();
  await ctx.close();
});

test('Golden Light, mouvement réduit : lumière fixe, aucun agrandissement du point', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.mouse.move(300, 250);
  await page.evaluate(() => window.scrollTo({ top: innerHeight * 0.45, behavior: 'instant' }));
  await page.waitForTimeout(600);
  await expect(page.locator('[data-projecteur]')).not.toHaveClass(/projecteur--suivi/);
  expect(await page.locator('.projecteur__faisceau').getAttribute('style')).toBeNull();
  expect(await page.locator('[data-intro-lumiere]').evaluate((e) => getComputedStyle(e).transform)).toBe('none');
  expect(await page.locator('.intro__logo .logo__point').evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
  await expect(page.locator('.intro__halo')).toBeHidden();
});

test("raccord vitrine → site : la caméra entre dans la vitre et révèle la démo, dans les deux sens", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/cine-pret/);
  const apercu = page.locator("#renovation [data-apercu]");
  const opacite = () => apercu.evaluate((e) => Number(getComputedStyle(e).opacity));
  await allerDans(page, "#renovation", 0.1);
  await expect.poll(opacite, { timeout: 4000 }).toBeLessThan(0.05);
  await allerDans(page, "#renovation", 0.97);
  await expect.poll(opacite, { timeout: 4000 }).toBeGreaterThan(0.95);
  // L’aperçu reste dans le cadre de la vitrine (aucun débordement).
  const [a, m] = await Promise.all([apercu.boundingBox(), page.locator("#renovation .media").boundingBox()]);
  expect(a!.width).toBeGreaterThan(m!.width * 0.6);
  await allerDans(page, "#renovation", 0.1);
  await expect.poll(opacite, { timeout: 4000 }).toBeLessThan(0.05);
});

test("raccords de lumière : soleils posés sur l’image, le point doré finit dans Lucarne II", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".aube__horizon")).toHaveAttribute("style", /left: 4\d/);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const pointLogo = page.locator(".signature .logo__point");
  await expect.poll(() => pointLogo.evaluate((e) => Number(getComputedStyle(e).opacity)), { timeout: 5000 }).toBeGreaterThan(0.95);
  await expect.poll(() => page.locator("[data-signature-point]").evaluate((e) => Number(getComputedStyle(e).opacity)), { timeout: 5000 }).toBeLessThan(0.05);
});

test("raccords en mouvement réduit : logo de signature complet, aucun point animé, aperçu visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("[data-signature-point]")).toBeHidden();
  expect(await page.locator(".signature .logo__point").evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
  await page.locator("#renovation").scrollIntoViewIfNeeded();
  await expect(page.locator("#renovation")).toHaveClass(/allume/);
  await expect.poll(() => page.locator("#renovation [data-apercu]").evaluate((e) => Number(getComputedStyle(e).opacity)), { timeout: 5000 }).toBeGreaterThan(0.95);
});

test("montage : la solution avant l’aube, puis l’aube enchaîne directement sur la rue au matin", async ({ page }) => {
  await page.goto("/");
  const ordre = await page.evaluate(() => [...document.querySelectorAll("main > *")].map((e) => e.id || e.querySelector("[id]")?.id || e.className));
  const i = (id: string) => ordre.findIndex((x) => x.includes(id));
  expect(i("forfaits")).toBeLessThan(i("aube"));
  expect(i("faq")).toBeLessThan(i("aube"));
  expect(await page.evaluate(() => document.querySelector("#aube")!.nextElementSibling!.classList.contains("contact"))).toBe(true);
  await expect(page.getByText("La technologie devrait vous aider. Pas vous ralentir.")).toHaveCount(1);
  await expect(page.locator(".rue__offre a[href=\"#forfaits\"]")).toHaveCount(1);
});

test("point culminant : la rue de la scène 01 s’allume, dans les deux sens", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/cine-pret/);
  const on = page.locator("[data-eveil-on]");
  const opacite = () => on.evaluate((e) => Number(getComputedStyle(e).opacity));
  await allerDans(page, "#eveil", 0.02);
  await expect.poll(opacite, { timeout: 4000 }).toBeLessThan(0.1);
  await allerDans(page, "#eveil", 0.9);
  await expect.poll(opacite, { timeout: 4000 }).toBeGreaterThan(0.95);
  await expect(page.locator("#eveil-titre")).toBeVisible();
  await allerDans(page, "#eveil", 0.02);
  await expect.poll(opacite, { timeout: 4000 }).toBeLessThan(0.1);
});

for (const [largeur, hauteur] of [[1920, 1080], [1024, 768], [390, 844]] as const) {
  test(`vitrines plein écran : la caméra couvre toujours le cadre et un seul texte à la fois (${largeur} px)`, async ({ page }) => {
    await page.setViewportSize({ width: largeur, height: hauteur });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/cine-pret/);
    // Plan plein cadre : à chaque étape du montage, aller puis retour, aucun bord d'image découvert.
    for (const id of ['renovation', 'barbier', 'garage']) {
      for (const f of [0.03, 0.3, 0.6, 0.97, 0.3]) {
        await allerDans(page, `#${id}`, f);
        await page.waitForTimeout(700);
        const couvre = await page.locator(`#${id}`).evaluate((s) => {
          const c = s.querySelector('.scene__cadre')!.getBoundingClientRect();
          const k = s.querySelector('[data-vitrine-camera]')!.getBoundingClientRect();
          return k.left <= c.left + 1 && k.right >= c.right - 1 && k.top <= c.top + 1 && k.bottom >= c.bottom - 1;
        });
        expect(couvre, `${id} à ${f}`).toBe(true);
      }
    }
    // Fondu enchaîné : à mi-fondu, le texte sortant est déjà masqué (jamais deux phrases superposées).
    for (const [avant, apres] of [['renovation', 'barbier'], ['barbier', 'garage']]) {
      await page.locator(`#${apres}`).evaluate((s) => {
        const cadre = s.querySelector<HTMLElement>('.scene__cadre')!;
        const haut = s.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(cadre).top);
        window.scrollTo(0, haut + cadre.offsetHeight * 0.06);
      });
      await page.waitForTimeout(700);
      const visibles = await page.evaluate(([a, b]) => [a, b].map((id) => {
        const g = document.querySelector(`#${id} .vitrine__grille`)!;
        const cadre = document.querySelector(`#${id} .scene__cadre`)!;
        const o = Number(getComputedStyle(g).opacity) * Number(getComputedStyle(cadre).opacity);
        return getComputedStyle(g).visibility === 'hidden' || getComputedStyle(cadre).visibility === 'hidden' ? 0 : o;
      }), [avant, apres]);
      expect(Math.min(...visibles), `${avant} → ${apres}`).toBeLessThan(0.3);
    }
  });
}

test('changement de format en cours de visite (rotation, fenêtre) : montages reconstruits sans erreur', async ({ page }) => {
  test.setTimeout(90_000);
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/cine-pret/);
  await allerDans(page, '#barbier', 0.6);
  await page.waitForTimeout(600);
  for (const [l, h] of [[390, 844], [844, 390], [1280, 800]] as const) {
    await page.setViewportSize({ width: l, height: h });
    await page.waitForTimeout(800);
    for (const id of ['renovation', 'garage']) {
      await allerDans(page, `#${id}`, 0.97);
      await expect.poll(() => page.locator(`#${id} [data-apercu]`).evaluate((e) => Number(getComputedStyle(e).opacity)), { timeout: 5000 }).toBeGreaterThan(0.95);
      const couvre = await page.locator(`#${id}`).evaluate((s) => {
        const c = s.querySelector('.scene__cadre')!.getBoundingClientRect();
        const k = s.querySelector('[data-vitrine-camera]')!.getBoundingClientRect();
        return k.left <= c.left + 1 && k.right >= c.right - 1 && k.top <= c.top + 1 && k.bottom >= c.bottom - 1;
      });
      expect(couvre, `${id} à ${l}×${h}`).toBe(true);
      // Retour : la vitrine s'éteint de nouveau.
      await allerDans(page, `#${id}`, 0.02);
      await expect.poll(() => page.locator(`#${id} [data-allumage]`).evaluate((e) => Number(getComputedStyle(e).opacity)), { timeout: 5000 }).toBeLessThan(0.1);
    }
  }
  // Les apparitions éditoriales déjà jouées restent visibles.
  await page.locator('.forfaits-section').scrollIntoViewIfNeeded();
  await expect.poll(
    () => page.locator('.forfaits-section .reveal').first().evaluate((e) => Number(getComputedStyle(e).opacity)),
    { timeout: 2500 },
  ).toBeGreaterThan(0.95);
  expect(erreurs).toEqual([]);
});

// Sprint 02 (V6 maître) : robustesse du moteur.
for (const [largeur, hauteur] of [[1440, 900], [390, 844], [360, 800], [1920, 1080]] as const) {
  for (const id of ['renovation', 'barbier', 'garage']) {
    test(`retour depuis la démo (/#${id}-demo) à ${largeur}×${hauteur} : site révélé, lien visible et cliquable`, async ({ page }) => {
      const erreurs: string[] = [];
      page.on('pageerror', (e) => erreurs.push(e.message));
      await page.setViewportSize({ width: largeur, height: hauteur });
      await page.goto(`/#${id}-demo`);
      await expect(page.locator('html')).toHaveClass(/cine-pret/);
      await expect.poll(() => page.locator(`#${id} [data-apercu]`).evaluate((e) => Number(getComputedStyle(e).opacity)), { timeout: 8000 }).toBeGreaterThan(0.9);
      // Visible (pas seulement dans le cadre) : le texte d'une vitrine est masqué pendant le fondu enchaîné.
      const lien = page.locator(`#${id} [data-demo-lien]`);
      await expect(lien).toBeInViewport();
      await expect(lien).toBeVisible();
      await expect.poll(() => lien.evaluate((e) => Number(getComputedStyle(e.closest('.vitrine__grille')!).opacity))).toBeGreaterThan(0.9);
      expect(erreurs).toEqual([]);
    });
  }
}

test('rechargement au milieu du parcours : la scène reprend à la même position, sans saut ni erreur', async ({ page }) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/cine-pret/);
  await allerDans(page, '#garage', 0.9);
  // Défilement doux (scroll-behavior: smooth) : on attend que la position soit stable.
  const stable = async () => {
    let y = -1;
    await expect.poll(async () => { const n = await page.evaluate(() => window.scrollY); const ok = n === y; y = n; return ok; }, { intervals: [250] }).toBe(true);
    return y;
  };
  const avant = await stable();
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/cine-pret/);
  expect(Math.abs((await stable()) - avant)).toBeLessThan(40);
  await expect.poll(() => page.locator('#garage [data-allumage]').evaluate((e) => Number(getComputedStyle(e).opacity)), { timeout: 5000 }).toBeGreaterThan(0.95);
  expect(erreurs).toEqual([]);
});

test('aller vers une démo puis retour arrière du navigateur : la vitrine est intacte', async ({ page }) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/cine-pret/);
  // Parcours réel : la personne défile jusqu’à la vitre révélée (avant le fondu vers la
  // vitrine suivante, où le texte se retire), puis ouvre la démo.
  await allerDans(page, '#renovation', 0.8);
  const lien = page.locator('#renovation [data-demo-lien]');
  await expect(lien).toBeInViewport();
  await expect(lien).toBeVisible();
  await lien.click();
  await expect(page).toHaveURL(/\/demos\/renovation\/$/);
  await page.goBack();
  await expect(page.locator('html')).toHaveClass(/cine-pret/);
  await expect.poll(() => page.locator('#renovation [data-apercu]').evaluate((e) => Number(getComputedStyle(e).opacity)), { timeout: 6000 }).toBeGreaterThan(0.9);
  expect(erreurs).toEqual([]);
});

test("lien de retour d’une démo : on arrive pile sur la vitre révélée (saut immédiat, pas de défilement doux interrompu)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const id of ["renovation", "barbier", "garage"]) {
    await page.goto(`/demos/${id}/`);
    await page.locator(".bandeau-demo a").click();
    await expect(page).toHaveURL(new RegExp(`/#${id}-demo$`));
    await expect.poll(() => page.locator(`#${id} [data-apercu]`).evaluate((e) => Number(getComputedStyle(e).opacity)), { timeout: 8000 }).toBeGreaterThan(0.9);
    await expect(page.locator(`#${id} [data-demo-lien]`)).toBeVisible();
  }
  // Une fois la page mesurée, le défilement doux revient pour les liens du menu.
  await expect(page.locator("html")).toHaveClass(/defilement-doux/);
});

test('mobile : la rangée « Ma façon de travailler » garde la marge du contenu, sans carte collée au bord', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const rangee = page.locator('.facon');
  await rangee.scrollIntoViewIfNeeded();
  const marge = async () => rangee.locator('li').first().evaluate((e) => e.getBoundingClientRect().left);
  expect(await marge()).toBeGreaterThanOrEqual(15);
  // Après un glissement puis retour, l'accroche respecte toujours la marge.
  await rangee.evaluate((e) => e.scrollTo({ left: 400, behavior: 'instant' }));
  await rangee.evaluate((e) => e.scrollTo({ left: 0, behavior: 'instant' }));
  await page.waitForTimeout(300);
  expect(await marge()).toBeGreaterThanOrEqual(15);
});

test('téléphone : la vidéo de la rue n’est téléchargée qu’au premier défilement', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const videos: string[] = [];
  page.on('request', (r) => { if (r.url().endsWith('.mp4')) videos.push(r.url()); });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/cine-pret/);
  await page.waitForTimeout(1500);
  expect(videos).toEqual([]);
  await page.mouse.wheel(0, 400);
  await expect.poll(() => videos.some((u) => u.includes('vid-01-rue-mobile')), { timeout: 5000 }).toBe(true);
  // L'affiche reste en place jusqu'à ce que la vidéo soit prête : jamais d'écran vide.
  await expect(page.locator('.rue .media__img').first()).toBeVisible();
});
