import { useState } from 'react';
import { useProjeto } from '../../store/ProjetoContext';
import { useUi } from '../../store/UiContext';
import { excluirSimulacao, listarSimulacoes } from '../../utils/armazenamento';
import { useToast } from '../Toast';
import { ModalBase } from './ModalBase';

export function ModalSimulacoes() {
  const { substituir } = useProjeto();
  const { setModal, setLogoSelecionado } = useUi();
  const toast = useToast();
  const [lista, setLista] = useState(listarSimulacoes);
  const [confirmando, setConfirmando] = useState<number | null>(null);

  return (
    <ModalBase titulo="Minhas simulações" aoFechar={() => setModal(null)}>
      <p className="notice">Projetos salvos somente neste navegador, sem sincronização entre dispositivos.</p>

      {lista.length === 0 && <p className="helper">Ainda não há simulações salvas.</p>}

      {lista.map((s, i) => (
        <div key={s.nome} className="saved-row">
          <span>
            <strong>{s.nome}</strong>
            <br />
            <small>{s.data}</small>
          </span>
          <div>
            <button
              type="button"
              className="ghost"
              onClick={() => {
                substituir(s.projeto);
                setLogoSelecionado(null);
                setModal(null);
                toast('Simulação carregada.');
              }}
            >
              Abrir
            </button>
            <button
              type="button"
              className="mini-btn"
              onClick={() => {
                if (confirmando !== i) {
                  setConfirmando(i);
                  return;
                }
                excluirSimulacao(i);
                setLista(listarSimulacoes());
                setConfirmando(null);
                toast('Simulação excluída.');
              }}
            >
              {confirmando === i ? 'Confirmar exclusão' : 'Excluir'}
            </button>
          </div>
        </div>
      ))}
    </ModalBase>
  );
}
