# Site CV-AI

Trabalha a partir da raiz do workspace. `pnpm dev` serve o site em http://127.0.0.1:3000. Segue o [guia de ligação](../../docs/contas.md) só quando quiseres usar uma conta real.

## Navegação

| Rota              | Função                                                                      |
| ----------------- | --------------------------------------------------------------------------- |
| `/`               | Abre `/home` sem sessão e `/vagas` com sessão válida.                       |
| `/explorar`       | Painel do catálogo com persistência no navegador                            |
| `/home`           | Apresentação, percurso das vagas, simulador de cidades e entrada com Google |
| `/sistema`        | Galeria reutilizável e opções de aparência                                  |
| `/vagas`          | Mesmo painel, com dados locais separados por conta verificada               |
| `/conta`          | Vagas pessoais, criação de anúncios, perfil da conta e saída                |
| `/api/v1/openapi` | Descrição das rotas e formatos de dados                                     |

Os caminhos de cada área ficam dentro da respetiva base. Por exemplo, o histórico em `/explorar/historico` corresponde a `/vagas/historico` com sessão. O [mapa completo](src/features/panel/README.md) inclui os quatro separadores das definições.

No painel, escolhe **Definições → Dados** para acederes às ferramentas adicionais. Com sessão iniciada, **Gerir conta e vagas pessoais** leva-te a `/conta`. Abre o ícone de pessoa para mudar o perfil da conta ou terminar a sessão. O logótipo do painel abre a página inicial. O perfil de candidatura nas Definições do painel é independente e serve para preparar rascunhos locais.

## Organização

- `src/app` concentra páginas, metadados, rotas e fronteiras de erro do App Router.
- `src/features/panel` contém o [painel de referência](src/features/panel/README.md). O catálogo e as interações são independentes da página inicial.
- `src/features/home` reúne a [página inicial](src/features/home/README.md), as interações de apresentação e o simulador.
- `src/features/workspace` reúne os formulários da conta e o cliente HTTP.
- `src/shared` contém a identidade e os elementos próprios deste produto que surgem em várias rotas. Elementos independentes pertencem a `packages/ui`.
- `src/server` contém a verificação de sessão, validação à entrada e consultas. `src/proxy.ts` verifica a navegação privada. Mantém também a verificação de identidade em cada pedido HTTP.
- `migrations` preserva a sequência SQL do Drizzle Kit. Uma migração gerada merece revisão manual das permissões e dos efeitos nos dados.

Para alterações ao comportamento do framework, consulta as guias instaladas em `node_modules/next/dist/docs/app` nesta pasta. Para os testes e o build, consulta [verificação](../../docs/verificacao.md).
