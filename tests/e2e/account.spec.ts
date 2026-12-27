import { test, expect } from '@playwright/test';

test('autenticação de teste, perfil, gravação, isolamento e saída', async ({
  page,
  request,
  baseURL,
}) => {
  const external: string[] = [];
  await page.route('**/*', async (route) => {
    if (new URL(route.request().url()).hostname !== '127.0.0.1') {
      external.push(route.request().url());
      await route.abort();
      return;
    }
    await route.continue();
  });
  const denied = await request.get('/api/v1/jobs');
  expect(denied.status()).toBe(401);
  expect(denied.headers()['cache-control']).toContain('no-store');
  const redirect = await request.get('/vagas', { maxRedirects: 0 });
  expect(redirect.status()).toBe(307);
  await page.goto('/');
  await expect(page).toHaveURL(/\/home$/);
  await page.getByRole('button', { name: 'Entrar com Google' }).click();
  await expect(page).toHaveURL(baseURL + '/vagas');
  for (const path of ['/', '/home', '/inicio']) {
    await page.goto(path);
    await expect(page).toHaveURL(baseURL + '/vagas');
  }
  await expect(page.locator('#list .item')).toHaveCount(59);
  await page.locator('#settingsButton').click();
  await page.locator('[data-panel="localData"]').click();
  await page.getByRole('link', { name: 'Gerir conta e vagas pessoais' }).click();
  await expect(page).toHaveURL(baseURL + '/conta');
  await expect(page.getByText('A tua lista está vazia')).toBeVisible();
  expect(
    (await page.context().cookies()).some((c) => c.name.includes('session_token') && c.httpOnly),
  ).toBe(true);
  await page.getByRole('button', { name: 'O meu perfil' }).click();
  await page.getByLabel('Nome', { exact: true }).fill('Conta A');
  await page.getByLabel('Tecnologias que dominas').fill('CSS, TypeScript, React');
  await page.getByRole('button', { name: 'Guardar perfil' }).click();
  await expect(page.getByText('Perfil guardado.')).toBeVisible();
  await page.getByRole('button', { name: 'Adicionar vaga', exact: true }).first().click();
  await page.getByLabel('Cargo').fill('Web Developer');
  await page.getByLabel('Empresa').fill('Empresa A');
  await page.getByLabel('Ligação ao anúncio').fill('https://example.org/job-a');
  await page.getByLabel('Tecnologias', { exact: true }).fill('React, CSS');
  await page.getByRole('button', { name: 'Adicionar à lista' }).click();
  await expect(page.getByRole('heading', { name: 'Web Developer', level: 2 })).toBeVisible();
  const mine = await page.request.get('/api/v1/jobs');
  const { jobs } = await mine.json();
  expect(jobs).toHaveLength(1);
  expect(jobs[0]).not.toHaveProperty('ownerId');
  const id = jobs[0].id;
  const bob = { Authorization: 'Bearer example-bob-token' };
  const other = await page.request.get('/api/v1/jobs', { headers: bob });
  expect(await other.json()).toEqual({ jobs: [] });
  const profile = await page.request.get('/api/v1/profile', { headers: bob });
  expect((await profile.json()).profile.name).not.toEqual('Conta A');
  const cross = await page.request.patch('/api/v1/jobs/' + id, {
    headers: bob,
    data: { saved: true },
  });
  expect(cross.status()).toBe(404);
  const spoof = await page.request.patch('/api/v1/jobs/' + id, {
    headers: { Origin: baseURL! },
    data: { ownerId: 'another', read: true },
  });
  expect(spoof.status()).toBe(400);
  const foreign = await page.request.patch('/api/v1/jobs/' + id, {
    headers: { Origin: 'https://example.invalid' },
    data: { saved: true },
  });
  expect(foreign.status()).toBe(403);
  const duplicate = await page.request.post('/api/v1/jobs', {
    headers: { Origin: baseURL! },
    data: {
      title: 'Outra',
      company: 'Empresa A',
      location: '',
      workMode: 'remote',
      technologies: [],
      salary: null,
      description: '',
      url: 'https://example.org/job-a',
    },
  });
  expect(duplicate.status()).toBe(409);
  await page.getByRole('button', { name: 'Guardar', exact: true }).click();
  await expect(page.getByRole('button', { name: /Guardadas 1/ })).toBeVisible();
  await page.reload();
  await page
    .getByRole('button', { name: /Guardadas/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { name: 'Web Developer', level: 2 })).toBeVisible();
  await page.getByRole('button', { name: 'O meu perfil' }).click();
  await expect(page.getByLabel('Nome', { exact: true })).toHaveValue('Conta A');
  await page.getByRole('button', { name: 'Terminar sessão' }).click();
  await expect(page).toHaveURL(baseURL + '/home');
  await expect.poll(async () => (await page.request.get('/api/v1/jobs')).status()).toBe(401);
  expect(external).toEqual([]);
});

test('callback sem código regressa ao endereço fixo e não segue o destino fornecido', async ({
  request,
  baseURL,
}) => {
  const res = await request.get('/auth/callback?next=https://example.invalid', { maxRedirects: 0 });
  expect(res.status()).toBe(303);
  expect(res.headers().location).toBe(baseURL + '/?login=callback');
});

test('uma falha da API deixa o pedido visível e preserva a edição até nova tentativa', async ({
  page,
}) => {
  let firstRead = true;
  let submissions = 0;
  const failure = {
    status: 503,
    json: { error: { code: 'unavailable', message: 'texto interno do serviço' } },
  };
  await page.route('**/api/v1/profile', async (route) => {
    const request = route.request();
    if (request.method() === 'GET') {
      if (!firstRead) return route.continue();
      firstRead = false;
      return route.fulfill(failure);
    }
    submissions++;
    if (submissions === 1) return route.fulfill(failure);
    return route.fulfill({ json: { profile: request.postDataJSON() } });
  });
  await page.goto('/');
  await expect(page).toHaveURL(/\/home$/);
  await page.getByRole('button', { name: 'Entrar com Google' }).click();
  await expect(page).toHaveURL(/\/vagas$/);
  await page.goto('/conta');
  const alert = page.getByRole('alert').filter({ hasText: 'Não foi possível ligar' });
  await expect(alert).toBeVisible();
  await expect(page.getByText('texto interno do serviço')).toHaveCount(0);
  await alert.getByRole('button', { name: 'Tentar novamente' }).click();
  await expect(alert).toHaveCount(0);
  await page.getByRole('button', { name: 'O meu perfil' }).click();
  const name = page.getByLabel('Nome', { exact: true });
  await name.fill('Perfil de teste');
  const submit = page.getByRole('button', { name: 'Guardar perfil' });
  await submit.click();
  await expect(alert).toBeVisible();
  await expect(name).toHaveValue('Perfil de teste');
  await expect(page.getByText('texto interno do serviço')).toHaveCount(0);
  await expect(page.getByText('Perfil guardado.')).toHaveCount(0);
  await submit.click();
  await expect(page.getByText('Perfil guardado.')).toBeVisible();
  await page.getByRole('button', { name: 'O meu perfil' }).click();
  await expect(name).toHaveValue('Perfil de teste');
  expect(submissions).toBe(2);
});
