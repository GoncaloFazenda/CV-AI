import { ApplicationsPage } from '../../../../features/panel/workspace/applications';
import { panelTitle } from '../../../../features/panel/routes';
import { requirePanelOwner } from '../../../../server/auth/panel';
import { CheckPanelOwner } from '../../../../features/panel/controller';

export const metadata = { title: panelTitle('tasks') };
export default async function Page() {
  const owner = await requirePanelOwner();
  return (
    <CheckPanelOwner owner={owner}>
      <ApplicationsPage />
    </CheckPanelOwner>
  );
}
