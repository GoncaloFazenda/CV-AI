'use client';
import type { ComponentPropsWithRef, ReactElement, ReactNode } from 'react';
import { useEffect, useState, useRef, useCallback } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as Popover from '@radix-ui/react-popover';
import { CircleAlert, Info, X } from 'lucide-react';
import { IconButton } from './controls';

// Radix keeps a closing layer mounted for its CSS exit. A second Escape during
// that brief interval belongs to the nearest surface that is still open.
function useExitEscape(open: boolean, close: () => void, layer: 'sheet' | 'popover') {
  useEffect(() => {
    if (!open) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.repeat || event.isComposing) return;
      if (!document.querySelector('.ui-menu[data-state="closed"]')) return;
      if (document.querySelector('.ui-options[data-state="open"]')) return;
      if (layer === 'sheet' && document.querySelector('.ui-popover[data-state="open"]')) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    }
    window.addEventListener('keydown', dismiss, true);
    return () => window.removeEventListener('keydown', dismiss, true);
  }, [open, close, layer]);
}

export function Surface({
  level = 'glass',
  children,
  className = '',
  ...props
}: ComponentPropsWithRef<'div'> & { level?: 'glass' | 'reading' | 'embedded' }) {
  return (
    <div
      {...props}
      className={'ui-surface ' + (level === 'glass' ? 'ui-card-face ' : '') + className}
      data-level={level}
    >
      {children}
    </div>
  );
}

type FlyoutProps = {
  trigger: ReactElement;
  label: string;
  children: ReactNode;
  side?: 'top' | 'bottom' | 'right' | 'left';
  align?: 'start' | 'center' | 'end';
  open?: boolean;
  onOpenChange?: (value: boolean) => void;
  className?: string;
  dismissOnScroll?: boolean;
};
export function Flyout({
  trigger,
  label,
  children,
  side = 'bottom',
  align = 'end',
  open,
  onOpenChange,
  className = '',
  dismissOnScroll = false,
}: FlyoutProps) {
  const [uncontrolled, setUncontrolled] = useState(false);
  const visible = open ?? uncontrolled;
  const button = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);
  const setOpen = useCallback(
    (next: boolean) => {
      if (next) moved.current = false;
      setUncontrolled(next);
      onOpenChange?.(next);
    },
    [onOpenChange],
  );

  // A note on a sticky surface can outlive its trigger. Scrolling inside
  // the popover still reads the note. Moving on must not pull the reader
  // back to the trigger when the closing animation finishes.
  useEffect(() => {
    if (!visible || !dismissOnScroll) return;
    // A scroll event may arrive a frame after the navigation that opened
    // this note. Only dismiss for a new movement of an ancestor.
    const origins = new Map<Element, [number, number]>();
    for (let node = button.current?.parentElement; node; node = node.parentElement) {
      origins.set(node, [node.scrollLeft, node.scrollTop]);
    }
    function leave(event: Event) {
      const node = event.target === document ? document.scrollingElement : event.target;
      if (!(node instanceof Element)) return;
      const start = origins.get(node);
      if (!start || (node.scrollLeft === start[0] && node.scrollTop === start[1])) return;
      moved.current = true;
      setOpen(false);
    }
    document.addEventListener('scroll', leave, true);
    return () => document.removeEventListener('scroll', leave, true);
  }, [visible, dismissOnScroll, setOpen]);
  useExitEscape(visible, () => setOpen(false), 'popover');
  return (
    <Popover.Root open={visible} onOpenChange={setOpen}>
      <Popover.Trigger ref={button} asChild>
        {trigger}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          aria-label={label}
          className={'ui-menu ui-popover ' + className}
          side={side}
          align={align}
          onCloseAutoFocus={(event) => {
            if (moved.current) event.preventDefault();
          }}
          sideOffset={10}
          collisionPadding={12}
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

type SheetProps = {
  title: string;
  description?: string;
  children: ReactNode;
  open: boolean;
  onOpenChange: (value: boolean) => void;
  className?: string;
  overlayClassName?: string;
  closeLabel?: string;
  trigger?: ReactElement;
  customHeader?: boolean;
};
export function Sheet({
  title,
  description,
  children,
  open,
  onOpenChange,
  className = '',
  overlayClassName = '',
  closeLabel = 'Fechar',
  trigger,
  customHeader = false,
}: SheetProps) {
  useExitEscape(open, () => onOpenChange(false), 'sheet');
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay className={'ui-overlay ' + overlayClassName}>
          <Dialog.Content
            className={'ui-sheet ' + className}
            {...(!description ? { 'aria-describedby': undefined } : {})}
            onOpenAutoFocus={(event) => {
              if (event.target instanceof HTMLElement) {
                event.preventDefault();
                event.target.focus({ preventScroll: true });
              }
            }}
          >
            {customHeader ? (
              <Dialog.Title className="ui-sr-only">{title}</Dialog.Title>
            ) : (
              <div className="ui-sheet-heading">
                <Dialog.Title>{title}</Dialog.Title>
                <Dialog.Close asChild>
                  <IconButton label={closeLabel} tone="quiet">
                    <X aria-hidden size={19} />
                  </IconButton>
                </Dialog.Close>
              </div>
            )}
            {description && (
              <Dialog.Description className="ui-description">{description}</Dialog.Description>
            )}
            {children}
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Tag({ children, matched = false }: { children: ReactNode; matched?: boolean }) {
  return (
    <span className="ui-tag" data-match={matched}>
      {children}
    </span>
  );
}
export function Meter({ label, value }: { label: string; value: number }) {
  const meter = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = meter.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    let visible = false;
    const sync = () =>
      el.classList.toggle(
        'shine',
        visible && !document.hidden && !document.querySelector('[aria-modal=true],dialog[open]'),
      );
    const watcher = new IntersectionObserver(
      ([entry]) => {
        visible = !!entry && entry.intersectionRatio > 0.25;
        sync();
      },
      { threshold: [0, 0.25, 0.5, 1] },
    );
    watcher.observe(el);
    const dialog = new MutationObserver(sync);
    dialog.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['open', 'aria-modal'],
    });
    document.addEventListener('visibilitychange', sync);
    return () => {
      watcher.disconnect();
      dialog.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  const percent = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
  return (
    <span
      role="meter"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      ref={meter}
      data-tone={percent < 60 ? 'low' : percent < 75 ? 'mid' : 'high'}
      className="fitGauge ui-meter"
    >
      <i style={{ width: percent + '%' }} aria-hidden="true">
        <span className="fitGauge-currentField">
          {Array.from({ length: 10 }, (_, i) => (
            <b key={i} className={i < 3 ? 'fitGauge-eddy' : 'fitGauge-bubble'} />
          ))}
        </span>
      </i>
    </span>
  );
}

export function Notice({
  children,
  action,
  error = false,
}: {
  children: ReactNode;
  action?: ReactNode;
  error?: boolean;
}) {
  const Icon = error ? CircleAlert : Info;
  return (
    <div className="ui-notice" role={error ? 'alert' : 'status'}>
      <Icon size={18} aria-hidden />
      <span>{children}</span>
      {action}
    </div>
  );
}

export function Empty({
  icon,
  title,
  children,
  action,
}: {
  icon?: ReactNode;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="ui-empty">
      {icon}
      <p>{title}</p>
      <div>{children}</div>
      {action}
    </div>
  );
}

export function Skeleton({ width = '100%', height = 14 }: { width?: string; height?: number }) {
  return <span className="ui-skeleton" style={{ width, height }} aria-hidden="true" />;
}
