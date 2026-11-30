import { useCallback, useEffect, useState } from 'react';
import {
  PRIORIDADE_ROTULOS,
  STATUS_PEDIDO,
  STATUS_ROTULOS,
  type ListaPedidosDto,
  type ResumoStatusDto,
  type StatusPedido,
  type UsuarioDto,
} from '@shared/pedido';
import { useToast } from '../../components/Toast';
import { adminApi } from '../../utils/apiAdmin';
import { moeda } from '../../utils/helpers';
import { DetalhePedido } from './DetalhePedido';
import { EquipeAdmin } from './EquipeAdmin';
import { ModalTrocarSenha } from './ModalTrocarSenha';
import { PrecosAdmin } from './PrecosAdmin';

type Aba = 'pedidos' | 'precos' | 'equipe';

interface Props {
  usuario: UsuarioDto;
  aoSair: () => void;
}

export function PainelAdmin({ usuario, aoSair }: Props) {
  const toast = useToast();
  const [status, setStatus] = useState<StatusPedido | undefined>();
  const [buscaDigitada, setBuscaDigitada] = useState('');
  const [busca, setBusca] = useState('');
  const [ordem, setOrdem] = useState<'recentes' | 'prioridade'>('recentes');
  const [pagina, setPagina] = useState(1);
  const [lista, setLista] = useState<ListaPedidosDto | null>(null);
  const [resumo, setResumo] = useState<ResumoStatusDto | null>(null);
  const [aberto, setAberto] = useState<string | null>(null);
  const [aba, setAba] = useState<Aba>('pedidos');
  const [trocandoSenha, setTrocandoSenha] = useState(false);
  const ehAdmin = usuario.papel === 'ADMIN';

  // pequena espera para não consultar a cada tecla
  useEffect(() => {
    const t = window.setTimeout(() => {
      setBusca(buscaDigitada);
      setPagina(1);
    }, 350);
    return () => window.clearTimeout(t);
  }, [buscaDigitada]);

  const carregar = useCallback(async () => {
    try {
      const [l, r] = await Promise.all([adminApi.listar({ status, busca, ordem, pagina }), adminApi.resumo()]);
      setLista(l);
      setResumo(r);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Erro ao carregar pedidos.');
    }
  }, [status, busca, ordem, pagina, toast]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const totalPaginas = lista ? Math.max(1, Math.ceil(lista.total / lista.porPagina)) : 1;

  return (
    <div className="admin">
      <header className="admin-topo">
        <h1>Painel Sublime +</h1>
        <div className="admin-topo-acoes">
          <span className="notice">
            {usuario.nome} · {usuario.papel === 'ADMIN' ? 'Administrador' : 'Operador'}
          </span>
          <a href="/" className="ghost">
            Simulador
          </a>
          <button type="button" className="ghost" onClick={() => setTrocandoSenha(true)}>
            Alterar senha
          </button>
          <button type="button" className="ghost" onClick={aoSair}>
            Sair
          </button>
        </div>
      </header>

      <div className="chips admin-abas" role="tablist">
        <button type="button" role="tab" aria-selected={aba === 'pedidos'} className={`chip ${aba === 'pedidos' ? 'selected' : ''}`} onClick={() => setAba('pedidos')}>
          Pedidos
        </button>
        <button type="button" role="tab" aria-selected={aba === 'precos'} className={`chip ${aba === 'precos' ? 'selected' : ''}`} onClick={() => setAba('precos')}>
          Preços
        </button>
        {ehAdmin && (
          <button type="button" role="tab" aria-selected={aba === 'equipe'} className={`chip ${aba === 'equipe' ? 'selected' : ''}`} onClick={() => setAba('equipe')}>
            Equipe
          </button>
        )}
      </div>

      {aba === 'precos' && <PrecosAdmin podeEditar={ehAdmin} />}
      {aba === 'equipe' && ehAdmin && <EquipeAdmin usuarioLogado={usuario} />}

      {aba === 'pedidos' && (
      <>
      <div className="chips">
        <button
          type="button"
          className={`chip ${status === undefined ? 'selected' : ''}`}
          onClick={() => {
            setStatus(undefined);
            setPagina(1);
          }}
        >
          Todos
        </button>
        {STATUS_PEDIDO.map((s) => (
          <button
            key={s}
            type="button"
            className={`chip ${status === s ? 'selected' : ''}`}
            onClick={() => {
              setStatus(s);
              setPagina(1);
            }}
          >
            {STATUS_ROTULOS[s]} {resumo ? `(${resumo[s]})` : ''}
          </button>
        ))}
      </div>

      <div className="admin-filtros">
        <div className="field">
          <label htmlFor="busca">Buscar</label>
          <input
            id="busca"
            value={buscaDigitada}
            placeholder="Cliente, telefone, time ou nº do pedido"
            onChange={(e) => setBuscaDigitada(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="ordem">Ordenar por</label>
          <select
            id="ordem"
            value={ordem}
            onChange={(e) => {
              setOrdem(e.target.value as 'recentes' | 'prioridade');
              setPagina(1);
            }}
          >
            <option value="recentes">Mais recentes</option>
            <option value="prioridade">Prioridade</option>
          </select>
        </div>
      </div>

      <div className="admin-tabela-wrap">
        <table className="admin-tabela">
          <thead>
            <tr>
              <th>Protocolo</th>
              <th>Cliente</th>
              <th>Time</th>
              <th>Qtd.</th>
              <th>Total</th>
              <th>Status</th>
              <th>Prioridade</th>
              <th>Data</th>
            </tr>
          </thead>
          <tbody>
            {lista?.itens.map((p) => (
              <tr key={p.id} tabIndex={0} onClick={() => setAberto(p.id)} onKeyDown={(e) => e.key === 'Enter' && setAberto(p.id)}>
                <td>{p.protocolo}</td>
                <td>
                  {p.cliente.nome}
                  <small>{p.cliente.telefone}</small>
                </td>
                <td>{p.time || '—'}</td>
                <td>{p.quantidade}</td>
                <td>{moeda(p.total)}</td>
                <td>
                  <span className={`badge status-${p.status}`}>{STATUS_ROTULOS[p.status]}</span>
                </td>
                <td>
                  <span className={`badge prio-${p.prioridade}`}>{PRIORIDADE_ROTULOS[p.prioridade]}</span>
                </td>
                <td>{new Date(p.criadoEm).toLocaleDateString('pt-BR')}</td>
              </tr>
            ))}
            {lista && lista.itens.length === 0 && (
              <tr>
                <td colSpan={8} className="admin-vazio">
                  Nenhum pedido encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="admin-paginacao">
        <button type="button" className="ghost" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>
          Anterior
        </button>
        <span>
          Página {pagina} de {totalPaginas} · {lista?.total ?? 0} pedidos
        </span>
        <button type="button" className="ghost" disabled={pagina >= totalPaginas} onClick={() => setPagina(pagina + 1)}>
          Próxima
        </button>
      </div>

      {aberto && (
        <DetalhePedido
          id={aberto}
          aoFechar={() => setAberto(null)}
          aoAtualizar={() => void carregar()}
        />
      )}
      </>
      )}

      {trocandoSenha && <ModalTrocarSenha aoFechar={() => setTrocandoSenha(false)} />}
    </div>
  );
}
