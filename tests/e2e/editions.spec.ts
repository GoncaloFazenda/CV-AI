import { test, expect } from '@playwright/test';

const dataKey = 'cv-ai.panel.local.cv-ai-local-editions-v1';
const edition = {
  v: 1,
  jobs: [
    {
      id: 'ext-teste',
      company: 'Equipa de teste',
      title: 'Programador de teste',
      url: 'https://buzzvel.com/careers/ensaio-local',
      date: '2025-01-30',
      tech: ['React'],
      mode: 'remote',
      origin: 'pt',
      country: 'pt',
      language: 'pt',
      location: 'Portugal',
      requirements: 'React',
    },
  ],
  searches: [],
};
function json(content: string) {
  return { name: 'edicao.json', mimeType: 'application/json', buffer: Buffer.from(content) };
}

test('Dados locais valida, deixa cancelar e só integra a edição após confirmação', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('/explorar/definicoes/dados');
  const input = page.locator('#batchFile');
  await expect(page.locator('#chooseBatch')).toBeEnabled();
  await input.setInputFiles(json('{'));
  await expect(page.locator('#batchMessage')).toContainText('JSON inválido');
  await input.setInputFiles(json(JSON.stringify(edition)));
  await expect(page.locator('#batchSummary')).toContainText('buzzvel.com');
  await page.locator('#cancelBatch').click();
  await expect(page.locator('#batchPreview')).toBeHidden();
  await expect(page.locator('#chooseBatch')).toBeFocused();
  expect(await page.evaluate((k) => localStorage.getItem(k), dataKey)).toBeNull();
  await input.setInputFiles(json(JSON.stringify(edition)));
  await expect(page.locator('#batchSummary')).toBeVisible();
  await Promise.all([page.waitForEvent('load'), page.locator('#applyBatch').click()]);
  await expect(page.locator('#chooseBatch')).toBeEnabled();
  expect(
    await page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), dataKey),
  ).toEqual(edition);
  await page.locator('#leaveSources').click();
  const added = page.locator('#list .item[data-id=ext-teste]');
  await expect(added).toHaveCount(1);
  await expect(added).toContainText('Programador de teste');
  await expect(page.locator('#list .item')).toHaveCount(60);
  expect(errors).toEqual([]);
});

test('uma edição ilegível fica preservada sem bloquear a consulta das vagas', async ({ page }) => {
  await page.addInitScript((key) => localStorage.setItem(key, 'incompleto'), dataKey);
  await page.goto('/explorar/definicoes/dados');
  await expect(page.locator('#batchMessage')).toContainText('importação está suspensa');
  await expect(page.locator('#chooseBatch')).toBeDisabled();
  await page.locator('#leaveSources').click();
  await expect(page.locator('#list .item')).toHaveCount(59);
  expect(await page.evaluate((k) => localStorage.getItem(k), dataKey)).toBe('incompleto');
});

test('exporta apenas avaliações válidas e descarta uma pré-visualização ao sair da página', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'cv-ai.panel.local.cv-ai-local-fit-v1',
      JSON.stringify({ 'ext-ficticia': 4, 'ext-invalida': 9 }),
    );
  });
  await page.goto('/explorar/definicoes/dados');
  const download = page.waitForEvent('download');
  await page.locator('#exportRatings').click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('avaliacoes-locais.json');
  const reader = await file.createReadStream();
  let payload = '';
  reader.setEncoding('utf8');
  for await (const part of reader) payload += part;
  expect(JSON.parse(payload)).toEqual({
    v: 1,
    ratings: [{ id: 'ext-ficticia', value: 4, label: 'Bom encaixe' }],
  });
  await page.locator('#batchFile').setInputFiles(json(JSON.stringify(edition)));
  await expect(page.locator('#batchSummary')).toBeVisible();
  await page.locator('[data-panel="applicationProfile"]').click();
  await expect(page.locator('#batchPreview')).toHaveCount(0);
  await page.goBack();
  await expect(page.locator('#chooseBatch')).toBeEnabled();
  await expect(page.locator('#batchPreview')).toBeHidden();
  expect(await page.evaluate((k) => localStorage.getItem(k), dataKey)).toBeNull();
});
