# Fundamentos

Um bom ecrã permite reconhecer o que é informação, o que é uma ação e o que mudou. A inspiração vem da [hierarquia de materiais da Apple](https://developer.apple.com/design/human-interface-guidelines/materials) e do [estudo de interações em vidro](https://developer.apple.com/videos/play/wwdc2025/219/). Cada valor deste guia é uma escolha própria do sistema web e pode ser afinado com base em observação.

## Composição

Começa com o conteúdo no menor ecrã suportado. Mantém a ordem de leitura quando passas para duas colunas. Em listas com detalhe, deixa a lista navegar de forma independente no computador. No telefone, dá a largura toda ao conteúdo e preserva a posição anterior ao fechar. Ações essenciais devem continuar alcançáveis com o polegar.

Usa um ponto forte por região. O título identifica a tarefa, o valor principal dá uma resposta e o texto secundário acrescenta contexto. Quando uma unidade for conhecida, deixa o número ter mais peso do que a unidade. Quando uma informação opcional faltar, remove o campo e devolve o espaço aos outros.

## Escalas

| Token de espaço | Medida em px | Exemplo                                        |
| --------------- | ------------ | ---------------------------------------------- |
| xs              | 4            | Distância entre um número e o rótulo associado |
| sm              | 8            | Ícone e texto, separação curta entre etiquetas |
| md              | 12           | Blocos dentro do cartão, menu e botão          |
| lg              | 16           | Interior de formulários e margem móvel         |
| xl              | 24           | Mudança de assunto dentro da ficha             |
| section         | 32           | Início de uma secção de leitura                |
| block           | 48           | Intervalo entre composições independentes      |

A grelha usa uma base de 4 px. Ajustes óticos de 1 ou 2 px fazem sentido quando a silhueta de um símbolo parece fora do centro. Corrige a posição de repouso de forma consistente. Uma correção aplicada apenas no hover cria um salto.

Os raios de referência são 10 px em elementos pequenos, 14 px nos campos, 22 px nos painéis e 30 px nas janelas. Uma cápsula usa o raio máximo. Nos cantos encaixados considera o raio exterior menos a distância de inserção antes de escolher um novo valor.

## Tipografia

| Papel                       | Tamanho inicial  | Peso e altura de linha |
| --------------------------- | ---------------- | ---------------------- |
| Título de entrada           | 40–84 px fluidos | 690, 1,06              |
| Título de página ou detalhe | 22–36 px         | 650–700, 1,15          |
| Secção                      | 17–21 px         | 620–680, 1,25          |
| Corpo                       | 16–18 px         | 420–480, 1,5–1,65      |
| Controlo                    | 13–16 px         | 520–620, 1,25          |
| Legenda                     | 12–14 px         | 480–550, 1,4           |

Aplica os tamanhos de texto em `rem`. Reserva 16 px para campos de escrita móveis. Um parágrafo longo lê-se melhor com cerca de 55 a 75 caracteres por linha. Não alargues o texto só porque o monitor o permite. Usa números tabulares em comparações, contadores e montantes. Testa «1», «48», «100» e títulos longos no tipo de letra real. Em botões, centra o conjunto de ícone e texto pela massa visual.

## Materiais

| Camada   | Componente                 | Receita inicial                               | Critério de aprovação                                                 |
| -------- | -------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| Fundo    | `Wallpaper`                | Curvas vetoriais e zonas de luz larga         | O contorno é percetível e não atravessa texto com contraste excessivo |
| Cartão   | `Surface`                  | 27%, difusão de 2,4 px                        | A cor do fundo atravessa o cartão                                     |
| Ação     | `Button`                   | 23%, difusão de 2,6 px                        | Mantém o texto e o ícone visíveis                                     |
| Leitura  | `Surface level="reading"`  | Base a 43%, difusão de 18 px                  | Um parágrafo pode ser lido sem seguir a linha do fundo                |
| Menu     | `ui-menu-glass`            | Base a 32%, difusão de 16 px e sombra elevada | Texto subjacente não se consegue ler através do menu                  |
| Interior | `Surface level="embedded"` | Tinta de 6% sobre a camada existente          | Agrupa sem acrescentar outra difusão dispendiosa                      |

Em monocromático, a base dos cartões passa a 30% e a de leitura a 47%. Com transparência reduzida automática, cartões e controlos passam a 46% e 42%, ambos com 3,6 px de difusão.

A saturação e a difusão são aplicadas à superfície, nunca aos filhos. O vidro nasce da cor transmitida pelo fundo, de uma linha refletida na aresta e da diferença entre as faces. Evita empilhar filtros caros e sombras em todos os níveis. A imagem deve continuar legível com `backdrop-filter` indisponível. Na ausência de suporte, existem valores de base opacos.

## Cor e preferência

Usa `--ui-text` para títulos e ações, `--ui-muted` para parágrafos e `--ui-quiet` para contexto. `--ui-accent` identifica estado positivo ou correspondência. `--ui-emphasis` destaca informação, `--ui-danger` assinala uma ação destrutiva ou falha. O texto e o ícone também devem comunicar o estado quando toda a cor desaparecer.

A interface e o fundo têm preferências independentes. O material automático segue a preferência de transparência do sistema. O utilizador pode pedir vidro ou opacidade. Mantém uma alternativa de alto contraste. Testa cada combinação de Maré, Grafite, Íris e Poente na parte mais clara e mais escura do desenho. Evita aplicar uma escala de cinzentos ao contentor raiz, porque também apagaria a cor do fundo e alteraria a composição das camadas.

## Adaptar a uma marca

Mantém as variáveis semânticas e muda primeiro duas ou três, por exemplo a cor de destaque, a tipografia e o raio. Define o tema no documento quando existirem portais, para que as janelas herdem os mesmos valores. A galeria deve tornar as consequências da mudança visíveis em conjunto.
