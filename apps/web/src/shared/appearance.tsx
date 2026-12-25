'use client';
import { Wallpaper, Button, Flyout, SelectMenu, Toggle, useAppearance } from '@cv-ai/ui';
import { Contrast } from 'lucide-react';

export const backdropOptions = [
  { label: 'Maré', value: 'tide' },
  { label: 'Grafite', value: 'graphite' },
  { label: 'Íris', value: 'orchid' },
  { label: 'Poente', value: 'amber' },
] as const;

export function AppearanceMenu({ preview = false }: { preview?: boolean }) {
  const { appearance, adjust } = useAppearance();
  return (
    <Flyout
      label="Aparência"
      className="appearance"
      trigger={
        <Button className="ui-icon-button" aria-label="Aparência">
          <Contrast size={19} aria-hidden />
        </Button>
      }
    >
      <h2>{preview ? 'Aparência do painel' : 'Aparência'}</h2>
      {preview && (
        <div className="panel-swatch" aria-hidden="true">
          <Wallpaper />
          <span>CV-AI</span>
        </div>
      )}
      <div className="appearance-choice">
        <span>Material</span>
        <SelectMenu
          label="Material"
          options={
            [
              { value: 'auto', label: 'Sistema' },
              { value: 'glass', label: 'Vidro' },
              { value: 'solid', label: 'Opaco' },
            ] as const
          }
          value={appearance.material}
          onChange={(material) => adjust({ material })}
        />
      </div>
      <div className="appearance-choice">
        <span>Fundo</span>
        <SelectMenu
          label="Fundo"
          options={backdropOptions.map((option) => ({
            ...option,
            icon: <span aria-hidden className="swatch" data-backdrop={option.value} />,
          }))}
          value={appearance.backdrop}
          onChange={(backdrop) => adjust({ backdrop })}
        />
      </div>
      <Toggle
        label="Interface monocromática"
        checked={appearance.neutralUI}
        onChange={(neutralUI) => adjust({ neutralUI })}
      />
      <Toggle
        label="Fundo monocromático"
        checked={appearance.neutralBackdrop}
        onChange={(neutralBackdrop) => adjust({ neutralBackdrop })}
      />
    </Flyout>
  );
}
