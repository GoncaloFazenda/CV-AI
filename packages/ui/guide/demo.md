# Da demo ao produto

A referência de identidade é o painel em `/explorar`. A página `/sistema` permite experimentar as peças sem associar o pacote a vagas ou a contas. O pacote funciona com dados de outro produto.

## Escolher a peça

| Situação | Componente de produção                         | O que preservar                                                                                                                   |
| -------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Ação     | `Button` ou `IconButton`                       | O texto e o SVG usam a mesma cor. O foco indica o alvo sem preencher a face. Usa o tom principal apenas para a decisão dominante. |
| Destino  | `ButtonLink` com `tone="primary"` ou `"glass"` | Mantém a semântica de navegação. Confirma o contraste depois de visitar o destino.                                                |
| Cartão   | `Surface` com `Tag` e `Meter`                  | Usa a mesma superfície da lista. O tamanho depende do conteúdo. Numa pilha, todas as faces ocupam a mesma célula de grelha.       |
| Escolha  | `Segmented`, `Toggle`, `SelectMenu`            | O indicador desloca-se dentro da pista. Selecionar ou passar o rato mantém o tamanho do texto e da caixa.                         |
| Contexto | `Hint`, `Flyout`, `Sheet`                      | Confirma foco, saída com Escape, toque, margens e legibilidade sobre texto.                                                       |

## Implementação

Importa os componentes de `@cv-ai/ui`. O painel e a biblioteca usam `src/panel.css` para o material, reflexos, menus e indicador. Os controladores do painel tratam a navegação e os dados específicos. O pacote fornece o aspeto e o comportamento comum. Os efeitos óticos e a abertura dos menus vivem em `src/optics.ts` e `src/menu-motion.ts`.

A percentagem é numérica. O indicador de encaixe muda aos 60 e aos 75, com três reflexos e sete bolhas. Mantém também o valor em texto. Se o produto tiver outro significado para a cor, define os critérios antes de reutilizar esta escala.

## Verificação de uma nova variante

1. Compara a peça com a demo em Grafite e Maré, com e sem cor na interface. Experimenta transparência reduzida e movimento reduzido.
2. Observa o repouso, hover, pressão, libertação, foco de teclado, escolha e regresso. Testa inversões rápidas e a saída durante a animação.
3. Mede posição e largura antes e depois. A sombra pode mudar. A legenda e o alvo não devem saltar. Testa a 320, 390, 1024 e 1440 px, com e sem necessidade de scroll.
4. Guarda uma captura do estado mais difícil e um teste da interação. Quando faltar um padrão, experimenta uma solução nova, explica a intenção e documenta a variante reutilizável na galeria.
