import {
  calcularOrcamento,
  type Orcamento,
  type OrcamentoEntrada,
} from '../../../shared/orcamento';
import type { Projeto } from '../../../shared/types';
import { carregarTabelaPrecos } from './precos';

/** Arredonda para centavos. */
export const arredondar = (valor: number): number => Math.round((valor + Number.EPSILON) * 100) / 100;

/** Mesma regra do client (utils/helpers.ts → entradaDoProjeto), aplicada no servidor. */
export function entradaDoProjeto(
  projeto: Pick<Projeto, 'pecas' | 'logos' | 'time' | 'numero' | 'jogadores'>,
): OrcamentoEntrada {
  return {
    pecas: projeto.pecas,
    quantidadeLogos: projeto.logos.length,
    temNomeNumero: Boolean(projeto.time || projeto.numero),
    quantidade: projeto.jogadores.reduce((soma, j) => soma + (Number(j.quantidade) || 0), 0),
  };
}

/** Garante valores em centavos e total = subtotal − desconto (sem ruído de ponto flutuante). */
function arredondarOrcamento(o: Orcamento): Orcamento {
  const subtotal = arredondar(o.subtotal);
  const valorDesconto = arredondar(o.valorDesconto);
  return {
    ...o,
    precoBase: arredondar(o.precoBase),
    extras: arredondar(o.extras),
    subtotal,
    valorDesconto,
    total: arredondar(subtotal - valorDesconto),
    itens: o.itens.map((i) => ({ ...i, valorUnitario: arredondar(i.valorUnitario) })),
  };
}

/** Orçamento oficial: preços e descontos vigentes no banco de dados. */
export async function calcularOrcamentoOficial(entrada: OrcamentoEntrada): Promise<Orcamento> {
  const { precos, faixas } = await carregarTabelaPrecos();
  return arredondarOrcamento(calcularOrcamento(entrada, precos, faixas));
}
