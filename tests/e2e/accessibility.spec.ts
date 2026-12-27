import { openAccount } from '../support/open-account';
import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

test('as rotas públicas e a ficha móvel não têm violações automáticas WCAG A ou AA', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const audit = async (name: string) => {
    const scan = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect
      .soft(
        scan.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
        name,
      )
      .toEqual([]);
  };
  await page.goto('/home');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await audit('Entrada');
  await page.goto('/sistema');
  await page.getByRole('button', { name: 'Editar' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await audit('Janela de edição');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await audit('Sistema visual');
  await openAccount(page);
  await expect(page.getByRole('article')).toHaveCount(5);
  await audit('Lista e pré-visualização');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: /Ver Frontend Engineer em Lume/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await audit('Vaga móvel');
  await page.goto('/explorar');
  await expect(page.locator('#app')).toHaveAttribute('data-ready', 'true');
  await audit('Painel móvel');
  await page.locator('#list .item:visible .pick').first().click();
  await audit('Ficha do painel');
  await page.locator('#toggleVote').click();
  await audit('Avaliação do painel');
});

test('a galeria exercita validação, erros e recuperação local', async ({ page }) => {
  await page.goto('/sistema');
  await page.getByRole('button', { name: 'Editar' }).click();
  const field = page.getByRole('textbox', { name: 'Nome' });
  await field.fill('');
  await field.press('Enter');
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await field.fill('Coleção de teste');
  await field.press('Enter');
  await expect(page.getByText('Coleção de teste')).toBeVisible();
  await page.getByRole('combobox', { name: 'Estado de exemplo' }).click();
  await page.getByRole('option', { name: 'Erro' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'não ficou guardada' })).toBeVisible();
  await page.getByRole('button', { name: 'Tentar novamente' }).click();
  await expect(page.getByText('Alterações guardadas.')).toBeVisible();
});

test('a legenda de tecnologias e o menu não deslocam os respetivos controlos', async ({ page }) => {
  await openAccount(page);
  const more = page.locator('[aria-label^="Outras tecnologias"]').first();
  const before = await more.boundingBox();
  await more.hover();
  await expect(page.getByRole('tooltip')).toContainText('Playwright');
  expect(await more.boundingBox()).toEqual(before);
  const selector = page.locator('button[role="combobox"][aria-label="Regime"]');
  const previous = await selector.boundingBox();
  await selector.click();
  await expect(page.getByRole('option', { name: 'Híbrido' })).toBeVisible();
  expect(await selector.boundingBox()).toEqual(previous);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(selector).toBeFocused();
});
