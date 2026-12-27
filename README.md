# CV-AI

![Dá rumo à tua procura de emprego](<apps/web/src/app/(site)/inicio/opengraph-image.jpg>)

Compara vagas de tecnologia, vê o que explica o encaixe com o perfil e acompanha cada candidatura. O simulador permite comparar o saldo mensal em Lisboa, no Porto e em Coimbra com o mesmo salário.

[Arquitetura](docs/arquitetura.md) · [Sistema visual](packages/ui/README.md) · [Contas](docs/contas.md) · [API](docs/openapi.json) · [Testes](docs/verificacao.md)

O projeto usa Next.js, React e TypeScript. O painel local funciona sem conta nem credenciais. Para ativar contas, a aplicação usa Better Auth no Neon, PostgreSQL e Drizzle. O catálogo corresponde à edição de 22 de dezembro de 2026 e alguns anúncios podem já ter fechado.

## Experimentar em três passos

Usa Node 24.14 ou superior da série 24 e pnpm 12.30.1. A versão exata do gestor está em `package.json`. O primeiro arranque do Corepack pode pedir para descarregar essa versão. Com Corepack disponível, podes substituir `pnpm` por `corepack pnpm` nos comandos.

```sh
git clone https://github.com/GoncaloFazenda/CV-AI.git
cd CV-AI
pnpm install --frozen-lockfile
pnpm dev
```

Abre a [página inicial](http://127.0.0.1:3000/inicio). Na [pesquisa](http://127.0.0.1:3000/inicio#pesquisa), escolhe tecnologias, experimenta o filtro de salário e compara os resultados. Podes abrir uma vaga específica ou aplicar a pesquisa ao [painel](http://127.0.0.1:3000/demo). A raiz local `/` leva-te diretamente ao painel quando as contas estão desligadas. Em Windows, se o PowerShell bloquear o script do gestor, usa `pnpm.cmd` no mesmo terminal.

Experimenta escrever «Volkswagen» na lupa. A lista mantém-se até confirmares com Enter. Abre a ficha, compara o anúncio com a análise e escolhe **Guardar**. Em **Guardadas** podes iniciar um rascunho e acompanhá-lo em **Candidaturas**. O menu CV-AI dá acesso à **Triagem**, onde as decisões são independentes das vagas da lista principal.

Podes abrir diretamente [Candidaturas](http://127.0.0.1:3000/demo/candidaturas), [Triagem](http://127.0.0.1:3000/demo/triagem), [Histórico](http://127.0.0.1:3000/demo/historico) ou [Definições](http://127.0.0.1:3000/demo/definicoes). Vê o [mapa de páginas](apps/web/src/features/panel/README.md) e a [galeria de componentes](http://127.0.0.1:3000/sistema).

As preferências, leituras, avaliações, rascunhos e o perfil de candidatura do painel local ficam no `localStorage` do navegador. Usa sempre o mesmo endereço, porta e perfil para voltares aos teus dados.

## Ligar contas

A instalação local funciona sem conta. O botão de Google aparece quando a configuração de autenticação e base de dados está completa. Segue o [guia de contas e migrações](docs/contas.md) para ativar um projeto próprio. O MVP inclui o formulário de perfil e a gestão de sessão. O repositório não contém contas, documentos privados ou credenciais.

## Onde mexer

| Quero alterar                               | Começo em                                                                        |
| ------------------------------------------- | -------------------------------------------------------------------------------- |
| Uma página, ecrã, formulário ou rota HTTP   | [apps/web](apps/web/README.md)                                                   |
| O painel e os gestos de referência          | [features/panel](apps/web/src/features/panel/README.md)                          |
| Os componentes reutilizáveis ou o tema      | [packages/ui](packages/ui/README.md)                                             |
| As regras de leitura, pesquisa e comparação | [packages/core](packages/core/README.md)                                         |
| A validação e os contratos HTTP             | [packages/contracts](packages/contracts/README.md)                               |
| O modelo de dados                           | [schema.ts](apps/web/src/server/db/schema.ts) e [migrações](apps/web/migrations) |
| O processo de trabalho e de revisão         | [AGENTS.md](AGENTS.md) e [verificação](docs/verificacao.md)                      |

## Comandos

| Comando            | Resultado                                                                    |
| ------------------ | ---------------------------------------------------------------------------- |
| `pnpm dev`         | Desenvolvimento local com atualização automática                             |
| `pnpm format`      | Formatação com Prettier                                                      |
| `pnpm check`       | Formatação, ESLint, tipos, Jest, base temporária e consistência OpenAPI      |
| `pnpm build`       | Versão de produção local                                                     |
| `pnpm start`       | Arranque local dessa versão na porta 3000                                    |
| `pnpm test:e2e`    | Percursos Playwright sobre o último build, com serviços efémeros em loopback |
| `pnpm db:generate` | Gerar a próxima migração para revisão                                        |
| `pnpm api:export`  | Atualizar [OpenAPI](docs/openapi.json)                                       |
| `pnpm ui:pack`     | Criar o arquivo transportável do sistema visual em `artifacts`               |

Para uma revisão completa, corre `pnpm check`, depois `pnpm build` e `pnpm test:e2e`. O teste de browser usa Brave local em Windows quando disponível. As [alternativas e requisitos](docs/verificacao.md) estão documentados.

## Limites desta fase

O catálogo tem uma avaliação editorial por tecnologias, experiência, autonomia e condições. As vagas pessoais da conta usam a comparação de tecnologias do perfil. O leitor usa PDFs escolhidos no dispositivo. A aplicação não envia candidaturas, não consulta empregadores e não inclui um serviço de recolha automática.

## Desenvolvimento

Cria uma branch por alteração. Na descrição do pedido de integração, explica o efeito da mudança e como a testaste. Para alterações visuais, inclui capturas de computador e telemóvel com dados fictícios.

O [fluxo de verificação](.github/workflows/ci.yml) corre nos pedidos de integração e em cada envio para `main`. Usa serviços de teste locais e termina após os testes de navegador. A publicação do site é independente.

Mantém documentos pessoais, ficheiros de ambiente, exportações e credenciais fora do Git. O [mapa de arquitetura](docs/arquitetura.md) explica a separação dos dados, a API e a evolução para um cliente móvel.
