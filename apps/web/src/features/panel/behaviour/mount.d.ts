import type { ReportReader } from '../insights/reader';
import type { PanelStorage } from '../storage';
import type { PanelBase, PanelPage, PreferencePage } from '../routes';

// Only these capabilities cross the boundary into React. A page binds its
// own behaviour, never a global singleton or a second local data store.
export interface PanelFrame {
  readonly base: PanelBase;
  readonly reports: ReportReader;
  searchPage?: number;
  readonly storage: PanelStorage;
  navigate(page: PanelPage): void;
  openSettings(tab: PreferencePage): void;
  confirmReset(): void;
  ratings(): Record<string, number>;
  dispose(): void;
}
export function mountFrame(
  storage: PanelStorage,
  base: PanelBase,
  navigate: (page: PanelPage) => void,
): PanelFrame;
