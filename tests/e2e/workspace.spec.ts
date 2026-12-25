import { openAccount } from '../support/open-account';
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await openAccount(page);
  await expect(page.getByRole('article')).toHaveCount(5);
});

test('sugestões não editam a lista nem registam leituras antes de confirmar', async ({ page }) => {
  const list = page.getByRole('article');
  const search = page.getByRole('combobox', { name: 'Pesquisar vagas' });
  await search.fill('orla');
  await expect(page.getByRole('option', { name: /Product Engineer/ })).toBeVisible();
  await expect(list).toHaveCount(5);
  await search.press('Escape');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await search.fill('eter');
  await search.press('Enter');
  await expect(list).toHaveCount(1);
  await expect(page.getByRole('button', { name: /Lidas 3/ })).toBeVisible();
  await page.getByRole('button', { name: 'Limpar pesquisa' }).click();
  await expect(list).toHaveCount(8);
  await page.getByRole('combobox', { name: 'Pesquisar vagas' }).fill('orla');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Product Engineer', level: 2 })).toBeVisible();
  await expect(page.getByRole('button', { name: /Lidas 4/ })).toBeVisible();
});

test('filtros combinados, ordem e marcador rápido persistente', async ({ page }) => {
  const cards = page.getByRole('article');
  await page.getByRole('button', { name: 'Só com salário' }).click();
  await expect(cards).toHaveCount(3);
  await page.getByRole('combobox', { name: 'Regime' }).click();
  await page.getByRole('option', { name: 'Híbrido' }).click();
  await expect(cards).toHaveCount(1);
  await page.getByRole('combobox', { name: 'Regime' }).click();
  await page.getByRole('option', { name: 'Regime' }).click();
  await page.getByRole('combobox', { name: 'Ordenação' }).click();
  await page.getByRole('option', { name: 'Maior encaixe' }).click();
  await expect(cards.first()).toHaveAccessibleName(/Product Engineer/);
  await cards.first().getByRole('button', { name: 'Guardar vaga' }).click();
  await expect(cards).toHaveCount(2);
  await expect(page.getByRole('button', { name: /Lidas 3/ })).toBeVisible();
  await page.reload();
  await expect(cards).toHaveCount(4);
  await page.getByRole('button', { name: /Guardadas 3/ }).click();
  const saved = page.getByRole('article', { name: /Product Engineer/ });
  await expect(saved).toBeVisible();
  await expect(saved.getByRole('button', { name: 'Marcar como lida' })).toBeVisible();
  await saved.getByRole('button', { name: 'Retirar de Guardadas' }).click();
  await expect(saved).toHaveCount(0);
  await page.getByRole('button', { name: /Por ler 5/ }).click();
  await expect(saved).toBeVisible();
});

test('formulários preservam valores após erro e respeitam o teclado', async ({ page }) => {
  await page.getByRole('button', { name: 'Adicionar vaga' }).click();
  const sheet = page.getByRole('dialog', { name: 'Adicionar vaga' });
  await sheet.getByLabel('Cargo').fill('UI Engineer');
  await sheet.getByLabel('Empresa').fill('Atelier');
  await sheet.getByLabel('Ligação ao anúncio').fill('https://example.org/ui');
  await sheet.getByLabel('Salário publicado').fill('A combinar');
  await sheet.getByRole('button', { name: 'Adicionar à lista' }).click();
  await expect(sheet.getByRole('alert')).toContainText('valor publicado');
  await sheet.getByLabel('Salário publicado').fill('45 000 €');
  await sheet.getByRole('button', { name: 'Adicionar à lista' }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'UI Engineer', level: 2 })).toBeVisible();
  await expect(page.getByRole('link', { name: /Abrir anúncio/ })).toHaveAttribute(
    'href',
    'https://example.org/ui',
  );
  await expect(page.locator('dd').filter({ hasText: '45 000' })).toHaveText('45 000 €');
  await page.getByRole('button', { name: 'Adicionar vaga' }).click();
  await sheet.getByLabel('Cargo').fill('Outra função');
  await sheet.getByLabel('Empresa').fill('Atelier');
  await sheet.getByLabel('Ligação ao anúncio').fill('https://example.org/ui');
  await sheet.getByRole('button', { name: 'Adicionar à lista' }).click();
  await expect(sheet.getByRole('alert')).toContainText('Já tens');
  await expect(sheet.getByLabel('Cargo')).toHaveValue('Outra função');
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Adicionar vaga' })).toBeFocused();
});

test('ampliar, avaliar, passar e ver a avaliação depois de reabrir', async ({ page }) => {
  await page.getByRole('button', { name: 'Ampliar vaga' }).click();
  const panel = page.getByRole('dialog', { name: 'Frontend Engineer' });
  await expect(panel).toBeVisible();
  await panel.getByRole('button', { name: 'Avaliar encaixe' }).click();
  await page.getByRole('button', { name: '5 Muito' }).click();
  await expect(panel.getByText('5/5')).toBeVisible();
  await panel.getByRole('button', { name: 'Passar' }).click();
  await expect(page.getByRole('dialog', { name: 'Product Engineer' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: /Lidas/ }).click();
  await page.getByRole('button', { name: /Ver Frontend Engineer em Lume/ }).click();
  await expect(page.getByText('5/5')).toBeVisible();
});

test('cargos e tecnologias extensos não empurram os comandos para fora da ficha', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const title = 'Frontend ' + 'Especialista'.repeat(9);
  const company = 'Estúdio'.repeat(16);
  await page.getByRole('button', { name: 'Adicionar vaga' }).click();
  const sheet = page.getByRole('dialog', { name: 'Adicionar vaga' });
  await sheet.getByLabel('Cargo').fill(title);
  await sheet.getByLabel('Empresa').fill(company);
  await sheet.getByLabel('Localização').fill('Portugal'.repeat(14));
  await sheet
    .getByLabel('Tecnologias', { exact: true })
    .fill('React, ' + 'A'.repeat(40) + ', TypeScript');
  await sheet.getByLabel('Salário publicado').fill('40 000 – 55 000 € brutos/ano');
  await sheet.getByLabel('Descrição').fill('Trabalho em equipa. '.repeat(60));
  await sheet.getByRole('button', { name: 'Adicionar à lista' }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page.getByRole('heading', { name: title, level: 2 })).toBeVisible();
  for (const width of [861, 1024, 1150, 1440, 390, 320]) {
    await page.setViewportSize({ width, height: 714 });
    const body = page.getByRole('region', { name: 'Conteúdo da vaga' });
    if (width <= 860) await expect(page.getByRole('dialog', { name: title })).toBeVisible();
    await expect(body).toBeVisible();
    await expect
      .poll(() => body.evaluate((el) => el.scrollWidth - el.clientWidth))
      .toBeLessThanOrEqual(1);
    await expect(page.getByRole('button', { name: 'Passar' })).toBeInViewport({ ratio: 0.99 });
    await expect(page.getByRole('button', { name: 'Guardar', exact: true })).toBeInViewport({
      ratio: 0.99,
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});
