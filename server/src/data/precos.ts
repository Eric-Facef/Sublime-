import type { Precos } from '../../../shared/orcamento';

/**
 * Preços INICIAIS (em R$ por unidade).
 * São usados pelo seed (`npm run db:seed -w server`) para popular o banco e como
 * fallback se a tabela de preços estiver vazia. Depois disso, os valores oficiais
 * ficam na tabela `config_precos` (editável pelo painel administrativo).
 */
export const PRECOS: Precos = {
  camisa: 59.9,
  calcao: 39.9,
  meiao: 19.9,
  logo: 5,
  nomeNumero: 8,
};
