import { test, expect, type Page } from '@playwright/test';

const visibleRows = '#list article:not([hidden])';
const first = (page: Page) => page.locator(visibleRows).first();

async function section(page: Page, destination: 'tasks' | 'find' | 'inbox') {
  await page.locator('#pagesButton').click();
  await page.locator('[data-page="' + destination + '"]').click();
  await expect(page.locator('#app')).toHaveAttribute('data-section', destination);
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/demo');
  await expect(page.locator('#app')).toHaveAttribute('data-ready', 'true');
});

test.describe('painel em ecrãs táteis', () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });

  test('o gesto lateral troca de separador e conserva a posição do anúncio', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await first(page).locator('.pick').tap();
    const sheet = page.locator('#detail');
    await expect(sheet).toBeVisible();
    await page.locator('#detailBody').evaluate((el) => (el.scrollTop = 340));
    await expect(page.locator('#readingContext')).toHaveCSS('opacity', '1');
    const before = await page.locator('#detailBody').evaluate((el) => el.scrollTop);
    const client = await page.context().newCDPSession(page);
    const swipe = async (start: number, end: number) => {
      const y = await page.evaluate((x) => {
        for (let top = 255; top < 610; top += 10) {
          const el = document.elementFromPoint(x, top);
          if (
            el?.closest('#detailBody') &&
            !el.closest('input,textarea,select,button,a,summary,label,.scroller:not(#detailBody)')
          )
            return top;
        }
        throw new Error('Sem superfície para o gesto');
      }, start);
      const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x: number) =>
        client.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
        });
      await touch('touchStart', start);
      for (let step = 1; step <= 6; step++)
        await touch('touchMove', start + ((end - start) * step) / 6);
      await touch('touchEnd', end);
    };
    await swipe(286, 75);
    await expect(sheet).toHaveAttribute('data-view', 'track');
    await expect(page.locator('#views [data-view=track]')).toHaveAttribute('aria-pressed', 'true');
    await swipe(80, 283);
    await expect(sheet).toHaveAttribute('data-view', 'job');
    await expect
      .poll(() => page.locator('#detailBody').evaluate((el) => el.scrollTop))
      .toBe(before);
    await page.locator('#actions [data-action=pass]').tap();
    await expect(page.locator('#decisionReceipt')).toContainText('Em Lidas');
    await expect(page.locator('#jobTerms .payGroup')).toContainText('45 000');
    await expect(page.locator('.departing')).toHaveCount(0);
    await page.locator('#detailBody').evaluate((el) => (el.scrollTop = 440));
    await expect(page.locator('#readingContext .contextTerm')).toContainText('45 000');
    await expect(page.locator('#readingContext .contextTerm')).toHaveCSS('opacity', '1');
  });

  test('mais tecnologias, detalhe móvel e rodapé em larguras de 320 a 820 px', async ({ page }) => {
    await first(page).locator('.pick').tap();
    await page.locator('.techSwitch button').tap();
    await expect(page.locator('.techSwitch button')).toHaveAttribute('aria-expanded', 'true');
    await page.locator('.techSwitch button').tap();
    await page.locator('#actions [data-action=shortlist]').tap();
    await expect(page.locator('#decisionReceipt')).toContainText('Em Guardadas');
    await expect(page.locator('.departing')).toHaveCount(0);
    for (const [width, height] of [
      [320, 568],
      [360, 740],
      [430, 932],
      [568, 320],
      [820, 1180],
    ] as const) {
      await page.setViewportSize({ width, height });
      await expect(page.locator('#views')).toBeVisible();
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBe(width);
      for (const selector of ['#detail', '#decisionDock', '#views']) {
        const box = await page.locator(selector).boundingBox();
        expect(box!.x).toBeGreaterThanOrEqual(-1);
        expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
        expect(box!.y + box!.height).toBeLessThanOrEqual(height + 1);
      }
    }
  });
});

