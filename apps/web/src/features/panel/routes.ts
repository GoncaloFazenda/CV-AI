/** Paths are shared by the public links, the panel and the App Router entries. */
export type PanelBase = '/explorar' | '/vagas';

export const workspacePages = {
  tasks: { title: 'Candidaturas', path: '/candidaturas' },
  inbox: { title: 'Vagas', path: '' },
  find: { title: 'Triagem', path: '/triagem' },
  log: { title: 'Histórico de candidaturas', path: '/historico' },
} as const;

export const settingsPages = {
  sourcesList: { title: 'Fontes', path: '/definicoes', icon: 'globe' },
  searchList: { title: 'Histórico de pesquisa', path: '/definicoes/pesquisas', icon: 'log' },
  applicationProfile: { title: 'Perfil de candidatura', path: '/definicoes/perfil', icon: 'user' },
  localData: { title: 'Dados locais', path: '/definicoes/dados', icon: 'list' },
} as const;

export type WorkspacePage = keyof typeof workspacePages;
export type PreferencePage = keyof typeof settingsPages;
export type PanelPage = WorkspacePage | PreferencePage;

export function panelSection(segment: string | null) {
  const part = segment ? '/' + segment : '';
  if (part === settingsPages.sourcesList.path) return 'settings';
  return (
    (Object.keys(workspacePages) as WorkspacePage[]).find(
      (section) => workspacePages[section].path === part,
    ) ?? 'inbox'
  );
}

export function panelPath(base: PanelBase, page: PanelPage) {
  return base + { ...workspacePages, ...settingsPages }[page].path;
}

export function panelTitle(page: PanelPage) {
  const title =
    page in settingsPages
      ? settingsPages[page as PreferencePage].title + ' · Definições'
      : workspacePages[page as WorkspacePage].title;
  return title + ' · CV-AI · Local';
}

export function legacyPanelPath(base: PanelBase, section?: string | string[]) {
  if (section === 'candidaturas') return panelPath(base, 'tasks');
  if (section === 'triagem') return panelPath(base, 'find');
  return null;
}
