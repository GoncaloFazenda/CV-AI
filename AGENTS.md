# Guia para pessoas e agentes

Este projeto nasce de iteração direta com quem usa o painel. O critério de qualidade é conseguir perceber onde se está, o que acabou de acontecer e como voltar atrás. A proximidade com o estilo da Apple vem da atenção à leitura, aos materiais e ao movimento. Cria soluções próprias quando melhorarem o resultado.

## Antes de alterar

- Identifica o percurso real afetado e experimenta-o num ecrã pequeno e num grande. Distingue alterações de design de mudanças de significado ou de dados.
- Consulta o [sistema visual](packages/ui/README.md). O guia é um ponto de partida. Para uma interação nova, documenta a intenção e mostra um exemplo na galeria se for reutilizável.
- O HTML, o currículo e os dados pessoais que possam existir acima desta pasta não são dependências da aplicação. Usa amostras fictícias nos testes, documentação e capturas.
- Preserva alterações locais. Mantém autorizações separadas para infraestrutura, comunicação externa e publicação. Nunca incluas credenciais, tokens, documentos pessoais ou traços de sessões reais no repositório.

## Ao desenvolver

- Usa TypeScript estrito e nomes que expliquem a leitura do código. Prefere funções curtas por intenção e separa regras puras, transporte, armazenamento e apresentação. Mantém a direção das dependências descrita em [arquitetura](docs/arquitetura.md).
- Para padrões do Next consulta a documentação da versão instalada. Usa componentes de cliente só onde há interação ou APIs do dispositivo. Mantém credenciais e validação de identidade no servidor.
- O utilizador recebe uma mensagem concreta quando a API falha. Mantém visíveis a ação de recuperação e o trabalho ainda por gravar. Nunca mostres SQL, mensagens arbitrárias do servidor ou dados de terceiros.
- Cada acesso privado deve verificar a identidade e respeitar as políticas por linha. Altera os esquemas e as migrações em conjunto. Confirma acessos positivos e negativos com duas contas.
- Informação ausente continua ausente. Usa valores de salário só quando publicados, conservando unidade, moeda e ressalvas. A leitura, a gravação e a avaliação são independentes. A correspondência tecnológica nunca depende de salário ou de poupança.
- Em futuras vagas que impliquem mudança, mostrar o saldo mensal de T1 e T2 para um adulto a suportar a renda integral quando os dados bastarem. Quando não bastarem, explicar o que falta e o líquido necessário onde houver orçamento. Não filtrar por uma sobra mínima.
- O pacote visual é transportável. Evita nele dependências de negócio, de autenticação ou de navegação específicas deste site.

## Antes de entregar

Formata e executa as verificações relevantes de [docs/verificacao.md](docs/verificacao.md). Compara capturas reais das superfícies mudadas. Testa navegação por teclado, toque, textos longos, movimento interrompido e o primeiro e último fotogramas. Inspeciona o contraste sobre vários fundos, sem deslocações de texto, botões ou contadores. Distingue o que foi testado localmente, em simulação e num serviço real.

## Identidade visual

Usa /demo como referência para novas páginas. Reutiliza packages/ui e consulta guide/demo.md dentro do pacote. Podes criar padrões quando faltar uma solução e documentá-los em /sistema. Compara capturas em computador e telemóvel. Verifica contraste, foco, hover, pressão, libertação, inversão de animações e estabilidade das posições durante o scroll e as mudanças de conteúdo.
