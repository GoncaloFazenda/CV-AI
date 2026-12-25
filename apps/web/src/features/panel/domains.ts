export function siteOf(url: string) {
  const host = new URL(url).hostname.replace(/^www\./, '');
  return host.endsWith('.ashbyhq.com') ? 'ashbyhq.com' : host;
}
