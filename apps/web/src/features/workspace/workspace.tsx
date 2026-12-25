'use client';
import { useCallback, useState } from 'react';
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { Plus, UserRound } from 'lucide-react';
import { Button, IconButton, Notice, Sheet, Skeleton, Surface } from '@cv-ai/ui';
import type { Job } from '@cv-ai/contracts';
import { AppearanceMenu } from '../../shared/appearance';
import { Brand } from '../../shared/brand';
import { RequestNotice } from '../../shared/request-notice';
import { accountClient, type WorkspaceClient } from './client';

import { JobForm, ProfileForm } from './forms';
import { Board } from './board';
import styles from './workspace.module.css';

type Props = { logoutFailed?: boolean };
export function Workspace({ logoutFailed }: Props) {
  const [queries] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            networkMode: 'always',
          },
          mutations: { retry: false, networkMode: 'always' },
        },
      }),
  );

  return (
    <QueryClientProvider client={queries}>
      <Dashboard client={accountClient} logoutFailed={logoutFailed} />
    </QueryClientProvider>
  );
}

function Dashboard({ client, logoutFailed }: Props & { client: WorkspaceClient }) {
  const cache = useQueryClient();
  const jobs = useQuery({ queryKey: ['jobs'], queryFn: client.list });
  const profile = useQuery({ queryKey: ['profile'], queryFn: client.getProfile });
  const [newId, setNewId] = useState<string | null>(null);
  const [editor, setEditor] = useState<'new' | 'profile' | null>(null);
  const [notice, setNotice] = useState('');
  const clearNotice = useCallback(() => setNotice(''), []);
  const add = useMutation({
    mutationFn: client.add,
    onSuccess: (job) => {
      cache.setQueryData<Job[]>(['jobs'], (current) => [job, ...(current ?? [])]);
      setNewId(job.id);
      setEditor(null);
      setNotice('Vaga adicionada a Por ler.');
    },
  });
  const edit = useMutation({
    mutationFn: client.updateProfile,
    onSuccess: (next) => {
      cache.setQueryData(['profile'], next);
      setEditor(null);
      setNotice('Perfil guardado.');
    },
  });
  const unavailable = jobs.error || profile.error;
  const ready = !!(jobs.data && profile.data);
  const busy = add.isPending || edit.isPending;

  return (
    <div className={styles.workspace}>
      <a className="skip" href="#lista">
        Ir para as vagas
      </a>
      <header className={styles.header}>
        <div className={styles.brand}>
          <Brand href="/vagas" />
        </div>
        <h1>Vagas pessoais</h1>
        <nav className="page-actions" aria-label="Conta e ferramentas">
          <Sheet
            open={editor === 'new'}
            title="Adicionar vaga"
            description="Só o cargo e a empresa são obrigatórios."
            onOpenChange={(open) => {
              if (!busy) {
                add.reset();
                setEditor(open ? 'new' : null);
              }
            }}
            trigger={
              <Button className={styles.addButton} aria-label="Adicionar vaga" disabled={!ready}>
                <Plus aria-hidden size={18} />
                <span>Adicionar vaga</span>
              </Button>
            }
          >
            <JobForm onSave={add.mutate} error={add.error} busy={add.isPending} />
          </Sheet>
          <AppearanceMenu />
          <Sheet
            open={editor === 'profile'}
            title="O meu perfil"
            description="Escolhe o que queres usar para comparar as vagas."
            onOpenChange={(open) => {
              if (!busy) {
                edit.reset();
                setEditor(open ? 'profile' : null);
              }
            }}
            trigger={
              <IconButton label="O meu perfil" disabled={!profile.data}>
                <UserRound size={18} aria-hidden />
              </IconButton>
            }
          >
            {profile.data && (
              <ProfileForm
                initial={profile.data}
                onSave={edit.mutate}
                error={edit.error}
                busy={edit.isPending}
              />
            )}
          </Sheet>
        </nav>
      </header>
      {logoutFailed && (
        <Notice error>Não foi possível terminar a sessão. Tenta novamente no perfil.</Notice>
      )}
      {unavailable ? (
        <div className={styles.problem}>
          <RequestNotice
            error={unavailable}
            retry={() => {
              void jobs.refetch();
              void profile.refetch();
            }}
          />
        </div>
      ) : !jobs.data || !profile.data ? (
        <Surface className={styles.loading} role="status" aria-label="A carregar vagas">
          <Skeleton height={45} width="45%" />
          <Skeleton />
          <Skeleton width="80%" />
        </Surface>
      ) : (
        <Board
          key={newId ?? 'initial'}
          first={newId}
          jobs={jobs.data}
          profile={profile.data}
          client={client}
          notice={notice}
          clearNotice={clearNotice}
          add={() => {
            add.reset();
            setEditor('new');
          }}
        />
      )}
    </div>
  );
}