test('catálogo completo, divisões, remuneração e filtros combinados', async ({ page }) => {
  const ids = await page
    .locator('#list .item')
    .evaluateAll((nodes) => nodes.map((el) => el.getAttribute('data-id')));
  expect(ids).toHaveLength(59);
  expect(new Set(ids).size).toBe(59);
  await expect(page.locator(visibleRows)).toHaveCount(59);
  await expect(page.locator('#list .cardPay')).toHaveCount(13);
  await expect(page.locator('#list .dateRule').first()).toBeVisible();
  await page.locator('#salaryOnly').click();
  await expect(page.locator(visibleRows)).toHaveCount(13);
  await page.locator('#scope').click();
  await page.locator('[data-scope=hybrid]').click();
  expect(await page.locator(visibleRows).count()).toBeGreaterThan(1);
  await page.locator('#origin').click();
  await page.locator('[data-origin=pt]').click();
  await page.locator('#sortOffers').click();
  await page.locator('[data-sort=fit]').click();
  await expect(page.locator('#sortLabel')).toHaveText('Maior encaixe');
  const results = await page.locator(visibleRows).evaluateAll((rows) =>
    rows.map((row) => ({
      pay: row.querySelector('.cardPay')?.textContent,
      origin: row.querySelector('.placeTag')?.textContent,
      score: parseInt(row.querySelector('.miniFit strong')!.textContent!, 10),
    })),
  );
  expect(results.length).toBeGreaterThan(1);
  for (const r of results) {
    expect(r.pay).toMatch(/\d/);
    expect(r.origin).toContain('Portugal');
  }
  expect(results.map((x) => x.score)).toEqual(results.map((x) => x.score).sort((a, b) => b - a));
  await page.reload();
  await section(page, 'find');
  await expect(page.locator('.feedRow.triage')).toHaveCount(52);
  await expect(page.locator('#list .item')).toHaveCount(0);
  const more = await page
    .locator('.feedRow.triage')
    .evaluateAll((nodes) => nodes.map((el) => el.getAttribute('data-id')));
  expect(new Set([...ids, ...more]).size).toBe(111);
  await expect(page.locator('.triage .cardPay')).toHaveCount(12);
  await page.locator('.triage [data-job]').first().click();
  await page.locator('#actions [data-action=keep]').click();
  await page.locator('#findFilter [data-facet=saved]').click();
  await expect(page.locator('.feedRow.triage')).toHaveCount(1);
  await page.locator('.triage .markUnread').click();
  await expect(page.locator('.triage .readLabel')).toHaveText('Por ler');
  await section(page, 'inbox');
  await expect(page.locator('#filters [data-filter=saved] .n')).toHaveText('0');
});

test('pesquisa, publicação, critérios de encaixe e orçamento T1 e T2', async ({ page }) => {
  await page.keyboard.press('/');
  const input = page.locator('#offerQuery');
  await expect(input).toBeFocused();
  await input.fill('Volkswagen');
  await expect(page.locator('#queryResults [data-result]')).toHaveCount(2);
  await expect(page.locator(visibleRows)).toHaveCount(59);
  await expect(page.locator('#filters [data-filter=read] .n')).toHaveText('0');
  await input.press('Enter');
  await expect(page.locator(visibleRows)).toHaveCount(2);
  await page.locator('[data-id="volkswagen-group-services-28979"] .pick').click();
  await expect(page.locator('#detailTitle time')).toHaveText('28/11/2026');
  await expect(page.locator('#jobTerms .payGroup')).toContainText('29 505');
  await expect(page.locator('#listingOpen a')).toHaveAttribute('href', /\/1421876933\/$/);
  await page.locator('#headerFit .estimate').click();
  for (const topic of ['Tecnologias', 'Nível e experiência', 'Autonomia e backend', 'Condições']) {
    await expect(page.locator('#scoreNotes')).toContainText(topic);
  }
  await page.keyboard.press('Escape');
  await page.locator('#living-main-toggle').click();
  const costs = page.locator('#localCosts');
  for (const term of ['T1', 'T2', 'Sobra mensal']) await expect(costs).toContainText(term);
  await page.locator('#living-main-toggle').click();
  await expect(page.locator('#living-main-toggle')).toHaveAttribute('aria-expanded', 'false');
});

