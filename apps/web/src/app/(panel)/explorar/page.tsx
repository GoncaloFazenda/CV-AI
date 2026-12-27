import { redirect } from 'next/navigation';
import { JobsPage } from '../../../features/panel/workspace/jobs';
import { legacyPanelPath, panelTitle } from '../../../features/panel/routes';

export const metadata = { title: panelTitle('inbox') };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ secao?: string | string[] }>;
}) {
  const params = await searchParams;

  const target = legacyPanelPath('/explorar', params.secao);
  if (target) redirect(target);
  return <JobsPage />;
}
