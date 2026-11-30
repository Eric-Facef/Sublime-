import { randomBytes } from 'node:crypto';
import type { Prisma, StatusPedido } from '@prisma/client';
import type { Orcamento } from '../../../shared/orcamento';
import { ErroHttp } from '../lib/erros';
import { prisma } from '../lib/prisma';
import type { ProjetoValidado } from '../schemas/projeto';
import { removerArquivos, salvarImagemDataUrl, type ArquivoSalvo } from './armazenamento';
import { calcularOrcamentoOficial, entradaDoProjeto } from './orcamento';

const TIPO_LOGO = { escudo: 'ESCUDO', patrocinio: 'PATROCINIO', imagem: 'IMAGEM' } as const;

/** Protocolo legível: SPGU-2026-000123 */
export function formatarProtocolo(numero: number, criadoEm: Date): string {
  return `SPGU-${criadoEm.getFullYear()}-${String(numero).padStart(6, '0')}`;
}

export interface PedidoCriado {
  numero: number;
  protocolo: string;
  codigoPublico: string;
  status: StatusPedido;
  criadoEm: Date;
  orcamento: Orcamento;
}

export async function criarPedido(projeto: ProjetoValidado): Promise<PedidoCriado> {
  const entrada = entradaDoProjeto(projeto);
  if (!Object.values(entrada.pecas).some(Boolean)) {
    throw new ErroHttp(422, 'Selecione ao menos uma peça do uniforme.');
  }
  if (entrada.quantidade < 1) {
    throw new ErroHttp(422, 'Informe ao menos uma unidade no pedido.');
  }

  // O valor é sempre recalculado aqui; o total enviado pelo navegador nunca é usado.
  const orcamento = await calcularOrcamentoOficial(entrada);

  // Imagens vão para o disco; o banco guarda só o caminho.
  const imagens: ArquivoSalvo[] = [];
  try {
    for (const logo of projeto.logos) {
      imagens.push(await salvarImagemDataUrl(logo.src));
    }

    const projetoSemImagens = {
      ...projeto,
      logos: projeto.logos.map(({ src: _src, ...logo }, i) => ({ ...logo, arquivo: imagens[i]!.arquivo })),
    };

    const { contato } = projeto;

    const pedido = await prisma.$transaction(async (tx) => {
      const cliente = await tx.cliente.upsert({
        where: { telefone: contato.telefone },
        update: { nome: contato.nome, cidade: contato.cidade },
        create: { nome: contato.nome, telefone: contato.telefone, cidade: contato.cidade },
      });

      return tx.pedido.create({
        data: {
          codigoPublico: randomBytes(9).toString('base64url'),
          clienteId: cliente.id,
          nomeSimulacao: projeto.nomeSimulacao,
          time: projeto.time,
          observacoes: contato.observacoes,
          quantidade: orcamento.quantidade,
          precoBase: orcamento.precoBase,
          extras: orcamento.extras,
          subtotal: orcamento.subtotal,
          taxaDesconto: orcamento.taxaDesconto,
          valorDesconto: orcamento.valorDesconto,
          total: orcamento.total,
          projeto: projetoSemImagens as Prisma.InputJsonValue,
          jogadores: {
            create: projeto.jogadores.map((j, ordem) => ({
              ordem,
              nome: j.nome,
              numero: j.numero,
              tamanho: j.tamanho,
              peca: j.peca,
              quantidade: j.quantidade,
            })),
          },
          logos: {
            create: projeto.logos.map((l, i) => ({
              tipo: TIPO_LOGO[l.tipo],
              nome: l.nome,
              posicao: l.posicao,
              arquivo: imagens[i]!.arquivo,
              mime: imagens[i]!.mime,
              tamanhoBytes: imagens[i]!.bytes,
              x: l.x,
              y: l.y,
              tamanho: l.tamanho,
              rotacao: l.rotacao,
            })),
          },
          historico: { create: { para: 'NOVO', nota: 'Pedido criado pelo simulador.' } },
        },
      });
    });

    return {
      numero: pedido.numero,
      protocolo: formatarProtocolo(pedido.numero, pedido.criadoEm),
      codigoPublico: pedido.codigoPublico,
      status: pedido.status,
      criadoEm: pedido.criadoEm,
      orcamento,
    };
  } catch (erro) {
    await removerArquivos(imagens.map((i) => i.arquivo));
    throw erro;
  }
}

/** Dados mínimos para o cliente acompanhar o pedido pelo link público. */
export async function buscarPedidoPublico(codigoPublico: string) {
  const pedido = await prisma.pedido.findUnique({
    where: { codigoPublico },
    select: {
      numero: true,
      status: true,
      time: true,
      quantidade: true,
      total: true,
      criadoEm: true,
      atualizadoEm: true,
      historico: { select: { para: true, criadoEm: true }, orderBy: { criadoEm: 'asc' } },
    },
  });
  if (!pedido) throw new ErroHttp(404, 'Pedido não encontrado.');

  return {
    protocolo: formatarProtocolo(pedido.numero, pedido.criadoEm),
    status: pedido.status,
    time: pedido.time,
    quantidade: pedido.quantidade,
    total: pedido.total.toNumber(),
    criadoEm: pedido.criadoEm,
    atualizadoEm: pedido.atualizadoEm,
    historico: pedido.historico.map((h) => ({ status: h.para, em: h.criadoEm })),
  };
}
