import { expect, test, type Locator, type Page } from '@playwright/test';

async function open(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'none' });
  await page.goto('/home');
  await page.locator('[data-story="ready"]').waitFor();
  await page.evaluate(() => document.fonts.ready);
}

async function scrubbing(stage: Locator, progress: number, part: 'entry' | 'chapter' = 'chapter') {
  await stage.evaluate(
    (node, { progress, part }) => {
      const port = node.closest('.site-scroll')!;
      const natural = node.firstElementChild!.getBoundingClientRect().height;
      const run = node.getBoundingClientRect().height - natural;
      const start = node.getBoundingClientRect().top - port.getBoundingClientRect().top;
      port.scrollBy({
        top: start + (part === 'entry' ? (progress - 1) * natural : progress * run),
        behavior: 'instant',
      });
    },
    { progress, part },
  );
}

// Browser focus, assistive technology and pointer dispatch can all request
// a different scroll alignment for a button that is already on screen.
async function expectStableFrame(control: Locator) {
  const alignments = await control.evaluate(async (button) => {
    const port = button.closest('.site-scroll')!;
    const initial = port.scrollTop;
    let distance = 0;
    for (const block of ['end', 'center', 'start', 'nearest'] as const) {
      button.scrollIntoView({ block, behavior: 'instant' });
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      distance = Math.max(distance, Math.abs(initial - port.scrollTop));
    }
    return distance;
  });
  expect(alignments).toBeLessThan(3);
}

