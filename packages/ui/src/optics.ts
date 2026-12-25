export function installOptics(defs: SVGElement, selector: string, dynamic = false) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const controller = new AbortController();
  let watch: ResizeObserver | undefined;
  let observer: MutationObserver | undefined;
  document.addEventListener(
    'pointermove',
    (e) => {
      if (reduced.matches || e.pointerType !== 'mouse') return;
      const el =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>('button.glass,.ui-glass-control')
          : null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--x', e.clientX - r.left + 'px');
      el.style.setProperty('--y', e.clientY - r.top + 'px');
    },
    { passive: true, signal: controller.signal },
  );

  /* Um mapa de normais por forma. As margens curvas refratam o próprio fundo,
   incluindo texto e ícones em movimento sob os controlos. Não há animação em repouso. */
  const svgNS = 'http://www.w3.org/2000/svg',
    maps = new Map<string, string>();
  function makeLens(w: number, h: number, r: number) {
    const key = w + '-' + h + '-' + r;
    const cached = maps.get(key);
    if (cached) return cached;
    if (maps.size > 50) return '';
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    // This small bitmap is written from memory and immediately encoded.
    // Avoid waiting for a GPU readback while the first frame is painting.
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) return '';
    const pixels = ctx.createImageData(w, h);
    const edge = Math.min(11, r * 0.44);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const u = x + 0.5 - w / 2,
          v = y + 0.5 - h / 2;
        const a = Math.max(0, Math.abs(u) - w / 2 + r),
          b = Math.max(0, Math.abs(v) - h / 2 + r);
        const len = Math.hypot(a, b),
          d = Math.max(0, r - len),
          t = Math.min(1, d / edge);
        const curve = (1 - t) * (1 - t) * (1 + 1.6 * t);
        const f = len ? (curve * 119) / len : 0;
        const k = 4 * (y * w + x);
        pixels.data[k] = 128 - Math.sign(u) * a * f;
        pixels.data[k + 1] = 128 - Math.sign(v) * b * f;
        pixels.data[k + 2] = 128;
        pixels.data[k + 3] = 255;
      }
    ctx.putImageData(pixels, 0, 0);
    const id = 'opt-' + key;
    const value = 'url(#' + id + ')';
    const filter = document.createElementNS(svgNS, 'filter');
    for (const [name, v] of Object.entries({
      id,
      x: 0,
      y: 0,
      width: '100%',
      height: '100%',
      'color-interpolation-filters': 'sRGB',
    }))
      filter.setAttribute(name, String(v));
    const img = document.createElementNS(svgNS, 'feImage');
    img.setAttribute('href', c.toDataURL());
    img.setAttribute('width', '100%');
    img.setAttribute('height', '100%');
    img.setAttribute('preserveAspectRatio', 'none');
    img.setAttribute('result', 'map');
    const displace = document.createElementNS(svgNS, 'feDisplacementMap');
    for (const [name, v] of Object.entries({
      in: 'SourceGraphic',
      in2: 'map',
      scale: 23,
      xChannelSelector: 'R',
      yChannelSelector: 'G',
    }))
      displace.setAttribute(name, String(v));
    filter.append(img, displace);
    defs.append(filter);
    maps.set(key, value);
    return value;
  }
  if (
    CSS.supports('backdrop-filter', 'blur(1px) url(#test)') &&
    !CSS.supports('-webkit-touch-callout', 'none') &&
    !matchMedia('(prefers-contrast:more)').matches
  ) {
    watch = new ResizeObserver((entries) => {
      // Measure every control before changing filter definitions or styles.
      const shapes: { el: HTMLElement; w: number; h: number; radius: number }[] = [];
      for (const entry of entries) {
        const el = entry.target as HTMLElement,
          w = el.offsetWidth,
          h = el.offsetHeight;
        if (w < 20 || h < 20 || w > 760 || h > 460) continue;
        const r = Math.min(w / 2, h / 2, parseFloat(getComputedStyle(el).borderTopLeftRadius));
        shapes.push({ el, w, h, radius: Math.round(r) });
      }
      for (const { el, w, h, radius } of shapes) {
        const lens = makeLens(w, h, radius);
        if (el.style.getPropertyValue('--lens') !== lens) el.style.setProperty('--lens', lens);
      }
    });

    function visit(node: Node, added: boolean) {
      if (!(node instanceof Element)) return;
      const bind = (el: Element) => (added ? watch?.observe(el) : watch?.unobserve(el));
      if (node.matches(selector)) bind(node);
      node.querySelectorAll(selector).forEach(bind);
    }
    visit(document.body, true);
    if (dynamic) {
      observer = new MutationObserver((records) => {
        for (const r of records) {
          r.removedNodes.forEach((n) => visit(n, false));
          r.addedNodes.forEach((n) => visit(n, true));
        }
      });
      observer.observe(document.body, { subtree: true, childList: true });
    }
  }

  return () => {
    controller.abort();
    observer?.disconnect();
    watch?.disconnect();
    defs.replaceChildren();
  };
}
