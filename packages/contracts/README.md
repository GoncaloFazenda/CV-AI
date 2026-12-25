# Contratos e validação

`src/index.ts` é a fonte dos esquemas Zod e tipos partilhados de pedidos e respostas. `src/openapi.ts` traduz os contratos para OpenAPI 3.1. Cada escrita aceita uma lista explícita de campos. A identidade é obtida no servidor.

| Método | Rota                | Resultado                                            |
| ------ | ------------------- | ---------------------------------------------------- |
| GET    | `/api/v1/profile`   | Perfil do utilizador ou valores iniciais             |
| PUT    | `/api/v1/profile`   | Substituição dos campos editáveis                    |
| GET    | `/api/v1/jobs`      | Lista privada do utilizador                          |
| POST   | `/api/v1/jobs`      | Criação da vaga e resposta 201                       |
| PATCH  | `/api/v1/jobs/{id}` | Atualização parcial da leitura, marcação e avaliação |
| GET    | `/api/v1/openapi`   | Especificação pública da API sem dados de conta      |

Usa `Content-Type: application/json` com corpo até 64 KiB. Para uma marcação envia `{"saved":true}`. Para voltar a pôr uma vaga por ler usa `{"read":false}`. Para retirar uma avaliação usa `{"rating":null}`. Os campos omitidos preservam os valores anteriores. O preço é texto publicado ou `null`. A aplicação não converte moedas, periodicidade nem benefícios.

Na web, a sessão usa cookies HTTP-only emitidos pelo servidor. A origem das escritas tem de coincidir com `APP_ORIGIN`. O contrato OpenAPI descreve o modo Bearer para um cliente externo autorizado. A sessão de browser nunca é usada como alternativa a um Bearer inválido.

As respostas de erro usam `error.code` e `error.message`. O cliente traduz códigos conhecidos para mensagens seguras. Trata 400 como validação, 401 como sessão ausente ou expirada, 403 como origem recusada, 404 como recurso indisponível, 409 como duplicado e 503 como indisponibilidade. Um identificador de outra conta produz 404, sem confirmar a existência do registo.

Depois de alterar um esquema, corre `pnpm api:export`. A verificação `pnpm api:check` deteta divergências em [docs/openapi.json](../../docs/openapi.json). Ao publicar uma mudança incompatível, cria uma nova versão da rota antes de retirar a anterior.
