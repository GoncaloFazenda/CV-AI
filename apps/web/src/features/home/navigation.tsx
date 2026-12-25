'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { Brand } from '../../shared/brand';
import { AppearanceMenu } from '../../shared/appearance';
import styles from './home.module.css';

const sections = [
  { id: 'pesquisa', name: 'Pesquisa' },
  { id: 'percurso', name: 'Como funciona' },
  { id: 'simulador', name: 'Custo de vida' },
  { id: 'perguntas', name: 'Perguntas frequentes' },
];

export function Navigation({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = ref.current!;
    const viewport = header.closest('.site-scroll')!;
    // Initial fragments must land before the walkthrough reserves extra
    // scroll distance. Smooth navigation is for subsequent user actions.
    viewport.setAttribute('data-navigable', '');
    const links = Array.from(header.querySelectorAll<HTMLAnchorElement>('a[data-chapter]'));
    // Back/Forward can remount the story after hydration without replacing
    // this header. Resolve the current nodes instead of retaining detached ones.
    const ids = links.map((link) => link.hash.slice(1));
    const main = viewport.querySelector('main')!;
    let frame = 0;
    let current = -1;
    let elevated = false;
    function update() {
      frame = 0;
      const compact = viewport.scrollTop > 60;
      const targets = ids.map((id) => document.getElementById(id));
      const line = Math.min(viewport.clientHeight * 0.38, 295);
      // A pinned composition can already own the screen while the
      // section's fragment is still below it. Follow the visible title.
      const joining = targets.findIndex((section) => section?.hasAttribute('data-joining'));
      const next =
        joining >= 0
          ? joining - Number(targets[joining]!.hasAttribute('data-dim'))
          : targets.findIndex((section) => {
              if (!section) return false;
              const bounds = section.getBoundingClientRect();
              return bounds.top <= line && bounds.bottom >= line;
            });
      if (elevated !== compact) {
        elevated = compact;
        header.toggleAttribute('data-elevated', compact);
      }
      if (current === next) return;
      links[current]?.removeAttribute('aria-current');
      links[next]?.setAttribute('aria-current', 'location');
      current = next;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    // History restores the document scroll, but this page scrolls inside
    // its own viewport. Follow same-document traversals in that viewport.
    // A cross-document return has its own, more precise, reading position.
    function followFragment() {
      const { hash } = location;
      if (!hash || hash === '#topo') {
        viewport.scrollTo({ top: 0 });
        return;
      }
      const id = hash.slice(1);
      if (ids.includes(id)) document.getElementById(id)?.scrollIntoView({ block: 'start' });
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(main);
    resize.observe(viewport);
    viewport.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('hashchange', followFragment);
    update();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      viewport.removeAttribute('data-navigable');
      viewport.removeEventListener('scroll', schedule);
      window.removeEventListener('hashchange', followFragment);
    };
  }, []);

  return (
    <header ref={ref} className={styles.navbar}>
      <Brand sections={sections} />
      <nav className={styles.links} aria-label="Nesta página">
        {sections.map(({ id, name }) => (
          <a key={id} href={'#' + id} data-chapter>
            {name}
          </a>
        ))}
      </nav>
      <div className={styles.tools}>
        <AppearanceMenu preview />
        {children}
      </div>
    </header>
  );
}
