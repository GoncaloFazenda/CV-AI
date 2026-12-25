import { publicAppearanceKey } from '../../shared/appearance-key';

export type PanelStorage = Pick<Storage, 'getItem' | 'setItem'>;

const panelKey = 'cv-ai-appearance-v1';
const scenes = { graphite: 'carbon', tide: 'tide', orchid: 'iris', amber: 'dusk' } as const;

function sharedAppearance() {
  try {
    const value = JSON.parse(localStorage.getItem(publicAppearanceKey) ?? 'null');
    if (
      value &&
      Object.hasOwn(scenes, value.backdrop) &&
      typeof value.neutralUI === 'boolean' &&
      typeof value.neutralBackdrop === 'boolean'
    ) {
      return value as {
        backdrop: keyof typeof scenes;
        neutralUI: boolean;
        neutralBackdrop: boolean;
        material?: string;
      };
    }
  } catch {
    /* Keep the panel's own preference if the shared one is unavailable. */
  }
  return null;
}

export function createPanelStorage(owner?: string): PanelStorage {
  const prefix = owner ? 'cv-ai.panel.account.' + owner + '.' : 'cv-ai.panel.local.';
  // Access inside each method so the controller can still open in memory
  // if the browser blocks storage or the quota has been reached.
  return {
    getItem(key) {
      if (!owner && key === panelKey) {
        const view = sharedAppearance();
        if (view)
          return JSON.stringify({
            scene: scenes[view.backdrop],
            mono: view.neutralUI,
            grey: view.neutralBackdrop,
          });
      }
      return localStorage.getItem(prefix + key);
    },
    setItem(key, value) {
      localStorage.setItem(prefix + key, value);
      if (owner || key !== panelKey) return;
      const { scene, mono, grey } = JSON.parse(value);
      const backdrop = Object.entries(scenes).find(([, name]) => name === scene)?.[0];
      if (backdrop)
        localStorage.setItem(
          publicAppearanceKey,
          JSON.stringify({
            material: sharedAppearance()?.material ?? 'auto',
            backdrop,
            neutralUI: mono,
            neutralBackdrop: grey,
          }),
        );
    },
  };
}
