import { test, expect, type Page } from '@playwright/test';

test('a imagem de partilha da página inicial pertence ao próprio site', async ({
  page,
  baseURL,
}) => {
  await page.goto('/inicio');
  const social = page.locator('meta[property="og:image"]');
  await expect(social).toHaveAttribute('content', /^https?:/);
  const target = new URL((await social.getAttribute('content'))!);
  expect(target.origin).toBe(baseURL);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    'content',
    'summary_large_image',
  );
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', /CV-AI/);
  const picture = await page.request.get(target.href);
  expect(picture.ok()).toBe(true);
  expect(picture.headers()['content-type']).toContain('image/jpeg');
});

async function showTour(page: Page) {
  await page.goto('/inicio');
  const section = page.locator('#percurso');
  await section.evaluate(async (el) => {
    await document.fonts.ready;
    el.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  return section;
}

for (const width of [390, 1440]) {
  test(
    'a pilha mantém os comandos e abre a vaga escolhida a ' + width + ' px',
    async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      const section = await showTour(page);
      const next = section.getByRole('button', { name: 'Vaga seguinte' });
      await expect(next).toBeInViewport();
      const position = await next.boundingBox();
      for (const n of [2, 3, 1]) {
        await next.click();
        await expect(section.getByText('Vaga ' + n + ' de 3', { exact: false })).toBeVisible();
        await expect.poll(() => next.boundingBox()).toEqual(position);
      }
      await expect(section.getByRole('meter')).toHaveAttribute('aria-valuenow', '88');
      await section.getByRole('button', { name: 'Escolher', exact: true }).click();
      const reason = section.getByRole('button', { name: /Tecnologias/ });
      await reason.press('Enter');
      await expect.poll(() => next.boundingBox()).toEqual(position);
      await expect(page.getByRole('dialog', { name: 'Tecnologias' })).toContainText('TypeScript');
      await page.keyboard.press('Escape');
      await expect(reason).toBeFocused();
      await next.press('ArrowRight');
      await expect(section.getByRole('meter')).toHaveAttribute('aria-valuenow', '50');
      await section.getByRole('button', { name: 'Acompanhar', exact: true }).click();
      await expect(section.getByRole('link', { name: 'Ver candidaturas' })).toHaveAttribute(
        'href',
        '/demo/candidaturas',
      );
      await expect.poll(() => next.boundingBox()).toEqual(position);
      await section.getByRole('button', { name: 'Comparar', exact: true }).click();
      await expect(section.getByText('Volkswagen Group Services', { exact: true })).toBeVisible();
      expect(
        await page.locator('.site-scroll').evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBe(0);
      await section.getByRole('link', { name: 'Abrir esta vaga' }).click();
      await expect(page.locator('#detailTitle')).toContainText('Frontend Developer');
    },
  );
}

test('a simulação muda o saldo e mostra a origem das despesas sem guardar o salário', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/inicio');
  const anchor = page.getByRole('link', { name: 'Custo de vida', exact: true });
  await anchor.click();
  await expect(anchor).toHaveAttribute('aria-current', 'location');
  const section = page.locator('#simulador');
  const balance = section.locator('output');
  const change = async (name: string) => section.getByRole('button', { name, exact: true }).click();
  await expect(balance).toContainText('410 €');
  await change('T2');
  await expect(balance).toContainText('15 €');
  await change('Porto');
  await expect(balance).toContainText('545 €');
  await change('Coimbra');
  await expect(balance).toContainText('952 €');
  const income = section.getByRole('slider', { name: 'Salário líquido mensal' });
  const typed = section.getByRole('textbox', { name: 'Salário líquido mensal em euros' });
  await typed.fill('1 648 €');
  await typed.press('Enter');
  await expect(balance).toContainText('Saldo mensal');
  await expect(income).toHaveValue('1648');
  await typed.fill('1500');
  await expect(balance).toContainText('148 €');
  await typed.press('Escape');
  await expect(income).toHaveValue('1648');
  await typed.fill('99 999 €');
  await expect(income).toHaveAttribute('max', '99999');
  await typed.press('Escape');
  await expect(income).toHaveAttribute('max', '6000');
  await typed.fill('-25');
  await expect(typed).toHaveAttribute('aria-invalid', 'true');
  await typed.press('Escape');
  await income.press('Home');
  await expect(balance).toContainText('Faltariam por mês');
  await expect(balance).toContainText('1 648 €');
  await income.press('ArrowRight');
  await expect(balance).toContainText('1 647 €');
  await change('Como calculámos');
  const method = page.getByRole('dialog', { name: 'Detalhes da estimativa' });
  await expect(method).toContainText('Coimbra · T2');
  await expect(method).toContainText('1 648 €');
  await expect(method.getByRole('link', { name: /Numbeo/ })).toHaveAttribute('href', /Coimbra$/);
  await page.keyboard.press('Escape');
  await expect(method).toHaveCount(0);
  await page.reload();
  await expect(income).toHaveValue('2600');
  await expect(balance).toContainText('410 €');
  await page.getByRole('link', { name: 'Perguntas frequentes', exact: true }).click();
  await page.locator('summary').first().press('Enter');
  await expect(page.locator('details[open] p')).toContainText('sem registo');
  await page.getByRole('link', { name: 'Voltar ao topo' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
  expect(errors).toEqual([]);
});

test.describe('entrada tátil', () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
  test('os gestos trocam a vaga sem interferir na leitura vertical', async ({ page }) => {
    const section = await showTour(page);
    const screen = page.locator('.site-scroll');
    const start = await screen.evaluate((el) => el.scrollTop);
    const client = await page.context().newCDPSession(page);
    const swipe = async (dx: number, dy: number) => {
      const frame = await section.locator('.ui-surface:not([inert])').boundingBox();
      if (!frame) throw new Error('Cartão fora da página.');
      const x = frame.x + frame.width * 0.7,
        y = frame.y + frame.height * 0.52;
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x, y }],
      });
      for (let i = 1; i <= 8; i++)
        await client.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: x + (dx * i) / 8, y: y + (dy * i) / 8 }],
        });
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    await expect(section.getByRole('meter')).toHaveAttribute('aria-valuenow', '88');
    await swipe(-142, 6);
    await expect(section.getByRole('meter')).toHaveAttribute('aria-valuenow', '50');
    await expect(section.locator('.ui-surface')).toHaveCount(1);
    expect(await screen.evaluate((el) => el.scrollTop)).toBe(start);
    await swipe(-6, -100);
    await expect.poll(() => screen.evaluate((el) => el.scrollTop)).toBeGreaterThan(start + 30);
    await expect(section.getByRole('meter')).toHaveAttribute('aria-valuenow', '50');
  });
  test('o menu leva ao simulador com o título e o saldo visíveis', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/inicio');
    const menu = page.getByRole('button', { name: /Menu de navegação/ });
    await menu.tap();
    await page.getByRole('link', { name: 'Custo de vida', exact: true }).tap();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#simulador output')).toBeInViewport({ ratio: 1 });
    const heading = await page.locator('#budget-title').boundingBox();
    const banner = await page.getByRole('banner').boundingBox();
    expect(heading!.y).toBeGreaterThan(banner!.y + banner!.height);
    await page.getByRole('button', { name: 'Porto', exact: true }).tap();
    await expect(page.locator('#simulador output')).toContainText('725 €');
  });
});

