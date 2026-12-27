import { test, expect, type Page } from '@playwright/test';

const section = async (page: Page, id: 'tasks' | 'find' | 'inbox') => {
  await page.locator('#pagesButton').click();
  await page.locator('#routes [data-page="' + id + '"]').click();
  await expect(page.locator('#app')).toHaveAttribute('data-section', id);
};
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('ligação direta, atualizar, voltar e avançar preservam o percurso entre áreas', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('/explorar?secao=candidaturas');
  await expect(page).toHaveURL(/\/explorar\/candidaturas$/);
  await expect(page.locator('#stream .workGroup')).toHaveCount(3);
  await expect(page.locator('#list .item, #sourcesPanel')).toHaveCount(0);
  const frame = await page.locator('#top').elementHandle();
  await expect(page.getByRole('link', { name: 'Histórico de candidaturas' })).toHaveAttribute(
    'href',
    '/explorar/historico',
  );
  await expect(page.getByRole('link', { name: 'Definições' })).toHaveAttribute(
    'href',
    '/explorar/definicoes',
  );
  await page.locator('#activityButton').click();
  await expect(page).toHaveURL(/\/explorar\/historico$/);
  await expect(page.locator('#pageTitle')).toHaveText('Histórico de candidaturas');
  await expect(page.locator('#activityButton')).toHaveAttribute('href', '/explorar/candidaturas');
  await page.locator('#settingsButton').click();
  await expect(page).toHaveURL(/\/explorar\/definicoes$/);
  await expect(page.getByRole('link', { name: 'Voltar', exact: true })).toHaveAttribute(
    'href',
    '/explorar/historico',
  );
  await expect(page.locator('#sourcesList')).toBeVisible();
  await expect(page.locator('#searchList, #localData, #applicationProfile')).toHaveCount(0);
  await page.locator('[data-panel="sourcesList"]').press('ArrowRight');
  await expect(page).toHaveURL(/\/explorar\/definicoes\/pesquisas$/);
  await expect(page.locator('#searchRows article').first()).toBeVisible();
  await expect(page.locator('#sourcesList')).toHaveCount(0);
  await page.goBack();
  await expect(page.locator('#checkedOn')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#app')).toHaveAttribute('data-section', 'log');
  await page.goForward();
  await expect(page.locator('#checkedOn')).toBeVisible();
  await page.locator('#leaveSources').click();
  await expect(page).toHaveURL(/\/explorar\/historico$/);
  await expect(page.locator('#pageTitle')).toHaveText('Histórico de candidaturas');
  await page.locator('#activityButton').click();
  await expect(page).toHaveURL(/\/explorar\/candidaturas$/);
  expect(await frame?.evaluate((el) => el === document.getElementById('top'))).toBe(true);
  await page.reload();
  await expect(page.locator('#stream .workGroup')).toHaveCount(3);
  await page.goto('/explorar?secao=triagem');
  await expect(page).toHaveURL(/\/explorar\/triagem$/);
  await expect(page.locator('.feedRow.triage')).toHaveCount(52);
  expect(errors).toEqual([]);
});

