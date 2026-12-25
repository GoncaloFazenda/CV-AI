import { SourcesPage } from '../../../../features/panel/settings/sources';
import { panelTitle } from '../../../../features/panel/routes';
import { requirePanelOwner } from '../../../../server/auth/panel';
import { CheckPanelOwner } from '../../../../features/panel/controller';

export const metadata = { title: panelTitle('sourcesList') };
export default async function Page() {
  const owner = await requirePanelOwner();
  return (
    <CheckPanelOwner owner={owner}>
      <SourcesPage />
    </CheckPanelOwner>
  );
}
