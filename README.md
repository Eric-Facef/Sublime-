# Sublime + — Simulador de Uniformes

Simulador self-service: o cliente monta o uniforme (peças, modelo, estampa, cores, gola, escudo, nome/número, patrocínios, logos), vê a prévia ao vivo em SVG, confere o orçamento e envia o pedido pelo WhatsApp.

**Stack:** React 18 + TypeScript + Vite + CSS (client) · Node + Express + TypeScript + Prisma + PostgreSQL (server)

## Como rodar localmente (passo a passo)

**Pré-requisitos:** Node.js 20+, npm e Docker (para o PostgreSQL) — ou um PostgreSQL 14+ já instalado.

```bash
# 1) instalar as dependências (na raiz do projeto)
npm install

# 2) subir o banco PostgreSQL com Docker
docker compose up -d

# 3) criar o arquivo de variáveis do servidor
cp server/.env.example server/.env

# 4) criar as tabelas e popular preços, descontos e o usuário admin
npm run db:migrate -w server -- --name init
npm run db:seed -w server

# 5) (opcional) número do WhatsApp para o botão do orçamento
cp client/.env.example client/.env
# edite client/.env, ex.: VITE_WHATSAPP_NUMBER=5516999999999

# 6) subir servidor (porta 3333) e site (porta 5173) juntos
npm run dev
```

Outros scripts (na raiz): `npm run build` (build do client) · `npm run typecheck` · `npm run db:studio -w server` (ver o banco no navegador).

### O que testar

| O quê | Onde | Como |
| --- | --- | --- |
| Simulador | http://localhost:5173 | Monte o uniforme e confira a prévia e o orçamento |
| Enviar pedido | botão do orçamento | Preencha nome e telefone; o pedido é gravado no banco e abre o WhatsApp |
| Login da equipe | http://localhost:5173/admin (ou botão **Entrar** no topo) | E-mail `admin@sublime.com` e senha `trocar-esta-senha` (valores do `server/.env`) |
| Pedidos | painel → aba **Pedidos** | Filtre, abra um pedido, mude status e prioridade |
| Preços e descontos | painel → aba **Preços** | Altere um valor, salve e veja o novo orçamento no simulador |
| Equipe | painel → aba **Equipe** (só administrador) | Crie um **Operador**, saia e entre com ele: a aba Equipe não aparece |
| Trocar senha | painel → **Alterar senha** | Exige a senha atual; mínimo de 8 caracteres |
| Acompanhamento do cliente | `#/acompanhar/<código>` | O link vai na mensagem do WhatsApp |

Troque a senha do administrador (`ADMIN_SENHA`) antes de colocar em produção.

### Problemas comuns

- **`Variáveis de ambiente inválidas`** — falta o `server/.env` ou o `JWT_SECRET` tem menos de 32 caracteres.
- **`address already in use` na porta 5432** — você já tem um PostgreSQL local. No `docker-compose.yml` troque `'5432:5432'` por `'5433:5432'` e no `server/.env` use `localhost:5433` na `DATABASE_URL` (usuário e senha do Docker: `sublime` / `sublime`).
- **`Can't reach database server`** — o Docker não está rodando ou o `docker compose up -d` não foi executado; espere uns segundos e tente de novo.
- **`Drift detected` no `db:migrate`** — o banco do Docker tem tabelas de uma tentativa anterior. Para recriar do zero (apaga os dados do banco do Docker): `docker compose down -v && docker compose up -d`, e rode o migrate e o seed de novo.
- **Login não entra** — o admin só existe depois do `npm run db:seed -w server`. O seed não troca a senha de um e-mail que já existe.
- **Página antiga no navegador** — aperte `Ctrl+Shift+R`.

## Estrutura

```
sublime-uniformes/
├─ shared/                     tipos e cálculo do orçamento usados pelo client e pelo server
│  ├─ types.ts
│  └─ orcamento.ts
├─ server/src/
│  ├─ prisma/schema.prisma     modelo do banco (pedidos, clientes, preços, histórico...)
│  ├─ prisma/seed.ts           preços e descontos iniciais
│  ├─ index.ts · app.ts        inicialização e configuração do Express
│  ├─ config/ · lib/           variáveis de ambiente, Prisma client, erros
│  ├─ routes/                  catalogo, orcamento, pedidos
│  ├─ services/                regras de negócio (preços, orçamento, pedidos, upload de imagens)
│  ├─ schemas/projeto.ts       validação (zod) do projeto enviado pelo simulador
│  └─ middlewares/             tratamento de erros
└─ client/src/
   ├─ App.tsx · main.tsx
   ├─ components/              Cabecalho, BarraEtapas, PreviaUniforme, PainelEditor, UniformeSVG
   │  ├─ etapas/               uma tela por etapa (Peças, Modelo, Estampa, Cores, ...)
   │  ├─ modais/               orçamento, salvar, minhas simulações, nova simulação
   │  └─ ui/                   campos, chips, editor de cores, lista de logos
   ├─ store/                   ProjetoContext (estado + desfazer/refazer), UiContext, Toast
   ├─ data/                    catálogo (estampas, modelos, paleta) e projeto inicial
   ├─ hooks/ · utils/          upload de imagens, API, WhatsApp, exportar PNG, localStorage
   └─ styles/                  base.css, layout.css, componentes.css, responsivo.css
```

