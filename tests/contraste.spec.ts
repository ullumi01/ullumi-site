import { test, expect } from '@playwright/test';

// axe-core ne peut pas juger le contraste sur un fond dégradé (résultat « incomplet ») :
// les sections sombres de l'accueil sont vérifiées ici contre la teinte la plus claire de
// leur dégradé (#164E63, cinematic.css), le cas le plus défavorable. Seuils WCAG AA.
for (const [largeur, hauteur] of [[1440, 900], [390, 844]] as const) {
  test(`sections sombres : tout le texte est lisible (AA) à ${largeur} px`, async ({ page }) => {
    await page.setViewportSize({ width: largeur, height: hauteur });
    await page.emulateMedia({ reducedMotion: 'reduce' }); // contenu visible d'emblée
    await page.goto('/');
    const defauts = await page.evaluate(() => {
      const fond = [22, 78, 99];
      const lum = (c: number[]) => {
        const v = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!;
      };
      const ratio = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number]; return (x + 0.05) / (y + 0.05); };
      const sortie: string[] = [];
      for (const section of document.querySelectorAll('.heure-bleue, .scene-nuit')) {
        for (const el of section.querySelectorAll<HTMLElement>('p, li, h2, h3, h4, dt, dd, summary, a, span, small, strong')) {
          if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())) continue;
          if (el.closest('[hidden], .diag-console, .forfait__tag, .btn')) continue; // fonds opaques propres
          if (el.closest('details:not([open])') && !el.closest('summary')) continue;
          const cs = getComputedStyle(el);
          const rgb = (cs.color.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
          const taille = parseFloat(cs.fontSize);
          const grand = taille >= 24 || (taille >= 18.66 && Number(cs.fontWeight) >= 700);
          const r = ratio(rgb, fond);
          if (r < (grand ? 3 : 4.5)) sortie.push(`${el.textContent!.trim().slice(0, 40)} (${cs.color}, ${r.toFixed(2)})`);
        }
      }
      return sortie;
    });
    expect(defauts).toEqual([]);
  });
}
