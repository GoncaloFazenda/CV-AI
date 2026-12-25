# Arquitetura e pontos de decisão

## O caminho de um pedido

```text
Site responsivo                         Futuro cliente móvel
    │ cookies HTTP-only                     │ token de acesso
    └───────────────────┬───────────────────┘
                  /api/v1 em Next.js
                    │   autenticação verificada
                    │   validação Zod
                    │   transação com identidade local
               Drizzle e Postgres
                    │
             políticas por proprietário
```

O site usa o [App Router](https://nextjs.org/docs/app/getting-started/installation) e [Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers). A aplicação Next.js usa TypeScript. O [painel](../apps/web/src/features/panel/README.md) mantém controladores JavaScript para os gestos e animações do documento original. Na área de conta, o React Hook Form gere rascunhos dos formulários e o TanStack Query trata os pedidos e a cache em memória. A interface aguarda a confirmação de escrita antes de anunciar sucesso.

O navegador usa a API versionada. Cada ação de conta é verificada no servidor, mesmo com `proxy.ts` à entrada das páginas privadas. Só um Bearer explicitamente válido permite a modalidade de cliente externo. A API de escrita por cookie exige a origem prevista. O conteúdo é validado antes de pedir uma ligação à base. O SQL usa parâmetros. A verificação da resposta acontece ainda dentro da transação.

## Isolamento dos módulos

| Pasta                   | Pode conhecer                                 | Evita conhecer                                   |
| ----------------------- | --------------------------------------------- | ------------------------------------------------ |
| `packages/contracts`    | Zod, formatos e códigos de erro               | UI, cookies, ORM                                 |
| `packages/core`         | Tipos partilhados e regras puras              | React, DOM, fuso implícito nas regras de negócio |
| `packages/ui`           | React, Radix, Lucide, Motion e tokens         | Anúncios, utilizadores, Next, SQL                |
| `apps/web/src/features` | Componentes, contratos, formulários e cliente | Segredos, consultas SQL                          |
| `apps/web/src/server`   | Sessão verificada, contratos e base de dados  | Estado visual e conteúdo das demonstrações       |

Os dois grupos do App Router têm documentos distintos para separar as folhas de estilo, as fontes e o ciclo de vida dos gestos. O catálogo em `/demo` e `/vagas` usa dados editoriais e estados locais. As vagas pessoais em `/conta` usam a API. Apenas os testes isolados usam dados fictícios.

## Rotas e limites de carregamento

- `(site)` serve a página inicial, a conta e a galeria. A página inicial prepara uma seleção de campos públicos no servidor. A pesquisa, o carrossel e a comparação de cidades reagem localmente e não escrevem no perfil.
- `(panel)` contém duas árvores explícitas com as mesmas [áreas](../apps/web/src/features/panel/README.md). O layout de cada árvore preserva a sessão do painel e os controlos. A página ativa decide qual a lista ou a preferência a montar. Para acrescentar uma área, atualiza [routes.ts](../apps/web/src/features/panel/routes.ts), as duas páginas do App Router, as ligações e os [testes de navegação](../tests/e2e/routes.spec.ts).
- `/vagas` e as suas subpáginas verificam o proprietário no servidor com [requirePanelOwner](../apps/web/src/server/auth/panel.ts). A sessão é partilhada só durante o pedido. O limite de cliente verifica se o proprietário ainda corresponde ao do layout. Conserva as verificações a cada entrada, mesmo quando o navegador reutiliza o layout.
- O caminho identifica a área. A lista retém a posição e os filtros enquanto o layout existe. O perfil e as decisões explicitamente guardadas usam as chaves do contexto local. O URL não transporta notas nem campos do perfil.
- Um problema no módulo de análise mantém o anúncio legível e permite repetir apenas essa operação. Uma falha de renderização da rota apresenta a opção de tentar novamente ou voltar ao início.

## Dados e evolução

O MVP guarda as vagas por proprietário. A mesma ligação pode ser guardada por duas pessoas sem partilhar a avaliação, a data de leitura ou o perfil. A unicidade usa o URL normalizado e o proprietário. Uma vaga sem URL é admissível. Não uses só o título e a empresa para fundir anúncios. Na futura importação, guarda identificadores por fonte e mantém os estados do utilizador em separado dos dados públicos.

O [Drizzle Kit](https://orm.drizzle.team/docs/migrations) gera uma sequência de migrações. Revê o SQL e acrescenta as concessões necessárias em mudanças de esquema. O histórico e os instantâneos são guardados no repositório. A base de autenticação permanece sob controlo do Supabase.

Os erros esperados têm códigos estáveis e ações no próprio ecrã. Não exponhas detalhes de servidor. Os testes isolados exercitam as respostas de erro sem serviços externos. Para observabilidade futura, recolhe apenas informação técnica necessária e revista. Não registes tokens, formulários, currículos ou notas.

## Quando o problema justificar outra etapa

- **Catálogo e agendamento.** Começa por fontes autorizadas e condições de utilização revistas. Podes usar Supabase Cron para rondas curtas idempotentes. Se o volume exigir tarefas demoradas e retentativas independentes, avalia um processo de trabalho separado. Não existe tarefa agendada nesta base.
- **Aplicação móvel.** React Native com Expo pode consumir o mesmo contrato REST e as regras puras. Leva as escalas e os princípios de interação do sistema visual para controlos nativos. Evita transportar folhas CSS e gestos de rato para o ambiente móvel.
- **Serviço dedicado.** Só justifica separar um serviço, por exemplo com NestJS, quando existirem necessidades independentes de operação ou evolução. Conserva os contratos e a fronteira por utilizador.
- **Antes de aceitar dados de terceiros.** Confirma autorização, privacidade, retenção, eliminação de conta, limites de utilização, ambientes e recuperação operacional. Estes processos estão fora da demonstração e merecem decisão própria antes de abrir o produto ao público.
