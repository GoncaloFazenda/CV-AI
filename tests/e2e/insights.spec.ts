import { test, expect } from '@playwright/test';

test.use({
  isMobile: true,
  hasTouch: true,
  viewport: { width: 390, height: 844 },
  reducedMotion: 'reduce',
});

test('o orçamento acompanha a vaga entre vistas e repõe o foco ao fechar um nível', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/explorar#vaga=itrtech-4483490160');
  await expect(page.locator('#app')).toHaveAttribute('data-ready', 'true');
  const fold = page.locator('#living-main-toggle');
  const bills = page.locator('#living-bills1-toggle');
  const city = page.getByRole('combobox', { name: 'Cidade do orçamento' });
  await fold.tap();
  await city.selectOption('gai');
  await expect(page.locator('#living-main')).toContainText('Vila Nova de Gaia');
  await bills.tap();
  await expect(bills).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#views [data-view=track]').tap();
  await expect(page.locator('#insights')).toBeHidden();
  await page.locator('#views [data-view=job]').tap();
  await expect(fold).toHaveAttribute('aria-expanded', 'true');
  await expect(bills).toHaveAttribute('aria-expanded', 'true');
  await expect(city).toHaveValue('gai');
  await bills.press('Escape');
  await expect(bills).toBeFocused();
  await expect(bills).toHaveAttribute('aria-expanded', 'false');
  await bills.press('Escape');
  await expect(fold).toHaveAttribute('aria-expanded', 'false');
  await expect(fold).toBeFocused();
  await expect(page.locator('#detail')).toBeVisible();
  expect(errors).toEqual([]);
});
