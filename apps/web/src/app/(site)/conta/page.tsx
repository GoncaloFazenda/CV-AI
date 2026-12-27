import { requirePanelOwner } from '../../../server/auth/panel';
import { Workspace } from '../../../features/workspace/workspace';

export const metadata = { title: 'Conta e vagas pessoais' };
export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ login?: string }>;
}) {
  await requirePanelOwner();
  return <Workspace logoutFailed={(await searchParams).login === 'logout'} />;
}
