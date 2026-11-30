import { FolderOpen, LogIn, Plus, Receipt, Redo2, Undo2 } from 'lucide-react';
import { useProjeto } from '../store/ProjetoContext';
import { useUi } from '../store/UiContext';

export function Cabecalho() {
  const { podeDesfazer, podeRefazer, desfazer, refazer } = useProjeto();
  const { setModal } = useUi();

  return (
    <header className="top">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          S
        </div>
        <div>
          Sublime +<small>ESTÚDIO DE UNIFORMES</small>
        </div>
      </div>

      <div className="top-actions">
        <button type="button" className="ghost text-action" onClick={() => setModal('nova')}>
          <Plus /> Nova simulação
        </button>
        <button type="button" className="ghost text-action" onClick={() => setModal('simulacoes')}>
          <FolderOpen /> Minhas simulações
        </button>
        <a href="#/admin" className="ghost text-action" title="Acesso da equipe">
          <LogIn /> Entrar
        </a>
        <button
          type="button"
          className="icon-btn"
          aria-label="Desfazer"
          title="Desfazer"
          disabled={!podeDesfazer}
          onClick={desfazer}
        >
          <Undo2 />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label="Refazer"
          title="Refazer"
          disabled={!podeRefazer}
          onClick={refazer}
        >
          <Redo2 />
        </button>
        <button type="button" className="primary" onClick={() => setModal('orcamento')}>
          <Receipt /> Visualizar orçamento
        </button>
      </div>
    </header>
  );
}
