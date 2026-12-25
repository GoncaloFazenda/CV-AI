# Sistema visual portátil

Componentes React, materiais de vidro, escalas, animações e uma galeria de trabalho. O pacote funciona com TypeScript e React 19. Os componentes usam APIs do browser e podem ser importados por uma aplicação web que nunca tenha ouvido falar de vagas ou currículos.

## Experimentar

No projeto de origem, corre `pnpm dev` e abre [Sistema visual](http://127.0.0.1:3000/sistema). Muda o material, alterna os dois controlos de cor, seleciona uma vista e simula um erro. A galeria faz parte do pacote e pode acompanhar-te.

## Transportar

1. Corre `pnpm ui:pack` na raiz. O ficheiro `artifacts/cv-ai-ui-0.1.0.tgz` inclui este README, os guias, os tokens e o código dos componentes. Nenhum passo publica o pacote.
2. Copia o arquivo para `vendor` no projeto de destino. Instala-o com `pnpm add ./vendor/cv-ai-ui-0.1.0.tgz`. O consumidor fornece React e React DOM 19.
3. O pacote distribui TypeScript e TSX. Usa um bundler que os compile. Em Next.js acrescenta `transpilePackages: ['@cv-ai/ui']` ao `next.config.ts`, preservando as outras entradas. Num monorepo podes copiar a pasta inteira e usar `workspace:*` em vez do arquivo.
4. Importa o CSS uma vez e coloca o provider acima da experiência. Escolhe uma chave própria para o novo produto. O fundo é opcional. Se usares `Wallpaper`, define uma cor base escura em `html` e mantém o `body` transparente, para o plano de fundo com índice negativo continuar visível.
5. Se o projeto usar outra tecnologia, leva [os tokens](src/tokens.css), [as escalas TypeScript](src/tokens.ts) e os guias. Recria as interações nos controlos nativos da plataforma.

```tsx
import { GlassProvider, Wallpaper } from '@cv-ai/ui';
import { Gallery } from '@cv-ai/ui/gallery';
import '@cv-ai/ui/styles.css';
import '@cv-ai/ui/gallery.css';

export default function VisualLab() {
  return (
    <GlassProvider storageKey="novo-produto.aparencia.v1">
      <Wallpaper />
      <main>
        <h1>Biblioteca visual</h1>
        <Gallery />
      </main>
    </GlassProvider>
  );
}
```

O pacote usa a família do sistema, incluindo Segoe UI no Windows. Podes substituir `--ui-font`. Consulta a [referência da demo](guide/demo.md) antes de criar variantes.

## Mover o fundo com um cartão

Usa `<Wallpaper />` para um fundo fixo que siga as preferências da aplicação. Para rodar ou ampliar todo o cenário durante o scroll, usa `<Wallpaper cached />`. O segundo modo reutiliza a camada Grafite já desenhada a 1600 × 1000 px. As cores, a seleção do fundo e a monocromia continuam a responder aos mesmos controlos. A componente deixa o movimento ao cuidado da página.

Os dois modos e o painel usam [Graphite](src/graphite.tsx). Se a superfície já tiver as suas próprias camadas, usa `import { Graphite } from '@cv-ai/ui/graphite'` e aplica uma classe ao SVG com `<Graphite className="wallpaper" />`. Se alterares o vetor, corre `pnpm ui:texture` no repositório de origem e confere as duas variantes. A textura gerada viaja com o pacote. A aplicação que o recebe só precisa de conseguir resolver a imagem referenciada no CSS.

## Mostrar a preferência desde a primeira pintura

Quando renderizas HTML no servidor, podes incluir `AppearanceScript` de `@cv-ai/ui/appearance-script` no `head`. Usa a mesma `storageKey` que em `GlassProvider`. O script lê apenas as escolhas de apresentação e define atributos em `html` antes de o browser desenhar o fundo. A leitura falhada conserva a aparência inicial. A aplicação Next usa este mecanismo.

```tsx
import { AppearanceScript } from '@cv-ai/ui/appearance-script';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" suppressHydrationWarning>
      <head>
        <AppearanceScript storageKey="novo-produto.aparencia.v1" />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

O aviso de hidratação é suprimido apenas no elemento cujos atributos o script pode mudar. Se o alojamento exigir um `nonce` para scripts, passa-o ao componente. Mantém as preferências fora do conteúdo executável e confirma o resultado com a rede limitada. Em aplicações que só renderizam no cliente, o provider funciona por si.

## Mapa do pacote

| Importação                                    | Uso                                                   |
| --------------------------------------------- | ----------------------------------------------------- |
| `@cv-ai/ui`                                   | Provider, fundo, controlos, superfícies e estados     |
| `@cv-ai/ui/styles.css`                        | Estilos dos componentes e variáveis de base           |
| `@cv-ai/ui/appearance-script`                 | Preferências antes da primeira pintura no servidor    |
| `@cv-ai/ui/tokens.css`                        | Apenas variáveis sem componentes                      |
| `@cv-ai/ui/tokens`                            | Escalas, tempos e preferências sem dependência do DOM |
| `@cv-ai/ui/gallery` e `@cv-ai/ui/gallery.css` | Galeria interativa opcional                           |

## Guia de decisões

- [Fundamentos, tipografia, cor, espaçamento e vidro](guide/fundamentos.md)
- [Anatomia e comportamento dos componentes](guide/componentes.md)
- [Movimento, estados, acessibilidade e revisão visual](guide/interacao.md)

## Como evoluir sem engessar a linguagem

Escolhe primeiro a intenção. Se uma nova interação comunicar melhor a consequência da ação, experimenta-a e compara com o padrão atual. Mantém no produto o que lhe é específico. Quando a solução funcionar em dois contextos, dá-lhe um nome de função, torna o conteúdo configurável, cria um exemplo na galeria e verifica o teclado, o toque e os estados de erro.

Um componente público novo deve explicar o que controla, o que recebe do consumidor e o que acontece com textos ou dados inesperados. Regista no guia a razão da escolha. Preserva a liberdade de substituir uma solução que deixou de resultar.
