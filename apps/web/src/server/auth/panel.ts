import 'server-only';
import { cache } from 'react';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { authConfig } from './config';

// Cache only within this render. A shared layout can outlive a session,
// so each private page independently requests the verified identity.
export const requirePanelOwner = cache(async () => {
  const jar = await cookies();
  const config = authConfig();
  if (!config) redirect('/inicio?login=config');
  const client = createServerClient(config.url, config.key, {
    cookies: { getAll: () => jar.getAll(), setAll: () => {} },
  });
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) redirect('/inicio?login=session');
  return data.user.id;
});
