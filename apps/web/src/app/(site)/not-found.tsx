import { Surface, ButtonLink } from '@cv-ai/ui';

export default function NotFound() {
  return (
    <main className="fallback">
      <Surface level="reading">
        <h1>Página não encontrada</h1>
        <p>Verifica a ligação ou regressa ao início.</p>
        <ButtonLink href="/inicio" tone="primary">
          Voltar ao início
        </ButtonLink>
      </Surface>
    </main>
  );
}
