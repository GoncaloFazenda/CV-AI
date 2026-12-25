import { HistoryPage } from '../../../../features/panel/workspace/history';
import { panelTitle } from '../../../../features/panel/routes';
import { requirePanelOwner } from '../../../../server/auth/panel';
import { CheckPanelOwner } from '../../../../features/panel/controller';

export const metadata = { title: panelTitle('log') };
export default async function Page() {
  const owner = await requirePanelOwner();
  return (
    <CheckPanelOwner owner={owner}>
      <HistoryPage />
    </CheckPanelOwner>
  );
}
