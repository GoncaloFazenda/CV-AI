'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { KeyboardEvent, ReactNode } from 'react';
import { panelPath, settingsPages, type PreferencePage } from '../routes';
import { usePanelBase } from '../controller';

const tabs = Object.keys(settingsPages) as PreferencePage[];

function moveFocus(event: KeyboardEvent<HTMLElement>) {
  const links = Array.from(event.currentTarget.querySelectorAll('a'));
  const i = links.findIndex((link) => link === event.target);
  if (i === -1 || event.altKey || event.ctrlKey || event.metaKey) return;
  const options: Record<string, number> = {
    ArrowRight: i + 1,
    ArrowDown: i + 1,
    ArrowUp: i - 1,
    ArrowLeft: i - 1,
    Home: 0,
    End: links.length - 1,
  };
  const next = options[event.key];
  if (next === undefined) return;
  const link = links[(next + links.length) % links.length];
  event.preventDefault();
  link?.focus();
  link?.click();
}

export function Preferences({ children }: { children: ReactNode }) {
  const base = usePanelBase();
  const pathname = usePathname();
  return (
    <section id="sourcesPanel" aria-labelledby="pageTitle">
      <div className="preferences">
        <nav id="preferencesNav" aria-label="Definições" onKeyDown={moveFocus}>
          {tabs.map((tab) => {
            const { icon, title } = settingsPages[tab];
            const href = panelPath(base, tab);
            const [label, ...rest] = title.split(' ');
            return (
              <Link
                className="routeControl"
                key={tab}
                href={href}
                prefetch={false}
                scroll={false}
                data-panel={tab}
                aria-label={title}
                aria-current={pathname === href ? 'page' : undefined}
              >
                <svg className="icon" aria-hidden="true" focusable="false">
                  <use href={'#i-' + icon} />
                </svg>
                <span>
                  {label}
                  {!!rest.length && <span className="prefLong">{' ' + rest.join(' ')}</span>}
                </span>
              </Link>
            );
          })}
        </nav>
        {children}
      </div>
    </section>
  );
}
