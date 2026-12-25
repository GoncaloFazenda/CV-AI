import { redirect } from 'next/navigation';
import { authConfig } from '../../server/auth/config';
import { legacyPanelPath } from '../../features/panel/routes';

export default async function Index({
  searchParams,
}: {
  searchParams: Promise<{ login?: string; secao?: string | string[] }>;
}) {
  const { login, secao } = await searchParams;
  if (login) redirect('/inicio?login=' + encodeURIComponent(login));
  if (authConfig()) redirect('/inicio');
  redirect(legacyPanelPath('/demo', secao) ?? '/demo');
}
