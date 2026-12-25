# A página inicial

Em `/inicio`, o avião de papel da marca conduz à escolha de tecnologias. A mesma pesquisa determina as vagas apresentadas no percurso, o cartão que se pode abrir e a ligação final à demonstração. O simulador permite comparar o impacto de uma mudança de cidade.

## Onde mexer

- A página `app/(site)/inicio/page.tsx` define o título, a descrição, os acessos à demonstração e as perguntas frequentes. A entrada com Google depende da configuração do servidor. Sem configuração, o acesso direto em `/` continua a abrir o painel.
- `navigation.tsx` mantém o cabeçalho no mesmo sítio. As ligações a secções passam para o menu da marca quando deixam de caber. Ao navegar por teclado, a secção e o controlo focado têm de ficar visíveis abaixo do cabeçalho.
- `page-scrollbar.tsx` sobrepõe a pega à imagem em ecrãs com rato. O deslocamento continua a pertencer ao navegador. A barra acompanha alterações de tamanho e aceita arrasto, setas, Page Up, Page Down, Home e End. Em ecrãs táteis, com contraste reforçado ou sem JavaScript, o navegador mantém a sua própria barra.
- [Flight](flight.tsx) mantém o avião e os rastos no mesmo sistema de coordenadas. Em repouso, a inclinação acompanha o rato. Ao avançar, [flight-path.ts](flight-path.ts) calcula duas curvas até ao centro do mostrador e projeta as dobras da folha a cada inclinação. [Horizon](horizon.tsx) retoma o motivo na última chamada à ação.

## Como uma cena dá lugar à seguinte

1. [Scene](scene.tsx) mantém a secção, o endereço e a altura natural no fluxo do documento. Só o conteúdo interior usa `position: sticky`. As margens da pista compensam a extensão do cenário sem deslocar a secção seguinte.
2. [Story](story.tsx) mede as cenas com `ResizeObserver`. Um único ouvinte passivo coordena a passagem entre cenas, o avião e os capítulos internos. Para cada fotograma calcula o progresso a partir de `scrollTop`. Roda do rato, toque, teclado, âncoras e pega lateral usam o deslocamento do navegador.
3. [timing.ts](timing.ts) concentra as curvas e os pontos de paragem. Afina aqui a duração relativa das entradas e as posições dos controlos. A composição acompanha a distância percorrida nos dois sentidos. Os títulos usam uma transição breve quando a cena muda, para que haja texto legível mesmo que o leitor pare entre etapas.
4. [useGuidedScene](use-guided-scene.ts) liga os botões e as posições do percurso. As propriedades CSS interpolam o movimento. O React atualiza o conteúdo quando muda a etapa. As superfícies que estão a entrar ou a sair só recebem o ponteiro quando têm dimensão para interagir.
5. [geometry.ts](geometry.ts) conserva o ponto de leitura ao rodar o dispositivo ou redimensionar a janela. Se faltar altura, uma preferência reduzir o movimento ou estiverem ativas cores forçadas, as secções ficam em fluxo normal e mantêm os controlos manuais. Quando volta a haver espaço, a secção retoma a etapa escolhida.

O fundo do cartão, a luz por trás dele e o mostrador do encaixe usam camadas próprias apenas enquanto o percurso está ativo e visível. O brilho e a escala partilham o mesmo SVG. Ao afinar o movimento, observa a primeira passagem com o navegador acabado de abrir e depois o regresso. A segunda passagem pode aproveitar trabalho gráfico anterior.

Para acrescentar uma etapa, define a sua posição dentro de uma zona estável da curva, associa-lhe um controlo acessível e testa em ambos os sentidos. As ações essenciais continuam disponíveis sem percorrer a animação. Se um grupo de botões só existir numa etapa da cena fixa, usa `frameControls` nesse grupo enquanto estiver ativo. As margens de scroll preservam a etapa quando o navegador alinha um desses botões ao centro ou às extremidades do ecrã.

## Da pesquisa à demonstração

