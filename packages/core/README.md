# Regras de negócio

Este pacote não importa Next.js, DOM, armazenamento ou SDK de autenticação. Os tipos vêm de `@cv-ai/contracts`. As mesmas funções podem ser chamadas em React Native ou numa implementação de servidor.

- `updateJob` recebe o instante de forma explícita. Reabrir preserva a primeira leitura. Desmarcar e voltar a abrir começa uma nova leitura.
- `inView` separa a fila de trabalho das marcações. Uma vaga guardada sem abrir sai de «Por ler» e pode regressar se a marca for retirada. Uma vaga aberta e guardada aparece em «Lidas» e «Guardadas». «Todas» contém cada registo uma vez.
- `filterJobs` conserva a ficha que se está a ler até avançar e combina regime, salário e pesquisa. A data de entrada ordena «Todas». «Lidas» e «Guardadas» usam as respetivas datas. Em empate, o identificador fixa a ordem.
- `findJobs` pesquisa cargo, empresa, localização e tecnologias. Escrever só altera as sugestões. A confirmação é responsabilidade da interface.
- `overlap` calcula a percentagem arredondada das tecnologias distintas da vaga encontradas no perfil. Quatro em cinco dão 80%. Uma das listas vazia resulta em `null`. A regra não tenta adivinhar sinónimos nem senioridade.
- `normalizeJob` conserva parâmetros e fragmentos na ligação. Um serviço pode usar qualquer deles para identificar anúncios diferentes.

As operações reais têm equivalentes transacionais em `apps/web/src/server/db/queries.ts`. Ao alterar a semântica de leitura ou marcação, atualiza os testes unitários, da base e do browser em conjunto.
