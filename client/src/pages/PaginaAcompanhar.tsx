import { useEffect, useState } from 'react';
import { STATUS_ROTULOS, type PedidoPublicoDto } from '@shared/pedido';
import { buscarAcompanhamento } from '../utils/api';
import { moeda } from '../utils/helpers';

export default function PaginaAcompanhar({ codigo }: { codigo: string }) {
  const [pedido, setPedido] = useState<PedidoPublicoDto | null>(null);
  const [estado, setEstado] = useState<'carregando' | 'ok' | 'erro'>('carregando');

  useEffect(() => {
    let ativo = true;
    buscarAcompanhamento(codigo).then((p) => {
      if (!ativo) return;
      setPedido(p);
      setEstado(p ? 'ok' : 'erro');
    });
    return () => {
      ativo = false;
    };
  }, [codigo]);

  return (
    <div className="admin-centro">
      <div className="admin-cartao largo">
        <h1>Acompanhe seu pedido</h1>
        {estado === 'carregando' && <p className="notice">Carregando...</p>}
        {estado === 'erro' && (
          <p className="admin-erro" role="alert">
            Pedido não encontrado. Confira o link recebido.
          </p>
        )}
        {pedido && (
          <>
            <p>
              <strong>{pedido.protocolo}</strong>
              {pedido.time ? ` · ${pedido.time}` : ''}
            </p>
            <p className="notice">
              {pedido.quantidade} un. · Total estimado {moeda(pedido.total)}
            </p>
            <p>
              Status atual: <span className={`badge status-${pedido.status}`}>{STATUS_ROTULOS[pedido.status]}</span>
            </p>
            <h3>Linha do tempo</h3>
            <ul className="admin-historico">
              {[...pedido.historico].reverse().map((h, i) => (
                <li key={i}>
                  <strong>{STATUS_ROTULOS[h.status]}</strong> · {new Date(h.em).toLocaleString('pt-BR')}
                </li>
              ))}
            </ul>
          </>
        )}
        <a href="#/" className="admin-link">
          ← Criar outro uniforme
        </a>
      </div>
    </div>
  );
}
