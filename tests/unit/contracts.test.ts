import { changeJob, job, newJob, profile } from '@cv-ai/contracts';
import { exampleJobs, exampleProfile } from '../support/jobs';
import { payParts } from '../../apps/web/src/features/workspace/pay';
import { readBody } from '../../apps/web/src/server/input';

const input = {
  company: 'Teste',
  title: 'Frontend',
  location: '',
  workMode: 'hybrid',
  salary: null,
  url: null,
  description: '',
  technologies: [],
};

test('as amostras seguem o mesmo contrato dos dados de conta', () => {
  const jobs = exampleJobs(new Date(0)).map((value) => job.parse(value));
  expect(new Set(jobs.map((value) => value.id)).size).toBe(jobs.length);
  expect(profile.parse(exampleProfile)).toEqual(exampleProfile);
});
test.each([
  'javascript:alert(1)',
  'http://example.org',
  'https://user:pass@example.org',
  '//example.org',
])('rejeita uma origem inadequada %s', (url) => {
  expect(newJob.safeParse({ ...input, url }).success).toBe(false);
});
test('a escrita não aceita proprietário, identificador ou campos fora da operação', () => {
  expect(newJob.safeParse({ ...input, ownerId: 'another' }).success).toBe(false);
  expect(changeJob.safeParse({ saved: true, id: 'another' }).success).toBe(false);
  expect(profile.safeParse({ ...exampleProfile, ownerId: 'another' }).success).toBe(false);
  expect(changeJob.safeParse({}).success).toBe(false);
  expect(changeJob.safeParse({ rating: 6 }).success).toBe(false);
  expect(changeJob.safeParse({ rating: 2.5 }).success).toBe(false);
  expect(changeJob.parse({ rating: null })).toEqual({ rating: null });
});
test('salário sem número não conta como vaga remunerada', () => {
  expect(newJob.safeParse({ ...input, salary: 'A negociar' }).success).toBe(false);
  expect(newJob.safeParse({ ...input, salary: '$45k–80k' }).success).toBe(true);
});
test('o destaque do salário separa apenas unidades explícitas', () => {
  expect(payParts('35 – 40 €/hora')).toMatchObject({
    amount: '35 – 40 €',
    caption: 'Valor por hora',
  });
  expect(payParts('32 000 € brutos/ano')).toMatchObject({
    amount: '32 000 €',
    caption: 'Salário bruto por ano',
  });
  expect(payParts('3 200 € líquidos/mês').caption).toBe('Salário líquido por mês');
  expect(payParts('até 45 000 € com variável')).toMatchObject({
    amount: 'até 45 000 € com variável',
    caption: 'Salário publicado',
    suffix: '',
  });
});
test('recusa JSON malformado, tipo incorreto e corpo excessivo antes de usar a base de dados', async () => {
  const request = (body: string, type = 'application/json') =>
    new Request('https://example.org/', {
      method: 'PATCH',
      body,
      headers: { 'Content-Type': type },
    });
  for (const sample of [
    request('{'),
    request('{"read":true}', 'text/plain'),
    request(' '.repeat(65537) + '{"read":true}'),
  ]) {
    await expect(readBody(sample, changeJob)).rejects.toMatchObject({ code: 'invalid_request' });
  }
  await expect(readBody(request('{"saved":true}'), changeJob)).resolves.toEqual({ saved: true });
});
