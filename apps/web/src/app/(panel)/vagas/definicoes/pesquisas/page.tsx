import { SearchHistoryPage } from '../../../../../features/panel/settings/searches';
import { panelTitle } from '../../../../../features/panel/routes';
import { requirePanelOwner } from '../../../../../server/auth/panel';
import { CheckPanelOwner } from '../../../../../features/panel/controller';

export const metadata = { title: panelTitle('searchList') };
export default async function Page() {
  const owner = await requirePanelOwner();
  return (
    <CheckPanelOwner owner={owner}>
      <SearchHistoryPage />
    </CheckPanelOwner>
  );
}