test('marcador, leitura e avaliação mantêm os estados ao recarregar', async ({ page }) => {
  const card = first(page);
  const title = await card.locator('.role').innerText();
  const more = card.locator('.moreTech');
  const before = await more.boundingBox();
  await more.hover();
  await expect(page.locator('#techPop')).toBeVisible();
  expect(await more.boundingBox()).toEqual(before);
  await card.locator('.star').click();
  await expect(first(page).locator('.role')).not.toHaveText(title);
  await expect(page.locator('#detail')).toBeHidden();
  await expect(page.locator('#filters [data-filter=read] .n')).toHaveText('0');
  await page.locator('#filters [data-filter=saved]').click();
  await expect(first(page).locator('.role')).toHaveText(title);
  await first(page).locator('.pick').click();
  await page.locator('#toggleVote').click();
  await page.locator('[data-rate="4"]').click();
  await page.keyboard.press('Escape');
  await page.reload();
  await page.locator('#filters [data-filter=read]').click();
  await first(page).locator('.pick').click();
  await expect(page.locator('#toggleVote')).toHaveText('4 de 5');
  await page.locator('#close').click();
  await first(page).locator('.markUnread').click();
  await expect(page.locator('#filters [data-filter=read] .n')).toHaveText('0');
  await expect(page.locator('#filters [data-filter=saved] .n')).toHaveText('1');
});

test('a saída da ficha ampliada é animada e confirma o destino certo', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await first(page).locator('.pick').click();
  await page.locator('#enlarge').click();
  await expect(page.locator('#detail')).toHaveClass(/expanded/);
  for (const [action, target, text] of [
    ['shortlist', 'saved', 'Em Guardadas'],
    ['pass', 'read', 'Em Lidas'],
  ] as const) {
    const was = await page.locator('#detailTitle').innerText();
    const frames = await page
      .locator('#actions [data-action="' + action + '"]')
      .evaluate((button: HTMLButtonElement) => {
        button.click();
        const effect = document.querySelector('.departing')?.getAnimations()[0]?.effect;
        return effect instanceof KeyframeEffect ? effect.getKeyframes().length : 0;
      });
    expect(frames).toBe(49);
    await expect(page.locator('#detailTitle')).not.toHaveText(was);
    await expect(page.locator('#decisionReceipt b')).toHaveText(text);
    await expect(page.locator('#filters [data-arrival]')).toHaveAttribute('data-filter', target);
    await expect(page.locator('.departing')).toHaveCount(0);
    await expect(page.locator('#decisionReceipt')).toBeVisible();
  }
});

test('rascunho e histórico locais, sem transmissão de dados', async ({ page }) => {
  const writes: string[] = [];
  page.on('request', (req) => {
    if (req.method() !== 'GET') writes.push(req.url());
  });
  await first(page).locator('.star').click();
  await page.locator('#filters [data-filter=saved]').click();
  await first(page).locator('.pick').click();
  await page.locator('#actions [data-action=prepare]').click();
  await page.locator('#note').fill('Nota fictícia de teste');
  await page.locator('#close').click();
  await page.reload();
  await section(page, 'tasks');
  await expect(page.locator('#stream .workGroup')).toHaveCount(3);
  await page.locator('.unitOpen').click();
  await expect(page.locator('#detail')).toHaveAttribute('role', 'dialog');
  await page.locator('#views [data-view=track]').click();
  await expect(page.locator('#note')).toHaveValue('Nota fictícia de teste');
  await page.locator('#close').click();
  await page.locator('#activityButton').click();
  await expect(page.locator('#stream .logItem').first()).toBeVisible();
  await page.locator('#logFilter [data-facet=check]').click();
  await expect(page.locator('#stream .logItem')).toHaveCount(0);
  await page.locator('#logFilter [data-facet=work]').click();
  await expect(page.locator('#stream .logItem').first()).toBeVisible();
  expect(writes).toEqual([]);
});

