# Ativar contas num ambiente próprio

O repositório está pronto para desenvolvimento local sem contas. Este guia descreve uma configuração futura em ambiente autorizado. Não corras migrações sobre uma base partilhada sem rever o destino e o SQL.

## 1. Separar as ligações

Cria um projeto Supabase de desenvolvimento e consulta o painel Connect. Obtém o URL do projeto e a chave publicável. Em `apps/web` copia `.env.example` para `.env.local`, que é ignorado pelo Git.

| Variável                   | Onde deve existir                | Valor esperado                                                       |
| -------------------------- | -------------------------------- | -------------------------------------------------------------------- |
| `APP_ORIGIN`               | Servidor web                     | Origem exata, por exemplo `http://127.0.0.1:3000` em desenvolvimento |
| `SUPABASE_URL`             | Servidor web                     | URL HTTPS do projeto                                                 |
| `SUPABASE_PUBLISHABLE_KEY` | Servidor web                     | Chave publicável do projeto                                          |
| `DATABASE_URL`             | Servidor web                     | URL da ligação restrita de aplicação                                 |
| `MIGRATION_DATABASE_URL`   | Só no processo local de migração | Ligação direta de administração, ou pool de sessão quando necessário |

Usa uma origem única em cada ambiente. `localhost` e `127.0.0.1` têm origens diferentes. Em produção usa HTTPS. Não coloques segredos num nome `NEXT_PUBLIC_`, em capturas, em argumentos guardados no histórico nem em pedidos de ajuda.

## 2. Rever e aplicar o SQL

O [esquema](../apps/web/src/server/db/schema.ts) referencia `auth.users`. O Supabase gere essa tabela. Em desenvolvimento e testes automatizados as bases são distintas.

1. Confirma a base e a identidade que fará a migração. Inspeciona [o SQL inicial](../apps/web/migrations/0000_private_workspace.sql). Cria o esquema privado `cv_ai`, o papel restrito `cv_ai_web` sem login, chaves para os utilizadores, políticas por proprietário e permissões mínimas. Um nome de papel ou esquema já ocupado exige rever a configuração.
2. Disponibiliza `MIGRATION_DATABASE_URL` apenas nessa sessão e corre `pnpm db:migrate` na raiz. O comando recusa a ausência da variável. Não uses `drizzle-kit push` para substituir o histórico.
3. Ativa a entrada do papel na sessão administrativa com `ALTER ROLE cv_ai_web LOGIN;`. Define uma palavra-passe única num gestor seguro, por exemplo através de `\password cv_ai_web` no psql. Não guardes a senha no SQL de migração.
4. Retira a ligação de administração do ambiente de execução. Usa o [pool partilhado de transações](https://supabase.com/docs/guides/database/connecting-to-postgres) na porta 6543 com o papel restrito em `DATABASE_URL`. Conserva a referência do projeto e o host fornecidos pelo painel. A forma habitual do utilizador é `cv_ai_web.<referência-do-projeto>`. Codifica caracteres especiais da palavra-passe no URL. Configura TLS e valida a cadeia de certificados para o host de destino. Verifica no ambiente de destino que `select current_user` devolve `cv_ai_web`.
5. O servidor usa `prepare: false` com o [Drizzle e o pool de transações](https://supabase.com/docs/guides/database/drizzle). A aplicação usa colunas conhecidas e desativa a consulta automática de tipos. O teste com Postgres verifica arrays e datas.

Nas ligações fora do computador, a aplicação e o Drizzle Kit pedem `sslmode=verify-full`. Confirma a [configuração SSL do Supabase](https://supabase.com/docs/guides/platform/ssl-enforcement) para o destino específico de cada ligação. Se a autoridade certificadora do projeto ainda não estiver na lista de confiança, instala o certificado apropriado nesse ambiente ou usa `sslrootcert` com um caminho acessível ao processo. Guarda os certificados fora do Git. O servidor de teste local em `127.0.0.1` dispensa TLS.

O papel de aplicação só pode ler e inserir nas tabelas previstas e alterar as colunas autorizadas. Não é administrador. As políticas de [segurança por linha](https://supabase.com/docs/guides/database/postgres/row-level-security) distinguem contas. A cada pedido, o servidor verifica a identidade e aplica a identificação à transação. No fim, o contexto desaparece da ligação. O segredo de `DATABASE_URL` continua a dar acesso de confiança ao servidor. Nunca o entregues ao browser. Não exponhas o esquema `cv_ai` na API de dados do Supabase.

## 3. Google e redirecionamentos

Segue o [guia oficial de Google no Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google). Há dois destinos diferentes.

- Na consola Google autoriza o endereço de retorno apresentado pelo Supabase, habitualmente `https://<referência>.supabase.co/auth/v1/callback`. Ativa o fornecedor Google no Supabase com as credenciais de OAuth. O segredo de Google fica no fornecedor.
- Na lista de redirecionamentos permitidos do Supabase adiciona o destino exato da app, em desenvolvimento `http://127.0.0.1:3000/auth/callback`. Para outro ambiente usa o domínio desse ambiente. Confirma o Site URL e as contas de teste permitidas.

Reinicia o servidor web com as quatro variáveis de execução. Na entrada deve surgir «Entrar com Google». O pedido POST inicia o fluxo PKCE. A rota de retorno troca o código por sessão e segue sempre para `/vagas` se houver sucesso. Os cookies são HTTP-only, SameSite Lax e Secure em HTTPS. O servidor não reutiliza um cliente de autenticação entre pedidos. Consulta a [integração SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs).

## 4. Confirmar no ambiente de destino

Usa duas contas de teste autorizadas em perfis de navegador distintos. Depois de entrar em `/vagas`, abre **Definições → Dados → Gerir conta e vagas pessoais**. Cria um registo de exemplo em A. Em B, confirma que a lista pessoal em `/conta` está vazia e que o perfil é independente. O catálogo editorial de `/vagas` está presente para ambas as contas. Verifica rejeição de alteração cruzada, resposta 409 para URL repetido na própria conta, recarregamento, expiração de sessão e saída. Confirma que as respostas privadas têm `Cache-Control` com `no-store`.

Os testes incluídos exercitam o código real com um fornecedor simulado e Postgres temporário. A configuração OAuth, o TLS, o pool, os privilégios do administrador e as políticas do projeto alojado ainda exigem esta validação específica.

## 5. Alojamento futuro

Numa eventual publicação na Vercel, seleciona `apps/web` como aplicação do monorepo e inclui os pacotes de workspace exteriores a essa pasta no contexto de build. Configura apenas as quatro variáveis de execução, separadas por ambiente. Faz as migrações numa etapa controlada antes do arranque. Os testes, a demonstração e o build local não criam projetos nem publicam a aplicação.
