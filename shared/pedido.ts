// Tipos e regras de pedido compartilhados entre o client (React) e o server (Node).
import type { FaixaDesconto, Orcamento, Precos } from './orcamento';
import type { Projeto } from './types';

export type PapelUsuario = 'ADMIN' | 'OPERADOR';

export const STATUS_PEDIDO = [
  'NOVO',
  'EM_ANALISE',
  'AJUSTES_SOLICITADOS',
  'APROVADO',
  'EM_PRODUCAO',
  'PRONTO_PARA_RETIRADA',
  'ENTREGUE',
  'CANCELADO',
] as const;
export type StatusPedido = (typeof STATUS_PEDIDO)[number];

export const STATUS_ROTULOS: Record<StatusPedido, string> = {
  NOVO: 'Novo',
  EM_ANALISE: 'Em análise',
  AJUSTES_SOLICITADOS: 'Ajustes solicitados',
  APROVADO: 'Aprovado',
  EM_PRODUCAO: 'Em produção',
  PRONTO_PARA_RETIRADA: 'Pronto para retirada',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado',
};

/** Para quais status cada status pode avançar (ou voltar). */
export const TRANSICOES_STATUS: Record<StatusPedido, StatusPedido[]> = {
  NOVO: ['EM_ANALISE', 'CANCELADO'],
  EM_ANALISE: ['AJUSTES_SOLICITADOS', 'APROVADO', 'CANCELADO'],
  AJUSTES_SOLICITADOS: ['EM_ANALISE', 'APROVADO', 'CANCELADO'],
  APROVADO: ['EM_PRODUCAO', 'CANCELADO'],
  EM_PRODUCAO: ['PRONTO_PARA_RETIRADA', 'CANCELADO'],
  PRONTO_PARA_RETIRADA: ['ENTREGUE'],
  ENTREGUE: [],
  CANCELADO: ['EM_ANALISE'],
};

export const PRIORIDADES = ['BAIXA', 'NORMAL', 'ALTA', 'URGENTE'] as const;
export type Prioridade = (typeof PRIORIDADES)[number];

export const PRIORIDADE_ROTULOS: Record<Prioridade, string> = {
  BAIXA: 'Baixa',
  NORMAL: 'Normal',
  ALTA: 'Alta',
  URGENTE: 'Urgente',
};

// ---------- DTOs da API ----------

export interface PedidoCriadoDto {
  numero: number;
  protocolo: string;
  codigoPublico: string;
  status: StatusPedido;
  criadoEm: string;
  orcamento: Orcamento;
}

export interface PedidoPublicoDto {
  protocolo: string;
  status: StatusPedido;
  time: string;
  quantidade: number;
  total: number;
  criadoEm: string;
  atualizadoEm: string;
  historico: { status: StatusPedido; em: string }[];
}

export interface UsuarioDto {
  id: string;
  nome: string;
  email: string;
  papel: PapelUsuario;
}

/** Usuário como aparece na gestão de equipe (somente ADMIN). */
export interface UsuarioEquipeDto extends UsuarioDto {
  ativo: boolean;
  criadoEm: string;
}

export interface TabelaPrecosDto {
  precos: Precos;
  faixasDesconto: FaixaDesconto[];
}

export interface PedidoResumoDto {
  id: string;
  numero: number;
  protocolo: string;
  status: StatusPedido;
  prioridade: Prioridade;
  time: string;
  quantidade: number;
  total: number;
  criadoEm: string;
  cliente: { nome: string; telefone: string; cidade: string };
}

export interface PedidoDetalheDto extends PedidoResumoDto {
  nomeSimulacao: string;
  observacoes: string;
  precoBase: number;
  extras: number;
  subtotal: number;
  taxaDesconto: number;
  valorDesconto: number;
  jogadores: { nome: string; numero: string; tamanho: string; peca: string; quantidade: number }[];
  logos: { id: string; tipo: string; nome: string; posicao: string; mime: string; arquivo: string }[];
  historico: { de: StatusPedido | null; para: StatusPedido; nota: string | null; usuario: string | null; em: string }[];
  /** Projeto do simulador; em `logos` não há `src`, só `arquivo`. */
  projeto: Omit<Projeto, 'logos'> & { logos: (Omit<Projeto['logos'][number], 'src'> & { arquivo: string })[] };
}

export interface ListaPedidosDto {
  itens: PedidoResumoDto[];
  total: number;
  pagina: number;
  porPagina: number;
}

export type ResumoStatusDto = Record<StatusPedido, number>;
