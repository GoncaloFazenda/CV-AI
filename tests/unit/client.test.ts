import { accountClient } from '../../apps/web/src/features/workspace/client';

const original = global.fetch;
afterEach(() => {
  global.fetch = original;
});

test('um erro de rede não se transforma em sucesso', async () => {
  global.fetch = jest.fn().mockRejectedValue(new Error('segredo'));
  await expect(accountClient.list()).rejects.toMatchObject({ code: 'unavailable' });
});
test('não imprime a mensagem livre de um servidor intermédio', async () => {
  global.fetch = jest
    .fn()
    .mockResolvedValue(
      Response.json({ error: { code: 'forbidden', message: 'private-data' } }, { status: 403 }),
    );
  await expect(accountClient.list()).rejects.toMatchObject({
    code: 'forbidden',
    message: expect.not.stringContaining('private-data'),
  });
});
test('verifica o corpo mesmo quando a resposta HTTP é positiva', async () => {
  global.fetch = jest.fn().mockResolvedValue(Response.json({ jobs: [{}] }));
  await expect(accountClient.list()).rejects.toMatchObject({ code: 'unexpected' });
});
