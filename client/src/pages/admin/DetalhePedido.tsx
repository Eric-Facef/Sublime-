import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  PRIORIDADES,
  PRIORIDADE_ROTULOS,
  STATUS_ROTULOS,
  TRANSICOES_STATUS,
  type PedidoDetalheDto,
  type Prioridade,
  type StatusPedido,
} from '@shared/pedido';
import type { Projeto } from '@shared/types';
import { ModalBase } from '../../components/modais/ModalBase';
import { useToast } from '../../components/Toast';
import { UniformeSVG } from '../../components/UniformeSVG';
import { adminApi } from '../../utils/apiAdmin';
import { baixarImagemUniforme } from '../../utils/exportarImagem';
import { moeda } from '../../utils/helpers';

interface Props {
  id: string;
  aoFechar: () => void;
  /** avisa o painel para recarregar a lista depois de uma alteração */
  aoAtualizar: () => void;
}

/** Abre o WhatsApp do cliente com uma mensagem pronta (sem precisar da API da Meta). */
function linkWhatsappCliente(d: PedidoDetalheDto): string {
  let telefone = d.cliente.telefone.replace(/\D/g, '');
  if (telefone.length <= 11) telefone = `55${telefone}`;
  const primeiroNome = d.cliente.nome.split(' ')[0];
  const texto =
    d.status === 'PRONTO_PARA_RETIRADA'
      ? `Olá, ${primeiroNome}! Seu pedido ${d.protocolo} está pronto para retirada na Sublime +. 🎉`
      : `Olá, ${primeiroNome}! Sobre o seu pedido ${d.protocolo} na Sublime +: status atual "${STATUS_ROTULOS[d.status]}".`;
  return `https://wa.me/${telefone}?text=${encodeURIComponent(texto)}`;
}

