import { expect, test, type Page } from '@playwright/test';

async function start(page: Page, width: number, motion: 'reduce' | 'no-preference' = 'reduce') {
  await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
  await page.emulateMedia({ reducedMotion: motion });
  await page.goto('/home');
  const search = page.locator('#pesquisa');
  const tour = page.locator('#percurso');
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  return { search, tour };
}

test('uma pesquisa acompanha a pessoa da página inicial às vagas, sem as marcar como lidas', async ({
  page,
}) => {
  const { search, tour } = await start(page, 1440);
  await expect(search.getByRole('link', { name: 'Ver 47 vagas' })).toBeVisible();
  await search.getByRole('button', { name: 'Remoto', exact: true }).click();
  await search.getByRole('switch', { name: 'Só vagas com salário' }).click();
  await expect(search.getByRole('link', { name: 'Ver 1 vaga', exact: true })).toBeVisible();
  await expect(tour.getByText('Uma vaga encontrada', { exact: false })).toBeVisible();
  await expect(tour.getByRole('button', { name: 'Vaga seguinte' })).toHaveCount(0);
  await search.getByRole('button', { name: 'React', exact: true }).click();
  const link = search.getByRole('link', { name: 'Ver 3 vagas' });
  await expect(link).toHaveAttribute(
    'href',
    '/explorar#pesquisa=TypeScript&regime=remote&salario=1',
  );
  await search.getByRole('link', { name: 'Comparar aqui' }).click();
  await expect(tour).not.toHaveAttribute('data-guided', '');
  await tour.getByRole('button', { name: 'Usar fundo Maré a cores' }).click();
  const ids: string[] = [];
  for (let i = 0; i < 3; i++) {
    const href = await tour.getByRole('link', { name: 'Abrir esta vaga' }).getAttribute('href');
    ids.push(new URLSearchParams(href!.split('#')[1]).get('vaga')!);
    await tour.getByRole('button', { name: 'Vaga seguinte' }).click();
  }
  expect(new Set(ids).size).toBe(3);
  await link.click();
  await expect(page.locator('#app')).toHaveAttribute('data-ready', 'true');
  await expect(page).toHaveURL(/\/explorar$/);
  await expect(page.locator('#wallField')).toHaveAttribute('data-art', 'tide');
  await expect(page.locator('#salaryOnly')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#offerQuery')).toHaveValue('TypeScript');
  const jobs = page.locator('#list .item:not([hidden])');
  await expect(jobs).toHaveCount(3);
  expect(
    (await jobs.evaluateAll((els) => els.map((el) => el.getAttribute('data-id')))).sort(),
  ).toEqual(ids.sort());
  await expect(page.locator('#filters [data-filter=read] .n')).toHaveText('0');
  await expect(page.locator('#filters [data-filter=saved] .n')).toHaveText('0');
});

test('num ecrã curto a pesquisa recupera de zero resultados e permite abrir a única vaga', async ({
  page,
}) => {
  const { search, tour } = await start(page, 320);
  await page.setViewportSize({ width: 320, height: 568 });
  await search.getByRole('button', { name: 'Remoto', exact: true }).click();
  await search.getByRole('switch').click();
  await search.getByRole('button', { name: 'SQL', exact: true }).click();
  await expect(search.getByRole('status')).toContainText('Nenhuma vaga com esta combinação');
  await expect(search.locator('a[href^="/explorar"]')).toHaveCount(0);
  await expect(tour.getByText('Exemplos fora da pesquisa')).toBeVisible();
  await search
    .getByRole('button', { name: /Incluir salários|Ver todos os regimes|Retirar SQL/ })
    .click();
  await expect(search.locator('a[href^="/explorar"]')).toHaveCount(1);
  await search.getByRole('button', { name: 'Limpar', exact: true }).click();
  await expect(search.getByRole('link', { name: 'Ver 59 vagas' })).toBeVisible();
  await search.getByRole('button', { name: 'Node.js', exact: true }).click();
  await search.getByRole('button', { name: 'Python', exact: true }).click();
  await search.getByRole('link', { name: 'Ver a vaga aqui' }).click();
  await expect(tour.getByRole('link', { name: 'Abrir esta vaga' })).toHaveAttribute(
    'href',
    '/explorar#pesquisa=Node.js%2CPython&regime=all&vaga=nexorlio-junior-full-stack-developer',
  );
  expect(await page.locator('.site-scroll').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(
    0,
  );
  await tour.getByRole('link', { name: 'Abrir esta vaga' }).click();
  await expect(page.locator('#detailTitle')).toContainText('Junior Full-Stack Developer');
});

for (const width of [390, 1440]) {
  test(
    'o percurso responde ao scroll nos dois sentidos e respeita a redução de movimento a ' +
      width +
      ' px',
    async ({ page }) => {
      const { tour } = await start(page, width, 'no-preference');
      await expect(tour).toHaveAttribute('data-guided', '');
      const go = async (ratio: number, label: string) => {
        await tour.evaluate((el, p) => {
          const port = el.closest('.site-scroll')!;
          const range =
            el.getBoundingClientRect().height - (el.firstElementChild as HTMLElement).offsetHeight;
          port.scrollBy({
            top: el.getBoundingClientRect().top - port.getBoundingClientRect().top + p * range,
            behavior: 'instant',
          });
        }, ratio);
        await expect(tour.getByRole('button', { name: label, exact: true })).toHaveAttribute(
          'aria-pressed',
          'true',
        );
      };
      await go(0.06, 'Comparar');
      const next = tour.getByRole('button', { name: 'Vaga seguinte' });
      const origin = await next.boundingBox();
      await go(0.48, 'Escolher');
      await expect(tour.getByRole('button', { name: /Tecnologias/ })).toBeInViewport();
      await go(0.85, 'Acompanhar');
      // scrollIntoViewIfNeeded in Chromium can recenter a sticky descendant
      // against its normal-flow position. Interact at its visible position.
      const review = tour.getByRole('button', { name: 'Revisão', exact: true });
      await expect(review).toBeInViewport({ ratio: 1 });
      const rect = (await review.boundingBox())!;
      await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2);
      await expect(tour.getByRole('status')).toContainText('Confere as respostas');
      await expect.poll(() => next.boundingBox()).toEqual(origin);
      await go(0.08, 'Comparar');
      await expect.poll(() => next.boundingBox()).toEqual(origin);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(tour).not.toHaveAttribute('data-guided', '');
      await tour.getByRole('button', { name: 'Escolher', exact: true }).click();
      await expect(tour.getByRole('button', { name: /Tecnologias/ })).toBeVisible();
    },
  );
}

for (const width of [320, 1440]) {
  test(
    'o saldo das três cidades segue o valor líquido e a tipologia a ' + width + ' px',
    async ({ page }) => {
      await start(page, width);
      const city = page.locator('#simulador');
      const compare = city.getByRole('button', { name: 'Comparar cidades' });
      const input = city.getByRole('textbox');
      await input.fill('1700');
      await input.press('Enter');
      const top = () =>
        city.evaluate((el) => {
          const y = el.getBoundingClientRect().top;
          return ['h3', 'input', '[aria-controls="resultados-simulacao"]'].map(
            (q) => el.querySelector(q)!.getBoundingClientRect().top - y,
          );
        });
      const startPos = await top();
      await compare.click();
      const view = city.getByRole('group', { name: 'Saldo mensal por cidade em T1' });
      await expect(view.getByRole('button', { name: /Lisboa/ })).toContainText('−490 €');
      await expect(view.getByRole('button', { name: /Porto/ })).toContainText('−175 €');
      await expect(view.getByRole('button', { name: /Coimbra/ })).toContainText('+320 €');
      expect(await top()).toEqual(startPos);
      await city.getByRole('button', { name: 'T2', exact: true }).click();
      await input.fill('1648');
      await input.press('Enter');
      const coimbra = city.getByRole('button', { name: /Ver despesas de Coimbra/ });
      await expect(coimbra).toContainText('0 €');
      await coimbra.press('Enter');
      await expect(compare).toBeFocused();
      await expect(city.getByRole('heading', { name: 'Coimbra' })).toBeVisible();
      await expect(city.getByRole('status')).toContainText('Saldo mensal');
      expect(await top()).toEqual(startPos);
    },
  );
}
test('uma ligação direta mantém a secção à vista mesmo se a altura disponível mudar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/home#simulador');
  const tour = page.locator('#percurso');
  const title = page.locator('#budget-title');
  await expect(tour).toHaveAttribute('data-guided', '');
  await expect(title).toBeInViewport({ ratio: 1 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(tour).not.toHaveAttribute('data-guided', '');
  await expect(title).toBeInViewport({ ratio: 1 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(tour).toHaveAttribute('data-guided', '');
  await expect(title).toBeInViewport({ ratio: 1 });
});
test('voltar da ficha recupera as preferências, a vaga e o capítulo sem repetir a leitura', async ({
  page,
}) => {
  const { search, tour } = await start(page, 1440, 'no-preference');
  await search.getByRole('button', { name: 'Node.js', exact: true }).click();
  await search.getByRole('switch').click();
  await expect(search.getByRole('link', { name: 'Ver 2 vagas' })).toBeVisible();
  await search.getByRole('link', { name: 'Comparar aqui' }).click();
  await expect
    .poll(() => tour.evaluate((el) => Math.abs(el.getBoundingClientRect().top)))
    .toBeLessThan(2);
  await tour.getByRole('button', { name: 'Vaga seguinte' }).click();
  await tour.getByRole('button', { name: 'Escolher', exact: true }).click();
  const link = tour.getByRole('link', { name: 'Abrir esta vaga' });
  const selected = await link.getAttribute('href');
  expect(selected).toContain('vaga=present-technologies-258778');
  const scroller = page.locator('.site-scroll');
  const position = await scroller.evaluate((el) => el.scrollTop);
  await link.click();
  await expect(page.locator('#detailTitle')).toContainText('React Front-End Developer');
  await expect(page.locator('#list .item:not([hidden])')).toHaveCount(2);
  await expect(page.locator('#filters [data-filter=read] .n')).toHaveText('1');
  await page.goBack();
  await expect(link).toHaveAttribute('href', selected!);
  await expect(search.getByRole('link', { name: 'Ver 2 vagas' })).toBeVisible();
  await expect(tour.getByRole('button', { name: 'Escolher', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect
    .poll(() => scroller.evaluate((el, y) => Math.abs(el.scrollTop - y), position))
    .toBeLessThan(3);
  await page.goForward();
  await expect(page.locator('#list .item:not([hidden])')).toHaveCount(2);
  await expect(page.locator('#filters [data-filter=read] .n')).toHaveText('1');
  await page.goto('/home');
  await expect(search.getByRole('link', { name: 'Ver 47 vagas' })).toBeVisible();
});

test('um ID fora da pesquisa não abre nem marca outra vaga como lida', async ({ page }) => {
  await page.goto(
    '/explorar#pesquisa=Node.js%2CPython&regime=all&vaga=present-technologies-258778',
  );
  await expect(page.locator('#app')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('#list .item:not([hidden])')).toHaveCount(1);
  await expect(page.locator('#filters [data-filter=read] .n')).toHaveText('0');
  await expect(page.locator('#detailTitle')).not.toBeVisible();
});

for (const width of [319, 1440]) {
  test(
    'recuar e avançar entre capítulos move o conteúdo com o endereço a ' + width + ' px',
    async ({ page }) => {
      const { search, tour } = await start(page, width);
      if (width === 319) await page.setViewportSize({ width, height: 570 });
      const position = async (target: typeof search, top: number) => {
        await expect
          .poll(() => target.evaluate((el, y) => Math.abs(el.getBoundingClientRect().top - y), top))
          .toBeLessThan(2);
      };
      const margin = width < 900 ? 26 : 18;
      await page.getByRole('link', { name: 'Ver como funciona', exact: true }).click();
      await position(search, margin);
      await search.getByRole('link', { name: 'Comparar aqui' }).click();
      await position(tour, 0);
      await page.goBack({ waitUntil: 'commit' });
      await position(search, margin);
      await page.goBack({ waitUntil: 'commit' });
      await expect.poll(() => page.locator('.site-scroll').evaluate((el) => el.scrollTop)).toBe(0);
      await page.goForward({ waitUntil: 'commit' });
      await position(search, margin);
      await page.goForward({ waitUntil: 'commit' });
      await position(tour, 0);
    },
  );
}
