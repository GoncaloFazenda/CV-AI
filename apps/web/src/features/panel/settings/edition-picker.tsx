'use client';
import { useEffect, useLayoutEffect, useRef, useState, type ChangeEvent } from 'react';
import { EditionError } from '../catalog/protocol';
import type { PanelStorage } from '../storage';
import {
  applyPreview,
  inspectExisting,
  previewFile,
  suspended,
  type Preview,
} from './edition-preview';

export function EditionPicker({ storage }: { storage?: PanelStorage }) {
  const input = useRef<HTMLInputElement>(null);
  const choose = useRef<HTMLButtonElement>(null);
  const region = useRef<HTMLDivElement>(null);
  const [message, notify] = useState('');
  const [status, setStatus] = useState<'checking' | 'ready' | 'suspended'>('checking');
  const [staged, setStaged] = useState<Preview | null>(null);
  useEffect(() => {
    if (!storage) return;
    let current = true;
    inspectExisting(storage).then(
      () => {
        if (current) setStatus('ready');
      },
      () => {
        if (current) setStatus('suspended');
      },
    );
    return () => {
      current = false;
    };
  }, [storage]);
  useLayoutEffect(() => {
    if (staged) region.current?.scrollIntoView({ block: 'nearest' });
  }, [staged]);
  function discard(text = '') {
    setStaged(null);
    if (input.current) input.current.value = '';
    notify(text);
  }
  async function review({ currentTarget }: ChangeEvent<HTMLInputElement>) {
    const file = currentTarget.files?.[0];
    if (!storage || !file || status !== 'ready') return;
    const stillSelected = () => input.current?.files?.[0] === file;
    notify('A verificar o ficheiro…');
    try {
      const proposal = await previewFile(file, storage);
      if (!stillSelected()) return;
      setStaged(proposal);
      notify('Revê a atualização antes de aplicar.');
    } catch (error) {
      if (!stillSelected()) return;
      if (error instanceof SyntaxError) discard('JSON inválido. Nenhuma alteração.');
      else if (error instanceof EditionError) discard('Ficheiro recusado. ' + error.message);
      else discard('Não foi possível verificar o ficheiro. Tenta novamente.');
    }
  }
  function apply() {
    if (!staged || !storage || status !== 'ready') return;
    try {
      applyPreview(storage, staged);
      location.reload();
    } catch (error) {
      discard(
        'Não foi possível aplicar a atualização. ' +
          (error instanceof EditionError
            ? error.message
            : 'Confirma o espaço disponível no navegador e tenta novamente.'),
      );
    }
  }
  return (
    <>
      <input
        ref={input}
        type="file"
        id="batchFile"
        accept=".json,application/json"
        hidden
        onChange={review}
      />
      <button
        ref={choose}
        className="glass pill"
        id="chooseBatch"
        disabled={status !== 'ready'}
        onClick={() => {
          discard();
          input.current?.click();
        }}
      >
        Escolher JSON
      </button>
      <p id="batchMessage" role="status">
        {status === 'suspended' ? suspended : message}
      </p>
      <div id="batchPreview" ref={region} hidden={!staged}>
        <div id="batchSummary">{staged?.summary}</div>
        <button
          className="pill"
          id="cancelBatch"
          onClick={() => {
            discard();
            choose.current?.focus({ preventScroll: true });
          }}
        >
          Cancelar
        </button>
        <button className="glass pill primary" id="applyBatch" onClick={apply}>
          Aplicar e recarregar
        </button>
      </div>
    </>
  );
}
