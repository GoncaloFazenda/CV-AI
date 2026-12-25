import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../../features/panel/styles/panel.css';

export const metadata: Metadata = {
  title: 'Vagas · CV-AI · Local',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};
export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#080808',
  viewportFit: 'cover',
};
export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    // The demo sets the saved palette before painting, ahead of hydration.
    <html lang="pt-PT" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
