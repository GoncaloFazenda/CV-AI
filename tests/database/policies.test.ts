import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { provision, alice, bob } from '../support/postgres';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { withUser } from '../../apps/web/src/server/db/queries';
import type { NewJob } from '@cv-ai/contracts';

const input: NewJob = {
  company: 'Exemplo',
  title: 'Designer',
  location: '',
  workMode: 'remote',
  salary: null,
  url: 'https://example.org/a',
  description: '',
  technologies: ['React'],
};

test('a migração protege duas contas na mesma ligação Postgres', async (t) => {
  const { pg, db } = await provision();
  t.after(() => pg.close());
  await migrate(db, { migrationsFolder: 'apps/web/migrations' });
  await assert.rejects(
    withUser(db, alice, (s) => s.list()),
    /Invalid runtime DB role/,
  );
  await pg.exec('SET ROLE cv_ai_web');
  const a = await withUser(db, alice, async (s) => {
    await s.updateProfile({
      name: 'Alice',
      role: '',
      location: '',
      technologies: ['React', 'react'],
    });
    const first = await s.add(input);
    assert.ok(first);
    assert.equal(await s.add(input), null);
    assert.equal('ownerId' in first, false);
    return first;
  });
  await t.test(
    'as permissões não permitem ver dados ou atribuir proprietários sem identidade',
    async () => {
      assert.deepEqual((await pg.query('select * from cv_ai.jobs')).rows, []);
      assert.deepEqual((await pg.query('select * from cv_ai.profiles')).rows, []);
      await assert.rejects(
        pg.query("insert into cv_ai.profiles(owner_id,name) values($1,'Spoof')", [bob]),
        /row-level security/,
      );
      await assert.rejects(pg.query('delete from cv_ai.jobs'), /permission denied/);
    },
  );
  await t.test('as consultas e as políticas bloqueiam a outra conta', async () => {
    await withUser(db, bob, async (s) => {
      assert.deepEqual(await s.list(), []);
      assert.equal((await s.profile()).name, 'O meu perfil');
      assert.equal(await s.change(a.id, { saved: true }), null);
      assert.ok(await s.add(input));
      await s.updateProfile({ name: 'Bob', role: '', location: '', technologies: [] });
    });
    await pg.exec('BEGIN');
    await pg.query("select set_config('request.jwt.claim.sub',$1,true)", [bob]);
    assert.deepEqual((await pg.query('select id from cv_ai.jobs where id=$1', [a.id])).rows, []);
    assert.deepEqual((await pg.query('select name from cv_ai.profiles')).rows, [{ name: 'Bob' }]);
    assert.equal(
      (await pg.query('update cv_ai.jobs set rating=5 where id=$1', [a.id])).affectedRows,
      0,
    );
    await assert.rejects(
      pg.query(
        "insert into cv_ai.jobs(owner_id,title,company,work_mode) values($1,'A','B','remote')",
        [alice],
      ),
      /row-level security/,
    );
    await pg.exec('ROLLBACK');
  });
  await t.test('o dono pode atualizar sem perder o histórico de leitura', async () => {
    await withUser(db, alice, async (s) => {
      assert.deepEqual((await s.profile()).technologies, ['React']);
      assert.equal((await s.list()).length, 1);
      const read = await s.change(a.id, { read: true });
      const saved = await s.change(a.id, { read: true, saved: true, rating: 4 });
      assert.ok(saved?.savedAt && read?.readAt);
      assert.equal(read.readAt, saved.readAt);
      assert.equal(saved.rating, 4);
      const unread = await s.change(a.id, { read: false, rating: null });
      assert.equal(unread?.readAt, null);
      assert.equal(unread?.savedAt, saved.savedAt);
    });
    assert.deepEqual((await pg.query('select id from cv_ai.jobs')).rows, []);
  });
});
