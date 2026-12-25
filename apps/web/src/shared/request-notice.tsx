'use client';
import Link from 'next/link';
import { Button, Notice } from '@cv-ai/ui';
import { RequestError } from '../features/workspace/client';

export function RequestNotice({ error, retry }: { error: Error; retry?: () => void }) {
  const known = error instanceof RequestError;
  const login = known && error.code === 'unauthorized';
  return (
    <Notice
      error
      action={
        login ? (
          <Link href="/">Entrar</Link>
        ) : (
          retry && <Button onClick={retry}>Tentar novamente</Button>
        )
      }
    >
      {known ? error.message : 'Não foi possível concluir a operação.'}
    </Notice>
  );
}
