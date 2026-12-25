// Pre-render just the base vector at its native resolution. Reuse it
// under the live colour, light and glass layers in moving compositions.
import { writeFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { chromium } from '@playwright/test';
import { Graphite } from '../packages/ui/src/graphite';
import config from '../playwright.config';

const source = renderToStaticMarkup(createElement(Graphite));
const browser = await chromium.launch(config.use?.launchOptions);
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  await page.setContent(
    '<style>body{margin:0}svg{display:block;width:100%;height:100%}</style>' + source,
  );
  const devtools = await page.context().newCDPSession(page);
  const texture = await devtools.send('Page.captureScreenshot', { format: 'webp', quality: 96 });
  await writeFile('packages/ui/src/graphite.webp', Buffer.from(texture.data, 'base64'));
} finally {
  await browser.close();
}
