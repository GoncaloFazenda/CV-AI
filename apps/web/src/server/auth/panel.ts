import 'server-only';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { authConfig } from './config';
import { verifiedOwner } from './server';
export const currentOwner = cache(async () => {
  const config = authConfig();
  if (!config) return null;
  return verifiedOwner(config).catch(() => null);
});

export const requirePanelOwner = cache(async () => {
  await cookies();
  const config = authConfig();
  if (!config) redirect('/home?login=config');
  const id = await verifiedOwner(config).catch(() => redirect('/home?login=unavailable'));
  if (!id) redirect('/home?login=session');
  return id;
});
