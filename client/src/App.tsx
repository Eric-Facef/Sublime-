import { useEffect } from 'react';
import { BarraEtapas } from './components/BarraEtapas';
import { Cabecalho } from './components/Cabecalho';
import { ModalNova } from './components/modais/ModalNova';
import { ModalOrcamento } from './components/modais/ModalOrcamento';
import { ModalSalvar } from './components/modais/ModalSalvar';
import { ModalSimulacoes } from './components/modais/ModalSimulacoes';
import { PainelEditor } from './components/PainelEditor';
import { PreviaUniforme } from './components/PreviaUniforme';
import { useProjeto } from './store/ProjetoContext';
import { useUi } from './store/UiContext';

export default function App() {
  const { desfazer, refazer } = useProjeto();
  const { modal, setModal } = useUi();

  // Atalhos: Esc fecha o modal; Ctrl/Cmd+Z desfaz; Ctrl/Cmd+Shift+Z refaz.
  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if (e.key === 'Escape') setModal(null);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        const alvo = e.target as HTMLElement;
        const digitando =
          alvo instanceof HTMLTextAreaElement ||
          (alvo instanceof HTMLInputElement && ['text', 'tel', 'number'].includes(alvo.type));
        if (digitando) return; // deixa o navegador desfazer o texto
        e.preventDefault();
        if (e.shiftKey) refazer();
        else desfazer();
      }
    }
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [desfazer, refazer, setModal]);

  return (
    <>
      <Cabecalho />
      <main className="workspace">
        <BarraEtapas />
        <PreviaUniforme />
        <PainelEditor />
      </main>

      {modal === 'orcamento' && <ModalOrcamento />}
      {modal === 'salvar' && <ModalSalvar />}
      {modal === 'simulacoes' && <ModalSimulacoes />}
      {modal === 'nova' && <ModalNova />}
    </>
  );
}
