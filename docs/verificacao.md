# Verificar uma alteração

Corre estes passos na pasta que contém `pnpm-workspace.yaml`. A aplicação web e os testes funcionam sem credenciais, sem um currículo e sem dados reais.

## Instalação limpa

Usa a série 24 do Node a partir de 24.14 e a versão do pnpm indicada em `package.json`. Numa máquina com Corepack podes executar `corepack pnpm` em vez de `pnpm`. A instalação precisa de acesso ao registo de pacotes quando a cache está vazia.

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm build
pnpm test:e2e
```

O Playwright prefere o executável definido em `PLAYWRIGHT_EXECUTABLE_PATH`. Em Windows também reconhece a instalação habitual do Brave em Program Files. Em sistemas sem nenhum destes, instala o Chromium de teste com `pnpm exec playwright install chromium`. O browser abre com um perfil isolado. Os testes usam as portas locais 3219 e 3220 e uma porta livre para o fornecedor de identidade fictício. Para evitar colisões, corre uma suíte de cada vez.

## Que falha procurar

| Comando                        | O que verifica                                                    | Onde começar                                                  |
| ------------------------------ | ----------------------------------------------------------------- | ------------------------------------------------------------- |
| `pnpm format:check`            | Formatação consistente                                            | Revê `pnpm format` e as diferenças                            |
| `pnpm lint` e `pnpm typecheck` | Regras de React, rotas geradas e tipos estritos                   | Corrige a origem dos tipos ou do estado                       |
| `pnpm test`                    | Regras puras, validação, cliente HTTP e interação com componentes | `tests/unit` e `tests/components`                             |
| `pnpm test:database`           | Migração, permissões e isolamento com PostgreSQL local em memória | `tests/database` e `tests/support/postgres.ts`                |
| `pnpm api:check`               | Coerência do documento OpenAPI com os contratos                   | Revê a alteração e corre `pnpm api:export` se for intencional |
| `pnpm build`                   | Compilação do App Router em modo de produção                      | `apps/web` e os pacotes importados                            |
| `pnpm test:e2e`                | Percursos reais no browser sobre a compilação anterior            | `tests/e2e` e os ficheiros de diagnóstico em `test-results`   |

Depois de `pnpm check`, volta a compilar antes dos testes de navegador. `pnpm exec playwright test tests/e2e/panel.spec.ts` isola os percursos do painel, incluindo gestos e movimento reduzido. Num teste local com falha, o Playwright guarda um traço e uma captura. Abre o traço com `pnpm exec playwright show-trace caminho/trace.zip`. Estes ficheiros ficam fora do Git.

No GitHub Actions, os testes dispõem de mais tempo para a renderização em Linux e dispensam a gravação contínua de traços. O teste do currículo verifica o comportamento do navegador de teste e simula a capacidade oposta numa página isolada. Com leitor integrado, o PDF abre na ficha. Sem leitor, fica disponível uma ligação local para abrir o documento. Nos dois casos, fechar o visualizador remove o acesso ao ficheiro.

## Percurso manual

1. Corre `pnpm dev` e entra na [demonstração](http://127.0.0.1:3000/explorar). Escreve um cargo, confirma que só as sugestões mudam e usa Escape para desistir. Repete com Enter e testa uma sugestão com as setas.
2. Guarda um cartão sem o abrir. Confirma a saída de «Por ler» e o estado de leitura preservado em «Guardadas». Testa também uma vaga aberta, a avaliação, a ação de passar e o regresso a uma vaga lida.
3. Combina origem, regime, salário e ordenação. Confirma que o valor mantém a unidade publicada e que a lista vazia tem uma saída clara. No painel, avalia a vaga e confirma que a estimativa editorial se mantém. Numa conta de teste, muda as tecnologias do perfil fictício e verifica a percentagem de tecnologias em comum.
4. Num ecrã estreito, abre uma vaga com salário. Percorre o texto, verifica o cabeçalho compacto e volta ao topo. Confirma que a barra de ações, os diálogos e as legendas mantêm espaço para os dedos. Repete em paisagem e com texto comprido.
5. Na [galeria](http://127.0.0.1:3000/sistema), percorre os controlos com Tab, Shift+Tab, Enter e Escape. Testa fundos claros e escuros, vidro, material sólido, monocromia independente e movimento reduzido. Compara o início e o fim de cada animação para detetar saltos.
6. Para validar a portabilidade, segue o [guia do pacote](../packages/ui/README.md) num projeto novo. Confirma que a galeria funciona sem os pacotes de negócio.

## Percurso entre páginas

1. Abre diretamente `/explorar/candidaturas`. Segue o relógio para `/explorar/historico` e a engrenagem para `/explorar/definicoes`. Percorre os separadores com as setas. Confirma o endereço e o título de cada área ao atualizar, voltar e avançar.
2. Em `/explorar`, escolhe salário publicado e maior encaixe. Desloca a lista, abre Triagem e volta à lista pelo navegador. Confirma a posição e os filtros. Repete com Definições e Escape. Verifica que a barra se mantém montada e os cartões da vista anterior saem do documento.
3. Sem sessão, confirma o redirecionamento das subpáginas de `/vagas`. Com contas de teste, percorre as mesmas páginas por ligação direta. Mantém os dados de conta e da demo separados.
4. Abre uma vaga com custo de vida, troca de cenário e regressa ao anúncio. Repete com uma vaga sem informação suficiente. Para uma análise de carregamento, usa a versão compilada, um contexto novo e a mesma janela. Compara o documento, os scripts transferidos até à interação e os elementos da lista. Separa o carregamento inicial do custo de abrir a primeira vaga.
5. Num contexto vazio, abre `/explorar/definicoes/dados`. A página deve permitir consultar o formato sem pedir os anúncios. Experimenta um JSON fictício, cancela e verifica os contadores. Confirma a mesma edição nessa sessão isolada. A atualização deve reaparecer no painel, sem duplicar o anúncio. Verifica na [suíte de edições](../tests/e2e/editions.spec.ts) a proteção de uma edição ilegível.

## Página inicial

1. Abre [/home](http://127.0.0.1:3000/home) num ecrã largo e num telemóvel. Confirma que o título e a ação principal se leem desde a entrada. Repete com movimento reduzido e texto ampliado. Em ecrãs estreitos, as ligações para as secções estão no menu da marca.
2. Para a meio da curva do avião e recua. Confirma que o avião regressa pelo mesmo caminho, as tecnologias aparecem à volta do total e o primeiro cartão nasce desse mostrador. No telemóvel, confirma que o avião deixa a ação principal livre.
3. Experimenta tecnologias, regime e salário publicado. Confirma o número de resultados e a ação para recuperar de uma pesquisa vazia. Abre os resultados e confirma que o painel mostra a mesma contagem em **Todas**. Abre a segunda vaga da comparação, volta pelo navegador e verifica os filtros, o cartão, o capítulo e a posição no ecrã. Avança e confirma que a leitura não se repete. Testa também uma pesquisa com um único resultado.
4. Em **Como funciona**, percorre os capítulos com o scroll nos dois sentidos. Num ecrã baixo, confirma o acesso pelos três botões. Muda o fundo e verifica a escolha no painel. Limita a velocidade da ligação para ver o primeiro fotograma. O fundo escolhido deve aparecer antes de os controlos ficarem ativos. Depois, avança e recua depressa entre as três vagas. Confirma que as setas ficam no mesmo sítio ao mudar entre títulos de uma e duas linhas com salário visível (375 × 667). Desliza na horizontal e confirma que o gesto vertical permite ler a página. Em 319 × 570, usa a seta da primeira cena e confirma que a pesquisa e a ligação seguinte ficam acessíveis. Em **Escolher**, abre um critério, fecha com Escape e confirma o regresso do foco. Repete com a nota aberta e continua a deslocar a página. A nota deve fechar sem te puxar para o botão anterior. Abre a vaga e compara o título e a empresa com a ficha na demo.
5. No simulador, percorre as três cidades nos dois sentidos, com o mesmo salário e tipologia. Roda o telemóvel com o campo do salário em edição. O valor, a cidade e o foco devem manter-se. Introduz o total de **Como calculámos** no campo do líquido mensal. Verifica o saldo zero e altera um euro em cada sentido. Testa colar um valor com o símbolo de euro, cancelar com Escape e recarregar a página. O salário deve voltar ao valor de exemplo. Em **Comparar**, verifica os saldos das três cidades, incluindo um negativo, e seleciona uma cidade para rever as suas despesas.
6. Percorre as perguntas com o teclado. Confirma que a ligação final recupera a pesquisa que escolheste e que podes ajustá-la. Abre o painel e volta pelo navegador. Confirma que regressas ao convite final, que a navegação assinala **Custo de vida** ao seguires essa ligação e que **Pesquisa** conserva os filtros escolhidos. Verifica a imagem de partilha e a origem do URL no ambiente de destino.

Para repetir os testes isolados, usa `pnpm exec playwright test tests/e2e/site.spec.ts tests/e2e/story.spec.ts tests/e2e/journey.spec.ts tests/e2e/routes.spec.ts tests/e2e/insights.spec.ts` depois da compilação.

## Limites e manutenção

A suíte de contas substitui o fornecedor externo por um serviço local. Exercita os pedidos, cookies, redirecionamentos, operações do Drizzle e políticas da base de dados. A identidade é simulada e o Postgres corre com PGlite. Antes de disponibilizar contas reais, segue a [validação de Google e Neon](contas.md) num ambiente próprio e confirma o isolamento com dois utilizadores. Para validar toque, leitor de ecrã, teclado virtual e barras dinâmicas do browser, repete os percursos num telemóvel físico.

Ao atualizar dependências, revê o ficheiro de bloqueio e corre `pnpm audit`. As substituições em `pnpm-workspace.yaml` fixam versões de dependências transitivas das ferramentas de desenvolvimento. As exceções à idade de publicação estão limitadas a versões explícitas. Remove as exceções quando deixarem de ser necessárias e repete a instalação limpa, as verificações e a exportação do sistema visual.
