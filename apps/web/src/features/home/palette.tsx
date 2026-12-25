import { Check } from 'lucide-react';
import { Hint, useAppearance } from '@cv-ai/ui';
import { backdropOptions } from '../../shared/appearance';
import styles from './tour.module.css';

// These are explicit colour presets. The application palette and the
// glass/opaque preference remain independent of the chosen background.
export function Palette() {
  const { appearance, adjust } = useAppearance();
  const current = backdropOptions.find((option) => option.value === appearance.backdrop);
  return (
    <div data-narration="" className={styles.palette} role="group" aria-label="Fundo do painel">
      <span>
        Fundo <b>{current?.label}</b>
      </span>
      {backdropOptions.map(({ value, label }) => {
        const neutralBackdrop = value === 'graphite';
        const active =
          appearance.backdrop === value && (neutralBackdrop || !appearance.neutralBackdrop);
        return (
          <Hint key={value} label={label}>
            <button
              type="button"
              aria-label={'Usar fundo ' + label + (neutralBackdrop ? '' : ' a cores')}
              aria-pressed={active}
              onClick={() => adjust({ backdrop: value, neutralBackdrop })}
            >
              <span className="swatch" data-backdrop={value}>
                {active && <Check size={14} aria-hidden />}
              </span>
            </button>
          </Hint>
        );
      })}
    </div>
  );
}
