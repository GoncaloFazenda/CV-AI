# Componentes

A [galeria](../src/gallery.tsx) combina estes controlos e mostra o comportamento real de cada estado. O conteúdo é propriedade da aplicação que consome o pacote.

## Ações e ícones

- `Button` aceita `tone`, `busy`, `disabled` e as propriedades do botão nativo. O tipo por defeito é `button`. Usa `type="submit"` só na confirmação do formulário. A variante principal é clara e tem texto escuro. Reserva-a para a decisão dominante. Usa `glass` para ações de navegação, `quiet` para as secundárias e `danger` quando for necessário dar atenção ao risco.
- `IconButton` exige um `label` que exprima a ação. A legenda é a mesma para o leitor de ecrã, o teclado e o rato. Mantém alternativas textuais nos fluxos em que um ícone isolado possa ser ambíguo. Uma seta para fora do produto abre uma ligação verdadeira com uma indicação do destino.
- `Hint` serve para contexto breve. O elemento filho tem de aceitar referência e eventos. Evita colocar escolhas dentro da legenda. Em toque, toda a informação essencial fica acessível sem hover.
- Os símbolos partem de Lucide com 16 a 20 px, traço de cerca de 1,8 e cor herdada. Para uma ação de topo parte de 44 × 44 px. Usa 48 px em confirmações móveis. Entre decisões opostas deixa pelo menos 10 a 16 px de respiro e, se necessário, uma linha vertical curta sem área clicável.
- A mudança de estado não deve alterar a largura do texto, o peso da fonte ou a espessura da borda no mesmo fotograma. No carregamento, o nome permanece no botão e o indicador sobrepõe-se ao espaço reservado.

## Seletores e menus

`Segmented` mostra poucas vistas que partilham o mesmo contexto. Cada opção recebe `value`, `label` e, se útil, `count` e `icon`. Há uma seleção por grupo. O indicador prateado acompanha a seleção e o estado fica em `aria-pressed`. Permite contadores com vários dígitos. Em larguras extremas preserva primeiro os nomes das vistas e o contador ativo.

`SelectMenu` é indicado para escolhas de valor único. O botão fechado mostra a escolha. A opção ativa tem uma superfície própria e o foco do teclado é visível por cima dela. Evita duplicar a indicação com um símbolo redundante. `Toggle` representa uma decisão independente que é aplicada imediatamente. O nome mantém-se estável quando o estado muda.

`Flyout` ancora uma região interativa ao botão. Usa `side="top"` para decisões do rodapé e `bottom` no topo. Para posicionamento automático garante espaço de segurança junto ao ecrã. O botão deve continuar acessível quando o menu se fecha. Um painel com campos longos, várias decisões ou uma operação que exige atenção merece uma `Sheet`.

## Janelas

`Sheet` aceita `open` e `onOpenChange`. Inclui título acessível, foco contido e fecho por Escape. Usa `trigger` para devolver o foco ao controlo que a abriu. Ao usar um cabeçalho próprio, define `customHeader`, indica `title` e fornece um botão de fechar visível dentro da janela. Se o elemento anterior desaparecer, devolve o foco ao título ou à lista que permaneceu no ecrã.

Durante a abertura a janela recebe o foco. Assim, a primeira ação não mostra uma legenda sem intenção nem abre imediatamente o teclado virtual. O corpo pode deslocar-se, deixando as ações importantes disponíveis. Para um ecrã inteiro em mobile, remove a margem do fundo modal e reserva as áreas seguras. Mede a área de leitura com o teclado visível e na horizontal.

## Cartões, listas e progresso

`Surface` é uma base visual. Escolhe uma região semântica exterior apropriada, por exemplo `article`. Num cartão interativo, o título pode ser o botão cuja área se prolonga por CSS. Mantém as ações secundárias como irmãs com áreas próprias. Um botão dentro de outro cria navegação ambígua. Limita as etiquetas em cartões e conserva o conjunto completo no detalhe.

`Tag` apresenta um termo. Acrescenta texto ou símbolo quando `matched` estiver ativo. `Meter` representa uma proporção conhecida entre 0 e 100 e requer um nome. Mostra o número por escrito junto da barra. Uma medida desconhecida deve omitir o medidor. Para espera indefinida usa `Skeleton` ou o indicador de ação. Para progresso de uma operação usa a semântica nativa `progress`.

## Campos e falhas

`Field` associa nome, instrução e erro por identificadores. As propriedades entregues à função filha pertencem ao campo interativo. Conserva os dados quando o pedido falhar, explica o problema junto ao campo e permite tentar de novo. Evita mensagens técnicas do servidor. Usa `Notice` com `error` para um erro que exige atenção. O aviso normal é uma região de estado tranquila.

```tsx
<Field label="Nome" hint="Como te devemos tratar?" error={message}>
  {(attrs) => <input {...attrs} name="name" autoComplete="given-name" />}
</Field>
```

`Empty` combina título, contexto e uma próxima ação. Distingue a ausência de resultados da ausência de informação gravada. Um erro de ligação deve manter uma saída acessível, sem simular uma lista vazia.
