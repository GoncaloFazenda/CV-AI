# Ativar contas no Neon

## 1. Separar as ligações

Cria um projeto Neon com Managed Better Auth. Confirma que a tabela externa `neon_auth."user"` existe com identificadores UUID. O Drizzle gere apenas o esquema `cv_ai`. A primeira migração destina-se a uma base nova. Se já aplicaste a versão para Supabase, prepara uma migração de dados à parte antes de trocar de fornecedor.

Usa [as ligações do Neon](https://neon.com/docs/connect/connect-from-any-app). Guarda a ligação direta de administração apenas no ambiente de migração. Para execução local, usa o modelo [apps/web/.env.example](../apps/web/.env.example) em `apps/web/.env.local`.

| Variável                | Utilização                                                            |
| ----------------------- | --------------------------------------------------------------------- |
| APP_ORIGIN              | Origem exata, por exemplo `http://127.0.0.1:3000`                     |
| NEON_AUTH_BASE_URL      | URL de Better Auth da mesma branch, incluindo o caminho até /auth     |
| NEON_AUTH_COOKIE_SECRET | Segredo aleatório exclusivo por ambiente com pelo menos 32 caracteres |
| DATABASE_URL            | Ligação agrupada do papel cv_ai_web, com TLS verificado               |

## 2. Rever e aplicar o SQL

Revê [a migração](../apps/web/migrations/0000_private_workspace.sql). Define `MIGRATION_DATABASE_URL` apenas no processo de administração e executa `pnpm db:migrate`. Se usares `apps/web/.env.migration.local` para guardar essa variável, carrega esse ficheiro explicitamente na sessão de migração. O servidor Next não o deve carregar.

Com a ligação direta em psql, define uma palavra-passe exclusiva com `\password cv_ai_web` e executa `ALTER ROLE cv_ai_web LOGIN;`. Usa a nova credencial na ligação agrupada. Confirma que o papel não tem privilégios de administração nem acesso ao esquema neon_auth. A aplicação valida o papel e define a identidade localmente em cada transação. As políticas de acesso por linha usam essa identidade.

## 3. Google e redirecionamentos

Segue o [guia OAuth do Neon](https://neon.com/docs/auth/guides/setup-oauth). Para experimentar localmente podes usar as credenciais partilhadas de desenvolvimento. Antes de abrir a utilizadores externos, cria um cliente Web na consola Google e autoriza o endereço exato `<NEON_AUTH_BASE_URL>/callback/google`. Configura o identificador e segredo do Google apenas no fornecedor Google do Neon e autoriza a origem da aplicação nos domínios de confiança dessa branch.

Reinicia o servidor. Em /inicio, «Entrar com Google» inicia o fluxo. O Neon recebe a resposta do Google. O SDK em proxy.ts troca o verificador em /vagas pela sessão. O servidor confirma a identidade junto do Neon nas páginas privadas e na API. Usa a origem configurada ao abrir o site.

## 4. Confirmar no ambiente de destino

Usa duas contas de teste autorizadas em perfis de navegador distintos. Depois de entrar em `/vagas`, abre **Definições → Dados → Gerir conta e vagas pessoais**. Cria um registo de exemplo em A. Em B, confirma que a lista pessoal em `/conta` está vazia e que o perfil é independente. O catálogo editorial de `/vagas` está presente para ambas as contas. Verifica rejeição de alteração cruzada, resposta 409 para URL repetido na própria conta, recarregamento, expiração de sessão e saída. Confirma que as respostas privadas têm `Cache-Control` com `no-store`.

Os testes incluídos exercitam o código real com um fornecedor simulado e Postgres temporário. A configuração OAuth, o TLS, o pool, os privilégios do administrador e as políticas do projeto alojado ainda exigem esta validação específica.

## 5. Alojamento futuro

Numa eventual publicação na Vercel, seleciona `apps/web` como aplicação do monorepo e inclui os pacotes de workspace exteriores a essa pasta no contexto de build. Configura apenas as quatro variáveis de execução, separadas por ambiente. Faz as migrações numa etapa controlada antes do arranque. Os testes, a demonstração e o build local não criam projetos nem publicam a aplicação.
