import type { Peca } from './types';

export interface Precos {
  camisa: number;
  calcao: number;
  meiao: number;
  logo: number;
  nomeNumero: number;
}

export interface OrcamentoEntrada {
  pecas: Record<Peca, boolean>;
  quantidadeLogos: number;
  temNomeNumero: boolean;
  /** quantidade total de kits/peças (soma dos jogadores) */
  quantidade: number;
}

export interface ItemOrcamento {
  peca: Peca;
  valorUnitario: number;
}

export interface Orcamento {
  quantidade: number;
  precoBase: number;
  extras: number;
  subtotal: number;
  taxaDesconto: number;
  valorDesconto: number;
  total: number;
  itens: ItemOrcamento[];
}

export interface FaixaDesconto {
  minimo: number;
  taxa: number;
}

export const ORDEM_PECAS: Peca[] = ['camisa', 'calcao', 'meiao'];

/** Desconto progressivo por quantidade (padrão). No servidor as faixas vêm do banco de dados. */
export const FAIXAS_DESCONTO: readonly FaixaDesconto[] = [
  { minimo: 50, taxa: 0.15 },
  { minimo: 25, taxa: 0.1 },
  { minimo: 10, taxa: 0.05 },
];

export function taxaDesconto(
  quantidade: number,
  faixas: readonly FaixaDesconto[] = FAIXAS_DESCONTO,
): number {
  // maior faixa primeiro, independentemente da ordem recebida
  const ordenadas = [...faixas].sort((a, b) => b.minimo - a.minimo);
  const faixa = ordenadas.find((f) => quantidade >= f.minimo);
  return faixa ? faixa.taxa : 0;
}

export function calcularOrcamento(
  entrada: OrcamentoEntrada,
  precos: Precos,
  faixas: readonly FaixaDesconto[] = FAIXAS_DESCONTO,
): Orcamento {
  const itens = ORDEM_PECAS.filter((p) => entrada.pecas[p]).map((peca) => ({
    peca,
    valorUnitario: precos[peca],
  }));
  const precoBase = itens.reduce((soma, i) => soma + i.valorUnitario, 0);
  const extras =
    entrada.quantidadeLogos * precos.logo + (entrada.temNomeNumero ? precos.nomeNumero : 0);
  const subtotal = (precoBase + extras) * entrada.quantidade;
  const taxa = taxaDesconto(entrada.quantidade, faixas);
  const valorDesconto = subtotal * taxa;

  return {
    quantidade: entrada.quantidade,
    precoBase,
    extras,
    subtotal,
    taxaDesconto: taxa,
    valorDesconto,
    total: subtotal - valorDesconto,
    itens,
  };
}
