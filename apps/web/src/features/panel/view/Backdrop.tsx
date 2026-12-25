import { Graphite } from '@cv-ai/ui/graphite';

export function Backdrop({ shared = false }: { shared?: boolean }) {
  return (
    <div id="wallField" data-shared={shared || undefined} aria-hidden="true">
      <Graphite className="wallpaper" />
      <span className="wallLayer" data-art="tide" />
      <span className="wallLayer" data-art="iris" />
      <span className="wallLayer" data-art="dusk" />
    </div>
  );
}
