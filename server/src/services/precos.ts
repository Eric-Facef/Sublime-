import { FAIXAS_DESCONTO, type FaixaDesconto, type Precos } from '../../../shared/orcamento';
import { PRECOS } from '../data/precos';
import { prisma } from '../lib/prisma';

export interface TabelaPrecos {
  precos: Precos;
  faixas: FaixaDesconto[];
}

/** Lê preços e faixas de desconto do banco (com fallback nos valores padrão). */
export async function carregarTabelaPrecos(): Promise<TabelaPrecos> {
  const [linhasPrecos, linhasFaixas] = await Promise.all([
    prisma.configPreco.findMany(),
    prisma.faixaDesconto.findMany({ orderBy: { minimo: 'desc' } }),
  ]);

  const precos: Precos = { ...PRECOS };
  for (const linha of linhasPrecos) {
    if (linha.chave in precos) {
      precos[linha.chave as keyof Precos] = linha.valor.toNumber();
    }
  }

  const faixas: FaixaDesconto[] = linhasFaixas.length
    ? linhasFaixas.map((f) => ({ minimo: f.minimo, taxa: f.taxa.toNumber() }))
    : FAIXAS_DESCONTO.map((f) => ({ ...f }));

  return { precos, faixas };
}

/** Salva preços e faixas de desconto (substitui as faixas existentes) numa única transação. */
export async function salvarTabelaPrecos(tabela: TabelaPrecos): Promise<TabelaPrecos> {
  await prisma.$transaction([
    ...Object.entries(tabela.precos).map(([chave, valor]) =>
      prisma.configPreco.upsert({ where: { chave }, update: { valor }, create: { chave, valor } }),
    ),
    prisma.faixaDesconto.deleteMany(),
    prisma.faixaDesconto.createMany({
      data: tabela.faixas.map((f) => ({ minimo: f.minimo, taxa: f.taxa })),
    }),
  ]);
  return carregarTabelaPrecos();
}
