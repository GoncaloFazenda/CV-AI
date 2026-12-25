'use client';
import { Graphite } from './graphite';
import { useAppearance } from './appearance';

export function Wallpaper({ cached = false }: { cached?: boolean }) {
  const { appearance } = useAppearance();
  return (
    <div
      data-backdrop={appearance.backdrop}
      data-neutral={appearance.neutralBackdrop}
      className="ui-wallpaper"
      aria-hidden="true"
    >
      {cached ? <div className="ui-graphite" /> : <Graphite />}
      <span data-scene="tide" />
      <span data-scene="orchid" />
      <span data-scene="amber" />
    </div>
  );
}
