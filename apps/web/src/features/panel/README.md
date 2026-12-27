# Painel de vagas

## Endereços

O [mapa de rotas](routes.ts) associa nomes, caminhos e títulos. O mesmo percurso vive sob `/explorar` no navegador sem conta e `/vagas` numa sessão verificada. Os ficheiros de página do App Router escolhem o conteúdo, os metadados e, quando aplicável, verificam o proprietário do pedido.

| Área                      | Exemplo público                  | Com conta                     |
| ------------------------- | -------------------------------- | ----------------------------- |
| Vagas                     | `/explorar`                      | `/vagas`                      |
| Candidaturas              | `/explorar/candidaturas`         | `/vagas/candidaturas`         |
| Triagem                   | `/explorar/triagem`              | `/vagas/triagem`              |
| Histórico de candidaturas | `/explorar/historico`            | `/vagas/historico`            |
| Definições · Fontes       | `/explorar/definicoes`           | `/vagas/definicoes`           |
| Histórico de pesquisa     | `/explorar/definicoes/pesquisas` | `/vagas/definicoes/pesquisas` |
| Perfil de candidatura     | `/explorar/definicoes/perfil`    | `/vagas/definicoes/perfil`    |
| Dados locais              | `/explorar/definicoes/dados`     | `/vagas/definicoes/dados`     |

Os antigos parâmetros `?secao=candidaturas` e `?secao=triagem` redirecionam para os novos endereços. Usa [panelPath](routes.ts) ao construir ligações internas. O histórico e as definições guardam destinos de regresso independentes. Ao abrir uma destas áreas diretamente, Voltar dá acesso à lista principal.

## Como uma ficha chega ao ecrã

1. [Panel](panel.tsx) mantém a barra, os fundos, o leitor e o espaço de leitura. [PanelFrame](view/PanelFrame.tsx) recebe o segmento do App Router para preparar o título e a área correta na primeira pintura. O [menu](view/PanelLinks.tsx) e os [separadores de definições](settings/layout.tsx) são ligações navegáveis.
2. [PanelProvider](controller.tsx) liga o armazenamento ao [controlador comum](behaviour/mount.js) uma vez por layout. A [duração do layout](lifetime.ts) limita os eventos globais e os observadores. Ao sair para o site, o navegador carrega outro documento.
3. A primeira lista inicia o [espaço de trabalho](behaviour/workspace.js). O [catálogo](behaviour/catalog.js) reúne dados por ID. Os [filtros de origem](catalog/origins.js) e as [bandeiras](catalog/flags.js) ficam associados às listas. A [sessão](behaviour/session.js) combina-os com os registos locais. Os [seletores](workspace/selectors.ts) entregam à página os dados necessários à sua lista. O React monta os cartões da vista ativa no espaço da lista. Ao trocar de página, a lista anterior é desmontada e o painel conserva filtros e posições em memória.
4. Cada área de [definições](settings) monta os seus controlos e liga-os através de [usePreference](settings/use-preference.ts). O perfil retém os campos em edição ao trocar de separador dentro das definições. Só a gravação explícita os torna persistentes.
5. O [leitor de análise](insights/reader.ts) carrega o módulo de [orçamento, balanço e leitura](insights/report.tsx) sob pedido. Se a pessoa mudar de vaga durante o carregamento, a resposta é aplicada à seleção atual. Uma falha apresenta uma nova tentativa no próprio espaço de análise. O texto do anúncio mantém-se disponível.

## Fontes e histórico de pesquisa

[Fontes](settings/sources.tsx) e [Pesquisas](settings/searches.tsx) montam listas independentes em React. A primeira leitura em cada sessão do painel combina o histórico inicial com o catálogo e os registos do navegador. [O agrupamento](settings/ledger.ts) usa o endereço canónico e o dia de Lisboa para reunir consultas repetidas, conservando as mudanças de acesso. Voltar à página não cria uma consulta. [Os grupos de fontes](settings/source-groups.ts) combinam as consultas com os anúncios por domínio e incluem [o registo local de alterações de acesso](settings/audit.ts). A paginação das pesquisas fica associada à sessão do painel.

O [esquema do perfil](profile-schema.ts) define os campos que aparecem logo na resposta do servidor. Só a montagem no navegador preenche os valores locais. Para rever estes percursos usa os [testes do histórico](../../../../../tests/unit/research.test.ts) e os testes das rotas.

## Importação em Dados locais

Uma visita direta a [Dados locais](settings/data.tsx) permite exportar as avaliações sem carregar a coleção de anúncios. Os mercados e endereços aceites são comuns à [descrição do formato](settings/edition-protocol.tsx) e ao [validador](catalog/validate.ts).

