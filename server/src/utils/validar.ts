import type { OrcamentoEntrada } from '../../../shared/orcamento';

function inteiroValido(valor: unknown, max: number): number | null {
  const n = Number(valor);
  return Number.isInteger(n) && n >= 0 && n <= max ? n : null;
}

/** Valida o corpo da requisição e devolve uma entrada segura (ou null se inválido). */
export function validarEntrada(corpo: unknown): OrcamentoEntrada | null {
  if (!corpo || typeof corpo !== 'object') return null;
  const b = corpo as Record<string, unknown>;

  const p = b.pecas;
  if (!p || typeof p !== 'object') return null;
  const pecas = p as Record<string, unknown>;

  const quantidade = inteiroValido(b.quantidade, 100000);
  const quantidadeLogos = inteiroValido(b.quantidadeLogos, 1000);
  if (quantidade === null || quantidadeLogos === null) return null;

  return {
    pecas: {
      camisa: pecas.camisa === true,
      calcao: pecas.calcao === true,
      meiao: pecas.meiao === true,
    },
    quantidade,
    quantidadeLogos,
    temNomeNumero: b.temNomeNumero === true,
  };
}
