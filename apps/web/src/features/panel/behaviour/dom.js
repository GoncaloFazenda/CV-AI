export function bindDom(panelState) {
  const $ = (s) => document.querySelector(s),
    $$ = (s) => Array.from(document.querySelectorAll(s));
  const small = matchMedia('(max-width:850px)'),
    reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const list = $('#list'),
    sheet = $('#detail'),
    home = $('#home'),
    body = $('#detailBody');
  const icon = (name) =>
    `<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
  const btn = (a, t, style = 'primary') =>
    `<button class="pill glass ${style}" data-action="${a}">${t}</button>`;
  const announce = (text) => {
    $('#live').textContent = text;
  };
  const focusOn = (el) => el?.focus({ preventScroll: true });
  const ease = 'cubic-bezier(.18,.84,.21,1)';
  const animations = new WeakMap();
  function motion(el, frames, duration = 320, easing = ease, fill = 'none') {
    if (!el || reduced.matches || !el.animate) return;
    animations.get(el)?.cancel();
    const a = el.animate(frames, { duration, easing, fill });
    animations.set(el, a);
    return a;
  }
  function stop(el) {
    animations.get(el)?.cancel();
  }
  function finish(a, done) {
    if (a) a.onfinish = done;
    else done();
  }
  function readSaved(key) {
    try {
      return JSON.parse(panelState.storage.getItem(key)) || {};
    } catch {
      return {};
    }
  }
  const safe = (text) =>
    String(text ?? '').replace(
      /[&<>"']/g,
      (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
    );

  return {
    icon,
    readSaved,
    motion,
    finish,
    focusOn,
    $,
    stop,
    reduced,
    $$,
    announce,
    sheet,
    safe,
    body,
    list,
    small,
    btn,
    home,
    ease,
    animations,
  };
}