for (const [width, height] of [
  [319, 570],
  [375, 667],
  [1366, 768],
] as const) {
  test(
    'a viagem mantém o enquadramento ao avançar e recuar em ' + width + ' px',
    async ({ page }) => {
      await open(page, width, height);
      const hero = page.locator('#partida'),
        search = page.locator('#pesquisa'),
        review = page.locator('#percurso'),
        budget = page.locator('#simulador');
      await expect(review).toHaveAttribute('data-guided', '');
      await expect(budget).toHaveAttribute('data-guided', '');
      await scrubbing(search, 0.37, 'entry');
      await expect(hero).toHaveAttribute('data-leaving', '');
      await expect(search).toHaveAttribute('data-joining', '');
      const top = (el: Locator) =>
        el.locator('[data-home-stage]').evaluate((n) => Math.abs(n.getBoundingClientRect().top));
      for (const stage of [hero, search]) await expect.poll(() => top(stage)).toBeLessThan(1.1);
      const pose = () =>
        hero.locator('[data-paper]').evaluate((e) => (e as HTMLElement).style.transform);
      await expect.poll(pose).toContain('rotate');
      const before = await pose();
      await scrubbing(search, 0.56, 'entry');
      await expect.poll(pose).not.toBe(before);
      await scrubbing(search, 0.37, 'entry');
      await expect.poll(pose).toBe(before);
      await scrubbing(review, 0.48, 'entry');
      await expect(search).toHaveAttribute('data-dim', '');
      await expect(review).not.toHaveAttribute('data-dim', '');
      await expect.poll(() => top(review)).toBeLessThan(1.1);
      if (width > 900)
        await expect(
          page.getByRole('link', { name: 'Como funciona', exact: true }),
        ).toHaveAttribute('aria-current', 'location');
      // No ambiguous half-visible copy after pausing right at a change.
      for (const [at, label] of [
        [0.235, 'Escolher'],
        [0.612, 'Acompanhar'],
        [0.91, 'Acompanhar'],
        [0.224, 'Comparar'],
      ] as const) {
        await scrubbing(review, at);
        await expect(review.getByRole('button', { name: label, exact: true })).toHaveAttribute(
          'aria-pressed',
          'true',
        );
        await expect(review.locator('#process').locator('..')).toHaveCSS('opacity', '1');
        await expect.poll(() => top(review)).toBeLessThan(1.1);
      }
      await scrubbing(search, 0);
      await expect(search.getByRole('button', { name: 'React', exact: true })).toBeInViewport({
        ratio: 1,
      });
      await expect(page.locator('#inicio')).toHaveJSProperty('scrollWidth', width);
    },
  );

  test('o salário acompanha as cidades e a comparação em ' + width + ' px', async ({ page }) => {
    await open(page, width, height);
    const area = page.locator('#simulador');
    await expect(area).toHaveAttribute('data-guided', '');
    await scrubbing(area, 0.04);
    const input = area.getByRole('textbox');
    await input.fill('1700');
    await input.press('Enter');
    await area.getByRole('button', { name: 'T2', exact: true }).click();
    await expect(area.locator('output')).toContainText('885 €');
    const start = await input.boundingBox();
    for (const [at, name, difference] of [
      [0.386, 'Porto', '355 €'],
      [0.685, 'Coimbra', '52 €'],
      [0.12, 'Lisboa', '885 €'],
      [0.68, 'Coimbra', '52 €'],
    ] as const) {
      await scrubbing(area, at);
      await expect(area.getByRole('heading', { name, exact: true })).toBeVisible();
      await expect(area.getByRole('button', { name, exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await expect(area.locator('output')).toContainText(difference);
      await expect(area.getByRole('slider')).toHaveValue('1700');
      await expect
        .poll(async () => Math.abs((await input.boundingBox())!.y - start!.y))
        .toBeLessThan(1);
    }
    await scrubbing(area, 0.95);
    const comparison = area.getByRole('group', { name: 'Saldo mensal por cidade em T2' });
    await expect(comparison).toBeInViewport({ ratio: 1 });
    await expect(comparison.getByRole('button', { name: /Porto/ })).toContainText('−355 €');
    await expect(comparison.getByRole('button', { name: /Coimbra/ })).toContainText('+52 €');
    const porto = comparison.getByRole('button', { name: /Porto/ });
    await expectStableFrame(porto);
    await porto.click();
    await expect(area.getByRole('heading', { name: 'Porto', exact: true })).toBeVisible();
    await expect(area.getByRole('button', { name: 'Comparar cidades' })).toBeFocused();
    await expect(area.locator('output')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('#inicio')).toHaveJSProperty('scrollWidth', width);
  });
}

test('centrar os botões do cartão preserva o critério e o passo da candidatura', async ({
  page,
}) => {
  await open(page, 375, 667);
  const review = page.locator('#percurso');
  for (const [at, step, button] of [
    [0.41, 'Escolher', /Tecnologias/],
    [0.72, 'Acompanhar', /Rascunho/],
    [0.848, 'Acompanhar', /Revisão/],
    [0.985, 'Acompanhar', /Aprovação/],
  ] as const) {
    await scrubbing(review, at);
    const target = review.getByRole('button', { name: button });
    await expect(target).toBeInViewport({ ratio: 1 });
    await expect(review.locator('[data-frame-controls]')).toHaveCSS('transform', 'none');
    await expectStableFrame(target);
    await expect(review.getByRole('button', { name: step, exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  }
});

test('abrir um critério durante a mudança de etapa não perde a nota nem o foco', async ({
  page,
}) => {
  await open(page, 390, 844);
  const review = page.locator('#percurso');
  await scrubbing(review, 0);
  await review.getByRole('button', { name: 'Escolher', exact: true }).click();
  const top = await page.locator('#inicio').evaluate((port) => port.scrollTop);
  const details = review.getByRole('button', { name: /Tecnologias/ });
  await details.press('Enter');
  const note = page.getByRole('dialog', { name: 'Tecnologias' });
  await expect(note).toBeVisible();
  // Scroll events are queued. An event from before the note opened can
  // be delivered after focus has already moved into the popover.
  await page.locator('#inicio').dispatchEvent('scroll', { bubbles: false });
  await expect(details.locator('..')).toHaveCSS('transform', 'none');
  await expect(note).toHaveAttribute('data-state', 'open');
  await page.keyboard.press('Escape');
  await expect(details).toBeFocused();
  await expect(page.locator('#inicio')).toHaveJSProperty('scrollTop', top);
});

test('as três paisagens ficam prontas antes da primeira mudança de cidade', async ({ page }) => {
  await open(page, 1440, 900);
  await scrubbing(page.locator('#percurso'), 0.45);
  const pictures = page.locator('#simulador img');
  await expect(pictures).toHaveCount(3);
  await expect
    .poll(() =>
      pictures.evaluateAll((images) =>
        images.every(
          (img) => img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0,
        ),
      ),
    )
    .toBe(true);
});

test('centrar a seta no ecrã pequeno conserva o primeiro enquadramento', async ({ page }) => {
  await open(page, 319, 570);
  const next = page.getByRole('link', { name: 'Ver como funciona', exact: true });
  await next.evaluate((a) => a.scrollIntoView({ block: 'center', behavior: 'instant' }));
  expect(await page.locator('#inicio').evaluate((n) => n.scrollTop)).toBeLessThan(12);
  await next.click();
  await expect(page).toHaveURL(/#pesquisa$/);
  await expect(page.getByRole('link', { name: 'Comparar aqui' })).toBeInViewport({ ratio: 1 });
});

test('as setas conservam a posição na troca entre títulos de uma e duas linhas', async ({
  page,
}) => {
  await open(page, 375, 667);
  const search = page.locator('#pesquisa');
  await scrubbing(search, 0);
  for (const name of ['React', 'TypeScript', 'Node.js']) {
    await search.getByRole('button', { name, exact: true }).click();
  }
  await search.getByRole('switch', { name: 'Só vagas com salário' }).click();
  const tour = page.locator('#percurso');
  await scrubbing(tour, 0.05);
  const next = tour.getByRole('button', { name: 'Vaga seguinte', exact: true });
  const visible = tour.locator('.ui-surface:not([inert]) h3');
  await expect(next).toBeInViewport({ ratio: 1 });
  await expect(tour.locator('.ui-surface')).toHaveCount(1);
  const box = await next.boundingBox();
  for (let i = 0; i < 3; i++) {
    const title = await visible.innerText();
    await next.click();
    await expect(visible).not.toHaveText(title);
    await expect(tour.locator('.ui-surface')).toHaveCount(1);
    expect(await next.boundingBox()).toEqual(box);
  }
});

test('sem espaço ou com contraste forçado nenhuma etapa prende o scroll', async ({ page }) => {
  // Simulate the remaining area with the on-screen keyboard open.
  await open(page, 320, 432);
  await expect(page.locator('[data-guided]')).toHaveCount(0);
  const details = page.locator('#percurso');
  await details.getByRole('button', { name: 'Acompanhar', exact: true }).click();
  await expect(details.getByRole('button', { name: 'Rascunho' })).toBeVisible();
  await expect(details.getByRole('meter')).toHaveCount(0);
  await page.emulateMedia({ forcedColors: 'active' });
  await page.setViewportSize({ width: 1366, height: 768 });
  await expect(page.locator('[data-guided]')).toHaveCount(0);
  await page.locator('#simulador').getByRole('button', { name: 'Porto', exact: true }).click();
  await expect(page.locator('#simulador output')).toContainText('725 €');
});

test('a rotação, a altura do teclado e a redução de movimento preservam a cidade em edição', async ({
  page,
}) => {
  await open(page, 390, 844);
  const city = page.locator('#simulador');
  await scrubbing(city, 0.386);
  await expect(city.getByRole('heading', { name: 'Porto' })).toBeVisible();
  const input = city.getByRole('textbox');
  await input.fill('1700');
  for (const [width, height] of [
    [390, 480],
    [844, 390],
    [390, 844],
    [1366, 740],
  ] as const) {
    await page.setViewportSize({ width, height });
    await expect(input).toBeInViewport({ ratio: 1 });
    await expect(city.getByRole('button', { name: 'Porto', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('1700');
  }
  await input.press('Enter');
  await city.getByRole('button', { name: 'Comparar cidades' }).click();
  const expenses = city.locator('[aria-controls="resultados-simulacao"]');
  await expect(expenses).toHaveAccessibleName('Ver despesas de Porto');
  for (const reducedMotion of ['reduce', 'no-preference'] as const) {
    await page.emulateMedia({ reducedMotion });
    await expect(page.locator('[data-guided]')).toHaveCount(reducedMotion === 'reduce' ? 0 : 2);
    await expect(expenses).toBeInViewport({ ratio: 1 });
    await expect(expenses).toHaveAccessibleName('Ver despesas de Porto');
  }
  await scrubbing(city, 0.67);
  await expect(city.getByRole('heading', { name: 'Coimbra' })).toBeVisible();
  await scrubbing(city, 0.97);
  await expect(expenses).toHaveAccessibleName('Ver despesas de Coimbra');
  await expenses.click();
  await expect(city.getByRole('heading', { name: 'Coimbra' })).toBeVisible();
});

test('as notas deixam a página seguir e Escape mantém o ponto de leitura', async ({ page }) => {
  await open(page, 390, 844);
  const bill = page.locator('#simulador');
  const note = page.getByRole('dialog', { name: 'Detalhes da estimativa' });
  const more = bill.getByRole('button', { name: 'Como calculámos' });
  await scrubbing(bill, 0.04);
  await more.click();
  await expect(note).toBeVisible();
  await note.evaluate((el) => (el.scrollTop = 150));
  await expect(note).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(more).toBeFocused();
  await more.click();
  await expect(note).toBeVisible();
  const review = page.locator('#percurso');
  await scrubbing(review, 0.41);
  await expect(note).toBeHidden();
  const chapter = await review.evaluate((node) => node.closest('.site-scroll')!.scrollTop);
  await expect(review.getByRole('button', { name: 'Escolher', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.keyboard.press('Escape');
  const details = review.getByRole('button', { name: /Tecnologias/ });
  await expect(details).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#inicio')).toHaveJSProperty('scrollTop', chapter);
  // Target the stationary card. Chromium can recenter a sticky element
  // against its position in normal flow during scrollIntoViewIfNeeded.
  await expect(details.locator('..')).toHaveCSS('opacity', '1');
  const box = (await details.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.getByRole('dialog', { name: 'Tecnologias' })).toBeVisible();
  await scrubbing(review, 0.85);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(review.getByRole('button', { name: 'Revisão' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('o convite final abre a pesquisa escolhida e Voltar preserva o percurso e a navegação', async ({
  page,
}) => {
  await open(page, 1366, 768);
  const search = page.locator('#pesquisa');
  await scrubbing(search, 0);
  await search.getByRole('button', { name: 'Node.js', exact: true }).click();
  await search.getByRole('switch', { name: 'Só vagas com salário' }).click();
  const link = search.getByRole('link', { name: 'Ver 2 vagas' });
  await expect(link).toBeVisible();

  const tour = page.locator('#percurso');
  await scrubbing(tour, 0.04);
  await tour.getByRole('button', { name: 'Usar fundo Maré a cores' }).click();
  const end = page.locator('section[aria-labelledby="start"]');
  await page
    .locator('#inicio')
    .evaluate((port) => port.scrollTo({ top: port.scrollHeight, behavior: 'instant' }));
  const openResults = end.getByRole('link', { name: 'Ver 2 vagas' });
  await expect(openResults).toBeInViewport({ ratio: 1 });
  await expect(openResults).toHaveAttribute('href', (await link.getAttribute('href'))!);
  await openResults.click();

  await expect(page.locator('#app')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('#wallField')).toHaveAttribute('data-art', 'tide');
  await expect(page.locator('#list .item:not([hidden])')).toHaveCount(2);
  await expect(page.locator('#salaryOnly')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#filters [data-filter=read] .n')).toHaveText('0');
  await page.goBack();
  await expect(openResults).toBeInViewport({ ratio: 1 });
  const cityLink = page.locator('a[data-chapter][href="#simulador"]');
  await cityLink.click();
  await expect(cityLink).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('#simulador').getByRole('slider')).toBeInViewport({ ratio: 1 });
  await page.locator('a[data-chapter][href="#pesquisa"]').click();
  await expect(link).toBeInViewport({ ratio: 1 });
  await expect(search.getByRole('button', { name: 'Node.js', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('o fundo escolhido na visita está visível antes de a demonstração ficar interativa', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem(
      'cv-ai.appearance.v1',
      JSON.stringify({
        backdrop: 'tide',
        neutralUI: true,
        neutralBackdrop: false,
        material: 'auto',
      }),
    );
  });

  // Keep the initial document and stylesheet visible while external scripts
  // are still in flight. Screenshots after hydration missed this colour flash.
  let resume!: () => void;
  const paused = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() === 'script') await paused;
    await route.continue();
  });
  const scene = page.locator('#wallField');
  const sea = scene.locator('.wallLayer[data-art=tide]');
  const hue = page.locator('#appearanceButton .icon');
  let initialColor;
  try {
    await page.goto('/explorar', { waitUntil: 'commit' });
    await expect(sea).toHaveCSS('opacity', '1');
    await expect(scene).toHaveCSS('filter', 'none');
    await expect(page.locator('#app')).not.toHaveAttribute('data-ready', 'true');
    initialColor = await hue.evaluate((node) => getComputedStyle(node).color);
  } finally {
    resume();
  }

  await expect(page.locator('#app')).toHaveAttribute('data-ready', 'true');
  await expect(scene).toHaveAttribute('data-art', 'tide');
  await expect(hue).toHaveCSS('color', initialColor);
  await expect(sea).toHaveCSS('opacity', '1');
  await expect(scene).toHaveCSS('filter', 'none');
});