- [catalog.ts](catalog.ts) prepara no servidor uma projeção das vagas da lista principal. O total indicado à entrada inclui também a triagem. Salário e critérios vêm das mesmas funções e dos mesmos dados editoriais usados na ficha.
- [Journey](journey.tsx) começa com React e TypeScript selecionados. [Compass](compass.tsx) e [preferences.ts](preferences.ts) recalculam os resultados no navegador com a mesma normalização do painel. A pesquisa inclui todos os termos escolhidos. Se nada combinar, uma ação permite alargar a pesquisa. Os cartões exteriores aos resultados ficam identificados.
- A ação **Ver vagas** transporta tecnologias, regime e a opção de salário publicado no [fragmento da ligação](../panel/demo-search.ts). O painel consome os parâmetros válidos uma vez e abre em **Todas**. A ação **Abrir esta vaga** indica a ficha pelo ID e inclui os filtros que a pessoa escolheu quando a vaga faz parte dos resultados. A ficha só abre se o ID pertencer à lista filtrada. Percorrer os cartões na apresentação não marca leituras nem altera candidaturas.
- [O ponto de regresso](journey-history.ts) associa ao histórico do navegador a pesquisa, o cartão e a posição no percurso. Voltar de uma ficha recupera essa comparação mesmo quando a página é reconstruída. Avançar pode recuperar a lista filtrada sem repetir a abertura da ficha. Nenhum destes dados inclui o rendimento indicado no simulador.
- [Tour](tour.tsx) mostra até três resultados, conserva a seleção por ID e disponibiliza setas, deslizar e teclado. [Preview](preview.tsx) apresenta as condições, a explicação da percentagem do perfil de exemplo e uma cronologia ilustrativa. Os controlos permanecem fora da camada animada. Em janelas baixas, o cartão reserva espaço para duas linhas de título e para o salário, de modo que as setas se mantenham no mesmo sítio. Durante a saída, o cartão anterior fica inerte.
- [useWalkthrough](use-walkthrough.ts) liga **Comparar**, **Escolher** e **Acompanhar** aos cinco momentos do cartão. A última etapa percorre o rascunho, a revisão e a aprovação. O exemplo de acompanhamento não inicia uma candidatura.
- [Palette](palette.tsx) usa a preferência partilhada pelo [sistema visual](../../../../../packages/ui/README.md). Escolher uma amostra aplica esse fundo ao painel e preserva as opções de cor dos controlos e de material.
- [Simulator](simulator.tsx) partilha [os orçamentos](../panel/data/portugal.json) e [o cálculo mensal](../panel/costs.ts) com as fichas. Para cada T1 ou T2, desconta a renda integral e as despesas de uma pessoa ao líquido mensal indicado. O percurso passa por Lisboa, Porto e Coimbra e termina com os três saldos na mesma escala. As três paisagens começam a carregar em conjunto quando faltam dois ecrãs para o simulador. Assim, a máscara horizontal pode revelar a cidade seguinte sem esperar por um pedido de imagem. O valor e a tipologia mantêm-se. Abrir **Comparar** por iniciativa própria permite voltar à cidade escolhida. O líquido editado fica apenas em memória. Ao rever uma estimativa, atualiza os dados partilhados, as fontes, a data apresentada e os testes dos totais em conjunto.

Na explicação do encaixe e no simulador, `<Flyout dismissOnScroll>` fecha a nota quando a página avança. O deslocamento dentro da própria nota mantém a leitura. Escape devolve o foco ao botão. Ao abrir o painel, a demonstração recebe a paleta pública antes de carregar os controlos. A preferência de uma conta tem armazenamento próprio.

## Imagens e partilha

As ilustrações do céu, avião e cidades foram geradas para esta página e estão em WebP em `art`. As paisagens servem para identificar cada cenário. A imagem de partilha em `app/(site)/inicio` tem 1200 × 630 px e uma descrição própria. Revê ambas se mudares a marca ou o título. O endereço da imagem usa `APP_ORIGIN`, com alternativas para o domínio de produção da Vercel e para o servidor local. A indexação continua desativada neste ambiente.

Ver [percursos de verificação](../../../../../docs/verificacao.md) para testar os estados, o toque e os atalhos antes de entregar.
