'use client';
import Link from 'next/link';
import { Button, Surface } from '@cv-ai/ui';

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="fallback">
      <Surface level="reading">
        <h1>Não foi possível abrir esta página</h1>
        <p role="alert">Tenta novamente. As alterações que já guardaste mantêm-se.</p>
        <Button onClick={() => retry()} tone="primary">
          Tentar novamente
        </Button>
        <Link href="/">Voltar ao início</Link>
      </Surface>
    </main>
  );
}
