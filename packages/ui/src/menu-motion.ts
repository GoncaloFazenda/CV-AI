type MenuMotion = {
  motion: (
    el: HTMLElement,
    frames: Keyframe[],
    duration: number,
    easing: string,
    fill?: FillMode,
  ) => Animation | undefined;
  stop: (el: HTMLElement) => void;
  animations: WeakMap<HTMLElement, Animation>;
};
export function revealGlassMenu(
  menu: HTMLElement,
  skin: HTMLElement,
  opening: boolean,
  { motion, stop, animations }: MenuMotion,
) {
  const running = animations.get(skin)?.playState === 'running';
  const base = running ? getComputedStyle(skin).transform : opening ? 'scale(.78,.48)' : 'none';
  const alpha = running ? getComputedStyle(skin).opacity : opening ? 0 : 1;
  const from = running ? getComputedStyle(menu).opacity : opening ? 0 : 1;
  stop(skin);
  stop(menu);
  if (opening) {
    motion(
      skin,
      [
        { opacity: alpha, transform: base, easing: 'cubic-bezier(.18,.72,.23,1)' },
        { opacity: 1, transform: 'scale(1.019,1.016)', offset: 0.52, easing: 'ease-in-out' },
        { opacity: 1, transform: 'scale(.997,.996)', offset: 0.76, easing: 'ease-out' },
        { opacity: 1, transform: 'none' },
      ],
      362,
      'linear',
    );
    return motion(menu, [{ opacity: from }, { opacity: 1 }], 196, 'cubic-bezier(.35,.03,.24,1)');
  }
  // A base recolhe para o botão. O conteúdo perde contraste antes de a
  // superfície encurtar, sem comprimir as letras nem gerar overflow.
  const exit = running ? 194 : 244;
  const fold = running ? 'cubic-bezier(.36,.1,.38,1)' : 'cubic-bezier(.48,.04,.3,1)';
  const frames: Keyframe[] = [{ opacity: alpha, transform: base }];
  if (!running) frames.push({ opacity: 0.99, transform: 'scale(1.007,1.005)', offset: 0.13 });
  if (!running) frames.push({ opacity: 0.8, transform: 'scale(.966,.88)', offset: 0.55 });
  frames.push({ opacity: 0, transform: 'scale(.83,.51)' });
  motion(skin, frames, exit, fold, 'forwards');
  return motion(
    menu,
    [{ opacity: from }, { opacity: 0, offset: 0.6 }, { opacity: 0 }],
    exit,
    'cubic-bezier(.31,.18,.38,1)',
    'forwards',
  );
}