test('aparência persistente e navegação nas definições', async ({ page }) => {
  await page.locator('#appearanceButton').click();
  await page.locator('#sceneChoice').click();
  await page.locator('button[data-scene=tide]').click();
  await page.locator('#monoScene').click();
  await page.locator('#monoUI').click();
  await page.reload();
  await expect(page.locator('body')).toHaveClass(/monoUI/);
  await expect(page.locator('#wallField')).toHaveAttribute('data-art', 'tide');
  await expect(page.locator('#wallField')).not.toHaveClass(/monochrome/);
  await page.locator('#settingsButton').click();
  await expect(page.locator('#checkedOn')).toHaveText('22/12/2026');
  await page.locator('[data-panel="searchList"]').click();
  await expect(page.locator('#searchList')).toBeVisible();
  await page.locator('#leaveSources').click();
  await expect(page.locator('#pageTitle')).toHaveText('Vagas');
});

for (const mode of ['nativo', 'alternativo'] as const) {
  test('o currículo permanece no dispositivo com o modo de PDF ' + mode, async ({ page }) => {
    // Exercise the real capability first, then simulate the opposite on
    // a separate page. Headless Chromium and desktop Brave may differ.
    const inline = await page.evaluate((simulateOther) => {
      const supported = navigator.pdfViewerEnabled !== false;
      if (!simulateOther) return supported;
      Object.defineProperty(navigator, 'pdfViewerEnabled', { value: !supported });
      return !supported;
    }, mode === 'alternativo');
    await page.locator('#showCv').click();
    const viewer = page.locator('#viewer');
    const frame = viewer.locator('iframe');
    const link = viewer.getByRole('link', { name: /Abrir o PDF da versão antiga/ });
    await expect(viewer).toBeVisible();
    await expect(frame).toHaveCount(0);
    await page.locator('#file-old').setInputFiles({
      name: 'teste.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4\n%%EOF'),
    });
    if (inline) {
      await expect(frame).toHaveAttribute('src', /^blob:/);
      await expect(frame).toHaveAttribute('referrerpolicy', 'no-referrer');
      await expect(link).toHaveCount(0);
    } else {
      await expect(frame).toHaveCount(0);
      await expect(link).toHaveAttribute('href', /^blob:/);
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
    await page.locator('#cvClose').click();
    await expect(viewer.locator('iframe, .cvLocalLink')).toHaveCount(0);
    await expect(page.locator('#file-old')).toHaveValue('');
  });
}

test('o avião abre a página inicial e o menu continua independente', async ({ page }) => {
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.locator('#pagesButton').click();
    await expect(page.locator('#routes')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.locator('.appicon').click();
    await expect(page).toHaveURL(/\/inicio$/);
    await page.getByRole('contentinfo').getByRole('link', { name: 'Sistema visual' }).click();
    await page.getByRole('link', { name: 'CV-AI, início' }).click();
    await page.getByRole('link', { name: 'Explorar demonstração' }).click();
    await expect(page.locator('#app')).toHaveAttribute('data-ready', 'true');
  }
  await page.locator('#appearanceButton').click();
  await page.locator('#sceneChoice').click();
  await page.locator('button[data-scene=tide]').click();
  await page.keyboard.press('Escape');
  await page.locator('.appicon').click();
  await expect(page.locator('html')).toHaveAttribute('data-ui-backdrop', 'tide');
  await page.getByRole('button', { name: 'Aparência' }).click();
  await page.getByRole('combobox', { name: 'Fundo' }).click();
  await page.getByRole('option', { name: 'Íris' }).click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'Explorar demonstração' }).click();
  await expect(page.locator('#wallField')).toHaveAttribute('data-art', 'iris');
});
