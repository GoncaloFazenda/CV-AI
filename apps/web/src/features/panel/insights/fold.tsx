import { useRef, useState, type ReactNode, type KeyboardEvent } from 'react';
import { Glyph } from '../workspace/common';

export function Chevron() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" width="18" height="18">
      <path
        d="m5 8 5 5 5-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Each disclosure owns its keyboard handling. Escape closes the innermost
// open level before the panel's own document-level shortcut can run.
export function Fold({
  name,
  title,
  tag,
  children,
}: {
  name: string;
  title: string;
  tag?: string;
  children: ReactNode;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const id = 'living-' + name;
  function toggle() {
    setOpen(!open);
    if (open) return;
    requestAnimationFrame(() => {
      const button = trigger.current;
      if (!button?.isConnected || button.getAttribute('aria-expanded') !== 'true') return;
      const scroller = button.closest<HTMLElement>('#detailBody');
      const dock = document.getElementById('decisionDock');
      if (!scroller || !dock) return;
      const rect = button.getBoundingClientRect();
      const available = dock.getBoundingClientRect().top - rect.bottom;
      const top =
        scroller.getBoundingClientRect().top +
        (parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0);
      if (available < 190 && rect.top > top)
        scroller.scrollBy({
          top: Math.min(rect.top - top, 190 - available),
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
    });
  }
  function escape(event: KeyboardEvent) {
    if (
      !open ||
      event.key !== 'Escape' ||
      event.defaultPrevented ||
      event.target instanceof HTMLSelectElement
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    setOpen(false);
    trigger.current?.focus();
  }
  return (
    <>
      <button
        type="button"
        ref={trigger}
        className="costSwitch"
        id={id + '-toggle'}
        aria-controls={id}
        aria-expanded={open}
        onClick={toggle}
        onKeyDown={escape}
      >
        {name === 'main' && (
          <span className="costGlyph" aria-hidden="true">
            <Glyph name="home" />
          </span>
        )}
        <span className="costLabel">{title}</span>
        {tag && <small>{tag}</small>}
        <Chevron />
      </button>
      <div
        className={'costFold' + (open ? ' isOpen' : '')}
        id={id}
        inert={!open}
        onKeyDown={escape}
      >
        <div>{children}</div>
      </div>
    </>
  );
}

export function Bill({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
