import type {
  ListaPedidosDto,
  PedidoDetalheDto,
  Prioridade,
  ResumoStatusDto,
  StatusPedido,
  TabelaPrecosDto,
  UsuarioDto,
  UsuarioEquipeDto,
  PapelUsuario,
} from '@shared/pedido';
import { API_URL } from './api';

const CHAVE_TOKEN = 'sublime-admin-token';
export const EVENTO_SESSAO_EXPIRADA = 'sublime-sessao-expirada';

export function obterToken(): string | null {
  try {
    return sessionStorage.getItem(CHAVE_TOKEN);
  } catch {
    return null;
  }
}

function guardarToken(token: string): void {
  try {
    sessionStorage.setItem(CHAVE_TOKEN, token);
  } catch {
    /* sem armazenamento: a sessão vale só até recarregar */
  }
}

export function limparToken(): void {
  try {
    sessionStorage.removeItem(CHAVE_TOKEN);
  } catch {
    /* ignora */
  }
}

export class ErroApi extends Error {
  constructor(
    mensagem: string,
    public readonly status: number,
  ) {
    super(mensagem);
  }
}

async function requisitar(caminho: string, opcoes: RequestInit = {}): Promise<Response> {
  const token = obterToken();
  let resp: Response;
  try {
    resp = await fetch(`${API_URL}${caminho}`, {
      ...opcoes,
      headers: {
        ...(opcoes.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch {
    throw new ErroApi('Servidor indisponível. Tente novamente.', 0);
  }

  if (!resp.ok) {
    const dados = (await resp.json().catch(() => null)) as { erro?: string } | null;
    // 401 fora da tela de login = sessão expirada
    if (resp.status === 401 && token) {
      limparToken();
      window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA));
    }
    throw new ErroApi(dados?.erro ?? 'Erro inesperado.', resp.status);
  }
  return resp;
}

async function json<T>(caminho: string, opcoes?: RequestInit): Promise<T> {
  return (await requisitar(caminho, opcoes)).json() as Promise<T>;
}

export interface FiltrosLista {
  status?: StatusPedido;
  busca?: string;
  ordem: 'recentes' | 'prioridade';
  pagina: number;
}

export const adminApi = {
  async login(email: string, senha: string): Promise<UsuarioDto> {
    const dados = await json<{ token: string; usuario: UsuarioDto }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha }),
    });
    guardarToken(dados.token);
    return dados.usuario;
  },

  async me(): Promise<UsuarioDto> {
    return (await json<{ usuario: UsuarioDto }>('/api/auth/me')).usuario;
  },

  async trocarSenha(senhaAtual: string, novaSenha: string): Promise<void> {
    await json('/api/auth/senha', { method: 'POST', body: JSON.stringify({ senhaAtual, novaSenha }) });
  },

  async listarUsuarios(): Promise<UsuarioEquipeDto[]> {
    return (await json<{ usuarios: UsuarioEquipeDto[] }>('/api/admin/usuarios')).usuarios;
  },

  async criarUsuario(dados: { nome: string; email: string; senha: string; papel: PapelUsuario }): Promise<void> {
    await json('/api/admin/usuarios', { method: 'POST', body: JSON.stringify(dados) });
  },

  async atualizarUsuario(
    id: string,
    dados: { nome?: string; papel?: PapelUsuario; ativo?: boolean; novaSenha?: string },
  ): Promise<void> {
    await json(`/api/admin/usuarios/${id}`, { method: 'PATCH', body: JSON.stringify(dados) });
  },

  precos(): Promise<TabelaPrecosDto> {
    return json<TabelaPrecosDto>('/api/admin/precos');
  },

  salvarPrecos(tabela: TabelaPrecosDto): Promise<TabelaPrecosDto> {
    return json<TabelaPrecosDto>('/api/admin/precos', { method: 'PUT', body: JSON.stringify(tabela) });
  },

  async resumo(): Promise<ResumoStatusDto> {
    return (await json<{ resumo: ResumoStatusDto }>('/api/admin/pedidos/resumo')).resumo;
  },

  listar(f: FiltrosLista): Promise<ListaPedidosDto> {
    const q = new URLSearchParams({ ordem: f.ordem, pagina: String(f.pagina), porPagina: '15' });
    if (f.status) q.set('status', f.status);
    if (f.busca?.trim()) q.set('busca', f.busca.trim());
    return json<ListaPedidosDto>(`/api/admin/pedidos?${q}`);
  },

  async detalhe(id: string): Promise<PedidoDetalheDto> {
    return (await json<{ pedido: PedidoDetalheDto }>(`/api/admin/pedidos/${id}`)).pedido;
  },

  async mudarStatus(id: string, status: StatusPedido, nota: string): Promise<PedidoDetalheDto> {
    const dados = await json<{ pedido: PedidoDetalheDto }>(`/api/admin/pedidos/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, nota: nota || undefined }),
    });
    return dados.pedido;
  },

  async mudarPrioridade(id: string, prioridade: Prioridade): Promise<PedidoDetalheDto> {
    const dados = await json<{ pedido: PedidoDetalheDto }>(`/api/admin/pedidos/${id}/prioridade`, {
      method: 'PATCH',
      body: JSON.stringify({ prioridade }),
    });
    return dados.pedido;
  },

  /** Baixa a imagem protegida e devolve como data URL (funciona no SVG e na exportação em PNG). */
  async imagemDoLogo(pedidoId: string, logoId: string): Promise<string> {
    const blob = await (await requisitar(`/api/admin/pedidos/${pedidoId}/logos/${logoId}/arquivo`)).blob();
    return new Promise((resolve, reject) => {
      const leitor = new FileReader();
      leitor.onload = () => resolve(String(leitor.result));
      leitor.onerror = () => reject(leitor.error);
      leitor.readAsDataURL(blob);
    });
  },
};
