import type { Orcamento, OrcamentoEntrada, Precos } from '@shared/orcamento';
import type { PedidoCriadoDto, PedidoPublicoDto } from '@shared/pedido';
import type { Projeto } from '@shared/types';

/** Em dev o Vite faz proxy de /api. Em produção separada, defina VITE_API_URL (ex.: https://api.seusite.com). */
export const API_URL = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').replace(/\/$/, '');

export async function buscarPrecos(): Promise<Precos | null> {
  try {
    const resp = await fetch(`${API_URL}/api/catalogo`);
    if (!resp.ok) return null;
    const dados = (await resp.json()) as { precos: Precos };
    return dados.precos;
  } catch {
    return null;
  }
}

/** Pede ao servidor o cálculo oficial do orçamento. Retorna null se a API estiver indisponível. */
export async function calcularNoServidor(entrada: OrcamentoEntrada): Promise<Orcamento | null> {
  try {
    const resp = await fetch(`${API_URL}/api/orcamento`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entrada),
    });
    if (!resp.ok) return null;
    const dados = (await resp.json()) as { orcamento: Orcamento };
    return dados.orcamento;
  } catch {
    return null;
  }
}

export type ResultadoPedido =
  | { ok: true; pedido: PedidoCriadoDto }
  | { ok: false; indisponivel: boolean; mensagem: string };

/** Registra o pedido no servidor. `indisponivel` = servidor fora do ar (dá para seguir só pelo WhatsApp). */
export async function enviarPedido(projeto: Projeto): Promise<ResultadoPedido> {
  try {
    const resp = await fetch(`${API_URL}/api/pedidos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(projeto),
    });
    const dados = (await resp.json().catch(() => null)) as {
      pedido?: PedidoCriadoDto;
      erro?: string;
      campos?: { campo: string; mensagem: string }[];
    } | null;

    if (resp.ok && dados?.pedido) return { ok: true, pedido: dados.pedido };

    const detalhe = dados?.campos?.[0]?.mensagem;
    return {
      ok: false,
      indisponivel: resp.status >= 500,
      mensagem: detalhe ?? dados?.erro ?? 'Não foi possível registrar o pedido.',
    };
  } catch {
    return { ok: false, indisponivel: true, mensagem: 'Servidor indisponível.' };
  }
}

export async function buscarAcompanhamento(codigo: string): Promise<PedidoPublicoDto | null> {
  try {
    const resp = await fetch(`${API_URL}/api/pedidos/acompanhar/${encodeURIComponent(codigo)}`);
    if (!resp.ok) return null;
    return ((await resp.json()) as { pedido: PedidoPublicoDto }).pedido;
  } catch {
    return null;
  }
}