1. O [seletor de ficheiro](settings/edition-picker.tsx) carrega as [regras de integração](catalog/editions.ts) quando é necessário verificar uma edição já instalada ou considerar uma nova. A entrada local mantém o seu ID se uma edição editorial posterior incluir o mesmo anúncio.
2. A [pré-visualização](settings/edition-preview.ts) valida o conteúdo e resume as origens. Cancelar ou sair da página descarta a proposta. A confirmação volta a comparar a versão local. Se mudou entretanto, pede para recarregar e preserva a edição mais recente.
3. As [provas das regras](../../../../../tests/unit/editions.test.ts) cobrem edições, duplicados, dados inválidos, conflito e falha de gravação. Os [testes no navegador](../../../../../tests/e2e/editions.spec.ts) usam um ficheiro fictício num perfil vazio.

## Onde fazer uma alteração

| Área          | Módulos                                                                                                                                              |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vagas         | [lista](workspace/jobs.tsx), [cartões](behaviour/cards.js), [estado visual](behaviour/rail.js)                                                       |
| Outras listas | [candidaturas](workspace/applications.tsx), [histórico](workspace/history.tsx), [triagem](workspace/triage.tsx), [atualização](workspace/stream.tsx) |
| Pesquisa      | [normalização](offer-search.ts), [entrada da página inicial](demo-search.ts), [filtros](behaviour/filters.js), [sugestões](behaviour/search.js)      |
| Catálogo      | [dados](data), [critérios](score.ts), [remuneração](payment.ts), [cenários](insights/forecast.ts), [mercados](insights/markets.ts)                   |
| Ficha         | [conteúdo](behaviour/detail.js), [cabeçalho](behaviour/header.js), [opinião](behaviour/match.js), [gestos](behaviour/swipe.js)                       |
| Movimento     | [ação e destino](behaviour/decisions.js), [seletores](behaviour/segments.js), [aparência](behaviour/appearance.js)                                   |
| Candidaturas  | [campos](behaviour/forms.js), [rascunhos](behaviour/drafts.js), [perfil](behaviour/profile.js), [leitor de CV](behaviour/resume.js)                  |

As páginas e os cálculos recentes usam TypeScript. Os controladores migrados mantêm JavaScript e as APIs do navegador. [mount.d.ts](behaviour/mount.d.ts) define a fronteira com o React. Mantém a ordem das regras de [panel.css](styles/panel.css) e os identificadores comuns aos componentes e aos gestos.

## Dados e privacidade

- Guardar no cartão retira a vaga de «Por ler» sem marcar uma leitura. Uma vaga aberta e guardada também aparece em «Lidas». A triagem usa decisões próprias.
- Os anúncios e avaliações editoriais correspondem à edição de 22/12/2026. Não há pedidos de atualização ao abrir a aplicação. A lista de fontes distingue a data de consulta, a publicação e a entrada no catálogo.
- O catálogo inicial soma nove entradas de base e 102 revistas. Ao incluir uma nova entrada na edição, usa o mesmo ID nos dados de origem, critérios e balanço, revê a data de entrada e ajusta as verificações de contagem. Os dados editados no repositório são conteúdo público de confiança. Nunca introduzas dados de conta neste conjunto. Uma importação do utilizador passa pela validação do painel.
- Os estados do painel usam o [armazenamento por contexto](storage.ts). A origem do navegador, incluindo a porta, determina o acesso. A conta tem um espaço de chaves diferente do painel sem sessão. A API de vagas pessoais e o perfil no servidor são independentes destes dados locais. O armazenamento local persiste após terminar sessão. Num computador partilhado, usa um perfil de navegador separado.
- O leitor só abre PDFs escolhidos pela pessoa no dispositivo. Usa URLs temporários e liberta-os ao fechar. Ações de preparação e aprovação mantêm-se locais. O painel não envia dados a empregadores.

## Comparação de referência

Testa a mesma vaga, tamanho de janela, tema e estado inicial. Usa contextos de navegador isolados. Compara primeiro a composição estabilizada em movimento reduzido e depois as entradas, saídas e interrupções em movimento normal. Se tens um documento de referência autorizado, podes servi-lo apenas no contexto isolado do teste com uma interceção local do Playwright. Manter a mesma origem evita diferenças de fontes que o navegador pode aplicar entre ficheiros e páginas web.

Verifica o desfoque efetivo dos cartões e do texto longo na versão compilada. A ferramenta de CSS acrescenta os prefixos necessários. Uma segunda declaração manual com prefixo depois da propriedade padrão pode substituir a regra compatível com o Brave. A ficha em movimento usa uma cópia local das regras do documento para manter o desenho na camada temporária.

Os [testes das rotas](../../../../../tests/e2e/routes.spec.ts) cobrem o acesso direto, a mudança de página, os filtros e os regressos. Os [testes de análise](../../../../../tests/e2e/insights.spec.ts) cobrem a apresentação na ficha. O [teste do painel](../../../../../tests/e2e/panel.spec.ts) exercita os percursos com teclado, rato e toque. O [guia de verificação](../../../../../docs/verificacao.md) inclui os restantes comandos.
