import { useProjeto } from '../../store/ProjetoContext';
import { useUi } from '../../store/UiContext';
import { useToast } from '../Toast';
import { ModalBase } from './ModalBase';

export function ModalNova() {
  const { reiniciar } = useProjeto();
  const { setModal, reiniciarUi } = useUi();
  const toast = useToast();

  return (
    <ModalBase titulo="Nova simulação" aoFechar={() => setModal(null)}>
      <p className="notice">Começar uma nova simulação substituirá o projeto atual não salvo.</p>
      <div className="chips">
        <button
          type="button"
          className="primary"
          onClick={() => {
            reiniciar();
            reiniciarUi();
            setModal(null);
            toast('Nova simulação iniciada.');
          }}
        >
          Começar nova
        </button>
        <button type="button" className="ghost" onClick={() => setModal(null)}>
          Continuar editando
        </button>
      </div>
    </ModalBase>
  );
}
