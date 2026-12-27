'use client';
import { useEffect, useRef, useId } from 'react';
import { ChevronDown, List, Inbox, Layers } from 'lucide-react';
import { revealGlassMenu } from '@cv-ai/ui/menu-motion';

const animations = new WeakMap<HTMLElement, Animation>();
function stop(el: HTMLElement) {
  animations.get(el)?.cancel();
}
function motion(
  el: HTMLElement,
  frames: Keyframe[],
  duration: number,
  easing: string,
  fill: FillMode = 'none',
) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !el.animate) return;
  stop(el);
  const anim = el.animate(frames, { duration, easing, fill });
  animations.set(el, anim);
  return anim;
}

export type MenuSection = { id: string; name: string };
export function PageMenu({ sections }: { sections?: MenuSection[] }) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = root.current!;
    const trigger = box.querySelector('button')!;
    const pop = box.querySelector<HTMLElement>('.page-menu-panel')!;
    const menu = box.querySelector('nav')!;
    const glass = box.querySelector<HTMLElement>('.ui-menu-glass')!;
    const entries = Array.from(menu.querySelectorAll('a'));
    let links: HTMLAnchorElement[] = [];
    const abort = new AbortController();
    const opts = { signal: abort.signal };
    let open = false;
    function toggle(next: boolean, keyboard = false) {
      if (next === open) return;
      open = next;
      trigger.setAttribute('aria-expanded', String(next));
      if (next) pop.hidden = false;
      else if (keyboard) trigger.focus();
      pop.inert = !next;
      const a = revealGlassMenu(menu, glass, next, { motion, stop, animations });
      if (next) {
        links = entries.filter((link) => link.offsetWidth > 0);
        if (keyboard) links[0]?.focus();
        return;
      }
      if (a)
        a.onfinish = () => {
          if (!open) pop.hidden = true;
        };
      else pop.hidden = true;
    }
    trigger.addEventListener('click', (e) => toggle(!open, e.detail === 0), opts);
    box.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape') {
          toggle(false, true);
          return;
        }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault();
        const i = links.findIndex((l) => l === document.activeElement);
        toggle(true);
        const last = links.length - 1;
        const next =
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? last
              : e.key === 'ArrowDown'
                ? (i + 1) % links.length
                : i <= 0
                  ? last
                  : i - 1;
        links[next]?.focus();
      },
      opts,
    );
    const outside = (e: Event) => {
      if (!box.contains(e.target as Node)) toggle(false);
    };
    menu.addEventListener(
      'click',
      (e) => {
        if ((e.target as Element).closest('a')) toggle(false);
      },
      opts,
    );
    document.addEventListener('pointerdown', outside, opts);
    document.addEventListener('focusin', outside, opts);
    return () => {
      abort.abort();
      stop(glass);
      stop(menu);
    };
  }, []);
  return (
    <div ref={root} className="page-menu">
      <button aria-controls={id} aria-expanded="false" aria-label="CV-AI · Menu de navegação">
        <span>CV-AI</span>
        <ChevronDown size={16} />
      </button>
      <div className="page-menu-panel" hidden id={id}>
        <span className="ui-menu-glass" aria-hidden />
        <nav aria-label="Navegação">
          <a href="/explorar/candidaturas">
            <List size={20} />
            Candidaturas
          </a>
          <a href="/explorar">
            <Inbox size={20} />
            Vagas
          </a>
          <a href="/explorar/triagem">
            <Layers size={20} />
            Triagem
          </a>
          {sections && (
            <div className="landing-sections">
              {sections.map(({ id, name }) => (
                <a href={'#' + id} key={id}>
                  {name}
                </a>
              ))}
            </div>
          )}
        </nav>
      </div>
    </div>
  );
}