## Personalização rápida

- **Preços e descontos:** ficam no banco (tabelas `config_precos` e `faixas_desconto`). Os valores iniciais vêm de `server/src/data/precos.ts` e `shared/orcamento.ts` (`FAIXAS_DESCONTO`) pelo seed. O client também tem um fallback em `client/src/data/precosPadrao.ts` (usado só se a API estiver fora do ar).
- **Equipe e preços:** no painel (`#/admin`), aba **Equipe** (criar usuários, trocar papel, desativar, redefinir senha) e aba **Preços** (valores e faixas de desconto) — ambas editáveis só por administradores. Qualquer usuário pode alterar a própria senha em "Alterar senha".
- **Número do WhatsApp:** `client/.env` → `VITE_WHATSAPP_NUMBER` (só dígitos, com DDI+DDD).
- **Estampas, modelos, cores da paleta:** `client/src/data/catalogo.ts` (e o desenho em `components/UniformeSVG.tsx`).
- **Cores do tema:** variáveis no topo de `client/src/styles/base.css`.

## Observações

- O WhatsApp não permite anexar imagem por link: o botão abre a conversa com o resumo do pedido, e o cliente usa "Baixar imagem PNG" para enviar o desenho em seguida.
- As simulações salvas ficam no `localStorage` do navegador (limite de ~12 projetos; imagens grandes ocupam espaço).
- O desenho do uniforme é ilustrativo (SVG simples). Para um visual mais realista, troque os `path` em `UniformeSVG.tsx` por arte própria.

## Telas

- Simulador: `http://localhost:5173/`
- Painel da equipe: `http://localhost:5173/#/admin` (login criado pelo seed com `ADMIN_EMAIL`/`ADMIN_SENHA` do `server/.env`)
- Acompanhamento do cliente: `#/acompanhar/<código>` (o link vai na mensagem do WhatsApp)

## API

| Método | Rota | Acesso | O que faz |
| --- | --- | --- | --- |
| GET | `/api/saude` | público | Verifica API e conexão com o banco |
| GET | `/api/catalogo` | público | Preços e faixas de desconto vigentes |
| POST | `/api/orcamento` | público | Calcula o orçamento oficial |
| POST | `/api/pedidos` | público | Registra o pedido (corpo: `Projeto` com `contato`) |
| GET | `/api/pedidos/acompanhar/:codigo` | público | Status do pedido para o cliente |
| POST | `/api/auth/login` | público | Login (devolve token JWT) |
| GET | `/api/auth/me` | login | Usuário logado |
| POST | `/api/auth/senha` | login | Troca a própria senha (exige a senha atual) |
| GET/POST | `/api/admin/usuarios` | admin | Lista / cria usuários da equipe |
| PATCH | `/api/admin/usuarios/:id` | admin | Nome, papel, ativo/inativo, redefinir senha |
| GET | `/api/admin/precos` | login | Preços e faixas de desconto |
| PUT | `/api/admin/precos` | admin | Salva preços e faixas |
| GET | `/api/admin/pedidos` | login | Lista com filtros (`status`, `busca`, `ordem`, `pagina`) |
| GET | `/api/admin/pedidos/resumo` | login | Contagem de pedidos por status |
| GET | `/api/admin/pedidos/:id` | login | Detalhe completo do pedido |
| PATCH | `/api/admin/pedidos/:id/status` | login | Muda o status (só transições válidas) e grava histórico |
| PATCH | `/api/admin/pedidos/:id/prioridade` | login | Muda a prioridade |
| GET | `/api/admin/pedidos/:id/logos/:logoId/arquivo` | login | Imagem enviada pelo cliente |

Fluxo de status: Novo → Em análise → (Ajustes solicitados) → Aprovado → Em produção → Pronto para retirada → Entregue (Cancelado a qualquer momento antes da produção terminar; regras em `shared/pedido.ts`).

O total é sempre recalculado no servidor; imagens (escudo/patrocínios) ficam em `server/uploads/` e só são entregues a usuários logados.

## Produção

Uma única aplicação: `npm run build` compila o front e a API passa a servi-lo junto (`server/` serve `client/dist`).

**Com Docker (VPS):** copie `.env.prod.example` para `.env.prod`, preencha e rode
`docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build`, depois
`docker compose -f docker-compose.prod.yml --env-file .env.prod exec app npm run db:seed -w server`.
Antes do primeiro deploy, gere as migrations localmente (`npm run db:migrate -w server -- --name init`) e **envie a pasta `server/prisma/migrations` junto** — o container aplica com `prisma migrate deploy`.

**Sem Docker (Render, Railway etc.):** PostgreSQL gerenciado + um serviço Node com
build `npm install && npm run build -w client` e start `npx prisma migrate deploy --schema server/prisma/schema.prisma && npm run start -w server`.
Configure as variáveis do `server/.env.example` e **um disco persistente** apontado por `UPLOAD_DIR` (senão as imagens somem a cada deploy).

Se front e API ficarem em domínios diferentes, defina `VITE_API_URL` no build do client e `CORS_ORIGIN` no servidor.
