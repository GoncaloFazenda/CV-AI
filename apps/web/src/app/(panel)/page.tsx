import { redirect } from 'next/navigation';
import { currentOwner } from '../../server/auth/panel';
import { legacyPanelPath } from '../../features/panel/routes';

export default async function Index({
  searchParams,
}: {
  searchParams: Promise<{ login?: string; secao?: string | string[] }>;
}) {
  const { login, secao } = await searchParams;
  if (login) redirect('/home?login=' + encodeURIComponent(login));
  if (await currentOwner()) redirect(legacyPanelPath('/vagas', secao) ?? '/vagas');
  redirect('/home');
}
