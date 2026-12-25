import { TriagePage } from '../../../../features/panel/workspace/triage';
import { panelTitle } from '../../../../features/panel/routes';
import { requirePanelOwner } from '../../../../server/auth/panel';
import { CheckPanelOwner } from '../../../../features/panel/controller';

export const metadata = { title: panelTitle('find') };
export default async function Page() {
  const owner = await requirePanelOwner();
  return (
    <CheckPanelOwner owner={owner}>
      <TriagePage />
    </CheckPanelOwner>
  );
}
