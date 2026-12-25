# Movimento e revisão

Um movimento útil indica origem, destino ou continuidade. Antes de escolher uma curva, completa a frase «Quando faço isto, devo perceber que…». Se a resposta não for clara, simplifica a interação.

## Ritmo

| Evento                   | Referência inicial                                | O que fica estável                        |
| ------------------------ | ------------------------------------------------- | ----------------------------------------- |
| Hover, pressão, foco     | 120–160 ms                                        | Largura, contorno e centro ótico do texto |
| Troca de resultado       | 180–220 ms                                        | Posição de leitura e foco                 |
| Menu a abrir             | 260–300 ms, de 0,958 a 1 com ressalto até 1,007   | Ponto de origem e espaço do cursor        |
| Menu a fechar            | 150–175 ms em direção à origem                    | Elemento que disparou a ação              |
| Mudança de segmento      | Mola de rigidez 465, amortecimento 37, massa 0,95 | Fundo exterior e nomes das opções         |
| Substituição de conteúdo | Saída curta e entrada com amortecimento           | Limites da área de trabalho               |
| Confirmação de destino   | Cerca de 3,6 segundos                             | A próxima interação continua disponível   |

As referências estão em [tokens.ts](../src/tokens.ts) e [tokens.css](../src/tokens.css). As transições CSS usam milissegundos. Motion recebe segundos. Em listas longas, anima apenas o necessário. Nenhum cálculo de scroll deve percorrer todos os cartões a cada fotograma.

## Gestos e interrupções

- Usa `transform` e opacidade em camadas pequenas. A borda final e a largura da área rolável existem desde o primeiro fotograma. Evita animar o tamanho da janela com texto já quebrado.
- Conserva a origem do menu no lado do disparador. Não atravesses o ponteiro em repouso. A entrada pode ultrapassar muito ligeiramente a posição final. A saída é mais curta e devolve o controlo.
- Uma segunda interação durante a saída deve ser respeitada. Experimenta selecionar e pressionar Esc de imediato. Testa também clicar rapidamente noutra opção e sair da janela enquanto uma avaliação fecha.
- Em listas, aplica a máscara de difusão às extremidades do contentor. O cartão em trânsito mantém a sua própria luz. Uma transição de filtro não deve fazer piscar o painel inteiro.
- Quando duas ações têm destinos próximos, combina direção, símbolo, texto de confirmação e estado persistente na lista. Conserva o próximo conteúdo utilizável. Não obrigues o utilizador a seguir o movimento com os olhos.
- Com redução de movimento, elimina deslocação, rotação e ressalto. Mantém a mudança de estado, a leitura do resultado e as mensagens. Um carregamento sem animação também precisa de uma descrição.

## Acessibilidade

Verifica o contraste sobre o fundo final, sobretudo em vidro sobre zonas claras. Como referência, aponta para 4,5:1 no texto normal e 3:1 em texto grande e controlos essenciais. Consulta as [WCAG 2.2](https://www.w3.org/TR/WCAG22/). A análise automática é um primeiro filtro. Uma captura composta e um teste humano ajudam a encontrar texto legível num fundo e perdido noutro.

- Percorre o ecrã com Tab e Shift+Tab. Os botões ativam-se com Enter ou Espaço e os menus suportam setas. Confirma que o foco regressa a uma posição útil após fechar.
- Experimenta 200% de zoom, redução de transparência, movimento reduzido e modos monocromáticos independentes.
- Simula um nome longo, moeda sem cadência, erro de rede, lista vazia e um contador com três dígitos. Uma ausência de dados nunca deve parecer uma resposta negativa.

## Revisão visual reutilizável

1. Compara 320 × 568, 390 × 844, 568 × 320, 820 × 1180 e 1440 × 900. Escolhe mais uma largura imediatamente antes e depois de cada mudança de layout.
2. Captura o repouso, o primeiro foco, a abertura, o estado estável e o fecho. Compara as coordenadas do texto antes e depois do hover. Inspeciona margens, contadores, sombras, recorte da última linha e áreas seguras.
3. Passa por todos os fundos. Um contorno deve continuar levemente presente sob o vidro, mas o parágrafo atrás de um menu nunca deve ser reconhecível.
4. Faz scroll rápido, para o rato sobre uma área de passagem e interrompe animações. Em toque, confirma que não há uma dica persistente a tapar o próximo botão.
5. Regista no relatório o dispositivo, a aplicação, os estados simulados e o que ficou por testar. Distingue sempre uma simulação de um teste em equipamento físico.
