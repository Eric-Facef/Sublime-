import { ArrowRight, Receipt } from 'lucide-react';
import { ETAPAS } from '../data/catalogo';
import { useUi } from '../store/UiContext';
import { EtapaCores } from './etapas/EtapaCores';
import { EtapaDetalhes } from './etapas/EtapaDetalhes';
import { EtapaEscudo } from './etapas/EtapaEscudo';
import { EtapaEstampa } from './etapas/EtapaEstampa';
import { EtapaGoleiro } from './etapas/EtapaGoleiro';
import { EtapaGola } from './etapas/EtapaGola';
import { EtapaImagens } from './etapas/EtapaImagens';
import { EtapaJogadores } from './etapas/EtapaJogadores';
import { EtapaModelo } from './etapas/EtapaModelo';
import { EtapaNomeNumero } from './etapas/EtapaNomeNumero';
import { EtapaPatrocinio } from './etapas/EtapaPatrocinio';
import { EtapaPecas } from './etapas/EtapaPecas';

const TELAS = [
  EtapaPecas,
  EtapaModelo,
  EtapaEstampa,
  EtapaCores,
  EtapaGola,
  EtapaDetalhes,
  EtapaEscudo,
  EtapaNomeNumero,
  EtapaPatrocinio,
  EtapaImagens,
  EtapaGoleiro,
  EtapaJogadores,
];

export function PainelEditor() {
  const { etapa, irParaEtapa, setModal } = useUi();
  const Tela = TELAS[etapa];
  const ultima = etapa === ETAPAS.length - 1;

  return (
    <section className="editor" aria-label="Controles de personalização">
      <div className="editor-head">
        <div>
          <div className="eyebrow">SEU PROJETO</div>
          <h2>{ETAPAS[etapa]}</h2>
        </div>
        <span className="counter">
          {String(etapa + 1).padStart(2, '0')} / {ETAPAS.length}
        </span>
      </div>

      <div id="controles">
        <Tela />
      </div>

      <div className="editor-bottom">
        <button type="button" className="ghost" disabled={etapa === 0} onClick={() => irParaEtapa(etapa - 1)}>
          Anterior
        </button>
        <button
          type="button"
          className="primary"
          onClick={() => (ultima ? setModal('orcamento') : irParaEtapa(etapa + 1))}
        >
          {ultima ? (
            <>
              Ver orçamento <Receipt />
            </>
          ) : (
            <>
              Próxima etapa <ArrowRight />
            </>
          )}
        </button>
      </div>
    </section>
  );
}