test('a barra de deslocamento deixa o cenário de margem a margem e acompanha o teclado e o rato', async ({
  page,
}) => {
  await page.emulateMedia({
    reducedMotion: 'reduce',
    forcedColors: 'none',
    contrast: 'no-preference',
  });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/inicio');
  const rail = page.getByRole('scrollbar', { name: 'Posição na página' });
  const area = page.locator('#inicio');
  await expect(page.getByRole('link', { name: 'Ver como funciona' })).toBeInViewport({ ratio: 1 });
  await expect(rail).toBeVisible();
  expect(await area.evaluate((el) => el.clientWidth)).toBe(320);
  await rail.press('End');
  await expect(rail).toHaveAttribute('aria-valuenow', '100');
  await expect(page.getByRole('contentinfo')).toBeInViewport();
  await rail.press('Home');
  await expect(rail).toHaveAttribute('aria-valuenow', '0');
  const thumb = await rail.locator('span').boundingBox();
  if (!thumb) throw new Error('Barra invisível.');
  await page.mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2);
  await page.mouse.down();
  await page.mouse.move(214, 284, { steps: 10 });
  await page.mouse.up();
  await expect
    .poll(async () => Number(await rail.getAttribute('aria-valuenow')))
    .toBeCloseTo(50, 0);
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(rail).toBeHidden();
  expect(await area.evaluate((el) => getComputedStyle(el).scrollbarWidth)).not.toBe('none');
});
