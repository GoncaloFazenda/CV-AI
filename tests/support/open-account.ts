import { expect, type Page } from '@playwright/test';
import { normalizeJob, updateJob } from '@cv-ai/core';
import { randomUUID } from 'node:crypto';
import { exampleJobs, exampleProfile } from './jobs';

export async function openAccount(page: Page) {
  if (!page.url().endsWith('/conta')) {
    await page.goto('/inicio');
    await page.getByRole('button', { name: 'Entrar com Google' }).click();
    await expect(page).toHaveURL(/\/vagas$/);
  }
  let jobs = exampleJobs(new Date());
  await page.route('**/api/v1/profile', (route) =>
    route.fulfill({ json: { profile: exampleProfile } }),
  );
  await page.route('**/api/v1/jobs**', (route) => {
    const request = route.request();
    if (request.method() === 'GET') return route.fulfill({ json: { jobs } });
    const now = new Date().toISOString();
    if (request.method() === 'POST') {
      const input = normalizeJob(request.postDataJSON());
      if (input.url && jobs.some((j) => j.url === input.url))
        return route.fulfill({
          status: 409,
          json: { error: { code: 'duplicate', message: 'Duplicado' } },
        });
      const job = {
        ...input,
        id: randomUUID(),
        createdAt: now,
        readAt: null,
        rating: null,
        savedAt: null,
      };
      jobs.unshift(job);
      return route.fulfill({ json: { job } });
    }
    const id = request.url().split('/').pop();
    jobs = jobs.map((j) => (j.id === id ? updateJob(j, request.postDataJSON(), now) : j));
    return route.fulfill({ json: { job: jobs.find((j) => j.id === id) } });
  });
  await page.goto('/conta');
  await expect(page.getByRole('article')).toHaveCount(5);
}
