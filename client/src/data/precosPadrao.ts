import type { Precos } from '@shared/orcamento';

/**
 * Preços usados apenas se a API (server) estiver fora do ar.
 * Os valores oficiais ficam em server/src/data/precos.ts.
 */
export const PRECOS_PADRAO: Precos = {
  camisa: 59.9,
  calcao: 39.9,
  meiao: 19.9,
  logo: 5,
  nomeNumero: 8,
};