for (const width of [390, 1440]) {
  test('os filtros e a posição pertencem a cada lista a ' + width + ' px', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/explorar');
    await expect(page.locator('#app')).toHaveAttribute('data-ready', 'true');
    await expect(page.locator('#sourcesPanel')).toHaveCount(0);
    await page.locator('#salaryOnly').click();
    await page.locator('#sortOffers').click();
    await page.locator('[data-sort=fit]').click();
    const list = page.locator('#list');
    await expect(list.locator('article:not([hidden])')).toHaveCount(13);
    await list.evaluate((el) => (el.scrollTop = 372));
    const position = await list.evaluate((el) => el.scrollTop);
    expect(position).toBeGreaterThan(300);
    await section(page, 'find');
    await expect(page.locator('#salaryOnly')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#list .item')).toHaveCount(0);
    const triage = page.locator('#stream');
    await expect(triage.locator('article')).toHaveCount(52);
    await triage.evaluate((el) => (el.scrollTop = 466));
    const other = await triage.evaluate((el) => el.scrollTop);
    await page.goBack();
    await expect(page.locator('#sortLabel')).toHaveText('Maior encaixe');
    await expect(page.locator('#salaryOnly')).toHaveAttribute('aria-pressed', 'true');
    await expect(list.locator('article:not([hidden])')).toHaveCount(13);
    await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBe(position);
    await page.goForward();
    await expect(page.locator('#app')).toHaveAttribute('data-section', 'find');
    await expect.poll(() => triage.evaluate((el) => el.scrollTop)).toBe(other);
    await page.locator('#settingsButton').click();
    await expect(page.locator('#sourcesList')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#app')).toHaveAttribute('data-section', 'find');
    await expect.poll(() => triage.evaluate((el) => el.scrollTop)).toBe(other);
    await section(page, 'inbox');
    await expect(list.locator('article:not([hidden])')).toHaveCount(13);
    await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBe(position);
    expect(errors).toEqual([]);
  });
}

test('o perfil abre diretamente e os campos editados só são aplicados ao guardar', async ({
  page,
}) => {
  const path = '/explorar/definicoes/perfil';
  await page.goto(path);
  await expect(page.locator('#app')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('#sourcesList,#list .item,#searchList')).toHaveCount(0);
  const field = page.locator('#profile-fullName');
  await field.fill('Perfil de teste');
  await page.locator('[data-panel=localData]').click();
  await expect(page).toHaveURL(/\/explorar\/definicoes\/dados$/);
  await expect(page.locator('#chooseBatch')).toBeVisible();
  await page.goBack();
  await expect(field).toHaveValue('Perfil de teste');
  await page.reload();
  await expect(field).toHaveValue('');
  await field.fill('Exemplo de teste');
  await page.locator('#saveProfile').click();
  await expect(page.locator('#profileUpdate')).toHaveText(/Perfil guardado/);
  await page.reload();
  await expect(field).toHaveValue('Exemplo de teste');
  await page.locator('#leaveSources').click();
  await expect(page).toHaveURL(/\/explorar$/);
  await expect(page.locator('#list .item')).toHaveCount(59);
});

test('as rotas privadas não respondem com conteúdo a pedidos anónimos', async ({ request }) => {
  for (const path of [
    '/vagas/candidaturas',
    '/vagas/historico',
    '/vagas/triagem',
    '/vagas/definicoes',
    '/vagas/definicoes/dados',
    '/vagas/definicoes/pesquisas',
    '/vagas/definicoes/perfil',
  ]) {
    const denied = await request.get(path, { maxRedirects: 0 });
    expect(denied.status()).toBe(307);
    expect(denied.headers()['cache-control']).toContain('no-store');
    expect(denied.headers().location).toBe('/home');
  }
});

test.describe('primeira pintura antes do JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('o título e a área corretos vêm com cada endereço', async ({ page }) => {
    for (const [path, id, title] of [
      ['', 'inbox', 'Vagas'],
      ['/historico', 'log', 'Histórico de candidaturas'],
      ['/candidaturas', 'tasks', 'Candidaturas'],
      ['/triagem', 'find', 'Triagem'],
      ['/definicoes/perfil', 'settings', 'Definições'],
    ] as const) {
      await page.goto('/explorar' + path);
      await expect(page.locator('#app')).toHaveAttribute('data-section', id);
      await expect(page.locator('#pageTitle')).toHaveText(title);
      await expect(page.locator('#settingsButton')).toHaveAttribute('href', '/explorar/definicoes');
      await expect(page.locator('#activityButton')).toHaveAttribute(
        'href',
        id === 'log' ? '/explorar' : '/explorar/historico',
      );
      if (['find', 'tasks', 'inbox'].includes(id)) {
        await expect(page.locator('#routes [aria-checked=true]')).toHaveAttribute('data-page', id);
      }
    }
  });
});
test('o histórico das consultas conserva a paginação e mantém as fontes separadas', async ({
  page,
}) => {
  await page.goto('/explorar/definicoes/pesquisas');
  const entries = page.locator('#searchRows article');
  await expect(page.locator('#searchCount')).toContainText('145 consultas');
  await expect(entries).toHaveCount(100);
  await expect(page.locator('#pageLine')).toHaveText('1 de 2');
  await page.locator('#pageNext').press('Enter');
  await expect(page.locator('#searchList')).toBeFocused();
  await expect(entries).toHaveCount(45);
  const latest = await entries.first().innerText();
  await page.locator('[data-panel=sourcesList]').click();
  await expect(entries).toHaveCount(0);
  await expect(page.locator('#sourceRows .siteCard').first()).toBeVisible();
  await page.goBack();
  await expect(page.locator('#pageLine')).toHaveText('2 de 2');
  await expect(entries.first()).toHaveText(latest, { useInnerText: true });
  await page.locator('#pageBack').press('Enter');
  await expect(entries).toHaveCount(100);
  await expect(page.locator('#searchList')).toBeFocused();
});
