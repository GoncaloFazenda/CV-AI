import { openAccount } from '../support/open-account';
import { test, expect } from '@playwright/test';

test.use({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });

test('a primeira pintura usa o fundo escolhido mesmo antes de carregar React', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'cv-ai.appearance.v1',
      JSON.stringify({
        material: 'glass',
        backdrop: 'orchid',
        neutralUI: true,
        neutralBackdrop: true,
      }),
    );
  });
  let release!: () => void;
  const ready = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/_next/**', async (route) => {
    if (route.request().resourceType() === 'script') await ready;
    await route.continue();
  });
  const palette = () =>
    page.evaluate(() => ({
      ui: document.documentElement.dataset.uiNeutral,
      material: document.documentElement.dataset.uiMaterial,
      shade: getComputedStyle(document.querySelector('.ui-wallpaper [data-scene=orchid]')!).opacity,
      filter: getComputedStyle(document.querySelector('.ui-wallpaper')!).filter,
    }));
  const expected = {
    ui: 'true',
    material: 'glass',
    shade: '1',
    filter: 'grayscale(1)',
  };
  try {
    await page.goto('/inicio', { waitUntil: 'commit' });
    await expect(page.locator('body > .ui-wallpaper')).toBeVisible();
    await expect.poll(palette).toEqual(expected);
  } finally {
    release();
  }
  await page.waitForLoadState('load');
  await page.getByRole('button', { name: 'Aparência' }).tap();
  await expect(page.getByRole('combobox', { name: 'Fundo' })).toContainText('Íris');
  expect(await palette()).toEqual(expected);
});

test('na ficha estreita mantém o valor visível ao ler e distingue as decisões', async ({
  page,
}) => {
  await openAccount(page);
  await page.getByRole('button', { name: /Ver Frontend Engineer em Lume/ }).tap();
  const panel = page.getByRole('dialog', { name: 'Frontend Engineer' });
  await expect(panel).toBeVisible();
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  const reading = panel.getByRole('region', { name: 'Conteúdo da vaga' });
  await reading.evaluate((el) => (el.scrollTop = 180));
  await expect(panel.locator('header')).toContainText('42 000 – 55 000 € brutos/ano');
  const box = await reading.boundingBox();
  expect(box?.y).toBeLessThan(95);
  expect(box?.height).toBeGreaterThan(650);
  await panel.getByRole('button', { name: 'Avaliar encaixe' }).tap();
  await page.getByRole('button', { name: /4 Encaixa/ }).tap();
  await expect(panel.getByText('4/5')).toBeVisible();
  await panel.getByRole('button', { name: 'Guardar', exact: true }).tap();
  await expect(page.getByRole('dialog', { name: 'Product Engineer' })).toBeVisible();
  await expect(page.getByText('Guardada · Lume Studio')).toBeVisible();
  await page.getByRole('button', { name: 'Passar' }).last().tap();
  await expect(page.getByText('Marcada como lida · Orla')).toBeVisible();
  await page.getByRole('button', { name: 'Fechar detalhes (Esc)' }).last().tap();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.reload();
  await page.getByRole('button', { name: /Guardadas 3/ }).tap();
  await page.getByRole('button', { name: /Ver Frontend Engineer em Lume/ }).tap();
  await expect(page.getByText('4/5')).toBeVisible();
});

test('tema, material e preferências independentes sobrevivem à recarga', async ({ page }) => {
  await page.goto('/sistema');
  await page.getByRole('button', { name: 'Aparência' }).tap();
  const panel = page.getByRole('dialog', { name: 'Aparência' });
  await panel.getByRole('combobox', { name: 'Material' }).tap();
  await page.getByRole('option', { name: 'Vidro' }).tap();
  await panel.getByRole('combobox', { name: 'Fundo' }).tap();
  await page.getByRole('option', { name: 'Íris' }).tap();
  await panel.getByRole('switch', { name: 'Interface monocromática' }).tap();
  await expect(page.locator('html')).toHaveAttribute('data-ui-neutral', 'true');
  await expect(page.locator('.ui-wallpaper')).toHaveAttribute('data-neutral', 'true');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-ui-material', 'glass');
  await expect(page.locator('html')).toHaveAttribute('data-ui-neutral', 'true');
  await page.getByRole('button', { name: 'Aparência' }).tap();
  await expect(panel.getByRole('combobox', { name: 'Fundo' })).toContainText('Íris');
  await panel.getByRole('switch', { name: 'Fundo monocromático' }).tap();
  await expect(page.locator('.ui-wallpaper')).toHaveAttribute('data-neutral', 'false');
});

test('vistas de 320 px a tablet sem deslocação horizontal e com movimento reduzido', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [
    [320, 568],
    [360, 740],
    [430, 932],
    [568, 320],
    [820, 1180],
  ] as const) {
    await page.setViewportSize({ width, height });
    await openAccount(page);
    await expect(page.getByRole('article')).toHaveCount(5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const group = page.getByRole('group', { name: 'Mostrar vagas' });
    expect(await group.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    await page.getByRole('button', { name: /Ver Frontend Engineer em Lume/ }).tap();
    const sheet = page.getByRole('dialog', { name: 'Frontend Engineer' });
    await expect(sheet).toBeVisible();
    const header = sheet.locator('header');
    const top = await header.boundingBox();
    const body = sheet.getByRole('region', { name: 'Conteúdo da vaga' });
    await body.evaluate((el) => (el.scrollTop = 190));
    if (await body.evaluate((el) => el.scrollTop > 54)) {
      const salary = header.getByText('42 000 – 55 000 € brutos/ano');
      await expect(salary).toBeVisible();
      const overflow = await salary.evaluate((el) =>
        Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight),
      );
      expect(overflow, 'Header a ' + width + ' px').toBeLessThanOrEqual(1);
      expect((await header.boundingBox())!.height).toBeCloseTo(top!.height, 0);
    }
    expect(await sheet.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    const footer = await sheet.locator('footer').boundingBox();
    expect(footer!.y + footer!.height).toBeLessThanOrEqual(height + 1);
    expect(
      await sheet.locator('footer').evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(1);
    await sheet.getByRole('button', { name: 'Fechar detalhes (Esc)' }).tap();
    await expect(sheet).toHaveCount(0);
  }
});
