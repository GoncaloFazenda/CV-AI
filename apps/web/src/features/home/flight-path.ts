import { ease, portion } from './timing';

type Point = { x: number; y: number };
type Curve = [Point, Point, Point, Point];

// Evaluate position and tangent together. The nose always leads along the
// flight path, including when a reader scrubs back across the turn.
function follow([a, b, c, d]: Curve, t: number) {
  function axis(key: keyof Point) {
    const s = 1 - t;
    const start = s * s * a[key] + 2 * s * t * b[key] + t * t * c[key];
    const end = s * s * b[key] + 2 * s * t * c[key] + t * t * d[key];
    return { position: s * start + t * end, velocity: end - start };
  }
  const x = axis('x'),
    y = axis('y');
  return { x: x.position, y: y.position, angle: Math.atan2(y.velocity, x.velocity) };
}

export function flightPlan(start: Point, target: Point, diameter: number, narrow: boolean) {
  const relative = (x: number, y: number) => ({
    x: target.x + x * diameter,
    y: target.y + y * diameter,
  });
  const peak = narrow ? relative(0.21, -0.19) : relative(0.13, -0.45);
  const reach = diameter * (narrow ? 0.22 : 0.32);
  const climb: Curve = [
    start,
    { x: start.x + reach, y: start.y - reach * 0.554 },
    narrow ? relative(0.48, 0.015) : relative(0.43, -0.45),
    peak,
  ];
  const returnLeg: Curve = [
    peak,
    { x: 2 * peak.x - climb[2].x, y: 2 * peak.y - climb[2].y },
    narrow ? relative(-0.45, -0.03) : relative(-0.48, -0.17),
    target,
  ];
  return (t: number) => {
    const point = t < 0.5 ? follow(climb, t * 2) : follow(returnLeg, (t - 0.5) * 2);
    // Keep angles continuous as the tangent crosses the negative X axis.
    const facing = point.angle > 0 ? point.angle - Math.PI * 2 : point.angle;
    return {
      ...point,
      turn: facing + Math.atan(0.554),
      size: 0.057 + 0.943 * (1 - t) ** 2,
      bank: Math.sin(t * Math.PI) * 0.52 - Math.sin(t * 2 * Math.PI) * 0.17,
    };
  };
}

// A paper dart in model coordinates. Each crease has depth relative to
// the wing axis. Rolling changes the silhouette as well as the highlights.
const dart = [
  [1635, 47, 0],
  [100, 304, -353],
  [26, 390, -360],
  [289, 561, -47],
  [244, 867, -280],
  [371, 642, 48],
  [643, 920, 367],
] as const;
export function fold(bank: number) {
  const s = Math.sin(bank),
    c = Math.cos(bank);
  const [nose, tip, wing, left, keel, right, edge] = dart.map(([x, y, depth]) => {
    const radial = (x - 1635) * 0.39 + (y - 47) * 0.921;
    const shift = radial * (c - 1) - depth * s;
    return (x + 0.39 * shift).toFixed(1) + ' ' + (y + 0.921 * shift).toFixed(1);
  });
  return [
    'M' + nose + 'L' + tip + 'L' + wing + 'L' + left + 'Z',
    'M' + nose + 'L' + left + 'L' + keel + 'Z',
    'M' + nose + 'L' + keel + 'L' + right + 'Z',
    'M' + nose + 'L' + right + 'L' + edge + 'Z',
  ];
}

type Flight = ReturnType<typeof flightPlan>;
function contrail(plan: Flight, t: number, side: number) {
  // Both wake lines are sampled along the same curve as the plane. Narrow
  // their separation with distance, and taper at each end of the flight.
  const length = Math.min(t, 0.42);
  let d = '';
  for (let n = 0; n <= 36; n++) {
    const f = plan(t - length * (1 - n / 36));
    const gap = side * 17 * f.size;
    const x = f.x - Math.sin(f.angle) * gap,
      y = f.y + Math.cos(f.angle) * gap;
    d += (n ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d;
}

export function prepareFlight(root: HTMLElement) {
  const box = root.querySelector<HTMLElement>('[data-plane]')!;
  const dial = root.querySelector<HTMLElement>('[data-orbit]')!;
  const paper = box.querySelector<HTMLElement>('[data-paper]')!;
  const arrival = dial.closest<HTMLElement>('[data-home-stage]')!;
  const launch = box.closest<HTMLElement>('[data-home-stage]')!;
  const wings = Array.from(paper.querySelectorAll('path'));
  const trails = Array.from(box.querySelectorAll<SVGPathElement>('[data-wake]'));
  let plan: Flight;
  let start: Point;
  let previous = -1;
  function measure() {
    const from = box.getBoundingClientRect();
    const to = dial.getBoundingClientRect();
    const scale = 950 / from.width;
    const narrow = matchMedia('(max-width:760px)').matches;
    start = {
      x: (paper.offsetLeft + paper.offsetWidth * 0.5) * scale,
      y: (paper.offsetTop + paper.offsetHeight * 0.5) * scale,
    };
    const target = {
      x: (to.left + to.width * 0.5 - from.left) * scale,
      y:
        (to.top -
          arrival.getBoundingClientRect().top +
          to.height * 0.5 -
          from.top +
          launch.getBoundingClientRect().top) *
        scale,
    };
    plan = flightPlan(start, target, to.width * scale, narrow);
    previous = -1;
  }
  function paint(progress: number) {
    const t = ease(0.01, 0.76, progress);
    if (previous === t) return;
    previous = t;
    if (!t) {
      paper.style.removeProperty('transform');
      box.style.removeProperty('--airborne');
      box.style.removeProperty('--wake');
      box.style.removeProperty('--bank');
      box.style.removeProperty('--landing');
      return;
    }
    const pose = plan(t);
    const dx = (pose.x - start.x) / 9.5,
      dy = (pose.y - start.y) / 9.5;
    paper.style.transform =
      'translate3d(' +
      dx +
      'cqw,' +
      dy +
      'cqw,0) rotate(' +
      pose.turn +
      'rad) scale(' +
      pose.size +
      ')';
    box.style.setProperty('--airborne', String(ease(0.01, 0.12, t)));
    box.style.setProperty('--bank', pose.bank.toFixed(4));
    box.style.setProperty('--wake', String(portion(0.04, 0.21, t) * (1 - ease(0.64, 0.99, t))));
    box.style.setProperty('--landing', String(1 - ease(0.77, 0.96, t)));
    const shape = fold(pose.bank);
    wings.forEach((face, i) => face.setAttribute('d', shape[i]!));
    trails.forEach((line, i) => line.setAttribute('d', contrail(plan, t, i === 0 ? -1 : 1)));
  }
  return { measure, paint };
}
