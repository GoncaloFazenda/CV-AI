import 'server-only';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { authConfig } from './config';
import { verifiedOwner } from './server';
export const requirePanelOwner = cache(async () => {
  await cookies();
  const config = authConfig();
  if (!config) redirect('/inicio?login=config');
  const id = await verifiedOwner(config).catch(() => redirect('/inicio?login=unavailable'));
  if (!id) redirect('/inicio?login=session');
  return id;
});
