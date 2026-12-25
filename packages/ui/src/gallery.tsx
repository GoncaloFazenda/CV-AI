'use client';
import { Reference, TypeScale, Geometry, GaugeLab, MotionLab, ButtonSpecs } from './reference';
import { useState } from 'react';
import { ArrowRight, Bookmark, Check, Ellipsis, Inbox, SlidersHorizontal } from 'lucide-react';
import { Button, Field, IconButton, Segmented, SelectMenu, Toggle } from './controls';
import { Empty, Flyout, Meter, Notice, Sheet, Skeleton, Surface, Tag } from './surfaces';
import { useAppearance } from './appearance';

const stages = [
  { value: 'idle', label: 'Pronto' },
  { value: 'busy', label: 'A carregar' },
  { value: 'error', label: 'Erro' },
  { value: 'empty', label: 'Vazio' },
] as const;
const views = [
  { value: 'new', label: 'Por ler', count: 48 },
  { value: 'saved', label: 'Guardadas', count: 5 },
  { value: 'read', label: 'Lidas', count: 72 },
  { value: 'all', label: 'Todas', count: 120 },
] as const;

/** A portable playground. Nothing here depends on a router, account or data source. */
export function Gallery() {
  const [picked, setPicked] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [view, setView] = useState<(typeof views)[number]['value']>('new');
  const [stage, setStage] = useState<(typeof stages)[number]['value']>('idle');
  const [value, setValue] = useState('');
  const [name, setName] = useState('Biblioteca');
  const [invalid, setInvalid] = useState(false);
  const { appearance, adjust } = useAppearance();
  const amount = { new: 48, saved: 5, read: 72, all: 120 }[view];
  return (
    <Reference>
      <Surface className="ui-sample ui-materials" id="materiais">
        <div>
          <h2>Superfícies</h2>
          <p>
            O fundo atravessa o vidro. Escolhe um material e compara como a linha do fundo passa
            pelo cartão e pela zona de leitura.
          </p>
          <SelectMenu
            label="Material de exemplo"
            options={
              [
                { label: 'Seguir sistema', value: 'auto' },
                { label: 'Vidro', value: 'glass' },
                { label: 'Opaco', value: 'solid' },
              ] as const
            }
            value={appearance.material}
            onChange={(material) => adjust({ material })}
          />
        </div>
        <Surface level="reading">
          <h3>Leitura</h3>
          <p>
            O cartão usa uma base a 27% de opacidade. A área de leitura aumenta a difusão para 18 px
            no modo Vidro.
          </p>
          <Surface level="embedded">
            <Tag matched>
              <Check size={14} aria-hidden />
              React
            </Tag>
            <Tag>Node.js</Tag>
          </Surface>
        </Surface>
      </Surface>
      <TypeScale />{' '}
      <Surface className="ui-sample" id="geometria">
        <h2>Ritmo e escala</h2>
        <p>
          As distâncias são menores entre conteúdos relacionados e aumentam nas mudanças de secção.
        </p>
        <div className="ui-rhythm">
          {[4, 8, 12, 16, 24, 32, 48].map((n) => (
            <div key={n}>
              <i style={{ height: n }} />
              <span>{n}</span>
            </div>
          ))}
        </div>
        <div className="ui-row ui-examples-color">
          {['text', 'muted', 'accent', 'emphasis', 'danger'].map((token) => (
            <span key={token}>
              <i style={{ background: 'var(--ui-' + token + ')' }} />
              {token}
            </span>
          ))}
        </div>
        <Geometry />
      </Surface>
      <Surface className="ui-sample" id="acoes">
        <h2>Botões e ícones</h2>
        <p>Uma ação principal, uma alternativa discreta e ícones com legenda.</p>
        <div className="ui-row">
          <Sheet
            title="Nome da coleção"
            description="Este exemplo vive apenas na galeria."
            open={dialog}
            onOpenChange={(open) => {
              setDialog(open);
              setValue(name);
              setInvalid(false);
            }}
            trigger={
              <Button tone="primary">
                Editar <ArrowRight size={17} aria-hidden />
              </Button>
            }
          >
            <form
              className="ui-example-form"
              onSubmit={(event) => {
                event.preventDefault();
                if (!value.trim()) {
                  setInvalid(true);
                  return;
                }
                setName(value.trim());
                setDialog(false);
              }}
            >
              <Field label="Nome" error={invalid ? 'Indica um nome para a coleção.' : undefined}>
                {(attrs) => (
                  <input
                    {...attrs}
                    value={value}
                    onChange={(event) => {
                      setValue(event.target.value);
                      setInvalid(false);
                    }}
                    maxLength={54}
                  />
                )}
              </Field>
              <Button type="submit" tone="primary">
                Guardar
              </Button>
            </form>
          </Sheet>
          <Button aria-pressed={picked} onClick={() => setPicked(!picked)}>
            {picked ? 'Guardado' : 'Guardar'}
            <Bookmark fill={picked ? 'currentColor' : 'none'} size={17} aria-hidden />
          </Button>
          <IconButton
            label="Ajustar exemplo"
            onClick={() => setPicked(!picked)}
            aria-pressed={picked}
          >
            <SlidersHorizontal size={17} aria-hidden />
          </IconButton>
          <Flyout
            label="Opções de exemplo"
            trigger={
              <Button className="ui-icon-button" aria-label="Mais opções">
                <Ellipsis size={19} />
              </Button>
            }
          >
            <Toggle label="Marcar como guardado" checked={picked} onChange={setPicked} />
          </Flyout>
        </div>
        <Surface className="ui-row" level="embedded">
          <b>{name}</b>
          <Tag matched={picked}>{picked ? 'Guardado' : 'Por guardar'}</Tag>
        </Surface>
        <div className="ui-row">
          <Button busy>Em curso</Button>
          <Button disabled>Indisponível</Button>
        </div>
        <ButtonSpecs />
      </Surface>
      <Surface className="ui-sample" id="selecao">
        <h2>Seleção</h2>
        <p>Compara os contadores, a transição da seleção e o nível indicado na barra.</p>
        <Segmented label="Coleções" options={views} value={view} onChange={setView} />
        <div className="ui-example-meter">
          <div>
            <strong>{amount}</strong> de 120
          </div>
          <Meter label="Proporção da coleção" value={Math.round((amount / 120) * 100)} />
        </div>
        <Toggle
          label="Interface monocromática"
          checked={appearance.neutralUI}
          onChange={(neutralUI) => adjust({ neutralUI })}
        />
      </Surface>
      <GaugeLab />
      <MotionLab />
      <Surface className="ui-sample" id="estados">
        <h2>Estados</h2>
        <p>Simula o resultado de um pedido sem ligar a um servidor.</p>
        <SelectMenu label="Estado de exemplo" options={stages} value={stage} onChange={setStage} />
        <div className="ui-example-status">
          {stage === 'idle' && <Notice>Alterações guardadas.</Notice>}
          {stage === 'busy' && (
            <div role="status" aria-label="A carregar">
              <Skeleton width="70%" height={20} />
              <Skeleton />
              <Skeleton width="85%" />
            </div>
          )}
          {stage === 'empty' && (
            <Empty
              title="Sem resultados"
              icon={<Inbox />}
              action={<Button onClick={() => setStage('idle')}>Limpar filtros</Button>}
            >
              Experimenta outra combinação.
            </Empty>
          )}
          {stage === 'error' && (
            <Notice
              error
              action={<Button onClick={() => setStage('idle')}>Tentar novamente</Button>}
            >
              A alteração não ficou guardada.
            </Notice>
          )}
        </div>
      </Surface>
    </Reference>
  );
}
