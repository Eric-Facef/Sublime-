import { useState } from 'react';
import { useProjeto } from '../../store/ProjetoContext';
import { useUi } from '../../store/UiContext';
import { salvarSimulacao } from '../../utils/armazenamento';
import { useToast } from '../Toast';
import { CampoTexto } from '../ui/Campos';
import { ModalBase } from './ModalBase';

export function ModalSalvar() {
  const { projeto } = useProjeto();
  const { setModal } = useUi();
  const toast = useToast();
  const [nome, setNome] = useState(
    projeto.nomeSimulacao || `Simulação ${new Date().toLocaleDateString('pt-BR')}`,
  );

  function confirmar() {
    const limpo = nome.trim();
    if (!limpo) {
      toast('Digite um nome.');
      return;
    }
    try {
      salvarSimulacao(limpo, projeto);
      setModal(null);
      toast('Simulação salva neste navegador.');
    } catch {
      toast('Sem espaço para salvar. Reduza o número ou tamanho das imagens.');
    }
  }

  return (
    <ModalBase titulo="Salvar simulação" aoFechar={() => setModal(null)}>
      <CampoTexto id="nome-simulacao" rotulo="Nome da simulação" valor={nome} onChange={setNome} />
      <p className="notice">Salva somente neste navegador. Imagens grandes podem exceder o espaço disponível.</p>
      <button type="button" className="primary" onClick={confirmar}>
        Salvar simulação
      </button>
    </ModalBase>
  );
}
