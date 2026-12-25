import { reframe } from '../../apps/web/src/features/home/geometry';
import {
  application,
  citiesTour,
  ease,
  handover,
  portion,
} from '../../apps/web/src/features/home/timing';
import { flightPlan, fold } from '../../apps/web/src/features/home/flight-path';

test('a entrada e a saída são reversíveis e mantêm o cenário nos dois limites', () => {
  expect(portion(40, 140, 10)).toBe(0);
  expect(portion(40, 140, 240)).toBe(1);
  expect(ease(0.25, 0.75, 0.5)).toBe(0.5);
  const frames = Array.from({ length: 101 }, (_, index) => handover(400 + index * 8, 400, 1200));
  expect(frames[0]).toMatchObject({ remain: 1, leaving: 0, joining: 0, reveal: 0 });
  expect(frames.at(-1)).toMatchObject({ remain: 0, leaving: 1, joining: 1, reveal: 1 });
  for (const [index, frame] of frames.entries()) {
    expect(frame.remain + frame.reveal).toBeGreaterThanOrEqual(1);
    expect(handover(1200 - index * 8, 400, 1200)).toEqual(frames[100 - index]);
  }
});

test('os botões param na mesma etapa que o scroll em ambos os sentidos', () => {
  for (const route of [application, citiesTour]) {
    route.positions.forEach((at, index) => {
      for (const delta of [-0.001, 0, 0.001]) {
        expect(route.sample(at + delta).step).toBe(index);
      }
    });
    const sequence = Array.from({ length: 101 }, (_, i) => route.sample(i / 100).step);
    expect([...new Set(sequence)]).toEqual(route.positions.map((_, i) => i));
    expect(sequence).toEqual([...sequence].sort((a, b) => a - b));
  }
  expect(application.sample(0.41).values).toMatchObject({ unfold: 1, follow: 0, connection: 0 });
  expect(application.sample(0.848).values.connection).toBeCloseTo(1);
  expect(application.sample(1).values.connection).toBe(2);
  expect(citiesTour.sample(0.385).values.panorama).toBe(1);
  expect(citiesTour.sample(0.685).values.panorama).toBe(2);
});

test.each([true, false])(
  'o avião chega ao mostrador sem inverter a tangente na curva (estreito %s)',
  (narrow) => {
    const start = { x: 646, y: 244 };
    const target = narrow ? { x: 492, y: -221 } : { x: 488, y: 355 };
    const flight = flightPlan(start, target, 708, narrow);
    expect(flight(0)).toMatchObject({ ...start, size: 1 });
    expect(flight(1)).toMatchObject(target);
    const left = flight(0.5 - 1e-6);
    const right = flight(0.5 + 1e-6);
    expect(Math.hypot(right.x - left.x, right.y - left.y)).toBeLessThan(0.01);
    expect(right.turn).toBeCloseTo(left.turn, 4);
    expect(fold(flight(0).bank)).toEqual(fold(flight(1).bank));
    expect(fold(flight(0.5).bank)).not.toEqual(fold(0));
  },
);

test('o teclado e a orientação preservam a etapa, uma transição e o texto após a viagem', () => {
  const tall = [
    { top: 0, height: 800, run: 1200 },
    { top: 2000, height: 800, run: 800 },
  ];
  const wide = [
    { top: 0, height: 720, run: 1000 },
    { top: 1720, height: 720, run: 600 },
  ];
  const small = [
    { top: 0, height: 650, run: 0 },
    { top: 650, height: 640, run: 0 },
  ];
  const manual = (i: number) => (i === 1 ? 0.75 : 0);
  expect(reframe(tall, wide, 600, manual)).toBe(500);
  expect(reframe(tall, wide, 1600, manual)).toBe(1360);
  expect(reframe(tall, small, 2600, manual)).toBe(650);
  expect(reframe(small, tall, 700, manual)).toBe(2600);
  expect(reframe(tall, small, 3830, manual)).toBe(1520);
  expect(reframe(tall, wide, 0, manual)).toBe(0);
});
