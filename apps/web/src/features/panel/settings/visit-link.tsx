import { Glyph } from '../workspace/common';

export function VisitLink({ url, name }: { url: string; name: string }) {
  return (
    <a
      className="sourceLink"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      referrerPolicy="no-referrer"
      aria-label={'Abrir ' + name + ' noutro separador'}
    >
      Abrir
      <Glyph name="external" />
    </a>
  );
}
