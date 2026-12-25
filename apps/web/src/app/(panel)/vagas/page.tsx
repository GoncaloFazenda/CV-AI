import { redirect } from 'next/navigation';
import { JobsPage } from '../../../features/panel/workspace/jobs';
import { legacyPanelPath, panelTitle } from '../../../features/panel/routes';
import { requirePanelOwner } from '../../../server/auth/panel';
import { CheckPanelOwner } from '../../../features/panel/controller';

export const metadata = { title: panelTitle('inbox') };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ login?: string; secao?: string | string[] }>;
}) {
  const params = await searchParams;
  if (params.login === 'logout') redirect('/conta?login=logout');
  const target = legacyPanelPath('/vagas', params.secao);
  if (target) redirect(target);
  const owner = await requirePanelOwner();
  return (
    <CheckPanelOwner owner={owner}>
      <JobsPage />
    </CheckPanelOwner>
  );
}
