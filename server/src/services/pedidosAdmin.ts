import path from 'node:path';
import type { Prisma } from '@prisma/client';
import {
  STATUS_PEDIDO,
  TRANSICOES_STATUS,
  type ListaPedidosDto,
  type PedidoDetalheDto,
  type PedidoResumoDto,
  type Prioridade,
  type ResumoStatusDto,
  type StatusPedido,
} from '../../../shared/pedido';
import { ErroHttp } from '../lib/erros';
import { prisma } from '../lib/prisma';
import { PASTA_UPLOADS } from './armazenamento';
import { formatarProtocolo } from './pedidos';

export interface FiltrosPedidos {
  status?: StatusPedido;
  prioridade?: Prioridade;
  busca?: string;
  ordem: 'recentes' | 'prioridade';
  pagina: number;
  porPagina: number;
}

type PedidoComCliente = Prisma.PedidoGetPayload<{ include: { cliente: true } }>;

function paraResumo(p: PedidoComCliente): PedidoResumoDto {
  return {
    id: p.id,
    numero: p.numero,
    protocolo: formatarProtocolo(p.numero, p.criadoEm),
    status: p.status,
    prioridade: p.prioridade,
    time: p.time,
    quantidade: p.quantidade,
    total: p.total.toNumber(),
    criadoEm: p.criadoEm.toISOString(),
    cliente: { nome: p.cliente.nome, telefone: p.cliente.telefone, cidade: p.cliente.cidade },
  };
}

function montarFiltro(f: FiltrosPedidos): Prisma.PedidoWhereInput {
  const where: Prisma.PedidoWhereInput = {};
  if (f.status) where.status = f.status;
  if (f.prioridade) where.prioridade = f.prioridade;

  const busca = f.busca?.trim();
  if (busca) {
    const ou: Prisma.PedidoWhereInput[] = [
      { cliente: { nome: { contains: busca, mode: 'insensitive' } } },
      { time: { contains: busca, mode: 'insensitive' } },
    ];
    const digitos = busca.replace(/\D/g, '');
    if (digitos.length >= 4) ou.push({ cliente: { telefone: { contains: digitos } } });
    // aceita "123" ou "SPGU-2026-000123"
    const numero = /^(?:spgu-\d{4}-)?(\d{1,9})$/i.exec(busca)?.[1];
    if (numero) ou.push({ numero: Number(numero) });
    where.OR = ou;
  }
  return where;
}

export async function listarPedidos(f: FiltrosPedidos): Promise<ListaPedidosDto> {
  const where = montarFiltro(f);
  const [total, pedidos] = await Promise.all([
    prisma.pedido.count({ where }),
    prisma.pedido.findMany({
      where,
      include: { cliente: true },
      orderBy:
        f.ordem === 'prioridade'
          ? [{ prioridade: 'desc' }, { criadoEm: 'asc' }]
          : [{ criadoEm: 'desc' }],
      skip: (f.pagina - 1) * f.porPagina,
      take: f.porPagina,
    }),
  ]);
  return { itens: pedidos.map(paraResumo), total, pagina: f.pagina, porPagina: f.porPagina };
}

export async function resumoPorStatus(): Promise<ResumoStatusDto> {
  const grupos = await prisma.pedido.groupBy({ by: ['status'], _count: { _all: true } });
  const resumo = Object.fromEntries(STATUS_PEDIDO.map((s) => [s, 0])) as ResumoStatusDto;
  for (const g of grupos) resumo[g.status] = g._count._all;
  return resumo;
}

export async function detalharPedido(id: string): Promise<PedidoDetalheDto> {
  const p = await prisma.pedido.findUnique({
    where: { id },
    include: {
      cliente: true,
      jogadores: { orderBy: { ordem: 'asc' } },
      logos: true,
      historico: { orderBy: { criadoEm: 'asc' }, include: { usuario: { select: { nome: true } } } },
    },
  });
  if (!p) throw new ErroHttp(404, 'Pedido não encontrado.');

  return {
    ...paraResumo(p),
    nomeSimulacao: p.nomeSimulacao,
    observacoes: p.observacoes,
    precoBase: p.precoBase.toNumber(),
    extras: p.extras.toNumber(),
    subtotal: p.subtotal.toNumber(),
    taxaDesconto: p.taxaDesconto.toNumber(),
    valorDesconto: p.valorDesconto.toNumber(),
    jogadores: p.jogadores.map((j) => ({
      nome: j.nome,
      numero: j.numero,
      tamanho: j.tamanho,
      peca: j.peca,
      quantidade: j.quantidade,
    })),
    logos: p.logos.map((l) => ({ id: l.id, tipo: l.tipo, nome: l.nome, posicao: l.posicao, mime: l.mime, arquivo: l.arquivo })),
    historico: p.historico.map((h) => ({
      de: h.de,
      para: h.para,
      nota: h.nota,
      usuario: h.usuario?.nome ?? null,
      em: h.criadoEm.toISOString(),
    })),
    projeto: p.projeto as unknown as PedidoDetalheDto['projeto'],
  };
}

export async function alterarStatus(id: string, para: StatusPedido, nota: string | undefined, usuarioId: string) {
  await prisma.$transaction(async (tx) => {
    const pedido = await tx.pedido.findUnique({ where: { id }, select: { status: true } });
    if (!pedido) throw new ErroHttp(404, 'Pedido não encontrado.');
    if (pedido.status === para) throw new ErroHttp(409, 'O pedido já está neste status.');
    if (!TRANSICOES_STATUS[pedido.status].includes(para)) {
      throw new ErroHttp(422, 'Mudança de status não permitida a partir do status atual.');
    }

    // updateMany com o status atual na condição evita corrida entre dois operadores.
    const r = await tx.pedido.updateMany({ where: { id, status: pedido.status }, data: { status: para } });
    if (r.count === 0) throw new ErroHttp(409, 'O pedido foi alterado por outra pessoa. Recarregue e tente de novo.');

    await tx.historicoStatus.create({
      data: { pedidoId: id, de: pedido.status, para, usuarioId, nota: nota || null },
    });
  });
}

export async function alterarPrioridade(id: string, prioridade: Prioridade) {
  const r = await prisma.pedido.updateMany({ where: { id }, data: { prioridade } });
  if (r.count === 0) throw new ErroHttp(404, 'Pedido não encontrado.');
}

/** Caminho do arquivo de uma imagem do pedido (para servir só a usuários autenticados). */
export async function arquivoDoLogo(pedidoId: string, logoId: string) {
  const logo = await prisma.pedidoLogo.findFirst({ where: { id: logoId, pedidoId } });
  if (!logo) throw new ErroHttp(404, 'Imagem não encontrada.');
  return { caminho: path.join(PASTA_UPLOADS, path.basename(logo.arquivo)), mime: logo.mime };
}
