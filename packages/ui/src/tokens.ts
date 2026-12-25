/** Motion uses seconds. CSS and native consumers can adopt the same rhythm. */
export const transitions = {
  reveal: { duration: 0.22, ease: [0.18, 0.77, 0.26, 1] as const },
  settle: { type: 'spring' as const, stiffness: 465, damping: 37, mass: 0.95 },
  exit: { duration: 0.15, ease: [0.38, 0, 0.74, 0.49] as const },
};
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, section: 32, block: 48 };
export const radii = { tag: 10, field: 14, panel: 22, sheet: 30, pill: 999 };
export const targets = { compact: 36, normal: 44, primary: 48 };
export type Appearance = {
  material: 'auto' | 'glass' | 'solid';
  backdrop: 'tide' | 'graphite' | 'orchid' | 'amber';
  neutralUI: boolean;
  neutralBackdrop: boolean;
};
export const initialAppearance: Appearance = {
  material: 'auto',
  backdrop: 'graphite',
  neutralUI: false,
  neutralBackdrop: true,
};
