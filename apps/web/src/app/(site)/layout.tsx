import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { GlassProvider, Wallpaper } from '@cv-ai/ui';
import { AppearanceScript } from '@cv-ai/ui/appearance-script';
import { publicAppearanceKey } from '../../shared/appearance-key';
import '@cv-ai/ui/styles.css';
import './globals.css';

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const origin = URL.parse(
  process.env.APP_ORIGIN ||
    (host ? 'https://' + host : 'http://127.0.0.1:' + (process.env.PORT || 3000)),
);
export const metadata: Metadata = {
  metadataBase: origin && ['http:', 'https:'].includes(origin.protocol) ? origin.origin : undefined,
  title: { default: 'CV-AI', template: '%s · CV-AI' },
  description: 'Um espaço para organizar vagas, comparar tecnologias e guardar as que interessam.',
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: '#0b1420', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The script sets the saved material and palette on html before hydration.
    <html lang="pt-PT" suppressHydrationWarning>
      <head>
        <AppearanceScript storageKey={publicAppearanceKey} />
      </head>
      <body>
        <GlassProvider storageKey={publicAppearanceKey}>
          <Wallpaper />
          {children}
        </GlassProvider>
      </body>
    </html>
  );
}
