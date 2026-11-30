-- CreateEnum
CREATE TYPE "StatusPedido" AS ENUM ('NOVO', 'EM_ANALISE', 'AJUSTES_SOLICITADOS', 'APROVADO', 'EM_PRODUCAO', 'PRONTO_PARA_RETIRADA', 'ENTREGUE', 'CANCELADO');

-- CreateEnum
CREATE TYPE "Prioridade" AS ENUM ('BAIXA', 'NORMAL', 'ALTA', 'URGENTE');

-- CreateEnum
CREATE TYPE "PapelUsuario" AS ENUM ('ADMIN', 'OPERADOR');

-- CreateEnum
CREATE TYPE "TipoLogo" AS ENUM ('ESCUDO', 'PATROCINIO', 'IMAGEM');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "papel" "PapelUsuario" NOT NULL DEFAULT 'OPERADOR',
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clientes" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "cidade" TEXT NOT NULL DEFAULT '',
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "clientes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pedidos" (
    "id" TEXT NOT NULL,
    "numero" SERIAL NOT NULL,
    "codigoPublico" TEXT NOT NULL,
    "status" "StatusPedido" NOT NULL DEFAULT 'NOVO',
    "prioridade" "Prioridade" NOT NULL DEFAULT 'NORMAL',
    "clienteId" TEXT NOT NULL,
    "nomeSimulacao" TEXT NOT NULL DEFAULT '',
    "time" TEXT NOT NULL DEFAULT '',
    "observacoes" TEXT NOT NULL DEFAULT '',
    "quantidade" INTEGER NOT NULL,
    "precoBase" DECIMAL(10,2) NOT NULL,
    "extras" DECIMAL(10,2) NOT NULL,
    "subtotal" DECIMAL(12,2) NOT NULL,
    "taxaDesconto" DECIMAL(5,4) NOT NULL,
    "valorDesconto" DECIMAL(12,2) NOT NULL,
    "total" DECIMAL(12,2) NOT NULL,
    "projeto" JSONB NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pedidos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pedido_jogadores" (
    "id" TEXT NOT NULL,
    "pedidoId" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "nome" TEXT NOT NULL DEFAULT '',
    "numero" TEXT NOT NULL DEFAULT '',
    "tamanho" TEXT NOT NULL,
    "peca" TEXT NOT NULL,
    "quantidade" INTEGER NOT NULL,

    CONSTRAINT "pedido_jogadores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pedido_logos" (
    "id" TEXT NOT NULL,
    "pedidoId" TEXT NOT NULL,
    "tipo" "TipoLogo" NOT NULL,
    "nome" TEXT NOT NULL,
    "posicao" TEXT NOT NULL,
    "arquivo" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "tamanhoBytes" INTEGER NOT NULL,
    "x" DOUBLE PRECISION NOT NULL,
    "y" DOUBLE PRECISION NOT NULL,
    "tamanho" DOUBLE PRECISION NOT NULL,
    "rotacao" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "pedido_logos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "historico_status" (
    "id" TEXT NOT NULL,
    "pedidoId" TEXT NOT NULL,
    "de" "StatusPedido",
    "para" "StatusPedido" NOT NULL,
    "usuarioId" TEXT,
    "nota" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "historico_status_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "config_precos" (
    "chave" TEXT NOT NULL,
    "valor" DECIMAL(10,2) NOT NULL,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "config_precos_pkey" PRIMARY KEY ("chave")
);

-- CreateTable
CREATE TABLE "faixas_desconto" (
    "id" SERIAL NOT NULL,
    "minimo" INTEGER NOT NULL,
    "taxa" DECIMAL(5,4) NOT NULL,

    CONSTRAINT "faixas_desconto_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "clientes_telefone_key" ON "clientes"("telefone");

-- CreateIndex
CREATE UNIQUE INDEX "pedidos_numero_key" ON "pedidos"("numero");

-- CreateIndex
CREATE UNIQUE INDEX "pedidos_codigoPublico_key" ON "pedidos"("codigoPublico");

-- CreateIndex
CREATE INDEX "pedidos_status_criadoEm_idx" ON "pedidos"("status", "criadoEm");

-- CreateIndex
CREATE INDEX "pedidos_clienteId_idx" ON "pedidos"("clienteId");

-- CreateIndex
CREATE INDEX "pedido_jogadores_pedidoId_idx" ON "pedido_jogadores"("pedidoId");

-- CreateIndex
CREATE INDEX "pedido_logos_pedidoId_idx" ON "pedido_logos"("pedidoId");

-- CreateIndex
CREATE INDEX "historico_status_pedidoId_criadoEm_idx" ON "historico_status"("pedidoId", "criadoEm");

-- CreateIndex
CREATE UNIQUE INDEX "faixas_desconto_minimo_key" ON "faixas_desconto"("minimo");

-- AddForeignKey
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "clientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedido_jogadores" ADD CONSTRAINT "pedido_jogadores_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "pedidos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedido_logos" ADD CONSTRAINT "pedido_logos_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "pedidos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historico_status" ADD CONSTRAINT "historico_status_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "pedidos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historico_status" ADD CONSTRAINT "historico_status_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
