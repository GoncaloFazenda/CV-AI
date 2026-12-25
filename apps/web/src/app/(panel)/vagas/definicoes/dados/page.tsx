import { LocalDataPage } from '../../../../../features/panel/settings/data';
import { panelTitle } from '../../../../../features/panel/routes';
import { requirePanelOwner } from '../../../../../server/auth/panel';
import { CheckPanelOwner } from '../../../../../features/panel/controller';

export const metadata = { title: panelTitle('localData') };
export default async function Page() {
  const owner = await requirePanelOwner();
  return (
    <CheckPanelOwner owner={owner}>
      <LocalDataPage />
    </CheckPanelOwner>
  );
}
