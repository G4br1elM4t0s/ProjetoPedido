# Sistema de Pedidos de Vendas

Sistema web para gerenciamento de **Produtos**, **Clientes** e **Pedidos de venda** (com itens). Backend em Fastify + TypeScript (MVC simples), frontend em Vue 3 + Vite + Vuetify.

- **Produtos:** cadastro (nome, preço) com listagem e CRUD.
- **Clientes:** cadastro (nome, e-mail) com listagem e CRUD.
- **Pedidos:** criação com cliente, data e lista de itens (produto, quantidade, preço); pedido e itens criados em uma única transação. Detalhe do pedido com CRUD de itens.

## Como rodar com Docker

O compose sobe **tudo do zero**: um Postgres na porta **5433** (para não conflitar com um Postgres que você já tenha na 5432), a API e o frontend. Não é necessário configurar banco nem `.env` na mão.

```bash
docker-compose up --build
```

- **Frontend:** http://localhost:5173  
- **API:** http://localhost:3000  
- **Postgres do compose:** porta **5433** no host (usuário/senha: `postgres`/`postgres`, banco: `vendas`). Só é usado pelos containers; seu Postgres na 5432 continua intacto.

## Como rodar manualmente

### Banco (PostgreSQL)

Tenha um PostgreSQL rodando com um banco chamado `vendas` criado. Se não tiver Postgres instalado, pode subir só o banco com Docker: `docker run -d -p 5432:5432 -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=vendas postgres:15`.

### Backend

```bash
cd api
cp .env.example .env
# Ajuste DATABASE_URL no .env se precisar
npm install
npx prisma db push   # cria as tabelas no banco (obrigatório na primeira vez ou se o banco estiver vazio)
npm run dev
```

API em http://localhost:3000

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend em http://localhost:5173 (proxy para a API em localhost:3000).

## Stack

- **Backend:** Fastify, TypeScript, Prisma, PostgreSQL  
- **Frontend:** Vue 3, Vite, Vuetify  
- **Arquitetura:** MVC simples (controllers, routes, Prisma como camada de dados)

## Endpoints da API

- `GET/POST /produtos` — `GET/PUT/DELETE /produtos/:id`
- `GET/POST /clientes` — `GET/PUT/DELETE /clientes/:id`
- `GET/POST /pedidos` — `GET/PUT/DELETE /pedidos/:id`
- `GET/POST /pedidos/:id/itens` — `PUT/DELETE /pedidos/:id/itens/:itemId`

Criação de pedido com itens em uma única transação: `POST /pedidos` com body `{ id_cliente, data?, itens: [{ id_produto, qtde, preco }] }`.

## Diagrama ERD

O diagrama do banco é gerado pelo Prisma em **`api/prisma/ERD.png`** (imagem PNG). Para gerar/atualizar (requer Chrome/Puppeteer instalado):

```bash
cd api
npx prisma generate
```

O generator está em `api/prisma/schema.prisma`. No build com Docker o ERD é desabilitado (`DISABLE_ERD=true`) para não depender do Puppeteer.

---

**Resumo rápido:** Clone → `docker-compose up --build` (sobe banco + API + frontend, zero configuração) ou rode manualmente com Postgres + `npm run dev` em `api` e `frontend` → acesse http://localhost:5173.
