import { ProfilePage } from '../../../../../features/panel/settings/profile';
import { panelTitle } from '../../../../../features/panel/routes';
import { requirePanelOwner } from '../../../../../server/auth/panel';
import { CheckPanelOwner } from '../../../../../features/panel/controller';

export const metadata = { title: panelTitle('applicationProfile') };
export default async function Page() {
  const owner = await requirePanelOwner();
  return (
    <CheckPanelOwner owner={owner}>
      <ProfilePage />
    </CheckPanelOwner>
  );
}