export function DetalhePedido({ id, aoFechar, aoAtualizar }: Props) {
  const toast = useToast();
  const [pedido, setPedido] = useState<PedidoDetalheDto | null>(null);
  const [imagens, setImagens] = useState<Record<string, string> | null>(null);
  const [novoStatus, setNovoStatus] = useState<StatusPedido | ''>('');
  const [nota, setNota] = useState('');
  const [salvando, setSalvando] = useState(false);

  const falha = useCallback(
    (e: unknown) => toast(e instanceof Error ? e.message : 'Ocorreu um erro.'),
    [toast],
  );

  useEffect(() => {
    let ativo = true;
    adminApi
      .detalhe(id)
      .then(async (d) => {
        if (!ativo) return;
        setPedido(d);
        const pares = await Promise.all(
          d.logos.map(async (l) => [l.id, await adminApi.imagemDoLogo(id, l.id).catch(() => '')] as const),
        );
        if (ativo) setImagens(Object.fromEntries(pares));
      })
      .catch(falha);
    return () => {
      ativo = false;
    };
  }, [id, falha]);

  // Reconstrói o projeto do simulador, trocando o nome do arquivo pela imagem baixada.
  const projeto = useMemo<Projeto | null>(() => {
    if (!pedido || !imagens) return null;
    return {
      ...pedido.projeto,
      logos: pedido.projeto.logos.map(({ arquivo, ...logo }) => {
        const dto = pedido.logos.find((l) => l.arquivo === arquivo);
        return { ...logo, src: (dto && imagens[dto.id]) || '' };
      }),
    };
  }, [pedido, imagens]);

  async function aplicar(acao: () => Promise<PedidoDetalheDto>, mensagem: string) {
    setSalvando(true);
    try {
      setPedido(await acao());
      setNovoStatus('');
      setNota('');
      aoAtualizar();
      toast(mensagem);
    } catch (e) {
      falha(e);
    } finally {
      setSalvando(false);
    }
  }

  const opcoesStatus = pedido ? TRANSICOES_STATUS[pedido.status] : [];

  return (
    <ModalBase titulo={pedido ? `Pedido ${pedido.protocolo}` : 'Carregando...'} aoFechar={aoFechar}>
      {!pedido ? (
        <p className="notice">Carregando pedido...</p>
      ) : (
        <>
          <div className="summary-grid">
            <div className="summary-card">
              <h3>Cliente</h3>
              <p>
                <strong>{pedido.cliente.nome}</strong>
                <br />
                {pedido.cliente.telefone}
                <br />
                {pedido.cliente.cidade || 'Cidade não informada'}
              </p>
              <a className="ghost" href={linkWhatsappCliente(pedido)} target="_blank" rel="noopener noreferrer">
                Falar pelo WhatsApp
              </a>
              {pedido.observacoes && <p className="notice">Obs.: {pedido.observacoes}</p>}
            </div>

            <div className="summary-card">
              <h3>Andamento</h3>
              <div className="field">
                <label htmlFor="prio">Prioridade</label>
                <select
                  id="prio"
                  value={pedido.prioridade}
                  disabled={salvando}
                  onChange={(e) =>
                    void aplicar(
                      () => adminApi.mudarPrioridade(pedido.id, e.target.value as Prioridade),
                      'Prioridade atualizada.',
                    )
                  }
                >
                  {PRIORIDADES.map((p) => (
                    <option key={p} value={p}>
                      {PRIORIDADE_ROTULOS[p]}
                    </option>
                  ))}
                </select>
              </div>
              <p className="notice">
                Status atual: <strong>{STATUS_ROTULOS[pedido.status]}</strong>
              </p>
              {opcoesStatus.length > 0 ? (
                <>
                  <div className="field">
                    <label htmlFor="novo-status">Mudar para</label>
                    <select
                      id="novo-status"
                      value={novoStatus}
                      onChange={(e) => setNovoStatus(e.target.value as StatusPedido | '')}
                    >
                      <option value="">Selecione...</option>
                      {opcoesStatus.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_ROTULOS[s]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="nota-status">Observação (opcional)</label>
                    <input id="nota-status" value={nota} maxLength={500} onChange={(e) => setNota(e.target.value)} />
                  </div>
                  <button
                    type="button"
                    className="primary"
                    disabled={!novoStatus || salvando}
                    onClick={() =>
                      novoStatus &&
                      void aplicar(() => adminApi.mudarStatus(pedido.id, novoStatus, nota), 'Status atualizado.')
                    }
                  >
                    Atualizar status
                  </button>
                </>
              ) : (
                <p className="notice">Este pedido não tem próximos status.</p>
              )}
            </div>
          </div>

          <div className="divider" />
          <div className="summary-grid">
            <div className="summary-card">
              <h3>Arte do uniforme</h3>
              {projeto ? (
                <>
                  <div style={{ display: 'flex', gap: 10 }}>
                    {(['frente', 'costas'] as const).map((lado) => (
                      <div key={lado} style={{ width: '50%', textAlign: 'center' }}>
                        <svg viewBox="0 0 500 600" style={{ width: '100%', maxHeight: 240 }}>
                          <UniformeSVG projeto={projeto} lado={lado} mini />
                        </svg>
                        <small>{lado.toUpperCase()}</small>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="ghost"
                    onClick={() =>
                      void baixarImagemUniforme(projeto, `${pedido.protocolo}.png`).catch(() =>
                        toast('Não foi possível gerar a imagem.'),
                      )
                    }
                  >
                    Baixar arte (PNG)
                  </button>
                </>
              ) : (
                <p className="notice">Carregando imagens...</p>
              )}
            </div>

            <div className="summary-card">
              <h3>Valores</h3>
              <div className="price-line">
                <span>Quantidade</span>
                <strong>{pedido.quantidade}</strong>
              </div>
              <div className="price-line">
                <span>Subtotal</span>
                <strong>{moeda(pedido.subtotal)}</strong>
              </div>
              <div className="price-line">
                <span>Desconto ({Math.round(pedido.taxaDesconto * 100)}%)</span>
                <strong>− {moeda(pedido.valorDesconto)}</strong>
              </div>
              <div className="price-line total">
                <span>Total</span>
                <span>{moeda(pedido.total)}</span>
              </div>
            </div>
          </div>

          <div className="divider" />
          <h3>Lista de produção</h3>
          <div className="admin-tabela-wrap">
            <table className="admin-tabela">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Nº</th>
                  <th>Tam.</th>
                  <th>Peça</th>
                  <th>Qtd.</th>
                </tr>
              </thead>
              <tbody>
                {pedido.jogadores.map((j, i) => (
                  <tr key={i}>
                    <td>{j.nome || '—'}</td>
                    <td>{j.numero || '—'}</td>
                    <td>{j.tamanho}</td>
                    <td>{j.peca}</td>
                    <td>{j.quantidade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divider" />
          <h3>Histórico</h3>
          <ul className="admin-historico">
            {[...pedido.historico].reverse().map((h, i) => (
              <li key={i}>
                <strong>{STATUS_ROTULOS[h.para]}</strong> · {new Date(h.em).toLocaleString('pt-BR')}
                {h.usuario ? ` · ${h.usuario}` : ''}
                {h.nota ? <small>{h.nota}</small> : null}
              </li>
            ))}
          </ul>
        </>
      )}
    </ModalBase>
  );
}
