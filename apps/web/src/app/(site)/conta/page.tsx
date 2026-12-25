import { Workspace } from '../../../features/workspace/workspace';

export const metadata = { title: 'Conta e vagas pessoais' };
export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ login?: string }>;
}) {
  return <Workspace logoutFailed={(await searchParams).login === 'logout'} />;
}
